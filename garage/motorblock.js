/* Was die Motoren voneinander unterscheidet: Ventiltrieb, Zündung, Einspritzung, Saugrohr, Block.
   BAU nennt je Auto die Bauweise, HAUBE zeichnet seinen Ventildeckel. Daraus entstehen die Baugruppen „Zündung & Luft“ und „Zylinderkopf“.
   vt      Ventiltrieb: tasse1, tasse2 (eine oder zwei Nockenwellen direkt auf Tassenstößeln), tasse1pd (dasselbe mit einer Nockenwelle, die nebenbei über Kipphebel die Pumpe-Düse-Elemente drückt), kipp1 (eine Nockenwelle mit Kipphebeln), rolle1 (eine Nockenwelle auf Rollenschlepphebeln, die abwechselnd von beiden Seiten kommen), schlepp1 (eine Nockenwelle auf Schlepphebeln ohne Rollen, alle Stützen auf einer Seite), kipp4 (eine Nockenwelle in der Mitte, Kipphebel auf zwei Wellen, vier Ventile), rolle2 (zwei Nockenwellen auf Rollenschlepphebeln), vtec2 (zwei Nockenwellen, je Ventilpaar drei Schlepphebel nebeneinander: Der mittlere läuft auf der scharfen Nocke, und Öldruck koppelt ihn an die beiden anderen),
           drei (eine Nockenwelle, drei Ventile), stange (Nockenwelle unten im Block, Stößelstangen), hemi (dasselbe mit zwei Kipphebelwellen je Kopf)
   hydro   das Ventilspiel stellt sich selbst ein. stell = Stößelstangen, aber die Kipphebel tragen Einstellschrauben. exz = statt der Schraube sitzt vorn am Kipphebel ein Exzenter. gegen = Einlass und Auslass sitzen auf derselben Seite. um = der Auslass liegt im Bild unten
   kerze   wo sie im Kopf steckt: mitte, auslass, gegenueber (dort, wo kein Rohr ist) oder einlass (Glühkerzen; beim Benziner sitzen die Zündkerzen dort zwischen den Einspritzventilen, und der Spulenblock steckt über beiden). mitte = Zahl: Dort quer im Kopf sitzt der Schacht, wenn er nicht genau in der Mitte ist. innen = beim Käfer schräg von oben in den Kopf, zwischen Ventildeckel und Gehäuse
   doppel  1 = zwei gleiche Kerzen je Zylinder, rand = eine große in der Mitte und eine kleine am Rand, beide an derselben Spule
   zuend   verteiler, kabel (Spulenblock und Zündkabel), leiste (alle Spulen in einem Stück; bei kerze: mitte steckt es oben auf den Kerzen, sonst seitlich am Kopf), einzel, keine. paare = im Stück stecken Doppelspulen, jede zündet zwei Zylinder zugleich
   sprit   vergaser, saug (Einspritzung ins Saugrohr), direkt, rail, pumpe (Diesel mit Verteilerpumpe, mit reihe eine Reihenpumpe längs am Block), pd (Pumpe-Düse: jeder Zylinder hat seine eigene Hochdruckpumpe, sie steckt unter dem Ventildeckel)
   kammer  der Diesel zündet in einer Vorkammer im Kopf. frei = keine Drosselklappe. abstell = abgestellt wird mit Unterdruck, die Pumpe dafür sitzt vorn am Spritzversteller
   luft    lmm = Luftmassenmesser, map = stattdessen ein Drucksensor am Saugrohr. kw und nw = wo der Kurbelwellensensor und der Nockenwellensensor sitzen: v vorn, h an der Getriebeseite (nw ohne Angabe: dort)
   saug    Saugrohr aus alu oder kunst, llk = mit eingebautem Ladeluftkühler. imkopf = der Krümmer ist in den Kopf gegossen. schmal = die Motorabdeckung reicht quer nur von hier bis hier und liegt nur über der Zündung
   filterdeckel = der Luftfilter steckt in der Motorabdeckung. Man kommt erst zu ihm, wenn sie herunten ist
   rahmen  beide Nockenwellen sitzen in einem Rahmen. einteil = sogar Ventildeckel und Nockenwellen sind ein Stück
   wanne   Ölwanne aus blech, alu oder zwei (oben Alu, unten ein Blechtopf). leiter = alle Hauptlager in einem Rahmen, geteilt = dieser Rahmen ist die untere Hälfte des Blocks und darf nie gelöst werden, quer = vier Schrauben je Hauptlager. ausgleich = Ausgleichswellen über der Wanne
   pumpe   Ölpumpe: kw = sitzt vorn auf der Kurbelwelle, kette oder riemen = in der Wanne, mit eigenem Antrieb, welle = in der Wanne, angetrieben von oben, sechskant = in der Wanne, am Ende der Ausgleichswellen und über eine kurze Sechskantwelle angetrieben (passat.js), raeder = Zahnräder treiben alles, Riemen und Kette gibt es nicht (raeder.js)
   guss    Block aus Grauguss, sonst Aluminium. offen = offenes Deck: Rund um die Zylinder reicht das Kühlwasser bis an die Dichtung. folge = Zündfolge
   spiegel jeder zweite Zylinder liegt seitenverkehrt: Zwei Einlassventile sitzen nebeneinander und teilen sich einen Kanal
   boxer   Die Zylinder liegen flach gegenüber, die Kurbelwelle steckt zwischen zwei Gehäusehälften. heck = der Motor sitzt hinten im Auto und geht nach unten hinaus. silizium = Laufbahnen aus gehärtetem Aluminium: kein Honen, und statt Übermaß gibt es neue Buchsen. plasma = aufgespritzte Laufbahnen, dafür gilt dasselbe
   nass    Nasse Laufbuchsen aus Grauguss: Sie stehen einzeln im Block, das Kühlwasser umspült sie, und unten dichtet nur ein Ring. Honen geht, statt Übermaß gibt es neue Buchsen
   zweitakt = keine Ventile, kein Öl im Motor, zuend zwei = je Zylinder eine Spule und ein Unterbrecher. Gezeichnet wird dieser Motor in trabant.js
   zuend funken2 = eine Spule mit zwei Ausgängen und ein Unterbrecher ohne Verteiler: Es funkt immer an beiden Kerzen zugleich. Diesen Motor zeichnet ente.js
   fuss    Platz vom Verteiler, der vorn unten am Block steckt. Davor weicht das Saugrohr aus, und statt einer Unterdruckdose hat er einen Hallgeber. radhaus = Platz der Zündspule dazu
   vorn    Platz der Verteilerkappe, wenn der Finger direkt auf dem vorderen Ende der Nockenwelle sitzt. Einen Verteiler zum Verdrehen gibt es dann nicht, den Zeitpunkt rechnet das Steuergerät
   kappe   Platz vom Verteiler, wenn er am Ende der Nockenwelle steckt. seite = die Drosselklappe sitzt am Ende vom Saugrohr
   Was davon angenommen ist, steht in der README. */
