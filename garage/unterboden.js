/* Der ganze Unterboden als Bild: So hängt das Auto auf der Bühne, von unten gesehen. Vorn ist links, die Fahrerseite oben.
   Angetippt geht es von hier in die einzelnen Baugruppen. Ausgebautes fehlt auch hier.
   Wo Motor, Getriebe und Auspuff sitzen, folgt aus dem Einbau (motorraum.js) und der Auspuffseite (motorblock.js). BODEN sagt, was sonst je Auto anders ist.
   Die Rahmenmaße sind vereinfacht: Das Auto ist im Bild breiter als in echt, damit man alles trifft. */
(() => {
  const { box, disc, ring, P, L, hose, rays, fins, vf } = Zeichne, MB = Motorbau, O = '#23282b', ALU = 'url(#mAlu)', STAHL = 'url(#mStahl)', GUSS = 'url(#mGuss)', NACHT = '#2b3134', LOCH = '#15181a', HEISS = '#8d7a68', ROHR = '#b9ada0', BLECH = '#505b60', SICKE = '#414b50', HOLM = '#66737a', TRAEGER = '#75828a', ARM = '#2e363a', SCHWARZ = '#272d31';
  const { ton, hell, recht, reihe } = Raum, weg = (j, k) => !!j && j.raus.includes(k), da = (j, k) => !weg(j, k), z = (v) => +v.toFixed(1), beide = (fn) => fn(1) + fn(-1);
  const M = 137; // Mitte des Autos im Bild

  /* hinten: Hinterachse (verbund, mehr, doppel, starr, blatt, schraeg, laengs = gezogene Schwingen, quer = eine Blattfeder von Rad zu Rad). tank: quer, sattel, links, vorn, heck, oben (über der Achse, von unten sieht man nur seine Leitungen), haube (vorn unter der Motorhaube, von unten nicht zu sehen). rad: Reserverad (mulde oder korb).
     topf: Endtopf [Abstand zum Heck, y, Länge, Breite], mit Minus liegt er so weit vor der Hinterachse. ende: y der Endrohre, mitte: Länge vom Mitteltopf, 0 = keiner.
     zwei = zwei Stränge, der untere ist das Spiegelbild. rahmen = Leiterrahmen. lenkung: 1 = Lenkgetriebe vor der Achse. eckig = kantige Karosserie. traeger = Träger vom Getriebe zum Differential
     frei = Das Verteilergetriebe hängt für sich allein, eine kurze Welle verbindet es mit dem Schaltgetriebe
     emotor: 'vorn' = Der Elektromotor sitzt zwischen den Vorderrädern, sonst an der Hinterachse
     Autos mit AdBlue haben am Auto das Feld adblue: Ihr zweiter Tank sitzt da, wo sonst das Reserverad ist
     Allradautos ohne Leiterrahmen haben am Auto das Feld allrad: Vorn sitzt der Antrieb im Getriebe, nach hinten geht eine Kardanwelle */
  const BODEN = {
    golf2: { hinten: 'verbund', tank: 'quer', rad: 'mulde', topf: [6, 80, 44, 30], ende: [88, 98], mitte: 44, eckig: 1 },
    golf7: { hinten: 'mehr', tank: 'quer', rad: 'mulde', topf: [2, 74, 28, 62], ende: [83, 94], mitte: 36 },
    corsa: { hinten: 'verbund', tank: 'quer', rad: 'mulde', topf: [2, 76, 26, 60], ende: [86], mitte: 0 }, fabia: { hinten: 'verbund', tank: 'quer', rad: 'mulde', topf: [2, 76, 26, 58], ende: [86], mitte: 32 },
    fiat500: { hinten: 'verbund', tank: 'quer', topf: [2, 150, 26, 62], ende: [201], mitte: 30 },
    twingo: { hinten: 'verbund', tank: 'quer', rad: 'korb', topf: [2, 74, 22, 56], ende: [84], mitte: 34 },
    focus: { hinten: 'mehr', tank: 'quer', rad: 'mulde', topf: [2, 74, 26, 64], ende: [84], mitte: 34 },
    berlingo: { hinten: 'verbund', tank: 'quer', rad: 'korb', topf: [4, 76, 26, 58], ende: [86], mitte: 44 },
    e30: { hinten: 'schraeg', tank: 'sattel', rad: 'mulde', topf: [8, 74, 40, 70], ende: [82, 92], mitte: 46, lenkung: 1, eckig: 1 }, ka: { hinten: 'verbund', tank: 'quer', rad: 'korb', topf: [4, 76, 38, 32], ende: [86], mitte: 32 },
    yaris: { hinten: 'verbund', tank: 'quer', rad: 'mulde', topf: [3, 76, 26, 56], ende: [84], mitte: 30 },
    wj: { hinten: 'starr', tank: 'heck', topf: [-60, 178, 46, 26], ende: [206], mitte: 0, eckig: 1 },
    puchg: { hinten: 'starr', tank: 'heck', topf: [-68, 172, 44, 26], ende: [206], mitte: 0, rahmen: 1, eckig: 1, frei: 1 },
    panda: { hinten: 'schraeg', tank: 'quer', topf: [2, 150, 26, 60], ende: [201], mitte: 30 },
    zafira: { hinten: 'verbund', tank: 'quer', rad: 'korb', topf: [5, 78, 44, 32], ende: [88], mitte: 40 }, clio: { hinten: 'verbund', tank: 'quer', rad: 'korb', topf: [4, 76, 40, 32], ende: [86], mitte: 34 },
    sprinter: { hinten: 'blatt', tank: 'links', rad: 'korb', topf: [-86, 164, 54, 30], ende: [206], mitte: 0, eckig: 1, lenkung: 1 },
    passat: { hinten: 'mehr', tank: 'quer', rad: 'mulde', topf: [12, 74, 32, 62], ende: [80, 88], mitte: 0 },
    superb: { hinten: 'mehr', tank: 'quer', topf: [14, 76, 32, 64], ende: [86], mitte: 0 },
    octavia: { hinten: 'verbund', tank: 'quer', rad: 'mulde', topf: [14, 74, 30, 60], ende: [84], mitte: 0 },
    v70: { hinten: 'mehr', tank: 'quer', rad: 'mulde', topf: [12, 78, 32, 62], ende: [88], mitte: 48 },
    mini: { hinten: 'mehr', tank: 'quer', topf: [1, 140, 23, 74], ende: [203], mitte: 30 },
    prius: { hinten: 'verbund', tank: 'quer', topf: [6, 152, 28, 58], ende: [200], mitte: 34 },
    ptcruiser: { hinten: 'verbund', tank: 'quer', rad: 'korb', topf: [4, 78, 44, 32], ende: [88], mitte: 40 },
    t4: { hinten: 'schraeg', tank: 'links', rad: 'korb', topf: [-82, 164, 46, 28], ende: [206], mitte: 0, eckig: 1 }, t5: { hinten: 'schraeg', tank: 'links', rad: 'korb', topf: [-84, 164, 48, 28], ende: [206], mitte: 0, eckig: 1 },
    voyager: { hinten: 'blatt', tank: 'links', rad: 'korb', topf: [-82, 164, 50, 30], ende: [196], mitte: 0 },
    a4: { hinten: 'mehr', tank: 'sattel', rad: 'mulde', topf: [12, 76, 32, 66], ende: [85, 96], mitte: 50, lenkung: 1 },
    e90: { hinten: 'mehr', tank: 'sattel', topf: [8, 74, 34, 96], ende: [83, 94], mitte: 0, lenkung: 1 },
    w204: { hinten: 'mehr', tank: 'sattel', rad: 'mulde', topf: [12, 140, 34, 66], ende: [196], mitte: 46, lenkung: 1 }, s211: { hinten: 'mehr', tank: 'sattel', rad: 'mulde', topf: [10, 62, 38, 58], ende: [84], mitte: 50, lenkung: 1 },
    mx5: { hinten: 'doppel', tank: 'quer', topf: [8, 132, 28, 82], ende: [203], mitte: 34, lenkung: 1, traeger: 1 },
    p206: { hinten: 'laengs', tank: 'quer', rad: 'korb', topf: [4, 76, 24, 56], ende: [86], mitte: 40 },
    alfa147: { hinten: 'mehr', tank: 'quer', rad: 'mulde', topf: [4, 76, 30, 58], ende: [86], mitte: 40 }, civic: { hinten: 'mehr', tank: 'quer', rad: 'mulde', topf: [4, 76, 30, 58], ende: [86], mitte: 40 }, v240: { hinten: 'starr', tank: 'heck', rad: 'mulde', topf: [-58, 88, 44, 30], ende: [84], mitte: 40, eckig: 1, lenkung: 1, schild: [196, 76] },
    astra: { hinten: 'verbund', tank: 'quer', rad: 'mulde', topf: [4, 76, 30, 58], ende: [86], mitte: 40 },
    xantia: { hinten: 'laengs', tank: 'quer', rad: 'korb', topf: [6, 76, 46, 32], ende: [86], mitte: 40 },
    rx8: { hinten: 'mehr', tank: 'sattel', topf: [6, 92, 34, 90], ende: [72, 202], mitte: 40, lenkung: 1, traeger: 1 },
    wrangler: { hinten: 'starr', tank: 'heck', topf: [-58, 176, 42, 24], ende: [206], mitte: 0, rahmen: 1, eckig: 1 },
    c300: { hinten: 'mehr', tank: 'sattel', rad: 'mulde', topf: [10, 74, 42, 32], ende: [88], mitte: 54, zwei: 1 },
    mustang: { hinten: 'starr', tank: 'sattel', rad: 'mulde', topf: [6, 72, 44, 34], ende: [86], mitte: 0, zwei: 1, lenkung: 1 },
    zoe: { hinten: 'verbund', tank: '', emotor: 'vorn' },
    ente: { hinten: 'schwinge', tank: 'heck', topf: [130, 46, 50, 22], ende: [64], mitte: 0 },
    trabant: { hinten: 'quer', tank: 'haube', topf: [6, 88, 28, 78], ende: [66], mitte: 0, eckig: 1 },
    kaefer: { hinten: 'pendel', tank: 'vorn', topf: [4, 96, 26, 82], ende: [120, 154], mitte: 0 },
    smart: { hinten: 'dedion', tank: 'sitz', topf: [3, 80, 26, 114], ende: [137], mitte: 0 },
    p911: { hinten: 'mehr', tank: 'vorn', topf: [2, 60, 34, 42], ende: [84], mitte: 0, zwei: 1, lenkung: 1 },
    model3: { hinten: 'mehr', tank: '', lenkung: 1 },
    golf4: { hinten: 'verbund', tank: 'quer', rad: 'mulde', topf: [8, 76, 32, 60], ende: [86], mitte: 44 },
    e46: { hinten: 'mehr', tank: 'sattel', rad: 'mulde', topf: [8, 74, 40, 84], ende: [83, 94], mitte: 46, lenkung: 1 },
    niva: { hinten: 'starr', tank: 'oben', topf: [4, 168, 46, 28], ende: [206], mitte: 40, eckig: 1, frei: 1 },
    jimny: { hinten: 'starr', tank: 'heck', topf: [-68, 172, 44, 26], ende: [206], mitte: 0, rahmen: 1, eckig: 1, frei: 1 },
    ram: { hinten: 'starr', tank: 'links', rad: 'korb', topf: [-88, 152, 58, 32], ende: [206, 66], mitte: 0, rahmen: 1, lenkung: 1, eckig: 1 },
    w124: { hinten: 'mehr', tank: 'oben', rad: 'mulde', topf: [8, 74, 38, 64], ende: [84], mitte: 50, eckig: 1 },
    duster: { hinten: 'verbund', tank: 'quer', rad: 'korb', topf: [5, 78, 42, 32], ende: [88], mitte: 36 },
    forester: { hinten: 'mehr', tank: 'sattel', rad: 'mulde', topf: [9, 142, 34, 62], ende: [197], mitte: 44 },
  };
  /** Einbau: quer, laengs (Motor vorn, Antrieb hinten), vorn (längs, Antrieb vorn), heck, strom */
  const bau = (c) => { const b = Raum.RAUM[c.id].bau; return c.heckmotor ? 'heck' : b === 'bug' || b === 'evorn' ? 'strom' : /quer|v6|zweitakt/.test(b) ? 'quer' : c.heck ? 'laengs' : 'vorn'; };
  /** Maße im Bild: v und h = Lage der Achsen, R = halbe Länge eines Rads, tx = Anfang vom Endtopf.
      Motor und Getriebe: x0 und x1 = Anfang und Ende vom Block, l = seine Länge, w = Breite, gl = Länge vom Getriebe, ende = dessen Ende. Quer eingebaut zählen y0 und y1. */
  function masse(c) {
    const k = 320 / c.L, o = BODEN[c.id], t = o.topf, b = bau(c), n = c.zyl, v = z(8 + c.fo * k), h = z(8 + (c.fo + c.wb) * k), m = { v, h, R: z(c.R * k * .98), b, o, tx: t ? (t[0] < 0 ? h + t[0] : 318 - t[0] - t[2]) : 0 };
    if (b === 'quer') { const l = n === 2 ? 48 : n === 3 ? 46 : n === 5 ? 78 : 62, y0 = n === 5 ? 126 : 134; return { ...m, l, w: n === 6 ? 54 : 46, x0: v - 42, y0, y1: y0 + l, gl: n === 5 ? 50 : 58 }; }
    if (b === 'heck') return { ...m, l: 48, x0: h + 26, gl: 82, ende: h - 56 };
    if (b === 'strom') return m;
    const vorn = b === 'vorn', l = vorn ? 46 : n === 6 ? 72 : n === 8 ? 62 : 54, x0 = vorn ? v - 50 : v - (n === 6 ? 24 : 18), gl = vorn ? 78 : 74;
    return { ...m, l, w: n === 8 ? 74 : 50, x0, x1: x0 + l, gl, ende: x0 + l + gl };
  }
  /** Welche Autos haben eine Kardanwelle zur Hinterachse? */
  const kardan = (c) => bau(c) === 'laengs' || !!c.allrad;
  /** Liegt der Motor quer, läuft der Auspuff in der Mitte. Kommt dort noch eine Kardanwelle dazu, muss er daneben vorbei. */
  const neben = (c) => (kardan(c) ? 26 : 0);
  const buehne = (j) => { const p = j && Spiel.G && Spiel.G.plaetze.find((q) => q.job === j.id); return p ? p.buehne || 0 : 0; };

  // ---------- Karosserie ----------
  function blech(c, j, m) {
    const f = (j && j.farbe) || c.farben[0], lack = ton(hell(f), .86), stoss = c.bumper ? ({ black: '#2f3639', gummi: '#2f3639', chrom: '#c3ccd0', schiene: '#aeb8bc' }[c.bumper] || '#7b8487') : lack, vorn = da(j, 'karov.stoss'), hinten = da(j, 'karoh.stossh'), e = m.o.eckig ? 16 : 30, xl = 8, xr = 328, { v, h, R } = m;
    const nase = `M${xl + e} 28Q${xl + 3} 30 ${xl + 2} ${30 + e}Q${xl - 4} ${M} ${xl + 2} ${244 - e}Q${xl + 3} 244 ${xl + e} 246`, ende = `M${xr - e * .7} 28Q${xr - 2} 30 ${xr - 1} ${30 + e}Q${xr + 3} ${M} ${xr - 1} ${244 - e}Q${xr - 2} 244 ${xr - e * .7} 246`;
    const rand = c.jeep ? P(`M18 92H${v + R + 6}V29H${xr}V245H${v + R + 6}V182H18Z`, lack, 2) + beide((s) => box(v - R - 9, s > 0 ? 27 : 219, 2 * R + 22, 28, 8, SCHWARZ)) + box(5, 62, 11, 150, 3, '#3a4347') + box(xr - 1, 66, 8, 142, 3, '#3a4347')
      : P(`M${xl + e} 28H${xr - e * .7}V246H${xl + e}Z`, lack, 2) + (vorn ? P(`${nase}Z`, stoss, 2) : '') + (hinten ? P(`${ende}Z`, stoss, 2) : '');
    const innen = c.jeep ? `M22 96H${v + R + 10}V36H${xr - 5}V238H${v + R + 10}V178H22Z` : `M27 ${M}Q24 80 28 58Q30 37 48 36H306Q318 38 319 60V214Q318 236 306 238H48Q30 237 28 216Q24 194 27 ${M}Z`;
    const punkt = (x, y) => box(x - 9, y - 6, 18, 12, 2, '#8d979b') + L(`M${x - 5} ${y}h10`, '#4a555a', 1.6), kasten = (s) => { const y = s > 0 ? 36 : 238, d = `M${v + R + 14} ${y}H${h - R - 14}`; return L(d, O, 9) + L(d, HOLM, 6) + [v + R + 26, h - R - 26].map((x) => punkt(x, y)).join(''); };
    const haus = (x, s) => { const y = (d) => (s > 0 ? d : 2 * M - d); return P(`M${x - R - 8} ${y(29)}V${y(62)}Q${x - R - 8} ${y(78)} ${x - R + 8} ${y(78)}H${x + R - 8}Q${x + R + 8} ${y(78)} ${x + R + 8} ${y(62)}V${y(29)}Z`, '#22282b'); };
    return rand + P(innen, BLECH) + [-74, -34, 34, 74].map((d) => L(`M${v + R + 20} ${M + d}H${h - R - 20}`, SICKE, 5) + L(`M${v + R + 20} ${M + d - 2.6}H${h - R - 20}`, '#6b787d', 1.1, .8)).join('')
      + (m.o.rahmen ? '' : beide((s) => { const d = `M32 ${M + s * 60}H${h - 34}L${h - 14} ${M + s * 52}H312`; return L(d, O, 13) + L(d, HOLM, 10) + L(`M34 ${M + s * 60 - 3}H${h - 36}`, '#8a979c', 1.2, .7); }))
      + beide(kasten) + (c.jeep ? '' : beide((s) => haus(v, s))) + beide((s) => haus(h, s))
      + (vorn || c.jeep ? '' : box(xl + 8, 62, 11, 150, 3, STAHL) + reihe(5, (i) => disc(xl + 13.5, 80 + i * 28.5, 2.6, NACHT, 1))) + (hinten || c.jeep ? '' : box(xr - 11, 62, 10, 150, 3, STAHL));
  }
  /** Tunnel mit Hitzeblech: gelochtes, dünnes Aluminium zwischen Auspuff und Boden */
  const schild = (x0, x1, y, h) => box(x0, y - h / 2, x1 - x0, h, 5, '#7b868a') + `<path d="M${x0 + 6} ${y - h / 2 + 5}H${x1 - 4}M${x0 + 6} ${y + h / 2 - 5}H${x1 - 4}" stroke="#9aa5a9" stroke-width="1.6" stroke-dasharray="1.6 5" fill="none"/>`;
  function tank(m) {
    const { o, h, v } = m, T = SCHWARZ, gurt = (x, y, l) => box(x - 2.5, y, 5, l, 1, '#8d979b'), blase = (x, y, w, l) => box(x, y, w, l, 11, T) + L(`M${x + 9} ${y + 7}H${x + w - 9}`, '#5b676c', 2, .8) + reihe(3, (i) => L(`M${z(x + w * (i + 1) / 4)} ${y + 12}v${l - 24}`, '#15191b', 2));
    if (o.tank === 'quer') return beide((s) => blase(h - 100, s > 0 ? 66 : 154, 54, 54)) + box(h - 98, 118, 12, 38, 2, T) + gurt(h - 84, 62, 60) + gurt(h - 62, 62, 60) + gurt(h - 84, 152, 60) + gurt(h - 62, 152, 60);
    if (o.tank === 'sattel') return beide((s) => blase(h - 92, s > 0 ? 64 : 160, 50, 50)) + gurt(h - 68, 60, 56) + gurt(h - 68, 158, 56);
    if (o.tank === 'links') return blase(h - 128, 52, 84, 62) + gurt(h - 108, 48, 70) + gurt(h - 64, 48, 70);
    if (o.tank === 'vorn') return blase(v + 16, 96, 54, 82) + gurt(v + 30, 92, 90) + gurt(v + 56, 92, 90);
    if (o.tank === 'heck') return box(h + 24, 84, 46, 106, 6, '#5d696e') + reihe(4, (i) => L(`M${h + 30} ${100 + i * 24}h34`, '#3a4448', 5)) + [[30, 90], [64, 90], [30, 184], [64, 184]].map(([a, b]) => disc(h + a, b, 3, STAHL, 1)).join('');
    // Der Tank steht über der Achse im Kofferraum: Zwei Gummistopfen dichten den Boden ab, durch sie gehen Ablauf, Rücklauf und Entlüftung
    if (o.tank === 'oben') return [[h + 34, 96], [h + 34, 116]].map(([x, y], i) => ((w) => L(w, O, 5) + L(w, '#8d979b', 2.6))(`M${x} ${y}H${h - 44 - i * 4}Q${h - 52 - i * 4} ${y} ${h - 52 - i * 4} ${y - 10}V${84 - i * 6}`) + disc(x, y, 8, NACHT) + disc(x, y, 3.4, '#8d979b', 1)).join('');
    return '';
  }
  const radort = ({ o, h }) => [Math.min(h + 40, 290), o.ende && o.ende[0] > 180 && o.ende[1] < 90 ? M : o.topf && o.topf[1] >= 130 ? 98 : 174]; // zwischen zwei Endrohren in der Mitte
  function reserverad(m) {
    const { o } = m, [x, y] = radort(m); if (!o.rad) return '';
    return o.rad === 'mulde' ? disc(x, y, 26, '#5b676c') + ring(x, y, 20, 2, '#75828a') + ring(x, y, 11, 1.6, '#75828a') + disc(x, y, 4.5, LOCH, 1)
      : disc(x, y, 27, '#1f2426') + ring(x, y, 22, 1.4, '#3f494d') + disc(x, y, 14, '#8d979b') + disc(x, y, 5, NACHT, 1) + L(`M${x - 34} ${y - 12}H${x + 33}M${x - 34} ${y + 12}H${x + 33}M${x} ${y - 30}V${y + 30}`, O, 3.6) + L(`M${x - 34} ${y - 12}H${x + 33}M${x - 34} ${y + 12}H${x + 33}M${x} ${y - 30}V${y + 30}`, '#aab2b5', 1.8);
  }

  /** Tank für das AdBlue. Die beheizte Leitung läuft nach vorn zum Auspuff, in der Mitte vom Tank steckt die Pumpe. */
  function harntank(c, j, m) {
    if (!c.adblue) return '';
    const [x, y] = radort(m), ab = (k) => weg(j, `adblue.${k}`), spur = `M${x - 22} ${y + 4}H${m.h - 20}Q${m.h - 34} ${y + 4} ${m.h - 40} ${M + (y > M ? 41 : -41)}H${m.v + 52}`;
    return (ab('leitung') ? '' : L(spur, O, 4.6) + L(spur, '#2f6fb5', 2.4)) + (ab('tank') ? '' : box(x - 27, y - 28, 54, 58, 9, '#1f2528') + reihe(3, (i) => L(`M${x - 20} ${y - 18 + i * 19}h40`, '#3a4448', 3)) + (ab('pumpe') ? disc(x, y, 13, LOCH) : disc(x, y, 13, '#59666c') + disc(x, y, 5, '#2f6fb5', 1.2)));
  }

  // ---------- Achsen ----------
  /** Luftfeder von unten: Kolben, Falte und Balg */
  const luftfeder = (x, y, r = 12) => disc(x, y, r, '#2b3134') + ring(x, y, r - 3.5, 1.4, '#59646a') + disc(x, y, r * .42, '#8b969b', 1);
  const feder = (x, y, r = 11) => disc(x, y, r, NACHT) + ring(x, y, r - 2.6, 3.2, '#3b8a87') + ring(x, y, r - 5.6, 1.2, '#1d5755');
  const stange = (x1, y1, x2, y2, w = 6, f = STAHL) => L(`M${z(x1)} ${z(y1)}L${z(x2)} ${z(y2)}`, O, w + 3) + L(`M${z(x1)} ${z(y1)}L${z(x2)} ${z(y2)}`, f === STAHL ? '#9aa4a8' : f, w), gelenk = (x, y, r = 4.6) => disc(z(x), z(y), r, NACHT, 1.4) + disc(z(x), z(y), r * .42, '#8d979b', .8);
  /** Rad von unten: Lauffläche mit Rillen. innen = Bremse und Nabe, zu sehen, wenn das Rad fehlt */
  function rad(x, s, R, breit = 24) {
    const y = s > 0 ? 29 : 2 * M - 29 - breit;
    return box(x - R, y, 2 * R, breit, 6, '#3a4347') + [.27, .5, .73].map((q) => L(`M${x - R + 3} ${z(y + breit * q)}H${x + R - 3}`, '#171b1e', 2.2)).join('') + reihe(9, (i) => L(`M${z(x - R + 5 + i * (2 * R - 10) / 8)} ${y + 1.5}l2 ${breit * .22}M${z(x - R + 5 + i * (2 * R - 10) / 8)} ${z(y + breit * .76)}l2 ${breit * .2}`, '#171b1e', 1.4));
  }
  function bremse(x, s, j, eigen) { // eigen: Baugruppe, deren Teile man hier ausbauen kann
    const y = (v) => (s > 0 ? v : 2 * M - v), q = (v, h) => (s > 0 ? v : 2 * M - v - h), ab = (k) => eigen && weg(j, `${eigen}.${k}`);
    return (ab('nabe') ? '' : box(x - 8, q(46, 13), 16, 13, 2, '#8d979b')) + (ab('scheibe') ? '' : box(x - 17, q(45, 6), 34, 6, 1.5, '#aab4b8') + L(`M${x - 15} ${y(48)}h30`, '#59646a', 1.6)) + (ab('halter') || ab('traeger') ? '' : box(x + 9, q(41, 15), 12, 15, 3, '#59646a')) + (ab('sattel') ? '' : box(x + 10, q(38, 21), 13, 21, 4, '#8b969b') + box(x + 12.5, q(41, 7), 8, 7, 2, '#c5ccd0'));
  }
  const trommel = (x, s, ab) => { const q = (v, h) => (s > 0 ? v : 2 * M - v - h); return box(x - 17, q(52, 4), 34, 4, 1.5, '#8d979b') + (ab ? box(x - 14, q(44, 8), 28, 8, 2, '#8a6a4a') + box(x - 5, q(40, 12), 10, 12, 2, STAHL) : box(x - 17, q(38, 14), 34, 14, 3, GUSS) + L(`M${x - 13} ${s > 0 ? 42 : 2 * M - 42}h26`, '#fff', 1.6, .25)); };
  /** Wo die Zahnstange liegt: vor oder hinter der Vorderachse. Beim Jeep liegt das Gestänge davor. */
  const lenkx = (m) => (m.o.lenkung || m.o.rahmen ? m.v - 25 : m.v + 25);
  function vorderachse(c, j, m) {
    const { v, b, o } = m, f = (k) => weg(j, `fahrwerk.${k}`), g = (k) => weg(j, `lenkung.${k}`), lx = lenkx(m), starr = !!c.starr, ul = Achsen.umlauf(c);
    if (starr) return beide((s) => { const y = (d) => M - s * d, ab = s > 0 && f('querlenker'); return (ab ? '' : stange(v + 6, y(62), v + 58, y(48), 8, '#6d777c') + gelenk(v + 6, y(62)) + gelenk(v + 58, y(48))) + (s > 0 && f('federbein') ? '' : feder(v, y(66))); })
      + box(v - 7, 58, 14, 158, 5, ARM) + disc(v, 108, 18, ARM) + disc(v - 3, 108, 13, '#4d585d') + rays(v - 3, 108, 8, () => disc(0, -10.5, 1.5, '#8d979b', .6))
      + (g('axial') ? '' : stange(v - 22, 72, v - 22, 208, 5) + gelenk(v - 22, 208)) + (f('spur') ? '' : gelenk(v - 22, 66)) + (g('schub') ? '' : stange(v - 32, 90, v - 30, 204, 5) + gelenk(v - 32, 90) + gelenk(v - 30, 204));
    const mitte = b === 'laengs' ? [v - 10, v + 14] : b === 'vorn' ? [v + 2, v + 34] : b === 'heck' || (b === 'strom' && !o.emotor) ? [v - 16, v + 26] : [v + 14, v + 40], [a, e] = mitte;
    const rahmen = `M${a} 92Q${a} 84 ${a + 8} 84H${e - 8}Q${e} 84 ${e} 92V182Q${e} 190 ${e - 8} 190H${a + 8}Q${a} 190 ${a} 182ZM${a + 7} 112V162H${e - 7}V112Z`;
    return beide((s) => (s > 0 && f('federbein') ? '' : c.hydropneu ? disc(v - 1, M - s * 67, 12, '#59656a') + disc(v - 1, M - s * 67, 7, STAHL) : feder(v - 1, M - s * 67)))
      + `<path fill-rule="evenodd" d="${rahmen}" fill="${TRAEGER}" stroke="${O}" stroke-width="1.6"/>` + [[a + 5, 90], [e - 5, 90], [a + 5, 184], [e - 5, 184]].map(([x, y]) => disc(x, y, 3, STAHL, 1)).join('')
      + (g('axial') ? '' : stange(lx, ul ? 102 : 98, lx - (o.lenkung ? -5 : 5), 66, 4.5) + stange(lx, ul ? 172 : 176, lx - (o.lenkung ? -6 : 6), 214, 4.5) + gelenk(lx - (o.lenkung ? -6 : 6), 214)) + (f('spur') ? '' : gelenk(lx - (o.lenkung ? -6 : 6), 60)) + (ul ? (g('getriebe') ? '' : box(lx + 4, 78, 24, 18, 4, '#8d979b') + stange(lx + 10, 90, lx, 104, 6, '#6d777c')) + box(lx + 6, 172, 16, 10, 2, '#6d777c') + stange(lx + 12, 177, lx, 170, 6, '#6d777c') + (g('daempfer') ? '' : stange(lx + 9, 118, lx + 9, 144, 7, '#59646a') + stange(lx + 9, 144, lx + 9, 160, 3.4)) + (g('stange') ? '' : stange(lx, 106, lx, 168, 5) + gelenk(lx, 106) + gelenk(lx, 168)) : g('getriebe') ? '' : box(lx - 5, 96, 10, 82, 4, '#8d979b')) + (ul || g('balg') ? '' : beide((s) => box(lx - 6, s > 0 ? 94 : 168, 12, 12, 3, NACHT) + L(`M${lx - 5} ${s > 0 ? 98 : 172}h10M${lx - 5} ${s > 0 ? 102 : 176}h10`, '#4d585d', 1.2)))
      + beide((s) => { const y = (d) => z(M - s * d); return s > 0 && f('querlenker') ? '' : P(`M${a - 3} ${y(36)}L${v - 10} ${y(66)}Q${v - 7} ${y(82)} ${v + 5} ${y(81)}Q${v + 12} ${y(80)} ${v + 14} ${y(72)}L${e + 3} ${y(50)}L${e + 3} ${y(36)}L${e - 8} ${y(38)}L${v + 4} ${y(62)}L${a + 9} ${y(36)}Z`, ARM) + gelenk(a + 3, y(40), 5.4) + gelenk(e - 3, y(43), 5.4) + gelenk(v + 2, y(74), 4.6); })
      + ((d) => L(d, O, 6.4) + L(d, '#a3adb1', 3.8))(o.lenkung ? `M${v + 6} 66Q${v + 34} 68 ${v + 34} 90V184Q${v + 34} 206 ${v + 6} 208` : `M${v - 4} 64Q${e + 7} 66 ${e + 7} 88V186Q${e + 7} 208 ${v - 4} 210`) + (f('koppel') ? '' : stange(v - 4, 64, v - 10, 58, 3.4)) + stange(v - 4, 210, v - 10, 216, 3.4);
  }
  /** Die dicke Mitte einer Starrachse, in der das Differential sitzt */
  const achskugel = (h) => P(`M${h - 7} 112L${h - 20} 124V150L${h - 7} 162H${h + 5}Q${h + 21} 154 ${h + 21} ${M}Q${h + 21} 120 ${h + 5} 112Z`, '#4d585d') + rays(h + 5, M, 8, () => disc(0, -12.5, 1.6, '#8d979b', .6));
  /** Einzeln aufgehängte Räder mit Antrieb: das Differential in der Mitte und zu jedem Rad eine Welle */
  const hinterantrieb = (j, h) => beide((s) => { const y = (d) => z(M - s * d); return s > 0 && weg(j, 'strang.hwelle') ? '' : stange(h - 3, y(16), h - 2, y(70), 6, '#8d979b') + box(h - 9, s > 0 ? 112 : 152, 13, 10, 3, NACHT); }) + (weg(j, 'strang.diff') ? '' : P(`M${h - 24} 126L${h - 14} 116H${h + 8}Q${h + 20} 120 ${h + 20} ${M}Q${h + 20} 154 ${h + 8} 158H${h - 14}L${h - 24} 148Z`, ALU) + fins(h - 8, 122, 20, 30, 4) + disc(h + 12, M, 2.6, NACHT, 1));
  /** Hinten wird links gearbeitet: ab(Seite, Teil) = dort fehlt es gerade */
  function hinterachse(c, m, j) {
    const { h, o } = m, art = o.hinten, y = (s, d) => z(M - s * d), ab = (s, k) => s > 0 && weg(j, `hachse.${k}`), paar = (k) => weg(j, `hachse.${k}`), bein = !(teil('hachse.feder').wenn(c));
    if (art === 'verbund') return beide((s) => (bein || paar('feder') ? '' : feder(h - 20, y(s, 53), 12))) + (paar('balken') ? '' : box(h - 42, 82, 15, 110, 5, ARM) + L(`M${h - 34.5} 88V186`, '#59646a', 2)) + beide((s) => (paar('balken') ? '' : P(`M${h - 62} ${y(s, 62)}L${h - 40} ${y(s, 66)}L${h + 6} ${y(s, 82)}L${h + 9} ${y(s, 68)}L${h - 26} ${y(s, 47)}L${h - 58} ${y(s, 45)}Z`, ARM) + gelenk(h - 58, y(s, 54), 6)) + (paar('daempfer') ? '' : bein ? feder(h + 10, y(s, 68), 11) : stange(h + 2, y(s, 74), h + 22, y(s, 64), 6, '#6d777c') + gelenk(h + 24, y(s, 63), 3.6)));
    if (art === 'starr') return beide((s) => (ab(s, 'laengs') ? '' : stange(h - 60, y(s, 50), h - 2, y(s, 56), 8, '#6d777c') + gelenk(h - 60, y(s, 50))) + (paar('feder') ? '' : feder(h - 2, y(s, 60), 11)) + (paar('daempfer') ? '' : stange(h + 4, y(s, 48), h + 22, y(s, 42), 6, '#6d777c'))) + box(h - 7, 56, 14, 162, 5, ARM) + achskugel(h) + (paar('panhard') ? '' : Achsen.HD(c).dreieck ? [96, 178].map((q) => stange(h - 2, 137, h - 48, q, 7, '#6d777c') + gelenk(h - 48, q)).join('') + gelenk(h - 2, 137) : stange(h + 26, 80, h + 26, 192, 4.5, '#6d777c') + gelenk(h + 26, 80) + gelenk(h + 26, 192));
    if (art === 'blatt') return beide((s) => { const Y = y(s, 62); return (paar('blatt') ? '' : box(h - 66, Y - 5, 116, 10, 5, '#5d696e') + L(`M${h - 40} ${Y - 1.5}h66`, '#9aa4a8', 3) + gelenk(h - 62, Y) + gelenk(h + 46, Y)) + (paar('daempfer') ? '' : stange(h + 4, y(s, 52), h + 28, y(s, 44), 6, '#6d777c')); }) + box(h - 6, 58, 12, 158, 5, ARM) + (kardan(c) ? achskugel(h) : '') + beide((s) => (ab(s, 'herz') ? '' : box(h - 11, y(s, 62) - 8, 22, 16, 2, '#6d777c')));
    if (art === 'laengs' && Achsen.HD(c).drehstab) return (weg(j, 'hachse.stabfeder') ? '' : stange(h - 66, 54, h - 66, 214, 4.5, '#9aa4a8')) + stange(h - 33, 60, h - 33, 220, 4.5, '#9aa4a8') + box(h - 60, 44, 22, 186, 8, '#5d696e') + L(`M${h - 49} 52V222`, '#8d979b', 2, .6)
      + beide((s) => box(h - 72, z(y(s, 88) - 6), 44, 12, 3, '#59656a') + gelenk(h - 66, y(s, 88), 4.6) + gelenk(h - 34, y(s, 88), 4.6) + (ab(s, 'balken') ? '' : P(`M${h - 60} ${y(s, 58)}L${h - 58} ${y(s, 72)}L${h - 30} ${y(s, 76)}L${h + 8} ${y(s, 84)}L${h + 10} ${y(s, 68)}L${h - 26} ${y(s, 60)}L${h - 34} ${y(s, 56)}Z`, ARM) + gelenk(h - 49, y(s, 65), 6)) + (paar('daempfer') ? '' : stange(h - 40, y(s, 54), h + 4, y(s, 62), 9, '#4d585d') + gelenk(h - 42, y(s, 54), 4.4) + gelenk(h + 6, y(s, 62), 4.4)));
    if (art === 'laengs') return box(h - 60, 48, 22, 178, 8, '#5d696e') + L(`M${h - 49} 54V220`, '#8d979b', 2, .6) + beide((s) => (ab(s, 'balken') ? '' : P(`M${h - 58} ${y(s, 58)}L${h - 56} ${y(s, 72)}L${h - 30} ${y(s, 76)}L${h + 8} ${y(s, 84)}L${h + 10} ${y(s, 68)}L${h - 26} ${y(s, 60)}L${h - 38} ${y(s, 56)}Z`, ARM) + gelenk(h - 49, y(s, 65), 6)) + (paar('daempfer') ? '' : stange(h - 36, y(s, 48), h - 8, y(s, 47), 10, '#8d979b')) + (paar('daempfer') || weg(j, `hydro.kugelh${s > 0 ? 1 : 2}`) ? '' : disc(h + 2, y(s, 47), 11, '#4d6b58') + `<path d="M${h - 5} ${z(y(s, 47) - 2)}a8 8 0 0 1 6 -6" fill="none" stroke="#a9c4b1" stroke-width="2" stroke-linecap="round"/>`));
    if (art === 'schraeg' && Achsen.HD(c).gerade) return (weg(j, 'hachse.rahmen') ? '' : ((w) => L(w, O, 9.5) + L(w, '#5d696e', 7))(`M${h - 48} 52V222M${h - 48} 96H${h + 22}Q${h + 28} 96 ${h + 28} 102V172Q${h + 28} 178 ${h + 22} 178H${h - 48}`)) + hinterantrieb(j, h)
      + beide((s) => (ab(s, 'balken') ? '' : P(`M${h - 50} ${y(s, 80)}L${h - 20} ${y(s, 82)}L${h + 8} ${y(s, 84)}L${h + 10} ${y(s, 66)}L${h - 14} ${y(s, 62)}L${h - 42} ${y(s, 42)}L${h - 52} ${y(s, 44)}Z`, ARM) + gelenk(h - 48, y(s, 75), 6) + gelenk(h - 48, y(s, 48), 6)) + (paar('feder') ? '' : feder(h - 16, y(s, 56), 12)) + (paar('daempfer') ? '' : stange(h + 4, y(s, 72), h + 24, y(s, 66), 6, '#6d777c')));
    const traegt = !!Achsen.HD(c).traeger;
    if (art === 'schraeg') return (traegt ? hinterantrieb(j, h) : '') + beide((s) => (ab(s, 'balken') ? '' : P(`M${h - 52} ${y(s, 66)}L${h - 40} ${y(s, 72)}L${h + 8} ${y(s, 82)}L${h + 10} ${y(s, 64)}L${h - 34} ${y(s, 14)}L${h - 50} ${y(s, 12)}L${h - 48} ${y(s, 26)}L${h - 28} ${y(s, 46)}Z`, ARM) + gelenk(h - 47, y(s, 66), 6) + (ab(s, 'spurlenker') ? '' : gelenk(h - 44, y(s, 18), 6))) + (paar('feder') ? '' : feder(h - 16, y(s, 56), 12)) + (paar('daempfer') ? '' : stange(h + 4, y(s, 72), h + 24, y(s, 66), 6, '#6d777c'))) + (paar('rahmen') ? '' : box(h - 62, 60, 12, 154, 4, '#5d696e')) + (traegt ? beide((s) => disc(h - 56, y(s, 72), 9, '#59656a') + disc(h - 56, y(s, 72), 6, NACHT, 1) + (paar('tonne') ? '' : disc(h - 56, y(s, 72), 2.8, '#c5ccd0', .8))) : '');
    // Mehrlenker: Achsträger, Längslenker und drei Querlenker je Seite. Doppelquerlenker: ein breites Dreieck je Seite, kein Längslenker
    const x0 = h - 28, x1 = h + 22, doppel = art === 'doppel', bock = Achse.soll(c).wie.eh === 'bock', stell = Achsen.HD(c).laengs === 'stell', [lang, spur] = stell ? ['spurlenker', 'laengs'] : ['laengs', 'spurlenker'];
    return beide((s) => (doppel || ab(s, lang) ? '' : stange(h - 74, y(s, 60), h - 6, y(s, 74), 9, ARM) + gelenk(h - 74, y(s, 60), 6)) + (paar(bein ? 'daempfer' : 'feder') ? '' : (Achsen.HD(c).luft ? luftfeder : feder)(h + (doppel ? 2 : Achsen.HD(c).zwei ? 5 : 16), y(s, Achsen.HD(c).zwei ? 64 : 58), 11))) + `<path fill-rule="evenodd" d="M${x0} 100Q${x0} 92 ${x0 + 8} 92H${x1 - 8}Q${x1} 92 ${x1} 100V174Q${x1} 182 ${x1 - 8} 182H${x0 + 8}Q${x0} 182 ${x0} 174ZM${x0 + 9} 106V168H${x1 - 9}V106Z" fill="${TRAEGER}" stroke="${O}" stroke-width="1.6"/>`
      + beide((s) => (doppel ? (ab(s, 'federlenker') ? '' : stange(x0 + 6, y(s, 40), h - 2, y(s, 76), 7, ARM) + stange(x1 - 6, y(s, 40), h + 3, y(s, 76), 7, ARM) + stange(h - 14, y(s, 57), h + 13, y(s, 57), 5, ARM)) : (ab(s, spur) ? '' : bock ? box(h - 85, y(s, 60) - 10, 21, 20, 3, STAHL) + gelenk(h - 74, y(s, 60), 6) : stange(x0 + 6, y(s, 40), h - 5, y(s, 74), 5)) + (ab(s, 'federlenker') ? '' : stange(h - 2, y(s, 38), h + 1, y(s, 76), 7, ARM)) + (ab(s, 'oben') || Achsen.HD(c).zwei ? '' : stange(x1 - 6, y(s, 40), h + 7, y(s, 74), 5)) + (Achsen.HD(c).zug && !ab(s, 'zug') ? stange(h - 48, y(s, 48), h - 9, y(s, 75), 5) + gelenk(h - 48, y(s, 48), 3.8) : '')) + [[x0 + 6, 40], [h - 2, 38], [x1 - 6, 40]].slice(bock ? 1 : 0, Achsen.HD(c).zwei ? 2 : 3).map(([x, d]) => gelenk(x, y(s, d), 3.8)).join('') + gelenk(h + 1, y(s, 76), 4.6))
      + (kardan(c) ? hinterantrieb(j, h) : '');
  }

  // ---------- Motor und Getriebe ----------
  /** Ölwanne von unten mit Ablassschraube, daneben der Filter */
  function oelwanne(c, j, x, y, w, h, fx, fy) {
    const art = MB.B(c).wanne, ab = weg(j, 'oel.wanne'), farbe = art === 'blech' ? '#39444a' : ALU;
    return (ab ? box(x, y, w, h, 4, '#1b2022') + reihe(3, (i) => box(z(x + w * .2), z(y + h * (i + .5) / 3 - 3), z(w * .6), 6, 2, '#59646a')) : box(x, y, w, h, 6, farbe) + (art === 'zwei' ? box(z(x + w * .2), z(y + h * .22), z(w * .6), z(h * .62), 4, '#39444a') : art === 'alu' ? reihe(5, (i) => L(`M${x + 5} ${z(y + h * (i + 1) / 6)}h${w - 10}`, '#7b868a', 2.4)) : box(z(x + w * .18), z(y + h * .15), z(w * .64), z(h * .7), 5, '#465258')) + [[4, 4], [w - 4, 4], [4, h - 4], [w - 4, h - 4], [w / 2, 4], [w / 2, h - 4]].map(([a, b]) => disc(z(x + a), z(y + b), 1.7, '#c5ccd0', .7)).join('')
      + (c.absaugen ? '' : weg(j, 'oel.ablass') ? disc(z(x + w * .5), z(y + h * .74), 4, LOCH, 1) : disc(z(x + w * .5), z(y + h * .74), 5, '#b5763c', 1.2) + disc(z(x + w * .5), z(y + h * .74), 3.2, '#c5ccd0', 1)))
      + (weg(j, 'oel.filter') ? disc(fx, fy, 5, '#1b2022', 1.2) : disc(fx, fy, 9, '#d9822b') + rays(fx, fy, 8, () => L('M0 -5V-8', '#8a4d14', 1.6)) + disc(fx, fy, 4, '#8a4d14', 1));
  }
  /** Gehäuse vom Getriebe: Glocke am Motor, dann schmaler. x wächst vom Motor weg, y = Mitte, l = Länge, w = Breite. Zeichnet liegend, dreht der Aufrufer */
  const gehaeuse = (l, w, mitWanne) => P(`M0 ${-w / 2}H${l * .2}L${l * .34} ${-w * .36}H${l * .86}Q${l} ${-w * .34} ${l} ${-w * .16}V${w * .18}Q${l} ${w * .36} ${l * .86} ${w * .38}H${l * .34}L${l * .2} ${w / 2}H0Z`, ALU) + L(`M${l * .2} ${-w / 2 + 3}V${w / 2 - 3}M${l * .34} ${-w * .34}V${w * .34}`, '#6d777c', 1.6) + (mitWanne ? box(z(l * .38), z(-w * .26), z(l * .46), z(w * .52), 4, mitWanne) + reihe(4, (i) => L(`M${z(l * .44 + i * l * .11)} ${z(-w * .19)}v${z(w * .38)}`, '#8d979b', 1.6)) : reihe(4, (i) => L(`M${z(l * .42 + i * l * .12)} ${z(-w * .28)}v${z(w * .56)}`, '#8d979b', 2)) + disc(z(l * .6), z(w * .22), 3.4, '#59646a', 1.1));
  const drehen = (x, y, g, s) => `<g transform="translate(${z(x)} ${z(y)}) rotate(${g})">${s}</g>`;
  const auto = (c) => !!c.automatik, gs = (c) => (auto(c) ? 'automatik' : 'kupplung'), getrDa = (c, j) => da(j, auto(c) ? 'automatik.ausbau' : 'kupplung.getriebe');
  const pan = (c, j) => (auto(c) ? (weg(j, 'automatik.wanne') ? '#1b2022' : '#465258') : 0);
  /** Antriebswelle mit Manschetten */
  const welle = (x1, y1, x2, y2) => { const g = Math.atan2(y2 - y1, x2 - x1), l = Math.hypot(x2 - x1, y2 - y1), q = (t) => [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t]; return stange(x1, y1, x2, y2, 5.5, '#8d979b') + [[12, 0], [l - 14, 1]].map(([d, i]) => { const [x, y] = q(d / l); return drehen(x, y, z(g * 57.3 + (i ? 180 : 0)), P('M-9 -7H1L9 -4V4L1 7H-9Z', NACHT) + L('M-5 -6v12M-1 -6v12', '#4d585d', 1.2)); }).join(''); };

  /** Ist der Motor heraus, schaut man von unten durch das Loch bis zur offenen Haube. Der Klimakompressor hängt an seinen Leitungen. */
  const loch = (c, j, x, y, w, h) => box(z(x), z(y), z(w), z(h), 5, '#1b2022') + box(z(x + 6), z(y + 6), z(w - 12), z(h - 12), 4, '#7f8b90') + (teil('riemen.klima').wenn(c) && da(j, 'riemen.klima') ? hose(`M${z(x + 4)} ${z(y + h - 6)}Q${z(x + 12)} ${z(y + h - 22)} ${z(x + 20)} ${z(y + h - 16)}`, 4, '#30373a') + box(z(x + 14), z(y + h - 24), 20, 15, 4, ALU) : '');
  function querMotor(c, j, m) {
    const { v, h, l, x0, y0, y1, w, gl } = m, b = MB.B(c), los = weg(j, 'heben.motor');
    let s = '';
    // Kühler mit Lüfter liegt ganz vorn
    s += (weg(j, 'kuehl.kuehler') ? '' : box(x0 - 16, 78, 8, 118, 2, '#262c2f') + vf(x0 - 15, 82, 6, 110, 18));
    s += weg(j, 'fahrwerk.antrieb') ? '' : welle(v + 5, 112, v + 1, 56);
    s += hatT(c, j) ? welle(v + 5, y0 + 4, v + 1, 218) : '';
    s += los ? loch(c, j, x0 - 2, y0 - 6, w + 6, l + 16) : P(`M${x0} ${y0}H${x0 + w}V${y1 - 4}L${x0 + w - 5} ${y1}H${x0 + 5}L${x0} ${y1 - 4}Z`, b.guss ? GUSS : ALU) + box(x0 + 8, y1, 28, 9, 2, '#262c2f') + (weg(j, 'riemen.daempfer') ? '' : box(x0 + 14, y1 + 2, 18, 11, 2, STAHL) + L(`M${x0 + 16} ${y1 + 6}h14M${x0 + 16} ${y1 + 9}h14`, '#59646a', 1.2)) + oelwanne(c, j, x0 + 10, y0 + 8, w - 14, l - 16, x0 + 2, y0 + 14);
    if (getrDa(c, j)) s += drehen(x0 + 22, y0, -90, gehaeuse(gl, 42, pan(c, j))) + disc(v + 5, 118, 13, ALU) + disc(v + 5, 118, 5, NACHT, 1.2);
    else if (!los) s += box(x0 + 4, y0 - 7, 36, 7, 2, STAHL) + box(x0 + 9, y0 - 11, 26, 5, 1, '#6b5a4a');
    if (da(j, 'kupplung.anlasser') && !auto(c)) s += box(x0 - 4, y0 - 26, 12, 24, 4, NACHT) + box(x0 - 3, y0 - 32, 10, 7, 2, '#8d979b');
    if (auto(c) && da(j, 'automatik.leitung')) s += [0, 6].map((d) => L(`M${x0 + 8} ${100 + d}H${x0 - 9}`, O, 4.6) + L(`M${x0 + 8} ${100 + d}H${x0 - 9}`, '#c5ccd0', 2.4)).join('');
    if (kardan(c)) { // Allrad: Am Getriebe sitzt ein Winkeltrieb, vor dem Differential hinten eine Viskokupplung
      if (getrDa(c, j)) s += P(`M${v + 8} ${M - 24}L${v + 20} ${M - 13}V${M + 11}H${v + 6}L${v - 2} ${M + 2}V${M - 20}Z`, ALU) + box(v + 19, M - 8, 6, 16, 2, STAHL);
      if (da(j, 'strang.welle')) s += kardanwelle(v + 25, h - 46);
      if (da(j, 'strang.visko')) s += box(h - 47, M - 9, 5, 18, 2, STAHL) + box(h - 42, M - 14, 18, 28, 5, '#2b3236') + L(`M${h - 37} ${M - 13}v26M${h - 30} ${M - 13}v26`, '#6d777c', 1.4);
    }
    if (da(j, 'heben.lager')) s += stange(v + 9, 126, v + 26, 126, 7, '#59646a') + gelenk(v + 9, 126, 5) + gelenk(v + 28, 126, 6);
    if (c.turbo && da(j, 'abgas.turbo') && !los) { const tx = b.um ? x0 - 2 : v + 6, ty = y0 + l * .55; s += disc(tx, ty, 12, '#a08c78') + disc(tx, ty, 5, '#4a4038'); }
    return s;
  }
  /** Kardanwelle von a bis e, in der Mitte ihr Lager */
  const kardanwelle = (a, e) => { const mi = (a + e) / 2; return box(a, M - 6, e - a, 12, 4, STAHL) + L(`M${a + 4} ${M - 2.5}H${e - 4}`, '#fff', 1.6, .3) + box(mi - 5, M - 14, 10, 28, 4, '#59646a') + box(a + 2, M - 9, 7, 18, 2, NACHT) + box(e - 9, M - 9, 7, 18, 2, NACHT); };
  const hatT = (c, j) => da(j, `${gs(c)}.welle`);
  function laengsMotor(c, j, m) {
    const { v, h, o, w, l, x0, x1, gl, ende } = m, vor = m.b === 'vorn', B = MB.B(c), breit = B.boxer ? w + 44 : w, vtg = Strang.vtg(c), vx = ende + (o.frei ? 30 : 0), los = weg(j, 'heben.motor');
    let s = weg(j, 'kuehl.kuehler') ? '' : box(vor ? 26 : 30, 82, 8, 110, 2, '#262c2f') + vf(vor ? 27 : 31, 86, 6, 102, 17);
    s += los ? loch(c, j, x0 - 8, M - breit / 2 - 3, l + 14, breit + 6) : (B.boxer ? beide((q) => box(x0 + 2, q > 0 ? M - breit / 2 : M + w / 2 - 2, l - 5, 24, 4, '#8d979b') + fins(x0 + 6, q > 0 ? M - breit / 2 + 3 : M + w / 2 + 3, l - 13, 16, 6)) : '') + P(`M${x0} ${M - w / 2 + 4}L${x0 + 4} ${M - w / 2}H${x1}V${M + w / 2}H${x0 + 4}L${x0} ${M + w / 2 - 4}Z`, B.guss ? GUSS : ALU) + box(x0 - 9, M - 18, 9, 36, 2, '#262c2f') + (weg(j, 'riemen.daempfer') ? '' : box(x0 - 12, M - 12, 11, 24, 2, STAHL)) + oelwanne(c, j, x0 + 7, M - 18, l - 13, 36, x0 + 12, M - (B.um ? -1 : 1) * (w / 2 - 6));
    if (!vtg && kardan(c)) { // Kardanwelle mit Mittellager und Gelenkscheiben
      if (da(j, 'strang.welle')) s += kardanwelle(ende - 2, h - 22);
      if (o.traeger && getrDa(c, j)) s += L(`M${ende - 30} ${M - 13}H${h - 12}`, O, 11) + L(`M${ende - 30} ${M - 13}H${h - 12}`, '#aeb8bc', 8) + reihe(9, (i) => disc(z(ende - 18 + i * (h - ende) / 9), M - 13, 2.4, '#59646a', .8));
    }
    if (vtg) s += (o.frei && da(j, 'strang.zwelle') ? stange(ende - 2, M, vx - 24, M, 9, '#9aa4a8') + gelenk(ende + 1, M, 5) : '') + [['welle', vx + 2, M, h - 21, M], ['vwelle', vx - 4, 112, v + 16, 109]].map(([k, x, y, X, Y]) => (da(j, `strang.${k}`) ? stange(x, y, X, Y, 8, '#9aa4a8') + gelenk(x, y, 6) + gelenk(X, Y, 6) : '')).join('');
    if (getrDa(c, j)) s += drehen(x1, M, 0, gehaeuse(gl, w > 50 ? 56 : 48, pan(c, j))) + (vor ? disc(v + 6, M, 13, ALU) + disc(v + 6, M, 5, NACHT, 1.2) : ''); else if (!los) s += box(x1, M - 20, 7, 40, 2, STAHL) + box(x1 + 6, M - 14, 5, 28, 1, '#6b5a4a');
    if (vor) s += (weg(j, 'fahrwerk.antrieb') ? '' : welle(v + 6, M - 14, v + 1, 56)) + (hatT(c, j) ? welle(v + 6, M + 14, v + 1, 218) : '');
    if (vtg && da(j, 'strang.vtg') && (o.frei || getrDa(c, j))) s += P(`M${vx - 26} 100Q${vx - 26} 94 ${vx - 20} 94H${vx + 2}Q${vx + 8} 94 ${vx + 8} 100V158H${vx - 26}Z`, ALU) + fins(vx - 22, 104, 26, 46, 5);
    if (!auto(c) && da(j, 'kupplung.anlasser')) s += box(x1 - 24, B.um ? M + w / 2 - 2 : M - w / 2 - 9, 26, 11, 4, NACHT);
    if (!vor && da(j, 'heben.lager')) s += beide((q) => box(x0 + l * .4, q > 0 ? M - w / 2 - 14 : M + w / 2 + 4, 13, 10, 3, NACHT));
    if (auto(c) && da(j, 'automatik.leitung')) { const y = M - w / 2 - 5; s += [0, 4].map((d) => L(`M${x1 + 26 - d} ${M - 18}V${y - d}H${v - 26}`, O, 3.4) + L(`M${x1 + 26 - d} ${M - 18}V${y - d}H${v - 26}`, '#8d979b', 1.7)).join(''); }
    if (c.turbo && da(j, 'abgas.turbo') && !los) { const y = M + (B.um ? -1 : 1) * (w / 2 + 6), x = x0 + l * .6; s += disc(x, y, 12, '#a08c78') + disc(x, y, 5, '#4a4038'); }
    return s;
  }
  function heckMotor(c, j, m) {
    const { h, x0, l, gl } = m, los = weg(j, 'heben.motor'); let s = hatT(c, j) ? welle(h - 2, M + 18, h + 1, 214) : '';
    s += welle(h - 2, M - 18, h + 1, 60) + (los ? loch(c, j, x0 - 2, 74, l + 10, 126) : P(`M${x0} 96H${x0 + l}V178H${x0}Z`, ALU) + beide((q) => box(x0 + 3, q > 0 ? 78 : 174, l - 6, 22, 4, '#8d979b') + fins(x0 + 6, q > 0 ? 81 : 177, l - 12, 16, 6)) + oelwanne(c, j, x0 + 5, M - 24, l - 12, 48, x0 + l - 5, M + 32));
    s += getrDa(c, j) ? drehen(x0, M, 180, gehaeuse(gl, 50, 0)) + disc(h - 2, M, 14, ALU) + disc(h - 2, M, 5, NACHT, 1.2) : los ? '' : box(x0 - 7, M - 20, 7, 40, 2, STAHL) + box(x0 - 11, M - 14, 5, 28, 1, '#6b5a4a');
    if (da(j, 'kupplung.anlasser')) s += box(x0 - 22, M - 35, 24, 11, 4, NACHT);
    return s + (los || weg(j, 'riemen.daempfer') ? '' : box(x0 + l, M - 12, 7, 24, 2, STAHL)) + L(`M${h - 52} ${M - 20}H${m.v + 70}M${h - 52} ${M + 20}H${m.v + 70}`, O, 7) + L(`M${h - 52} ${M - 20}H${m.v + 70}M${h - 52} ${M + 20}H${m.v + 70}`, '#8d979b', 4);
  }

  // ---------- Auspuff ----------
  /** Verlauf eines Strangs. s = 1 ist der einzige oder der obere, −1 sein Spiegelbild unten. T = Höhe der Rohre im Tunnel, fx = Flexrohr, kx und kl = Kat, mx und me = Mitteltopf, ab = Ende davon.
      topf = Endtopf, ein = Höhe vom Rohr davor, aus = Höhe der Endrohre, davor = der Topf liegt vor der Hinterachse */
  function strang(c, m, s) {
    const { v, h, b, o, tx } = m, [lage, y, l, w] = o.topf, Y = (q) => (s < 0 ? 2 * M - q : q), seite = o.zwei ? s : MB.B(c).um ? 1 : -1, davor = lage < 0, topf = [tx, s < 0 ? 2 * M - y - w : y, l, w], aus = o.ende.map(Y);
    if (b === 'heck') { const T = M - s * 62; return { T, kx: h - 6, kl: 30, topf, aus, vor: `M${h + 40} ${M - s * 46}Q${h + 40} ${M - s * 60} ${h + 26} ${T}`, nach: `M${h - 4} ${T}H${h - 14}Q${h - 24} ${M - s * 64} ${h - 14} ${M - s * 74}H${tx}` }; }
    const T = b === 'quer' ? M + neben(c) : M - seite * (o.zwei ? 30 : 27), fx = b === 'quer' ? v + 34 : b === 'vorn' ? v + 26 : v + (c.zyl === 6 ? 56 : 48), kx = fx + 19, kl = 34, me = o.mitte, mx = Math.max(kx + kl + 14, h - 81 - me / 2), ab = me ? mx + me : kx + kl, ein = Y(w > l && !davor ? y + w * .72 : y + w / 2), q = c.zyl === 8 ? 1 : 0;
    const vor = MB.B(c).boxer ? `M${v - 30} ${M - seite * 38}C${v - 6} ${M - seite * 52} ${fx - 24} ${T} ${fx} ${T}M${v - 30} ${M + seite * 38}C${v - 4} ${M + seite * 50} ${fx - 34} ${T} ${fx} ${T}` : b !== 'quer' ? `M${b === 'vorn' ? v - 24 : v + 12} ${M - seite * (30 + q * 11)}C${b === 'vorn' ? v : v + 30} ${M - seite * (40 + q * 8)} ${fx - 16} ${T} ${fx} ${T}` : MB.B(c).um ? `M${v - 44} 172C${v - 56} 156 ${v - 48} ${T - 2} ${v - 28} ${T - 2}H${fx}` : `M${v + 4} 168C${v + 20} 168 ${v + 12} ${T} ${fx} ${T}`;
    const nach = davor ? `M${ab - 2} ${T}H${tx - 26}C${tx - 10} ${T} ${tx - 16} ${ein} ${tx + 2} ${ein}` : `M${ab - 2} ${T}H${h - 40}C${h - 20} ${T} ${h - 20} ${ein} ${Math.min(h, tx - 4)} ${ein}H${tx + 2}`;
    return { T, fx, kx, kl, mx, me, ab, topf, ein, aus, davor, vor, nach };
  }
  const straenge = (c, m) => (m.o.zwei ? [-1, 1] : [1]).map((s) => [s, strang(c, m, s)]);
  /** Endrohre von einem Topf vor der Hinterachse: Sie laufen über die Achse, von unten sieht man sie also dahinter */
  const endrohre = (c, j, m) => (weg(j, 'abgas.endtopf') ? '' : straenge(c, m).filter(([, q]) => q.davor).map(([, q]) => { const e = q.topf[0] + q.topf[2]; return q.aus.map((a) => hose(`M${e - 2} ${q.ein}H${m.h - 14}C${m.h + 8} ${q.ein} ${m.h + 4} ${a} ${m.h + 26} ${a}H336`, 8, ROHR)).join(''); }).join(''));
  function auspuff(c, j, m) {
    const los = weg(j, 'heben.motor'); // Krümmer und Lader hängen am Motor und gehen mit ihm hinaus
    return straenge(c, m).map(([seite, q]) => {
      const ab = (k) => seite > 0 && weg(j, `abgas.${k}`), { T, kx, kl } = q, [x, y, l, w] = q.topf, e = x + l; // nur der erste Strang gehört zu den ausbaubaren Teilen
      const endtopf = ab('endtopf') ? '' : (q.davor ? '' : q.aus.map((a) => hose(`M${e - 3} ${a}H337`, 7, '#c5ccd0')).join('')) + topf(x, y, l, w);
      if (m.b === 'heck') return (los || ab('kruemmer') ? '' : hose(q.vor, 9, HEISS)) + (ab('kat') ? '' : box(kx, T - 10, kl, 20, 8, STAHL)) + (ab('rohr') ? '' : hose(q.nach, 8, ROHR)) + endtopf;
      return (los || (ab('kruemmer') && !c.turbo) ? '' : hose(q.vor, 9, HEISS)) + (ab('rohr') ? '' : (q.me ? hose(`M${kx + kl - 2} ${T}H${q.mx + 2}`, 8, ROHR) : '') + hose(q.nach, 8, ROHR) + (q.me ? topf(q.mx, T - 12.5, q.me, 25) : ''))
        + (ab('flex') ? '' : box(q.fx - 1, T - 7.5, 21, 15, 3, '#9aa4a8') + reihe(6, (i) => L(`M${z(q.fx + 2 + i * 3)} ${T - 6}v12`, '#59646a', 1.2)))
        + (ab('kat') ? '' : P(`M${kx} ${T - 5}L${kx + 7} ${T - 12.5}H${kx + kl - 7}L${kx + kl} ${T - 5}V${T + 5}L${kx + kl - 7} ${T + 12.5}H${kx + 7}L${kx} ${T + 5}Z`, STAHL) + L(`M${kx + 9} ${T - 7}h${kl - 18}`, '#fff', 2, .35))
        + [['sonde1', q.fx - 6], ['sonde2', kx + kl + 5]].map(([k, a]) => (ab(k) ? '' : L(`M${a} ${T - 4}V${T - 13}q0 -6 8 -8`, O, 3) + box(a - 3, T - 13, 6, 9, 1.5, '#d8b04a'))).join('') + endtopf;
    }).join('');
  }
  /** Schalldämpfer mit gefalzten Rändern */
  const topf = (x, y, w, h) => box(z(x), z(y), w, h, Math.min(w, h) * .4, '#8d979b') + (h > w ? L(`M${x + 2} ${y + 9}h${w - 4}M${x + 2} ${y + h - 9}h${w - 4}`, '#59646a', 1.6) + L(`M${x + 7} ${y + 13}v${h - 26}`, '#fff', 2.2, .4) : L(`M${x + 9} ${y + 2}v${h - 4}M${x + w - 9} ${y + 2}v${h - 4}`, '#59646a', 1.6) + L(`M${x + 13} ${y + 7}h${w - 26}`, '#fff', 2.2, .4));

  // ---------- Hochvolt ----------
  const orange = (d) => L(d, O, 7.5) + L(d, '#ee7a1c', 5);
  function akku(c, j, m) {
    const { v, h } = m; if (c.id === 'prius') return orange(`M${v + 6} 92Q${v + 46} 96 ${v + 50} 112H${h - 24}Q${h + 6} 112 ${h + 14} 128`) + box(h + 12, 104, 44, 66, 5, '#6d777c') + fins(h + 17, 110, 34, 54, 5);
    const x0 = v + 40, x1 = h - 38, w = x1 - x0, ab = weg(j, 'hv.schutz');
    const module = reihe(4, (i) => (weg(j, `hv.modul${i + 1}`) ? '' : box(x0 + 7, 57 + i * 40.5, w - 14, 36, 4, '#54708a') + reihe(6, (k) => L(`M${z(x0 + 16 + k * (w - 32) / 5)} ${62 + i * 40.5}v26`, '#2f4558', 2))));
    const deckel = () => reihe(6, (i) => L(`M${x0 + 10} ${72 + i * 26}h${w - 20}`, '#7b868a', 3)) + reihe(7, (i) => [55, 219].map((y) => disc(z(x0 + 12 + i * (w - 24) / 6), y, 2, '#59646a', .8)).join('')) + `<path d="M${x0 + w / 2} 118l17 30h-34z" fill="#f2b632" stroke="${O}" stroke-width="2"/><path d="M${x0 + w / 2 + 1} 126l-5 10h8l-5 10" fill="none" stroke="${O}" stroke-width="2.4"/>`;
    return box(x0, 50, w, 174, 7, ab ? '#1f2528' : '#97a2a6') + (ab ? module : deckel()) + (m.o.emotor ? '' : orange(`M${x1 - 2} 118Q${h - 26} 118 ${h - 20} 126`));
  }
  function eMotor(j, m) { const { v, h } = m; return beide((s) => (s > 0 && weg(j, 'eantr.awelle') ? '' : stange(h - 2, M - s * 34, h, M - s * 72, 6, '#8d979b'))) + (weg(j, 'eantr.motor') ? '' : box(h - 22, 104, 40, 66, 9, ALU) + fins(h - 17, 110, 30, 54, 6) + disc(h - 2, 137, 9, NACHT) + (weg(j, 'eantr.umr') ? '' : box(h - 26, 150, 48, 22, 4, STAHL))) + box(22, 84, v - 40, 106, 6, NACHT) + reihe(4, (i) => L(`M${30} ${98 + i * 26}h${v - 56}`, '#4d585d', 2)); }

  /** Elektromotor zwischen den Vorderrädern. Von unten sieht man links im Auto die Untersetzung mit dem Differential, daneben die Maschine mit ihren Kühlrippen. */
  function eVorn(c, j, m) {
    const { v } = m, da1 = da(j, 'eantr.motor');
    return beide((s) => (s > 0 && weg(j, 'eantr.awelle') ? '' : stange(v - 6, M - s * 24, v - 1, M - s * 74, 6, '#8d979b') + box(v - 13, s > 0 ? 100 : 162, 13, 12, 3, NACHT) + L(`M${v - 12} ${s > 0 ? 104 : 166}h11M${v - 12} ${s > 0 ? 108 : 170}h11`, '#4d585d', 1.2)))
      + (da1 ? box(v - 46, 128, 46, 64, 11, GUSS) + fins(v - 41, 136, 36, 48, 6) + box(v - 48, 80, 52, 48, 9, ALU) + fins(v - 43, 86, 20, 36, 4) + disc(v - 7, 113, 12, STAHL) + disc(v - 7, 113, 5, NACHT, 1) + disc(v - 36, 122, 3.6, NACHT, 1) + orange(`M${v - 2} 176Q${v + 16} 182 ${v + 26} 160Q${v + 30} 146 ${v + 42} 144`) : '');
  }

  // ---------- Käfer ----------
  /* Er steht auf einer Platte mit einem Rohr in der Mitte. Hinten gabelt sich das Rohr, dort hängen Getriebe und Motor. Vorn liegen zwei Rohre mit Drehstabfedern quer. */
  function kaeferblech(c, j, m) {
    const f = (j && j.farbe) || c.farben[0], lack = ton(hell(f), .86), { v, h, R } = m, Y = (s, d) => M - s * d, da1 = (k) => da(j, k);
    return P(`M20 74Q30 60 52 58H288Q316 62 322 84V190Q316 212 288 216H52Q30 214 20 200Z`, lack, 2)
      + beide((s) => (s > 0 && weg(j, 'karoh.tritt') ? '' : box(v + R + 2, s > 0 ? 32 : 228, h - v - 2 * R - 6, 14, 4, '#2b3236') + reihe(3, (i) => L(`M${v + R + 10} ${(s > 0 ? 35.5 : 231.5) + i * 3.6}H${h - R - 12}`, '#59646a', 1.2)))) // Trittbretter
      + beide((s) => [[v, 'karov.kotfl', 1], [h, 'karoh.kotflh', .9]].map(([x, k, w]) => (s > 0 && weg(j, k) ? '' : P(`M${z(x - R * 1.5)} ${Y(s, 66)}Q${z(x - R * 1.45)} ${Y(s, 112 * w + 2)} ${x} ${Y(s, 112 * w + 3)}Q${z(x + R * 1.5)} ${Y(s, 112 * w + 2)} ${z(x + R * 1.55)} ${Y(s, 66)}Z`, lack, 2) + P(`M${x - R - 4} ${Y(s, 62)}Q${x - R - 2} ${Y(s, 106 * w)} ${x} ${Y(s, 106 * w)}Q${x + R + 2} ${Y(s, 106 * w)} ${x + R + 4} ${Y(s, 62)}Z`, '#22282b'))).join(''))
      + (da1('karov.stoss') ? box(6, 58, 9, 158, 4, '#c3ccd0', L('M9 64V210', '#fff', 1.6, .6)) : '') + (da1('karoh.stossh') ? box(327, 58, 8, 158, 4, '#c3ccd0') : '')
      + P(`M26 ${M}Q24 96 34 90H${v - 26}V184H34Q24 178 26 ${M}Z`, '#465055') + disc(38, M, 1.5, '#8d979b', .6) + ring((26 + v - 26) / 2 + 2, M, 15, 1.6, '#5f6c71') // Mulde vom Reserverad
      + P(`M${v + 20} 60H${h - 34}V214H${v + 20}Z`, BLECH, 1.6) + beide((s) => reihe(4, (i) => L(`M${v + 32} ${Y(s, 24 + i * 12)}H${h - 48}`, SICKE, 4.5) + L(`M${v + 32} ${Y(s, 24 + i * 12) - 2.4}H${h - 48}`, '#6b787d', 1, .8)))
      + P(`M${v - 6} ${M - 13}H${h - 62}L${h - 34} ${M - 32}H${h + 22}V${M - 23}H${h - 28}L${h - 38} ${M - 10}V${M + 10}L${h - 28} ${M + 23}H${h + 22}V${M + 32}H${h - 34}L${h - 62} ${M + 13}H${v - 6}Z`, '#6b767a', 1.8) + L(`M${v} ${M - 8}H${h - 66}`, '#9aa5a9', 2, .8);
  }
  function kaeferboden(c, j, m) {
    const { v, h } = m, Y = (s, d) => z(M - s * d), f = (k) => weg(j, `fahrwerk.${k}`), g = (k) => weg(j, `lenkung.${k}`), a = (s, k) => s > 0 && weg(j, `hachse.${k}`), los = weg(j, 'heben.motor'), H = (k) => weg(j, `heizung.${k}`);
    let s = L(`M${v + 8} ${M - 18}H${h - 58}`, O, 3.4) + L(`M${v + 8} ${M - 18}H${h - 58}`, '#aab2b5', 1.8);
    // Heizrohre: von den Birnen nach vorn in die Schweller
    if (!H('schlauch')) s += beide((q) => hose(`M${h + 26} ${Y(q, 52)}Q${h + 2} ${Y(q, 46)} ${h - 22} ${Y(q, 60)}T${h - 56} ${Y(q, 74)}`, 11, '#6b767a'));
    // Hinterachse: Rohr mit den Drehstäben, Federstreben, Achsrohre mit Manschetten am Getriebe
    s += box(h - 52, 52, 13, 170, 6, '#59656a') + L(`M${h - 48.5} 58V216`, '#8d979b', 1.8) + beide((q) => (a(q, 'laengs') ? '' : stange(h - 46, Y(q, 80), h - 1, Y(q, 68), 8, '#6d777c')) + gelenk(h - 46, Y(q, 80), 6) + (weg(j, 'hachse.daempfer') ? '' : stange(h + 4, Y(q, 66), h + 20, Y(q, 50), 6.5, '#59646a') + gelenk(h + 21, Y(q, 49), 4)));
    s += (da(j, 'kupplung.getriebe') ? P(`M${h - 40} ${M - 11}L${h - 24} ${M - 14}L${h - 14} ${M - 21}H${h + 16}L${h + 26} ${M - 27}V${M + 27}L${h + 16} ${M + 21}H${h - 14}L${h - 24} ${M + 14}L${h - 40} ${M + 11}Z`, ALU) + fins(h - 10, M - 16, 22, 32, 4) + disc(h - 20, M + 4, 3, '#59646a', 1) : '')
      + beide((q) => (a(q, 'rohr') ? '' : stange(h, Y(q, 20), h, Y(q, 74), 11, '#6d777c')) + (a(q, 'manschette') ? disc(h, Y(q, 24), 9, STAHL) : box(h - 11, q > 0 ? M - 38 : M + 20, 22, 18, 5, NACHT) + reihe(3, (i) => L(`M${h - 10} ${q > 0 ? M - 34 + i * 5 : M + 24 + i * 5}h20`, '#4d585d', 1.4))));
    // Motor mit Zylindern, darunter das Sieb, daneben die Heizbirnen, dahinter der Topf
    s += los ? loch(c, j, h + 26, 86, 40, 102) : beide((q) => box(h + 28, q > 0 ? 88 : 162, 36, 24, 3, '#8d979b') + fins(h + 31, q > 0 ? 90 : 164, 30, 20, 5)) + box(h + 26, M - 25, 42, 50, 6, ALU) + (weg(j, 'oel.sieb') ? disc(h + 46, M, 12, LOCH) : disc(h + 46, M, 13, STAHL) + rays(h + 46, M, 6, () => disc(0, -10, 1.8, '#59646a', .7))) + (weg(j, 'oel.ablass') ? disc(h + 46, M, 4, LOCH, 1) : disc(h + 46, M, 4.4, '#b5763c', 1.2)) + (weg(j, 'geblaese.kscheibe') ? '' : box(h + 68, M - 13, 6, 26, 2, STAHL));
    if (!los) s += [[1, 'birnel'], [-1, 'birner']].map(([q, k]) => (H(k) ? '' : box(h + 22, q > 0 ? 74 : 184, 42, 16, 5, '#a39a8c') + reihe(4, (i) => L(`M${h + 30 + i * 8} ${q > 0 ? 76 : 186}v12`, '#6a5f50', 1.4)))).join('');
    if (!H('rohre')) s += [M - 20, M + 20].map((y) => hose(`M${h + 74} ${y}H337`, 7, '#c5ccd0')).join('');
    if (!H('topf')) s += box(Math.min(h + 66, 312), 70, 15, 134, 7, '#8d7d6c') + L(`M${Math.min(h + 66, 312) + 4} 80V194`, '#fff', 1.6, .3);
    // Vorderachse: zwei Tragrohre quer, hinter ihnen Schubarme, Dämpfer und die Lenkung
    s += beide((q) => (q > 0 && f('querlenker') ? '' : stange(v - 13, Y(q, 60), v + 2, Y(q, 74), 9, ARM) + gelenk(v + 2, Y(q, 76), 4.6)) + (q > 0 && f('federbein') ? '' : disc(v - 24, Y(q, 62), 5, '#59646a') + L(`M${v - 24} ${Y(q, 62)}L${v - 2} ${Y(q, 70)}`, O, 7) + L(`M${v - 24} ${Y(q, 62)}L${v - 2} ${Y(q, 70)}`, '#59646a', 4.4)));
    s += [[v - 21, 9], [v - 9, 9]].map(([x, w]) => box(x, 70, w, 134, 4, '#59656a') + L(`M${x + 2.6} 76V198`, '#8d979b', 1.6)).join('') + beide((q) => box(v - 25, q > 0 ? 66 : 198, 30, 10, 3, '#6d777c')) + (f('stabi') ? '' : L(`M${v - 4} 70L${v - 30} 74V200L${v - 4} 204`, O, 6) + L(`M${v - 4} 70L${v - 30} 74V200L${v - 4} 204`, '#a3adb1', 3.4));
    s += (g('getriebe') ? '' : box(v + 1, 98, 17, 24, 4, '#8d979b') + disc(v + 9, 118, 5, STAHL)) + (g('daempfer') ? '' : stange(v + 13, 124, v + 13, 154, 7, '#59646a') + stange(v + 13, 154, v + 6, 168, 3)) + (g('axial') ? '' : stange(v + 9, 118, v + 12, Y(1, 68), 4.6) + stange(v + 9, 119, v + 12, Y(-1, 68), 4.6) + gelenk(v + 12, Y(-1, 70))) + (f('spur') ? '' : gelenk(v + 12, Y(1, 70)));
    return s;
  }
  function kaeferzonen(c, m) {
    const { v, h, R } = m, rad = (x) => recht(x - R - 8, 0, 2 * R + 16, 56) + recht(x - R - 8, 218, 2 * R + 16, 56);
    return { zonen: [['hachse', 'Hinterachse', recht(h - 58, 56, 48, 162) + recht(h - 12, 62, 24, 38) + recht(h - 12, 174, 24, 38) + rad(h), [h - 6, 12]], ['fahrwerk', 'Vorderachse', recht(v - 34, 58, 36, 158), [v - 2, 200]], ['lenkung', 'Lenkung', recht(v + 2, 62, 24, 150), [v + 40, 226]], ['rad', 'Bremse', rad(v), [v, 12]],
      ['kupplung', 'Getriebe', recht(h - 44, M - 26, 70, 52), [h - 24, M]], ['oel', 'Öl', recht(h + 26, M - 26, 40, 52), [h + 46, M]], ['heizung', 'Auspuff', recht(h + 62, 64, 24, 146) + recht(h + 18, 70, 48, 22) + recht(h + 18, 182, 48, 22), [h + 44, 60]]],
      unter: [['blech', recht(20, 58, 302, 158)], ['vorn', recht(0, 54, 24, 166)], ['heck', recht(320, 54, 20, 166)], ['trittbrett', recht(v + R + 2, 24, h - v - 2 * R - 6, 26) + recht(v + R + 2, 224, h - v - 2 * R - 6, 26)], ['mulde', recht(24, 88, v - 48, 98)], ['zentralrohr', recht(v + 26, M - 18, h - v - 86, 36)], ['heizrohr', recht(h - 58, 48, 60, 30) + recht(h - 58, 196, 60, 30)]], extra: [] };
  }

  // ---------- Trabant ----------
  /* Der Motor liegt vorn quer und hat keine Ölwanne. Vorn und hinten federt je eine Blattfeder, die von einem Rad zum anderen quer durch das Auto reicht. Der Tank steht unter der Motorhaube, darum läuft hier keine Benzinleitung. */
  function trabantboden(c, j, m) {
    const { v, h, x0, y0, y1, gl } = m, Y = (s, d) => z(M - s * d), f = (k) => weg(j, `fahrwerk.${k}`), g = (k) => weg(j, `lenkung.${k}`), a = (s, k) => s > 0 && weg(j, `hachse.${k}`), ab = (k) => weg(j, `abgas.${k}`), los = weg(j, 'heben.motor'), lx = v + 38;
    /** Blattfeder von unten: Die langen Blätter schauen unter den kurzen hervor, in der Mitte klemmt sie ein Bügel */
    const blaetter = (x) => [[80, 13, '#59656a'], [62, 13, '#69757a'], [42, 13, '#7b868a']].map(([l, b, farbe]) => box(x - b / 2, M - l, b, 2 * l, 3, farbe)).join('') + L(`M${x - 2} ${M - 38}V${M + 38}`, '#aab2b5', 1.4, .8) + box(x - 11, M - 13, 22, 26, 3, ARM) + [[-6, -8], [6, -8], [-6, 8], [6, 8]].map(([p, q]) => disc(x + p, M + q, 2.8, STAHL, 1)).join('');
    // Bremsleitung, dazu die Seile der Handbremse
    const seile = `M${v + 92} ${M - 4}L${h - 46} ${M - 44}L${h - 4} ${M - 74}M${v + 92} ${M + 4}L${h - 46} ${M + 44}L${h - 4} ${M + 74}`;
    let s = L(`M${v + 44} ${M - 52}H${h - 50}`, O, 3.4) + L(`M${v + 44} ${M - 52}H${h - 50}`, '#aab2b5', 1.8) + L(seile, O, 3.4) + L(seile, '#8d979b', 1.6) + box(v + 84, M - 9, 12, 18, 3, NACHT);
    // Hinterachse: je Seite ein Dreieckslenker, darunter die Feder
    s += beide((q) => (a(q, 'laengs') ? '' : P(`M${h - 58} ${Y(q, 66)}L${h - 46} ${Y(q, 72)}L${h + 7} ${Y(q, 83)}L${h + 9} ${Y(q, 66)}L${h - 30} ${Y(q, 20)}L${h - 44} ${Y(q, 16)}L${h - 48} ${Y(q, 28)}L${h - 34} ${Y(q, 46)}Z`, ARM) + gelenk(h - 53, Y(q, 67), 5.5) + gelenk(h - 41, Y(q, 21), 5.5)) + (weg(j, 'hachse.daempfer') ? '' : stange(h + 8, Y(q, 60), h + 28, Y(q, 52), 6.5, '#59646a') + gelenk(h + 29, Y(q, 52), 3.6)));
    s += weg(j, 'hachse.feder') ? disc(h + 1, M, 7, LOCH) : blaetter(h + 1);
    // Vorderachse: oben hält die Feder das Rad, unten der Dreieckslenker. Beide sitzen am Hilfsrahmen.
    s += (f('feder') ? '' : blaetter(v + 15)) + beide((q) => (q > 0 && f('federbein') ? '' : stange(v - 10, Y(q, 62), v - 24, Y(q, 54), 6, '#59646a') + gelenk(v - 25, Y(q, 53), 3.6)));
    s += `<path fill-rule="evenodd" d="M${v - 34} 90H${v + 28}Q${v + 34} 90 ${v + 34} 96V178Q${v + 34} 184 ${v + 28} 184H${v - 34}ZM${v - 34} 100V174H${v + 23}V100Z" fill="${TRAEGER}" stroke="${O}" stroke-width="1.6"/>` + [[v + 28, 96], [v + 28, 178], [v - 28, 95], [v - 28, 179]].map(([x, y]) => disc(x, y, 3, STAHL, 1)).join('');
    s += beide((q) => (q > 0 && f('querlenker') ? '' : P(`M${v - 20} ${Y(q, 40)}L${v - 8} ${Y(q, 72)}Q${v} ${Y(q, 82)} ${v + 8} ${Y(q, 72)}L${v + 24} ${Y(q, 40)}L${v + 14} ${Y(q, 36)}L${v} ${Y(q, 62)}L${v - 10} ${Y(q, 36)}Z`, ARM) + gelenk(v - 15, Y(q, 39), 5.5) + gelenk(v + 19, Y(q, 39), 5.5) + gelenk(v, Y(q, 74), 4.6)));
    // Zahnstangenlenkung hinter der Achse
    s += (g('getriebe') ? '' : box(lx - 4, 96, 8, 82, 3, ALU) + box(lx - 7, 104, 15, 22, 3, '#8d979b')) + (g('axial') ? '' : stange(lx, 96, lx - 14, 66, 4.5) + stange(lx, 178, lx - 14, 208, 4.5) + gelenk(lx - 15, 210)) + (f('spur') ? '' : gelenk(lx - 15, 64));
    // Motor: das Kurbelgehäuse mit seinen Rippen, am Ende Riemenscheibe und Unterbrecher
    s += (f('antrieb') ? '' : welle(v + 5, 112, v + 1, 56)) + (hatT(c, j) ? welle(v + 5, y0 + 4, v + 1, 218) : '');
    s += los ? loch(c, j, x0 - 2, y0 - 6, 50, 62) : box(x0, y0, 42, y1 - y0, 5, ALU) + L(`M${x0 + 21} ${y0 + 4}V${y1 - 4}`, O, 1.4, .6) + reihe(5, (i) => L(`M${x0 + 5} ${y0 + 8 + i * 8}h11M${x0 + 26} ${y0 + 8 + i * 8}h11`, '#7b868a', 2)) + [[4, 4], [38, 4], [4, 44], [38, 44]].map(([p, q]) => disc(x0 + p, y0 + q, 2.4, STAHL, .8)).join('')
      + (weg(j, 'geblaese.kscheibe') ? '' : box(x0 + 9, y1 + 1, 24, 7, 2, STAHL)) + box(x0 + 13, y1 + 8, 16, 9, 3, ALU) + (weg(j, 'geblaese.lima') ? '' : box(x0 - 10, y1 - 2, 17, 24, 5, '#8b969b') + L(`M${x0 - 6} ${y1 + 4}h9M${x0 - 6} ${y1 + 10}h9M${x0 - 6} ${y1 + 16}h9`, '#59646a', 1.6));
    if (getrDa(c, j)) s += drehen(x0 + 22, y0, -90, gehaeuse(gl, 42, 0)) + disc(v + 5, 118, 13, ALU) + disc(v + 5, 118, 5, NACHT, 1.2) + disc(x0 + 34, y0 - 14, 3.8, '#b5763c', 1); else if (!los) s += box(x0 + 4, y0 - 7, 34, 7, 2, STAHL) + box(x0 + 9, y0 - 11, 24, 5, 1, '#6b5a4a');
    if (da(j, 'kupplung.anlasser')) s += box(x0 - 4, y0 - 26, 12, 24, 4, NACHT) + box(x0 - 3, y0 - 32, 10, 7, 2, '#8d979b');
    if (da(j, 'heben.lager')) s += [y0 + 6, y1 - 12].map((y) => box(x0 - 7, y, 9, 11, 3, NACHT)).join('');
    // Auspuff: vorn quer der erste Topf, dann ein langes Rohr, hinten quer der zweite
    const [tx, ty, tl, tw] = [m.tx, ...m.o.topf.slice(1)], pfad = `M29 ${M + 22}H${h - 62}Q${h - 44} ${M + 22} ${h - 34} ${M + 14}T${h - 6} ${M + 6}H${tx + 2}`;
    s += (los || ab('kruemmer') ? '' : [y0 + 12, y1 - 10].map((y) => hose(`M${x0 + 3} ${y}H24`, 9, HEISS)).join('')) + (los || ab('vtopf') ? '' : box(12, 98, 19, 96, 8, '#8d7d6c') + L('M17 108V184', '#fff', 1.6, .3) + L('M13 107h17M13 185h17', '#59646a', 1.4)) + (ab('rohr') ? '' : hose(pfad, 8, ROHR));
    return s + (ab('endtopf') ? '' : hose(`M${tx + 14} ${ty + 4}V${ty - 10}Q${tx + 14} ${m.o.ende[0]} ${tx + 24} ${m.o.ende[0]}H337`, 7, '#c5ccd0') + topf(tx, ty, tl, tw));
  }
  function trabantzonen(c, m) {
    const { v, h, R, x0, y0, gl } = m, rad = (x) => recht(x - R - 8, 0, 2 * R + 16, 56) + recht(x - R - 8, 218, 2 * R + 16, 56), s1 = v + R + 8, s2 = h - R - 8, [, ty, tl, tw] = m.o.topf;
    return { zonen: [['hachse', 'Hinterachse', recht(h - 62, 54, 40, 166) + recht(h - 22, 54, 54, 34) + recht(h - 22, 186, 54, 34) + recht(h - 12, 88, 26, 98) + rad(h), [h - 4, 12]], ['fahrwerk', 'Vorderachse', recht(v - 24, 54, 50, 36) + recht(v - 24, 184, 50, 36), [v + 62, 210]], ['lenkung', 'Lenkung', recht(v + 26, 58, 26, 158), [v + 74, 72]], ['rad', 'Bremse', rad(v), [v, 12]], trommelzone(m),
      ['kupplung', 'Getriebe', recht(x0 - 6, y0 - gl - 4, 66, gl + 2), [x0 + 28, y0 - gl * .62]], ['abgas', 'Auspuff', recht(8, 94, 26, 104) + recht(34, M + 10, h - 82, 24) + recht(h - 48, M - 6, m.tx - h + 48, 26) + recht(m.tx - 4, ty - 4, tl + 8, tw + 8) + recht(m.tx + 6, m.o.ende[0] - 11, 340 - m.tx - 6, 24), [(v + h) / 2 + 12, M + 44]]],
      unter: [['blech', recht(8, 28, 320, 218)], ['vorn', recht(0, 56, 30, 162)], ['heck', recht(312, 56, 28, 162)], ['schweller', recht(s1, 8, s2 - s1, 42) + recht(s1, 224, s2 - s1, 42)], ['leitung', recht(v + 54, 72, h - v - 120, 24)]], extra: [['kurbel', recht(x0 - 4, y0 - 2, 50, 74)]] };
  }

  // ---------- Ente ----------
  /* Ein flacher Kasten aus Stahlblech trägt alles. Vorn und hinten sitzt quer ein Rohr daran, und um dessen Enden schwenken vier Arme: die vorderen nach vorn, die hinteren nach hinten. Neben dem Kasten liegt auf jeder Seite ein Federtopf, an dem beide Arme ziehen.
     Kotflügel, Türen und Dach sind nur angeschraubt und tragen nichts. Vorn bremst sie innen am Getriebe. */
  const ENTE = { va: 46, ha: 42, topf: 51 }; // Achsrohr hinter dem Vorderrad und vor dem Hinterrad, Abstand der Federtöpfe zur Mitte
  function enteblech(c, j, m) {
    const f = (j && j.farbe) || c.farben[0], lack = ton(hell(f), .86), { v, h, R } = m, Y = (s, d) => M - s * d, x1 = v + 34;
    const haus = (x, s, w) => P(`M${z(x - R - 6)} ${Y(s, 58)}Q${z(x - R - 4)} ${Y(s, w)} ${z(x)} ${Y(s, w)}Q${z(x + R + 5)} ${Y(s, w)} ${z(x + R + 7)} ${Y(s, 58)}Z`, '#22282b');
    return P(`M14 ${M - 34}Q20 ${M - 42} 34 ${M - 44}H${x1 + 4}V${M + 44}H34Q20 ${M + 42} 14 ${M + 34}Z`, lack, 2) + P(`M22 ${M - 34}H${x1 + 2}V${M + 34}H22Z`, '#3a4448', 1.2)
      + P(`M${x1} 34H300Q318 36 320 58V216Q318 238 300 240H${x1}Z`, lack, 2) + P(`M${x1 + 4} 44H300Q310 46 311 60V214Q310 228 300 230H${x1 + 4}Z`, BLECH, 1.4)
      + [-88, -74, 74, 88].map((d) => L(`M${x1 + 12} ${M + d}H${h - R - 12}`, SICKE, 5) + L(`M${x1 + 12} ${M + d - 2.6}H${h - R - 12}`, '#6b787d', 1.1, .8)).join('') + reihe(5, (i) => L(`M${z(h + 4 + i * 11)} ${M - 62}V${M + 62}`, SICKE, 4))
      + beide((s) => [[v, 'karov.kotfl', 109, 40], [h, 'karoh.kotflh', 106, 38]].map(([x, k, w, l]) => (s > 0 && weg(j, k) ? '' : P(`M${z(x - l)} ${Y(s, 60)}Q${z(x - l + 1)} ${Y(s, w)} ${z(x - 4)} ${Y(s, w)}H${z(x + 6)}Q${z(x + l + 2)} ${Y(s, w)} ${z(x + l + 4)} ${Y(s, 60)}Z`, lack, 2) + haus(x, s, w - 5))).join(''))
      + (da(j, 'karov.stoss') ? box(5, 66, 7, 142, 3.5, '#c3ccd0', L('M8 72V202', '#fff', 1.4, .6)) : '') + (da(j, 'karoh.stossh') ? box(326, 66, 7, 142, 3.5, '#c3ccd0') : '');
  }
  function enteboden(c, j, m) {
    const { v, h } = m, Y = (s, d) => z(M - s * d), f = (k) => weg(j, `fahrwerk.${k}`), a = (s, k) => s > 0 && weg(j, `hachse.${k}`), t = (s, k) => s > 0 && weg(j, `ftopf.${k}`), i = (k) => weg(j, `ibrems.${k}`), los = weg(j, 'heben.motor'), g = getrDa(c, j), xv = v + ENTE.va, xh = h - ENTE.ha, q = ENTE.topf, H = '#7f8c92';
    const rohr = (x) => L(`M${z(x)} ${M - 66}V${M + 66}`, O, 14) + L(`M${z(x)} ${M - 65}V${M + 65}`, TRAEGER, 11) + L(`M${z(x - 3)} ${M - 62}V${M + 62}`, '#aab4b8', 1.8, .7);
    // Tank zwischen den hinteren Enden vom Rahmen
    let s = box(h - 24, M - 22, 62, 44, 6, SCHWARZ) + L(`M${z(h - 16)} ${M - 14}H${z(h + 30)}M${z(h - 16)} ${M + 14}H${z(h + 30)}`, '#4b565b', 2) + disc(z(h + 26), M, 4, '#8d979b', 1);
    // Motor: Kurbelgehäuse, links und rechts ein Zylinder. Dahinter Getriebe mit den beiden Bremsscheiben
    s += los ? box(24, M - 24, 34, 48, 4, '#1b2022') : beide((w) => box(26, w > 0 ? M - 47 : M + 19, 24, 28, 3, '#8d979b') + fins(29, w > 0 ? M - 43 : M + 23, 18, 20, 5) + box(27, w > 0 ? M - 53 : M + 46, 22, 7, 3, ALU)) + P(`M20 ${M - 14}L26 ${M - 21}H54V${M + 21}H26L20 ${M + 14}Z`, ALU) + reihe(4, (k) => L(`M${30 + k * 6} ${M - 15}V${M + 15}`, '#7b868a', 1.6)) + (weg(j, 'geblaese.rad') ? '' : box(12, M - 22, 7, 44, 2, NACHT) + reihe(6, (k) => L(`M13 ${M - 18 + k * 7}h5`, '#59646a', 1.6))) + (weg(j, 'oel.filter') ? disc(38, M - 26, 4, ALU, 1) : box(32, M - 33, 13, 12, 4, '#e8b23a')) + (weg(j, 'oel.ablass') ? disc(48, M + 8, 3.4, LOCH, 1) : disc(48, M + 8, 4.2, '#c9a24a', 1.2));
    if (g) s += drehen(54, M, 0, gehaeuse(60, 42, 0)) + disc(92, M + 5, 3.6, '#c9a24a', 1); else if (!los) s += box(54, M - 17, 6, 34, 2, STAHL) + box(59, M - 12, 5, 24, 1, '#6b5a4a');
    if (g) s += beide((w) => (w > 0 && i('scheibe') ? '' : box(v - 15, z(M - w * 21 - 2.5), 38, 5, 2, '#c5ccd0')) + (w > 0 && i('sattel') ? '' : box(v + 4, z(M - w * 21 - 7), 13, 14, 3, '#59646a')) + (w > 0 && f('antrieb') ? '' : welle(v + 2, M - w * 27, v, M - w * 80)));
    // Rahmen: vorn und hinten schauen seine Längsträger heraus, dazwischen ist er zu einem Kasten geschlossen
    s += beide((w) => { const y = z(M - w * 28); return L(`M18 ${y}H${z(xv)}M${z(xh)} ${y}H312`, O, 9) + L(`M18 ${y}H${z(xv)}M${z(xh)} ${y}H312`, H, 6.4) + L(`M20 ${y - 1.6}H${z(xv)}M${z(xh)} ${y - 1.6}H310`, '#aab4b8', 1.1, .7); }) + box(15, M - 32, 8, 64, 2, H);
    s += box(xv - 2, M - 34, xh - xv + 4, 68, 3, TRAEGER) + reihe(4, (k) => { const x = z(xv + 22 + k * (xh - xv - 44) / 3); return disc(x, M, 8.5, '#3a4448', 1.4) + disc(x, M, 5, '#262c2f', .6); }) + L(`M${z(xv + 6)} ${M - 28}H${z(xh - 6)}M${z(xv + 6)} ${M + 28}H${z(xh - 6)}`, '#aab4b8', 1.4, .6) + reihe(12, (k) => [M - 31, M + 31].map((y) => disc(z(xv + 6 + k * (xh - xv - 12) / 11), y, 1.1, '#59646a', .3)).join(''));
    s += L(`M${v + 40} ${M - 38}H${z(xh + 4)}L${z(h - 6)} ${M - 72}`, O, 3.2) + L(`M${v + 40} ${M - 38}H${z(xh + 4)}L${z(h - 6)} ${M - 72}`, '#58b368', 1.6); // Bremsleitung nach hinten
    // Achsrohre, Zahnstange im vorderen, die vier Schwingen
    s += rohr(xv) + rohr(xh) + [[xv, -20], [xv, 20], [xh, -20], [xh, 20]].map(([x, d]) => disc(z(x), M + d, 3, STAHL, 1)).join('');
    s += (weg(j, 'lenkung.axial') ? '' : stange(xv - 9, M - 18, v + 13, 66, 4.4) + stange(xv - 9, M + 18, v + 13, 2 * M - 66, 4.4)) + (weg(j, 'lenkung.getriebe') ? '' : box(z(xv - 13), M - 21, 9, 42, 3, ALU));
    const arm = (x, X, w) => { const y = Y(w, 68), r = x > X ? -1 : 1; return P(`M${z(x - r * 5)} ${z(y - w * 7)}Q${z(x + r * 14)} ${z(y - w * 11)} ${z(X)} ${Y(w, 82)}L${z(X + r * 2)} ${Y(w, 74)}Q${z(x + r * 18)} ${Y(w, 64)} ${z(x + r * 5)} ${z(y + w * 7)}Z`, '#6b777c') + gelenk(x, y, 7); };
    const daempfer = (x, X, w) => stange(x, Y(w, 66), X, Y(w, 60), 6.4, '#59646a') + stange(x, Y(w, 66), x + (X - x) * .42, Y(w, 63.5), 3, STAHL) + gelenk(x, Y(w, 66), 3.4) + gelenk(X, Y(w, 60), 3.4);
    s += beide((w) => (w > 0 && f('querlenker') ? '' : arm(xv, v + 2, w)) + (a(w, 'laengs') ? '' : arm(xh, h - 1, w)));
    // Federtöpfe mit ihren Zugstangen
    s += beide((w) => { const y = Y(w, q), a1 = z(xv + 21), a2 = z(xh - 20); return (t(w, 'zugv') ? '' : stange(a1 + 4, y, xv + 6, y, 3.6)) + (t(w, 'zugh') ? '' : stange(a2 - 4, y, xh - 6, y, 3.6)) + (t(w, 'messerv') ? '' : box(z(xv + 1), y - 5, 8, 10, 2, STAHL)) + (t(w, 'messerh') ? '' : box(z(xh - 9), y - 5, 8, 10, 2, STAHL)) + (t(w, 'rohr') ? '' : box(a1, y - 9, z(a2 - a1), 18, 4, '#3f4a4f') + L(`M${a1 + 6} ${y - 4}H${a2 - 6}`, '#7b888d', 2, .8) + L(`M${a1 + 7} ${y - 8}v16M${a2 - 7} ${y - 8}v16`, '#23282b', 1.4)) + (t(w, 'mansch') ? '' : box(a1 - 6, y - 5, 8, 10, 3, NACHT) + box(a2 - 2, y - 5, 8, 10, 3, NACHT)); });
    s += beide((w) => (w > 0 && f('federbein') ? '' : daempfer(v + 16, xv + 26, w)) + (a(w, 'daempfer') ? '' : daempfer(h - 12, xh - 24, w)));
    if (da(j, 'kupplung.anlasser')) s += box(54, M + 17, 26, 11, 4, NACHT);
    // Auspuff: quer unter dem Getriebe der erste Topf, dann links am Rahmen vorbei nach hinten
    const [ty, tl, tw] = m.o.topf.slice(1), yr = ty + tw / 2, ab = (k) => weg(j, `abgas.${k}`);
    s += (los || ab('rohr') ? '' : beide((w) => hose(`M46 ${Y(w, 42)}Q64 ${Y(w, 44)} 72 ${Y(w, 34)}H88`, 7, HEISS))) + (ab('vtopf') ? '' : box(84, M - 42, 19, 84, 8, '#8d7d6c') + L(`M89 ${M - 32}V${M + 32}`, '#fff', 1.6, .3) + L(`M85 ${M - 34}h17M85 ${M + 34}h17`, '#59646a', 1.4));
    return s + (ab('endtopf') ? '' : hose(`M96 ${M - 40}Q112 ${M - 46} 116 ${yr + 4}T${m.tx + 4} ${yr}M${m.tx + tl - 4} ${yr}H${h - 30}Q${h - 16} ${yr} ${h - 8} ${m.o.ende[0]}T${h + 24} ${m.o.ende[0]}H336`, 6.4, ROHR) + topf(m.tx, ty, tl, tw));
  }
  function entezonen(c, m) {
    const { v, h, R } = m, rad = (x) => recht(x - R - 8, 0, 2 * R + 16, 56) + recht(x - R - 8, 218, 2 * R + 16, 56), s1 = v + R + 8, s2 = h - R - 8, xv = v + ENTE.va, xh = h - ENTE.ha, q = ENTE.topf, [ty, tl, tw] = m.o.topf.slice(1);
    return { zonen: [['hachse', 'Hinterachse', recht(xh - 9, 68, 18, 138) + recht(xh + 9, 56, 60, 26) + recht(xh + 9, 192, 60, 26) + rad(h), [h - 2, 12]], ['fahrwerk', 'Vorderachse', recht(v - 14, 56, 62, 28) + recht(v - 14, 190, 62, 28), [v + 26, 206]], ['lenkung', 'Lenkung', recht(xv - 15, 84, 24, 106), [xv + 40, M + 25]], ['rad', 'Radlager', rad(v), [v, 12]], trommelzone(m),
      ['ftopf', 'Federtopf', recht(xv + 10, M + q - 13, xh - xv - 20, 26) + recht(xv + 10, M - q - 13, xh - xv - 20, 26), [(xv + xh) / 2 + 28, M + q]], ['kupplung', 'Getriebe', recht(56, M - 34, 26, 68), [90, M]], ['oel', 'Öl', recht(14, M - 34, 40, 68), [30, M]],
      ['abgas', 'Auspuff', recht(82, M - 44, 23, 88) + recht(m.tx - 26, ty - 4, tl + 30, tw + 8) + recht(m.tx + tl, m.o.ende[0] - 6, 340 - m.tx - tl, 20), [m.tx + tl / 2, ty + tw / 2]], ['tank', 'Tank', recht(h - 26, M - 24, 66, 48), [h + 7, M]]],
      unter: [['blech', recht(v + 34, 34, 286, 206)], ['vorn', recht(0, 62, 14, 150)], ['heck', recht(320, 62, 20, 150)], ['schweller', recht(s1, 8, s2 - s1, 40) + recht(s1, 226, s2 - s1, 40)], ['plattform', recht(xv + 9, M - 36, xh - xv - 18, 72)]], extra: [] };
  }

  /** Smart: Motor und Getriebe liegen quer im Heck, das Achsrohr läuft als U um sie herum und hängt vorn an einem einzigen Gelenk */
  function smartboden(c, j, m) {
    const { v, h } = m, Y = (s, d) => z(M - s * d), a = (k) => weg(j, `hachse.${k}`), los = weg(j, 'heben.motor'), ye = M - 8, xm = h - 62;
    // Kühlwasserrohre und Bremsleitung von vorn nach hinten, der Tank unter den Sitzen
    const rohre = `M${v + 24} ${M - 7}H${h - 112}M${v + 24} ${M + 7}H${h - 112}`, leitung = `M${v + 44} ${M - 50}H${h - 104}Q${h - 92} ${M - 50} ${h - 92} ${M - 66}H${h - 20}`;
    let s = L(leitung, O, 3.4) + L(leitung, '#aab2b5', 1.8) + box(h - 156, 72, 44, 130, 13, '#2f373b') + [92, 182].map((y) => box(h - 158, y - 4, 48, 8, 2, '#8d979b')).join('') + L(`M${h - 146} 108V166`, '#4d585d', 3) + L(rohre, O, 7) + L(rohre, '#8d979b', 4);
    // Hilfsrahmen, daran hängt der ganze Antrieb
    s += `<path fill-rule="evenodd" d="M${h - 84} 70H${h + 6}Q${h + 12} 70 ${h + 12} 76V198Q${h + 12} 204 ${h + 6} 204H${h - 84}ZM${h - 74} 80V194H${h + 2}V80Z" fill="${TRAEGER}" stroke="${O}" stroke-width="1.6"/>` + [[h - 78, 75], [h + 6, 75], [h - 78, 199], [h + 6, 199]].map(([x, y]) => disc(x, y, 3.2, STAHL, 1)).join('');
    s += (hatT(c, j) ? welle(h - 2, 118, h, 214) : '') + welle(h - 2, 88, h, 58);
    if (los) s += loch(c, j, xm - 4, ye - 6, 56, 74);
    else {
      s += box(xm, ye, 48, 68, 6, ALU) + (weg(j, 'riemen.daempfer') ? '' : box(xm + 14, ye + 69, 24, 7, 2, STAHL)) + (weg(j, 'riemen.lima') ? '' : box(xm - 12, ye + 40, 15, 24, 5, '#8b969b') + L(`M${xm - 8} ${ye + 46}h8M${xm - 8} ${ye + 52}h8M${xm - 8} ${ye + 58}h8`, '#59646a', 1.6)) + oelwanne(c, j, xm + 3, ye + 4, 41, 58, xm - 2, ye + 22);
      s += weg(j, 'abgas.turbo') ? '' : hose(`M${xm + 44} ${ye + 34}Q${h - 4} ${ye + 34} ${h + 8} ${ye + 30}`, 11, HEISS) + disc(xm + 50, ye + 34, 9, GUSS);
    }
    if (getrDa(c, j)) s += drehen(xm + 24, ye, -90, gehaeuse(56, 44, 0)) + disc(h - 3, 104, 13, ALU) + disc(h - 3, 104, 5, NACHT, 1.2) + disc(xm + 8, ye - 34, 3.6, '#b5763c', 1); else if (!los) s += box(xm + 6, ye - 7, 34, 7, 2, STAHL) + box(xm + 11, ye - 11, 24, 5, 1, '#6b5a4a');
    if (da(j, 'kupplung.nehmer') && getrDa(c, j)) s += box(xm - 9, ye - 32, 15, 24, 4, NACHT) + disc(xm - 1.5, ye - 38, 7, '#4d585d') + disc(xm - 1.5, ye - 38, 2.6, STAHL, 1);
    if (da(j, 'kupplung.anlasser')) s += box(xm + 38, ye - 26, 11, 24, 4, NACHT);
    // Achsrohr, Federn, Dämpfer und die zwei Zugstreben
    const bogen = `M${h} ${Y(1, 74)}H${h - 48}Q${h - 88} ${Y(1, 74)} ${h - 94} ${Y(1, 34)}L${h - 97} ${M}L${h - 94} ${Y(-1, 34)}Q${h - 88} ${Y(-1, 74)} ${h - 48} ${Y(-1, 74)}H${h}`;
    s += beide((q) => (a('strebe') ? '' : stange(h + 9, Y(q, 70), h + 15, Y(q, 16), 6) + gelenk(h + 9, Y(q, 70), 3.8) + gelenk(h + 15, Y(q, 16), 3.8)));
    s += (a('balken') ? '' : L(bogen, O, 15) + L(bogen, '#4d585d', 12) + L(bogen, '#7b868a', 2.4, .7)) + (a('lager') ? '' : box(h - 112, M - 13, 14, 26, 3, STAHL) + gelenk(h - 98, M, 7));
    s += beide((q) => (a('feder') ? '' : feder(h - 34, Y(q, 60), 11)) + (a('daempfer') ? '' : stange(h - 12, Y(q, 66), h - 14, Y(q, 50), 7, '#59646a') + gelenk(h - 14, Y(q, 49), 3.6)));
    // Auspuff mit Kat quer unter der Heckverkleidung
    const [ty, l, w] = [m.o.topf[1], m.o.topf[2], m.o.topf[3]], ab = weg(j, 'abgas.endtopf');
    s += ab ? '' : hose(`M${m.tx + l - 3} ${m.o.ende[0]}H337`, 8, '#c5ccd0') + topf(m.tx, ty, l, w) + box(m.tx - 7, ye + 20, 9, 22, 2, STAHL) + [ty + 34, ty + 80].map((y) => L(`M${m.tx + 2} ${y}h${l - 4}`, '#59656a', 2)).join('');
    return s + vorderachse(c, j, m);
  }
  function smartzonen(c, m) {
    const { v, h, R, tx } = m, rad = (x) => recht(x - R - 8, 0, 2 * R + 16, 56) + recht(x - R - 8, 218, 2 * R + 16, 56), s1 = v + R + 8, s2 = h - R - 8, xm = h - 62, ye = M - 8, [, ty, tl, tw] = m.o.topf;
    return { zonen: [['hachse', 'Hinterachse', recht(h - 114, 100, 26, 74) + recht(h - 98, 56, 62, 26) + recht(h - 98, 192, 62, 26) + rad(h), [h - 90, 212]], ['fahrwerk', 'Vorderachse', recht(v - 34, 58, 86, 158), [v + 60, 193]], ['lenkung', 'Lenkung', recht(lenkx(m) - 14, 62, 28, 150), [lenkx(m), 224]], ['rad', 'Bremse', rad(v), [v, 12]], trommelzone(m),
      ['kupplung', 'Getriebe', recht(xm - 12, ye - 60, 64, 60), [xm + 6, ye - 32]], ['oel', 'Öl', recht(xm - 8, ye, 56, 66), [xm + 22, ye + 36]], ['abgas', 'Abgas', recht(tx - 8, ty - 4, tl + 12, tw + 8) + recht(tx + tl, M - 12, 340 - tx - tl, 24), [tx + 6, ty + tw + 18]], ['tank', 'Tank', recht(h - 158, 70, 48, 134), [h - 134, M]]],
      unter: [['blech', recht(8, 28, 320, 218)], ['vorn', recht(0, 56, 30, 162)], ['heck', recht(312, 56, 28, 162)], ['schweller', recht(s1, 8, s2 - s1, 42) + recht(s1, 224, s2 - s1, 42)], ], extra: [['wasserrohr', recht(v + 54, M - 14, h - v - 214, 28)]] };
  }

  // ---------- Bühne ----------
  /** weit = Abstand der Aufnahmepunkte von der Mitte. Liegen sie innen am Rahmen, brückt auf der Scherenbühne ein Kantholz den Weg dorthin */
  function heben(j, m, weit = 101) {
    const n = buehne(j), G = '#f2b632', D = '#d99a1c', innen = weit < 90, x1 = m.v + (innen ? 62 : m.R + 26), x2 = m.h - (innen ? 58 : m.R + 26), x = (x1 + x2) / 2;
    if (!n) return beide((s) => [x1, x2].map((q) => { const y = M - s * weit; return box(q - 11, y - 9, 22, 18, 3, '#3d5f7d') + box(q - 7.5, y - 5.5, 15, 11, 2, '#2b4459') + disc(q, y, 4.4, '#8d979b', 1.4); }).join('')); // Unterstellböcke
    if (n === 1) return beide((s) => box(x1 - 22, s > 0 ? 28 : 226, x2 - x1 + 44, 20, 3, D) + L(`M${x1 - 14} ${s > 0 ? 38 : 236}H${x2 + 14}`, '#24312b', 2, .5) + [x1, x2].map((q) => box(q - 12, s > 0 ? 30 : 228, 24, 16, 3, NACHT) + (innen ? box(q - 5, s > 0 ? 34 : M + weit - 6, 10, M - weit + 6 - 34, 2, '#b98a55') : '')).join(''));
    return beide((s) => { const y = (d) => M - s * d, w = weit + 1; return [x1, x2].map((q) => L(`M${x} ${y(148)}L${q} ${y(w)}`, O, 17) + L(`M${x} ${y(148)}L${q} ${y(w)}`, D, 14) + L(`M${x + (q - x) * .45} ${y(148 - (148 - w) * .45)}L${q} ${y(w)}`, O, 13) + L(`M${x + (q - x) * .45} ${y(148 - (148 - w) * .45)}L${q} ${y(w)}`, G, 10) + disc(q, y(w), 10, NACHT) + disc(q, y(w), 4, '#59646a', 1)).join('') + box(x - 22, s > 0 ? -340 : 276, 44, 340, 4, G); });
  }

  function malen(c, j) {
    const m = masse(c), { v, h, b, o } = m, flach = b === 'strom', luft = !!c.luftkuehl;
    if (luft) return `<rect x="-200" y="-300" width="740" height="860" fill="#59625f"/>` + kaeferblech(c, j, m) + kaeferboden(c, j, m) + raeder(c, j, m) + heben(j, m);
    if (c.zweitakt) return `<rect x="-200" y="-300" width="740" height="860" fill="#59625f"/>` + blech(c, j, m) + trabantboden(c, j, m) + raeder(c, j, m) + heben(j, m);
    if (c.ente) return `<rect x="-200" y="-300" width="740" height="860" fill="#59625f"/>` + enteblech(c, j, m) + enteboden(c, j, m) + raeder(c, j, m) + heben(j, m, 27);
    if (c.boden) return `<rect x="-200" y="-300" width="740" height="860" fill="#59625f"/>` + blech(c, j, m) + smartboden(c, j, m) + raeder(c, j, m) + heben(j, m);
    let s = `<rect x="-200" y="-300" width="740" height="860" fill="#59625f"/>` + blech(c, j, m) + tank(m) + reserverad(m) + harntank(c, j, m);
    if (!flach && b !== 'heck') { const T = b === 'quer' ? M + neben(c) : M - (o.zwei ? 0 : MB.B(c).um ? 27 : -27); s += o.rahmen ? '' : schild(v + (b === 'quer' ? 46 : 62), h - 46, T, o.zwei ? 92 : 34); }
    if (!flach) s += L(`M${v + 44} ${M - 50}H${h - 50}M${v + 44} ${M - 45}H${h - 50}`, O, 3.6) + L(`M${v + 44} ${M - 50}H${h - 50}`, '#3f7f55', 1.9) + L(`M${v + 44} ${M - 45}H${h - 50}`, '#aab2b5', 1.9); // Brems- und Kraftstoffleitung
    if (o.rahmen) s += beide((q) => { const y = M - q * 45; return L(`M10 ${y}H330`, O, 17) + L(`M10 ${y}H330`, '#353e42', 14) + L(`M14 ${y - 4}H326`, '#59646a', 1.6); }) + [24, v + 120, h + 14, 322].map((x) => box(x - 6, 92, 12, 90, 2, '#353e42')).join('');
    if (!flach) s += endrohre(c, j, m);
    s += hinterachse(c, m, j) + vorderachse(c, j, m) + (b === 'quer' ? querMotor(c, j, m) : b === 'heck' ? heckMotor(c, j, m) : flach ? akku(c, j, m) + (o.emotor ? eVorn(c, j, m) : eMotor(j, m)) : laengsMotor(c, j, m));
    if (c.id === 'prius') s += akku(c, j, m);
    if (!flach) s += auspuff(c, j, m);
    if (!flach && da(j, 'oel.schutz')) s += wanneUnten(c, m);
    return s + raeder(c, j, m) + heben(j, m);
  }
  const raeder = (c, j, { v, h, R }) => [[v, 1], [v, -1], [h, 1], [h, -1]].map(([x, q]) => (x === v && c.ente ? box(x - 8, q > 0 ? 51 : 2 * M - 60, 16, 9, 2, '#8d979b') : (x === v ? schlicht(c) : Trommel.hat(c)) ? trommel(x, q, q > 0 && weg(j, x === v ? 'rad.trommel' : 'bremst.trommel')) : bremse(x, q, j, q > 0 && (x === v ? 'rad' : 'bremsh'))) + (q > 0 && weg(j, x === v ? 'rad.rad' : 'hachse.rad') ? '' : rad(x, q, R))).join('');
  /** Unterfahrschutz: deckt den Motor von unten ab */
  function schutzlage(m) { const { v, h, b } = m; return b === 'quer' ? [14, 126, v + 2, 86] : b === 'heck' ? [h + 20, 92, 62, 90] : b === 'vorn' ? [14, 98, v - 12, 78] : [16, 98, v + 16, 78]; }
  const wanneUnten = (c, m) => { const [x, y, w, l] = schutzlage(m), p = m.o.rahmen ? '#5d696e' : '#2f373b'; return P(`M${x + 8} ${y}H${x + w - 6}Q${x + w} ${y} ${x + w} ${y + 6}V${y + l - 6}Q${x + w} ${y + l} ${x + w - 6} ${y + l}H${x + 8}Q${x} ${y + l - 4} ${x} ${y + l * .5}Q${x} ${y + 4} ${x + 8} ${y}Z`, p) + reihe(4, (i) => L(`M${x + 12} ${z(y + l * (i + 1) / 5)}H${x + w - 12}`, '#1b2022', 3) + L(`M${x + 12} ${z(y + l * (i + 1) / 5 - 2)}H${x + w - 12}`, '#59646a', 1)) + [[8, 9], [w - 8, 9], [8, l - 9], [w - 8, l - 9], [w / 2, 7], [w / 2, l - 7]].map(([a, d]) => disc(z(x + a), z(y + d), 3, '#aab2b5', 1)).join(''); };

  // ---------- Flächen zum Antippen ----------
  const ACHSE = {
    verbund: ['Verbundlenkerachse', 'Zwei Längsarme, verbunden durch einen Träger, der sich verdrehen darf. Einfach, leicht und haltbar. Spur und Sturz sind fest. Stimmen sie nicht, ist etwas verbogen.'],
    mehr: ['Mehrlenkerachse', 'Jedes Hinterrad hängt an mehreren Lenkern. Das rollt ruhiger und lenkt genauer. Dafür gibt es mehr Gummilager, die ausschlagen, und die Spur lässt sich hinten einstellen.'],
    doppel: ['Doppelquerlenkerachse', 'Oben und unten hält je ein Dreieckslenker das Rad. Federt es ein, bleibt es fast senkrecht. Das kommt aus dem Rennsport.'],
    starr: ['Starrachse', 'Beide Räder sitzen auf einem durchgehenden Rohr, in der Mitte steckt das Differential. Unverwüstlich, aber schwer. Fährt ein Rad über einen Stein, kippt das andere mit.'],
    blatt: ['Starrachse mit Blattfedern', 'Die langen Blattfedern federn und halten zugleich die Achse an ihrem Platz. Bricht ein Blatt, steht das Auto hinten schief.'],
    schraeg: ['Schräglenkerachse', 'Jedes Hinterrad hängt an einem Dreieckslenker, der schräg gelagert ist. Das baut flach, darum bleibt innen viel Laderaum.'],
  };
  ACHSE.laengs = ['Gezogene Schwingen', 'Jedes Hinterrad sitzt am Ende von einem eigenen Arm, der vorn in einem dicken Querrohr auf Rollenlagern pendelt. Neben ihm liegt sein Federzylinder mit einer Kugel.'];
  const DREHSTAB = ['Gezogene Schwingen mit Drehstäben', 'Jedes Hinterrad sitzt am Ende von einem eigenen Arm, der vorn in einem dicken Querrohr auf Rollenlagern pendelt. Schraubenfedern gibt es nicht: Neben dem Rohr liegen quer zwei Stäbe aus Federstahl, und jeder wird verdreht, wenn sein Rad einfedert. Darum ist der Kofferraum so flach und breit.'], GERADE = ['Längslenker am Rohrrahmen', 'Jedes Hinterrad hängt an einem Arm, den zwei Gummilager an einem Rahmen aus Stahlrohr halten. In demselben Rahmen sitzt das Differential. Rost beginnt innen im Rohr, von außen sieht man ihn erst spät.'],
    BLATTAN = ['Starrachse mit Blattfedern', 'Ein durchgehendes Rohr mit dem Differential in der Mitte. Die langen Blattfedern federn und halten zugleich die Achse an ihrem Platz. Bricht ein Blatt, steht das Auto hinten schief.'],
    TRAEGT = ['Schräglenkerachse', 'Jedes Hinterrad hängt an einem Dreieckslenker, der schräg gelagert ist. Beide Lenker und das Differential sitzen an einem Querträger, und den halten nur zwei dicke Gummitonnen an der Karosserie.'],
    achsart = (c) => (Achsen.HD(c).traeger ? TRAEGT : Achsen.HD(c).drehstab ? DREHSTAB : Achsen.HD(c).gerade ? GERADE : BODEN[c.id].hinten === 'blatt' && kardan(c) ? BLATTAN : ACHSE[BODEN[c.id].hinten]);
  ACHSE.pendel = ['Pendelachse', 'Jedes Hinterrad sitzt am Ende von einem Rohr, das am Getriebe pendelt. Federt es aus, stellt sich das Rad schräg. Wer in der Kurve erschrickt und vom Gas geht, hebt das Heck, und die Reifen verlieren Halt.'];
  ACHSE.schwinge = ['Gezogene Schwingen', 'Jedes Hinterrad sitzt am Ende von einem Arm, der um ein Querrohr vor dem Rad schwenkt. Sein Hebel zieht an der Feder im Federtopf, und dieselbe Feder trägt auf dieser Seite auch das Vorderrad.'];
  ACHSE.quer = ['Querblattfeder mit Dreieckslenkern', 'Eine einzige Blattfeder reicht von einem Hinterrad zum anderen. In der Mitte ist sie am Boden festgeklemmt. Jedes Rad führt ein Dreieckslenker mit zwei Gummilagern.'];
  ACHSE.dedion = ['De-Dion-Achse', 'Ein Stahlrohr verbindet beide Hinterräder. Es ist zu einem U gebogen und läuft vorn um Motor und Getriebe herum. Am Auto hängt es dort an einem einzigen Gelenk, hinten halten es zwei Zugstreben zur Seite. Der Achsantrieb sitzt am Getriebe und federt nicht mit.'];
  const TANK = {
    sitz: ['Kraftstofftank', 'Er liegt unter den Sitzen, zwischen den Achsen. 33 Liter passen hinein, und die Pumpe steckt darin.'],
    sattel: ['Satteltank', 'Er liegt wie ein Sattel über dem Tunnel, eine Hälfte links, eine rechts. Die Pumpe sitzt nur in einer. Eine kleine Strahlpumpe saugt den Sprit aus der anderen herüber.'],
    links: ['Kraftstofftank', 'Er liegt links unter dem Boden, weil rechts der Auspuff läuft. Gehalten wird er von Stahlbändern. Rosten die durch, hängt der Tank schief.'],
    vorn: ['Kraftstofftank', 'Er liegt vorn, weil hinten der Motor sitzt. Ist er fast leer, wird die Vorderachse leichter, und das merkt man beim Lenken.'],
    heck: ['Kraftstofftank', 'Er sitzt hinter der Achse in einer Stahlwanne. Die hält im Gelände Steine und Wurzeln ab.'],
    oben: ['Leitungen vom Tank', 'Der Tank steht bei diesem Auto im Kofferraum, hinter der Rückbank und über der Achse. Dort ist er bei einem Auffahrunfall gut geschützt. Von unten sieht man nur die Gummistopfen, durch die seine Leitungen gehen.'],
    quer: ['Kraftstofftank', 'Er liegt vor der Hinterachse, dort ist er bei einem Auffahrunfall geschützt. Gehalten wird er von Stahlbändern. Rosten die durch, hängt der Tank schief.'],
  };
  /** Teile ohne eigene Baugruppe: Name und was sie tun */
  const SAGT = {
    blech: (c) => (c.ente ? ['Bodenblech', 'Dünn und gewellt, damit es nicht scheppert. Es trägt nur die Füße, die Kraft geht durch den Rahmen in der Mitte.'] : c.zweitakt ? ['Bodenblech', 'Der Boden gehört zum Gerippe aus Stahl, das das ganze Auto trägt. Nur die Haut darüber ist aus Kunststoff. Darum schaut ein Trabant außen gesund aus, auch wenn unten der Rost sitzt.'] : BODEN[c.id].rahmen ? ['Leiterrahmen', 'Zwei dicke Stahlträger mit Querstreben tragen Motor, Achsen und Karosserie. Im Gelände darf er sich verwinden, das Blech darüber bleibt heil.'] : ['Bodenblech', 'Zusammen mit Schwellern und Längsträgern trägt es das ganze Auto. Unterbodenschutz hält den Rost ab. Wird er rissig, rostet es darunter, ohne dass man es sieht.']),
    vorn: (c) => c.ente ? ['Stoßstange vorn', 'Ein schmales Blech an zwei Haltern, die am Rahmen sitzen. Mit ihr parkt man, ein Unfall geht durch.'] : c.kotfluegel ? ['Stoßstange vorn', 'Verchromter Stahl. Zwei Arme halten sie, und die gehen durch die Kotflügel nach innen zur Karosserie.'] : ['Stoßfänger vorn', c.bumper === 'chrom' ? 'Verchromter Stahl, direkt an den Rahmen geschraubt. Er gibt kaum nach, darum trifft ein Rempler hier gleich den Rahmen.' : 'Außen Kunststoff, dahinter ein Querträger aus Metall. Er fängt kleine Rempler ab, bevor es den Kühler trifft.'],
    heck: (c) => c.ente ? ['Stoßstange hinten', 'Zwei Halter tragen sie, und die sitzen hinten am Rahmen.'] : c.kotfluegel ? ['Stoßstange hinten', 'Auch hinten verchromter Stahl. Zum Motorausbau kann sie dranbleiben, das Heck muss nur hoch genug stehen.'] : ['Stoßfänger hinten', c.bumper === 'chrom' ? 'Auch hinten verchromter Stahl. In seiner Mitte sitzt die Aufnahme für den Anhänger.' : 'Auch hier steckt hinter der Verkleidung ein Querträger, der bei einem leichten Auffahrunfall nachgibt.'],
    schweller: (c) => (c.ente ? ['Schweller', 'Er hält nur die Karosserie zusammen. Wer hier anhebt, drückt das Blech ein. Bühne und Böcke gehören innen unter den Rahmen, dort, wo die Achsrohre sitzen.'] : BODEN[c.id].rahmen ? ['Aufnahmepunkt', 'Dieses Auto hebt man am Rahmen an. Das Blech daneben würde nur eingedrückt.'] : ['Schweller mit Aufnahmepunkt', 'An vier Stellen ist er verstärkt. Nur dort dürfen Bühne, Böcke und Wagenheber ansetzen, daneben drückt es das Blech ein.']),
    tank: (c) => (c.ente ? ['Kraftstofftank', 'Er liegt hinter der Hinterachse unter dem Kofferraum, zwischen den Enden vom Rahmen. Die Pumpe sitzt vorn am Motor und saugt das Benzin durch das ganze Auto.'] : TANK[BODEN[c.id].tank]),
    plattform: ['Rahmen', 'Zwei Träger, oben und unten mit Blech geschlossen: ein flacher Kasten. An ihm hängen Motor, Achsen und Federn. Er rostet von innen, und von außen sieht man das lange nicht.'],
    reserve: (c) => (BODEN[c.id].rad === 'korb' ? ['Reserverad im Korb', 'Es hängt unter dem Boden im Freien. Bewegt man die Halterung nie, rostet sie fest, und bei einer Panne bekommt man das Rad nicht heraus.'] : ['Reserveradmulde', 'Eine Vertiefung im Kofferraumboden. Leckt hinten eine Dichtung, sammelt sich hier das Wasser. Unten sitzt ein Stopfen zum Ablassen.']),
    leitung: (c) => (c.zweitakt ? ['Bremsleitung', 'Sie läuft vom Motorraum nach hinten. Eine Benzinleitung gibt es nicht, denn der Tank steht vorn unter der Haube. Mit einer angerosteten Bremsleitung gibt es kein Pickerl.'] : ['Brems- und Kraftstoffleitungen', 'Sie laufen vom Motorraum nach hinten. Aus Stahl rosten sie am liebsten unter den Haltern, wo der Schmutz liegen bleibt. Mit einer angerosteten Bremsleitung gibt es kein Pickerl.']),
    wasserrohr: ['Kühlwasserrohre', 'Der Motor sitzt hinten, der Kühler vorn. Zwei Rohre bringen das Wasser unter dem Boden hin und zurück. Darum braucht das Entlüften bei diesem Auto Geduld.'],
    kurbel: ['Kurbelgehäuse', 'Eine Ölwanne gibt es nicht und auch keine Ablassschraube: Geschmiert wird der Motor vom Öl im Benzin. In diesem Gehäuse verdichten die Kolben von unten das Gemisch, darum muss es dicht sein.'],
    traeger: ['Träger vom Getriebe zum Differential', 'Der Aluträger verbindet beide zu einem starren Stück. Beim Gasgeben verwindet sich nichts, darum hängt der MX-5 so direkt am Pedal.'],
    getriebe: ['Getriebe mit zwei E-Maschinen', 'Ein Planetensatz verbindet Benziner, E-Maschinen und Räder. Kupplung, Anlasser und Rückwärtsgang gibt es nicht. Rückwärts fährt er rein elektrisch.'],
    zentralrohr: ['Zentralrohr', 'Das Rückgrat vom Käfer. In ihm laufen Benzinleitung, Gaszug, Kupplungsseil, Handbremsseile und die Schaltstange nach hinten. Ein Rahmen wie bei anderen Autos ist nicht nötig.'],
    trittbrett: ['Trittbrett', 'Es ist an den Schweller geschraubt und trägt nichts. Angehoben wird unter dem Schweller, dort sitzt auch die Aufnahme für den Wagenheber.'],
    mulde: ['Mulde vom Reserverad', 'Hier steht das Reserverad schräg im Bug. Sammelt sich Wasser darin, rostet die Mulde von innen durch.'],
    heizrohr: ['Heizrohr zum Schweller', 'Durch dieses Rohr kommt die warme Luft vom Auspuff und läuft durch den Schweller nach vorn. Rostet der Schweller durch, ist die Heizung weg, und das Auto verliert seine Festigkeit.'],
    bug: ['Wanne vom vorderen Kofferraum', 'Vorn sitzt bei diesem Auto kein Motor. Vor der Wanne liegen nur die Kühler.'],
  };
  const sagt = (id, c) => (typeof SAGT[id] === 'function' ? SAGT[id](c) : SAGT[id]);
  /** Wo der Auspuff liegt, etwas breiter als er selbst, damit der Finger ihn trifft */
  function auspuffzone(c, m) {
    const { h, b } = m, spann = (x, a, e, l) => recht(x, Math.min(a, e) - 15, l, Math.abs(a - e) + 30);
    return straenge(c, m).map(([, q]) => {
      const [x, y, l, w] = q.topf, e = x + l, topf = recht(x - 4, y - 4, l + 8, w + 8);
      if (b === 'heck') return topf + recht(h - 26, q.T - 16, x - h + 26, 32) + recht(e, q.aus[0] - 11, 340 - e, 22);
      const vorn = recht(q.fx - 8, q.T - 18, q.ab - q.fx + 12, 36);
      if (q.davor) return vorn + recht(q.ab, q.T - 15, Math.max(0, x - 24 - q.ab), 30) + spann(Math.max(q.ab, x - 28), q.T, q.ein, 28) + topf + recht(e, q.ein - 14, h - 10 - e, 28) + q.aus.map((a) => spann(h - 12, q.ein, a, 42) + recht(h + 26, a - 13, 314 - h, 26)).join('');
      return vorn + recht(q.ab, q.T - 15, h - 40 - q.ab, 30) + spann(h - 42, q.T, q.ein, x - h + 42) + topf + recht(e, Math.min(...q.aus) - 11, 340 - e, Math.max(...q.aus) - Math.min(...q.aus) + 22);
    }).join('');
  }
  /** Erst wenn das Hinterrad ab ist, kommt man an die Trommelbremse */
  const scheibenzone = ({ h, R }) => ['bremsh', 'Bremse', recht(h - R - 4, 28, 2 * R + 8, 32), [h, 42]];
  const trommelzone = ({ h, R }) => ['bremst', 'Trommel', recht(h - R - 4, 28, 2 * R + 8, 32), [h, 42]];
  function plan(c) {
    if (c.luftkuehl) { const m = masse(c), p = kaeferzonen(c, m); p.zonen.push(trommelzone(m)); return p; }
    if (c.zweitakt) return trabantzonen(c, masse(c));
    if (c.ente) return entezonen(c, masse(c));
    if (c.boden) return smartzonen(c, masse(c));
    const m = masse(c), { v, h, R, b, o, x0, x1, y0, gl, ende } = m, raeder = (x) => recht(x - R - 8, 0, 2 * R + 16, 56) + recht(x - R - 8, 218, 2 * R + 16, 56), zonen = [['hachse', 'Hinterachse', recht(h - 62, 58, 90, 158) + raeder(h), [h - 4, 12]], ['fahrwerk', 'Vorderachse', recht(v - (b === 'strom' && !o.emotor ? 18 : 34), 58, o.lenkung ? (b === 'strom' ? 56 : 74) : 86, 158), [v + 64, lenkx(m) > v ? 193 : 208]], ['lenkung', 'Lenkung', recht(lenkx(m) - 14, 62, 28, 150), [lenkx(m), 224]], ['rad', 'Bremse', raeder(v), [v, 12]]];
    const s1 = v + R + 8, s2 = h - R - 8, unter = [['blech', recht(8, 28, 320, 218)], ['vorn', recht(0, 56, 32, 162)], ['heck', recht(312, 56, 28, 162)], ['schweller', recht(s1, 8, s2 - s1, 42) + recht(s1, 224, s2 - s1, 42)]], extra = [];
    if (Trommel.hat(c)) zonen.push(trommelzone(m)); else if (Hbremse.hat(c)) zonen.push(scheibenzone(m));
    if (Hydro.ist(c)) zonen.push(['hydro', 'Hydraulik', [-1, 1].map((s) => recht(h - 38, M - s * 47 - 14, 54, 28)).join(''), [h + 26, M + 78]]);
    if (b === 'strom') {
      zonen.push(['hv', 'Hochvolt', recht(v + 40, 50, h - 78 - v, 174), [(v + h) / 2, o.emotor ? 90 : 176]]); if (o.emotor) zonen.push(['eantr', 'E-Antrieb', recht(v - 50, 78, 56, 118), [v - 16, 150]]); else { unter.push(['bug', recht(20, 82, v - 38, 110)]); zonen.push(['eantr', 'E-Antrieb', recht(h - 26, 100, 48, 74), [h - 2, 137]]); }
      return { zonen, unter, extra };
    }
    const T = { quer: [[h - 104, 62, 60, 62], [h - 104, 150, 60, 62]], sattel: [[h - 96, 60, 58, 58], [h - 96, 156, 58, 58]], links: [[h - 132, 48, 92, 70]], vorn: [[v + 14, 92, 60, 90]], heck: [[h + 20, 80, 54, 114]], oben: [[h - 74, 70, 44, 56]] }[o.tank];
    if (Tank.hat(c)) zonen.push(['tank', 'Tank', T.map((q) => recht(...q)).join(''), { quer: [h - 74, 93], sattel: o.zwei ? [h - 62, 182] : [h - 67, 89], links: [h - 86, 83], vorn: [v + 44, M], heck: [h + 47, M], oben: [h - 52, 78] }[o.tank]]); unter.push(['leitung', b === 'heck' ? recht(v + 78, 70, h - v - 128, 28) : recht(v + 54, 66, h - v - 158, 30)]);
    if (o.rad) { const [x, y] = radort(m); unter.push(['reserve', recht(x - 28, y - 28, 56, 56)]); }
    if (c.adblue) { const [x, y] = radort(m); zonen.push(['adblue', 'AdBlue', recht(x - 29, y - 30, 58, 62), [x + 2, y + (y > M ? -39 : 39)]]); }
    // Getriebe mit Kardanwelle, Ölwanne unter ihrem Schutz, Auspuff
    const [sx, sy, sw, sl] = schutzlage(m), g = b === 'quer' ? recht(x0 - 2, y0 - gl - 4, 66, gl + 2) : b === 'heck' ? recht(ende - 4, M - 28, gl + 4, 56) : recht(x1 - 2, M - 30, gl + 6, 60);
    if (c.id === 'prius') extra.push(['getriebe', g]); else zonen.push([gs(c), auto(c) ? 'Automatik' : 'Getriebe', g, b === 'quer' ? [x0 + 26, y0 - gl * .62] : [(b === 'heck' ? ende + 34 : x1 + gl * .52), M]]);
    zonen.push(['oel', 'Öl', recht(sx - 2, sy - 2, sw + 4, sl + 4), [sx + sw / 2, sy + sl / 2]]);
    const q = strang(c, m, 1); zonen.push(['abgas', 'Abgas', auspuffzone(c, m), o.schild || b === 'heck' ? o.schild || [h + 10, 62] : q.davor ? [m.tx + q.topf[2] / 2, q.ein + 24] : [Math.max((q.ab + h - 40) / 2, q.T < M ? 0 : v + 138), q.T + (q.T < M ? -22 : 24)]]);
    if (c.id === 'prius') zonen.push(['hv', 'Hochvolt', recht(v + 52, 99, h - v - 44, 22) + recht(h + 8, 99, 52, 50), [h - 6, 94]]);
    // Kardanwelle und Differential, beim zuschaltbaren Allrad auch das Verteilergetriebe und die Welle nach vorn
    if (kardan(c)) { const quer = b === 'quer', von = quer ? v + 22 : ende, vx = ende + (o.frei ? 30 : 0); zonen.push(['strang', 'Kardan', recht(von + 2, M - 14, h - 24 - von, 28) + recht(h - 26, 113, 48, 48) + (c.starr ? recht(vx - 28, 96, 38, 28) + recht(v + 14, 100, vx - 42 - v, 18) : ''), [quer ? (v + h) / 2 - 6 : Math.max((ende + h) / 2 - 8, x1 + gl * .52 + (auto(c) ? 69 : 64)), M]]); }
    if (o.traeger) extra.push(['traeger', recht(ende - 26, M - 26, h + 2 - ende, 19)]);
    return { zonen, unter, extra };
  }

  const ANTRIEB = { quer: 'Vorderradantrieb', vorn: 'Vorderradantrieb', laengs: 'Hinterradantrieb', heck: 'Heckmotor', strom: 'Heckantrieb' }, HINTEN = { verbund: 'Verbundlenker', mehr: 'Mehrlenker', doppel: 'Doppelquerlenker', starr: 'Starrachse', blatt: 'Blattfedern', schraeg: 'Schräglenker', laengs: 'gezogene Schwingen', pendel: 'Pendelachse', schwinge: 'gezogene Schwingen', quer: 'Querblattfeder', dedion: 'De-Dion-Achse' };
  const antrieb = (c) => (c.starr ? 'Allradantrieb, zuschaltbar' : Strang.vordiff(c) ? 'Allradantrieb, hinten über eine Viskokupplung' : c.allrad ? 'Allradantrieb, ständig' : BODEN[c.id].emotor ? 'Vorderradantrieb' : ANTRIEB[bau(c)]), kurz = (c) => `${antrieb(c).split(',')[0]}, hinten ${Achsen.HD(c).gerade ? 'Längslenker' : HINTEN[BODEN[c.id].hinten]}`;
  /** Für das Handbuch */
  const daten = (c) => [['Antrieb', bau(c) === 'heck' ? 'Heckmotor, Hinterradantrieb' : antrieb(c)], ['Hinterachse', achsart(c)[0]]];
  const hinweis = () => 'So sieht das Auto von unten aus. Vorn ist links, die Fahrerseite oben.';
  window.Boden = { BODEN, kardan, plan, malen, name: () => 'Unterboden', kurz, hinweis, sagt, daten };
  Object.assign(Boden, Raum.ansicht(Boden));
})();
