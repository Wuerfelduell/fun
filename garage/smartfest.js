/* Was am Smart bleibt, wenn man schraubt: Schilder für alles, was in seinen Bildern festsitzt.
   Neu gezeichnete Baugruppen haben eine eigene Tafel. Wo nur ein paar Texte nicht passen, tauscht „wie“ sie in der allgemeinen Tafel aus fest.js aus, die Datei lädt also danach.
   Aufbau wie dort: Smart.FEST.baugruppe = [Name, Text, Fläche, { wenn, vor, strich, voll }] */
(() => {
  const wort = (x) => (typeof x === 'function' ? x(CARS.smart) : x);
  const k = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}Z`, o = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
  const weg = (key) => (c, j) => !!(j && j.raus && j.raus.includes(key)), drin = (key) => (c, j) => !weg(key)(c, j);
  /** Die allgemeine Tafel einer Baugruppe. neu = { Name: neuer Text oder [neuer Name, neuer Text] oder 0 für „gibt es hier nicht“ } */
  const wie = (sid, neu, dazu = []) => {
    const offen = new Set(Object.keys(neu));
    const l = Fest.FEST[sid].map(([name, text, flaeche, w]) => {
      const n = wort(name), t = neu[n];
      offen.delete(n);
      return t === 0 ? null : t === undefined ? [name, text, flaeche, w] : Array.isArray(t) ? [t[0], t[1], flaeche, w] : [name, t, flaeche, w];
    }).filter(Boolean);
    if (offen.size) throw new Error(`Smart: In ${sid} gibt es kein Schild ${[...offen].join(', ')}`);
    return [...l, ...dazu];
  };

  // ---------- Texte, die in mehreren Bildern vorkommen ----------
  const ZELLE = ['Stahlzelle', 'Dach, Säulen und Schweller sind ein einziger, verschweißter Käfig. Alles Bunte daran ist nur angeschraubter Kunststoff.'];
  const FRONT = ['Frontverkleidung', 'Front und Kotflügel sind eine einzige Schale aus Kunststoff. Abgenommen wird sie im Reiter „Karosserie“.'];
  const HECK = ['Heckverkleidung', 'Eine einzige Schale aus Kunststoff von Rad zu Rad. Abgenommen wird sie im Reiter „Karosserie“.'];

  Smart.FEST = {
    // ---------- Motor ----------
    abgas: [
      ['Zylinderkopf, Auslassseite', 'Hier kommt das Abgas heraus, bei Vollgas glühend heiß. Jeder Zylinder hat seinen eigenen Auslass.', k(20, 8, 240, 58)],
    ],
    lade: [
      ['Getriebe', 'Es ist an den Motor geflanscht. Beides liegt quer unter dem Kofferraumboden. Ausgebaut wird es bei „Getriebe & Kupplungsaktuator“.', 'M-6 96H92V262H-6Z'],
      ['Seitenwand mit Lufteinlass', 'Hinter der Fahrertür sind Schlitze im Blech. Durch sie kommt die Luft, die den Ladeluftkühler kühlt.', 'M330 60H372V406H330Z'],
      ['Luftfilterkasten', 'Er bleibt drin. Der Filter darin gehört zu „Zündung & Luft“.', k(262, 10, 92, 48)],
      ['Krümmer mit Turbolader', 'Links treibt das Abgas ein Rad an, rechts drückt ein zweites auf derselben Welle die Luft zusammen. Ausgebaut wird er bei „Turbo & Abgas“.', o(18, 46, 26) + o(66, 50, 28), { wenn: drin('abgas.turbo') }],
      ['Drosselklappe', 'Hier kommt die gekühlte, verdichtete Luft in den Motor. Ausgebaut wird sie bei „Zündung & Luft“.', o(40, 330, 34)],
      ['Ladeluftschlauch', 'Er bringt die Luft vom Ladeluftkühler zur Drosselklappe. Getauscht wird er bei „Zündung & Luft“.', 'M212 300Q206 344 150 342T40 330', { strich: 26, wenn: drin('motor.schlauch') }],
      ['Kabelbaum zum Getriebe', 'Er läuft ganz knapp hinter dem Luftschacht vorbei.', 'M300 150V292', { strich: 16, wenn: weg('lade.schacht') }],
    ],
    kupplung: wie('kupplung', { Ölwanne: 'Darin steht das Motoröl. Zerlegt wird sie bei „Ölwanne & Filter“.', Kardanwelle: 0 }, [
      ['Außen am Getriebe', 'Diese Teile sitzen am Gehäuse. Weil das Getriebe draußen liegt, sind sie hier einzeln gezeichnet.', k(256, 36, 102, 214), { wenn: weg('kupplung.getriebe') }],
    ]),
    schalt: wie('schalt', { Werkbank: 'Hier liegt das Getriebe trocken und auf Arbeitshöhe. Der Motor ist im Auto geblieben.' }),
    heben: [
      ['Kofferraumboden', 'Ein Blech unter dem Teppich. Der Motor sitzt direkt darunter, darum wird es im Kofferraum warm.', 'M52 -10H308V40H52Z'],
      ['Rückwand', 'Sie trennt den Motor vom Innenraum und hält Lärm, Hitze und Dämpfe draußen.', 'M52 40H308V232H52Z'],
      ['Längsträger der Stahlzelle', 'Links und rechts läuft der Käfig nach hinten. Mit vier großen Schrauben hängt der Hilfsrahmen daran.', k(10, -8, 42, 240) + k(308, -8, 42, 240)],
      ['Hubtisch', 'Der Motor geht hier nach unten hinaus: Der Tisch nimmt ihn samt Rahmen auf, dann wird das Auto darüber hochgehoben.', 'M70 346H290L280 372H80Z'],
    ],
    oel: wie('oel', { 'Leitungen am Unterboden': 'Der Kühler sitzt vorn, der Motor hinten. Darum läuft das Kühlwasser unter dem ganzen Auto durch, und daneben die Bremsleitung.' }),

    // ---------- Elektrik ----------
    strom: [
      ['Fußraum rechts', 'Der Teppich ist hier schon zurückgeschlagen.', 'M0 0H360V252H0Z'],
      ['Mulde für die Batterie', 'Eine Vertiefung im Boden. Rinnt irgendwo Wasser ins Auto, sammelt es sich auch hier.', 'M22 70Q16 58 30 54H196Q210 58 206 74L214 204Q214 222 196 222H36Q18 220 20 202Z'],
      ['Vorderwagen', 'Daran ist der Scheinwerfer festgeschraubt. Davor sitzt die Frontverkleidung.', k(0, 252, 360, 148)],
    ],
    leucht: wie('leucht', { Seitenteil: HECK }),

    // ---------- Karosserie ----------
    karov: wie('karov', { Karosserie: ZELLE, 'Serviceklappen vorn': 'Zwei kleine Deckel. Dahinter füllt man Bremsflüssigkeit, Kühlwasser und Wischwasser nach.' }),
    karoh: wie('karoh', { Karosserie: ZELLE, Scheiben: 'Das hintere Seitenfenster sitzt mit seinem Rahmen in der Stahlzelle.' }),
    hachse: wie('hachse', { 'Längsträger hinten': 'Ein Kasten aus dickem Blech, hier durchgeschnitten gezeichnet. An ihm hängen die Hinterachse und der Rahmen mit dem Motor.' }, [
      ['Antriebswelle', 'Sie bringt die Kraft vom Getriebe zum Rad. Ausgebaut wird sie bei „Getriebe & Kupplungsaktuator“.', 'M214 254L372 249', { strich: 18, vor: 'balken', wenn: drin('kupplung.welle') }],
      ['Antriebswelle, ausgebaut', 'So liegt sie auf der Werkbank. Auf dem breiten Stück am Gelenk sitzt der ABS-Ring.', k(160, 318, 206, 66), { voll: 1, vor: 'balken', wenn: (c, j) => !drin('kupplung.welle')(c, j) }],
    ]),
    glas: wie('glas', { 'Dichtung der Haube': 'Sie sitzt am Rand der Serviceklappen.', 'Kofferraum vorn': ['Serviceklappen vorn', 'Zwei kleine Deckel. Dahinter liegen Bremsflüssigkeit, Kühlwasser und Wischwasser, aber kein Motor.'], Kotflügel: FRONT }),
  };
})();