(() => {
  const { box, disc, ring, P, L, hose, rays, fins, vf, grund, marke } = Zeichne, O = '#23282b', ALU = 'url(#mAlu)', STAHL = 'url(#mStahl)', GUSS = 'url(#mGuss)', NACHT = '#2b3134', LOCH = '#15181a', HEISS = '#8d7a68';
  const z = (v) => Math.round(v * 10) / 10, wieder = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
  const T = (x, y, t, g = 14, f = '#e8ece9', an = 'middle') => `<text x="${z(x)}" y="${z(y)}" text-anchor="${an}" font-size="${z(g)}" font-weight="700" fill="${f}">${t}</text>`;

  const BAU = {
    kaefer: { vt: 'stange', spiegel: 1, kerze: 'innen', zuend: 'verteiler', sprit: 'vergaser', saug: 'alu', wanne: 'blech', pumpe: 'nocke', boxer: 1, heck: 1, folge: '1432' },
    golf2: { vt: 'tasse1', hydro: 1, gegen: 1, kerze: 'gegenueber', zuend: 'verteiler', sprit: 'vergaser', saug: 'alu', guss: 1, wanne: 'blech', pumpe: 'welle', folge: '1342' },
    golf7: { vt: 'rolle2', hydro: 1, kerze: 'mitte', zuend: 'einzel', sprit: 'direkt', luft: 'map', kw: 'h', saug: 'kunst', llk: 1, offen: 1, einteil: 1, rahmen: 1, imkopf: 1, wanne: 'zwei', pumpe: 'kette', folge: '1342' },
    corsa: { vt: 'rolle2', hydro: 1, um: 1, kerze: 'mitte', zuend: 'leiste', sprit: 'saug', luft: 'lmm', kw: 'h', saug: 'kunst', guss: 1, wanne: 'zwei', pumpe: 'kw', folge: '1342' },
    fabia: { vt: 'rolle2', hydro: 1, um: 1, kerze: 'mitte', zuend: 'einzel', sprit: 'saug', luft: 'map', kw: 'h', saug: 'kunst', wanne: 'blech', pumpe: 'kette', leiter: 1, geteilt: 1, filterdeckel: 1, folge: '123' },
    fiat500: { vt: 'tasse1', um: 1, kerze: 'auslass', zuend: 'kabel', sprit: 'saug', luft: 'map', kw: 'v', saug: 'kunst', guss: 1, wanne: 'blech', pumpe: 'kw', folge: '1342' },
    twingo: { vt: 'kipp1', um: 1, kerze: 'auslass', zuend: 'kabel', sprit: 'saug', luft: 'map', kw: 'h', saug: 'alu', guss: 1, wanne: 'blech', pumpe: 'kw', folge: '1342' },
    focus: { vt: 'tasse2', um: 1, kerze: 'mitte', zuend: 'einzel', sprit: 'direkt', luft: 'map', kw: 'v', saug: 'kunst', guss: 1, offen: 1, imkopf: 1, wanne: 'alu', pumpe: 'riemen', folge: '123' },
    a4: { vt: 'rolle2', hydro: 1, kerze: 'mitte', zuend: 'einzel', sprit: 'direkt', luft: 'lmm', kw: 'h', saug: 'kunst', guss: 1, wanne: 'zwei', pumpe: 'kette', folge: '1342' },
    e90: { vt: 'rolle2', hydro: 1, kerze: 'einlass', zuend: 'keine', sprit: 'rail', luft: 'lmm', kw: 'h', saug: 'kunst', wanne: 'alu', pumpe: 'kette', folge: '1342' },
    w204: { vt: 'rolle2', hydro: 1, kerze: 'mitte', zuend: 'einzel', sprit: 'direkt', luft: 'lmm', kw: 'h', saug: 'kunst', wanne: 'alu', pumpe: 'kette', ausgleich: 1, folge: '1342' },
    berlingo: { vt: 'tasse2', kerze: 'mitte', zuend: 'einzel', sprit: 'direkt', luft: 'map', kw: 'h', saug: 'kunst', offen: 1, imkopf: 1, wanne: 'alu', pumpe: 'kette', vpu: 1, vvt: 1, regel: 1, folge: '132' },
    passat: { vt: 'rolle2', hydro: 1, kerze: 'einlass', zuend: 'keine', sprit: 'pd', luft: 'lmm', kw: 'h', nw: 'v', saug: 'alu', guss: 1, rahmen: 1, wanne: 'zwei', pumpe: 'sechskant', ausgleich: 1, folge: '1342' },
    superb: { vt: 'rolle2', hydro: 1, kerze: 'einlass', zuend: 'keine', sprit: 'rail', luft: 'lmm', kw: 'h', saug: 'kunst', llk: 1, guss: 1, rahmen: 1, wanne: 'zwei', pumpe: 'riemen', folge: '1342' },
    octavia: { vt: 'rolle2', hydro: 1, kerze: 'einlass', zuend: 'keine', sprit: 'rail', luft: 'lmm', kw: 'h', saug: 'kunst', llk: 1, guss: 1, rahmen: 1, wanne: 'zwei', pumpe: 'riemen', folge: '1342' },
    v70: { vt: 'tasse2', kerze: 'mitte', zuend: 'einzel', sprit: 'saug', luft: 'lmm', kw: 'h', saug: 'kunst', schmal: [.33, .67], offen: 1, wanne: 'alu', pumpe: 'kw', leiter: 1, folge: '12453' },
    mini: { vt: 'rolle2', hydro: 1, tronic: 1, um: 1, kerze: 'mitte', zuend: 'einzel', sprit: 'saug', luft: 'lmm', kw: 'h', saug: 'kunst', offen: 1, wanne: 'blech', pumpe: 'kette', leiter: 1, folge: '1342' },
    mx5: { vt: 'tasse2', hydro: 1, um: 1, kerze: 'mitte', zuend: 'kabel', sprit: 'saug', luft: 'lmm', saug: 'alu', guss: 1, wanne: 'blech', pumpe: 'kw', folge: '1342' },
    xantia: { vt: 'tasse2', hydro: 1, kerze: 'mitte', zuend: 'leiste', paare: 1, sprit: 'saug', luft: 'map', kw: 'h', saug: 'alu', offen: 1, nass: 1, wanne: 'blech', pumpe: 'kette', folge: '1342' },
    p206: { vt: 'kipp1', um: 1, kerze: 'einlass', zuend: 'leiste', paare: 1, sprit: 'saug', luft: 'map', kw: 'h', saug: 'kunst', offen: 1, nass: 1, wanne: 'blech', pumpe: 'kette', folge: '1342' },
    astra: { vt: 'tasse2', hydro: 1, um: 1, kerze: 'mitte', zuend: 'leiste', paare: 1, sprit: 'saug', luft: 'lmm', kw: 'h', nw: 'v', saug: 'kunst', schmal: [.345, .655], guss: 1, wanne: 'zwei', pumpe: 'kw', folge: '1342' },
    alfa147: { vt: 'tasse2', hydro: 1, um: 1, kerze: 'mitte', doppel: 'rand', zuend: 'einzel', sprit: 'saug', luft: 'lmm', kw: 'h', nw: 'v', saug: 'kunst', schmal: [.335, .665], guss: 1, wanne: 'blech', pumpe: 'kw', folge: '1342' },
    civic: { vt: 'vtec2', kerze: 'mitte', zuend: 'verteiler', kappe: [284, 187], sprit: 'saug', luft: 'map', seite: 1, saug: 'alu', schmal: [.385, .615], offen: 1, wanne: 'blech', pumpe: 'kw', folge: '1342' },
    e30: { vt: 'kipp1', exz: 1, kerze: 'auslass', zuend: 'verteiler', vorn: [37, 160], radhaus: [334, 150], sprit: 'saug', luft: 'lmm', kw: 'v', saug: 'alu', guss: 1, wanne: 'alu', pumpe: 'welle', folge: '153624' },
    ka: { vt: 'stange', stell: 1, um: 1, kerze: 'auslass', zuend: 'kabel', sprit: 'saug', luft: 'lmm', kw: 'h', saug: 'kunst', guss: 1, eisen: 1, wanne: 'blech', pumpe: 'welle', folge: '1243' },
    yaris: { vt: 'tasse2', um: 1, kerze: 'mitte', zuend: 'einzel', sprit: 'saug', luft: 'lmm', kw: 'v', saug: 'kunst', guss: 1, wanne: 'blech', pumpe: 'kw', folge: '1342' },
    wj: { vt: 'rolle1', hydro: 1, kerze: 'mitte', zuend: 'einzel', sprit: 'saug', luft: 'map', kw: 'h', nw: 'v', saug: 'kunst', guss: 1, leiter: 1, wanne: 'blech', pumpe: 'kw', folge: '18436572' },
    puchg: { vt: 'tasse1', hydro: 1, kerze: 'einlass', zuend: 'keine', sprit: 'pumpe', reihe: 1, kammer: 1, frei: 1, abstell: 1, saug: 'alu', guss: 1, wanne: 'alu', pumpe: 'kette', folge: '12453' },
    panda: { vt: 'tasse1', um: 1, kerze: 'auslass', zuend: 'kabel', sprit: 'saug', luft: 'map', kw: 'v', saug: 'kunst', guss: 1, wanne: 'blech', pumpe: 'kw', folge: '1342' },
    zafira: { vt: 'rolle2', hydro: 1, kerze: 'einlass', zuend: 'keine', sprit: 'rail', luft: 'lmm', kw: 'h', nw: 'v', saug: 'alu', guss: 1, einteil: 1, rahmen: 1, wanne: 'alu', pumpe: 'kw', folge: '1342' },
    clio: { vt: 'kipp4', um: 1, kerze: 'mitte', zuend: 'einzel', sprit: 'saug', luft: 'map', kw: 'h', saug: 'kunst', guss: 1, wanne: 'blech', pumpe: 'kw', folge: '1342' },
    sprinter: { vt: 'tasse2', hydro: 1, kerze: 'einlass', zuend: 'keine', sprit: 'rail', luft: 'lmm', kw: 'h', nw: 'v', saug: 'alu', guss: 1, wanne: 'alu', pumpe: 'kette', folge: '1342' },
    v240: { vt: 'tasse1', kerze: 'auslass', zuend: 'verteiler', fuss: [54, 340], radhaus: [326, 326], sprit: 'saug', luft: 'lmm', saug: 'alu', guss: 1, wanne: 'blech', pumpe: 'welle', folge: '1342' },
    smart: { vt: 'rolle1', hydro: 1, kerze: 'mitte', mitte: .36, zuend: 'einzel', sprit: 'saug', luft: 'map', kw: 'h', saug: 'alu', wanne: 'blech', pumpe: 'kw', leiter: 1, heck: 1, folge: '132' },
    p911: { vt: 'tasse2', hydro: 1, kerze: 'mitte', zuend: 'einzel', sprit: 'saug', luft: 'lmm', kw: 'h', saug: 'kunst', wanne: 'alu', pumpe: 'welle', leiter: 1, boxer: 1, heck: 1, silizium: 1, folge: '162435' },
    prius: { vt: 'rolle2', hydro: 1, kerze: 'mitte', zuend: 'einzel', sprit: 'saug', luft: 'lmm', kw: 'v', saug: 'kunst', offen: 1, wanne: 'zwei', pumpe: 'kette', folge: '1342' },
    ptcruiser: { vt: 'rolle2', hydro: 1, kerze: 'mitte', zuend: 'kabel', sprit: 'saug', luft: 'map', kw: 'h', saug: 'alu', guss: 1, wanne: 'blech', pumpe: 'kw', leiter: 1, ausgleich: 1, folge: '1342' },
    c300: { vt: 'hemi', mds: 1, hydro: 1, kerze: 'mitte', doppel: 1, zuend: 'einzel', sprit: 'saug', luft: 'map', kw: 'h', saug: 'kunst', guss: 1, wanne: 'blech', pumpe: 'kw', quer: 1, folge: '18436572' },
    voyager: { vt: 'stange', hydro: 1, kerze: 'auslass', zuend: 'kabel', sprit: 'saug', luft: 'map', kw: 'h', saug: 'alu', guss: 1, wanne: 'blech', pumpe: 'kw', folge: '123456' },
    mustang: { vt: 'drei', hydro: 1, kerze: 'mitte', zuend: 'einzel', sprit: 'saug', luft: 'lmm', kw: 'v', saug: 'kunst', wanne: 'blech', pumpe: 'kw', quer: 1, folge: '13726548' },
    wrangler: { vt: 'stange', hydro: 1, gegen: 1, um: 1, kerze: 'gegenueber', zuend: 'leiste', paare: 1, sprit: 'saug', luft: 'map', kw: 'h', saug: 'alu', guss: 1, eisen: 1, wanne: 'blech', pumpe: 'welle', folge: '153624' },
    t4: { vt: 'tasse1', hydro: 1, gegen: 1, kerze: 'gegenueber', zuend: 'keine', sprit: 'pumpe', luft: 'lmm', kw: 'h', saug: 'alu', guss: 1, wanne: 'alu', pumpe: 'kw', folge: '12453' },
    t5: { vt: 'tasse1pd', hydro: 1, kerze: 'einlass', zuend: 'keine', sprit: 'pd', luft: 'lmm', kw: 'h', saug: 'alu', plasma: 1, wanne: 'alu', pumpe: 'raeder', folge: '12453' },
    golf4: { vt: 'tasse1pd', hydro: 1, gegen: 1, kerze: 'gegenueber', zuend: 'keine', sprit: 'pd', luft: 'lmm', kw: 'h', nw: 'v', saug: 'alu', guss: 1, wanne: 'alu', pumpe: 'kette', folge: '1342' },
    e46: { vt: 'tasse2', vanos: 1, disa: 1, kge: 1, hydro: 1, kerze: 'mitte', zuend: 'einzel', sprit: 'saug', luft: 'lmm', kw: 'h', nw: 'v', saug: 'kunst', wanne: 'alu', pumpe: 'kette', folge: '153624' },
    niva: { vt: 'schlepp1', hydro: 1, gegen: 1, kerze: 'gegenueber', zuend: 'kabel', sprit: 'saug', luft: 'lmm', kw: 'v', saug: 'alu', guss: 1, wanne: 'blech', pumpe: 'welle', folge: '1342' },
    jimny: { vt: 'tasse2', kerze: 'mitte', zuend: 'kabel', sprit: 'saug', luft: 'map', kw: 'v', nw: 'v', saug: 'alu', schmal: [.03, .66], offen: 1, wanne: 'alu', pumpe: 'kw', leiter: 1, folge: '1342' },
    ram: { vt: 'hemi', mds: 1, hydro: 1, kerze: 'mitte', doppel: 1, zuend: 'einzel', sprit: 'saug', luft: 'map', kw: 'h', saug: 'kunst', guss: 1, wanne: 'blech', pumpe: 'kw', quer: 1, folge: '18436572' },
    w124: { vt: 'tasse1', hydro: 1, kerze: 'einlass', zuend: 'keine', sprit: 'pumpe', reihe: 1, kammer: 1, frei: 1, abstell: 1, saug: 'alu', guss: 1, wanne: 'alu', pumpe: 'kette', folge: '12453' },
    s211: { vt: 'tasse2', hydro: 1, kerze: 'einlass', zuend: 'keine', sprit: 'rail', luft: 'lmm', kw: 'h', nw: 'v', saug: 'alu', guss: 1, wanne: 'alu', pumpe: 'kette', ausgleich: 1, folge: '1342' },
    duster: { vt: 'tasse1', gegen: 1, kerze: 'gegenueber', zuend: 'keine', sprit: 'rail', luft: 'lmm', kw: 'h', nw: 'v', saug: 'alu', guss: 1, wanne: 'alu', pumpe: 'kette', folge: '1342' },
    ente: { vt: 'stange', kerze: 'innen', zuend: 'funken2', sprit: 'vergaser', saug: 'alu', wanne: 'blech', pumpe: 'nocke', boxer: 1, folge: '12' },
    trabant: { zweitakt: 1, zuend: 'zwei', sprit: 'vergaser', saug: 'alu', guss: 1, folge: '12' },
    rx8: { wankel: 1, zuend: 'einzel', sprit: 'saug', luft: 'lmm', kw: 'v', saug: 'alu', wanne: 'blech', pumpe: 'kw' },
    forester: { vt: 'kipp4', kerze: 'mitte', mitte: .3, zuend: 'kabel', sprit: 'saug', luft: 'map', kw: 'v', nw: 'v', saug: 'alu', offen: 1, wanne: 'blech', pumpe: 'kw', boxer: 1, folge: '1324' },
  };
  const B = (c) => BAU[c.id] || {}, ist = (feld, werte) => (c) => werte.split(' ').includes(String(B(c)[feld] || '')), unten = (c) => /stange|hemi/.test(B(c).vt), hemi = (c) => B(c).vt === 'hemi', kipper = (c) => /^kipp/.test(B(c).vt), stellbar = (c) => kipper(c) || !!B(c).stell, pumpeduese = ist('sprit', 'pd'); // unten = Nockenwelle sitzt im Block
  /** Ein Zylinder hat zwei, drei oder vier Ventile: [Anteil vom Zylinderabstand, Anteil der Kopfbreite ab der Auslassseite, Einlass] */
  const VIER = [[-.19, .26, 0], [.19, .26, 0], [-.19, .74, 1], [.19, .74, 1]];
  const VENTIL = { tasse1: [[-.21, .5, 0], [.21, .5, 1]], tasse1pd: [[-.27, .36, 0], [.27, .36, 1]], kipp1: [[-.21, .68, 0], [.21, .68, 1]], rolle1: [[-.21, .64, 0], [.21, .64, 1]], schlepp1: [[-.21, .42, 0], [.21, .42, 1]], kipp4: [[-.19, .2, 0], [.19, .2, 0], [-.19, .86, 1], [.19, .86, 1]], stange: [[-.2, .3, 0], [.2, .3, 1]], hemi: [[0, .24, 0], [0, .78, 1]], drei: [[0, .24, 0], [-.19, .76, 1], [.19, .76, 1]], tasse2: VIER, rolle2: VIER, vtec2: VIER };
  const PD = (b) => (b.vt === 'rolle2' ? .5 : .8); // so weit hinten quer im Kopf stecken die Pumpe-Düse-Elemente, bei zwei Nockenwellen zwischen ihnen
  const railort = (b) => (b.gegen ? .88 : .5); // Injektoren stecken in der Mitte, neben einer einzelnen Nockenwelle bleibt nur der Rand gegenüber den Rohren
  /** Kerzen je Zylinder von oben: [Abstand von der Mitte in Zylinderbreiten, Größe]. doppel = 1: zwei gleiche nebeneinander, rand: eine große in der Mitte und eine kleine am Rand vom Brennraum */
  const kerzenorte = (b, q) => (b.doppel === 'rand' ? [[0, 1.35], [.34, .72]] : b.doppel ? [[-q, 1], [q, 1]] : [[0, 1]]);
  const mitteort = (b) => b.mitte || (b.doppel && b.doppel !== 'rand' ? .55 : .5); // so weit quer im Kopf stecken Kerze und Spule
  const WELLE = { tasse1: [.5], tasse1pd: [.36], kipp1: [.36], rolle1: [.64], schlepp1: [.53], kipp4: [.55], drei: [.5], tasse2: [.26, .74], rolle2: [.26, .74], vtec2: [.26, .74] };

  /** Feld, in das ein Kopf von oben gezeichnet wird. n Zylinder nebeneinander, links der Steuertrieb, oben der Auslass, mit um unten.
      X = Mitte vom Zylinder, a und q rechnen Anteile in Punkte um, o = obere Kante eines Streifens, u = Größe der Einzelheiten, s = Richtung vom Auslass zum Einlass */
  const feld = (x, y, w, h, n, um = 0, pd = .8) => { const q = (t) => y + h * (um ? 1 - t : t); return { x, y, w, h, n, um, pd, s: um ? -1 : 1, p: w / n, X: (i) => x + w * (i + .5) / n, a: (t) => x + w * t, q, o: (t0, t1) => Math.min(q(t0), q(t1)), u: Math.min(w / n / 80, h / 150) }; };
  const kasten = (K, a, b, t0, t1, r, farbe) => box(z(K.a(a)), z(K.o(t0, t1)), z(K.w * (b - a)), z(K.h * (t1 - t0)), z(r * K.u), farbe);

  // ---------- Ventildeckel ----------
  const schraube = (x, y, r = 3) => disc(z(x), z(y), z(r), '#c6ced1', 1) + `<circle cx="${z(x)}" cy="${z(y)}" r="${z(r * .4)}" fill="#59646a"/>`;
  const reihe = (K, n, ts, r = 3.6) => wieder(n, (i) => ts.map((t) => schraube(K.x + 8 * K.u + (K.w - 16 * K.u) * i / (n - 1), K.q(t), r * K.u)).join(''));
  const flansch = (K, t0, t1, farbe, n, r = 8) => kasten(K, 0, 1, t0, t1, r, farbe) + (n ? reihe(K, n, [t0 + .045, t1 - .045]) : '');
  /** Längs gewölbtes Stück mit Licht oben und Schatten unten */
  function wulst(K, t0, t1, a, b, farbe, r = 12) { const x = K.a(a), w = K.w * (b - a), y = K.o(t0, t1), h = K.h * (t1 - t0), rr = r * K.u, l = (t, f) => L(`M${z(x + rr)} ${z(y + h * t)}H${z(x + w - rr)}`, f, z(2.4 * K.u), .22); return kasten(K, a, b, t0, t1, r, farbe) + l(.3, '#fff') + l(.82, '#000'); }
  const verschluss = (K, tx, ty, farbe = '#1b1f21', strich = '#8b969b') => { const x = z(K.a(tx)), y = z(K.q(ty)), r = z(15 * K.u); return disc(x, y, r, farbe) + rays(x, y, 10, () => `<path d="M0 ${-r}v${z(r * .3)}" stroke="#000" stroke-opacity=".5" stroke-width="${z(2.2 * K.u)}"/>`) + L(`M${z(x - r * .5)} ${y}h${r}`, strich, z(3.4 * K.u)); };
  const schrift = (K, tx, ty, t, g, f) => T(K.a(tx), K.q(ty) + g * K.u * .36, t, g * K.u, f);
  const loch = (x, y, r, rand) => disc(z(x), z(y), z(r * 1.28), rand) + disc(z(x), z(y), z(r), LOCH, 1);
  const schaechte = (K, t, r = 15, rand = '#4a5458', d = [0]) => wieder(K.n, (i) => d.map((v) => loch(K.X(i) + v * K.p, K.q(t), r * K.u, rand)).join(''));
  const striche = (K, t0, t1, n, o = .3) => wieder(n, (i) => L(`M${z(K.a((i + .5) / n))} ${z(K.q(t0))}V${z(K.q(t1))}`, '#000', z(2 * K.u), o));
  const stutzen = (K, tx, ty, f = '#1b1f21') => loch(K.a(tx), K.q(ty), 6 * K.u, f);
  const kreis = (K, tx, ty, r, f) => disc(z(K.a(tx)), z(K.q(ty)), z(r * K.u), f) + ring(z(K.a(tx)), z(K.q(ty)), z(r * .62 * K.u), z(2 * K.u), '#1b1f21');

  /** Blanker Draht */
  const draht2 = (d, w = 4) => L(d, O, w + 2.6) + L(d, '#aab4b8', w) + L(d, '#fff', w * .3, .5);
  const HAUBE = {
    // Der Käfer hat keine einzige Schraube am Ventildeckel: Ein Drahtbügel drückt ihn auf seine Korkdichtung
    kaefer: (K) => kasten(K, .01, .99, .08, .92, 20, '#262c2f') + wulst(K, .2, .8, .05, .95, '#3a4448', 18) + draht2(`M${z(K.a(-.012))} ${z(K.q(.74))}L${z(K.a(.02))} ${z(K.q(.5))}H${z(K.a(.42))}Q${z(K.a(.46))} ${z(K.q(.5))} ${z(K.a(.47))} ${z(K.q(.42))}H${z(K.a(.53))}Q${z(K.a(.54))} ${z(K.q(.5))} ${z(K.a(.58))} ${z(K.q(.5))}H${z(K.a(.98))}L${z(K.a(1.012))} ${z(K.q(.74))}`),
    golf2: (K) => flansch(K, .18, .82, '#1f2528', 0, 6) + [.235, .765].map((t) => kasten(K, .015, .985, t - .04, t + .04, 2, STAHL)).join('') + reihe(K, 4, [.235, .765], 4.6) + wulst(K, .31, .69, .02, .98, '#2f373b', 14) + stutzen(K, .82, .5),
    golf7: (K) => flansch(K, .03, .97, ALU, 8) + wulst(K, .1, .36, .02, .98, '#aeb8bc') + wulst(K, .64, .9, .02, .98, '#aeb8bc') + wieder(K.n + 1, (i) => L(`M${z(K.a(i / K.n) + (i ? (i === K.n ? -8 * K.u : 0) : 8 * K.u))} ${z(K.q(.1))}V${z(K.q(.9))}`, '#7c878b', z(5 * K.u))) + schaechte(K, .5, 15, '#8b969b') + kreis(K, .93, .77, 14, STAHL),
    corsa: (K) => flansch(K, .04, .96, NACHT, 7) + wulst(K, .1, .3, .03, .97, '#363f43') + wulst(K, .7, .9, .03, .97, '#363f43') + kasten(K, .04, .96, .35, .65, 6, '#1b1f21') + schaechte(K, .5, 13, '#30383c') + schrift(K, .62, .8, 'ECOTEC', 18, '#8b969b'),
    // Zwischen den Kerzen sitzt der kleine Deckel der Entlüftung mit drei Schrauben, darunter läuft ihr Kanal
    smart: (K) => flansch(K, .06, .94, ALU, 4) + wulst(K, .14, .86, .03, .97, '#a3adb1', 18) + striche(K, .6, .82, 9, .2) + schaechte(K, .36, 14, '#7c878b') + kasten(K, .3, .56, .6, .84, 5, '#8b969b') + [.33, .43, .53].map((t) => kreis(K, t, .72, 4, STAHL)).join(''),
    fabia: (K) => flansch(K, .04, .96, ALU, 5, 9) + wulst(K, .1, .35, .03, .97, '#a9b4b8', 12) + wulst(K, .65, .9, .03, .97, '#a9b4b8', 12) + kasten(K, .02, .98, .4, .6, 6, '#7c878b') + schaechte(K, .5, 15, '#59646a') + striche(K, .13, .32, 11, .18) + kasten(K, .78, .95, .69, .87, 5, '#2b3134'),
    fiat500: (K) => flansch(K, .22, .84, '#4a5458', 0, 10) + wulst(K, .27, .79, .02, .98, '#59646a', 16) + [.09, .36, .64, .91].map((t) => schraube(K.a(t), K.q(.53), 5 * K.u)).join('') + schrift(K, .5, .53, 'FIRE', 24, '#d5dcde') + stutzen(K, .8, .53),
    twingo: (K) => flansch(K, .2, .84, ALU, 5, 10) + wulst(K, .27, .77, .03, .97, '#a3adb1', 10) + striche(K, .31, .73, 15) + stutzen(K, .1, .52, '#8b969b'),
    focus: (K) => flansch(K, .04, .96, NACHT, 6) + kasten(K, .03, .97, .12, .88, 6, '#343d41') + wieder(9, (i) => L(`M${z(K.a(.05 + i * .105))} ${z(K.q(.15))}L${z(K.a(.11 + i * .105))} ${z(K.q(.85))}`, '#1b1f21', z(2.6 * K.u), .8)) + schaechte(K, .5, 16) + kasten(K, .9, .98, .6, .88, 4, STAHL),
    a4: (K) => flansch(K, .02, .98, ALU, 9) + kasten(K, .02, .98, .1, .9, 9, '#2a3134') + wulst(K, .14, .34, .04, .5, '#374045') + wulst(K, .68, .86, .04, .96, '#374045') + schaechte(K, .5) + kasten(K, .56, .68, .18, .3, 4, '#374045') + kreis(K, .74, .24, 19, '#374045'),
    e90: (K) => flansch(K, .03, .97, NACHT, 8) + [.1, .23].map((t) => wulst(K, t, t + .12, .05, .82, '#3a4448', 8)).join('') + wulst(K, .7, .9, .03, .97, '#343d41') + wieder(K.n, (i) => box(z(K.X(i) - 19 * K.u), z(K.o(.38, .62)), z(38 * K.u), z(K.h * .24), 7 * K.u, '#1b1f21')),
    w204: (K) => flansch(K, .03, .97, '#30383c', 8) + [.27, .73].map((t) => kasten(K, -.035, .065, t - .12, t + .12, 6, ALU) + disc(z(K.a(.02)), z(K.q(t)), z(11 * K.u), LOCH)).join('') + wulst(K, .1, .33, .1, .6, '#3c464a') + [.68, .8].map((t) => kreis(K, t, .22, 16, '#3c464a')).join('') + wulst(K, .68, .9, .1, .97, '#3c464a') + schaechte(K, .5),
    // Unten Aluminium, nur über der Einlassnockenwelle ein Deckel aus Kunststoff
    berlingo: (K) => flansch(K, .03, .97, ALU, 8) + wulst(K, .1, .38, .02, .98, '#aeb8bc', 11) + wulst(K, .62, .92, .02, .98, '#2b3237', 12) + schaechte(K, .5, 15, '#8b969b') + striche(K, .68, .86, 7, .3),
    passat: (K) => flansch(K, .03, .97, '#23282b', 7) + wulst(K, .07, .3, .03, .97, '#363f43', 11) + kasten(K, .03, .97, .36, .64, 7, '#2b3236') + wulst(K, .7, .92, .03, .97, '#363f43', 11) + wieder(K.n, (i) => box(z(K.X(i) - 15 * K.u), z(K.o(.4, .6)), z(30 * K.u), z(K.h * .2), 5 * K.u, '#454f53')),
    superb: (K) => flansch(K, .04, .96, NACHT, 7) + wulst(K, .1, .33, .03, .97, '#363f43', 9) + wulst(K, .7, .9, .03, .97, '#363f43', 9) + kasten(K, .06, .94, .39, .61, 6, '#1f2426') + wieder(K.n, (i) => box(z(K.X(i) - 14 * K.u), z(K.o(.4, .6)), z(28 * K.u), z(K.h * .2), 5 * K.u, '#454f53')),
    octavia: (K) => flansch(K, .04, .96, NACHT, 7) + wulst(K, .1, .33, .03, .56, '#3a4448', 9) + wulst(K, .1, .33, .6, .8, '#424c50', 16) + wulst(K, .72, .9, .03, .97, '#343d41', 9) + wieder(K.n, (i) => box(z(K.X(i) - 17 * K.u), z(K.o(.37, .63)), z(34 * K.u), z(K.h * .26), 6 * K.u, '#1b1f21')),
    v70: (K) => flansch(K, 0, 1, ALU, 9) + wulst(K, .07, .34, .02, .98, '#b9c2c6', 8) + wulst(K, .66, .93, .02, .98, '#b9c2c6', 8) + striche(K, .09, .32, 18, .16) + striche(K, .68, .91, 18, .16) + kasten(K, .02, .98, .385, .615, 5, '#8b969b') + schaechte(K, .5, 12, '#7c878b'),
    mini: (K) => flansch(K, .03, .97, NACHT, 8) + wulst(K, .1, .34, .03, .97, '#363f43') + wulst(K, .66, .93, .03, .84, '#30383c', 15) + kasten(K, .84, .99, .6, .94, 8, ALU) + disc(z(K.a(.915)), z(K.q(.77)), z(15 * K.u), '#1b1f21') + schaechte(K, .5) + stutzen(K, .93, .22),
    mx5: (K) => flansch(K, .03, .97, '#b4bec2', 6) + wulst(K, .08, .37, .02, .98, '#cfd6d8', 18) + wulst(K, .63, .92, .02, .98, '#cfd6d8', 18) + kasten(K, .03, .97, .4, .6, 6, '#7c878b') + schaechte(K, .5, 11, '#6b767a') + schrift(K, .55, .775, '16 VALVE', 20, '#59646a'),
    xantia: (K) => flansch(K, .03, .97, '#9aa5a9', 6) + wulst(K, .07, .34, .02, .98, '#b4bec2', 16) + wulst(K, .66, .93, .02, .98, '#b4bec2', 16) + kasten(K, .03, .97, .37, .63, 6, '#59646a') + schaechte(K, .5, 12, '#3a4246'),
    p206: (K) => flansch(K, .19, .85, '#1f2528', 5, 8) + wulst(K, .26, .78, .02, .98, '#2f373b', 20) + [.4, .64].map((t) => L(`M${z(K.a(.16))} ${z(K.q(t))}H${z(K.a(.78))}`, '#1b1f21', z(5 * K.u))).join('') + stutzen(K, .07, .52, '#4a5458'),
    astra: (K) => flansch(K, .03, .97, '#59646a', 7) + wulst(K, .08, .34, .02, .98, '#6b767a', 15) + wulst(K, .66, .92, .02, .98, '#6b767a', 15) + kasten(K, .03, .97, .375, .625, 6, '#262c2f') + schaechte(K, .5, 12, '#3a4246') + striche(K, .16, .26, 12) + striche(K, .74, .84, 12),
    alfa147: (K) => flansch(K, .03, .97, '#4a5458', 7) + wulst(K, .08, .34, .02, .98, '#59646a', 13) + wulst(K, .66, .92, .02, .98, '#59646a', 13) + kasten(K, .03, .97, .375, .625, 6, '#23282b') + schaechte(K, .5, 12, '#3a4246') + schaechte(K, .5, 7, '#3a4246', [.33]) + striche(K, .14, .28, 14) + striche(K, .72, .86, 14),
    civic: (K) => flansch(K, .03, .97, '#1b1f21', 7) + wulst(K, .07, .35, .02, .98, '#2b3135', 16) + wulst(K, .65, .93, .02, .98, '#2b3135', 16) + kasten(K, .03, .97, .385, .615, 5, '#15181a') + schaechte(K, .5, 11, '#3a4246'),
    e30: (K) => flansch(K, .14, .84, ALU, 5, 8) + wulst(K, .2, .78, .02, .98, '#a9b4b8', 14) + [.28, .36, .62, .7].map((t) => L(`M${z(K.a(.06))} ${z(K.q(t))}H${z(K.a(.94))}`, '#7c878b', z(5 * K.u))).join('') + schrift(K, .56, .49, 'BMW', 26, '#59646a'),
    ka: (K) => flansch(K, .2, .82, '#1f2528', 6, 6) + wulst(K, .27, .75, .02, .98, '#2f373b', 18) + striche(K, .33, .45, 9) + schrift(K, .6, .6, '1.3', 24, '#aeb8b6') + stutzen(K, .9, .51),
    yaris: (K) => flansch(K, .05, .95, ALU, 6, 10) + wulst(K, .1, .32, .02, .98, '#a9b4b8', 12) + wulst(K, .68, .9, .02, .98, '#a9b4b8', 12) + kasten(K, .03, .97, .37, .63, 6, '#262c2f') + schaechte(K, .5, 13, '#1b1f21') + schrift(K, .5, .225, 'VVT-i', 19, '#59646a'),
    wj: (K) => flansch(K, .07, .93, '#20272a', 6) + wulst(K, .15, .85, .02, .98, '#30393d', 14) + schaechte(K, .5, 13, '#15191b'),
    puchg: (K) => flansch(K, .1, .74, ALU, 5, 12) + wulst(K, .18, .66, .02, .98, '#b9c2c6', 20) + [.3, .54].map((t) => L(`M${z(K.a(.3))} ${z(K.q(t))}H${z(K.a(.94))}`, '#7c878b', z(4 * K.u))).join('') + stutzen(K, .9, .42, '#59646a'),
    panda: (K) => flansch(K, .22, .84, '#23292c', 0, 10) + wulst(K, .27, .79, .02, .98, '#363f43', 16) + [.09, .36, .64, .91].map((t) => schraube(K.a(t), K.q(.53), 5 * K.u)).join('') + striche(K, .32, .42, 13) + schrift(K, .5, .6, 'FIRE 1.2', 21, '#aeb8b6') + stutzen(K, .8, .53),
    zafira: (K) => flansch(K, .03, .97, ALU, 8) + wulst(K, .08, .36, .02, .98, '#9aa5a9', 12) + wulst(K, .64, .92, .02, .98, '#9aa5a9', 12) + kasten(K, .05, .95, .4, .6, 6, '#59646a') + schaechte(K, .5, 10) + striche(K, .68, .88, 9, .25),
    clio: (K) => flansch(K, .05, .95, '#23292c', 6, 8) + wulst(K, .12, .38, .02, .98, '#343c40', 12) + wulst(K, .62, .9, .02, .98, '#343c40', 12) + kasten(K, .03, .97, .4, .6, 6, '#1b1f21') + schaechte(K, .5, 13, '#30383c') + schrift(K, .5, .76, '16V', 20, '#8b969b'),
    sprinter: (K) => flansch(K, .04, .96, ALU, 6, 10) + wulst(K, .1, .38, .03, .97, '#aab4b8', 8) + wulst(K, .62, .9, .03, .97, '#aab4b8', 8) + kasten(K, .04, .96, .42, .58, 5, '#6b767a') + schaechte(K, .5, 10) + striche(K, .14, .34, 11, .22) + striche(K, .66, .86, 11, .22),
    v240: (K) => flansch(K, .2, .8, ALU, 0, 8) + wulst(K, .27, .73, .02, .98, '#a9b4b8', 12) + striche(K, .33, .67, 15, .24) + stutzen(K, .22, .5, '#23282b'),
    p911: (K) => flansch(K, .05, .95, ALU, 6) + wulst(K, .12, .4, .03, .97, '#a3adb1', 10) + wulst(K, .6, .88, .03, .97, '#a3adb1', 10) + schaechte(K, .5, 15, '#7c878b') + striche(K, .14, .38, 9, .2) + striche(K, .62, .86, 9, .2),
    prius: (K) => flansch(K, .04, .96, '#8d979b', 8) + wulst(K, .1, .36, .02, .98, '#a3adb1') + wulst(K, .64, .9, .02, .98, '#a3adb1') + schaechte(K, .5, 15, '#6b767a') + stutzen(K, .88, .23, '#59646a') + wieder(4, (i) => L(`M${z(K.a(.2 + i * .2))} ${z(K.q(.67))}V${z(K.q(.87))}`, '#6b767a', z(4 * K.u))),
    ptcruiser: (K) => flansch(K, .03, .97, '#30383c', 7) + wulst(K, .08, .37, .02, .98, '#3d474b', 16) + wulst(K, .63, .92, .02, .98, '#3d474b', 16) + kasten(K, .03, .97, .41, .59, 6, '#1f2528') + schaechte(K, .5, 11) + schrift(K, .42, .775, '2.4 DOHC', 18, '#aab4b8'),
    c300: (K) => flansch(K, .06, .94, NACHT, 5) + wulst(K, .24, .86, .02, .98, '#343d41', 14) + schaechte(K, .55, 11, '#1b1f21', [-.19, .19]) + wieder(K.n - 1, (i) => L(`M${z(K.a((i + 1) / K.n))} ${z(K.q(.3))}V${z(K.q(.8))}`, '#1b1f21', z(4 * K.u))) + schrift(K, .5, .165, 'HEMI', 19, '#d9862b'),
    voyager: (K) => flansch(K, .14, .82, '#8d979b', 4, 10) + wulst(K, .21, .75, .03, .97, '#a3adb1', 14) + stutzen(K, .9, .48, '#59646a') + L(`M${z(K.a(.27))} ${z(K.q(.48))}H${z(K.a(.8))}`, '#7c878b', z(5 * K.u)),
    mustang: (K) => flansch(K, .05, .95, NACHT, 6) + wulst(K, .12, .4, .03, .97, '#363f43', 10) + wulst(K, .62, .88, .03, .97, '#363f43', 10) + schaechte(K, .5),
    wrangler: (K) => flansch(K, .14, .76, '#1f2528', 7, 5) + wulst(K, .22, .68, .02, .98, '#2f373b') + stutzen(K, .07, .45, '#3a4246') + stutzen(K, .93, .45, '#3a4246') + schrift(K, .62, .45, '4.0 LITER', 26, '#aab4b8'),
    t4: (K) => flansch(K, .14, .8, '#30383c', 6, 6) + wulst(K, .22, .72, .02, .86, '#3d474b') + stutzen(K, .8, .47) + kasten(K, .9, 1, .28, .66, 6, ALU) + disc(z(K.a(.95)), z(K.q(.47)), z(12 * K.u), '#8b969b'),
    t5: (K) => flansch(K, .04, .96, '#262c2f', 8, 6) + wulst(K, .12, .47, .02, .98, '#3b454a', 14) + wulst(K, .53, .88, .02, .98, '#333c41', 10) + wieder(K.n, (i) => kasten(K, .6, .82, (i + .3) / K.n, (i + .7) / K.n, 4, '#2b3236')) + striche(K, .16, .43, 9, .16) + kreis(K, .3, .09, 14, '#4a5458'),
    golf4: (K) => flansch(K, .04, .96, '#262c2f', 7) + wulst(K, .13, .5, .02, .98, '#374045', 16) + wulst(K, .54, .88, .02, .9, '#30383c', 10) + wieder(K.n, (i) => L(`M${z(K.X(i))} ${z(K.q(.57))}V${z(K.q(.85))}`, '#1b1f21', z(5 * K.u))) + kreis(K, .5, .31, 17, '#4a5458') + kasten(K, .92, 1, .58, .84, 5, '#1b1f21') + disc(z(K.a(.96)), z(K.q(.71)), z(8 * K.u), '#59646a', 1),
    e46: (K) => flansch(K, .03, .97, '#262c2f', 9) + wulst(K, .09, .35, .02, .98, '#363f43', 14) + wulst(K, .65, .91, .02, .98, '#363f43', 14) + kasten(K, .02, .98, .385, .615, 6, '#1b1f21') + schaechte(K, .5, 13, '#30383c') + striche(K, .12, .32, 13, .22) + striche(K, .68, .88, 13, .22),
    niva: (K) => flansch(K, .16, .84, ALU, 0, 8) + wulst(K, .24, .76, .02, .98, '#a9b4b8', 12) + striche(K, .3, .7, 17, .24) + stutzen(K, .2, .5, '#59646a'),
    jimny: (K) => flansch(K, .04, .96, ALU, 6) + wulst(K, .1, .37, .02, .98, '#a3adb1', 16) + wulst(K, .63, .9, .02, .98, '#a3adb1', 16) + kasten(K, .03, .97, .41, .59, 6, '#7c878b') + schaechte(K, .5, 11, '#59646a') + schrift(K, .6, .765, 'VVT', 22, '#59646a'),
    w124: (K) => flansch(K, .1, .74, ALU, 5, 12) + wulst(K, .18, .66, .02, .98, '#b9c2c6', 20) + [.3, .54].map((t) => L(`M${z(K.a(.3))} ${z(K.q(t))}H${z(K.a(.94))}`, '#7c878b', z(4 * K.u))).join('') + stutzen(K, .9, .42, '#59646a'),
    s211: (K) => flansch(K, .04, .96, ALU, 5, 10) + wulst(K, .09, .37, .03, .97, '#b3bcc0', 14) + wulst(K, .63, .91, .03, .97, '#b3bcc0', 14) + kasten(K, .06, .97, .41, .59, 6, '#7c878b') + schaechte(K, .5, 10) + wieder(K.n, (i) => L(`M${z(K.X(i) - 13 * K.u)} ${z(K.q(.16))}V${z(K.q(.3))}`, '#7c878b', z(3 * K.u))),
    duster: (K) => flansch(K, .08, .74, '#262c2f', 6, 6) + wulst(K, .16, .4, .02, .84, '#3a4448', 9) + wulst(K, .44, .66, .02, .84, '#30383c', 9) + wieder(K.n - 1, (i) => L(`M${z(K.a((i + 1) / K.n * .86))} ${z(K.q(.18))}V${z(K.q(.64))}`, '#1b1f21', z(4 * K.u))) + kasten(K, .88, 1, .2, .62, 7, ALU) + disc(z(K.a(.94)), z(K.q(.41)), z(14 * K.u), '#8b969b') + disc(z(K.a(.94)), z(K.q(.41)), z(5 * K.u), '#59646a', 1),
    forester: (K) => flansch(K, .04, .96, ALU, 4, 12) + kasten(K, .02, .98, .1, .47, 12, '#a3adb1') + wulst(K, .5, .9, .02, .98, '#b4bec2', 14) + schaechte(K, .3, 14, '#59646a') + wieder(K.n + 1, (i) => L(`M${z(K.a([.09, .5, .91][i]))} ${z(K.q(.14))}V${z(K.q(.43))}`, '#7c878b', z(5 * K.u))) + striche(K, .55, .85, 9, .14),
    ram: (K) => flansch(K, .06, .94, '#30383c', 5) + wulst(K, .24, .86, .02, .98, '#262c2f', 10) + schaechte(K, .55, 11, '#1b1f21', [-.19, .19]) + wieder(K.n - 1, (i) => kasten(K, (i + 1) / K.n - .012, (i + 1) / K.n + .012, .3, .8, 2, '#3a4448')) + schrift(K, .5, .165, '5.7 LITER', 17, '#aab4b8'),
  };
  /** Öldeckel: Platz auf dem Ventildeckel, längs ab der Riemenseite und quer ab dem Auspuff, dazu Farbe und Griff. Hat der Motor zwei Köpfe, sitzt er nur auf einem. Beim Forester steht statt dessen ein eigenes Rohr neben dem Motor. */
  const OEL = { smart: [.86, .66], golf2: [.12, .5], golf7: [.125, .23], corsa: [.11, .8, '#c9a227', '#3c3110'], fabia: [.12, .775], fiat500: [.225, .53], twingo: [.84, .52], focus: [.335, .78], a4: [.115, .24], e90: [.89, .2], w204: [.92, .22], octavia: [.9, .215], superb: [.9, .215], passat: [.88, .2], v70: [.1, .2], mini: [.11, .22], mx5: [.13, .775], xantia: [.1, .79], p206: [.89, .52], berlingo: [.07, .18], astra: [.11, .79, '#c9a227', '#3c3110'], alfa147: [.12, .79], civic: [.86, .79], e30: [.235, .49], ka: [.15, .51], yaris: [.12, .8], wj: [.055, .74], puchg: [.15, .42], panda: [.225, .53], zafira: [.1, .8], clio: [.1, .76], sprinter: [.1, .23], v240: [.22, .5], prius: [.12, .3], ptcruiser: [.88, .225], c300: [.1, .19], voyager: [.14, .48], mustang: [.09, .26], wrangler: [.28, .45], t4: [.12, .47], t5: [.12, .09], golf4: [.13, .31], e46: [.07, .78], jimny: [.12, .765], niva: [.2, .5], ram: [.1, .19], w124: [.15, .42], s211: [.1, .23], duster: [.75, .28] };
  const oelreihe = (c) => Zylinder.reihen(c)[c.id === 'voyager' ? 1 : 0];
  /** Ventildeckel über diesen Zylindern */
  const haube = (c, K, reihe) => { const [a, q, farbe = LOCH, griff] = OEL[c.id] || [], da = OEL[c.id] && (!reihe || reihe[0] === oelreihe(c)[0]); return HAUBE[c.id](K) + (da ? verschluss(K, a, q, farbe, griff) : ''); };
  /** Wo man den Ventildeckel aufschraubt: vier Schrauben reichen fürs Spiel */
  const deckelschrauben = (c, K) => { if (c.id === 'kaefer') return []; const t = { golf2: [.235, .765], fiat500: [.53], e30: [.185, .795], ka: [.245, .775], puchg: [.145, .695], panda: [.53], twingo: [.245, .795], p206: [.235, .805], v70: [.045, .955], wrangler: [.185, .715], voyager: [.185, .775], t4: [.185, .755], w124: [.145, .695], duster: [.125, .695] }[c.id] || [.085, .915]; return t.length < 2 ? [.09, .36, .64, .91].map((x) => [z(K.a(x)), z(K.q(t[0]))]) : [[0, 0], [1, 0], [0, 1], [1, 1]].map(([x, k]) => [z(x ? K.x + K.w - 8 * K.u : K.x + 8 * K.u), z(K.q(t[k]))]); };

  // ---------- Unter dem Deckel ----------
  const jedes = (K, l, fn) => wieder(K.n, (i) => l.map((v) => fn(z(K.X(i) + v[0] * K.p), z(K.q(v[1])), v, i)).join(''));
  const feder = (x, y, u) => disc(x, y, z(13 * u), '#6b767a') + ring(x, y, z(10 * u), z(2.6 * u), '#c6ced1') + disc(x, y, z(7 * u), '#aab4b8', 1) + disc(x, y, z(2.8 * u), '#59646a', 1);
  /** Nocke von oben: Je nachdem, wohin sie zeigt, schaut die Spitze zur einen oder zur anderen Seite heraus */
  function nocke(x, y, b, u, grad) { const s = Math.sin(grad / 57.3), r = 10 * u, auf = r + 9 * u * Math.max(0, s), ab = r + 9 * u * Math.max(0, -s); return box(z(x - b / 2), z(y - auf), z(b), z(auf + ab), z(2.5 * u), '#c3cbce') + L(`M${z(x - b / 2 + 2 * u)} ${z(y - r * .2)}h${z(b - 4 * u)}`, '#fff', z(2 * u), .5); }
  /** Winkel der Nockenwelle nach der Zündfolge: Jede Nocke steht so, wie sie bei diesem Motor steht */
  const winkel = (c, n) => { const f = B(c).folge; return 360 * f.indexOf(String(n)) / f.length; };
  const lagerbock = (x, y, u, h = 40) => box(z(x - 8 * u), z(y - h / 2 * u), z(16 * u), z(h * u), 3 * u, ALU) + [-1, 1].map((s) => schraube(x, y + s * (h / 2 - 7) * u, 3.6 * u)).join('');
  /** Stege zwischen den Zylindern, dazu die beiden Enden */
  const steg = (K, rand = 7) => Array.from({ length: K.n + 1 }, (_, i) => z(K.x + K.w * i / K.n + (i ? (i === K.n ? -rand * K.u : 0) : rand * K.u)));

  /** Kopf ohne Deckel: Gussplatte, Ventilfedern, Kerzenlöcher. Die Kopfschrauben zeichnet das Teil selbst. */
  /** Zylinderkopf von oben. nackt = ohne Ventilfedern, dann schauen nur die Schäfte aus ihren Führungen */
  function platte(c, K, nackt = 0) {
    const b = B(c), u = K.u, rand = /^(tasse1|kipp1|rolle1|schlepp1)$/.test(b.vt) ? .1 : .06, tief = b.eisen ? '#59646a' : '#8b969b';
    return box(K.x, K.y, K.w, K.h, z(6 * u), b.eisen ? GUSS : ALU) + kasten(K, .015, .985, rand, 1 - rand, 6, tief)
      + (b.kerze === 'mitte' ? kerzenorte(b, .17).map(([o, g]) => schaechte(K, b.mitte || .5, (b.doppel ? 6 : 8) * g, '#6b767a', [o])).join('') : b.sprit === 'rail' ? schaechte(K, railort(b), 7, '#6b767a') : b.sprit === 'pd' ? schaechte(K, PD(b), 9, '#6b767a') : '')
      + jedes(K, VENTIL[b.vt], (x, y) => (nackt ? disc(x, y, z(11 * u), LOCH, 1) + disc(x, y, z(5 * u), STAHL, 1) : feder(x, y, u))) + (b.vt === 'stange' ? jedes(K, [[-.2, .72], [.2, .72]], (x, y) => disc(x, y, z(6.5 * u), LOCH, 1)) : b.vt === 'hemi' ? jedes(K, [[-.32, .9], [.32, .9]], (x, y) => disc(x, y, z(5.5 * u), LOCH, 1)) : '');
  }
  /** Was zwischen Nocke und Ventil sitzt: Tassen, Schlepphebel oder die Enden der Stößelstangen */
  function stoessel(c, K) {
    const b = B(c), u = K.u;
    if (/tasse/.test(b.vt)) return jedes(K, VENTIL[b.vt], (x, y) => disc(x, y, z(15 * u), STAHL) + ring(x, y, z(10 * u), z(1.2 * u), 'rgba(0,0,0,.25)') + (b.hydro ? '' : disc(x, y, z(6 * u), '#dfe5e7', 1)));
    // Drei Hebel je Ventilpaar auf einer Welle neben den Kerzen. Die beiden äußeren drücken mit einer Einstellschraube auf ihr Ventil, der mittlere drückt auf gar keins.
    if (b.vt === 'vtec2') return [.41, .59].map((t) => box(z(K.a(.015)), z(K.q(t) - 5 * u), z(K.w * .97), z(10 * u), z(4 * u), STAHL)).join('') + wieder(K.n, (i) => [0, 1].flatMap((ein) => [0, -1, 1].map((k) => {
      const x = K.X(i) + k * .185 * K.p, w = .165 * K.p, t = (q) => (ein ? 1 - q : q), o = K.o(t(k ? .14 : .2), t(.46)), h = K.h * (k ? .32 : .26);
      return box(z(x - w / 2), z(o), z(w), z(h), z(4 * u), k ? '#c6ced1' : '#9aa6aa') + box(z(x - w * .36), z(K.o(t(.24), t(.34))), z(w * .72), z(K.h * .1), z(2 * u), '#eef2f3', 0) + (k ? schraube(x, K.q(t(.175)), 4.6 * u) : '');
    })).join(''));
    return jedes(K, VENTIL[b.vt], (x, y, v) => { const s = ((b.vt === 'rolle1' ? v[2] : v[1] < .5) ? 1 : -1) * K.s, y2 = y + s * 30 * u; return box(z(x - 7 * u), z(Math.min(y, y2) - 5 * u), z(14 * u), z(40 * u), z(6 * u), '#c6ced1') + (b.vt === 'schlepp1' ? box(z(x - 6 * u), z((y + y2) / 2 - 9 * u), z(12 * u), z(18 * u), 2 * u, '#aab4b8', 0) : box(z(x - 5 * u), z((y + y2) / 2 - 7 * u), z(10 * u), z(14 * u), 2 * u, '#eef2f3')) + disc(x, z(y2), z(5.5 * u), '#8b969b', 1); });
  }
  const stangen = (c, K) => jedes(K, B(c).vt === 'stange' ? [[-.2, .72], [.2, .72]] : [[-.32, .9], [.32, .9]], (x, y) => disc(x, y, z(7 * K.u), '#dfe5e7') + disc(x, y, z(3 * K.u), '#59646a', 1));
  /** Nockenwellen mit Lagerböcken. r = Zylinder unter diesem Kopf */
  function wellen(c, K, r) {
    const b = B(c), u = K.u, sx = steg(K), zweier = [-.2, .2], welle = (t) => box(z(K.x - 5 * u), z(K.q(t) - 6 * u), z(K.w + 5 * u), z(12 * u), z(4 * u), STAHL), je = (fn) => wieder(K.n, (i) => fn(K.X(i), winkel(c, r[i])));
    if (b.vt === 'kipp1') return welle(.36) + je((x, g) => zweier.map((d, k) => nocke(x + d * K.p, K.q(.36), K.p * .13, u, g + k * 110)).join(''));
    if (b.vt === 'kipp4') return welle(.55) + je((x, g) => [[-.26, 0], [-.11, 110], [.11, 110], [.26, 0]].map(([d, v]) => nocke(x + d * K.p, K.q(.55), K.p * .09, u, g + v)).join('')) + sx.map((x) => lagerbock(x, K.q(.55), u, 40)).join('');
    if (b.vt === 'drei') return welle(.5) + je((x, g) => [[-.19, 0], [0, 100], [.19, 0]].map(([d, v]) => nocke(x + d * K.p, K.q(.5), K.p * .12, u, g + v)).join('')) + sx.map((x) => lagerbock(x, K.q(.5), u, 44)).join('');
    // Über jedem Ventilpaar drei Nocken: außen zwei zahme, in der Mitte die scharfe
    if (b.vt === 'vtec2') return WELLE.vtec2.map((t, w) => welle(t) + je((x, g) => [-.185, .185, 0].map((d) => nocke(x + d * K.p, K.q(t), K.p * .13, d ? u * .9 : u * 1.3, g + (w ? 110 : 0))).join('')) + sx.map((x) => lagerbock(x, K.q(t), u)).join('')).join('');
    const eine = WELLE[b.vt].length < 2;
    return (b.rahmen ? sx.map((x) => box(z(x - 7 * u), z(K.o(.14, .86)), z(14 * u), z(K.h * .72), 3 * u, '#aeb8bc')).join('') + [.09, .85].map((t) => kasten(K, 0, 1, t, t + .06, 3, '#aeb8bc')).join('') : '')
      + WELLE[b.vt].map((t, w) => welle(t) + je((x, g) => zweier.map((d, k) => nocke(x + d * K.p, K.q(t), K.p * .14, u, g + (w || (eine && k) ? 110 : 0))).join('')) + sx.map((x) => lagerbock(x, K.q(t), u)).join('')).join('')
      + (b.sprit === 'pd' ? je((x, g) => nocke(x, K.q(WELLE[b.vt][0]), K.p * .2, u, g + 200)) : '') // die breite Nocke in der Mitte drückt das Element
      + (b.tronic ? box(z(K.a(.02)), z(K.q(.93) - 5 * u), z(K.w * .96), z(10 * u), 4 * u, '#8b969b') + wieder(K.n, (i) => zweier.map((d) => box(z(K.X(i) + d * K.p - 5 * u), z(K.o(.78, .95)), z(10 * u), z(K.h * .17), 3 * u, '#c9a068')).join('')) : '');
  }
  /** Kipphebel auf ihrer Welle: Sie geben den Hub von der Nocke oder der Stange ans Ventil weiter */
  function kipphebel(c, K) {
    const b = B(c), u = K.u, sx = steg(K), arm = (x1, t1, x2, t2, f = '#c6ced1') => P(`M${z(x1 - 7 * u)} ${z(K.q(t1))}H${z(x1 + 7 * u)}L${z(x2 + 7 * u)} ${z(K.q(t2))}H${z(x2 - 7 * u)}Z`, f, 1.2);
    if (b.vt === 'kipp1') return kasten(K, .02, .98, .5, .56, 4, '#8b969b') + wieder(K.n, (i) => [-.2, .2].map((d) => { const x = K.X(i) + d * K.p; return arm(x, .42, x, .72, '#aab4b8') + schraube(x, K.q(.68), 6 * u); }).join('')) + sx.map((x) => lagerbock(x, K.q(.42), u, 46)).join('');
    // Zwei Wellen, die Nockenwelle läuft dazwischen. Jeder Hebel hat am Ventil eine Einstellschraube mit Kontermutter.
    if (b.vt === 'kipp4') return [.4, .7].map((t) => box(z(K.a(.02)), z(K.q(t) - 5 * u), z(K.w * .96), z(10 * u), z(4 * u), STAHL) + sx.map((x) => schraube(x, K.q(t), 5 * u)).join('')).join('')
      + wieder(K.n, (i) => VENTIL.kipp4.map(([d, t, ein]) => { const x = K.X(i) + d * K.p, nx = K.X(i) + Math.sign(d) * (ein ? .11 : .26) * K.p; return arm(nx, ein ? .6 : .5, x, t, ein ? '#c6ced1' : '#b4bec2') + disc(z(x), z(K.q(t)), z(7.5 * u), '#59646a') + schraube(x, K.q(t), 4.6 * u); }).join(''));
    if (b.sprit === 'pd') { // Rolle auf der Nocke, Drehpunkt auf der Welle, Kugel über dem Element
      const [r, w, e] = b.vt === 'rolle2' ? [.2, .37, .54] : [.3, .6, .88];
      return box(z(K.a(.02)), z(K.q(w) - 6 * u), z(K.w * .96), z(12 * u), z(5 * u), STAHL) + sx.map((x) => lagerbock(x, K.q(w), u, 34)).join('')
        + wieder(K.n, (i) => { const x = K.X(i); return P(`M${z(x - 9 * u)} ${z(K.q(r))}H${z(x + 9 * u)}L${z(x + 12 * u)} ${z(K.q(w))}L${z(x + 8 * u)} ${z(K.q(e))}H${z(x - 8 * u)}L${z(x - 12 * u)} ${z(K.q(w))}Z`, '#c6ced1', 1.3) + box(z(x - 7 * u), z(K.o(r + .02, r + .12)), z(14 * u), z(K.h * .1), 2 * u, '#eef2f3') + disc(z(x), z(K.q(w)), z(6 * u), '#8b969b', 1); });
    }
    if (b.vt === 'hemi') return [.36, .66].map((t) => box(z(K.a(.02)), z(K.q(t) - 6 * u), z(K.w * .96), z(12 * u), z(5 * u), STAHL) + sx.map((x) => schraube(x, K.q(t), 5 * u)).join('')).join('') + wieder(K.n, (i) => { const x = K.X(i); return arm(x, .2, x - .32 * K.p, .93) + arm(x, .74, x + .32 * K.p, .93); });
    return (c.id === 'voyager' ? box(z(K.a(.02)), z(K.q(.51) - 6 * u), z(K.w * .96), z(12 * u), z(5 * u), STAHL) + sx.map((x) => lagerbock(x, K.q(.51), u * .9, 34)).join('') : wieder(K.n, (i) => box(z(K.X(i) - .24 * K.p), z(K.q(.51) - 9 * u), z(.48 * K.p), z(18 * u), z(5 * u), '#8b969b')))
      + jedes(K, [[-.2, .51], [.2, .51]], (x, y) => P(`M${z(x - 7 * u)} ${z(K.q(.27))}H${z(x + 7 * u)}L${z(x + 10 * u)} ${y}L${z(x + 6 * u)} ${z(K.q(.76))}H${z(x - 6 * u)}L${z(x - 10 * u)} ${y}Z`, '#c6ced1', 1.2) + schraube(x, y, 5 * u) + disc(x, z(K.q(.71)), z(4 * u), '#8b969b', 1));
  }

  // ---------- Pumpe-Düse ----------
  /** Element von oben: Feder mit Kugelpfanne, daneben der Spannblock, außen das Magnetventil */
  function element(K, i, n) {
    const u = K.u, x = z(K.X(i)), y = z(K.q(K.pd)), s = K.s;
    return box(z(x + 15 * u), z(y - 8 * u), z(14 * u), z(16 * u), 2 * u, STAHL) + box(z(x - 9 * u), z(s > 0 ? y + 6 * u : y - 22 * u), z(18 * u), z(16 * u), 3 * u, '#59646a') + box(z(x - 15 * u), z(y - 14 * u), z(30 * u), z(28 * u), 6 * u, '#7c878b')
      + disc(x, y, z(11.5 * u), '#4a5458') + ring(x, y, z(9 * u), z(2.6 * u), '#c6ced1') + disc(x, y, z(4.5 * u), '#eef2f3', 1) + (n ? T(x - 24 * u, y + 5 * u, n, 15 * u) : '');
  }
  const spannblock = (K, i) => [z(K.X(i) + 22 * K.u), z(K.q(K.pd))];
  /** Kabel zu den Magnetventilen. Sie laufen im heißen Öl und gehen am Ende durch einen runden Stecker hinaus. */
  const pdkabel = (K) => { const y = z(K.q(.915)); return L(`M${z(K.a(.05))} ${y}H${z(K.a(.985))}`, O, z(9 * K.u)) + L(`M${z(K.a(.05))} ${y}H${z(K.a(.985))}`, '#30383c', z(6.5 * K.u)) + wieder(K.n, (i) => box(z(K.X(i) - 8 * K.u), z(y - 5 * K.u), z(16 * K.u), z(10 * K.u), 2 * K.u, '#3f7f86')) + disc(z(K.a(.985)), y, z(9 * K.u), '#1b1f21') + disc(z(K.a(.985)), y, z(4 * K.u), 'url(#mKup)', 1); };
  /** Einstellschraube am Ende jedes Kipphebels, mit Kontermutter */
  const pdschrauben = (K) => wieder(K.n, (i) => { const x = z(K.X(i)), y = z(K.q(K.pd)); return disc(x, y, z(8 * K.u), '#c9a227') + disc(x, y, z(4.4 * K.u), '#8b969b', 1) + L(`M${z(x - 3 * K.u)} ${y}h${z(6 * K.u)}`, O, z(1.8 * K.u)); });
  /** Was davon noch im Kopf steckt, für die Bilder, in denen der Kopf nur Hintergrund ist */
  const elemente = (c, K, j) => (!pumpeduese(c) ? '' : wieder(K.n, (i) => (raus(j, `kopf.pd${i + 1}`) ? '' : element(K, i))) + (raus(j, 'kopf.pdkabel') ? '' : pdkabel(K)) + (raus(j, 'kopf.kipp') ? '' : kipphebel(c, K) + pdschrauben(K)));
  /** Tandempumpe am Ende der Nockenwelle: oben Unterdruck für den Bremskraftverstärker, unten Diesel für die Elemente */
  const tandembild = (K) => { const x = z(K.x + K.w), y = z(K.q(.36)); return box(x - 2, z(y - 30), 10, 74, 2, '#59646a') + hose(`M${x + 34} ${z(y - 8)}Q${x + 44} ${z(y - 26)} ${x + 42} ${z(y - 46)}`, 6, '#1f2426') + hose(`M${x + 30} ${z(y + 40)}Q${x + 36} ${z(y + 58)} ${x + 30} ${z(y + 74)}`, 6, '#3a4246') + box(x + 6, z(y - 24), 32, 32, 9, ALU) + disc(x + 22, z(y - 8), 10, '#8b969b') + box(x + 6, z(y + 10), 28, 32, 5, ALU) + disc(x + 20, z(y + 26), 8, '#59646a'); };
  const tandembolzen = (K) => [[-25, 12], [39, 12], [9, 38]].map(([dy, dx]) => [z(K.x + K.w + dx), z(K.q(.36) + dy)]);

  // ---------- Block von oben ----------
  const bohrung = (K) => Math.min(K.p * (K.n > 4 ? .39 : .43), K.h * .34);
  /** Kolben: Dieselmulde, beim Vorkammermotor nur eine flache Schale, Mulde für den Einspritzstrahl, gewölbt beim Hemi, sonst Taschen für die Ventile */
  function kolben(c, x, y, r) {
    const b = B(c), g = (d, f = '#6b767a') => `<path d="${d}" fill="${f}" stroke="${O}" stroke-width="1"/>`;
    return disc(z(x), z(y), z(r), '#8c969a') + ring(z(x), z(y), z(r * .94), 1, 'rgba(0,0,0,.3)') + (b.kammer ? `<ellipse cx="${z(x)}" cy="${z(y + r * .24)}" rx="${z(r * .5)}" ry="${z(r * .32)}" fill="#7b868a" stroke="${O}" stroke-width="1"/>` : c.sprit === 'D' ? disc(z(x), z(y), z(r * .52), '#59646a') + disc(z(x), z(y), z(r * .2), '#8b969b', 1)
      : b.sprit === 'direkt' ? `<ellipse cx="${z(x)}" cy="${z(y + r * .22)}" rx="${z(r * .5)}" ry="${z(r * .4)}" fill="#6b767a" stroke="${O}" stroke-width="1"/>` : b.vt === 'hemi' ? g(`M${z(x - r * .8)} ${z(y)}Q${z(x)} ${z(y - r * .7)} ${z(x + r * .8)} ${z(y)}Q${z(x)} ${z(y + r * .7)} ${z(x - r * .8)} ${z(y)}Z`, '#a3adb1')
        : VENTIL[b.vt].map((v) => `<circle cx="${z(x + v[0] * r * 1.9)}" cy="${z(y + (v[1] - .5) * r * (b.vt === 'drei' ? 1.5 : 1.7) + (VENTIL[b.vt].length < 3 ? r * .4 : 0))}" r="${z(r * (VENTIL[b.vt].length < 3 ? .34 : .27))}" fill="#7b868a" stroke="${O}" stroke-width=".8"/>`).join(''));
  }
  /** r = Beschriftung der Zylinder. leer = die Kolben sind heraus */
  function deck(c, K, r, leer) {
    const b = B(c), R = bohrung(K), y = z(K.q(.5)), W = Math.min(R + 7, K.p / 2 - 1.5), aus = wieder(K.n, (i) => `M${z(K.X(i) - W)} ${y}a${z(W)} ${z(W)} 0 1 0 ${z(2 * W)} 0a${z(W)} ${z(W)} 0 1 0 ${z(-2 * W)} 0Z`);
    const rohr = (i) => disc(z(K.X(i)), y, z(R + 3), b.guss ? '#59646a' : '#6d777c') + (leer ? disc(z(K.X(i)), y, z(R), LOCH) + `<path d="M${z(K.X(i) - R)} ${y}a${z(R)} ${z(R)} 0 0 1 ${z(2 * R)} 0a${z(R)} ${z(R * .72)} 0 0 0 ${z(-2 * R)} 0Z" fill="#8b969b"/>` : kolben(c, K.X(i), y, R)) + T(K.X(i), y + 6, r[i], 17, leer ? '#e8ece9' : '#1f2426');
    if (c.luftkuehl) return wieder(K.n, (i) => { const x = K.X(i), q = R + 15; return box(z(x - q), z(y - q), z(2 * q), z(2 * q), 10, GUSS) + [11, 7].map((d) => `<rect x="${z(x - R - d)}" y="${z(y - R - d)}" width="${z(2 * (R + d))}" height="${z(2 * (R + d))}" rx="${R - 4}" fill="none" stroke="#aab4b8" stroke-width="1.6"/>`).join('') + [-1, 1].flatMap((s) => [-1, 1].map((t) => disc(z(x + s * (q - 7)), z(y + t * (q - 7)), 4, STAHL, 1))).join('') + rohr(i); });
    return box(K.x, K.y, K.w, K.h, 5, b.guss ? GUSS : ALU) + kasten(K, .01, .99, .03, .97, 4, b.guss ? '#6d777c' : '#aeb8bc')
      + (b.offen ? `<path d="${aus}" fill="#2f4a55" stroke="${O}" stroke-width="1.4"/>` : jedes(K, [[-.32, .5], [.32, .5]], (x) => [-1, 1].map((s) => `<ellipse cx="${x}" cy="${z(y + s * (R + 8))}" rx="6" ry="3.6" fill="#2f4a55" stroke="${O}" stroke-width="1"/>`).join('')))
      + wieder(K.n, rohr) + steg(K, 9).map((x) => [.09, .91].map((t) => disc(x, z(K.q(t)), 5, NACHT, 1)).join('')).join('');
  }
  /** Mehrlagige Stahldichtung, bei den älteren Autos aus Faserstoff mit Metallringen um die Bohrungen. blau = durchgebrannter Steg */
  function dichtung(c, K) {
    if (c.luftkuehl) return wieder(K.n, (i) => ring(z(K.X(i)), z(K.q(.5)), z(bohrung(K) + 9), 5, '#d8cdb4'));
    const R = bohrung(K) + 2, y = z(K.q(.5)), alt = c.jahr[0] < 2000, l = (x, yy, r) => `M${z(x - r)} ${z(yy)}a${z(r)} ${z(r)} 0 1 0 ${z(2 * r)} 0a${z(r)} ${z(r)} 0 1 0 ${z(-2 * r)} 0Z`;
    return `<path fill-rule="evenodd" d="M${K.x} ${K.y}h${K.w}v${K.h}h${-K.w}Z${wieder(K.n, (i) => l(K.X(i), y, R))}${steg(K, 9).map((x) => [.09, .91].map((t) => l(x, K.q(t), 5)).join('')).join('')}" fill="${alt ? '#4b4640' : '#8fa0a6'}" stroke="${O}" stroke-width="1.4"/>` + wieder(K.n, (i) => ring(z(K.X(i)), y, z(R + 2.6), 3, alt ? '#b5763c' : '#c9d2d5'));
  }

  // ---------- Schnitt durch einen Zylinder ----------
  /** So kommt der Hub von der Nocke ans Ventil. Mitte bei x = 180, Trennfuge zwischen Kopf und Block bei y = 320. Gibt je Teil ein Bild zurück. */
  function schnitt(c) {
    const b = B(c), X = 180, F = 320, hb = b.guss ? GUSS : '#929ca0', hk = b.eisen ? GUSS : '#b4bec2', WEIN = '#7fa3b8', WAUS = '#b98a6a', diesel = c.sprit === 'D', pd = b.sprit === 'pd', S = { block: '', treib: '', dichtung: '', kopf: '', spritze: '', stoessel: '', stangen: '', kipp: '', nocken: '', deckel: '', rohr: '' };
    const luft = !!c.luftkuehl, rippen = (y, n, x, b) => wieder(n, (i) => box(x, y + i * 8.4, b, 4.6, 1, luft && y < F ? '#aab4b8' : GUSS)), wasser = (d) => `<path d="${d}" fill="#2f4a55" stroke="${O}" stroke-width="1.2"/>`, zu = unten(c);
    // Block: Kühlwasser, Buchse, Kolben mit Ringen und Pleuel
    const kr = F + 28, mulde = b.kammer ? 'h34q17 8 36 0h12v34h-82z' : diesel ? 'h18q3 12 15 12q8 -7 16 0q12 0 15 -12h18v34h-82z' : b.sprit === 'direkt' ? 'h26q14 11 30 2l8 -4h18v36h-82z' : b.vt === 'hemi' ? 'q41 -18 82 0v34h-82z' : 'h82v34h-82z';
    S.block = luft ? rippen(F + 9, 8, 104, 152) + box(128, F + 5, 104, 76, 1, '#69747a') + `<path d="M138 ${F + 5}H222V400H138Z" fill="#e3e7dc" stroke="${O}" stroke-width="1.2"/>` : P(`M96 ${F + 5}H264V400H96Z`, hb) + wasser(`M104 ${F + (b.offen ? 5 : 16)}h22V388h-22zM234 ${F + (b.offen ? 5 : 16)}h22V388h-22z`) + `<path d="M138 ${F + 5}H222V400H138Z" fill="#e3e7dc" stroke="${O}" stroke-width="1.2"/>` + (b.guss ? '' : box(131, F + 5, 7, 80, 1, GUSS) + box(222, F + 5, 7, 80, 1, GUSS));
    S.treib = P(`M170 404V${kr + 34}h20V404Z`, '#8b969b') + P(`M139 ${kr}${mulde}`, '#a9b3b7') + [9, 16, 23].map((d) => L(`M140 ${kr + d}h80`, '#3c4549', 2.4)).join('') + disc(X, kr + 30, 8, STAHL);
    S.dichtung = luft ? box(116, 394, 128, 5, 1, '#d8cdb4') : box(96, F, 168, 5, 1, c.jahr[0] < 2000 ? '#b5763c' : '#c9d2d5');
    // Kopf: Brennraum, Kanäle und Ventile. neig = Neigung der Ventile, d = Abstand von der Mitte
    const zwei = VENTIL[b.vt].length > 2 || b.vt === 'hemi', neig = { tasse2: 14, rolle2: 12, drei: 13, hemi: 22, kipp4: 13, vtec2: 19 }[b.vt] || 0, d = zwei ? 22 : 0, oben = 260, y0 = F - 3;
    const kanal = (s, f) => { const weg = `M${X + s * (d || 8)} ${F - 8}Q${X + s * (d + 10)} ${F - 34} ${X + s * 84} ${F - (zwei ? 40 : 34)}`; return [[O, 23], [f, 20]].map(([q, w]) => `<path d="${weg}" fill="none" stroke="${q}" stroke-width="${w}"/>`).join(''); };
    const ventil = (s) => `<g transform="translate(${X + s * d} ${y0}) rotate(${s * neig})">${box(-2.6, -72, 5.2, 70, 1, '#dfe5e7')}${P('M-15 0h30l-10 -7h-20z', '#dfe5e7')}${box(-6, -44, 12, 16, 2, '#c9a068')}${wieder(5, (i) => L(`M-9 ${-66 + i * 5}h18`, i % 2 ? '#8b969b' : '#c6ced1', 3.4))}${box(-10, -71, 20, 5, 1.5, '#8b969b')}</g>`;
    const stecken = (x, y, w, was) => `<g transform="translate(${x} ${y}) rotate(${w})">${was}</g>`, kerze = box(-5, -30, 10, 22, 2, STAHL) + box(-3.6, -58, 7.2, 30, 3, '#f1f2ee') + L('M-3 -8v5h5', '#59646a', 2), spritze = (f) => box(-3, -22, 6, 22, 1.5, STAHL) + box(-7, -54, 14, 34, 3, f), gluh = box(-2, -38, 4, 36, 1, '#c9a227') + box(-4, -56, 8, 20, 2, STAHL);
    // Vorkammer: eine Kugel aus Stahl, unten mit Löchern zum Zylinder. Die Düse spritzt von oben hinein, die Glühkerze steckt seitlich
    const kammer = P(`M${X + 12} ${F - 10}L${X + 20} ${F - 20}Q${X + 14} ${F - 40} ${X + 32} ${F - 42}Q${X + 50} ${F - 42} ${X + 48} ${F - 24}Q${X + 45} ${F - 10} ${X + 30} ${F - 12}L${X + 18} ${F - 5}Z`, STAHL, 1.4) + `<ellipse cx="${X + 33}" cy="${F - 27}" rx="10" ry="10.5" fill="#3c4549" stroke="${O}" stroke-width="1"/>` + L(`M${X + 26} ${F - 19}L${X + 15} ${F - 9}`, '#3c4549', 4) + L(`M${X + 12} ${F - 5}l-5 4M${X + 17} ${F - 3}l-3 5`, O, 1.4);
    S.kopf = P(`M96 ${F}V${oben}H264V${F}H222Q216 ${F - 16} ${X} ${F - 17}Q144 ${F - 16} 138 ${F}Z`, hk) + (luft ? L([96, 236].map((x) => wieder(2, (i) => `M${x} ${oben + 9 + i * 8}h28`)).join('') + `M96 ${F - 7}h26M238 ${F - 7}h26`, '#3c4549', 3.4) : wasser(`M104 ${F - 8}h20v-10h-20zM236 ${F - 8}h20v-10h-20z`)) + kanal(-1, WAUS) + (b.gegen ? '' : kanal(1, WEIN)) + (zu ? P(`M264 ${F}V${oben}H298V${F}Z`, hk) + `<path d="M277 ${oben}h14v${F - oben}h-14z" fill="#e3e7dc" stroke="${O}" stroke-width="1"/>` : '')
      + (zwei ? ventil(-1) + ventil(1) : ventil(0)) + (pd ? (zwei ? stecken(X + 40, F - 2, 52, gluh) : stecken(X + 44, F - 2, 68, gluh)) : b.kammer ? kammer + stecken(X + 40, F - 31, 52, spritze('#59646a')) + stecken(X + 41, F - 21, 84, gluh) : diesel ? (zwei ? stecken(X, F - 10, 0, spritze('#59646a')) + stecken(X + 40, F - 2, 52, gluh) : stecken(X + 26, F - 6, 38, spritze('#59646a')) + stecken(X + 34, F - 2, 64, gluh)) : b.kerze === 'mitte' ? stecken(X, F - 12, 0, kerze) + (b.sprit === 'direkt' ? stecken(X + 34, F - 6, 62, spritze('#4f7fa8')) : '') : stecken(X + (b.gegen || b.kerze === 'einlass' ? 24 : -24), F - 8, b.gegen || b.kerze === 'einlass' ? 48 : -48, kerze));
    // Pumpe-Düse-Element: unten die Düse, darüber Pumpenkolben mit Feder, seitlich das Magnetventil
    if (pd) S.spritze = stecken(X + (zwei ? 0 : 24), F - 7, zwei ? 0 : 17, box(-3, -26, 6, 26, 1.5, STAHL) + box(8, -64, 17, 20, 3, '#3a4246') + box(-9, -66, 18, 42, 3, '#59646a') + wieder(4, (i) => L(`M-9 ${-84 + i * 5}h18`, i % 2 ? '#8b969b' : '#c6ced1', 3.4)) + box(-10, -90, 20, 5, 1.5, '#8b969b') + disc(0, -92, 4.5, '#eef2f3'));
    // Ventiltrieb. nock(…, r) berührt mit seinem Grundkreis, was r darunter liegt.
    const nock = (x, y, w, r = 13) => `<g transform="translate(${z(x)} ${z(y)}) rotate(${w})">${P(`M${-r} 0A${r} ${r} 0 1 0 ${r} 0Q${z(r * .8)} ${z(-r * 1.1)} ${z(r * .3)} ${z(-r * 1.75)}Q0 ${z(-r * 1.95)} ${z(-r * .3)} ${z(-r * 1.75)}Q${z(-r * .8)} ${z(-r * 1.1)} ${-r} 0Z`, '#aab4b8')}${disc(0, 0, z(r * .42), '#59646a', 1)}</g>`;
    const spitze = (s) => [X + s * (d + Math.sin(neig / 57.3) * 74), y0 - Math.cos(neig / 57.3) * 74]; // Ende vom Ventilschaft
    if (b.vt === 'tasse1') { S.stoessel = P(`M${X - 14} ${y0 - 82}h28v26h-28z`, STAHL) + (b.hydro ? box(X - 6, y0 - 74, 12, 15, 2, '#c9a227') : box(X - 9, y0 - 86, 18, 5, 1, '#c9a227')); S.nocken = nock(X, y0 - (b.hydro ? 95 : 99), 20); }
    if (pd && !zwei) { S.stoessel = P(`M${X - 14} ${y0 - 82}h28v26h-28z`, STAHL) + box(X - 6, y0 - 74, 12, 15, 2, '#c9a227'); S.nocken = nock(X, y0 - 95, -80); S.kipp = P('M182 199L207 194L238 206V215L226 217L207 212L184 209Z', '#c6ced1', 1.4) + disc(188, 203, 6, '#eef2f3') + disc(208, 203, 6.5, '#8b969b') + box(229, 197, 5, 21, 1, '#c9a227') + box(225, 199, 13, 5, 1, '#c6ced1'); }
    if (b.vt === 'tasse2') [-1, 1].forEach((s) => { const w = s * neig / 57.3, [x, y] = spitze(s), ax = x + Math.sin(w) * 23, ay = y - Math.cos(w) * 23; S.stoessel += stecken(z(x), z(y), s * neig, P('M-13 -9h26v24h-26z', STAHL) + (b.hydro ? box(-5, -3, 10, 14, 2, '#c9a227') : '')); S.nocken += nock(ax, ay, s * 30 + (s > 0 ? 40 : -10)); });
    if (b.vt === 'rolle2') { [-1, 1].forEach((s) => { const [x, y] = spitze(s), gx = X + s * 78, rx = (x + gx) / 2; S.stoessel += box(z(gx - 5), z(y), 10, 28, 2, '#c9a227') + P(`M${z(x - s * 6)} ${z(y - 5)}L${z(gx + s * 3)} ${z(y - 6)}V${z(y + 2)}L${z(x - s * 6)} ${z(y + 4)}Z`, '#c6ced1', 1.3) + disc(z(rx), z(y - 5), 7, '#eef2f3'); S.nocken += nock(rx, y - 23, s * 20 + (s > 0 ? 50 : -20), 11); }); if (b.tronic) S.nocken += box(262, 220, 8, 32, 3, '#c9a068') + disc(272, 218, 9, '#8b969b'); }
    if (pd && zwei) { S.nocken = nock(122, 222, -62, 13) + S.nocken; S.kipp = P('M116 200L130 195L152 196L188 207V215L176 216L154 211L126 209Z', '#c6ced1', 1.4) + disc(123, 203, 6, '#eef2f3') + disc(152, 203, 6.5, '#8b969b') + box(177, 198, 5, 20, 1, '#c9a227') + box(173, 200, 13, 5, 1, '#c6ced1'); }
    if (b.vt === 'vtec2') [-1, 1].forEach((s) => { // Drehpunkt neben der Kerze, außen die Schraube auf dem Ventil. Hinter der zahmen Nocke steht die scharfe, unter ihrem Hebel sitzt ein eigener Federstößel.
      const [x, y] = spitze(s), px = X + s * 20, py = y + 1, m = (px + x) / 2 + s * 3;
      S.stoessel += box(z(m - 5), z(y + 6), 10, 17, 2, '#59646a') + wieder(3, (i) => L(`M${z(m - 6)} ${z(y + 10 + i * 4)}h12`, '#c6ced1', 2.2)) + P(`M${z(px - s * 7)} ${z(py - 6)}Q${z(m)} ${z(y - 13)} ${z(x + s * 8)} ${z(y - 7)}V${z(y + 1)}Q${z(m)} ${z(y - 2)} ${z(px - s * 7)} ${z(py + 7)}Z`, '#c6ced1', 1.3) + disc(z(px), z(py), 5.5, '#59646a') + box(z(x - 2.5), z(y - 14), 5, 15, 1, '#59646a') + box(z(x - 5.5), z(y - 11), 11, 4.5, 1, '#c9a227');
      S.nocken += nock(m, y - 22, s * 24 + (s > 0 ? 45 : -15), 13).replaceAll('#aab4b8', '#7c878b') + nock(m, y - 21, s * 24 + (s > 0 ? 45 : -15), 10.5);
    });
    if (b.vt === 'rolle1') { const [x, y] = spitze(1), gx = X + 46; S.stoessel = box(gx - 5, z(y), 10, 28, 2, '#c9a227') + P(`M${x - 6} ${z(y - 5)}L${gx + 3} ${z(y - 6)}V${z(y + 2)}L${x - 6} ${z(y + 4)}Z`, '#c6ced1', 1.3) + disc(X + 22, z(y - 5), 7, '#eef2f3'); S.nocken = nock(X + 22, y - 25, 40); }
    if (b.vt === 'schlepp1') { const [x, y] = spitze(1), gx = X + 46; S.stoessel = box(gx - 6, z(y), 12, 30, 2, '#c9a227') + P(`M${x - 6} ${z(y - 4)}Q${X + 22} ${z(y - 16)} ${gx + 5} ${z(y - 7)}V${z(y + 2)}Q${X + 22} ${z(y - 6)} ${x - 6} ${z(y + 4)}Z`, '#c6ced1', 1.3); S.nocken = nock(X + 22, y - 24, 40); }
    if (b.vt === 'drei') { [-1, 1].forEach((s) => { const [x, y] = spitze(s), gx = X + s * 11; S.stoessel += box(z(gx - 5), z(y), 10, 26, 2, '#c9a227') + P(`M${z(x + s * 6)} ${z(y - 5)}L${z(gx - s * 3)} ${z(y - 6)}V${z(y + 2)}L${z(x + s * 6)} ${z(y + 4)}Z`, '#c6ced1', 1.3) + disc(z(X + s * 25), z(y - 5), 7, '#eef2f3'); }); S.nocken = nock(X, spitze(1)[1] - 20, 200, 15); }
    if (b.vt === 'kipp1') { S.nocken = nock(X + 36, 236, 160); S.kipp = disc(X + 14, 232, 6, '#8b969b') + P(`M${X - 9} 244L${X + 12} 224L${X + 48} 214V223L${X + 16} 240L${X + 1} 251Z`, '#c6ced1', 1.3) + box(X - 5, 232, 8, 20, 1, '#59646a') + box(X - 8, 231, 14, 5, 1, '#c6ced1'); }
    if (b.vt === 'kipp4') { // eine Nocke in der Mitte hebt beide Hebel, jeder dreht sich um seine eigene Welle
      S.nocken = nock(X, 227, -150, 10) + nock(X, 227, 55, 10);
      S.kipp = [-1, 1].map((s) => { const [x, y] = spitze(s), px = X + s * 27, py = 219; return P(`M${z(X + s * 8)} 207L${z(X + s * 18)} 205L${z(px)} 209L${z(x + s * 7)} ${z(y - 14)}V${z(y - 6)}H${z(x - s * 7)}V${z(y - 12)}L${z(px - s * 6)} 226L${z(X + s * 16)} 216L${z(X + s * 9)} 216Z`, s > 0 ? '#c6ced1' : '#b4bec2', 1.3) + disc(z(px), py, 6, '#8b969b') + box(z(x - 3.5), z(y - 21), 7, 20, 1, '#59646a') + box(z(x - 7), z(y - 20), 14, 5, 1, '#c9a227'); }).join('');
    }
    if (zu) {
      const hemi = b.vt === 'hemi', l = hemi ? spitze(1) : [X, y0 - 74], mx = hemi ? X + 66 : X + 54, my = 236;
      S.block += luft ? P('M258 374H318V402H258Z', hb) + box(275, 376, 18, 26, 0, '#e3e7dc') : P(`M264 ${F + 5}H314V400H264Z`, hb) + `<path d="M275 ${F + 5}h18v52h-18z" fill="#e3e7dc" stroke="${O}" stroke-width="1"/>`;
      S.nocken = nock(284, 388, 0, 11); S.stoessel = box(276, F + 26, 16, 26, 2, STAHL) + disc(284, F + 52, 6, '#eef2f3'); S.stangen = box(281, 236, 6, (luft ? 376 : F + 28) - 236, 2, '#dfe5e7');
      if (luft) { S.rohr = box(274, F - 4, 20, 62, 2, '#aab4b8') + [F, F + 44].map((y) => wieder(3, (i) => box(272, y + i * 4, 24, 3, 1.5, '#c6ced1'))).join('') + box(273, F - 7, 22, 5, 2, '#a5432f') + box(273, F + 57, 22, 5, 2, '#a5432f'); S.nocken = nock(284, 398, 0, 8) + box(277, 378, 14, 11, 2, STAHL); S.stoessel = ''; }
      S.kipp = P(`M${z(l[0] - 8)} ${z(l[1] - 6)}L${mx} ${my - 11}L292 ${my - 6}v9L${mx} ${my + 9}L${z(l[0] - 8)} ${z(l[1] + 5)}Z`, '#c6ced1', 1.4) + disc(mx, my, 8, '#8b969b');
      if (hemi) { const [lx, ly] = spitze(-1); S.kipp += P(`M${z(lx + 8)} ${z(ly - 6)}L${X - 24} ${my - 16}L296 ${my - 22}v8L${X - 24} ${my + 1}L${z(lx + 8)} ${z(ly + 5)}Z`, '#aab4b8', 1.4) + disc(X - 24, my - 7, 8, '#8b969b'); }
    }
    const re = zu ? 300 : 268, hoch = pd ? 196 : 204; // über den Kipphebeln vom Pumpe-Düse ist der Deckel höher
    S.deckel = P(`M88 ${oben}V${hoch}q0 -14 14 -14H${re - 10}q14 0 14 14V${oben}h-8V${hoch + 2}q0 -8 -8 -8H104q-8 0 -8 8V${oben}Z`, /^(golf7|twingo|v70|mx5|p911|prius|voyager|jimny|niva|w124|forester)$/.test(c.id) ? '#b4bec2' : NACHT, 1.4) + `<path d="M96 ${oben}V${hoch + 2}q0 -8 8 -8H${re - 12}q8 0 8 8V${oben}Z" fill="#23282b" fill-opacity=".3"/>`;
    return S;
  }

  // ---------- Plan vom Bild „Zündung & Luft“ ----------
  const dreh = (an) => ({ an, y: (v) => (an ? z(400 - v) : v), k: (x, y, w, h, ...r) => box(x, an ? z(400 - y - h) : y, w, h, ...r), w: (d) => (an ? d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => `${x} ${z(400 - y)}`) : d), p: (l) => l.map(([x, y]) => [x, an ? z(400 - y) : y]) });
  const plaene = {};
  /** E rechnet alles am Motor um, A den Weg der Luft: Der Filter sitzt immer dem Saugrohr gegenüber. K = die Felder der Köpfe */
  function plan(c) {
    if (plaene[c.id]) return plaene[c.id];
    const b = B(c), R = Zylinder.reihen(c), v = R.length > 1, um = b.um ? 1 : 0, n = R[0].length;
    return (plaene[c.id] = { R, v, E: dreh(v ? 0 : um), A: dreh(v ? 0 : b.gegen ? !um : um), K: v ? [feld(28, 70, 222, 86, n), feld(28, 264, 222, 86, n, 1)] : [b.gegen ? feld(28, um ? 168 : 126, 222, 106, n, um) : feld(28, um ? 184 : 104, 222, 112, n, um, PD(b))] });
  }
  /** Wo Kerze, Spule und Einspritzventil eines Zylinders im Bild sitzen: jeweils die Mitte. s = Richtung vom Auslass zum Einlass, p = Abstand zum Nachbarn */
  function platz(c, n) {
    const m = plan(c), r = Math.max(0, m.R.findIndex((l) => l.includes(n))), K = m.K[r], b = B(c), { s, p } = K, x = K.X(m.R[r].indexOf(n)) - (m.v ? s * 5 : 0), ab = (t, d) => z(K.q(t) + s * d);
    const mitte = mitteort(b), kerze = { mitte: [x, ab(mitte, 0)], auslass: [x + (m.v ? 0 : p * .26), ab(0, -13)], gegenueber: [x + (c.sprit === 'D' ? p * .3 : 0), ab(1, 13)], innen: [x, ab(1, 20)], einlass: c.sprit === 'D' ? [x + p * .3, ab(1, -10)] : [x + p * .34, ab(1, 13)] }[b.kerze];
    const duese = b.sprit === 'rail' ? [x, ab(railort(b), 0)] : b.sprit === 'pd' ? [x, ab(PD(b), 0)] : b.sprit === 'pumpe' ? (b.gegen ? [x - p * .1, ab(1, 14)] : [x - p * .27, ab(1, 12)]) : b.gegen ? [x + p * .21, ab(0, -22)] : [x, ab(1, m.v ? 16 : 28)];
    return { x: z(x), p, s, v: m.v, K, spule: [z(x), ab(mitte, 0)], kerze: kerze.map(z), duese: duese.map(z) };
  }

  const raus = (j, k) => !!j && j.raus.includes(k);
  // ---------- Zündung ----------
  /** Spule auf ihrer Kerze, x und y = Mitte, s = Seite vom Stecker */
  const spule = (x, y, b, h, s) => box(z(x - b / 2), z(y - h / 2), z(b), z(h), 6, '#262c2f') + box(z(x - b * .3), z(s > 0 ? y + h / 2 - 5 : y - h / 2 - 11), z(b * .6), 16, 3, '#3f7f86') + L(`M${z(x - b / 2 + 5)} ${z(y - h / 2 + 7)}h${z(b - 10)}`, '#fff', 2, .2);
  function spuleBild(c, j, n) {
    const { x, p, s, spule: [, y], K } = platz(c, n), rand = B(c).doppel === 'rand', b = Math.min(B(c).doppel && !rand ? 46 : 32, p - 6), h = Math.min(48, K.h * .5);
    return (rand ? L(`M${x} ${z(y - 4)}H${z(x + p * .34)}`, O, 7) + L(`M${x} ${z(y - 4)}H${z(x + p * .34)}`, '#3a4246', 4.5) + disc(z(x + p * .34), y, 7, '#1b1f21') : '') + spule(x, y, b, h, s) + T(x, y + 6, n, 17) + marke(j, 'motor.spule' + n, x, z(y - s * (h / 2 + 11)), p - 2);
  }
  /** Kerze im Schacht von oben oder seitlich im Kopf. Eine kleine Kerze am Rand ist ein eigenes Teil, siehe alfa.js */
  function kerzeBild(c, j, n) {
    const { x, p, s, v, kerze: [kx, ky] } = platz(c, n), b = B(c), diesel = c.sprit === 'D', offen = diesel || !b.zuend || raus(j, b.zuend === 'einzel' ? 'motor.spule' + n : b.zuend === 'leiste' ? 'motor.zspule' : 'motor.zkabel'), zettel = (yy) => (offen ? marke(j, 'motor.kerze' + n, kx, z(yy), p - 2) : '');
    if (diesel) return box(z(kx - 3.5), z(ky - (s > 0 ? 6 : 16)), 7, 22, 2, STAHL) + disc(kx, z(ky + s * 4), 5.5, '#c9a227') + zettel(ky + s * 24);
    if (b.kerze === 'mitte') return kerzenorte(b, .19).slice(0, b.doppel === 'rand' ? 1 : 2).map(([d, g]) => { const xx = z(kx + d * p), r = b.doppel ? 9 * g : Math.min(15, p / 2 - 3); return disc(xx, ky, r, '#59646a') + disc(xx, ky, z(r * .56), '#f1f2ee') + disc(xx, ky, z(r * .2), STAHL, 1); }).join('') + zettel(ky + s * 26);
    const a = b.kerze === 'auslass' ? -s : s; // zeigt vom Kopf weg
    return box(z(kx - 8), z(a > 0 ? ky - 13 : ky + 3), 16, 10, 2, STAHL) + box(z(kx - 4.5), z(a > 0 ? ky - 3 : ky - 13), 9, 16, 3, '#f1f2ee') + box(z(kx - 2.5), z(a > 0 ? ky + 13 : ky - 18), 5, 5, 1, STAHL) + (offen ? (zwischenDuesen(c) ? T(kx + 12, ky + 5, n, 12) : T(kx + (v ? 15 : 14), ky + 5, n, 14)) : '') + zettel(ky + a * 30);
  }
  function dueseBild(c, j, n) {
    const q = platz(c, n), b = B(c), { s, p } = q, [x, y] = q.duese, zettel = (xx, yy, w = p - 2) => marke(j, 'motor.duese' + n, z(xx), z(yy), w);
    if (b.sprit === 'rail') { const ziel = z(q.K.q(1) + s * (b.gegen ? 40 : 16)); return L(`M${x} ${y}L${x} ${ziel}`, O, 6) + L(`M${x} ${y}L${x} ${ziel}`, '#c6ced1', 3.4) + box(z(x - 10), z(y - 22), 20, 44, 5, b.gegen ? '#59646a' : '#7c878b') + disc(x, y, 7, NACHT) + box(z(x - 8), z(y - s * 22 - 9), 16, 18, 3, '#1f2426') + (b.gegen ? T(x, y + s * 14 + 5, n, 14, '#fff') : T(x - 18, y + 6, n, 15)) + zettel(x, y - s * 40); } // am Rand vom Kopf ist neben dem Injektor kein Platz für die Ziffer
    if (b.reihe) return box(z(x - 8.5), z(y - 17), 17, 9, 2, STAHL) + box(z(x - 7), z(y - 9), 14, 24, 3, '#59646a') + disc(x, z(y + 18), 5, '#c9a227') + T(x, y + 8, n, 14, '#fff') + zettel(x, y + 36);
    if (b.sprit === 'pumpe') return box(z(x - 6), z(y - 14), 12, 30, 3, '#7c878b') + box(z(x - 9), z(s > 0 ? y - 6 : y - 4), 18, 10, 2, STAHL) + disc(x, z(y + s * 14), 5, '#c9a227') + T(x + 13, y + s * 22 + 5, n, 14) + zettel(x, y + s * 38);
    return box(z(x - 8), z(y - 14), 16, 28, 3, '#4f7fa8') + box(z(x - 5), z(s > 0 ? y - 18 : y + 13), 10, 6, 1.5, 'url(#mKup)') + T(x, y + 6, n, 15, '#fff') + (q.v ? zettel(x + p / 2, y, p - 23) : zettel(x, y + s * 32));
  }
  /** Leckölschläuche: Was eine Düse nicht einspritzt, läuft durch sie von Düse zu Düse und zurück zur Pumpe */
  function leckoelBild(c, j) {
    const D = Zylinder.bis(c.zyl).map((n) => platz(c, n).duese), da = (n) => !raus(j, 'motor.duese' + n), [a, e] = [D[0], D[c.zyl - 1]];
    const zurueck = B(c).reihe ? da(1) && `M${z(a[0] - 6)} ${z(a[1] - 3)}Q${z(a[0] - 18)} ${z(a[1] + 12)} 34 268` : da(c.zyl) && `M${z(e[0] + 6)} ${z(e[1] - 3)}Q${z(e[0] + 22)} ${z(e[1] + 8)} ${z(e[0] + 20)} 294`;
    return (zurueck ? hose(zurueck, 3, '#2a2f32') : '') + wieder(c.zyl - 1, (i) => (da(i + 1) && da(i + 2) ? hose(`M${z(D[i][0] + 6)} ${z(D[i][1] - 3)}Q${z((D[i][0] + D[i + 1][0]) / 2)} ${z(D[i][1] + 13)} ${z(D[i + 1][0] - 6)} ${z(D[i + 1][1] - 3)}`, 3, '#2a2f32') : ''));
  }
  /** Zündkabel haben an jedem Ende einen Gummistecker. von = Turm an Spulenblock oder Verteilerkappe */
  const draht = (d, f) => L(d, O, 6.5) + L(d, f, 4.2) + L(d, '#fff', .9, .35);
  const KABEL = { mx5: '#3f6f9c', ptcruiser: '#4a5458', voyager: '#4a5458', forester: '#4a5458' , civic: '#3a4246', v240: '#2f3639', e30: '#2f3639' };
  /** Türme am Spulenblock: [Mitte x, y] und welcher Zylinder daran hängt. Zwei Zylinder teilen sich eine Spule: Der eine zündet, der andere stößt gerade aus. */
  const BLOCK = { fiat500: { k: [172, 18, 76, 34], r: ['1', '4', '2', '3'] }, ka: { k: [172, 18, 76, 34], r: ['1', '4', '2', '3'] }, panda: { k: [172, 18, 76, 34], r: ['1', '4', '2', '3'] }, twingo: { k: [40, 18, 76, 34], r: ['1', '4', '2', '3'] }, ptcruiser: { k: [96, 108, 84, 36], r: ['1', '4', '2', '3'] }, mx5: { k: [176, 56, 76, 34], r: ['1', '4', '2', '3'] }, voyager: { k: [176, 176, 66, 48], r: ['1', '4', '2', '5', '3', '6'] }, jimny: { k: [56, 110, 166, 30], r: ['1', '4', '2', '3'], zwei: 1 }, niva: { k: [40, 304, 76, 34], r: ['1', '4', '2', '3'], oben: 1 }, forester: { k: [176, 184, 54, 52], r: ['1', '2', '3', '4'] } }; // zwei = jedes Paar hat sein eigenes Gehäuse, oben = der Block liegt unter den Kerzen, seine Türme schauen hinauf
  function tuerme(c) { const b = BLOCK[c.id], { E, v } = plan(c), [x, y, w, h] = b.k, m = b.r.length; return b.r.map((n, i) => { const zeile = v ? i % 2 : 0; return [n, z(v ? x + w * (Math.floor(i / 2) + .5) * 2 / m : x + w * (i + .5) / m), E.y(v ? y + (zeile ? h - 11 : 11) : b.oben ? y + 9 : y + h - 9)]; }); }
  /** Zündmodul: alle Spulen in einem Stück. Es steckt entweder über den Schächten oder seitlich am Kopf. y = Oberkante der Leiste, zuzweit = je zwei Kerzen teilen sich eine Doppelspule, so sind auch die beiden Buckel verteilt */
  const aufKerzen = (c) => B(c).zuend === 'leiste' && B(c).kerze === 'mitte';
  const zwischenDuesen = (c) => B(c).zuend === 'leiste' && B(c).kerze === 'einlass', modulhoehe = (c) => platz(c, 1).kerze[1] - 23;
  const zuzweit = (c, K, y) => box(K.x + 8, y, 226, 28, 8, '#1f2528') + wieder(K.n / 2, (i) => box(z((K.X(2 * i) + K.X(2 * i + 1)) / 2 + K.p * .34 - 39), y + 3, 78, 21, 6, '#30383c')) + box(z(K.x + K.w / 2 + 6), y - 6, 26, 14, 3, '#3f7f86') + L(`M${K.x + 18} ${y + 5}h208`, '#fff', 1.6, .16);
  const modul = (c, K, y) => (aufKerzen(c) ? kasten(K, .03, .97, .33, .67, 9, '#1f2528') + wieder(K.n, (i) => box(z(K.X(i) - 17), z(K.o(.38, .62)), 34, z(K.h * .24), 6, '#30383c')) + kasten(K, .95, 1.05, .4, .6, 3, '#3f7f86')
    : zwischenDuesen(c) ? zuzweit(c, K, y) : box(K.x + 6, y, 214, 26, 8, '#1f2528') + wieder(3, (i) => box(K.x + 24 + i * 68, y + 3, 42, 20, 5, '#30383c')));
  function spulenblock(c, j) {
    const m = plan(c), b = B(c), K = m.K[0];
    if (b.zuend === 'verteiler') { const [x, y] = spulenort(c); return disc(x, y, 25, '#30383c') + ring(x, y, 19, 2, '#59646a') + disc(x, y, 9, '#1b1f21') + [-1, 1].map((s) => disc(x + s * 17, y, 4, 'url(#mKup)', 1)).join('') + box(x - 12, y - 38, 24, 16, 3, STAHL); }
    if (b.zuend === 'leiste') { const y = modulhoehe(c), oben = aufKerzen(c); return modul(c, K, y) + wieder(K.n, (i) => T(platz(c, i + 1).kerze[0], oben ? K.q(.5) + 6 : y + 19, i + 1, oben ? 17 : 14)); }
    const { k: [x, y, w, h], zwei } = BLOCK[c.id], g = zwei ? w / 2 - 5 : w, je = zwei ? [x, x + w - g] : [x]; return je.map((a) => m.E.k(a, y, g, h, 6, '#262c2f') + L(`M${a + 8} ${m.E.y(y + (m.E.an ? h - 7 : 7))}h${g - 16}`, '#fff', 2, .2)).join('') + tuerme(c).map(([, a, q]) => disc(a, q, 7, '#30383c') + disc(a, q, 3.4, 'url(#mKup)', 1)).join('');
  }
  const KAPPE = [192, 308]; // Verteiler beim Golf 2, vorn am Block auf der Getriebeseite
  const verteilerort = (c) => B(c).vorn || B(c).fuss || KAPPE, spulenort = (c) => B(c).radhaus || [308, 126];
  /** Turm i von n auf der Verteilerkappe. Welcher Zylinder an welchem hängt, folgt aus der Zündfolge */
  const kappenturm = (i, [x, y] = KAPPE, n = 4) => [z(x + Math.cos((i * 360 / n - 135) / 57.3) * 19), z(y + Math.sin((i * 360 / n - 135) / 57.3) * 19)], turm = (c, n) => (B(c).folge.indexOf(String(n)) + 1) % c.zyl;
  /** Weg vom Turm zur Kerze als Bogen: Anfang, Biegung, Ende */
  function kabelweg(c, n) {
    const m = plan(c), b = B(c), p = platz(c, n), [x, y] = p.kerze;
    if (b.kappe) { const [a, q] = kappenturm(turm(c, n), b.kappe); return [a, q, 252, z(p.K.q(.5) + (n - 2.5) * 7), x, y]; } // die Kabel liegen im Tal zwischen den Nockenwellen
    if (b.vorn) { const [a, q] = kappenturm(turm(c, n), b.vorn, c.zyl); return [a, q, z(a + 26 + n * 7), 104, x, y + 6]; } // im Bogen hinauf und dann am Kopf entlang
    if (b.zuend === 'verteiler') { const [a, q] = kappenturm(turm(c, n), verteilerort(c)); return [a, q, z((a + x) / 2 - 12), z(q - 26), x, y + 6]; }
    const [, a, q] = tuerme(c).find((t) => +t[0] === n), zy = m.v ? z(y - p.s * 2) : y; return [a, q, z((a + x) / 2 + (m.v ? 30 : 0)), z(m.v ? (q + zy) / 2 : b.kerze === 'mitte' ? p.K.q(.38) : (q + zy) / 2 - 6), x, zy];
  }
  function kabelsatz(c, j) {
    const f = KABEL[c.id] || '#a5342a', b = B(c), alt = b.zuend === 'verteiler' && !b.kappe, V = verteilerort(c), S = spulenort(c), kappe = (x, y) => box(z(x - 7), z(y - 10), 14, 20, 5, '#1b1f21');
    return (alt ? draht(b.vorn ? `M${V.join(' ')}C40 214 60 222 130 222H262Q318 222 ${S.join(' ')}` : b.fuss ? `M${V.join(' ')}Q${z((V[0] + S[0]) / 2)} ${S[1] + 116} ${S.join(' ')}` : `M${V.join(' ')}Q258 368 298 300Q330 240 308 128`, f) + disc(...S, 8, '#1b1f21') : '') + (alt || b.kappe ? [...b.folge] : BLOCK[c.id].r).map((n) => {
      const [a, q, kx, ky, x, y] = kabelweg(c, +n); return draht(`M${a} ${q}Q${kx} ${ky} ${x} ${y}`, f) + (b.kerze === 'mitte' ? disc(x, y, 9.5, '#1b1f21') + T(x, y + 5, n, 14) : kappe(x, y) + T(x + 14, y + (alt ? 6 : 5), n, 14)) + disc(a, q, 6, '#1b1f21');
    }).join('') + (alt ? disc(...V, 6.5, '#1b1f21') : '');
  }
  /** Mitte vom Kabel zu einem Zylinder */
  const kabelmitte = (c, n) => { if (B(c).zuend === 'zwei') return [[108, 132], [92, 200]][n - 1]; if (B(c).zuend === 'funken2') return Ente.KABELMITTE[n]; const [a, q, kx, ky, x, y] = kabelweg(c, n); return [z((a + 2 * kx + x) / 4), z((q + 2 * ky + y) / 4)]; };

  // ---------- Luft: Saugrohr, Drossel, Sensoren ----------
  const farben = (c) => (B(c).saug === 'alu' ? [ALU, '#a9b3b7', '#7c878b'] : ['#30383c', '#3a4448', '#1b1f21']);
  /** Rohr zwischen Drosselklappe und Saugrohr, gehört zum Saugrohr */
  function saugrohr(c, j) {
    const m = plan(c), b = B(c), [f, f2, dunkel] = farben(c), { E } = m, K = m.K[0], rohr = (x, y0, y1, w, farbe = f) => box(z(x - w / 2), z(Math.min(y0, y1)), z(w), z(Math.abs(y1 - y0)), 7, farbe) + L(`M${z(x - w * .18)} ${z(Math.min(y0, y1) + 7)}V${z(Math.max(y0, y1) - 7)}`, '#fff', 2.4, b.saug === 'alu' ? .5 : .16);
    const gang = (d) => L(d, O, 35) + L(d, b.saug === 'alu' ? '#b0babd' : '#30383c', 32) + L(d, '#fff', 4, .2);
    if (m.v) {
      const arme = (w, y0, y1) => m.R.flat().map((n) => { const q = platz(c, n); return rohr(q.x, q.K.q(1) - q.s * 6, q.s > 0 ? y1 : y0, w); }).join('');
      if (c.id === 'voyager') return box(248, 200, 14, 28, 4, '#8b969b') + arme(24, 186, 226) + box(30, 180, 220, 34, 15, ALU) + L('M44 191H236', '#fff', 3, .5) + wieder(5, (i) => L(`M${62 + i * 36} 200v8`, '#7c878b', 4));
      if (c.id === 'forester') return box(246, 200, 16, 28, 4, '#8b969b') + arme(24, 184, 236) + box(30, 180, 218, 60, 20, ALU) + L('M50 190H228', '#fff', 3, .5) + wieder(5, (i) => L(`M${52 + i * 20} 224v8`, '#7c878b', 4)) + T(126, 215, 'SUBARU', 17, '#6b767a');
      if (c.id === 'p911') return box(248, 200, 14, 28, 4, '#4a5458') + arme(22, 180, 240) + [170, 226].map((y) => box(30, y, 212, 24, 12, '#30383c') + L(`M44 ${y + 8}H228`, '#fff', 2.4, .18)).join('') + box(118, 184, 42, 52, 10, '#3a4448') + box(200, 199, 52, 24, 8, '#3a4448');
      return box(246, 196, 16, 32, 4, '#4a5458') + arme(hemi(c) ? 30 : 26, 174, 246) + box(36, 172, 210, 76, 18, '#30383c') + vf(50, 180, 182, 60, 11) + (c.id === 'mustang' ? box(26, 190, 20, 40, 5, ALU) : '');
    }
    if (b.sprit === 'vergaser') return [0, 1].map((i) => rohr(K.a(.25 + i * .5), 100, 130, 40)).join('') + box(62, 84, 154, 28, 13, ALU) + L('M76 92H202', '#fff', 3, .5);
    if (b.gegen) return gang(E.w('M230 32Q286 32 286 74L286 164')) + wieder(K.n, (i) => rohr(K.X(i) + .21 * K.p, K.q(0) + K.s * 4, E.y(34), Math.min(24, K.p * .4))) + E.k(28, 14, 212, 34, 15, f) + L(`M44 ${E.y(E.an ? 38 : 24)}H222`, '#fff', 3, .45);
    if (b.fuss) { // vorn steckt der Verteiler im Block: Die Rohre biegen über ihm nach hinten ab, und das Sammelrohr ist kurz
      const y = z(K.q(1)), arm = (dd) => L(dd, O, 31) + L(dd, '#b4bec2', 28) + L(dd, '#fff', 3, .45);
      return gang('M236 334Q286 334 286 298L286 238') + [124, 158, 192, 226].map((x, i) => arm(`M${z(K.X(i))} ${y}V236C${z(K.X(i))} 290 ${x} 262 ${x} 328`)).join('') + box(106, 312, 146, 42, 17, f) + L('M124 322H234', '#fff', 3, .5) + wieder(4, (i) => L(`M${130 + i * 32} 328V346`, dunkel, 3, .8));
    }
    const direkt = b.sprit === 'direkt', w = Math.min(34, K.p * .56);
    return (b.seite ? '' : gang(E.w(`M236 334Q286 334 286 298L286 ${b.frei ? 206 : 238}`))) + (b.frei ? box(267, E.y(E.an ? 222 : 212), 38, 10, 3, STAHL) : '') + (direkt ? E.k(30, 218, 218, 96, 10, dunkel) : '') + (b.llk ? '' : wieder(K.n, (i) => rohr(K.X(i) + (b.reihe ? .04 * K.p : 0), K.q(1) - K.s * 2, E.y(330), b.reihe ? 14 : w, direkt ? f2 : f)))
      + (b.llk ? E.k(30, 216, 218, 24, 6, f) + E.k(34, 238, 210, 74, 5, ALU, '') + vf(40, E.an ? 94 : 244, 198, 62, 26) + [58, 220].map((x) => disc(x, E.y(306), 8, '#30383c')).join('') : '') + E.k(26, 312, 226, 42, 17, f) + L(`M46 ${E.y(E.an ? 344 : 322)}H232`, '#fff', 3, b.saug === 'alu' ? .5 : .16) + wieder(6, (i) => L(`M${54 + i * 34} ${E.y(328)}V${E.y(346)}`, dunkel, 3, .8));
  }
  /** Schrauben vom Saugrohr am Kopf */
  const saugbolzen = (c) => { const m = plan(c), b = B(c), K = m.K[0]; if (m.v) return [[34, 186], [134, 186], [134, 234], [34, 234]]; if (b.sprit === 'vergaser') return [[72, 98], [140, 98], [206, 98]]; const st = steg(K); return (b.gegen ? [st[0] + 6, ...[1, 2].map((i) => st[Math.round(K.n * i / 3)]), st[K.n] - 4] : [st[0] + 3, ...(K.n > 3 ? [st[1], st[K.n - 1]] : [st[1], st[2]]), st[K.n] - 3]).map((x) => [z(x), b.gegen ? z(K.q(0) - K.s * 12) : z(K.q(1) + K.s * 9)]); };
  const DROSSEL = [286, 214], drosselort = (c) => (B(c).seite ? [276, plan(c).E.y(333)] : [DROSSEL[0], plan(c).A.y(DROSSEL[1])]), drossel = (c) => { const [x, y] = drosselort(c); return disc(x, y, 30, ALU) + disc(x, y, 20, O) + `<ellipse cx="${x}" cy="${y}" rx="20" ry="7" fill="#c9a86a" stroke="${O}"/>`; };
  const schlauch = (c) => { if (B(c).seite) return hose(plan(c).E.w('M284 333Q336 334 336 280V130Q336 84 306 62'), 30, '#2a3033') + wieder(8, (i) => L(`M321 ${plan(c).E.y(268 - i * 18)}h30`, LOCH, 2)); const { A } = plan(c), lmm = B(c).luft === 'lmm', d = A.w(`M286 206Q290 140 ${lmm ? '300 104' : '300 66'}`); return hose(d, 32, '#2a3033') + wieder(lmm ? 5 : 8, (i) => L(`M${274 + i * 2} ${A.y(184 - i * 14)}h32`, LOCH, 2)); };
  const sensor = (x, y, w, h, kabel) => hose(kabel, 4, '#1f2426') + box(x, y, w, h, 4, '#1f2426') + L(`M${x + 4} ${y + 5}h${w - 8}`, '#fff', 1.6, .25);
  function kwBild(c) { const { E, v } = plan(c), vorn = B(c).kw === 'v'; return v && vorn ? sensor(2, 246, 22, 26, 'M13 268Q12 296 -6 306') : vorn ? hose(E.w('M14 276Q12 310 -6 322'), 4, '#1f2426') + E.k(4, 258, 22, 26, 4, '#1f2426') : hose(E.w('M262 282Q262 318 262 350Q262 372 282 392'), 4, '#1f2426') + E.k(251, 262, 20, 26, 4, '#1f2426'); }
  const kwbolzen = (c) => { const { E, v } = plan(c), vorn = B(c).kw === 'v'; return [v && vorn ? [13, 264] : vorn ? [15, E.y(277)] : [261, E.y(281)]]; };
  function nwBild(c) { const { E, v, K } = plan(c), y = E.y(K[0].um ? 400 - K[0].q(.3) : K[0].q(.3)); return v ? sensor(3, 196, 22, 26, 'M12 198Q10 176 -6 166') : B(c).nw === 'v' ? hose(`M12 ${z(y)}Q-2 ${z(y - K[0].s * 30)} -10 ${z(y - K[0].s * 66)}`, 4, '#1f2426') + box(1, z(y - 12), 22, 24, 4, '#1f2426') : hose(E.w(`M252 ${z(E.an ? 400 - y : y)}Q262 ${z((E.an ? 400 - y : y) - 40)} 246 ${z((E.an ? 400 - y : y) - 78)}`), 4, '#1f2426') + box(243, z(y - 12), 22, 24, 4, '#1f2426'); }
  const nwbolzen = (c) => { const { v, K } = plan(c); return [v ? [14, 214] : [B(c).nw === 'v' ? 12 : 255, z(K[0].q(.3))]]; };
  /** Drucksensor am Saugrohr */
  const mapkiste = (c) => { const { E, v } = plan(c), b = B(c); return v ? [hemi(c) || b.boxer ? 40 : 96, hemi(c) ? 194 : b.boxer ? 198 : 184, 34, 24] : B(c).gegen ? [44, E.an ? 400 - 44 : 20, 34, 24] : [44, E.an ? 400 - 346 : 322, 34, 24]; };
  const mapBild = (c) => { const [x, y, w, h] = mapkiste(c); return box(x, y, w, h, 4, '#1f2426') + box(x - 8, y + 6, 10, h - 12, 2, '#3f7f86') + disc(x + w - 9, y + h / 2, 4, 'url(#mStahl)', 1); };
  function unterdruckBild(c) { const { E, v } = plan(c), b = B(c); if (b.seite || b.fuss) return hose(E.w('M236 346Q262 384 300 388Q340 392 362 410'), 7, '#22282b'); if (b.abstell) return hose('M250 374Q264 350 254 304', 5, '#22282b') + hose('M18 302Q14 374 62 374H292Q344 374 356 306', 7, '#22282b'); const d = b.sprit === 'vergaser' ? 'M168 70Q262 74 264 150Q272 282 252 322L232 324' : v ? 'M238 240Q262 262 300 262Q340 262 352 300L356 330' : b.gegen ? E.w('M226 22Q262 4 300 12Q342 22 356 64') : E.w('M236 346Q296 380 330 344Q350 318 356 262'); return hose(d, 7, '#22282b'); }

  /** Unterdruckpumpe vorn am Spritzversteller und die Dose, die mit ihrer Stange die Reihenpumpe abstellt */
  const vpumpeBild = () => box(2, 268, 30, 44, 8, ALU) + disc(17, 290, 14, '#8b969b') + ring(17, 290, 9, 1.6, '#59646a') + box(13, 298, 8, 12, 2, STAHL), abstellBild = () => L('M214 287H244', O, 6) + L('M214 287H244', '#c6ced1', 3.4) + box(238, 274, 10, 26, 2, STAHL) + disc(254, 287, 14, '#c9a227') + ring(254, 287, 9, 1.6, '#7a5f14') + box(251, 298, 6, 9, 1.5, NACHT);
  const VBOLZEN = [[8, 274], [27, 307]], ABOLZEN = [[243, 278], [243, 296]], FBOLZEN = [[108, 303], [129, 303]];
  /** Förderpumpe seitlich an der Reihenpumpe, zwischen zwei Saugrohren */
  const foerderBild = () => box(103, 297, 31, 12, 4, '#8b969b') + disc(118.500, 292, 12, ALU) + ring(118.500, 292, 7.500, 1.600, '#59646a') + box(104, 281, 8, 9, 2, '#c9a227') + box(125, 281, 8, 9, 2, '#c9a227');

  // ---------- Hintergrund ----------
  /** Autos mit eigener Abgasseite tragen sich hier ein, zum Beispiel smart.js: Kennung → (c, K, E, v, j) */
  const AUSPUFF = {};
  /** Krümmer oder Turbo auf der Auslassseite. Zerlegt wird das bei Turbo & Abgas. */
  function auspuff(c, K, E, v) {
    const b = B(c), s = K.s, y0 = K.q(0), Y = (d) => z(y0 - s * d), strang = (d, w) => L(d, O, w + 3) + L(d, HEISS, w) + L(d, '#fff', w * .14, .25), kiste = (x, d0, d1, w, r, f) => box(z(x), z(Math.min(Y(d0), Y(d1))), w, z(Math.abs(d1 - d0)), r, f), breit = v ? 22 : 34;
    if (b.imkopf) return kiste(104, -2, 14, 72, 4, HEISS) + strang(`M140 ${Y(8)}Q140 ${Y(34)} 172 ${Y(40)}`, 26) + disc(182, Y(44), 25, HEISS) + disc(182, Y(44), 9, '#4a4038') + disc(224, Y(44), 23, ALU) + disc(224, Y(44), 10, '#3a4145') + rays(224, Y(44), 7, () => '<path d="M0 -9L3 -3" stroke="#cfd6d8" stroke-width="1.600"/>');
    const tor = (i) => K.X(i) - (b.gegen ? .21 * K.p : b.kerze === 'auslass' && !v ? .1 * K.p : 0);
    const rohre = wieder(K.n, (i) => strang(`M${z(tor(i))} ${Y(-2)}L${z(tor(i))} ${Y(breit * .7)}`, Math.min(18, K.p * .34)));
    const log = kiste(K.x + 4, breit * .55, breit * .55 + (v ? 14 : 22), K.w - 8, 9, HEISS);
    if (v) return rohre + log;
    if (c.turbo) return rohre + log + (b.gegen ? disc(236, Y(30), 21, HEISS) + disc(236, Y(30), 8, '#4a4038') + disc(262, Y(60), 18, ALU) + disc(262, Y(60), 8, '#3a4145') : disc(184, Y(54), 24, HEISS) + disc(184, Y(54), 9, '#4a4038') + disc(226, Y(54), 22, ALU) + disc(226, Y(54), 10, '#3a4145') + rays(226, Y(54), 7, () => '<path d="M0 -9L3 -3" stroke="#cfd6d8" stroke-width="1.600"/>'));
    if (b.gegen) return rohre + log;
    const blech = [46, 20, 172, 7]; return rohre + log + kiste(blech[0], blech[1], 58, blech[2], blech[3], '#b9c2c6') + wieder(18, (i) => `<circle cx="${60 + (i % 9) * 18}" cy="${z(Y(i < 9 ? 31 : 47))}" r="2" fill="#8d979b"/>`);
  }
  /** Bei manchen Motoren sitzt der Steuertrieb auf der Getriebeseite */
  const hinten = (c) => c.id === 'e90' || B(c).pumpe === 'raeder';
  /** Steuertrieb von oben: schwarzer Riemendeckel oder silberner Kettendeckel, beim BMW auf der Getriebeseite */
  const stirnseite = (c, m) => { const riemen = c.steuer === 'Riemen', f = riemen ? '#1f2528' : ALU, x = hinten(c) ? 250 : 6; return m.v ? box(4, 74, 24, 272, 9, f) : box(x, m.K[0].y + 5, 24, m.K[0].h - 10, 7, f) + L(`M${x + 6} ${m.K[0].y + 14}h12`, '#fff', 2, .25); };
  /** Höhe der Kraftstoffleiste am Reihenmotor: beim Common Rail dicht an den Injektoren, sonst über den Einspritzventilen */
  const leistenort = (c) => { const b = B(c), K = plan(c).K[0]; return b.sprit === 'rail' ? K.q(1) + K.s * (b.gegen ? 44 : 18) : b.gegen ? K.q(0) - K.s * 42 : K.q(1) + K.s * 48; };
  /** Kraftstoffleiste: verteilt den Sprit auf alle Einspritzventile. Liegt über dem Saugrohr, beim Diesel und bei der Direkteinspritzung steht sie unter Hochdruck. */
  function leiste(c) {
    const m = plan(c), b = B(c); if (/vergaser|pumpe|pd/.test(b.sprit)) return '';
    const hoch = b.sprit !== 'saug', stab = (y, w) => box(30, z(y - w / 2), 216, w, w / 2, hoch ? STAHL : ALU) + L(`M40 ${z(y - w * .18)}H236`, '#fff', 1.6, .5);
    if (m.v) return [m.K[0].q(1) + 32, m.K[1].q(1) - 32].map((y) => stab(y, 9)).join('');
    const y = leistenort(c); return stab(y, hoch ? 13 : 10) + (hoch ? disc(246, z(y), 8, 'url(#mKup)') : '');
  }
  /** Was zwischen zwei Zylinderbänken liegt, wenn das Saugrohr fehlt */
  const TAL = {
    // Blanker Guss mit einer Rinne. An der Seite läuft das Rohr entlang, das das Heizungswasser zurückbringt
    wj: () => box(40, 166, 198, 88, 6, '#59646a') + box(52, 178, 174, 46, 9, '#454f54') + wieder(5, (i) => L(`M${74 + i * 32} 182V220`, '#38424a', 3)) + L('M58 222H220', '#fff', 1.5, .18) + box(44, 234, 190, 11, 5, STAHL) + [[72, 239.5], [206, 239.5]].map(([x, y]) => schraube(x, y, 4)).join(''),
    voyager: () => box(40, 168, 198, 84, 7, STAHL) + wieder(3, (i) => box(66 + i * 54, 184, 34, 52, 9, '#59646a')) + [[48, 176], [230, 176], [48, 244], [230, 244]].map(([x, y]) => schraube(x, y, 4)).join(''),
    hemi: () => box(40, 166, 198, 88, 6, '#59646a') + box(54, 186, 170, 48, 7, ALU) + wieder(4, (i) => disc(80 + i * 39, 206, 10, LOCH)) + wieder(3, (i) => schraube(99.5 + i * 39, 194, 3.5) + schraube(99.5 + i * 39, 226, 3.5)),
    mustang: () => box(40, 166, 198, 88, 6, '#8b969b') + box(48, 202, 182, 14, 7, STAHL) + [98, 180].map((x) => disc(x, 209, 14, NACHT) + schraube(x, 209, 5) + L(`M${x + 12} 214q14 18 28 22`, '#15181a', 3)).join(''),
    // Oben auf der Trennfuge der beiden Gehäusehälften: der Klopfsensor und das Rohr, das beide Köpfe mit Kühlwasser verbindet
    forester: () => box(40, 166, 198, 88, 6, ALU) + L('M44 210H234', '#59646a', 3) + [70, 122, 176, 224].map((x) => schraube(x, 202, 4) + schraube(x, 218, 4)).join('') + hose('M58 160V260', 17, '#8b969b') + disc(149, 210, 13, NACHT) + schraube(149, 210, 5) + L('M161 214q14 12 30 14', '#15181a', 3) + box(196, 178, 30, 20, 5, '#8b969b'),
    p911: () => box(40, 166, 198, 88, 6, ALU) + wieder(10, (i) => L(`M${54 + i * 19} 178V242`, '#7c878b', 3)) + L('M44 210H234', '#59646a', 3),
  };
  /** Magnetventile der Zylinderabschaltung im Tal beim HEMI, mit ihrem gemeinsamen Kabel */
  const MDSX = [80, 119, 158, 197], mdsbild = () => L('M66 180Q74 172 92 172H190Q214 172 218 186', '#15181a', 4) + MDSX.map((x) => L(`M${x} 172V194`, '#15181a', 3) + box(x - 9, 216, 18, 16, 3, STAHL) + disc(x, 206, 13, NACHT) + ring(x, 206, 9, 2, '#4a5458') + disc(x, 206, 4.5, '#3f7f86')).join('');
  /** Ventil der Kurbelgehäuseentlüftung beim E46: Es liegt unter dem Saugrohr, mit einem Schlauch zum Ventildeckel und einem hinunter zum Messstabrohr */
  const kgebild = () => hose('M132 290Q86 284 62 296Q40 306 36 286', 11, '#2a3033') + hose('M166 300Q198 306 214 298Q234 288 240 306', 10, '#2a3033') + [[104, 280], [190, 294]].map(([x, y]) => box(x, y, 6, 16, 2, STAHL)).join('') + box(128, 270, 42, 44, 12, '#1f2528') + disc(149, 292, 15, '#30383c') + ring(149, 292, 10, 2, '#59646a') + L('M136 276H162', '#fff', 2, .2);
  /** Umschaltklappe im Saugrohr beim E46, von der Seite hineingeschraubt */
  const disabild = (c) => { const { E } = plan(c); return E.k(56, 340, 84, 32, 9, '#252b2e') + disc(76, E.y(357), 11, '#3a4246') + ring(76, E.y(357), 7, 2, '#59646a') + E.k(120, 346, 26, 14, 3, '#1b1f21') + T(105, E.y(357) + 4, 'DISA', 11, '#c6ced1'); }, disabolzen = (c) => { const { E } = plan(c); return [[62, E.y(345)], [134, E.y(367)]]; };
  function motorgrund(c, j) {
    const m = plan(c), b = B(c), { E, A } = m, K = m.K[0]; let s = grund('#4d5654');
    if (!alt(c)) s += A.k(258, 11, 90, 51, 7, '#33393c') + A.k(265, 18, 76, 37, 4, LOCH);
    if (m.v) s += box(28, 150, 222, 120, 8, b.guss ? GUSS : ALU) + TAL[hemi(c) ? 'hemi' : c.id]();
    else s += E.k(28, b.gegen ? 220 : 210, 222, b.gegen ? 96 : 104, 8, b.guss ? GUSS : ALU) + (b.guss ? wieder(K.n - 1, (i) => disc(z(K.a((i + 1) / K.n)), E.y(b.gegen ? 292 : 288), 9, '#8b969b')) + L(`M36 ${E.y(b.gegen ? 306 : 304)}H242`, '#4a5458', 2) : wieder(9, (i) => L(`M${46 + i * 23.250} ${E.y(274)}V${E.y(306)}`, '#7c878b', 3)) + L(`M34 ${E.y(272)}H244`, '#7c878b', 3));
    m.K.forEach((f, i) => { s += (AUSPUFF[c.id] || auspuff)(c, f, E, m.v, j) + (raus(j, 'kopf.kopf') && (!m.v || Zylinder.kopfreihe(c, j) === m.R[i]) ? deck(c, f, m.R[i], raus(j, 'block.kolben')) : platte(c, f) + (raus(j, 'kopf.deckel') && (!m.v || Zylinder.kopfreihe(c, j) === m.R[i]) ? (raus(j, 'kopf.nocken') || unten(c) ? '' : wellen(c, f, m.R[i])) + (unten(c) && !raus(j, 'kopf.kipp') ? kipphebel(c, f) : '') + elemente(c, f, j) : haube(c, f, m.R[i]))); });
    s += stirnseite(c, m);
    // Einlasskanäle, sichtbar ohne Saugrohr
    s += m.v ? m.R.flat().map((n) => { const q = platz(c, n); return box(q.x - 11, z(q.K.q(1) + (q.s > 0 ? -5 : -5)), 22, 10, 4, LOCH); }).join('') : wieder(K.n, (i) => { const x = K.X(i) + (b.gegen ? .21 : b.reihe ? .04 : 0) * K.p, y = b.gegen ? K.q(0) : K.q(1), h = b.reihe ? 7 : 11; return box(z(x - h), z(y - 6), 2 * h, 12, 5, LOCH); });
    if (m.v && c.id === 'p911') s += box(6, 170, 20, 80, 6, '#8b969b');
    if (b.sprit === 'pumpe') s += pumpenbild(c);
    return s;
  }

  /** Verteilerpumpe vom T4 mit einer Leitung zu jedem Injektor. Im Motorraum rückt sie um hoch Punkte näher an den Kopf.
      Die Reihenpumpe vom W124 liegt längs am Block: vorn der Spritzversteller, dann für jeden Zylinder ein eigener Pumpenkolben, hinten der Regler */
  function pumpenbild(c, hoch = 0) {
    if (B(c).reihe) {
      const X = (i) => 66 + i * 26; return box(30, 266, 26, 46, 7, ALU) + box(52, 276, 144, 35, 5, ALU) + box(192, 268, 26, 44, 9, ALU) + L('M60 304H186', '#7c878b', 3) + [60, 188].map((x) => disc(x, 290, 4, '#59646a', 1)).join('') + box(200, 276, 10, 14, 2, '#59646a')
        + wieder(c.zyl, (i) => { const [x, y] = platz(c, i + 1).duese, a = X(i), d = `M${x} ${y + 20}C${x} ${y + 36} ${a} ${y + 26} ${a} ${y + 44}`; return L(d, O, 5) + L(d, '#aab4b8', 2.8) + box(a - 5, 272, 10, 12, 2, STAHL); });
    }
    const u = 292 - hoch; return box(196, u, 62, 54, 9, ALU) + disc(212, u + 27, 14, STAHL) + box(234, u + 8, 20, 22, 4, '#1f2426')
      + wieder(5, (i) => { const [x, y] = platz(c, i + 1).duese, a = 204 + i * 11, k = u - 24 + i * 5, d = `M${x} ${y + 12}Q${x} ${k} ${z((x + a) / 2)} ${k + 6}T${a} ${u + 4}`; return L(d, O, 5.5) + L(d, '#aab4b8', 3.2); });
  }

  // ---------- Vergaser und Verteiler vom Golf 2 ----------
  const vergaserBild = () => box(104, 32, 70, 54, 8, ALU) + disc(126, 56, 15, LOCH) + disc(154, 60, 16, LOCH) + `<ellipse cx="126" cy="56" rx="15" ry="5" fill="#c9a86a" stroke="${O}"/><ellipse cx="154" cy="60" rx="16" ry="4" fill="#c9a86a" stroke="${O}"/>` + disc(92, 48, 17, NACHT) + ring(92, 48, 11, 2, '#8b969b') + box(172, 42, 24, 30, 5, '#8b969b') + box(112, 24, 50, 12, 4, '#8b969b') + disc(186, 82, 11, 'url(#mKup)');
  const flanschBild = (j) => P('M100 48q0 -14 14 -14h52q14 0 14 14v30q0 14 -14 14h-52q-14 0 -14 -14z', '#1b1f21') + disc(126, 60, 15, '#59646a') + disc(154, 60, 15, '#59646a') + disc(126, 60, 11, LOCH, 1) + disc(154, 60, 11, LOCH, 1) + (krankesTeil(j, 'flanschriss', 'motor.vflansch') ? L('M104 72q8 -5 10 4t9 6', '#59646a', 2) : '');
  const kappenBild = (c) => { const V = verteilerort(c); return disc(...V, 32, '#7a4a30') + disc(...V, 25, '#8f5a3a') + wieder(c.zyl, (i) => { const [x, y] = kappenturm(i, V, c.zyl); return disc(x, y, 8, '#7a4a30') + disc(x, y, 3.5, 'url(#mKup)', 1); }) + disc(...V, 8.5, '#7a4a30') + disc(...V, 3.5, 'url(#mKup)', 1); };
  const laeuferBild = (c) => `<g transform="translate(${verteilerort(c).join(' ')}) rotate(-45)">${P('M-10 -10h16l18 5v10l-18 5h-16q-8 0 -8 -10t8 -10z', '#7a4a30')}${box(-2, -3, 28, 6, 1, 'url(#mKup)')}${disc(-4, 0, 6, '#8f5a3a')}</g>`;

  /** Verteiler ohne Kappe: Er steckt im Motorblock, die Dose rechts verdreht ihn bei Unterdruck. Hat er einen Hallgeber, sitzt dort nur dessen Stecker. Zwei gelbe Striche zeigen, wie er einmal eingestellt war. */
  function verteilerBild(c, j) {
    const KAPPE = verteilerort(c), hall = !!B(c).fuss, strich = (r0, r1, grad) => { const a = grad / 57.3; return L(`M${z(KAPPE[0] + Math.cos(a) * r0)} ${z(KAPPE[1] + Math.sin(a) * r0)}L${z(KAPPE[0] + Math.cos(a) * r1)} ${z(KAPPE[1] + Math.sin(a) * r1)}`, '#f2b632', 3.4); }, schief = krankesTeil(j, 'zuendspaet', 'c:motor.verteiler');
    return disc(...KAPPE, 39, '#59646a') + disc(...KAPPE, 34, '#4a5458') + disc(...KAPPE, 27, '#8b969b') + ring(...KAPPE, 20, 2, '#59646a') + disc(...KAPPE, 7, STAHL) + (hall ? box(KAPPE[0] + 30, KAPPE[1] + 12, 20, 18, 3, '#1b1f21') + [0, 1, 2].map((i) => disc(KAPPE[0] + 35 + i * 5, KAPPE[1] + 21, 1.6, 'url(#mKup)', .6)).join('') : disc(KAPPE[0] + 40, KAPPE[1] + 16, 15, '#59646a') + L(`M${KAPPE[0] + 14} ${KAPPE[1] + 7}l18 7`, '#59646a', 8)) + strich(40, 48, -160) + strich(33, 39, schief ? -134 : -160) + schraube(KAPPE[0] - 26, KAPPE[1] + 32, 4);
  }
  /** Steckt dieser Fehler noch im Auto? womit = die Arbeit oder das Teil, das ihn behebt */
  const krankesTeil = (j, fehler, womit) => !!j && !!Spiel.leidet(j, fehler) && !j.done.includes(womit);
  /** Einlasskanäle bei der Direkteinspritzung. Kein Sprit wäscht hier die Ventile, darum brennt sich der Öldunst fest. */
  function kanalBild(c, j) {
    const K = plan(c).K[0], y = z(K.q(1) + K.s * 2), zu = krankesTeil(j, 'verkokt', 'c:motor.kanal'), w = Math.min(36, K.p * .62);
    return wieder(K.n, (i) => { const x = K.X(i); return box(z(x - w / 2 - 3), y - 12, z(w + 6), 24, 8, zu ? '#3a2c20' : '#7c878b') + box(z(x - w / 2), y - 9, z(w), 18, 7, LOCH) + [-.24, .24].map((v) => disc(z(x + v * w), y, 5.5, zu ? '#33271d' : '#aab4b8', 1) + disc(z(x + v * w), y, 1.8, zu ? '#1d1610' : '#eef2f3', .6)).join('') + (zu ? [[-.42, -6, 3.4], [-.1, 6, 4], [.12, -7, 3.6], [.4, 5, 3.4], [0, 0, 2.6], [-.38, 5, 2.8], [.36, -5, 3]].map(([a, b, r]) => disc(z(x + a * w), y + b, r, '#241a12', .8)).join('') : ''); });
  }
  const gluehort = (c) => (B(c).gegen ? 346 : 10); // oben ist kein Platz, wenn dort das Saugrohr liegt
  /** Steuergerät der Glühkerzen beim Diesel: links am Halter, ein Stecker und für jede Kerze eine Leitung */
  const gluehBild = (c) => { const y = gluehort(c); return hose(y > 99 ? `M34 ${y + 4}Q28 ${y - 14} 44 ${y - 30}` : `M34 ${y + 38}Q30 ${y + 64} 44 ${y + 82}`, 6, '#1f2426') + box(12, y, 72, 40, 5, ALU) + vf(20, y + 6, 32, 28, 7) + box(58, y + 7, 18, 26, 3, NACHT) + wieder(4, (i) => `<circle cx="67" cy="${y + 11.5 + i * 6}" r="1.700" fill="#c9a227"/>`); };
  /** Der MX-5 hat hinten an der Nockenwelle nur diesen einen Geber. Unter ihm dichtet ein Ring. */
  const nwringBild = (c) => { const y = z(plan(c).K[0].q(.3)); return disc(250, y, 11.5, '#8b969b') + ring(250, y, 8.6, 3.4, '#15181a') + disc(250, y, 5.5, LOCH, 1) + L(`M246.5 ${y}h7`, '#8b969b', 2.4); };

  // ---------- Motorabdeckung ----------
  /** Form der Abdeckung je Auto. y = Oberkante, das Feld für den Schriftzug liegt von y + 60 bis y + 116 */
  const rippen = (y, h, n = 11) => vf(46, y, 186, h, n), leiste2 = (y, f = STAHL) => box(38, y, 202, 7, 3, f);
  const ZIER = {
    golf7: (y) => wieder(4, (i) => box(38 + i * 51, y + 128, 44, 34, 6, '#262c2f') + box(38 + i * 51, y + 16, 44, 34, 6, '#262c2f')),
    corsa: (y) => wieder(4, (i) => box(36 + i * 52, y + 8, 40, 164, 14, '#394246')),
    fabia: (y) => box(34, y + 10, 210, 40, 12, '#394246') + wieder(4, (i) => L(`M52 ${y + 18 + i * 8}H226`, '#1f2528', 2.6)) + box(34, y + 126, 210, 42, 12, '#394246') + [48, 230].map((x) => disc(x, y + 147, 6, STAHL)).join(''),
    fiat500: (y) => box(36, y + 10, 206, 160, 26, '#394246') + leiste2(y + 128, '#c23a2d'),
    panda: (y) => box(38, y + 12, 202, 34, 8, '#363f43') + wieder(3, (i) => L(`M52 ${y + 21 + i * 8}H226`, '#1b1f21', 3)) + box(38, y + 126, 202, 42, 8, '#363f43') + wieder(4, (i) => box(48 + i * 47, y + 134, 38, 26, 5, '#262c2f')),
    zafira: (y) => box(34, y + 10, 210, 40, 10, '#3a4246') + wieder(4, (i) => L(`M${58 + i * 50} ${y + 17}l-10 26M${66 + i * 50} ${y + 17}l-10 26`, '#1b1f21', 4)) + leiste2(y + 122) + box(34, y + 134, 210, 34, 10, '#3a4246'),
    sprinter: (y) => box(30, y + 10, 218, 40, 4, '#444f54') + wieder(8, (i) => L(`M${46 + i * 27} ${y + 15}v30`, '#23292c', 5)) + box(30, y + 126, 218, 42, 4, '#444f54') + [46, 232].map((x) => disc(x, y + 147, 6, STAHL)).join(''),
    focus: (y) => wieder(8, (i) => L(`M${44 + i * 25} ${y + 14}l14 36M${44 + i * 25} ${y + 128}l14 36`, '#15181a', 3)),
    a4: (y) => leiste2(y + 44) + leiste2(y + 126) + rippen(y + 14, 24, 14) + rippen(y + 140, 26, 14),
    e90: (y) => wieder(4, (i) => box(36, y + 10 + i * 11, 206, 7, 3, '#1f2528') + box(36, y + 126 + i * 11, 206, 7, 3, '#1f2528')).concat(disc(66, y + 88, 14, STAHL), disc(66, y + 88, 9, '#3a4246')),
    w204: (y) => box(24, y + 52, 230, 72, 3, '#59646a') + leiste2(y + 40) + leiste2(y + 130),
    s211: (y) => box(26, y + 26, 226, 62, 10, '#3f4a4f') + box(26, y + 100, 226, 46, 10, '#3f4a4f') + L(`M40 ${y + 57}H238`, '#59646a', 3),
    berlingo: (y) => wieder(3, (i) => box(44 + i * 66, y + 14, 56, 30, 9, '#262c2f') + box(44 + i * 66, y + 126, 56, 30, 9, '#262c2f')) + leiste2(y + 48),
    passat: (y) => wieder(3, (i) => box(62 + i * 52, y + 18, 40, 118, 9, '#2b3236')) + box(38, y + 126, 80, 5, 2, '#c23a2d'),
    superb: (y) => box(38, y + 8, 202, 40, 12, '#333c40') + wieder(3, (i) => L(`M${56 + i * 62} ${y + 28}h44`, '#1b1f21', 4)) + box(38, y + 126, 202, 40, 12, '#333c40') + box(150, y + 143, 76, 5, 2, STAHL),
    octavia: (y) => wieder(7, (i) => L(`M${52 + i * 28} ${y + 14}l-12 34M${52 + i * 28} ${y + 128}l-12 34`, '#15181a', 3)) + box(38, y + 120, 80, 5, 2, '#c23a2d'),
    mini: (y) => [12, 128].map((q) => box(34, y + q, 210, 38, 19, '#394246') + L(`M54 ${y + q + 10}h170`, '#fff', 2.4, .18)).join(''),
    prius: (y) => box(34, y + 10, 210, 38, 8, '#394246') + leiste2(y + 128, '#5fa9bd') + rippen(y + 142, 24, 9),
    ptcruiser: (y) => box(34, y + 10, 210, 160, 14, '#9aa5a9') + rippen(y + 18, 34, 9) + rippen(y + 126, 36, 9),
    golf4: (y) => box(34, y + 10, 210, 40, 10, '#3a4246') + wieder(6, (i) => L(`M${56 + i * 33} ${y + 18}v24`, '#1b1f21', 5)) + box(34, y + 124, 210, 46, 16, '#3a4246') + disc(64, y + 147, 12, '#1b1f21') + disc(214, y + 147, 12, '#1b1f21'),
    t5: (y) => box(34, y + 10, 210, 40, 12, '#343d42') + wieder(3, (i) => L(`M52 ${y + 20 + i * 10}H226`, '#1b1f21', 3)) + box(34, y + 124, 210, 46, 12, '#343d42') + [52, 226].map((x) => disc(x, y + 147, 8, '#1b1f21')).join('') + L(`M76 ${y + 147}H202`, '#1b1f21', 3),
    e46: (y) => [10, 126].map((q) => box(34, y + q, 210, 42, 6, '#394246') + wieder(5, (i) => L(`M46 ${y + q + 9 + i * 6}h186`, '#1f2528', 2.4))).join('') + disc(48, y + 88, 6, STAHL) + disc(230, y + 88, 6, STAHL),
    duster: (y) => box(34, y + 10, 210, 42, 6, '#3a4246') + wieder(3, (i) => L(`M${52 + i * 64} ${y + 44}q20 -26 52 -26`, '#1b1f21', 4)) + box(34, y + 124, 210, 46, 6, '#3a4246') + wieder(3, (i) => L(`M${52 + i * 64} ${y + 134}q20 26 52 26`, '#1b1f21', 4)),
  };
  /** Platte über einem Reihenmotor, 230 breit und 180 hoch ab x = 24. Der Motorraum nimmt dieselbe. */
  const plattform = (c, y, farbe) => P(`M24 ${y + 14}q0 -14 14 -14h202q14 0 14 14v152q0 14 -14 14H38q-14 0 -14 -14z`, farbe) + L(`M40 ${y + 7}H238`, '#fff', 2.4, .2) + (ZIER[c.id] ? ZIER[c.id](y) : rippen(y + 16, 34) + rippen(y + 126, 38)) + box(c.id === 'e90' ? 88 : 48, y + 60, c.id === 'e90' ? 142 : 182, 56, 8, 'rgba(0,0,0,.22)');
  /** Kunststoffdeckel über dem Motor mit Schriftzug */
  function abdeckung(c) {
    const m = plan(c), [, t, f = '#e6ebe8', hinter = '#2f3639'] = (Raum.RAUM[c.id].d || ['', '3.6']), g = t.length > 7 ? 22 : 27;
    const s = B(c).schmal; if (s) { const K = m.K[0]; return box(26, z(K.o(...s)), 226, z(K.h * (s[1] - s[0])), 7, hinter) + (s[1] - s[0] > .4 ? L(`M44 ${z(K.o(...s) + 9)}H234`, '#fff', 2.2, .2) : '') + T(139, K.q((s[0] + s[1]) / 2) + 8, t, 22, f); }
    if (m.v) return box(46, 164, 190, 92, 16, hinter) + L('M60 173H222', '#fff', 2.4, .22) + vf(62, 178, 158, 14, 9) + T(141, 222, t, 28, f) + vf(62, 232, 158, 14, 9);
    const y = m.E.an ? 122 : 98; return (B(c).filterdeckel ? P(`M190 ${y + 172}H254L276 ${y + 206}H338Q352 ${y + 206} 352 ${y + 220}V${y + 262}Q352 ${y + 276} 338 ${y + 276}H266Q254 ${y + 276} 250 ${y + 264}L236 ${y + 206}Q232 ${y + 192} 218 ${y + 190}H190Z`, hinter) + L(`M282 ${y + 214}H340`, '#fff', 2.2, .2) + vf(270, y + 226, 70, 40, 6) : '') + plattform(c, y, hinter) + T(c.id === 'e90' ? 159 : 139, y + 97, t, g, f);
  }
  /** Was unter der Abdeckung verschwindet */
  const mitDeckel = (c) => (Raum.RAUM[c.id].d || ['platte'])[0] === 'platte', verdeckt = (c, was) => mitDeckel(c) && (c.id === 'voyager' ? 1 : plan(c).v ? was === 'duese' : B(c).schmal ? was === 'spule' : 1);
  const deckt = (was, ...mehr) => (c) => [...(verdeckt(c, was) ? ['motor.abdeckung'] : []), ...mehr];

  const jeder = Zylinder.bis(Zylinder.MAX), hatZyl = (n) => (c) => n <= c.zyl, diesel = (c) => c.sprit === 'D', E = (c) => c.sprit === 'E', zuend = (c) => B(c).zuend, kabel = ist('zuend', 'kabel verteiler'), alt = ist('sprit', 'vergaser');
  const finger = (c) => zuend(c) === 'verteiler' && !B(c).kappe, drehzuender = (c) => finger(c) && !B(c).vorn; // eigenes Teil im Block, nicht am Ende der Nockenwelle
  const S = SCENES;
  S.motor = {
    name: 'Motor: Zündung & Luft', ort: (c) => (c.sprit === 'D' ? ['Einspritzung & Luft', 'Düsen'] : ''), wenn: (c) => !E(c), bg: motorgrund, ebene: { vor: 'duese1', d: leiste },
    // Bei der Direkteinspritzung liegt das Saugrohr über den Einspritzventilen, sonst stecken sie darin
    ordnung: (l, c) => (B(c).sprit === 'direkt' ? [...l.filter((p) => p.id !== 'saugrohr' && p.id !== 'map' && p.id !== 'abdeckung'), ...['saugrohr', 'map', 'abdeckung'].map((k) => l.find((p) => p.id === k)).filter(Boolean)] : l),
    teile: [
      { id: 'kwsensor', name: 'Kurbelwellensensor', wenn: (c) => !!B(c).kw, d: kwBild, need: [], bolts: kwbolzen, nm: 8, min: 20, preis: 29, fit: 'code' },
      { id: 'verteiler', name: 'Zündverteiler', bleibt: 1, wenn: drehzuender, d: verteilerBild, tun: { id: 'zuendzeit', label: 'Zündzeitpunkt einstellen', min: 12, tool: 'strobo', muss: 'laufen', danach: 'Im Blitzlicht steht die Kerbe still am Zeiger, und die Klemmschraube ist fest.' }, hinweis: 'Er steckt im Block und dreht mit der Zwischenwelle. Wer sein Gehäuse verdreht, verstellt den Moment der Zündung.' },
      { id: 'kanal', name: 'Einlasskanäle mit Ventilen', bleibt: 1, wenn: ist('sprit', 'direkt'), d: kanalBild, need: ['motor.saugrohr'], tun: { id: 'strahlen', label: 'Mit Nussschalen strahlen', min: 80, tool: 'strahl', stoff: 'walnuss', danach: 'Die Ventilteller glänzen wieder, und der Kanal ist frei.' } },
      { id: 'kge', name: 'Ventil der Kurbelgehäuseentlüftung', wenn: ist('kge', '1'), d: kgebild, need: ['motor.saugrohr'], min: 35, preis: 118, fit: 'code', hinweis: 'Es saugt den Öldunst aus dem Motor und lässt dabei nur wenig Unterdruck zu. Die Schläuche kommen gleich mit neu.' },
      { id: 'mds', name: 'Magnetventile der Zylinderabschaltung', wenn: ist('mds', '1'), d: mdsbild, need: ['motor.saugrohr'], bolts: () => MDSX.map((x) => [x, 226]), nm: 11, min: 20, preis: 148, fit: 'code', hinweis: 'Vier Stück, für die Zylinder 1, 4, 6 und 7. Unter Strom lassen sie Öldruck zu den Stößeln, und der Zylinder schläft.' },
      { id: 'saugrohr', name: 'Saugrohr mit Dichtung', tun: { id: 'dichten', label: 'Neue Dichtung auflegen', min: 10, kosten: 12, lose: 1, wenn: (c) => ist('sprit', 'saug')(c) || !!c.luftkuehl, danach: 'Alte Dichtung abgeschabt, neue liegt auf.' }, nenn: (c) => (B(c).llk ? 'Saugrohr mit Ladeluftkühler' : 'Saugrohr mit Dichtung'), d: saugrohr, need: (c) => (alt(c) ? ['motor.vflansch'] : [...(plan(c).v || B(c).sprit === 'direkt' ? deckt('duese')(c) : []), 'motor.schlauch', 'motor.unterdruck', ...(B(c).luft === 'map' ? ['motor.map'] : []), ...(B(c).disa ? ['motor.disa'] : [])]), bolts: saugbolzen, nm: 9, min: 45, preis: 138, fit: 'code' },
      { id: 'disa', name: 'Umschaltklappe im Saugrohr', wenn: ist('disa', '1'), d: disabild, need: ['motor.schlauch'], bolts: disabolzen, nm: 10, min: 12, preis: 165, fit: 'code', hinweis: 'BMW nennt sie DISA. Sie trennt oder verbindet zwei Luftwege im Saugrohr, je nach Drehzahl.' },
      { id: 'map', name: 'Saugrohrdrucksensor', wenn: ist('luft', 'map'), d: mapBild, need: (c) => (c.id === 'voyager' ? ['motor.abdeckung'] : []), bolts: (c) => { const [x, y, w, h] = mapkiste(c); return [[x + w - 9, y + h / 2]]; }, nm: 5, min: 8, preis: 36, fit: 'code', tun: { id: 'reinigen', label: 'Öffnung mit Reiniger spülen', min: 8, lose: 1, danach: 'Die Öffnung ist frei, man sieht bis zur Messzelle.' } },
      { id: 'gluehgeraet', name: 'Glühzeitsteuergerät', nenn: (c) => (B(c).reihe ? 'Vorglührelais' : 'Glühzeitsteuergerät'), wenn: (c) => B(c).sprit === 'rail' || !!B(c).reihe, d: gluehBild, bolts: (c) => [[20, 35], [78, 5]].map(([x, y]) => [x, y + gluehort(c)]), nm: 8, min: 12, preis: 84, fit: 'code', hinweis: (c) => (B(c).reihe ? 'Unter dem Deckel sitzt auch die Sicherung der Glühanlage: ein Metallstreifen für 80 Ampere, mit zwei Schrauben befestigt.' : 'Es schaltet den Strom für alle Glühkerzen und merkt, wenn eine durchgebrannt ist.'),
        tun: { id: 'streifen', label: 'Streifensicherung 80 A tauschen', min: 8, kosten: 3, wenn: (c) => !!B(c).reihe, danach: 'Unter dem Deckel sitzt ein neuer Streifen für 80 Ampere, beide Schrauben sind fest.' } },
      ...jeder.map((n) => ({ id: 'duese' + n, name: `Einspritzventil Zyl. ${n}`, nenn: (c) => `${B(c).reihe ? 'Einspritzdüse' : diesel(c) ? 'Injektor' : 'Einspritzventil'} Zyl. ${n}`, wenn: (c) => n <= c.zyl && !alt(c) && !pumpeduese(c), d: (c, j) => dueseBild(c, j, n), need: (c) => deckt('duese', ...(B(c).sprit === 'direkt' ? ['motor.saugrohr'] : zwischenDuesen(c) ? ['motor.zspule'] : []))(c), bolts: (c) => { const { duese: [x, y], s } = platz(c, n), b = B(c); return [b.sprit === 'rail' ? [x, z(y + s * 15)] : b.reihe ? [x, z(y - s * 12)] : b.sprit === 'pumpe' ? [x, y] : [x, z(y + (b.gegen ? -s : s) * 17)]]; }, nm: (c) => (B(c).reihe ? 75 : 9), min: 25, preis: (c) => (B(c).reihe ? 48 : diesel(c) ? 160 : 68), fit: 'code',
        tun: { id: 'kupferring', label: (c) => (B(c).kammer ? 'Sitz reinigen, neues Flammplättchen' : 'Sitz reinigen, neuer Kupferring'), min: 25, kosten: 3, lose: 1, wenn: diesel, danach: (c) => (B(c).kammer ? 'Der Sitz ist blank, das neue Plättchen liegt richtig herum darin.' : 'Der Sitz im Kopf ist blank, der neue Kupferring liegt plan auf.') } })),
      { id: 'vpumpe', name: 'Unterdruckpumpe', wenn: ist('abstell', '1'), d: vpumpeBild, need: ['motor.unterdruck'], bolts: VBOLZEN, nm: 10, min: 25, preis: 128, fit: 'code', hinweis: 'Ein Diesel hat keine Drosselklappe, also auch keinen Unterdruck im Saugrohr. Diese Pumpe macht ihn, angetrieben vom Spritzversteller dahinter.' },
      { id: 'abstell', name: 'Abstelldose der Einspritzpumpe', wenn: ist('abstell', '1'), d: abstellBild, need: ['motor.unterdruck'], bolts: ABOLZEN, nm: 5, min: 15, preis: 46, fit: 'code', hinweis: 'In der Dose steckt eine Gummihaut. Liegt Unterdruck an, zieht sie die Regelstange der Pumpe auf null, und der Motor bekommt keinen Diesel mehr.' },
      { id: 'foerder', name: 'Kraftstoff-Förderpumpe', wenn: ist('reihe', '1'), d: foerderBild, bolts: FBOLZEN, nm: 10, min: 20, preis: 58, fit: 'code', hinweis: 'Sie saugt den Diesel aus dem Tank und drückt ihn durch den Filter zur Einspritzpumpe. Ihr Stößel läuft in der Einspritzpumpe auf einem Nocken, und dort schmiert das Motoröl.' },
      { id: 'leckoel', name: 'Leckölschläuche der Düsen (Satz)', wenn: ist('sprit', 'pumpe'), d: leckoelBild, need: deckt('duese'), min: 10, preis: 9, fit: 'mm', norm: 1, hinweis: 'Dünne Schläuche mit Gewebe, einfach aufgesteckt. In ihnen steht kaum Druck.' },
      ...jeder.map((n) => ({ id: 'kerze' + n, name: `Zündkerze Zyl. ${n}`, gl: `Glühkerze Zyl. ${n}`, wenn: hatZyl(n), d: (c, j) => kerzeBild(c, j, n), need: (c) => ({ einzel: ['motor.spule' + n], leiste: ['motor.zspule'], keine: deckt('duese')(c) }[zuend(c)] || ['motor.zkabel']), bolts: (c) => [platz(c, n).kerze], nm: (c) => c.kerze || 18, min: 10, preis: 11, fit: 'code', lager: 1, tool: 'kerzen' })),
      ...jeder.map((n) => ({ id: 'spule' + n, name: `Zündspule Zyl. ${n}`, wenn: (c) => zuend(c) === 'einzel' && n <= c.zyl, d: (c, j) => spuleBild(c, j, n), need: deckt('spule'), bolts: (c) => { const { spule: [x, y], s, K } = platz(c, n); return [[x, z(y - s * (Math.min(48, K.h * .5) / 2 - 7))]]; }, nm: 8, min: 6, preis: 34, fit: 'code', lager: 1 })),
      { id: 'zspule', name: 'Zündspulenblock', nenn: (c) => ({ leiste: 'Zündmodul mit allen Spulen', verteiler: 'Zündspule' }[zuend(c)] || ((BLOCK[c.id] || {}).zwei ? 'Zündspulen (2 Doppelspulen)' : 'Zündspulenblock')), wenn: ist('zuend', 'kabel leiste verteiler'), d: spulenblock, need: (c) => (zuend(c) === 'leiste' ? deckt('spule')(c) : ['motor.zkabel']), bolts: (c) => { const m = plan(c); if (zuend(c) === 'verteiler') { const [x, y] = spulenort(c); return [[x - 6, y - 30], [x + 6, y - 30]]; } if (aufKerzen(c)) { const K = m.K[0]; return [[z(K.a(.07)), z(K.q(.4))], [z(K.a(.93)), z(K.q(.4))]]; } if (zuend(c) === 'leiste') { const { x } = m.K[0], y = modulhoehe(c) + 13; return [[x + (zwischenDuesen(c) ? 16 : 14), y], [x + (zwischenDuesen(c) ? 227 : 212), y]]; } const [x, y, w, h] = BLOCK[c.id].k; return [[x + 7, m.E.y(y + 7)], [x + w - 7, m.E.y(y + 7)]]; }, nm: 8, min: 12, preis: (c) => ({ leiste: 96, verteiler: 38 }[zuend(c)] || 74), fit: 'code', lager: 1 },
      { id: 'vlaeufer', name: 'Verteilerfinger', wenn: finger, d: laeuferBild, need: ['motor.vkappe'], min: 2, preis: 8, fit: 'code', lager: 1, hinweis: (c) => `Er dreht sich mit halber Motordrehzahl und reicht den Funken im Kreis an die ${c.zyl === 6 ? 'sechs' : 'vier'} Kontakte weiter.${B(c).vorn ? ' Hier sitzt er vorn auf der Nockenwelle.' : ''}` },
      { id: 'vkappe', name: 'Verteilerkappe', wenn: finger, d: kappenBild, need: ['motor.zkabel'], bolts: (c) => [-28, 28].map((q) => [verteilerort(c)[0] + q, verteilerort(c)[1]]), min: 5, preis: 14, fit: 'code', lager: 1 },
      { id: 'zkabel', name: 'Zündkabel (Satz)', wenn: kabel, d: kabelsatz, need: (c) => deckt('spule')(c), min: 12, preis: (c) => (plan(c).v ? 58 : 36), fit: 'code', lager: 1, hinweis: 'Jedes Kabel gehört an genau einen Zylinder. Wer zwei vertauscht, bekommt Funken im falschen Takt.' },
      { id: 'nwring', name: 'Dichtring unter dem Winkelsensor', wenn: (c) => c.id === 'mx5', d: nwringBild, need: ['motor.nwsensor'], min: 3, preis: 4, fit: 'code', klein: 1 },
      { id: 'nwsensor', name: 'Nockenwellensensor', nenn: (c) => (c.id === 'mx5' ? 'Kurbelwinkelsensor an der Nockenwelle' : 'Nockenwellensensor'), wenn: (c) => !/^(golf2|e30|puchg|twingo|panda|clio|p206|t4|w124|civic|v240)$/.test(c.id), d: nwBild, need: [], bolts: nwbolzen, nm: 8, min: 10, preis: 27, fit: 'code' },
      { id: 'vflansch', name: 'Vergaserflansch', wenn: alt, d: (c, j) => flanschBild(j), need: ['motor.vergaser'], bolts: [[110, 44], [170, 44], [110, 82], [170, 82]], nm: 10, min: 10, preis: 24, fit: 'code', lager: 1, hinweis: 'Gummi auf einer Metallplatte. Er hält die Schwingungen vom Vergaser fern und wird mit den Jahren rissig.' },
      { id: 'vergaser', name: 'Vergaser', wenn: alt, d: vergaserBild, need: ['motor.luftfilter'], bolts: [[110, 40], [168, 40], [110, 80], [168, 80]], nm: 10, min: 30, preis: 210, fit: 'code', tun: { id: 'zerlegen', label: 'Zerlegen, reinigen, einstellen', min: 60, stoff: 'reiniger', lose: 1, danach: 'Alle Düsen sind frei, die Starterklappe geht leicht, und der Leerlauf stimmt.' } },
      { id: 'drossel', name: 'Drosselklappe', wenn: (c) => !alt(c) && !B(c).frei, d: drossel, need: ['motor.schlauch'], bolts: (c) => Zeichne.circle(...drosselort(c), 26, 4, .125), nm: 9, min: 20, preis: 145, fit: 'code', tun: { id: 'reinigen', label: 'Klappe reinigen und anlernen', min: 20 } },
      { id: 'schlauch', name: 'Ansaugschlauch', wenn: (c) => !alt(c), d: schlauch, need: [], bolts: (c) => (B(c).seite ? plan(c).E.p([[298, 333], [308, 70]]) : plan(c).A.p([[286, 192], [300, B(c).luft === 'lmm' ? 112 : 74]])), min: 8, preis: 38, fit: 'code' },
      { id: 'unterdruck', name: 'Unterdruckschlauch', nenn: (c) => (alt(c) ? 'Unterdruckschlauch zum Verteiler' : 'Unterdruckschlauch'), d: unterdruckBild, need: [], min: 8, preis: 14, fit: 'code', lager: 1, norm: 1 },
      { id: 'lmm', name: 'Luftmassenmesser', nenn: (c) => (/^(mx5|e30)$/.test(c.id) ? 'Luftmengenmesser' : 'Luftmassenmesser'), wenn: ist('luft', 'lmm'), d: (c) => { const { A } = plan(c); return A.k(276, 72, 48, 34, 6, '#30373a') + A.k(290, 60, 20, 14, 3, '#4a5458'); }, need: [], bolts: (c) => plan(c).A.p([[282, 100], [318, 100]]), min: 10, preis: 89, fit: 'code', tun: { id: 'reinigen', label: 'Hitzdraht mit LMM-Reiniger spülen', min: 15, wenn: (c) => c.id !== 'mx5' } },
      { id: 'luftfilter', name: 'Luftfilter', d: (c) => { if (alt(c)) return disc(139, 62, 54, NACHT) + ring(139, 62, 44, 2.5, '#4a5458') + disc(139, 62, 9, STAHL) + [0, 1, 2].map((i) => `<g transform="translate(139 62) rotate(${i * 120 + 30})">${box(-6, -56, 12, 9, 2, STAHL)}</g>`).join('') + P('M186 34L244 16V40L192 60Z', NACHT); const { A } = plan(c); return A.k(256, 8, 94, 56, 8, '#2a3033') + A.k(264, 16, 78, 18, 3, '#e9e2c8') + vf(264, A.y(A.an ? 34 : 16), 78, 18, 14); }, bolts: (c) => (alt(c) ? [[139, 62]] : plan(c).A.p([[262, 56], [344, 56]])), need: (c) => (B(c).filterdeckel ? ['motor.abdeckung'] : []), min: 8, preis: 16, fit: 'mm', lager: 1, hinweis: (c) => (B(c).filterdeckel ? 'Er steckt in der Motorabdeckung. Sie liegt hier umgedreht neben dem Motor.' : '') },
      { id: 'abdeckung', name: 'Motorabdeckung', nenn: (c) => (B(c).filterdeckel ? 'Motorabdeckung mit Luftfilter' : 'Motorabdeckung'), wenn: mitDeckel, d: abdeckung, min: 4, preis: 0 },
    ],
  };

  // ---------- Zylinderkopf ----------
  /** Oben der Kopf von oben, unten derselbe im Schnitt. Beides gehört zum selben Teil. */
  const felder = {}, schnitte = {}, kopffeld = (c) => (felder[c.id] = felder[c.id] || feld(B(c).vanos ? 58 : 20, 30, pumpeduese(c) || B(c).vanos || B(c).vpu || B(c).vt === 'vtec2' ? 282 : 320, 134, Zylinder.reihen(c)[0].length, 0, PD(B(c)))), // rechts braucht die Tandempumpe oder die Unterdruckpumpe Platz, links die VANOS
     SN = (c) => (schnitte[c.id] = schnitte[c.id] || schnitt(c));
  const zeile = (c, j) => { const r = Zylinder.kopfreihe(c, j); return T(180, 20, plan(c).v ? `Bank ${Zylinder.bank(c, r)}, ${Zylinder.lage(c, r)}: Zylinder ${r.slice(0, -1).join(', ')} und ${r[r.length - 1]}` : `Zylinder ${r.slice(0, -1).join(', ')} und ${r[r.length - 1]}`, 16); };
  /** Kopfschrauben, gelöst wird von außen nach innen, angezogen von innen nach außen */
  const kopfschrauben = (c) => { const K = kopffeld(c), t = { stange: [.14, .62], tasse1: [.24, .76], tasse1pd: [.12, .6], kipp1: [.2, .84], rolle1: [.17, .92], schlepp1: [.2, .84], kipp4: [.13, .9] }[B(c).vt] || [.42, .58]; const mitte = K.x + K.w / 2; return [...steg(K)].sort((p, q) => Math.abs(p - mitte) - Math.abs(q - mitte)).flatMap((x) => t.map((v) => [x, z(K.q(v))])); };
  /** Ventilfedern, in jeder steckt grün die Dichtung auf ihrem Schaft */
  const federn = (c) => { const K = kopffeld(c); return jedes(K, VENTIL[B(c).vt], (x, y) => feder(x, y, K.u) + ring(x, y, z(7 * K.u), z(2.4 * K.u), '#5f7a5c')); };
  /** Was die Nockenwelle mit der Kurbelwelle verbindet und vorher herunter muss. Zahnräder dürfen bleiben. */
  const spannt = (c) => ({ Riemen: ['zahn.zriemen'], Kette: ['kette.kette'] }[c.steuer] || []);
  /** Was von der Zündung über dem Ventildeckel liegt. Bei zwei Köpfen reicht die Seite, um die es geht. */
  const zuendung = (c, j) => (zuend(c) === 'einzel' ? ['motor.spule' + Zylinder.kopfreihe(c, j)[0]] : kabel(c) ? ['motor.zkabel'] : aufKerzen(c) ? ['motor.zspule'] : []);
  const NOCKEN = { rahmen: 'Nockenwellenrahmen mit beiden Wellen', zwei: 'Nockenwellen (Satz)', eine: 'Nockenwelle', block: 'Nockenwelle im Block' }, HEBEL = { tasse1: 'Tassenstößel (Satz)', tasse1pd: 'Tassenstößel (Satz)', tasse2: 'Tassenstößel (Satz)', rolle1: 'Schlepphebel mit Hydrostößeln', schlepp1: 'Schlepphebel mit Hydrostützen', rolle2: 'Schlepphebel mit Ausgleichselementen', vtec2: 'Schlepphebel für VTEC (Satz)', drei: 'Schlepphebel mit Ausgleichselementen', stange: 'Hydrostößel (Satz)', hemi: 'Hydrostößel (Satz)' };
  /** Waren Kipphebel oder ein Element herunten, stimmt der Abstand über dem Pumpenkolben nicht mehr */
  const pdlose = (j) => { if (!pumpeduese(CARS[j.car])) return; j.pdAuf = true; j.done = j.done.filter((x) => x !== 'c:kopf.pdstell'); };
  /** Element des Zylinders, um den es geht: Das zeigt der Schnitt */
  const pdschnitt = (c, j) => (pumpeduese(c) && !raus(j, `kopf.pd${Math.min(c.zyl, (j && j.n) || 1)}`) ? SN(c).spritze : '');
  /** Mitte vom Element über Zylinder n */
  const pdort = (c, n) => { const K = kopffeld(c); return [z(K.X(n - 1)), z(K.q(.5))]; };
  const stegschrauben = (c, t, anders = 0) => { const K = kopffeld(c); return steg(K).map((x) => [x, z(K.q(t) + anders * K.u)]); };
  /** VANOS vorn am Kopf: zwei Kolben unter runden Deckeln, daneben ihre Magnetventile, dazu die Ölleitung */
  const vanosy = (K) => [.23, .77].map((t) => z(K.q(t)));
  const vanosbild = (K) => { const y = vanosy(K); return hose(`M40 ${K.y + 4}Q42 ${K.y - 12} 60 ${K.y - 14}`, 6, '#8b969b') + box(20, K.y + 2, 37, K.h - 4, 7, ALU) + L(`M50 ${K.y + 10}V${K.y + K.h - 10}`, '#6b767a', 2, .7) + y.map((q) => box(4, q - 19, 24, 38, 7, ALU) + box(1, q - 9, 9, 18, 3, '#8b969b') + L(`M9 ${q - 14}V${q + 14}`, '#fff', 1.600, .5)).join('') + [-1, 1].map((s) => disc(40, z(K.y + K.h / 2 + s * 15), 9, '#1f2528') + disc(40, z(K.y + K.h / 2 + s * 15), 4, '#3f7f86')).join(''); };
  const vanosbolzen = (K) => [[34, K.y + 10], [50, K.y + 40], [34, z(K.y + K.h / 2)], [50, K.y + K.h - 40], [34, K.y + K.h - 10]];
  S.kopf = {
    name: 'Zylinderkopf', wenn: (c) => !E(c),
    // Mit Stößelstangen liegt die Nockenwelle unten im Block, und die Stößel sitzen darüber: Beides kommt erst nach dem Kopf heraus
    ordnung: (l, c) => (unten(c) ? ['dichtung', 'nocken', 'stoessel', 'kopf', 'schaft', 'stangen', 'kipp', 'deckel'].map((k) => l.find((p) => p.id === k)) : l),
    bg: (c, j) => grund('#4d5654') + zeile(c, j) + deck(c, kopffeld(c), Zylinder.kopfreihe(c, j), raus(j, 'block.kolben')) + box(20, 178, 320, 230, 8, '#c3cac5') + SN(c).block + (raus(j, 'block.kolben') ? '' : SN(c).treib) + T(32, 200, 'Schnitt', 14, '#59646a', 'start'),
    teile: [
      { id: 'dichtung', name: 'Zylinderkopfdichtung & Schrauben', d: (c) => dichtung(c, kopffeld(c)) + SN(c).dichtung, need: ['kopf.kopf'], min: 40, preis: 78, fit: 'code', art: 'Dicke', sorte: (c) => (Kurbel.dicken(c) ? Kurbel.LOECHER : null), wahl: (c, j) => Kurbel.loecher(j), zeigt: (c, j) => Kurbel.kolbenmass(c, j) },
      { id: 'kopf', name: 'Zylinderkopf', d: (c, j) => platte(c, kopffeld(c), !!j && j.raus.includes('kopf.schaft')) + kopfschrauben(c).map(([x, y]) => schraube(x, y, 5)).join('') + SN(c).kopf + pdschnitt(c, j) + T(30, 290, 'Auslass', 14, '#7d5a40', 'start') + (unten(c) || B(c).gegen ? '' : T(330, 290, 'Einlass', 14, '#3d6580', 'end')), need: (c) => [...(unten(c) ? ['kopf.stangen'] : [B(c).einteil ? 'kopf.stoessel' : 'kopf.nocken', ...spannt(c)]), 'motor.saugrohr', 'abgas.schild', 'kuehl.schlauch'], bolts: kopfschrauben, nm: (c) => (c.id === 'forester' ? 42 : 40), winkel: (c) => (c.id === 'forester' ? [90, 45] : [90, 90]), innen: 1, min: 90, preis: 480, fit: 'code', nass: 'kuehl', toolrein: 'winkel', tun: { id: 'planen', label: 'Beim Motorenbauer planen lassen (90 €)', min: 60, kosten: 90, fremd: 1 } },
      { id: 'schaft', name: 'Ventilschaftdichtungen (Satz)', d: (c, j) => (raus(j, 'kopf.kopf') && !raus(j, 'kopf.schaft') ? `<g transform="translate(72 186) scale(.6)">${platte(c, kopffeld(c), 1)}${federn(c)}</g>` + T(180, 196, 'Kopf auf der Werkbank', 13, '#59646a') : federn(c)), need: (c) => [unten(c) || kipper(c) ? 'kopf.kipp' : 'kopf.stoessel'], min: 90, preis: 28, fit: 'code', tool: 'vfeder', lager: 1, hinweis: 'Kleine Gummikappen unter den Ventilfedern. Sie lassen gerade so viel Öl durch, wie der Schaft zum Gleiten braucht.' },
      { id: 'stangen', name: 'Stößelstangen (Satz)', wenn: unten, d: (c) => stangen(c, kopffeld(c)) + SN(c).stangen, need: ['kopf.kipp'], min: 10, preis: 74, fit: 'code', hinweis: 'Jede kommt an ihren alten Platz zurück, sie hat sich dort eingelaufen.' },
      { id: 'stoessel', name: 'Tassenstößel (Satz)', tun: { id: 'plaettchen', label: 'Einstellplättchen tauschen', min: 60, tool: 'lineal', kosten: 18, immer: 1, offen: ['kopf.deckel'], muss: 'ventilspiel', wenn: (c) => /^(fiat500|panda|jimny|v240)$/.test(c.id), danach: (c) => (c.id === 'jimny' ? 'Alle sechzehn Ventile haben wieder ihr Maß: Einlass 0,20, Auslass 0,30 mm.' : c.id === 'v240' ? 'Alle acht Ventile haben wieder ihr Maß: Einlass und Auslass 0,35 mm.' : 'Alle acht Ventile haben wieder ihr Maß: Einlass 0,35, Auslass 0,45 mm.') }, nenn: (c) => HEBEL[B(c).vt] || 'Stößel (Satz)', wenn: (c) => !kipper(c), d: (c) => (unten(c) ? '' : stoessel(c, kopffeld(c))) + SN(c).stoessel, need: (c) => [unten(c) ? 'kopf.kopf' : B(c).einteil ? 'kopf.deckel' : 'kopf.nocken'], min: 40, preis: 160, fit: 'code' },
      { id: 'nocken', name: 'Nockenwelle', nenn: (c) => NOCKEN[unten(c) ? 'block' : B(c).rahmen ? 'rahmen' : /2$/.test(B(c).vt) ? 'zwei' : 'eine'], wenn: (c) => !B(c).einteil, d: (c, j) => (unten(c) ? '' : wellen(c, kopffeld(c), Zylinder.kopfreihe(c, j))) + SN(c).nocken, need: (c) => (unten(c) ? ['kopf.stoessel', ...spannt(c), 'kuehl.kuehler'] : [kipper(c) || pumpeduese(c) ? 'kopf.kipp' : 'kopf.deckel', ...spannt(c)]), bolts: (c) => (unten(c) ? [] : stegschrauben(c, WELLE[B(c).vt][0], 13)), nm: 10, min: (c) => (unten(c) ? 60 : 45), preis: 210, fit: 'code' },
      ...Zylinder.bis(5).map((n) => ({ id: 'pd' + n, name: `Pumpe-Düse-Element Zyl. ${n}`, wenn: (c) => pumpeduese(c) && n <= c.zyl, d: (c, j) => (raus(j, 'kopf.kopf') ? '' : element(kopffeld(c), n - 1, n) + marke(j, 'kopf.pd' + n, z(kopffeld(c).X(n - 1)), z(kopffeld(c).q(.5)), kopffeld(c).p - 4)), need: ['kopf.kipp', 'kopf.pdkabel'], bolts: (c) => [spannblock(kopffeld(c), n - 1)], nm: 12, winkel: [90, 90, 90], innen: 1, toolrein: 'winkel', min: 20, preis: 310, fit: 'code', eingebaut: pdlose, hinweis: 'Pumpe und Düse in einem Stück. Eine Nocke drückt über den Kipphebel den Kolben hinunter, bis zu 2.000 bar entstehen erst hier drin.',
        tun: { id: 'pdringe', label: 'Neue O-Ringe aufziehen', min: 15, kosten: 16, lose: 1, danach: 'Drei neue Ringe, leicht geölt, der Sitz im Kopf ist sauber.' } })),
      { id: 'pdkabel', name: 'Kabelbaum der Pumpe-Düse-Elemente', wenn: pumpeduese, d: (c, j) => (raus(j, 'kopf.kopf') ? '' : pdkabel(kopffeld(c))), need: ['kopf.deckel'], min: 12, preis: 86, fit: 'code', hinweis: 'Er liegt unter dem Ventildeckel im heißen Öl. Nach Jahren wird die Isolierung hart und bricht.' },
      { id: 'kipp', name: 'Kipphebel mit Welle', nenn: (c) => (c.id === 'wrangler' ? 'Kipphebel (Satz)' : hemi(c) || B(c).vt === 'kipp4' ? 'Kipphebelwellen mit Hebeln' : pumpeduese(c) ? 'Kipphebelwelle für Pumpe-Düse' : 'Kipphebelwelle mit Hebeln'), wenn: (c) => unten(c) || kipper(c) || pumpeduese(c), d: (c, j) => (pumpeduese(c) && raus(j, 'kopf.kopf') ? '' : kipphebel(c, kopffeld(c)) + SN(c).kipp), need: ['kopf.deckel'], eingebaut: pdlose, winkel: (c) => (pumpeduese(c) ? [90] : undefined), bolts: (c) => { const K = kopffeld(c); return c.id === 'wrangler' ? Array.from({ length: K.n }, (_, i) => [z(K.X(i) - .2 * K.p), z(K.q(.51))]) : stegschrauben(c, { kipp1: .42, kipp4: .4, hemi: .36, tasse1pd: .6, rolle2: .37 }[B(c).vt] || .51, { kipp4: 0, hemi: 0, tasse1pd: 10, rolle2: 10 }[B(c).vt] ?? -10); }, nm: (c) => (pumpeduese(c) ? 20 : 25), min: 25, preis: 130, fit: 'code', tun: { id: 'ventilspiel', label: 'Ventilspiel einstellen', min: 40, tool: 'lineal', muss: 'ventilspiel', wenn: stellbar, danach: (c) => `Alle ${{ 8: 'acht', 12: 'zwölf', 16: 'sechzehn' }[VENTIL[B(c).vt].length * c.zyl]} Ventile haben wieder ihr Maß: ${Messwerte.sollspiel(c)}` } },
      { id: 'pdstell', name: 'Einstellschrauben an den Kipphebeln', bleibt: 1, wenn: (c, j) => pumpeduese(c) && !raus(j, 'kopf.kipp') && !raus(j, 'kopf.kopf'), d: (c) => pdschrauben(kopffeld(c)), need: ['kopf.deckel'], hinweis: 'Sie bestimmen, wie tief die Nocke den Pumpenkolben drückt. Ganz unten muss noch ein Spalt bleiben, sonst schlägt der Kolben auf.',
        tun: { id: 'pdstell', label: 'Elemente einstellen', min: 25, danach: 'Alle Schrauben bis zum Anschlag hinein, eine halbe Umdrehung zurück und gekontert.' } },
      { id: 'tandem', name: 'Tandempumpe', wenn: pumpeduese, d: (c, j) => (raus(j, 'kopf.kopf') ? '' : tandembild(kopffeld(c))), bolts: (c) => tandembolzen(kopffeld(c)), nm: 20, min: 25, preis: 168, fit: 'code', hinweis: 'Zwei Pumpen auf einer Welle: eine saugt Luft für den Bremskraftverstärker, die andere fördert den Diesel zu den Elementen.',
        tun: { id: 'dichten', label: 'Neue Dichtung einlegen', min: 10, kosten: 12, lose: 1, danach: 'Beide Flächen sind sauber, die neue Dichtung liegt in der Nut.' } },
      { id: 'vanos', name: 'VANOS-Einheit', wenn: ist('vanos', '1'), d: (c) => vanosbild(kopffeld(c)), need: ['kopf.deckel'], bolts: (c) => vanosbolzen(kopffeld(c)), nm: 8, min: 45, preis: 620, fit: 'code', hinweis: 'Zwei Kolben, vom Öldruck hin- und hergeschoben. Über schräge Zähne verdrehen sie die beiden Nockenwellen gegen die Kette.',
        tun: { id: 'vanosringe', label: 'Neue Dicht- und Lagerringe', min: 60, kosten: 58, lose: 1, danach: 'Neue Ringe an beiden Kolben. Sie gleiten satt und haben kein Spiel mehr.' } },
      { id: 'deckel', name: 'Ventildeckel mit Entlüftung', nenn: (c) => (B(c).einteil ? 'Ventildeckel mit beiden Nockenwellen' : 'Ventildeckel mit Entlüftung'), d: (c, j) => haube(c, kopffeld(c), Zylinder.kopfreihe(c, j)) + (B(c).einteil ? SN(c).nocken : '') + SN(c).deckel, need: (c, j) => [...deckt('spule')(c), ...zuendung(c, j), ...(B(c).einteil ? spannt(c) : [])], bolts: (c) => deckelschrauben(c, kopffeld(c)), nm: 10, min: 25, preis: (c) => (B(c).einteil ? 420 : 86), fit: 'code' },
    ],
  };

  // ---------- Von unten: Ölwanne, Kurbelwelle, Ölpumpe ----------
  const WANNE = 'M92 142Q92 126 108 126H284Q300 126 300 142V288Q300 316 272 316H120Q92 316 92 288Z';
  function oelwanne(c) {
    const w = B(c).wanne, rand = [[106, 140], [151, 138], [241, 138], [286, 140], [104, 210], [288, 210], [106, 280], [286, 280]].map(([x, y]) => schraube(x, y, 3)).join('');
    if (w === 'alu') return P(WANNE, ALU) + wieder(8, (i) => L(`M${116 + i * 23} 152V${i > 1 && i < 6 ? 236 : 292}`, '#6b767a', 4)) + box(158, 240, 76, 60, 10, ALU) + rand;
    const topf = (f, x0, x1, y0) => P(`M${x0} ${y0 + 14}q0 -14 14 -14H${x1 - 14}q14 0 14 14V286q0 18 -18 18H${x0 + 18}q-18 0 -18 -18Z`, f) + L(`M${x0 + 12} ${y0 + 9}H${x1 - 12}`, '#fff', 2.4, .25);
    if (w === 'zwei') return P(WANNE, ALU) + wieder(4, (i) => L(`M${112 + (i % 2) * 168} ${i < 2 ? 156 : 236}v36`, '#6b767a', 5)) + topf('#2f373b', 128, 264, 172) + L('M146 196H246M146 212H246', '#15181a', 3, .7) + rand;
    return P(WANNE, '#2f373b') + L('M112 146H280', '#fff', 2.4, .2) + topf('#394347', 112, 280, 196) + wieder(3, (i) => L(`M${124 + i * 56} 160H${156 + i * 56}M${124 + i * 56} 176H${156 + i * 56}`, '#15181a', 4, .7)) + rand;
  }
  /** Block von unten, wenn die Wanne ab ist: Zapfen und Wangen der Kurbelwelle, dazwischen die Hauptlager */
  function kurbelraum(c, j) {
    const weg = (k) => !!j && j.raus.includes(k), b = B(c), Z = Zylinder.zapfen(c), m = Z.length, p = 188 / m, haupt = Array.from({ length: m + 1 }, (_, i) => z(102 + p * i));
    const kapsel = (x, i) => { const w = i && i < m ? Math.min(13, p * .28) : 9, xx = i ? (i === m ? x - w : x - w / 2) : x; return box(z(xx), 174, z(w), 64, 2, b.guss ? '#59646a' : '#7c878b') + (b.quer ? [180, 192, 220, 232] : [182, 230]).map((y) => disc(z(xx + w / 2), y, Math.min(3.4, w / 3), '#c6ced1', 1)).join(''); };
    const wangen = Z.map(([x, y, w]) => { const u = Math.min(8, (p - w) / 2 + 2), h = y < 206 ? 176 : 184; return P(`M${z(x - w / 2 - u + 2)} ${h}h${z(u)}v52h${z(-u)}zM${z(x + w / 2 - 2)} ${h}h${z(u)}v52h${z(-u)}z`, GUSS, 1.2) + box(z(x - w / 2 + 2), y - 9, z(w - 4), 18, 3, '#dfe5e7'); }).join('');
    const rahmen = b.leiter ? [160, 238].map((y) => box(100, y, 192, 14, 3, ALU)).join('') : '';
    return P('M30 40H330V300L290 330H70L30 300Z', b.guss ? GUSS : ALU) + (b.guss ? '' : [[44, 60, 40], [44, 150, 40], [306, 150, 14]].map(([x, y, w]) => wieder(4, (i) => L(`M${x} ${y + i * 16}h${w}`, '#7c878b', 3))).join(''))
      + P(WANNE, '#c3cbce', 1.4) + P('M102 138H290V288L272 306H120L102 288Z', '#1c2123') + (weg('block.welle') ? haupt.map((x, i) => box(i === m ? x - 9 : i ? x - 4.5 : x, 180, 9, 52, 2, '#cdb98a')).join('') : box(102, 199, 188, 14, 3, STAHL) + wangen) + (weg('block.hdeckel') ? '' : rahmen + haupt.map(kapsel).join('')) + (b.pumpe === 'kw' ? oelpumpe(b) : b.pumpe === 'sechskant' && !weg('block.welle') ? box(103, 175, 14, 49, 2, '#8b969b', wieder(11, (i) => L(`M104 ${179 + i * 4}h12`, '#59646a', 1.200))) : '');
  }
  /** Ölpumpe mit Ansaugsieb, bei manchen Motoren daneben die Ausgleichswellen. Der Antrieb der Pumpe sitzt dort, wo auch die Steuerkette oder der Zahnriemen läuft. */
  function oelpumpe(b) {
    const hinten = /^(e90|wrangler|p911)$/.test(Object.keys(BAU).find((k) => BAU[k] === b)), X = (v) => (hinten ? v : 392 - v), kasten = (x, y, w, h, r, f) => box(hinten ? x : 392 - x - w, y, w, h, r, f);
    const sieb = (weg) => L(weg, O, 13) + L(weg, '#8d979b', 10) + disc(196, 282, 19, '#aab4b8') + vf(182, 270, 28, 24, 8) + fins(182, 270, 28, 24, 6), glieder = (weg, f, w) => L(weg, O, w + 3) + `<path d="${weg}" fill="none" stroke="${f}" stroke-width="${w}" stroke-dasharray="4 2"/>`;
    const gewicht = b.ausgleich ? kasten(108, 250, 66, 50, 6, ALU) + [262, 286].map((y) => kasten(114, y - 8, 42, 16, 4, STAHL) + disc(X(162), y, 11, '#8b969b') + rays(X(162), y, 10, () => '<path d="M0 -11v3" stroke="#23282b" stroke-width="2"/>')).join('') : '';
    if (b.pumpe === 'kw') return gewicht + sieb('M196 284V258H106');
    if (b.pumpe === 'sechskant') return L('M240 266H178', O, 13) + L('M240 266H178', '#8d979b', 10) + disc(164, 266, 19, '#aab4b8') + vf(150, 254, 28, 24, 8) + fins(150, 254, 28, 24, 6) + box(238, 252, 44, 48, 7, '#aab4b8') + disc(260, 284, 11, '#59646a') + disc(260, 284, 4.500, '#8b969b', 1) + L('M250 262h16', '#fff', 1.800, .4);
    const riemen = b.pumpe === 'riemen';
    return gewicht + sieb(`M196 284V262H${X(236)}`) + kasten(230, 246, 48, 48, 8, ALU) + disc(X(252), 270, 13, '#59646a') + disc(X(252), 270, 5, STAHL) + (b.pumpe === 'welle' ? disc(X(252), 270, 9, STAHL) : glieder(`M${X(270)} 212V262`, riemen ? '#30383c' : '#c6ced1', 7) + disc(X(270), 270, 9, riemen ? '#59646a' : STAHL));
  }
  /** Ölpumpe rund um das vordere Ende der Kurbelwelle, davor sitzt der Simmerring */
  const stirnpumpe = (c) => (B(c).pumpe === 'kw' ? P('M36 146q0 -14 14 -14h26q14 0 14 14v52q0 14 -14 14H50q-14 0 -14 -14z', ALU) + [[44, 140], [82, 140], [44, 204], [82, 204]].map(([x, y]) => schraube(x, y, 3.5)).join('') : '');

  // ---------- Von vorn: die Stirnseite, vor der Riemen und Ketten laufen ----------
  /** Ventildeckel von vorn: [Form, Farbe]. hoecker = über jeder Nockenwelle eine Wölbung, dach = eine breite, flach = niedrig und eckig */
  const GESICHT = {
    golf2: ['dach', '#2f373b'], golf7: ['hoecker', '#aeb8bc'], corsa: ['hoecker', '#363f43'], fabia: ['hoecker', '#a9b4b8'], smart: ['dach', '#a3adb1'], fiat500: ['dach', '#59646a'], twingo: ['dach', '#a3adb1'], p206: ['dach', '#2f373b'], berlingo: ['hoecker', '#59646a'], astra: ['hoecker', '#6b767a'], alfa147: ['hoecker', '#59646a'], civic: ['hoecker', '#2b3135'], e30: ['dach', '#a9b4b8'], ka: ['dach', '#2f373b'], yaris: ['hoecker', '#a9b4b8'], wj: ['flach', '#30393d'], puchg: ['dach', '#b9c2c6'], panda: ['dach', '#2b3237'], zafira: ['hoecker', '#9aa5a9'], clio: ['dach', '#2b3237'], sprinter: ['hoecker', '#aab4b8'], v240: ['dach', '#a3adb1'], focus: ['flach', '#343d41'], a4: ['hoecker', '#374045'], e90: ['flach', '#3a4448'], w204: ['hoecker', '#3c464a'], octavia: ['flach', '#3a4448'], superb: ['flach', '#363f43'], passat: ['flach', '#2b3236'],
    v70: ['hoecker', '#b9c2c6'], mini: ['flach', '#363f43'], mx5: ['hoecker', '#cfd6d8'], xantia: ['hoecker', '#b4bec2'], prius: ['hoecker', '#a3adb1'], ptcruiser: ['hoecker', '#3d474b'], c300: ['flach', '#343d41'], voyager: ['dach', '#a3adb1'], mustang: ['flach', '#363f43'], wrangler: ['dach', '#2f373b'], t4: ['dach', '#3d474b'], t5: ['dach', '#3b454a'],
    golf4: ['dach', '#374045'], e46: ['hoecker', '#363f43'], jimny: ['hoecker', '#a3adb1'], niva: ['hoecker', '#a3adb1'], ram: ['flach', '#30383c'], w124: ['dach', '#b9c2c6'], s211: ['hoecker', '#b3bcc0'], duster: ['dach', '#343d41'],
  };
  const gesichter = {};
  /** Bild vom Motor von vorn und drei Flächen zum Antippen: block, saug (Saugrohr), aus (Krümmer oder Turbo). Die Kurbelwelle liegt dort, wo triebe.js sie hat. */
  function stirn(c) {
    if (gesichter[c.id]) return gesichter[c.id];
    if (B(c).pumpe === 'raeder') return (gesichter[c.id] = Raeder.gesicht());
    if (c.wankel) return { bild: Wankel.gesicht(), block: Wankel.umriss(180, 232, 1.04, 14), saug: '', aus: '' };
    const m = Triebe.MOTOR[c.id], t = m.zahn || m.kette, [kx, ky] = t.kw, b = B(c), stein = b.guss ? GUSS : '#929ca0', [form, farbe] = GESICHT[c.id] || ['flach', NACHT];
    const kreis = (x, y, r) => `M${z(x - r)} ${z(y)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`, eck = (x, y, w, h) => `M${z(x)} ${z(y)}h${z(w)}v${z(h)}h${z(-w)}Z`;
    const wanne = (x0, x1) => { const rand = P(`M${x0} ${ky + 26}H${x1}V${ky + 42}L${x1 - 18} ${ky + 64}H${x0 + 18}L${x0} ${ky + 42}Z`, b.wanne === 'blech' ? '#2f373b' : '#8b969b'); return rand + (b.wanne === 'zwei' ? P(`M${x0 + 26} ${ky + 42}H${x1 - 26}V${ky + 56}L${x1 - 38} ${ky + 68}H${x0 + 38}L${x0 + 26} ${ky + 56}Z`, '#2f373b') : b.wanne === 'alu' ? wieder(7, (i) => L(`M${z(x0 + 26 + (x1 - x0 - 52) * i / 6)} ${ky + 32}v24`, '#59646a', 3)) : L(`M${x0 + 8} ${ky + 38}H${x1 - 8}`, '#fff', 2, .22)); };
    /** Muster im Guss: Grauguss glatt mit Stopfen, Aluminium mit schrägen Rippen. leiter = der untere Teil ist ein eigenes Gussstück. */
    const guss = (x0, x1, y0) => (b.guss ? [[x0 + 17, y0 + 22], [x1 - 17, y0 + 22], [x1 - 17, ky - 26]].map(([x, y]) => disc(x, y, 7, '#59646a', 1.2) + ring(x, y, 4, 1.2, 'rgba(0,0,0,.35)')).join('') + [.4, .58, .76].map((q) => L(`M${x0 + 6} ${z(y0 + (ky - y0) * q)}h16M${x1 - 6} ${z(y0 + (ky - y0) * q)}h-16`, O, 1.4, .4)).join('')
      : wieder(6, (i) => { const y = z(y0 + 14 + (ky - y0 - 34) * i / 5); return L(`M${x0 + 4} ${y}l24 14M${x1 - 4} ${y}l-24 14`, '#6b767a', 3.4); })) + (b.leiter ? L(`M${x0 + 1} ${ky}H${x1 - 1}`, O, 2) + [x0 + 9, x0 + 34, x1 - 34, x1 - 9].map((x) => schraube(x, ky + 10, 4)).join('') : '');
    let bild = '', block = '', saug = '', aus = '';
    if (m.bau === 'boxer' && m.zahn) {
      // Vorn eingebauter Boxer: in der Mitte das geteilte Gehäuse, links und rechts Zylinder, Kopf und Ventildeckel, darüber das Saugrohr
      const s2 = (fn) => [-1, 1].map(fn).join('');
      bild = s2((s) => hose(`M${180 + s * 130} 282V306Q${180 + s * 130} 350 ${180 + s * 88} 354`, 20, HEISS) + hose(`M${180 + s * 130} 160V118Q${180 + s * 130} 66 ${180 + s * 84} 64H${180 + s * 56}`, 25, '#aab4b8')) + box(108, 44, 144, 42, 17, ALU) + L('M128 53H232', '#fff', 3, .5) + disc(180, 66, 18, ALU) + disc(180, 66, 12.5, LOCH, 1) + L('M171 74L189 58', '#c9a227', 3)
        + s2((s) => `<g transform="translate(180 218) scale(${s} 1)">${box(50, -58, 66, 122, 4, '#929ca0') + wieder(5, (i) => L(`M60 ${-46 + i * 24}h44`, '#6b767a', 3.4)) + box(104, -70, 46, 142, 8, ALU) + box(146, -62, 27, 126, 9, '#b4bec2') + [-52, 0, 54].map((y) => schraube(159, y, 4.6)).join('')}</g>`) + P(`M124 ${ky + 56}H236V${ky + 78}L222 ${ky + 98}H138L124 ${ky + 78}Z`, '#2f373b') + P(`M116 132L138 110H222L244 132V${ky + 42}L228 ${ky + 64}H132L116 ${ky + 42}Z`, '#929ca0')
        + L(`M180 112V${ky + 62}`, O, 1.6, .5) + [126, 158, 190].map((y) => schraube(168, y, 3.6) + schraube(192, y, 3.6)).join('') + disc(180, ky, 41, '#7f8a8f') + disc(180, ky, 29, LOCH, 1) + [40, 140, 220, 320].map((g) => disc(180 + 35 * Math.cos(g / 57.3), ky + 35 * Math.sin(g / 57.3), 2.6, LOCH, .8)).join('') + disc(180, ky, 14, STAHL) + disc(180, ky, 5, '#3c4549', 1);
      block = `${eck(6, 146, 348, 148)}M116 132L138 110H222L244 132V${ky + 42}L236 ${ky + 78}L222 ${ky + 98}H138L124 ${ky + 78}L116 ${ky + 42}Z`; saug = eck(38, 42, 284, 108); aus = eck(38, 290, 62, 78) + eck(260, 290, 62, 78);
    } else if (m.bau === 'boxer') {
      const s2 = (fn) => [-1, 1].map(fn).join('');
      bild = s2((s) => hose(`M${180 + s * 131} 282V304Q${180 + s * 131} 334 ${180 + s * 96} 338`, 20, HEISS) + hose(`M${180 + s * 128} 140V106Q${180 + s * 128} 76 ${180 + s * 98} 76H${180 + s * 66}`, 28, '#30383c')) + hose('M96 76H264', 19, '#3a4246') + disc(180, 76, 17, ALU) + disc(180, 76, 12, LOCH, 1) + L('M172 84L188 68', '#c9a227', 3)
        + s2((s) => `<g transform="translate(180 208) scale(${s} 1)">${box(58, -56, 74, 116, 4, '#8b969a', vf(62, -54, 66, 112, 7)) + box(98, -74, 66, 150, 9, ALU) + box(150, -66, 24, 134, 7, '#a3adb1') + [-52, 0, 52].map((y) => schraube(162, y, 5)).join('')}</g>`) + P('M112 118L140 100H220L248 118V322L222 344H138L112 322Z', '#929ca0') + L('M180 102V342', O, 1.4, .35) + [124, 168, 276, 320].map((y) => schraube(180, y, 4)).join('');
      block = `${eck(6, 134, 348, 150)}M112 118L140 100H220L248 118V322L222 344H138L112 322Z`; saug = eck(36, 60, 288, 76); aus = eck(38, 284, 54, 60) + eck(268, 284, 54, 60);
    } else if (m.bau === 'v') {
      const ort = (s, x, y) => { const a = m.w / 57.3; return [z(kx + s * (x * Math.cos(a) - y * Math.sin(a))), z(ky + x * Math.sin(a) + y * Math.cos(a))]; }, haube = form === 'dach' ? 14 : 7;
      const luft = c.id === 'voyager' ? P(`M${kx - 44} ${ky - 186}L${kx - 68} ${ky - 232}H${kx + 68}L${kx + 44} ${ky - 186}Z`, '#8b969b') + wieder(3, (i) => L(`M${kx - 34 + i * 34} ${ky - 194}V${ky - 226}`, '#59646a', 5)) + box(kx - 86, ky - 270, 172, 42, 15, ALU) + L(`M${kx - 66} ${ky - 258}H${kx + 66}`, '#fff', 2.4, .3) + disc(kx - 52, ky - 249, 14, '#8b969b') + disc(kx - 52, ky - 249, 9, LOCH, 1)
        : P(`M${kx - 84} ${ky - 168}L${kx - 116} ${ky - 206}Q${kx - 112} ${ky - 262} ${kx - 72} ${ky - 262}H${kx + 72}Q${kx + 112} ${ky - 262} ${kx + 116} ${ky - 206}L${kx + 84} ${ky - 168}Z`, '#30383c') + wieder(4, (i) => L(`M${kx - 78 + i * 52} ${ky - 250}L${kx - 66 + i * 44} ${ky - 180}`, '#1b1f21', 4)) + disc(hemi(c) ? kx : kx - 46, ky - 218, 25, ALU) + disc(hemi(c) ? kx : kx - 46, ky - 218, 18, LOCH, 1) + L(`M${(hemi(c) ? kx : kx - 46) - 12} ${ky - 206}l24 -24`, '#c9a227', 4);
      bild = wanne(kx - 92, kx + 92) + [-1, 1].map((s) => { const [ax, ay] = ort(s, 50, -212); return hose(`M${ax} ${ay}Q${ax + s * 24} ${ay + 14} ${ax + s * 14} ${ay + 60}L${ax - s * 20} ${ay + 150}`, 22, HEISS); }).join('') + luft
        + [-1, 1].map((s) => `<g transform="translate(${kx} ${ky}) scale(${s} 1) rotate(${m.w})">${box(-50, -190, 100, 150, 4, stein) + (b.guss ? L('M-36 -168v96M36 -168v96', O, 1.4, .35) : wieder(4, (i) => L(`M${-40 + i * 26} -180v110`, '#6b767a', 3.4))) + box(-56, -236, 112, 50, 7, ALU) + [-42, 42].map((x) => schraube(x, -196, 4)).join('') + box(-50, -262, 100, 30, haube, farbe) + L('M-36 -255H36', '#fff', 2.2, .25) + (b.zuend === 'einzel' ? [-1, 1].slice(b.doppel ? 0 : 1).map((q) => box(b.doppel === 'rand' ? (q > 0 ? 17 : -13) : b.doppel ? q * 18 - 11 : -11, -273, b.doppel === 'rand' && q > 0 ? 14 : 22, 13, 3, '#262c2f')).join('') : box(-6, -270, 12, 10, 3, '#4a5458'))}</g>`).join('')
        + P(`M${kx - 74} ${ky - 128}H${kx + 74}L${kx + 96} ${ky - 40}V${ky + 12}L${kx + 84} ${ky + 26}H${kx - 84}L${kx - 96} ${ky + 12}V${ky - 40}Z`, stein) + guss(kx - 90, kx + 90, ky - 90);
      block = [-1, 1].map((s) => `M${[[-58, -262], [58, -262], [58, -40], [-58, -40]].map(([x, y]) => ort(s, s * x, y).join(' ')).join('L')}Z`).join('') + `M${kx - 74} ${ky - 128}H${kx + 74}L${kx + 96} ${ky - 40}V${ky + 69}H${kx - 96}V${ky - 40}Z`;
      saug = c.id === 'voyager' ? eck(kx - 86, ky - 270, 172, 84) : eck(kx - 116, ky - 262, 232, 96); aus = [-1, 1].map((s) => { const [x, y] = ort(s, 50, -212); return eck(s < 0 ? x - 40 : x - 34, y - 12, 74, 172); }).join('');
    } else {
      // Reihenmotor: links und rechts am Kopf hängen Krümmer und Saugrohr. um = der Auslass ist rechts.
      const eng = !!(m.zahn && m.zahn.zw2), x = eng ? 14 : 62, w = eng ? 196 : 236, r = x + w, nocken = [t.nw2, t.nw].filter(Boolean).map((q) => q[0]), sohc = /tasse1|kipp1|rolle1|schlepp1/.test(b.vt), tief = b.vt === 'stange', nx = nocken[0], s = b.um ? 1 : -1;
      const rand = [x + (tief ? 26 : 8), r - (tief ? 26 : 8)], kopf = tief ? `M${rand[0]} 151V106H${rand[1]}V151Z` : sohc ? `M${x + 8} 151V104L${nx - 70} 48H${nx + 70}L${r - 8} 104V151Z` : `M${x + 8} 151V60L${x + 20} 46H${r - 20}L${r - 8} 60V151Z`;
      const haube = tief ? `M${x + 34} 106V64Q${x + 34} 52 ${x + 46} 52H${r - 46}Q${r - 34} 52 ${r - 34} 64V106Z` : sohc ? `M${nx - 62} 48V34Q${nx - 62} 16 ${nx - 40} 16H${nx + 40}Q${nx + 62} 16 ${nx + 62} 34V48Z` : `M${x + 16} 46V18H${r - 16}V46Z`;
      const deckel = form === 'hoecker' && nocken.length > 1 ? box(x + 16, 32, w - 32, 15, 4, farbe) + nocken.map((q) => box(q - 42, 18, 84, 29, 13, farbe) + L(`M${q - 26} 25h52`, '#fff', 2.2, .25)).join('') : P(haube, farbe) + L(tief ? `M${x + 50} 60H${r - 50}` : sohc ? `M${nx - 36} 23H${nx + 36}` : `M${x + 28} 26H${r - 28}`, '#fff', 2.2, .25) + (form === 'flach' ? wieder(5, (i) => L(`M${z(x + 40 + (w - 80) * i / 4)} 31v10`, '#1b1f21', 5)) : '');
      const seite = (q) => { const X = q < 0 ? rand[0] : rand[1]; return (v) => z(X + q * v); }, breit = (f, v0, v1) => [Math.min(f(v0), f(v1)), z(Math.abs(v1 - v0))], kiste = (f, v0, v1, y, h, rr, col) => { const [a, l] = breit(f, v0, v1); return box(a, y, l, h, rr, col); };
      const A = seite(s), I = seite(b.gegen ? s : -s), y0 = tief ? 132 : b.gegen ? 126 : 112, yi = tief ? 116 : b.gegen ? 84 : 88;
      const rohr = kiste(A, 0, 8, y0 - 18, 36, 2, '#6f5f50') + hose(`M${A(6)} ${y0}C${A(26)} ${y0} ${A(40)} ${y0 + 14} ${A(38)} ${y0 + 46}V${y0 + 130}`, 21, HEISS);
      const turbo = kiste(A, 0, 10, y0 - 20, 40, 2, '#6f5f50') + hose(`M${A(8)} ${y0}Q${A(24)} ${y0} ${A(28)} ${y0 + 20}`, 24, HEISS) + hose(`M${A(34)} ${y0 + 46}V${y0 + 128}`, 21, HEISS) + disc(A(34), y0 + 36, 28, HEISS) + kiste(A, 34, 62, y0 + 8, 20, 4, ALU) + disc(A(34), y0 + 36, 24, ALU) + disc(A(34), y0 + 36, 13, LOCH) + rays(A(34), y0 + 36, 8, () => '<path d="M0 -4L4 -11" stroke="#c6ced1" stroke-width="2.4"/>') + disc(A(34), y0 + 36, 4, STAHL);
      const spritze = b.sprit === 'saug' ? L(`M${I(8)} ${yi - 6}L${I(20)} ${yi - 34}`, O, 13) + L(`M${I(8)} ${yi - 6}L${I(20)} ${yi - 34}`, '#4f7fa8', 9.6) + disc(I(22), yi - 40, 8, ALU) + disc(I(22), yi - 40, 3.6, LOCH, 1) : '';
      const vergaser = hose(`M${I(-2)} ${yi}C${I(16)} ${yi} ${I(28)} ${yi - 4} ${I(30)} ${yi - 20}`, 22, ALU) + kiste(I, 14, 46, 34, 34, 4, '#aab4b8') + kiste(I, -6, 66, 10, 26, 9, '#2b3134') + kiste(I, 22, 38, 4, 8, 3, STAHL);
      const alu = hose(`M${I(-2)} ${yi}C${I(20)} ${yi - 4} ${I(36)} ${yi + 2} ${I(38)} ${yi + 26}`, 22, '#aab4b8') + disc(I(38), yi + 34, 22, ALU) + ring(I(38), yi + 34, 15, 2, 'rgba(0,0,0,.3)') + [-90, 30, 150].map((g) => schraube(I(38) + 18 * Math.cos(g / 57.3), yi + 34 + 18 * Math.sin(g / 57.3), 3)).join('');
      const kunst = P(`M${I(0)} ${yi - 16}H${I(28)}Q${I(56)} ${yi - 16} ${I(56)} ${yi + 12}V${yi + 104}Q${I(56)} ${yi + 122} ${I(40)} ${yi + 122}H${I(24)}Q${I(10)} ${yi + 122} ${I(10)} ${yi + 104}V${yi + 34}Q${I(10)} ${yi + 16} ${I(0)} ${yi + 16}Z`, '#30383c') + (b.llk ? kiste(I, 15, 51, yi + 42, 64, 3, ALU) + wieder(7, (i) => { const [a, l] = breit(I, 17, 49); return L(`M${a} ${yi + 49 + i * 8.4}h${l}`, '#59646a', 2.6); }) : wieder(4, (i) => { const [a, l] = breit(I, 16, 50); return L(`M${a} ${yi + 42 + i * 18}h${l}`, '#1b1f21', 4); }));
      bild = (c.turbo ? turbo : rohr) + spritze + (b.sprit === 'vergaser' ? vergaser : b.saug === 'alu' ? alu : kunst) + wanne(x + 14, r - 14) + deckel + P(kopf, b.eisen ? GUSS : ALU) + (b.rahmen || c.id === 'prius' ? L(`M${x + 9} 76H${r - 9}`, O, 1.6, .7) + [x + 16, r - 16].map((q) => schraube(q, 68, 4)).join('') : '') + (sohc ? disc(nx < x + w / 2 ? r - 34 : x + 34, 128, 8, '#8b969b', 1.2) : '')
        + P(`M${x} 152H${r}V${ky - 4}L${r - 14} ${ky + 26}H${x + 14}L${x} ${ky - 4}Z`, stein) + L(`M${x + 2} 151H${r - 2}`, '#3c4549', 3) + guss(x, r, 152);
      block = `${haube}${kopf}M${x} 151H${r}V${ky - 4}L${r - 14} ${ky + 69}H${x + 14}L${x} ${ky - 4}Z`;
      const [a0, al] = breit(A, 0, 64), [i0, il] = breit(I, b.sprit === 'vergaser' ? -6 : 0, 64); aus = eck(a0, y0 - 20, al, c.turbo ? 150 : 152); saug = eck(i0, b.sprit === 'vergaser' ? 4 : yi - 48, il, b.sprit === 'vergaser' ? y0 - 26 : b.gegen ? y0 - yi + 26 : b.saug === 'alu' ? 106 : 172);
    }
    return (gesichter[c.id] = { bild, block, saug, aus });
  }

  // ---------- Was man antippen kann, obwohl es kein Teil ist ----------
  /** Flächen im Bild „Zündung & Luft“: Köpfe, Block, Tal zwischen den Bänken, Abgasseite, Steuerdeckel, Kraftstoffleiste, Kasten vom Luftfilter */
  function flaechen(c) {
    const m = plan(c), b = B(c), { E, A, v } = m, K = m.K[0], eck = (x, y, w, h) => `M${z(x)} ${z(y)}h${z(w)}v${z(h)}h${z(-w)}Z`, um = (P2, x, y, w, h) => eck(x, P2.an ? 400 - y - h : y, w, h), band = (f, d0, d1, x = f.x, w = f.w) => eck(x, Math.min(f.q(0) - f.s * d0, f.q(0) - f.s * d1), w, Math.abs(d1 - d0));
    const lang = c.turbo ? 80 : v ? 40 : b.gegen ? 48 : 70, stange = (y) => eck(30, y - 8, 216, 16);
    return {
      kopf: m.K.map((f) => eck(f.x, f.y, f.w, f.h)).join(''), block: v ? eck(28, 150, 222, 120) : um(E, 28, b.gegen ? 220 : 210, 222, b.gegen ? 96 : 104), tal: v ? eck(40, 166, 198, 88) : '', aus: m.K.map((f) => band(f, 0, lang, f.x, f.w + (c.turbo ? 32 : 0))).join(''),
      deckel: v ? eck(4, 74, 24, 272) : eck(hinten(c) ? 250 : 6, K.y + 5, 24, K.h - 10), leiste: /vergaser|pumpe|pd/.test(b.sprit) ? '' : v ? [m.K[0].q(1) + 32, m.K[1].q(1) - 32].map(stange).join('') : stange(leistenort(c)), kasten: um(A, 256, 9, 94, 55),
    };
  }
  const WELCHE = { kipp4: 'Darunter öffnet eine einzige Nockenwelle über Kipphebel auf zwei Wellen vier Ventile je Zylinder.', tasse1: 'Darunter drückt eine Nockenwelle über Tassen direkt auf zwei Ventile je Zylinder.', tasse1pd: 'Darunter drückt eine Nockenwelle über Tassen auf zwei Ventile je Zylinder und über Kipphebel auf die Pumpe-Düse-Elemente.', kipp1: 'Darunter öffnet eine Nockenwelle über Kipphebel zwei Ventile je Zylinder.', rolle1: 'Darunter öffnet eine Nockenwelle über kleine Hebel mit Rollen zwei Ventile je Zylinder.', schlepp1: 'Darunter öffnet eine Nockenwelle über kleine Hebel zwei Ventile je Zylinder. Die Hebel haben keine Rollen, der Nocken schleift direkt auf ihnen.', tasse2: 'Darunter drücken zwei Nockenwellen über Tassen direkt auf vier Ventile je Zylinder.', rolle2: 'Darunter öffnen zwei Nockenwellen über kleine Hebel mit Rollen vier Ventile je Zylinder.', drei: 'Darunter öffnet eine Nockenwelle drei Ventile je Zylinder: zwei für die Luft, eins für das Abgas.', stange: 'Darunter sitzen nur Kipphebel. Die Nockenwelle steckt unten im Block und stößt sie mit langen Stangen an.', hemi: 'Darunter sitzen zwei Wellen mit Kipphebeln. Die Nockenwelle steckt unten im Block und stößt sie mit langen Stangen an.' };
  /** Was diesen Motor ausmacht, in ein bis zwei Sätzen */
  const sagt = {
    kopf: (c) => (B(c).einteil ? 'Ventildeckel und beide Nockenwellen sind bei diesem Motor ein einziges Stück. Vier Ventile je Zylinder.' : WELCHE[B(c).vt]) + (B(c).tronic ? ' Statt einer Drosselklappe regelt der Ventilhub, wie viel Luft hineinkommt.' : ''),
    block: (c) => (c.id === 'forester' ? 'Zwei Gehäusehälften aus Aluminium, senkrecht geteilt. Dazwischen liegt die Kurbelwelle. Nur die Laufbahnen der Kolben sind aus Grauguss.' : c.id === 'p911' ? 'Zwei Gehäusehälften aus Aluminium. Auch die Laufbahnen der Kolben sind daraus, gehärtet mit Silizium. Riefen darin sind teuer.' : B(c).plasma ? 'Aus Aluminium. Auf die Laufbahnen der Kolben ist eine hauchdünne Schicht Stahl aufgespritzt. Das spart Gewicht, lässt sich aber weder honen noch aufbohren.' : B(c).nass ? 'Aus Aluminium. Die Zylinder sind einzelne Buchsen aus Grauguss, die man herausziehen kann. Das Kühlwasser umspült sie, und unten dichtet jede nur mit einem Ring.' : B(c).guss ? 'Aus Grauguss: schwer, steif und schwer kleinzukriegen.' : 'Aus Aluminium, nur die Laufbahnen der Kolben sind aus Eisen. Leicht, aber Überhitzen verzeiht er schlechter als ein Block aus Grauguss.'),
    deck: (c) => (B(c).offen ? 'Offenes Deck: Rund um die Zylinder steht das Kühlwasser bis an die Dichtung. Das kühlt gut, verlangt aber eine einwandfreie Dichtung.' : 'Geschlossenes Deck: Nur ein paar Löcher lassen das Kühlwasser nach oben in den Kopf. So steht der Block besonders steif.'),
    aus: (c) => (B(c).imkopf ? 'Der Krümmer ist bei diesem Motor in den Kopf gegossen, der Turbo sitzt direkt daran. Zerlegt wird er bei Turbo & Abgas.' : c.turbo ? 'Der Krümmer sammelt das Abgas und treibt damit den Turbo an. Zerlegt wird beides bei Turbo & Abgas.' : 'Der Krümmer sammelt das Abgas aller Zylinder. Zerlegt wird er bei Turbo & Abgas.'),
    tal: (c) => ({ wj: 'Zwischen den Reihen liegt nur blanker Guss mit einer Rinne. Was hier hineintropft, läuft hinten am Getriebe hinunter und sieht dann aus wie ein undichter Simmerring.', voyager: 'Zwischen den Reihen, unter einem Blech, sitzen die Hydrostößel auf der Nockenwelle.', hemi: 'Zwischen den Reihen sitzen vier Magnetventile. Bei wenig Last schalten sie mit Öldruck vier der acht Zylinder ab.', mustang: 'Zwischen den Reihen: ein Rohr fürs Kühlwasser und zwei Klopfsensoren. Sie hören, wenn das Gemisch zu früh zündet.', p911: 'Hier liegt der Motor flach: Links und rechts stehen sich je drei Zylinder gegenüber.', forester: 'Oben auf dem flachen Motor, genau auf der Fuge zwischen beiden Gehäusehälften. Der Klopfsensor hört, wenn das Gemisch zu früh zündet, und das Rohr verbindet das Kühlwasser beider Köpfe.' }[hemi(c) ? 'hemi' : c.id] || ''),
  };

  // ---------- Fürs Handbuch ----------
  const WORTE = {
    vt: { tasse1: 'eine Nockenwelle, Tassenstößel', tasse1pd: 'eine Nockenwelle, Tassenstößel, dazu Kipphebel für die Einspritzung', tasse2: 'zwei Nockenwellen, Tassenstößel', kipp1: 'eine Nockenwelle, Kipphebel', rolle1: 'eine Nockenwelle, Rollenschlepphebel', schlepp1: 'eine Nockenwelle, Schlepphebel ohne Rollen', kipp4: 'eine Nockenwelle, Kipphebel auf zwei Wellen, vier Ventile je Zylinder', rolle2: 'zwei Nockenwellen, Rollenschlepphebel', vtec2: 'zwei Nockenwellen mit je zwei Profilen, Schlepphebel, vier Ventile je Zylinder', drei: 'eine Nockenwelle, Rollenschlepphebel, drei Ventile je Zylinder', stange: 'Nockenwelle unten im Block, Stößelstangen, Kipphebel', hemi: 'Nockenwelle unten im Block, Stößelstangen, zwei Reihen Kipphebel' },
    zuend: { funken2: 'eine Spule für beide Kerzen zugleich', verteiler: 'eine Spule, Verteiler, Zündkabel', kabel: 'Spulenblock und Zündkabel', leiste: 'ein Modul mit allen Spulen', einzel: 'eine Spule je Zylinder', keine: 'Selbstzünder, Glühkerzen für die Kälte' },
    sprit: { vergaser: 'Vergaser', saug: 'Einspritzung ins Saugrohr', direkt: 'direkt in den Zylinder', rail: 'Common Rail', pumpe: 'Verteilerpumpe', pd: 'Pumpe-Düse, ein Element je Zylinder' },
  };
  /** Motordaten als [was, Wert] */
  function daten(c) {
    const b = B(c); if (!b.vt) return [];
    return [['Motorblock', c.luftkuehl ? 'Magnesium, zwei Hälften, Zylinder aus Grauguss' : `${b.guss ? 'Grauguss' : 'Aluminium'}${b.boxer ? ', zwei Hälften' : ''}${b.offen ? ', offenes Deck' : ''}`], ['Ventiltrieb', `${Zylinder.reihen(c).length > 1 && !unten(c) ? 'je Kopf ' : ''}${WORTE.vt[b.vt]}`], ['Ventilspiel', Messwerte.sollspiel(c).replace(', bei kaltem Motor.', '') || 'stellt sich selbst ein'], ['Zündung', b.doppel ? 'eine Doppelspule und zwei Kerzen je Zylinder' + (b.doppel === 'rand' ? ', eine große in der Mitte und eine kleine am Rand' : '') : WORTE.zuend[b.zuend]], ['Gemisch', b.reihe ? 'Reihenpumpe, der Diesel zündet in Vorkammern' : WORTE.sprit[b.sprit]], ['Zündfolge', [...b.folge].join('-')]];
  }

  window.Motorbau = { AUSPUFF, BAU, B, pumpe: (c) => oelpumpe(B(c)), daten, haube, OEL, oelreihe, spule, modul, plattform, pumpenbild, bohrung, VENTIL, feld, steg, platte, stoessel, stangen, wellen, kipphebel, kolben, deck, dichtung, schnitt, plan, platz, unten, deckelschrauben, kopffeld, pdort, kopfschrauben, drosselort, tuerme, kappenturm, verteilerort, spulenort, kabelmitte, BLOCK, KABEL, zuendkabel: kabelsatz, spulenblock, verdeckt, oelwanne, kurbelraum, stirnpumpe, stirn, flaechen, sagt, KAPPE, T, elemente, pumpeduese };
})();
