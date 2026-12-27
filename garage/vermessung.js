/* Achsvermessung: Sollwerte je Auto, die wirklichen Winkel am Auto und das Messprotokoll.

   Alle Winkel stehen in Minuten, 60 Minuten sind ein Grad. Paare sind immer [links, rechts].
   Sturz    minus: Das Rad kippt oben nach innen.
   Spur     plus = Vorspur: Die Räder zeigen vorn zueinander. Minus = Nachspur: Sie zeigen auseinander.
   Nachlauf plus: Die Lenkachse ist oben nach hinten geneigt. Er stellt das Lenkrad von selbst gerade.

   Die Winkel eines Autos entstehen in drei Schritten:
   1. SOLL nennt den Zustand ab Werk. Jedes Auto liegt ein Stück daneben, aber in der Toleranz (aus seiner Fahrgestellnummer gewürfelt).
   2. Ein Fehler verstellt sie, Feld achse am Fehler: { ev: [-34, 32] } gilt, bis jemand neu einstellt.
      Unter krumm steht, was erst mit dem neuen Teil bis verschwindet: { krumm: { sv: [0, 98] }, bis: 'fahrwerk.querlenker' }.
      zahn = Grad, um die das Lenkrad auf seiner Verzahnung versetzt sitzt, bei einer Starrachse vorn über die Länge der Schubstange. hoehe = Millimeter an den vier Rädern [vl, vr, hl, hr].
   3. Wer einstellt oder ein Teil der Achse tauscht, legt sie neu fest: j.achse = { ev, eh, sv, sh, nl, zahn }. */
