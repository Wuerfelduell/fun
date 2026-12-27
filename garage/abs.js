/* ABS und ESP, für alle Autos in der Tabelle ABS: Radsensor, Zahnkranz oder Magnetring, Stecker im Radhaus, Block mit Pumpe und Steuergerät, Lenkwinkelsensor.
   Die Teile sitzen in Baugruppen, die es schon gibt: rad (vorn), hydr (am Bremspedal) und airbag (am Lenkrad).
   Das Feld rs am Fehler füttert Messungen, Bilder und Spiele, siehe werte(). Prüfungen und Fehler stehen in absfaelle.js, Spiele in absspiele.js. */
window.Abs = (() => {
  const { box, disc, ring, P, L, hose, rays, vf, circle } = Zeichne, O = '#23282b', STAHL = 'url(#mStahl)', ALU = 'url(#mAlu)', GUSS = 'url(#mGuss)', KUNST = '#2a3034', KUPFER = '#c9a24a', ROST = '#a4572c';
  const f1 = (v) => v.toFixed(1), wieder = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');

  /* aktiv  1 = im Sensor steckt Elektronik, er braucht Strom vom Steuergerät und meldet auch den stehenden Reifen · 0 = nur eine Spule um einen Magneten, sie macht ihre Spannung selbst
     ring   gelenk = Zahnkranz auf dem Gelenk der Antriebswelle · nabe = Zahnkranz hinten an der Radnabe · lager = Magnetring in der Dichtung vom Radlager
     presst 1 = das Radlager wird eingepresst und passt in beide Richtungen hinein. Sonst hat es einen Flansch und geht nur richtig herum
     fest   1 = Nabe, Lager und Sensor sind ein Teil und werden im Ganzen getauscht (Feld statt in cars.js)
     esp    1 = dazu ESP mit Lenkwinkelsensor
     block  0 = Bremsdruck kommt aus einer anderen Anlage (sbc.js, hydro.js), dort gibt es keinen eigenen Block
     alt    1 = noch kein Stecker fürs Lesegerät      hinten  1 = der Kranz, der rostet, sitzt hinten auf der Antriebswelle (hachse.absring)
     Belegt sind die Kränze von Twingo, T4, V70, Golf IV und Smart, die Lager von Duster und Peugeot und die Nabe vom Astra. Das Übrige ist aus dem Gedächtnis. */
  const N = { aktiv: 1, ring: 'lager' }, E = { ...N, esp: 1 }, G = { ring: 'gelenk' }, K = { ring: 'nabe' };
  const ABS = { golf7: E, corsa: N, fabia: N, fiat500: N, twingo: G, focus: E, a4: E, octavia: E, superb: E, v70: { ...G, aktiv: 1 }, mini: E, mx5: { ...K, alt: 1 }, ptcruiser: G, t4: G, golf4: K, jimny: K, duster: { ...N, presst: 1 }, xantia: { ...G, block: 0 }, p206: { ...N, presst: 1 }, berlingo: { ...E, presst: 1 }, astra: { ...N, fest: 1 }, alfa147: N, e30: { ...K, alt: 1 }, ka: G, yaris: G, wj: K, panda: N, zafira: { ...E, fest: 1 }, clio: G, sprinter: K, civic: { ...G, alt: 1 }, passat: E,
    e90: E, w204: E, voyager: G, wrangler: K, e46: E, w124: { ...K, alt: 1 }, forester: K, zoe: { ...E, presst: 1 }, rx8: E, t5: N, smart: { ...K, hinten: 1 }, p911: E, prius: E, c300: E, mustang: N, model3: E, ram: E, s211: { ...E, block: 0 } };
  const von = (c) => ABS[c.id] || {}, hat = (c) => !!ABS[c.id], ist = (...a) => (c) => a.includes(von(c).ring), kranz = ist('gelenk', 'nabe'), block = (c) => hat(c) && von(c).block !== 0, esp = (c) => !!von(c).esp, aktiv = (c) => !!von(c).aktiv, fest = (c) => !!von(c).fest;

  /* Messwerte. Was am Fehler nicht im Feld rs steht, ist gesund.
        code     Eintrag im Steuergerät      stumm  1 = es meldet sich gar nicht
        rad      '' | aus | matt = zu schwach | luecke = ein Zahn fehlt | schnell = dreht schneller als die anderen | springt = fällt auf Schlaglöchern aus | kurve = zappelt in Rechtskurven | alle = alle vier brechen zugleich ein
        ort      Rad, um das es geht: 0 vorn links, 1 vorn rechts, 2 hinten links, 3 hinten rechts
        kabel    '' | bruch = am Sensor innen gebrochen | tot = Kabel gut, aber der Sensor nimmt keinen Strom
        stecker  '' | gruen
        dreck    1 = Eisenstaub im Spalt      spalt  Abstand zwischen Sensor und Kranz in mm
        ring     was man am Zahnkranz sieht      pol  '' | verkehrt = Magnetring schaut nach außen | fleck = Späne darauf
        sitz     '' | rost = Rost hebt den Sensor aus seinem Loch
        pumpe    '' | steckt | lahm      volt  Spannung an der Pumpe, während sie laufen soll      masse  Spannung, die dabei am Massepunkt hängen bleibt
        wieder   die Vorsicherung ist schon getauscht
        winkel   Lenkwinkel in Grad, wenn das Auto geradeaus fährt      reifen  '' | klein = vorn links die falsche Größe */
  const GESUND = { code: '', stumm: 0, rad: '', ort: 0, kabel: '', stecker: '', dreck: 0, spalt: .7, ring: '', pol: '', sitz: '', pumpe: '', volt: 11.7, masse: .05, winkel: .4, reifen: '' }, RAD = ['Vorn links', 'Vorn rechts', 'Hinten links', 'Hinten rechts'];
  const offen = (j) => (j && window.Spiel && j.fehler ? Spiel.probleme(j).filter((v) => FEHLER[v.fehler] && FEHLER[v.fehler].rs && !Spiel.geloest(v)).map((v) => FEHLER[v.fehler].rs) : []);
  const weg = (j, k) => !!j && !!j.raus && j.raus.includes(k), hatte = (j, k) => !!j && !!j.done && (j.done.includes(k) || j.done.includes(`c:${k}`));
  const werte = (j) => offen(j).reduce((w, n) => Object.assign(w, n), { ...GESUND, wieder: hatte(j, 'strom.vabs') });

  // ---------- Vorderrad ----------
  const X = 180, Y = 212;
  /** Zahnkranz von vorn, mit z Zähnen zwischen den Radien r und R. riss = an dieser Stelle fehlt einer */
  function zahnkranz(r, R, z, f, riss) {
    const q = (w, a) => `${f1(X + Math.cos(w) * a)} ${f1(Y + Math.sin(w) * a)}`, t = Math.PI * 2 / z, lang = riss ? z - 1 : z, a0 = -2.42 + (riss ? t : 0);
    const aus = Array.from({ length: lang }, (_, i) => { const w = a0 + i * t; return `${q(w, R - 3.4)}L${q(w + t * .2, R)}L${q(w + t * .55, R)}L${q(w + t * .75, R - 3.4)}`; }).join('L');
    if (!riss) return `<path fill-rule="evenodd" d="M${aus}ZM${q(0, r)}A${r} ${r} 0 1 0 ${q(Math.PI, r)}A${r} ${r} 0 1 0 ${q(0, r)}Z" fill="${f}" stroke="${O}" stroke-width="1.200" stroke-linejoin="round"/>`;
    const e = a0 + lang * t - t * .25;
    return `<path d="M${aus}L${q(e, r)}A${r} ${r} 0 1 0 ${q(a0, r)}Z" fill="${f}" stroke="${O}" stroke-width="1.200" stroke-linejoin="round"/>`;
  }
  const KRANZ = (c, j) => zahnkranz(65, 77, 48, werte(j).ring && !hatte(j, 'rad.absring') ? '#96684a' : '#a7b1b5', werte(j).rad === 'luecke' && !hatte(j, 'rad.absring'));
  // Achsschenkel: oben das Federbein, links Spurstange und Querlenker, rechts die Ohren für den Sattel. Links oben ein Fenster, dort schaut der Sensor auf den Kranz.
  const FORM = 'M152 62H208L214 118Q246 126 266 142L300 144V178L276 186Q284 212 276 238L300 246V280L266 282Q246 300 214 308L204 344H156L146 308Q98 296 84 244L70 238V190L82 186Q92 134 146 118Z';
  const FENSTER = 'M115.700 169.500A77 77 0 0 1 137.500 147.700L144.700 157.700A65 65 0 0 0 125.700 176.700Z';
  // Ist der Sensor in die Nabe eingebaut, läuft sein Kabel hinter dem Achsschenkel zu ihr. Den Stecker sieht man erst durch das Loch, wenn die Nabe heraus ist.
  const nabenkabel = () => hose('M64 60Q64 88 80 112T138 172Q152 182 164 200', 5, '#1f2426') + box(157, 196, 27, 19, 4, KUNST) + L('M164 200V211M171 200V211', '#59646a', 1.600);
  const schenkel = (c, j) => (kranz(c) ? '' : disc(X, Y, 62, '#5d686d')) + (fest(c) && !weg(j, 'rad.abskabel') ? nabenkabel() : '')
    + `<path fill-rule="evenodd" d="${FORM}M${X - 62} ${Y}a62 62 0 1 0 124 0a62 62 0 1 0 -124 0Z${kranz(c) ? FENSTER : ''}" fill="${GUSS}" stroke="${O}" stroke-width="1.800" stroke-linejoin="round"/>` + L('M156 74H204M160 330H200', '#4c575c', 2.400)
    + disc(287, 161, 6, '#59646a') + disc(287, 263, 6, '#59646a');
  // Der Sensor steckt schräg von links oben im Achsschenkel. Gezeichnet liegt er waagrecht, die Spitze bei 0/0.
  const SENSOR = [124, 156], dreh = (x, y, w, s) => `<g transform="translate(${x} ${y}) rotate(${w})">${s}</g>`;
  const sensor = (c, j) => hose('M94 126Q74 104 64 78', 5, '#1f2426') + dreh(...SENSOR, -135, box(-3, -6, 14, 12, 2, '#aab4b8') + P('M12 -9V-24Q12 -31 19 -31Q26 -31 26 -24V-9Z', KUNST) + box(8, -9, 34, 18, 5, KUNST) + L('M14 4H36', '#59646a', 1.500) + disc(19, -23, 4, STAHL));
  const loch = (c, j) => { const w = werte(j), s = w.sitz && !hatte(j, 'rad.abssitz'); return dreh(...SENSOR, -135, box(2, -8, 12, 16, 3, '#15191b') + (s ? P('M0 -12Q6 -16 12 -12L16 -10L12 -7H2ZM0 12Q6 16 12 13L15 10L11 7H2Z', ROST, 1) : '') + (s ? '' : `<path d="M14 -9V9" stroke="${hatte(j, 'rad.abssitz') ? '#dfe5e7' : '#7d888d'}" stroke-width="2"/>`)); };
  const kabel = (c, j) => { const g = werte(j).stecker && !hatte(j, 'rad.abskabel'); return (fest(c) ? '' : hose('M64 60Q66 78 70 92', 5, '#1f2426')) + hose('M62 34Q58 14 72 -6', 6, '#1f2426') + box(50, 44, 27, 20, 4, KUNST) + box(53, 28, 21, 18, 3, '#3a4246') + L('M58 50V58M64 50V58M70 50V58', '#59646a', 1.600) + (g ? `<path d="M50 45q6 -5 12 -1t15 0v5q-9 4 -14 0t-13 1z" fill="#6fae8c" stroke="#3f6e56" stroke-width="1"/>` : ''); };

  Sonder(hat, 'Abs').anders('rad', 'abs', { d: sensor, bolts: () => [[92, 157]], hinweis: (c) => (aktiv(c) ? 'In seiner Spitze steckt Elektronik. Sie braucht Strom vom Steuergerät und meldet jeden Magnetpol, der vorbeikommt.' : 'Eine Spule um einen Magneten. Jeder Zahn, der vorbeikommt, macht darin eine kleine Spannung.') });
  const rad = SCENES.rad.teile, stelle = (id) => rad.findIndex((t) => t.id === id);
  const steckbar = (c) => hat(c) && !fest(c);
  teil('rad.abs').wenn = steckbar; // Der Golf II hat kein ABS
  teil('rad.abs').tun = { id: 'spitze', label: 'Spitze vom Sensor sauber machen', min: 6, lose: 1, wenn: hat, danach: 'Die Spitze ist blank, und das Loch dahinter ist ausgewischt.' };
  rad.unshift({ id: 'absring', name: 'Zahnkranz fürs ABS', wenn: (c) => kranz(c) && c.id !== 'smart', d: KRANZ, need: (c) => (von(c).ring === 'gelenk' ? ['rad.rad', 'fahrwerk.antrieb'] : ['rad.rad', 'rad.nabe']), min: 25, preis: 17, fit: 'mm', lager: 1,
    hinweis: (c) => (von(c).ring === 'gelenk' ? 'Er sitzt auf dem äußeren Gelenk der Antriebswelle, hinter dem Achsschenkel. Dort hält ihn nur, dass er ein wenig zu eng ist. Zum Aufziehen macht man ihn heiß.' : 'Er sitzt hinten auf der Nabe. Dort hält ihn nur, dass er ein wenig zu eng ist. Zum Aufziehen macht man ihn heiß.') });
  rad.splice(stelle('abs'), 0, { id: 'abssitz', name: 'Loch für den ABS-Sensor', wenn: steckbar, bleibt: 1, d: (c, j) => (weg(j, 'rad.abs') ? loch(c, j) : ''), need: ['rad.rad', 'rad.scheibe', 'rad.abs'], hinweis: (c) => (kranz(c) ? 'Der Sensor liegt mit seinem Fuß außen auf. Wächst dort Rost, hebt er ihn an, und zwischen Spitze und Kranz wird es zu weit.' : 'Durch dieses Loch schaut der Sensor auf den Magnetring in der Dichtung vom Radlager.'),
    tun: { id: 'blank', label: (c) => (kranz(c) ? 'Auflage blank schleifen und fetten' : 'Magnetring mit Klebeband abtupfen'), min: 14, danach: (c) => (kranz(c) ? 'Blankes Metall mit einem Hauch Fett. Der Sensor liegt wieder satt auf.' : 'Am Klebeband hängt ein Igel aus Spänen. Der Ring ist sauber.') } });
  rad.splice(stelle('abs') + 1, 0, { id: 'abskabel', name: 'Kabelsatz zum ABS-Sensor', wenn: hat, d: kabel, need: ['rad.rad'], min: 25, preis: 27, fit: 'fin', lager: 1, hinweis: (c) => (fest(c) ? 'Er führt hinten an die Radnabe, denn dort steckt der Sensor. Bei jedem Einlenken biegt er sich mit.' : 'Von hier geht es durch das Radhaus in die Karosserie. Der Stecker bekommt alles ab, was der Reifen hochwirft.'), tun: { id: 'kontakt', label: 'Stecker trocknen und Kontakte putzen', min: 12, danach: 'Die Kontakte sind blank, und im Stecker ist Fett gegen Wasser.' } });
  const S = SCENES.rad, alt = { bg: S.bg, ebene: S.ebene };
  S.bg = (c, j) => alt.bg(c, j) + (hat(c) ? box(166, 34, 28, 40, 5, '#59646a') + disc(X, Y, 64, '#3d484d') : '');
  S.ebene = { vor: (c) => (hat(c) ? 'radlager' : alt.ebene ? (typeof alt.ebene.vor === 'function' ? alt.ebene.vor(c) : alt.ebene.vor) : ''), d: (c, j) => (hat(c) ? schenkel(c, j) : alt.ebene ? alt.ebene.d(c, j) : '') };

  const nabe = Sonder(fest, 'Radnabe mit Sensor'), lager = teil('rad.radlager').tun; // der Käfer stellt am selben Teil sein Lagerspiel ein
  nabe.ohne('rad', 'nabe');
  nabe.anders('rad', 'radlager', { nenn: 'Radnabe mit Lager und ABS-Sensor', need: ['rad.scheibe', 'rad.rad'], bolts: circle(X, Y, 56, 3, .2), nm: 90, winkel: [30, 15], tool: undefined,
    d: (c) => disc(X, Y, 62, GUSS) + disc(X, Y, 48, STAHL) + disc(X, Y, 24, '#8a9296') + disc(X, Y, 13, GUSS) + rays(X, Y, c.bolzen, () => '<circle cy="-36" r="4.500" fill="#30373b"/>'),
    hinweis: 'Nabe, Lager und Sensor sind hier ein einziges Teil. Von hinten halten es drei Schrauben am Achsschenkel, eine Presse braucht man dafür nicht.',
    tun: { label: (c) => (fest(c) ? 'Anlagefläche blank bürsten' : lager.label), danach: (c) => (fest(c) ? undefined : lager.danach), wenn: (c, j) => fest(c) || lager.wenn(c, j) } });

  // ---------- Block am Bremspedal ----------
  const motor = () => box(112, 268, 40, 38, 9, STAHL) + L('M118 276H146', '#fff', 2, .5) + box(108, 276, 6, 22, 2, '#59646a');
  const klotz = () => motor() + box(148, 252, 46, 60, 5, ALU) + [158, 170, 182].map((x) => disc(x, 260, 4.200, '#59646a')).join('') + `<text x="171" y="292" text-anchor="middle" font-size="15" font-weight="700" fill="#33393c">ABS</text>` + disc(156, 304, 3, '#59646a', 1) + disc(186, 304, 3, '#59646a', 1);
  const geraet = (c, j) => box(192, 246, 28, 70, 4, KUNST) + vf(196, 252, 20, 44, 7) + box(195, 314, 22, 15, 3, '#1b2023') + hose('M206 329Q206 350 222 352', 7, '#1f2426') + [[196, 250], [216, 250], [196, 311], [216, 311]].map(([x, y]) => disc(x, y, 2.400, '#8d979b', 1)).join('');
  const masse = (c, j) => { const faul = werte(j).pumpe === 'lahm' && !hatte(j, 'hydr.absmasse'); return L('M196 300Q178 330 150 332Q120 334 106 322', O, 6) + L('M196 300Q178 330 150 332Q120 334 106 322', '#7a5433', 3.600) + disc(100, 318, 11, faul ? '#7aa88c' : KUPFER) + disc(100, 318, 6, faul ? '#5b6f55' : STAHL) + (faul ? `<path d="M89 312q4 -8 11 -6t12 5M90 326q6 6 13 3t9 -6" fill="none" stroke="#a9d3b8" stroke-width="2.200" stroke-linecap="round"/>` : ''); };
  const h = SCENES.hydr.teile;
  h.push(
    { id: 'absblock', name: 'ABS-Block mit Pumpe', wenn: block, d: klotz, need: ['hydr.absstg'], bolts: [[156, 304], [186, 304]], nm: 10, min: 70, preis: 690, fit: 'bau', hinweis: 'In ihm sitzen die Ventile für jedes Rad und eine Pumpe, die den abgelassenen Druck wieder aufbaut. Wer ihn tauscht, hat sechs Leitungen offen und muss danach entlüften.' },
    { id: 'absstg', name: 'ABS-Steuergerät', wenn: block, d: geraet, bolts: [[196, 250], [216, 250], [196, 311], [216, 311]], nm: 3, min: 25, preis: 480, fit: 'bau', hinweis: 'Es ist nur an den Block geschraubt. Seine Spulen stecken über den Ventilen, die Bremsleitungen bleiben dabei zu.', tun: { id: 'loeten', label: 'Steuergerät einschicken und reparieren lassen', min: 30, lose: 1, kosten: 190, fremd: 'Arbeit vom Elektroniker', danach: 'Drei Drähte, dünner als ein Haar, waren von der Platine abgerissen. Sie sind neu verschweißt, auf der Werkbank meldet es sich.' } },
    { id: 'absmasse', name: 'Massepunkt vom ABS', wenn: block, bleibt: 1, d: masse, hinweis: 'Über diese eine Schraube fließt der ganze Strom der Pumpe zurück, beim Anlaufen rund 40 Ampere.', tun: { id: 'blank', label: 'Massepunkt blank machen', min: 15, danach: 'Schraube, Ringöse und Blech sind blank, darüber ein wenig Fett.' } },
  );

  // ---------- Lenkwinkelsensor ----------
  const winkel = () => disc(96, 116, 34, '#3a4246') + ring(96, 116, 27, 2.400, '#8d979b') + rays(96, 116, 24, () => '<path d="M0 -31v5" stroke="#8d979b" stroke-width="1.600"/>') + disc(96, 116, 13, '#262c2f') + box(120, 134, 18, 12, 3, '#1b2023');
  const a = SCENES.airbag.teile;
  a.splice(Math.max(0, a.findIndex((t) => t.id === 'feder')), 0, { id: 'winkel', name: 'Lenkwinkelsensor', wenn: (c) => esp(c) && Airbag.hat(c), d: winkel, need: ['lenkung.lenkrad', 'airbag.feder'], bolts: [[74, 94], [118, 94]], nm: 3, min: 25, preis: 128, fit: 'bau', hinweis: 'Er zählt mit, wie weit du lenkst. Das ESP vergleicht das mit dem, was das Auto wirklich tut.', tun: { id: 'nullen', label: 'Lenkwinkel neu einlernen', min: 15, tool: 'obd2', immer: 1, danach: 'Geradeaus heißt für das Steuergerät jetzt wieder null Grad.' } });

  return { ABS, RAD, von, hat, ist, kranz, block, esp, aktiv, fest, GESUND, werte, zahnkranz, X, Y, FORM };
})();
