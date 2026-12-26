/* Škoda Fabia 1.2: drei Krankheiten, die nur dieses Auto hat, und was man dazu braucht.
   Gleitschiene   Ab Werk war sie zu kurz, die neue ist länger. Dass das obere Ende fehlt, vor dem Nockenwellenrad, ist angenommen.
   Entlüftung     Im Winter friert der Schlauch vom Kurbelgehäuse zum Luftfilter zu, dann drückt es das Öl hinaus. Teil motor.entl, seine Lage ist vereinfacht.
   Kabelbaum      Unter der Batterie liegt er in einer Mulde, in der Wasser stehen bleibt. Teil strom.baum
   Das Feld fb am Fehler füttert Messungen, Bilder und Spiele: kurz (alte Schiene ist drin), eis (Schlauch friert zu), baum (wo der Motor beim Wackeln abstirbt: 1 = unter der Batterie, 'steuer' = am Steuergerät, 'geber' = am Stecker vom Kurbelwellensensor. Die beiden letzten gibt es auch an anderen Autos, werktagfaelle.js). Handspiele: fabiaspiele.js. */
window.Fabia = (() => {
  const { box, disc, P, L, hose } = Zeichne, KUNST = '#2b3134', FUGE = '#59646a';
  const ist = (c) => c.id === 'fabia', wieder = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
  const GESUND = { kurz: 0, eis: 0, baum: 0 };
  const werte = (j) => (j && j.fehler ? Spiel.probleme(j).filter((v) => FEHLER[v.fehler] && FEHLER[v.fehler].fb && (ist(CARS[j.car]) || FEHLER[v.fehler].fb.baum) && !Spiel.geloest(v)) : []).reduce((w, v) => Object.assign(w, FEHLER[v.fehler].fb), { ...GESUND });
  const mess = werte, misst = (pid) => (c, v) => PROBEN[pid].befund(mess(v.ganz || v), c);

  // ---------- Gleitschiene ----------
  const schienen = SCENES.kette.teile.find((t) => t.id === 'schienen'), lang = schienen.d;
  schienen.d = (c, j) => (ist(c) && werte(j).kurz ? Triebe.schienen(c, Triebe.MOTOR.fabia.kette.schienen.map((s, i) => (i ? [...s, .3] : s))) : lang(c, j));

  // ---------- Entlüftungsschlauch ----------
  const WEG = 'M46 376C90 393 190 393 257 372';
  /** Ölabscheider am Block, davon ein gerippter Schlauch zum Luftfilter. Der neue hat einen Heizdraht und einen Stecker. */
  function entlueftung(c, j) {
    const heizt = j && j.neu['motor.entl'];
    return `${box(9, 358, 38, 34, 6, KUNST)}${wieder(3, (i) => L(`M${18 + i * 9} 365V385`, FUGE, 1.500))}${hose(WEG, 13, KUNST)}<path d="${WEG}" fill="none" stroke="${FUGE}" stroke-width="13" stroke-dasharray="1.500 6.500" opacity=".8"/>${heizt ? L(WEG, '#d9694f', 2.400) + L('M152 384V366H176', '#23282b', 4) + L('M152 384V366H176', '#8a5a2c', 2) + box(172, 359, 20, 14, 3, '#3d5f7d') : ''}${box(41, 366, 9, 20, 3, FUGE)}${box(249, 362, 9, 20, 3, FUGE)}`;
  }
  SCENES.motor.teile.unshift({ id: 'entl', name: 'Entlüftungsschlauch vom Kurbelgehäuse', wenn: ist, d: entlueftung, need: [], min: 12, preis: 46, art: 'Ausführung', sorte: ['Schlauch mit Heizung', 'Schlauch ohne Heizung'],
    hinweis: 'An jedem Kolben kommt ein wenig Gas vorbei. Durch diesen Schlauch wird es zum Luftfilter abgesaugt und mitverbrannt.' });

  // ---------- Kabelbaum unter der Batterie ----------
  const boden = SCENES.strom.bg, gerichtet = (j) => !!j && (!!j.neu['strom.baum'] || j.done.includes('c:strom.baum'));
  SCENES.strom.bg = (c, j) => boden(c, j) + (ist(c) ? `${P('M30 82H180V194Q180 201 173 201H37Q30 201 30 194Z', '#39443f')}<path d="M42 120Q105 148 168 120V178Q105 193 42 178Z" fill="#26302c"/>${L('M42 120Q105 148 168 120', '#66736d', 1.600)}` : '');
  function baum(c, j) {
    const neu = gerichtet(j), nass = werte(j).baum, d = neu ? 'M16 112Q52 122 105 122T194 112' : 'M16 116Q58 148 105 154T194 116';
    return `${hose(d, 15, '#1f2426')}<path d="${d}" fill="none" stroke="#4a5458" stroke-width="15" stroke-dasharray="2 13" opacity=".9"/>${neu ? [[74, 119], [105, 122], [136, 120]].map(([x, y]) => box(x - 8, y - 8, 16, 16, 3, '#3d6fa5')).join('') + [48, 162].map((x) => box(x - 4, 106, 8, 24, 2, '#c9cfd1')).join('') : ''}
      ${nass ? `${[[78, 147, 6], [96, 153, 7], [118, 152, 5], [132, 149, 6]].map(([x, y, r], i) => disc(x, y, r, i % 2 ? '#6fae8c' : '#8a5a2c', .8)).join('')}<path d="M46 150Q105 166 164 150V176Q105 190 46 176Z" fill="#7fb2c4" opacity=".6"/>${L('M66 162q16 5 34 5M112 172q18 0 32 -4', '#e6f4f8', 2, .8)}` : ''}`;
  }
  SCENES.strom.teile.unshift({ id: 'baum', name: 'Kabelbaum vom Motorraum', wenn: ist, d: baum, need: ['strom.batterie'], min: 110, preis: 690, fit: 'fin', hinweis: 'Motorsteuergerät, Sensoren, Zündspulen und Lenkhilfe hängen alle an diesem einen Strang.',
    tun: { id: 'baumflicken', label: 'Faule Stücke herausschneiden, neue Adern einlöten', min: 80, stoff: 'verbinder', wenn: ist, danach: 'Alle Adern sind neu verbunden und dicht verschrumpft. Der Strang hängt jetzt über dem Wasser, und die Mulde hat ein Loch zum Ablaufen.' } });

  // ---------- Prüfungen ----------
  Object.assign(PROBEN, {
    schienenende: { name: 'Am Ende der Gleitschiene auf die Kette schauen', min: 10, nur: ist, need: ['kette.deckel'], drin: ['kette.kette', 'kette.schienen'], dreh: 1, mess, spiel: 'schienenschau', soll: 'Die Schiene soll die Kette führen, bis sie auf das Rad läuft. Man dreht den Motor am Schlüssel ein Stück hin und her, wie er es beim Abstellen von selbst macht. Schlägt die Kette dabei irgendwo aus, ist sie dort nicht geführt.',
      befund: (d) => (d.kurz ? 'Oben, das letzte Stück vor dem Nockenwellenrad, hängt sie frei und schlägt bei jedem Rucken aus. Die Schiene ist zu kurz.' : 'Sie liegt bis zum Rad an der Schiene an. Nichts schlägt.') },
    uschlauch: { name: 'Druck im Kurbelgehäuse, warm und nach einer Frostnacht', min: 20, nur: ist, mess, spiel: 'uschlauch', soll: 'Ein durchsichtiger Schlauch mit Wasser, das eine Ende am Rohr vom Messstab. Bei laufendem Motor zieht die Entlüftung das Wasser ein wenig zum Motor hin. Drückt es das Wasser weg, kommt das Gas nicht mehr hinaus. Was nur bei Frost passiert, findet man auch nur bei Frost.',
      befund: (d) => (d.eis ? 'In der warmen Werkstatt saugt er, wie er soll. Nach einer Nacht im Freien drückt es das Wasser hinaus, kaum dass er läuft.' : 'Er saugt leicht, in der warmen Werkstatt und nach einer Nacht im Freien.') },
    baumwackeln: { name: 'Am Kabelbaum wackeln, während der Motor läuft', min: 8, muss: 'laufen', nur: (c) => c.sprit === 'B' && !schlicht(c) && !c.wankel, mess, spiel: 'baumwackel', soll: 'Stück für Stück anfassen und bewegen. Ein gesunder Motor merkt davon nichts. Stolpert er, sitzt der Fehler genau dort.',
      befund: (d) => (d.baum ? `${{ steuer: 'Gleich neben dem Steuergerät', geber: 'Unten am Motor, beim Stecker vom Kurbelwellensensor' }[d.baum] || 'Unter der Batterie'}: Sobald man dort wackelt, stirbt er ab. Überall sonst läuft er ruhig weiter.` : 'Egal wo man wackelt, er läuft ruhig weiter.') },
  });
  KLAGEN.rasselt.proben.push('schienenende'); KLAGEN.oelleck.proben.push('uschlauch'); KLAGEN.geht_aus.proben.push('baumwackeln');

  // ---------- Fehler ----------
  Object.assign(FEHLER, {
    kurzeschiene: { c: 'rasselt', lvl: 4, std: 6, key: 'schienenende', nur: ist, fb: { kurz: 1 }, name: 'Neue Kette auf der alten, zu kurzen Gleitschiene', sagt: ['Die Kette ist erst im Vorjahr neu gekommen, hier ist die Rechnung. Und jetzt rasselt er schon wieder!', 'Kette und Spanner sind neu, das steht alles auf der Rechnung. Trotzdem rasselt es beim Starten, und beim Abstellen auch.'],
      b: { kaltstart: 'Drei Sekunden Rasseln, dann Ruhe. Beim Abstellen scheppert es noch einmal kurz.', schienenende: misst('schienenende') }, t: { 'kette.kette': 'Fast neu, die Länge stimmt.', 'kette.spanner': 'Auch neu. Der Kolben steht erst ein kleines Stück heraus.', 'kette.schienen': 'Die sind noch die ersten. Bei einer ist das obere Ende rund geschlagen, und bis zum Rad fehlt ein Stück.' },
      fix: [['kette.schienen']], half: ['kette.kette'], halfText: 'Eine Zeit lang ist Ruhe. Dann rasselt es wieder, denn auch die nächste Kette hängt an derselben Stelle frei.',
      warum: 'Eine fast neue Kette rasselt nicht von allein. Auf der alten Rechnung standen Kette und Spanner, aber keine Schiene. Bei diesem Motor war die erste Gleitschiene ab Werk zu kurz: Ein Stück vor dem Nockenwellenrad hängt die Kette frei und schlägt aus, sobald der Motor anspringt oder stehen bleibt. Dabei kann sie sogar überspringen. Die neue Schiene ist länger. Wer nur die Kette tauscht, repariert die Folge und lässt die Ursache drin.' },
    entlfrost: { c: 'oelleck', lvl: 4, std: .9, key: 'uschlauch', nur: ist, fb: { eis: 1 }, name: 'Entlüftung vom Kurbelgehäuse friert zu', sagt: ['In der Früh war alles gefroren, und nach zwei Kilometern lag das halbe Öl auf der Straße. Jetzt in der Garage tropft er kein bisschen!', 'Den Simmerring hat er letzten Winter neu bekommen. Den ganzen Sommer war er trocken, und jetzt geht es wieder los. Ich fahre doch nur zum Kindergarten!'],
      b: { oelstand: 'Der Messstab ist fast trocken. Ganz oben am Griff klebt weißgelber Schaum, unten ist das Öl sauber.', uv: 'Leuchtet am Simmerring, am Rohr vom Messstab und rund um den Öldeckel. Überall ein wenig, und nirgends kommt frisches Öl nach.', uschlauch: misst('uschlauch') },
      t: { 'motor.entl': 'Innen klebt weißgelber Schleim. Beim Umdrehen rinnt Wasser heraus.', 'oel.simmer': 'Außen ölig, aber die Dichtlippe ist weich und ganz.', 'kopf.deckel': 'Unter dem Deckel klebt weißgelber Schaum. Die Dichtung ist gut.', 'oel.wanne': 'Dichtung intakt.' },
      fix: [['motor.entl']], brauch: ['oel'], half: ['oel.simmer'], halfText: 'In der Werkstatt ist er trocken. In der nächsten frostigen Nacht drückt es das Öl wieder hinaus.',
      warum: 'An jedem Kolben kommt ein wenig verbranntes Gas vorbei, und darin steckt Wasser. Auf langen Fahrten zieht es als Dampf durch den Entlüftungsschlauch ab. Auf kurzen Wegen im Winter bleibt es im Schlauch liegen und friert über Nacht zu. Dann findet das Gas keinen Weg mehr hinaus und schiebt das Öl vor sich her, beim Simmerring und beim Messstab, wo es am leichtesten geht. In der warmen Werkstatt ist das Eis geschmolzen und alles dicht. Darum die Nacht im Freien. Der neue Schlauch hat eine Heizung.' },
    baumfaul: { c: 'geht_aus', lvl: 4, std: 2.2, key: 'baumwackeln', nur: ist, fb: { baum: 1 }, name: 'Kabelbaum unter der Batterie verrottet', sagt: ['Er stirbt einfach ab, am liebsten nach dem Regen. Und manchmal geht dabei auch noch die Lenkung schwer.', 'Drei Werkstätten, drei verschiedene Fehler. Jede hat etwas anderes getauscht, und er geht noch immer aus.'],
      b: { obd: 'Vier Fehler, und keiner hat mit dem anderen etwas zu tun: Lenkhilfe, Drosselklappe, Ansaugluft und Zündspule 2. Hinter jedem steht „sporadisch“.', probefahrt: 'Auf der Schlaglochstraße stirbt er ab, die Lenkung ist auf einmal schwer, und im nächsten Moment läuft wieder alles.', baumwackeln: misst('baumwackeln') },
      t: { 'strom.baum': 'Er liegt im Wasser. Unter dem Klebeband sind die Adern grün, und eine zerfällt zwischen den Fingern.', 'strom.batterie': 'Gesund. Aber darunter steht das Wasser.', 'strom.masse': 'Fest und blank.' },
      fix: [['c:strom.baum'], ['strom.baum']], half: ['motor.kwsensor'], halfText: 'Drei Tage lang läuft er. Dann regnet es.',
      warum: 'Vier Teile gehen nicht am selben Tag kaputt. Wenn Fehler nichts miteinander zu tun haben, haben sie meistens denselben Weg: denselben Strang, denselben Stecker oder dieselbe Masse. Bei diesem Auto liegt der Kabelbaum unter der Batterie in einer Mulde, in der das Wasser stehen bleibt. Es kriecht unter das Klebeband und frisst das Kupfer auf. Beim Wackeln am laufenden Motor hört man sofort, an welcher Stelle. Danach muss er höher hängen, sonst liegt er im nächsten Herbst wieder im Wasser.' },
  });
  // Auch wo die Kette gelängt oder übergesprungen ist, steckt bei diesem Auto noch die erste Schiene
  ['kette', 'kettesprung', 'kettekrumm'].forEach((f) => { FEHLER[f].fb = { kurz: 1 }; FEHLER[f].b = { ...FEHLER[f].b, schienenende: misst('schienenende') }; });

  return { ist, werte };
})();