(() => {
  /* sv, sh  Sturz vorn und hinten je Rad  [Soll, Toleranz]
     nl      Nachlauf je Rad               [Soll, Toleranz, rechts um so viel mehr]. Fehlt er, nennt ihn das Datenblatt nicht
     ev, eh  Gesamtspur vorn und hinten    [Soll, Toleranz]
     fahr    so schräg darf die Hinterachse stehen
     h       Standhöhe vorn und hinten in Millimetern, von der Nabenmitte zur Kotflügelkante
     q       woher die Werte kommen
     wie     womit man verstellt, was sich verstellen lässt. Was hier nicht steht, ist ab Werk fest:
             sv  bein (Schrauben am Federbein), dom (Stützlager verschieben), nut (Schrauben mit Nut), traeger (Achsträger verschieben), exz (Exzenter), buchse (Exzenterbuchse um den Zapfen vom Traggelenk)
             nl, sh, eh  exz (Exzenter), nut, keil (Keilscheiben hinter dem Achszapfen), bock (Lagerbock vom Längslenker mit Langlöchern) oder strebe (Achsrohr in den Langlöchern der Federstrebe) */
  const WERK = 'Werksangabe für dieses Auto', TYP = 'typische Werte für diese Bauart, nicht aus dem Datenblatt';
  const SOLL = {
    trabant: { sv: [95, 18], ev: [29, 10], sh: [-166, 18], eh: [10, 29], fahr: 15, q: 'Werte aus dem Ratgeber von 1987. Dort stehen sie in Millimetern, hier sind sie in Winkel umgerechnet', wie: {} },
    ente: { sv: [60, 45], nl: [900, 40], ev: [-18, 9], sh: [0, 30], eh: [0, 36], fahr: 15, q: 'Rundwerte für die Ente, die Spur ist aus Millimetern umgerechnet', wie: {} },
    kaefer: { sv: [30, 20], nl: [200, 60], ev: [30, 15], sh: [60, 60], eh: [0, 15], fahr: 10, q: WERK, wie: { sv: 'buchse', eh: 'strebe' } },
    golf2: { sv: [-30, 20], nl: [90, 30], ev: [0, 10], sh: [-90, 10], eh: [20, 10], fahr: 20, q: WERK, wie: { sv: 'bein' } },
    golf7: { sv: [-30, 30], nl: [454, 30], ev: [10, 10], sh: [-80, 30], eh: [10, 12], fahr: 20, h: [382, 380], q: 'Werksangabe vom Golf VI, die Achsen sind eng verwandt', wie: { sv: 'traeger', sh: 'exz', eh: 'exz' } },
    corsa: { sv: [-70, 45], nl: [95, 60], ev: [10, 10], sh: [-90, 30], eh: [10, 20], fahr: 15, q: 'Werksangabe vom Vorgänger Corsa C', wie: {} }, smart: { sv: [18, 30], nl: [420, 60], ev: [26, 10], sh: [-120, 30], eh: [10, 12], fahr: 30, q: WERK, wie: {} }, fabia: { sv: [-28, 30], nl: [268, 30], ev: [10, 10], sh: [-90, 20], eh: [20, 10], fahr: 15, q: WERK, wie: { sv: 'traeger' } },
    fiat500: { sv: [-30, 30], nl: [170, 30], ev: [4, 8], sh: [-60, 30], eh: [16, 16], fahr: 12, q: TYP, wie: { sh: 'keil', eh: 'keil' } },
    twingo: { sv: [0, 40], nl: [120, 45], ev: [-10, 10], sh: [-50, 30], eh: [12, 18], fahr: 18, q: TYP, wie: {} },
    e30: { sv: [-40, 30], nl: [510, 30], ev: [18, 4], sh: [-120, 30], eh: [22, 7], fahr: 10, q: 'Werte vom Achsmesscomputer, die Spur ist aus Millimetern umgerechnet. Die Grenze der Fahrachse ist ein typischer Wert', wie: {} },
    ka: { sv: [3, 80], nl: [167, 75], ev: [-5, 5], sh: [-75, 45], eh: [12, 10], fahr: 15, q: `${WERK}, nur die Grenze der Fahrachse ist ein typischer Wert`, wie: {} },
    yaris: { sv: [-10, 45], nl: [286, 45], ev: [14, 9], sh: [-57, 45], eh: [18, 18], fahr: 15, q: 'Werte vom Nachfolger, die Spur ist aus Millimetern umgerechnet. Die Spur hinten ist typisch für diese Bauart', wie: {} },
    wj: { sv: [-22, 30], nl: [405, 45], ev: [12, 4], sh: [-22, 22], eh: [22, 20], fahr: 15, q: 'Werksangabe für das Modelljahr 2002, umgerechnet aus Dezimalgrad', wie: {} },
    puchg: { sv: [45, 45], nl: [200, 60], ev: [5, 5], sh: [0, 20], eh: [0, 14], fahr: 15, q: 'Typische Werte für eine Starrachse, nicht aus dem Datenblatt', wie: {} },
    panda: { sv: [-20, 30], nl: [130, 30], ev: [9, 9], sh: [-40, 30], eh: [12, 15], fahr: 15, q: 'Spur vorn nachgeschlagen, der Rest ist typisch für diese Bauart', wie: {} },
    zafira: { sv: [-40, 45], nl: [210, 60], ev: [0, 10], sh: [-90, 30], eh: [15, 25], fahr: 15, q: 'Spur: Werksangabe vom verwandten Astra. Der Rest ist typisch für diese Bauart', wie: {} },
    clio: { sv: [-10, 40], nl: [170, 45], ev: [-10, 10], sh: [-52, 30], eh: [16, 18], fahr: 18, q: TYP, wie: {} },
    sprinter: { sv: [20, 45], nl: [195, 45], ev: [10, 10], sh: [0, 20], eh: [0, 15], fahr: 12, q: 'Toleranzen von Spur und Sturz vorn: Werksangabe. Der Rest ist typisch für diese Bauart', wie: {} },
    focus: { sv: [-40, 45], nl: [260, 45], ev: [12, 12], sh: [-80, 45], eh: [22, 12], fahr: 15, q: TYP, wie: { sv: 'traeger', eh: 'exz' } },
    a4: { sv: [-43, 23], ev: [20, 10], sh: [-80, 25], eh: [20, 10], fahr: 10, q: WERK, wie: { sv: 'traeger', sh: 'exz', eh: 'exz' } },
    e90: { sv: [-18, 25], nl: [424, 30], ev: [14, 10], sh: [-90, 15], eh: [18, 6], fahr: 4, q: `${WERK}, nur der Nachlauf ist ein typischer Wert`, wie: { sv: 'dom', sh: 'exz', eh: 'exz' } },
    w204: { sv: [-50, 30], nl: [640, 30], ev: [18, 10], sh: [-80, 30], eh: [26, 10], fahr: 10, q: TYP, wie: { sv: 'nut', nl: 'nut', eh: 'exz' } },
    berlingo: { sv: [-30, 45], nl: [260, 45], ev: [-10, 10], sh: [-90, 30], eh: [30, 12], fahr: 15, q: TYP, wie: {} },
    passat: { sv: [-30, 30], nl: [454, 30], ev: [10, 10], sh: [-80, 30], eh: [10, 10], fahr: 20, h: [386, 384], q: 'Werksangabe vom verwandten Octavia II', wie: { sv: 'traeger', sh: 'exz', eh: 'exz' } },
    superb: { sv: [-30, 30], nl: [454, 30], ev: [10, 10], sh: [-80, 30], eh: [10, 10], fahr: 20, h: [384, 390], q: 'Richtwerte, vom Passat B6 übernommen', wie: { sv: 'traeger', sh: 'exz', eh: 'exz' } },
    octavia: { sv: [-30, 30], nl: [454, 30], ev: [10, 10], sh: [-80, 30], eh: [10, 10], fahr: 20, h: [382, 394], q: 'Werksangabe vom Vorgänger Octavia II', wie: { sv: 'traeger' } },
    v70: { sv: [0, 60], nl: [230, 45], ev: [12, 8], sh: [-45, 40], eh: [14, 12], fahr: 12, q: 'Sturz vorn: Werksangabe. Der Rest ist typisch für diese Bauart', wie: { sv: 'bein', eh: 'exz' } },
    mini: { sv: [-20, 30], nl: [250, 40], ev: [12, 12], sh: [-105, 25], eh: [24, 12], fahr: 10, q: TYP, wie: { sv: 'dom', sh: 'exz', eh: 'exz' } },
    mx5: { sv: [24, 45], nl: [266, 45], ev: [18, 18], sh: [-43, 30], eh: [18, 18], fahr: 15, q: 'Werte aus einem großen MX-5-Forum', wie: { sv: 'exz', nl: 'exz', sh: 'exz', eh: 'exz' } },
    p206: { sv: [0, 30], nl: [175, 48], ev: [-14, 10], sh: [-60, 30], eh: [16, 6], fahr: 15, q: WERK, wie: {} },
    astra: { sv: [-70, 45], nl: [240, 60], ev: [0, 10], sh: [-100, 30], eh: [15, 25], fahr: 15, q: WERK, wie: {} },
    alfa147: { sv: [-48, 20], nl: [235, 30], ev: [-9, 5], sh: [-44, 20], eh: [27, 9], fahr: 15, q: WERK, wie: { eh: 'exz' } }, civic: { sv: [0, 60], nl: [70, 60], ev: [6, 12], sh: [-60, 60], eh: [12, 6], fahr: 15, q: WERK, wie: { eh: 'exz' } }, v240: { sv: [38, 22], nl: [210, 30], ev: [16, 8], sh: [0, 20], eh: [0, 14], fahr: 15, q: 'Vorderachse: Werksangabe. Die Werte hinten sind typisch für eine Starrachse', wie: { sv: 'dom' } },
    xantia: { sv: [0, 30], nl: [180, 40], ev: [-10, 10], sh: [-60, 30], eh: [20, 20], fahr: 20, q: TYP, wie: {} },
    p911: { sv: [-20, 20], nl: [480, 30], ev: [5, 6], sh: [-80, 15], eh: [26, 10], fahr: 6, q: TYP, wie: { sv: 'dom', sh: 'exz', eh: 'exz' } },
    prius: { sv: [-13, 45], nl: [353, 45], ev: [12, 12], sh: [-89, 30], eh: [17, 18], fahr: 15, q: WERK, wie: { sv: 'bein' } },
    ptcruiser: { sv: [0, 40], nl: [150, 60], ev: [6, 12], sh: [-10, 24], eh: [6, 16], fahr: 15, q: TYP, wie: { sh: 'keil', eh: 'keil' } },
    c300: { sv: [-9, 30], nl: [564, 30, 60], ev: [8, 10], sh: [-45, 30], eh: [14, 12], fahr: 12, q: 'Nachlauf: Werksangabe. Der Rest ist typisch für diese Bauart', wie: { sv: 'nut', nl: 'nut', eh: 'exz' } },
    voyager: { sv: [6, 40], nl: [85, 60], ev: [6, 12], sh: [0, 20], eh: [4, 14], fahr: 15, q: TYP, wie: {} },
    mustang: { sv: [-45, 45], nl: [426, 45], ev: [6, 12], sh: [0, 20], eh: [0, 14], fahr: 15, q: 'Vorderachse: Werksangabe. Die Werte hinten sind typisch für eine Starrachse', wie: {} },
    wrangler: { sv: [-15, 38], nl: [420, 60], ev: [10, 5], sh: [0, 20], eh: [0, 14], fahr: 15, q: 'Spur vorn nachgeschlagen, der Rest ist typisch für diese Bauart', wie: { nl: 'exz' } },
    model3: { sv: [-18, 27], nl: [342, 60], ev: [7, 6], sh: [-54, 45], eh: [22, 6], fahr: 6, q: WERK, wie: { sv: 'dom', sh: 'exz', eh: 'exz' } },
    t4: { sv: [-20, 30], nl: [150, 45], ev: [12, 12], sh: [-50, 30], eh: [10, 14], fahr: 15, q: TYP, wie: { sv: 'exz', nl: 'exz', eh: 'exz' } }, t5: { sv: [-30, 30], nl: [210, 45], ev: [20, 10], sh: [-80, 25], eh: [10, 8], fahr: 15, q: TYP, wie: {} },
    golf4: { sv: [-30, 30], nl: [460, 30], ev: [0, 10], sh: [-87, 10], eh: [20, 10], fahr: 20, q: WERK, wie: { sv: 'traeger' } },
    e46: { sv: [-20, 20], nl: [326, 30], ev: [14, 8], sh: [-90, 15], eh: [16, 6], fahr: 4, q: `${WERK}, nur die Grenze der Fahrachse ist ein typischer Wert`, wie: { sv: 'dom', sh: 'exz', eh: 'bock' } },
    niva: { sv: [30, 20], nl: [210, 30], ev: [25, 9], sh: [0, 20], eh: [0, 14], fahr: 15, q: 'Vorderachse: Werksangabe, die Vorspur ist aus Millimetern umgerechnet. Die Werte hinten sind typisch für eine Starrachse', wie: { sv: 'exz', nl: 'exz' } },
    jimny: { sv: [30, 60], nl: [115, 60], ev: [34, 17], sh: [0, 20], eh: [0, 14], fahr: 15, q: 'Vorderachse: Werkstatthandbuch, zitiert in einem großen Jimny-Forum. Die Werte hinten sind typisch für eine Starrachse', wie: {} },
    ram: { sv: [6, 30], nl: [210, 30, 15], ev: [6, 21], sh: [0, 20], eh: [0, 14], fahr: 15, q: 'Vorderachse: Werte für das Modelljahr 2010. Hinten sind sie typisch für eine Starrachse', wie: { sv: 'exz', nl: 'exz' } },
    w124: { sv: [5, 30], nl: [610, 30], ev: [20, 10], sh: [-75, 30], eh: [25, 10], fahr: 8, q: `${WERK}, nur der Sturz hinten ist ein typischer Wert`, wie: { sv: 'exz', nl: 'exz', eh: 'exz' } }, s211: { sv: [-84, 18], nl: [630, 30], ev: [10, 6], sh: [-102, 30], eh: [20, 14], fahr: 8, q: 'Protokoll einer E-Klasse mit Luftfederung, nur die Schräge der Hinterachse ist ein typischer Wert', wie: { sv: 'nut', nl: 'nut', eh: 'exz' } },
    forester: { sv: [0, 30], nl: [240, 30], ev: [4, 8], sh: [-60, 30], eh: [10, 8], fahr: 20, q: 'Gerundete Werte aus einer Datensammlung für dieses Auto, nur die Grenze der Fahrachse stammt vom Hersteller', wie: { sv: 'bein', eh: 'exz' } },
    rx8: { sv: [4, 60], nl: [366, 60], ev: [11, 21], sh: [-56, 60], eh: [16, 20], fahr: 15, q: `${WERK}, nur die Grenze der Fahrachse ist ein typischer Wert`, wie: { sv: 'exz', nl: 'exz', sh: 'exz', eh: 'exz' } },
    zoe: { sv: [-20, 40], nl: [270, 40], ev: [-10, 10], sh: [-75, 25], eh: [30, 18], fahr: 18, q: TYP, wie: {} },
    duster: { sv: [10, 30], nl: [162, 30], ev: [10, 10], sh: [-51, 15], eh: [44, 15], fahr: 18, q: 'Werksangabe vom Dacia Logan, die Achsen sind eng verwandt', wie: {} },
  };
  /** So viel dreht das Lenkrad, wenn die Räder um eins einschlagen. Streut je Auto zwischen 14 und 18, hier ein Wert für alle */
  const UEBER = 16;
  const WINKEL = ['sv', 'nl', 'ev', 'sh', 'eh'];
  /* Einstellarbeiten (tun.id der Teile): welche Winkel sie setzen und welchen sie dabei mitnehmen. Wer den Sturz ändert, verstellt auch die Spur.
     lenk = Stellung vom Lenkrad. Es wandert auf der Verzahnung um ganze Zähne, die Schubstange einer Starrachse dreht man stufenlos. */
  const ARBEIT = { einstellen: { setzt: ['ev'] }, sturz: { setzt: ['sv', 'nl'], nimmt: 'ev' }, hspur: { setzt: ['eh'] }, hsturz: { setzt: ['sh'], nimmt: 'eh' }, keil: { setzt: ['eh', 'sh'] }, zahn: { setzt: ['lenk'] }, lenkmitte: { setzt: ['lenk'] } };
  const ZAHN = 10, KEIL = 15; // Grad je Zahn, Minuten je Stufe der Keilscheiben

  const auto = (j) => CARS[j.car], soll = (c) => SOLL[c.id];
  /** Feste Zufallszahlen zwischen -1 und 1 aus der Fahrgestellnummer */
  const wuerfel = (s) => { let h = 2166136261; for (const z of String(s)) h = Math.imul(h ^ z.charCodeAt(0), 16777619); return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h ^= h >>> 13; return ((h >>> 0) % 2001) / 1000 - 1; }; };
  /** Ziel für das linke und das rechte Rad */
  const ziel = (s, k) => { const v = s[k]; return !v ? [0, 0] : k === 'ev' || k === 'eh' ? [v[0] / 2, v[0] / 2] : [v[0], v[0] + (v[2] || 0)]; };
  const breite = (s, k) => (!s[k] ? 60 : k === 'ev' || k === 'eh' ? s[k][1] / 2 : s[k][1]);

  /** Was die Fehler an der Achse verstellen. heil = das krumme Teil ist schon neu, sein Anteil fällt weg */
  const stoerung = (j) => Spiel.probleme(j).map((v) => { const f = FEHLER[v.fehler], d = f && f.achse && (typeof f.achse === 'function' ? f.achse(auto(j), v) : f.achse); return d && { d, heil: [].concat(d.bis || []).some((k) => j.done.includes(k)) }; }).filter(Boolean);
  const plus = (a, b) => { if (b) a.forEach((_, i) => { a[i] += b[i]; }); };
  /** Anteil der verbogenen Teile an einem Winkel */
  const krumm = (j, k) => { const s = [0, 0]; stoerung(j).forEach(({ d, heil }) => { if (d.krumm && !heil) plus(s, d.krumm[k]); }); return s; };
  /** Um so viele Grad sitzt das Lenkrad verdreht, wenn die Lenkung genau in der Mitte steht */
  const versatz = (j) => stoerung(j).reduce((a, { d }) => a + (d.zahn || 0), 0) + ((j.achse || {}).zahn || 0);

  /** Die wirklichen Winkel. Vorn gilt die Spur bei gerade gestelltem Lenkrad und gegen die Fahrachse gemessen, so zeigt es auch die Messbühne. */
  function werte(j) {
    const c = auto(j), s = soll(c), r = wuerfel(j.fin), a = j.achse || {}, w = {}, st = stoerung(j);
    WINKEL.forEach((k) => { const z = ziel(s, k), t = Math.min(breite(s, k) * .3, 12), eigen = [0, 1].map((i) => z[i] + r() * t); w[k] = a[k] ? a[k].slice() : eigen; if (!a[k]) st.forEach(({ d }) => plus(w[k], d[k])); plus(w[k], krumm(j, k)); });
    w.fahr = (w.eh[0] - w.eh[1]) / 2; const q = versatz(j) * 60 / UEBER;
    w.ev = [w.ev[0] + q - w.fahr, w.ev[1] - q + w.fahr];
    w.lenk = UEBER * (w.ev[1] - w.ev[0]) / 120;
    const h = s.h || [c.R * 12, c.R * 12]; w.hoehe = [h[0], h[0], h[1], h[1]].map((x) => Math.round(x + r() * 4)); st.forEach(({ d, heil }) => { if (!heil) plus(w.hoehe, d.hoehe); });
    return w;
  }
  /** Was die Messbühne ausgibt: ganze Minuten */
  function messung(j) {
    const w = werte(j), g = (l) => l.map(Math.round); return { sv: g(w.sv), nl: g(w.nl), ev: g(w.ev), sh: g(w.sh), eh: g(w.eh), fahr: Math.round(w.fahr), lenk: Math.round(w.lenk) };
  }
  // ---------- Was man ohne Messbühne misst ----------
  const feld = (j, k) => { const v = Spiel.probleme(j).find((x) => FEHLER[x.fehler][k] && !Spiel.geloest(x)); return v && FEHLER[v.fehler][k]; };
  /** Profiltiefe in Millimetern: { v: [links, rechts], h: […] }, je Rad [innen, Mitte, außen]. Fehlerfeld profil: { v: […] } oder { h: […] }. Neue Reifen haben 8 mm, auch wenn die Ursache noch da ist. */
  function profil(j) {
    const r = wuerfel(`${j.fin}p`), v = Spiel.probleme(j).find((x) => FEHLER[x.fehler].profil), krank = v ? FEHLER[v.fehler].profil : {}, neu = j.done.includes('reifen.reifen'), alt = 5.7 + r() * 1.1;
    const heil = () => { const b = alt + r() * .3; return [0, 1, 2].map(() => Math.round((b + r() * .12) * 10) / 10); }, achse = (k) => [0, 1].map((i) => (neu && (krank[k] || (!v && k === 'v')) ? [7.9, 8, 7.9] : krank[k] ? krank[k][i] : heil()));
    return { v: achse('v'), h: achse('h') };
  }
  /** Standhöhe an den vier Rädern [vl, vr, hl, hr] mit dem Sollwert vorn und hinten */
  const hoehen = (j) => { const c = auto(j), h = soll(c).h || [c.R * 12, c.R * 12]; return { ist: werte(j).hoehe, soll: h.map(Math.round) }; };
  /** Abstand von Nabe zu Nabe in Millimetern, [links, rechts]. Fehlerfeld stand: um so viel länger, solange der Fehler da ist */
  function radstand(j) { const r = wuerfel(`${j.fin}w`), s = feld(j, 'stand') || [0, 0]; return s.map((x) => Math.round(auto(j).wb * 10 + r() * 1.6 + x)); }
  /** So viele Millimeter laufen die Hinterräder neben den Vorderrädern, wenn das Auto geradeaus fährt. Plus = nach rechts */
  const seitlich = (j) => Math.round(auto(j).wb * 10 * Math.sin(werte(j).fahr / 60 / 57.296));
  /** Kraft am Lenkradkranz in Newton, von zwei Seiten her auf 49 Stellungen verteilt (-360 bis 360 Grad), dazu die Stellung, in der das losgelassene Lenkrad stehen bleibt.
      Fehlerfeld lenkung: { basis: mehr Kraft überall, links oder rechts: nur auf dieser Seite, welle: zweimal je Umdrehung schwer, zack: baut sich auf und springt, bleibt: Grad } */
  function lenkkurve(j) {
    const c = auto(j), f = (!Lenkhilfe.voll(j) && feld(j, 'lenkung')) || {}, r = wuerfel(`${j.fin}k`), ohne = Achsen.hilfe(c) === 'ohne', b = (ohne ? 34 : 9) + (f.basis || 0);
    return { k: Array.from({ length: 49 }, (_, i) => { const a = (i - 24) * 15; return Math.round((b + Math.abs(a) / 360 * (ohne ? 8 : 4) + (f.welle || 0) * (1 - Math.cos(a / 90 * Math.PI)) / 2 + (f.zack ? f.zack * ((((a % 90) + 90) % 90) / 90) : 0) + ((a < 0 ? f.links : f.rechts) || 0) * Math.min(1, Math.abs(a) / 60) + r() * .8) * 10) / 10; }), bleibt: Math.round((f.bleibt || 14) + r() * 5), soll: ohne ? [28, 48] : [5, 20] };
  }
  /** Welches Gelenk der Lenkung Spiel hat: kreuz, druck, axial, kopf, bei einer Starrachse auch panhard und schub */
  const spielt = (j) => feld(j, 'spielt') || '';

  /** Eingestellt: Diese Werte zeigt die Messbühne von nun an, bis wieder jemand an der Achse arbeitet */
  function setz(j, k, paar) {
    const a = j.achse = j.achse || {}; if (k === 'lenk') { a.zahn = paar; return; } const w = werte(j), p = paar.slice(); if (k === 'ev') { const q = versatz(j) * 60 / UEBER; p[0] += w.fahr - q; p[1] -= w.fahr - q; }
    const b = krumm(j, k); a[k] = [Math.round((p[0] - b[0]) * 10) / 10, Math.round((p[1] - b[1]) * 10) / 10];
  }
  /** Nach dem Lösen steht der Winkel irgendwo. Gleiche Arbeit am gleichen Auto verstellt ihn immer gleich. */
  function verdreh(j, k, weit = 26) {
    const r = wuerfel(`${j.fin}${k}${(j.achse || {}).n || 0}`), z = ziel(soll(auto(j)), k), a = j.achse = j.achse || {}; a.n = (a.n || 0) + 1;
    r(); a[k] = z.map((x) => { const v = r(); return Math.round(x + Math.sign(v || 1) * (weit * .5 + Math.abs(v) * weit * .6)); });
    if (k === 'ev' && auto(j).starr) a.ev[1] = a.ev[0]; // eine Spurstange für beide Räder
  }
  /** Lässt sich dieser Winkel an diesem Auto überhaupt einstellen? */
  const geht = (c, k) => k === 'ev' || k === 'lenk' || !!soll(c).wie[k];
  /** Das Beste, was sich an diesem Auto einstellen lässt */
  function ideal(j, k, art) {
    const c = auto(j), s = soll(c), w = werte(j), z = ziel(s, k);
    if (k === 'lenk') return ((j.achse || {}).zahn || 0) + (art === 'zahn' ? Math.round(w.lenk / ZAHN) * ZAHN : w.lenk);
    if (s.wie[k] === 'traeger') { const m = (w[k][0] + w[k][1]) / 2; return [m, m]; } // der Träger verschiebt nur, was links zu viel ist, nach rechts
    if (s.wie[k] === 'keil') return w[k].map((x, i) => x + Math.round((z[i] - x) / KEIL) * KEIL);
    if (k === 'ev' && c.starr) { const m = (z[0] + z[1] - w.ev[0] - w.ev[1]) / 2; return w.ev.map((x) => x + m); }
    return z;
  }

  // ---------- Im Soll? ----------
  /** Ein Rad: Sturz, Nachlauf, Einzelspur */
  const passt = (c, k, i, v) => { const s = soll(c); return !s[k] || Math.abs(v - ziel(s, k)[i]) <= breite(s, k) + .5; };
  const passtSumme = (c, k, p) => { const v = soll(c)[k]; return Math.abs(p[0] + p[1] - v[0]) <= v[1] + .5; };
  /** Zwischen links und rechts dürfen Sturz und Nachlauf höchstens so viel abweichen */
  const UNGLEICH = 30;
  const ungleich = (c, k, p) => Math.abs(p[1] - p[0] - ((soll(c)[k] || [])[2] || 0));
  const einig = (c, k, p) => !soll(c)[k] || !/^(sv|nl)$/.test(k) || ungleich(c, k, p) <= UNGLEICH, gerade = (d) => Math.abs(d.lenk) < 3;
  /** Alles im Soll? nur = welche Winkel. Bei einer Starrachse zählt vorn nur die Summe, wohin das Lenkrad zeigt, bestimmt dort die Schubstange. */
  const imSoll = (j, nur = ['ev']) => { const c = auto(j), w = messung(j); return nur.every((k) => (k === 'lenk' ? gerade(w) : k === 'ev' && c.starr ? passtSumme(c, k, w.ev) : [0, 1].every((i) => passt(c, k, i, w[k][i])) && einig(c, k, w[k]))) && (!nur.includes('eh') || Math.abs(w.fahr) <= soll(c).fahr); };
  /** Was außerhalb liegt, in einem Satz. Die Zahlen stehen im Protokoll */
  function befund(d, c) {
    const s = soll(c), l = Object.entries(NAME).filter(([k]) => s[k]).map(([k, n]) => ([0, 1].some((i) => !passt(c, k, i, d[k][i])) ? n : einig(c, k, d[k]) ? '' : `${n} links und rechts verschieden`)).filter(Boolean);
    if (Math.abs(d.fahr) > s.fahr) l.push('Fahrachse'); if (!gerade(d)) l.push('Lenkrad');
    return l.length ? `Außerhalb vom Soll: ${l.join(', ')}.` : 'Alles im Soll.';
  }

  // ---------- Anzeige ----------
  /** 32 Minuten als +0°32'. vz = 0 lässt das Plus weg */
  const grad = (m, vz = 1) => { const r = Math.round(m), a = Math.abs(r); return `${r < 0 ? '−' : vz && r ? '+' : ''}${Math.floor(a / 60)}°${String(a % 60).padStart(2, '0')}'`; };
  const toleranz = (n) => `±${n >= 60 ? grad(n, 0) : `${n}'`}`;
  const lenkrad = (g) => (Math.abs(g) < 2 ? 'gerade' : `${Math.abs(g)}° nach ${g > 0 ? 'rechts' : 'links'}`);
  const sollText = (c) => { const s = soll(c), v = (k) => `${grad(s[k][0])} ${toleranz(s[k][1])}`; return `Gesamtspur vorn ${v('ev')}, hinten ${v('eh')}. Sturz vorn ${v('sv')}, hinten ${v('sh')}. Links und rechts fast gleich.`; };

  const NAME = { ev: 'Spur vorn', sv: 'Sturz vorn', nl: 'Nachlauf', eh: 'Spur hinten', sh: 'Sturz hinten' };
  /** Zeilen fürs Handbuch */
  function daten(c) {
    const s = soll(c), v = (k) => `${s[k][2] ? `${grad(s[k][0], 0)} links, ${grad(s[k][0] + s[k][2], 0)} rechts,` : grad(s[k][0], k !== 'nl')} ${toleranz(s[k][1])}`;
    return [...Object.keys(NAME).filter((k) => s[k]).map((k) => [`${NAME[k]}${/^e/.test(k) ? ', gesamt' : ''}`, v(k)]), ['Einstellbar', Object.keys(NAME).filter((k) => geht(c, k)).map((k) => NAME[k]).join(', ')]];
  }

  /** Das Auto von oben, die Räder zehnfach übertrieben gedreht. Die gelbe Linie ist die Richtung, in die die Hinterachse schiebt. */
  function bild(d, c, j) {
    const O = '#23282b', M = 100, k = 340 / c.L, X = (x) => 10 + x * k, w = (Aufsicht.OBEN[c.id].w - 13) * k, l = c.R * k, xv = X(c.fo), xh = X(c.fo + c.wb), f = (v) => v.toFixed(1), z = 10 / 60;
    // links liegt im Bild unten, weil die Front nach links zeigt
    const rad = (x, i, spur, gut) => { const s = i ? -1 : 1, g = s * spur * z; return `<g transform="translate(${f(x)} ${f(M + s * w)}) rotate(${f(Math.max(-24, Math.min(24, g)))})"><rect x="${f(-l)}" y="${f(-6.500)}" width="${f(2 * l)}" height="13" rx="4" fill="#23282b" stroke="${gut ? '#57b36a' : '#ff6a55'}" stroke-width="2.400"/></g>`; };
    const zahl = (x, i, m, gut) => `<text x="${f(x)}" y="${i ? 14 : 197}" text-anchor="middle" font-size="16" font-weight="700" fill="${gut ? '#2f7a4a' : '#c23a2d'}">${grad(m)}</text>`;
    const gv = [0, 1].map((i) => passt(c, 'ev', i, d.ev[i])), gh = [0, 1].map((i) => passt(c, 'eh', i, d.eh[i])), a = -d.fahr * z / 57.3, xs = X(c.fo + c.wb * .42), ys = M + w * .42;
    return `<svg class="achsbild" viewBox="0 0 360 200" role="img" aria-label="Das Auto von oben mit der Stellung der vier Räder"><rect width="360" height="200" rx="8" fill="#e3e7dc"/><g transform="translate(10 ${M}) scale(${f(k * 100) / 100})" opacity=".38">${Aufsicht.oben(c, j)}</g><path d="M4 ${M}H356" stroke="${O}" stroke-width="1.200" stroke-dasharray="6 5" opacity=".6"/><path d="M${f(xh)} ${M}L6 ${f(M + Math.tan(a) * (xh - 6))}" stroke="#8a6400" stroke-width="5" stroke-linecap="round"/><path d="M${f(xh)} ${M}L6 ${f(M + Math.tan(a) * (xh - 6))}" stroke="#f2b632" stroke-width="3" stroke-linecap="round"/>${rad(xv, 0, d.ev[0], gv[0]) + rad(xv, 1, d.ev[1], gv[1]) + rad(xh, 0, d.eh[0], gh[0]) + rad(xh, 1, d.eh[1], gh[1])}${zahl(xv, 0, d.ev[0], gv[0]) + zahl(xv, 1, d.ev[1], gv[1]) + zahl(xh, 0, d.eh[0], gh[0]) + zahl(xh, 1, d.eh[1], gh[1])}${[['rechts', 14], ['links', 197]].map(([t, y]) => `<text x="${f((xv + xh) / 2)}" y="${y}" text-anchor="middle" font-size="14" font-weight="500" fill="#5b6862">${t}</text>`).join('')}<g transform="translate(${f(xs)} ${f(ys)}) rotate(${-90 + d.lenk})"><circle r="13" fill="none" stroke="${O}" stroke-width="7"/><circle r="13" fill="none" stroke="#f8f9f4" stroke-width="3.600"/><path d="M-12 1H12M0 1V12" stroke="${O}" stroke-width="4"/></g></svg>`;
  }
  /** Das Protokoll als Tabelle: links, Soll, rechts. Was außerhalb liegt, ist rot. */
  function protokoll(d, c, j) {
    const s = soll(c), z = (gut, t) => `<td class="${gut ? 'gut' : 'rot'}">${t}</td>`;
    const paar = (n, k, vz = 1) => (s[k] ? `<tr><th>${n}</th>${z(passt(c, k, 0, d[k][0]), grad(d[k][0], vz))}<td>${s[k][2] ? `${grad(ziel(s, k)[0], 0)} | ${grad(ziel(s, k)[1], 0)}` : `${grad(ziel(s, k)[0], vz)} ${toleranz(Math.round(breite(s, k)))}`}</td>${z(passt(c, k, 1, d[k][1]), grad(d[k][1], vz))}</tr>` : '');
    const eins = (n, gut, ist, sollte) => `<tr><th>${n}</th>${z(gut, ist)}<td>${sollte}</td></tr>`, summe = (n, k) => eins(n, passtSumme(c, k, d[k]), grad(d[k][0] + d[k][1]), `${grad(s[k][0])} ${toleranz(s[k][1])}`), diff = (n, k) => (s[k] ? eins(n, ungleich(c, k, d[k]) <= UNGLEICH, grad(ungleich(c, k, d[k]), 0), `bis ${grad(UNGLEICH, 0)}`) : '');
    return `${bild(d, c, j)}<table class="protokoll"><tr><th></th><td>links</td><td>Soll</td><td>rechts</td></tr>${paar('Spur vorn', 'ev') + paar('Sturz vorn', 'sv') + paar('Nachlauf', 'nl', 0) + paar('Spur hinten', 'eh') + paar('Sturz hinten', 'sh')}</table><table class="protokoll"><tr><th></th><td>ist</td><td>Soll</td></tr>${summe('Gesamtspur vorn', 'ev') + summe('Gesamtspur hinten', 'eh') + eins('Fahrachse', Math.abs(d.fahr) <= s.fahr, grad(d.fahr), `bis ${grad(s.fahr, 0)}`) + diff('Sturz vorn, Unterschied', 'sv') + diff('Nachlauf, Unterschied', 'nl') + eins('Lenkrad, wenn er geradeaus fährt', Math.abs(d.lenk) < 3, lenkrad(d.lenk), 'gerade')}</table>`;
  }

  window.Achse = { SOLL, UEBER, ARBEIT, ZAHN, KEIL, geht, ideal, befund, profil, hoehen, radstand, seitlich, lenkkurve, spielt, soll, ziel, breite, werte, messung, setz, verdreh, versatz, passt, passtSumme, imSoll, ungleich, UNGLEICH, grad, toleranz, daten, sollText, lenkrad, bild, protokoll, wuerfel };
})();
