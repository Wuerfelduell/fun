/* Was am Auto bleibt: Alles, was in einem Bild zu sehen ist, aber zu keinem ausbaubaren Teil gehört.
   Beim Antippen sagt das Spiel, was es ist und warum es hier nicht herunterkommt. So wirkt nichts wie ein kaputter Knopf.
   FEST.baugruppe = [Name, Text, Fläche, { wenn, vor, strich, voll, lage, rand }]
   Name und Text dürfen Funktionen (c) sein. Fläche ist ein SVG-Pfad oder eine Funktion (c, j). vor = liegt im Bild direkt hinter diesem Teil, sonst ganz hinten, auch als Funktion (c).
   strich = die Linie selbst ist die Fläche, so breit. voll = überlappende Stücke zählen zusammen, sonst sind sie ein Loch. lage und rand (c) verschieben und beschneiden die Fläche. */
(() => {
  const k = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}Z`, o = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`, block = (x, y, w, h) => `M${x} ${y}h${w}v${h - 16}l-14 16h${28 - w}l-14 -16Z`;
  const drin = (key) => (c, j) => !(j && j.raus && j.raus.includes(key)), E = (c) => c.sprit === 'E';
  const kiste = (q) => k(q.x0, -q.y1, q.x1 - q.x0, q.y1 - q.y0);
  const vorn = { lage: (c) => Karo.sicht(c, 1).t, rand: (c) => CarArt.path(c.body) }, hinten = { lage: (c) => Karo.sicht(c, 0).t, rand: (c) => CarArt.path(c.body) };
  const geo = (c) => Elektrik.geo(c);
  /** Liegt vorn unter der Haube ein Kofferraum? Der Zoe hat seinen Motor vorn, obwohl er elektrisch fährt */
  const motorlos = (c) => !!c.heckmotor || c.id === 'model3', trennt = (c) => (motorlos(c) ? 'Sie trennt den Vorderwagen vom Innenraum.' : 'Sie trennt den Motorraum vom Innenraum.');
  /** Am Käfer sind die Kotflügel, das Trittbrett und die Stoßstangen einzeln angeschraubt */
  const frei = (wenn) => (c, j) => !!c.kotfluegel && wenn(c, j), kaefer = (wenn) => (c, j) => !!c.luftkuehl && wenn(c, j), ente = (wenn) => (c, j) => !!c.ente && wenn(c, j), rand = (name) => (/deckel/i.test(name) ? 'seinen' : 'ihren');
  const KOTFLRAND = (c) => (c.ente ? 'An diesem Rand halten ein paar Schrauben den Kotflügel. Man nimmt ihn schneller ab als die Haube von manchem anderen Auto.' : 'An diesem Rand ist der Kotflügel rundherum angeschraubt. Dazwischen steckt der Keder, ein Band aus Kunststoff.'), TRITT = 'Es verbindet die beiden Kotflügel und deckt den Schweller ab.';
  /** Schaltgetriebe: Umriss über die Umrechnung der Bauart, und die Stücke, die mit der Welle aus einem Stück sind */
  const G = Getriebe, weg = (key) => (c, j) => !!(j && j.raus && j.raus.includes(key)), zug = (c, l) => `M${l.map((q) => G.punkt(c, q).map((z) => z.toFixed(1)).join(' ')).join('L')}Z`;
  const welle = (w) => (c) => { const [m, dx, y] = G.GROSS(c)[w]; return G.bau(c)[w].filter((e) => !e[6]).map((e) => k(+(e[1] * m + dx).toFixed(1), +(y - e[3] * m).toFixed(1), +(e[2] * m).toFixed(1), +(2 * e[3] * m).toFixed(1))).join(''); };
  const boecke = (w) => (c) => { const y = G.GROSS(c)[w][2] + 10; return k(-4, y, 44, 40) + k(316, y, 44, 40); };
  /** Motor aus triebe.js und seine Kettenräder, die kein eigenes Teil sind */
  const MB = Motorbau, T = (c) => Triebe.MOTOR[c.id], KETTENRAD = (c) => ['nw', 'nw2', 'nl', 'nl2', 'nr', 'nr2'].map((q) => T(c).kette[q]).filter((q) => q && q[4] !== 'v');

  const UNTERBODEN = (c) => (c.ente ? 'Darunter liegt ein flacher Rahmen aus zwei Längsträgern. Die ganze Karosserie ist nur daraufgeschraubt.' : c.luftkuehl ? 'Eine eigene Bodenplatte mit einem Tunnel in der Mitte. Die ganze Karosserie ist nur daraufgeschraubt. Von der Seite sieht man davon nichts.' : 'Auspuff, Tank und Leitungen hängen darunter. Von der Seite sieht man davon nichts.');

  /** Diesel haben keine Zündung, darum heißt die Baugruppe dort anders */
  const SAUG = (c) => `Hier kommt die Luft in den Motor. Zerlegt wird es bei ${c.sprit === 'D' ? 'Einspritzung' : 'Zündung'} & Luft.`, TB = Turbo.B, PUMPE = MB.pumpeduese;

  const FEST = {
    rad: [
      ['Radhaus', 'Die Innenseite vom Kotflügel. Davor sitzt eine Schale aus Kunststoff, sie hält Steine und Salz vom Blech fern.', 'M-5 40H365V120Q300 70 180 70T-5 130Z'],
      ['Querlenker', 'Er hält das Rad unten an seinem Platz. Ausgebaut wird er bei der Vorderachse.', 'M0 208L92 190V232L0 252Z', { wenn: drin('fahrwerk.querlenker') }],
      ['Bremsschlauch', 'Er bringt den Druck zum Sattel und federt dabei mit. Zum Wechseln muss die Anlage offen sein, er gehört zum Bremspedal.', 'M250 60Q262 120 262 180', { strich: 24 }],
      ['Achsschenkel', (c) => Abs.fest(c) ? 'An ihm ist die Radnabe mit dem Lager fest, von hinten mit drei Schrauben. Oben hält ihn das Federbein, unten der Querlenker.' : `In ihm steckt das Radlager. ${Abs.kranz(c) ? 'Links oben hat er ein Fenster, dahinter läuft der Zahnkranz fürs ABS vorbei.' : 'Durch das Loch links oben schaut der ABS-Sensor.'}`, Abs.FORM, { vor: 'radlager', wenn: (c) => Abs.hat(c) }],
      ...Rdks.FEST.rad,
    ],
    reifen: [
      ['Reifenmontiermaschine', 'Sie spannt die Felge und dreht sie langsam. Der Montierkopf hebt dabei den Reifen über den Rand.', 'M60 330H300L320 400H40Z'],
      ['Spannteller', 'Vier Klauen halten die Felge. Er gehört zur Montiermaschine.', o(180, 200, 40)],
    ],
    ...Achsen.FEST,
    bremst: Trommel.FEST, bremsh: Hbremse.FEST, dkupp: Dsg.FEST.dkupp, niveau: Niveau.FEST, sbc: Sbc.FEST, hydro: Hydro.FEST, servo: Lenkhilfe.FEST, schiebe: Schiebe.FEST, vtg: Verteiler.FEST, ...Schnellgang.FEST, adblue: Adblue.FEST, airbag: Airbag.FEST, hupe: Hupe.FEST, tank: Tank.FEST, ...Klappen.FEST, ...Klassiker.FEST, ...StadtLand.FEST,
    motor: [
      ['Abgasseite vom Motor', (c) => MB.sagt.aus(c), (c) => MB.flaechen(c).aus],
      ['Motorblock', (c) => MB.sagt.block(c), (c) => MB.flaechen(c).block],
      ['Tal zwischen den Zylinderreihen', (c) => MB.sagt.tal(c), (c) => MB.flaechen(c).tal, { wenn: (c) => !!Zylinder.ZWEI[c.id] }],
      ['Zylinderkopf', (c) => (Zylinder.ZWEI[c.id] ? `Zwei Köpfe mit je ${Zylinder.wort(c.zyl / 2)} Zylindern. Bank 1 ist immer die Reihe mit Zylinder 1, hier liegt sie ${Zylinder.LAGE[c.id][Zylinder.reihen(c).findIndex((r) => r.includes(1))]}. ` : '') + MB.sagt.kopf(c), (c) => MB.flaechen(c).kopf],
      [(c) => (c.steuer === 'Riemen' ? 'Zahnriemendeckel' : 'Steuerdeckel'), (c) => (c.id === 'e90' ? 'Hier läuft die Steuerkette, bei diesem Diesel auf der Seite vom Getriebe.' : `Dahinter läuft ${c.steuer === 'Riemen' ? 'der Zahnriemen' : 'die Steuerkette'}. Das hat eine eigene Baugruppe.`), (c) => MB.flaechen(c).deckel],
      ['Einspritzpumpe', (c) => (MB.B(c).reihe ? 'Eine Reihenpumpe: Für jeden Zylinder steckt ein eigener kleiner Kolben darin. Die Steuerkette treibt sie an, vorn sitzt der Spritzversteller, hinten der Regler.' : 'Eine Pumpe versorgt alle fünf Zylinder, jeden mit seiner eigenen Leitung. Angetrieben wird sie von einem eigenen Zahnriemen.'), (c) => (MB.B(c).reihe ? k(30, 264, 190, 48) : 'M196 290H260V348H196Z'), { wenn: (c) => MB.B(c).sprit === 'pumpe' }],
      ['Luftfilterkasten', 'Er bleibt drin. Gewechselt wird nur der Filter, der darin liegt.', (c) => MB.flaechen(c).kasten, { wenn: (c) => MB.B(c).sprit !== 'vergaser' }],
      ['Kraftstoffleiste', (c) => ({ direkt: 'Sie verteilt den Kraftstoff auf alle Einspritzventile. Bei der Direkteinspritzung steht er hier unter 100 bis 200 bar.', rail: 'Alle Injektoren hängen an diesem Rohr. Der Diesel steht darin unter bis zu 2000 bar, darum nie bei laufendem Motor öffnen.' }[MB.B(c).sprit] || 'Sie verteilt den Kraftstoff auf alle Einspritzventile, mit drei bis vier bar.'), (c) => MB.flaechen(c).leiste, { vor: 'duese1', wenn: (c) => !!MB.flaechen(c).leiste }],
    ],
    strom: [
      ['Radhaus', 'Blech der Karosserie. Darunter dreht sich das Vorderrad.', 'M0 300Q120 270 360 300V400H0Z'],
      ['Kasten der Vorsicherungen', 'Die Kupferschiene verteilt den Strom der Batterie auf alle drei Sicherungen.', k(196, 74, 152, 130), { wenn: (c) => !!teil('strom.vdeckel').wenn(c) }],
      ['Scheinwerfer von hinten', 'So sieht er vom Motorraum her aus. Hinter der großen Kappe steckt die Lampe.', o(62, 340, 46), { wenn: (c) => !schlicht(c) }],
      ['Blech unter der Batterie', 'Auf ihm steht die Batterie. In der Mitte hat es eine Mulde, und ringsum steht ein Rand hoch.', k(30, 82, 150, 119), { wenn: (c) => Fabia.ist(c), vor: 'baum' }],
    ],
    oel: [
      ['Motorblock von unten', (c) => MB.sagt.block(c), 'M30 40H330V300L290 330H70L30 300Z'],
      ['Ölpumpe', 'Sie sitzt vorn auf der Kurbelwelle und dreht mit ihr. Von hier fließt das Öl zuerst durch den Filter und dann zu allen Lagern.', k(36, 132, 54, 80), { wenn: (c) => MB.B(c).pumpe === 'kw' }],
      ['Kurbelwelle', (c) => `Sie macht aus dem Auf und Ab der Kolben eine Drehung. Ausgebaut wird sie bei „Kolben & Kurbelwelle“. An jedem ${/voyager|c300|mustang|ram|wj/.test(c.id) ? 'Zapfen hängen zwei Pleuel, eines je Reihe' : 'Zapfen hängt ein Pleuel'}.${MB.B(c).leiter ? ' Alle Lagerdeckel sind bei diesem Motor ein einziger Rahmen.' : MB.B(c).quer ? ' Jeder Lagerdeckel hält mit vier Schrauben.' : ''}`, (c) => (MB.B(c).leiter ? k(100, 158, 192, 96) : k(100, 172, 192, 68)), { wenn: drin('block.welle') }],
      ['Ausgleichswellen', 'Zwei Wellen mit Gewichten. Sie drehen doppelt so schnell wie die Kurbelwelle und nehmen dem Vierzylinder das Brummen.', k(214, 248, 72, 54), { wenn: (c) => !!MB.B(c).ausgleich && MB.B(c).pumpe === 'kw' }],
      ['Ansaugsieb der Ölpumpe', 'Hier saugt die Pumpe das Öl aus der Wanne. Das Gitter hält groben Schmutz auf.', o(196, 282, 21), { wenn: (c) => MB.B(c).pumpe === 'kw' }],
      ['Leitungen am Unterboden', 'Kraftstoff und Bremse laufen hier nach hinten, mit Klammern am Boden befestigt.', k(334, 0, 26, 400)],
    ],
    riemen: [
      ['Saugrohr', SAUG, (c) => MB.stirn(c).saug, { lage: (c) => Triebe.versatz(c) }],
      [(c) => (c.turbo ? 'Turbolader' : 'Krümmer'), (c) => MB.sagt.aus(c), (c) => MB.stirn(c).aus, { lage: (c) => Triebe.versatz(c) }],
      ['Stirnseite vom Motor', (c) => ({ v: 'Zwei Zylinderbänke stehen im V. Unten in der Mitte kommt die Kurbelwelle heraus, sie treibt den Riemen.', boxer: c.id === 'p911' ? 'Links und rechts liegt je eine Zylinderbank. Beim 911 hängt der Motor hinten im Heck, der Riemen zeigt zur Stoßstange.' : 'Links und rechts liegt je eine Zylinderbank, ganz flach. Darum sitzt der Motor tief im Auto und schüttelt kaum: Zwei Kolben laufen immer gegeneinander.' }[T(c).bau] || 'Hier hängt alles, was der Riemen mitdreht. Es ist direkt an den Motor geschraubt.'), (c) => MB.stirn(c).block, { voll: 1, lage: (c) => Triebe.versatz(c) }],
      [(c) => (T(c).zahn ? 'Zahnriemendeckel' : 'Steuerdeckel'), (c) => (T(c).zahn ? 'Er hält Schmutz vom Zahnriemen fern. Solange die Riemenscheibe unten sitzt, geht er nicht ab.' : 'Er schließt den Motor vorn öldicht ab, dahinter läuft die Steuerkette. Solange die Riemenscheibe unten sitzt, geht er nicht ab.'), (c) => Triebe.zug(Triebe.deckelrand(c)), { lage: (c) => Triebe.versatz(c), wenn: (c, j) => !T(c).hinten && drin(`${T(c).zahn ? 'zahn' : 'kette'}.deckel`)(c, j) }],
      ['Deckel zum Motor', 'Bei diesem Diesel sitzt die Steuerkette auf der anderen Seite, zwischen Motor und Getriebe. Hier vorn ist nur der Riemen.', (c) => { const [x, y] = T(c).kette.kw; return Triebe.zug(Triebe.huelle([[x, y, 30], [x, y - 150, 62]], 16)); }, { lage: (c) => Triebe.versatz(c), wenn: (c) => !!T(c).hinten }],
      ['Steuertrieb', 'Der Deckel ist unten. Hier wird die Nockenwelle angetrieben.', (c) => Triebe.zug(Triebe.deckelrand(c)), { lage: (c) => Triebe.versatz(c), wenn: (c, j) => !T(c).hinten && !drin(`${T(c).zahn ? 'zahn' : 'kette'}.deckel`)(c, j) }],
      ['Spannbügel', 'Im Langloch wandert die Lichtmaschine nach außen. So wird der Riemen gespannt, einen Spanner mit Feder gibt es hier nicht.', (c) => T(c).riemen.buegel, { strich: 22, wenn: (c) => !!T(c).riemen.buegel }],
      ['Ende der Kurbelwelle', 'Hier sitzt sonst die Riemenscheibe.', (c) => o(...T(c).riemen.kw.slice(0, 2), 15), { wenn: (c, j) => !drin('riemen.daempfer')(c, j) }],
    ],
    zahn: [
      ['Saugrohr', SAUG, (c) => MB.stirn(c).saug],
      [(c) => (c.turbo ? 'Turbolader' : 'Krümmer'), (c) => MB.sagt.aus(c), (c) => MB.stirn(c).aus],
      ['Stirnseite vom Motor', (c) => (T(c).bau === 'boxer' ? 'Der Zahnriemen verbindet die Kurbelwelle in der Mitte mit einer Nockenwelle je Bank. Er darf keinen einzigen Zahn rutschen.' : 'Der Zahnriemen verbindet unten die Kurbelwelle mit der Nockenwelle oben. Er darf keinen einzigen Zahn rutschen.'), (c) => MB.stirn(c).block + Triebe.zug(Triebe.deckelrand(c)), { voll: 1 }],
      ['Ölbad', 'Bei diesem Motor läuft der Zahnriemen im Motoröl. Das spart Reibung, aber falsches oder altes Öl löst ihn auf.', (c) => Triebe.zug(Triebe.deckelrand(c, 4)), { wenn: (c) => !!T(c).oelbad }],
      ['Kurbelwellenrad', 'Es hat halb so viele Zähne wie das Rad der Nockenwelle: Zwei Umdrehungen unten sind eine oben.', (c) => o(...T(c).zahn.kw.slice(0, 3)), { wenn: (c) => !T(c).zahn.fuehr }],
      ['Rad der Ölpumpe', 'Die Ölpumpe hängt an einem eigenen kleinen Zahnriemen. Bricht er, ist der Öldruck weg.', (c) => o(...T(c).zahn.zw.slice(0, 3)), { wenn: (c) => !!T(c).oelbad && !!T(c).zahn.zw }],
      ['Die andere Seite vom Motor', 'Dieser Fünfzylinder hat zwischen Motor und Getriebe einen zweiten Zahnriemen. Er treibt nur die Einspritzpumpe.', k(248, 60, 90, 246), { wenn: (c) => !!T(c).zahn.zw2 }],
      ['Nockenwelle, hinteres Ende', 'Dieselbe Nockenwelle wie links, nur vom anderen Ende her. Sie treibt die Einspritzpumpe an.', (c) => o(...T(c).zahn.zw.slice(0, 3)), { wenn: (c) => !!T(c).zahn.zw2 }],
      ['Rad der Einspritzpumpe', 'Wie es zur Nockenwelle steht, bestimmt, wann eingespritzt wird. Ein paar Grad machen den Diesel rau und rußig.', (c) => o(...T(c).zahn.zw2.slice(0, 3)), { wenn: (c) => !!T(c).zahn.zw2 }],
    ],
    kette: [
      ['Saugrohr', SAUG, (c) => MB.stirn(c).saug],
      [(c) => (c.turbo ? 'Turbolader' : 'Krümmer'), (c) => MB.sagt.aus(c), (c) => MB.stirn(c).aus],
      ['Stirnseite vom Motor', (c) => (T(c).hinten ? 'Das ist die Getriebeseite. Hier läuft die Kette, darum muss für sie das Getriebe heraus.' : T(c).bau === 'v' && !T(c).kette.nl ? 'Die Nockenwelle liegt tief im Block. Darum ist die Kette so kurz und braucht kaum Führung.' : 'Die Kette verbindet unten die Kurbelwelle mit den Nockenwellen oben. Sie läuft in Öl.'), (c) => MB.stirn(c).block + Triebe.zug(Triebe.deckelrand(c)), { voll: 1 }],
      ['Kettenrad der Kurbelwelle', 'Von hier kommt der Antrieb. Zwei Umdrehungen unten sind eine oben.', (c) => o(...T(c).kette.kw.slice(0, 3))],
      ['Kettenrad der Nockenwelle', 'Es hat doppelt so viele Zähne wie das Rad unten. Die Nockenwelle dreht darum halb so schnell.', (c) => KETTENRAD(c).map((q) => o(...q.slice(0, 3))).join(''), { wenn: (c) => KETTENRAD(c).length > 0 }],
      [(c) => (c.id === 'p911' ? 'Zwischenwelle' : T(c).kette.oelrad ? 'Kettenrad der Ölpumpe' : 'Rad der Hochdruckpumpe'), (c) => (T(c).kette.oelrad ? 'Von hier geht eine kurze Welle in den Block und treibt unten die Ölpumpe an.' : c.id === 'p911' ? 'Sie bringt die Drehung zu beiden Zylinderbänken. Ihr Lager ist bei diesen Motoren ein bekannter Schwachpunkt.' : 'Hier übernimmt die obere Kette von der unteren. Nebenbei wird so die Hochdruckpumpe angetrieben.'), (c) => o(...T(c).kette.zw.slice(0, 3)), { wenn: (c) => !!T(c).kette.zw }],
      ['Ausgleichswellen', 'Zwei Wellen mit Gewichten. Sie drehen doppelt so schnell wie die Kurbelwelle und nehmen dem Vierzylinder das Brummen.', (c) => o(...T(c).kette.agl.slice(0, 3)) + o(...T(c).kette.agr.slice(0, 3)), { wenn: (c) => !!T(c).kette.agl }],
    ],
    kuehl: [['Träger der Stoßstange', 'Er fängt kleine Rempler ab, bevor es den Kühler erwischt.', k(0, 370, 360, 22)]],
    lade: [
      [(c) => (PUMPE(c) ? 'Tandempumpe' : 'Unterdruckpumpe'), (c) => `Sie saugt Luft ab, solange der Motor läuft. Von diesem Unterdruck leben der Bremskraftverstärker und ${TB(c).dose === 'druck' ? 'die Abgasrückführung' : 'die Dose am Turbo'}.${PUMPE(c) ? ' Ausgebaut wird sie beim Zylinderkopf.' : ' Sie sitzt am Zylinderkopf und geht kaum je kaputt.'}`, o(20, 48, 22), { wenn: Turbo.leitung }],
      ['Turbolader', (c) => `Links treibt das Abgas ein Rad an, rechts drückt ein zweites auf derselben Welle die Luft zusammen. ${Turbo.schaufeln(c) ? 'Die Schaufeln rund um das linke Rad lenken das Abgas, der kleine Hebel verstellt sie.' : 'Leitschaufeln hat dieser keine, der Hebel öffnet nur eine Klappe daneben.'} Ausgebaut wird er bei Turbo & Abgas.`, o(62, 252, 42) + o(122, 252, 35), { voll: 1 }],
      ['Luftfilter', 'Hier holen sich die Ventile saubere Luft zum Entlüften. Gewechselt wird er bei Einspritzung & Luft.', k(290, 10, 70, 58), { wenn: Turbo.leitung }],
      [(c) => (TB(c).llk === 'rohr' ? 'Saugrohr mit Ladeluftkühler' : 'Saugrohr'), (c) => `${TB(c).llk === 'rohr' ? 'Der Ladeluftkühler steckt hier gleich im Saugrohr und wird mit Wasser gekühlt.' : 'Hier kommt die verdichtete Luft in den Motor.'} Ausgebaut wird es bei Einspritzung & Luft.`, (c) => (TB(c).drall ? k(108, 10, 238, 58) : TB(c).llk === 'rohr' ? k(266, 92, 94, 96) : k(286, 100, 74, 78))],
      ['Ladeluftschlauch', 'Er führt die heiße, verdichtete Luft vom Turbo weg. Getauscht wird er bei Turbo & Abgas.', (c) => (TB(c).llk === 'rohr' ? 'M120 288V336Q120 354 138 354H180' : 'M120 288V336Q120 354 138 354H146'), { strich: 24 }],
      ['Abgasrohr zur Rückführung', 'Ein kleiner Teil vom Abgas geht hier zurück zum Saugrohr.', (c) => `M44 210V166Q44 148 62 148H${TB(c).kuehler ? 64 : 178}`, { strich: 18 }],
    ],
    abgas: [['Zylinderkopf, Auslassseite', (c) => (MB.B(c).imkopf ? 'Hier kommt das Abgas heraus, bei Vollgas glühend heiß. Der Krümmer ist in den Kopf gegossen, darum gibt es nur ein Loch.' : 'Hier kommt das Abgas heraus, bei Vollgas glühend heiß. Jeder Zylinder hat seinen eigenen Auslass.'), k(16, 20, 200, 92)]],
    kupplung: [
      ['Motorblock, Getriebeseite', 'Hier wird das Getriebe angeflanscht.', 'M0 62H84Q96 62 96 74V300L82 318H0Z'],
      ['Ölwanne', 'Darin steht das Motoröl. Zerlegt wird sie am Unterboden, unter dem Schutz.', 'M0 319H78L70 352H0Z'],
      ['Hinteres Ende der Kurbelwelle', 'Daran hängen Schwungrad und Kupplung.', o(110, 190, 20), { wenn: weg('kupplung.getriebe') }],
      [(c) => (Strang.taste(c) || Strang.einzeln(c) ? 'Zwischenwelle' : 'Kardanwelle'), 'Sie bringt die Kraft vom Getriebe nach hinten. Ausgebaut wird sie beim Antriebsstrang.', (c) => { const [x, y] = G.flansch(c); return k(x, y - 20, 85, 40); }, { wenn: (c, j) => G.laengs(c) && drin(Strang.anschluss(c))(c, j) }],
      [(c) => (G.laengs(c) ? 'Getriebeausgang' : 'Getriebe, Wellenseite'), (c) => `Das Getriebe von der anderen Seite. Hier geht ${G.laengs(c) ? 'hinten die Kardanwelle' : 'die Antriebswelle'} hinein, und rundum dichtet der Simmerring.`, o(...G.LUPE, 55), { wenn: weg('kupplung.getriebe') }],
      ...Dsg.FEST.kupplung,
    ],
    schalt: [
      ['Werkbank', 'Hier liegt das Getriebe trocken und auf Arbeitshöhe. Der Motor hängt inzwischen an der Haltebrücke.', k(0, 376, 360, 24)],
      ['Kupplungsglocke', 'In ihr sitzt am Auto die Kupplung. Ihr Rand ist mit dem Motor verschraubt, und in ihrer Rückwand stecken die vorderen Lager der Wellen.', (c) => (G.achs(c) ? 'M6 26H40V50H139V350H40V386H6Z' : zug(c, [[8, 28], [24, 28], [92, 52], [94, 52], [94, 356], [24, 382], [8, 382]]))],
    ],
    wellen: [
      ['Werkbank', 'Kleine Teile legt man hier der Reihe nach auf, so wie sie von der Welle kommen. Dann weiß man später, wie herum sie gehören.', (c) => k(0, G.GROSS(c).ein[2] + 50, 360, 10), { wenn: weg('schalt.ewelle') }],
      ['Werkbank', 'Kleine Teile legt man hier der Reihe nach auf, so wie sie von der Welle kommen. Dann weiß man später, wie herum sie gehören.', (c) => k(0, G.GROSS(c).aus[2] + 50, 360, 80), { wenn: weg('schalt.awelle') }],
      ['Böcke', 'Zwei Holzböcke mit einer Kerbe. So liegt die Welle frei und lässt sich mit einem Finger drehen.', boecke('ein'), { wenn: weg('schalt.ewelle') }],
      ['Böcke', 'Zwei Holzböcke mit einer Kerbe. So liegt die Welle frei und lässt sich mit einem Finger drehen.', boecke('aus'), { wenn: weg('schalt.awelle') }],
      [(c) => teil('schalt.ewelle').nenn(c), 'Die Zahnräder, die sich nicht abziehen lassen, sind mit der Welle aus einem Stück. Sind sie hin, braucht es eine neue Welle.', welle('ein'), { wenn: weg('schalt.ewelle'), voll: 1 }],
      [(c) => teil('schalt.awelle').nenn(c), 'Die Zahnräder, die sich nicht abziehen lassen, sind mit der Welle aus einem Stück. Sind sie hin, braucht es eine neue Welle.', welle('aus'), { wenn: weg('schalt.awelle'), voll: 1 }],
    ],
    automatik: [
      ['Motorblock, Getriebeseite', 'Hier wird das Getriebe angeflanscht. Zwei Passhülsen halten es genau mittig.', 'M-10 62H84Q96 62 96 74V300L82 318H-10Z'],
      ['Ölwanne', 'Darin steht das Motoröl. Zerlegt wird sie am Unterboden, unter dem Schutz.', 'M-10 319H78L70 352H-10Z'],
      ['Hinteres Ende der Kurbelwelle', 'Daran hängt die Mitnehmerscheibe.', o(110, 190, 20), { wenn: weg('automatik.ausbau') }],
      ['Getriebe von unten', 'Es liegt schon auf der Werkbank. Das hier ist seine Unterseite mit allem, was noch an ihr hängt.', o(...Automat.LUPE), { wenn: weg('automatik.ausbau') }],
      [(c) => (Strang.vtg(c) ? 'Weg zum Verteilergetriebe' : 'Kardanwelle'), 'Hier geht die Kraft nach hinten hinaus. Ausgebaut wird die Welle beim Antriebsstrang.', k(336, 169, 60, 40), { wenn: (c, j) => Automat.laengs(c) && drin('strang.welle')(c, j) }],
    ],
    strang: [
      ['Mitteltunnel', 'Eine Rinne im Bodenblech, von vorn bis hinten. In ihr laufen Kardanwelle und Auspuff geschützt zwischen den Sitzen.', k(124, 0, 112, 268), { wenn: (c) => !c.rahmen }],
      ['Leiterrahmen', 'Zwei dicke Stahlträger mit Querstreben. An ihnen hängen Achsen, Getriebe und Karosserie.', k(66, 0, 16, 400) + k(278, 0, 16, 400) + k(82, 236, 196, 12), { wenn: (c) => !!c.rahmen }],
      ['Werkbank', 'Das Getriebe liegt schon hier oben, mit allem, was hinten an ihm hängt.', (c) => (Strang.vordiff(c) ? k(40, 0, 224, 66) : k(Strang.einzeln(c) ? 106 : 118, 0, Strang.hebel(c) ? 142 : 124, Strang.hebel(c) ? 196 : Strang.taste(c) || Strang.zahnrad(c) ? 76 : 66)), { wenn: (c, j) => weg(c.automatik ? 'automatik.ausbau' : 'kupplung.getriebe')(c, j) }],
      ['Hinterrad rechts', 'Gearbeitet wird auf der Fahrerseite. Rechts ist alles spiegelgleich.', (c) => k(360 - Strang.RX(c) - 38, 261, 38, 122)],
      ['Hinterrad links', 'Abgenommen wird es bei der Hinterachse.', (c) => k(Strang.RX(c), 261, 38, 122), { wenn: drin('hachse.rad') }],
      ['Bremse hinten', 'Sie gehört zur Hinterachse. Beim Ausbau der Antriebswelle bleibt sie dran.', (c) => k(Strang.RX(c) - 9, 290, 10, 64) + k(360 - Strang.RX(c) - 1, 290, 10, 64)],
      ['Achsträger', 'Ein Rahmen aus Blech, an dem Differential und Lenker hängen. Er selbst sitzt in Gummi an der Karosserie.', 'M98 274H262V382H98ZM120 296V360H240V296Z', { wenn: (c) => !Strang.starr(c) && !Strang.rohrig(c) && !Strang.traegt(c) }],
      ['Hinterachsträger', 'Ein Querträger aus Blech. An ihm hängen die Lenker und vorn das Differential. Nur zwei dicke Gummitonnen verbinden ihn mit der Karosserie. Ausgebaut wird er bei der Hinterachse.', 'M60 246L132 264H228L300 246', { wenn: Strang.traegt, strich: 24 }],
      ['Rohrrahmen', 'Ein Rahmen aus Stahlrohr, an die Karosserie geschraubt. An ihm hängen die Längslenker und das Differential. Wasser läuft in die Rohre und bleibt darin stehen, darum rostet er von innen.', 'M50 234H310M118 234V378H242V234', { wenn: Strang.rohrig, strich: 18 }],
      ['Lenker der Hinterachse', 'Sie führen das Rad. Ausgebaut werden sie bei der Hinterachse.', 'M250 300L300 308M250 356L300 337M110 300L60 308M110 356L60 337', { wenn: (c) => !Strang.starr(c) && !Strang.rohrig(c) && !Strang.traegt(c), strich: 14 }],
      ['Schräglenker', 'Je ein Dreieck aus Blech führt das Rad. Seine zwei Gummilager liegen schräg hintereinander, darum heißt er so. Ausgebaut wird er bei der Hinterachse.', 'M268 258H294L310 296V340H292V318L228 290L218 274ZM92 258H66L50 296V340H68V318L132 290L142 274Z', { wenn: Strang.traegt }],
      ['Längslenker', 'Je ein Arm aus Blech führt das Rad. Zwei Gummilager halten ihn vorn am Rohrrahmen. Ausgebaut wird er bei der Hinterachse.', 'M258 244H306L312 296V340H294V310L266 262ZM102 244H54L48 296V340H66V310L94 262Z', { wenn: Strang.rohrig }],
      ['Antriebswelle hinten rechts', 'Gleich gebaut wie die linke. Gearbeitet wird auf der Fahrerseite.', k(56, 308, 86, 28), { wenn: (c) => !Strang.starr(c) }],
      ['Achsrohr', 'Ein starres Rohr von Rad zu Rad. Links ist es aufgeschnitten gezeichnet, damit man die Steckachse sieht.', (c) => k(364 - Strang.RX(c), 311, 2 * Strang.RX(c) - 368, 22), { wenn: Strang.starr }],
      ['Gehäuse vom Differential', 'Der dicke Guss in der Mitte der Achse. Er ist mit den Rohren verschweißt, heraus kommt nur, was drin steckt.', o(180, 328, 40) + k(166, 284, 28, 12), { wenn: Strang.starr, voll: 1 }],
      ['Vorderachse', 'Auch sie ist ein Rohr mit einem Differential, das sitzt ein Stück neben der Mitte. Zerlegt wird sie bei Rad und Bremse und bei der Vorderachse.', (c) => k(360 - Strang.RX(c) - 38, 0, 2 * Strang.RX(c) - 284, 24) + o(Strang.VO(c), 6, 27), { wenn: (c) => Strang.vtg(c) && !Strang.mittel(c), voll: 1 }],
      ['Vorderachse', 'Ihr Differential hängt am Motor, und zu jedem Rad geht eine eigene Welle mit zwei Gelenken. So kann jedes Vorderrad für sich federn. Ausgebaut werden die Wellen bei der Vorderachse.', (c) => k(360 - Strang.RX(c) - 38, 0, 2 * Strang.RX(c) - 284, 24) + o(Strang.VO(c), 8, 25), { wenn: Strang.mittel, voll: 1 }],
      [(c) => (c.automatik ? 'Automatikgetriebe' : 'Getriebe'), (c) => (Strang.vordiff(c) ? 'Es liegt quer unter der Haube. Ein zweites Kegelrad am vorderen Differential bringt die Kraft nach hinten hinaus. Ausgebaut wird es in seiner eigenen Baugruppe.' : 'Sein hinteres Ende. Ausgebaut wird es in seiner eigenen Baugruppe.'), (c) => (Strang.vordiff(c) ? k(52, 0, 200, 18) + k(150, 16, 60, 24) : Strang.visko(c) ? k(138, 0, 84, 5) : k(Strang.einzeln(c) ? 134 : 146, 0, 68, Strang.hebel(c) ? 122 : Strang.taste(c) || Strang.zahnrad(c) ? 74 : Strang.mittel(c) ? 62 : 54))],
      ['Abtriebswelle vom Getriebe', 'Auf ihr stecken Mitteldifferential und Viskokupplung.', k(173, 4, 14, 42), { wenn: (c, j) => Strang.imgetriebe(c) && weg('strang.visko')(c, j) }],
      ['Joch vom Ritzel', 'Eine Gabel aus Stahl auf dem kleinen Kegelrad. In ihr liegt das hintere Kreuzgelenk, gehalten von zwei Bügeln.', k(162, 266, 36, 34), { wenn: (c, j) => Strang.W(c).hinten === 'joch' && weg('strang.welle')(c, j) }],
    ],
    atrieb: [
      ['Werkbank', 'Hier liegt das Getriebe trocken und auf Arbeitshöhe. Der Motor hängt inzwischen an der Haltebrücke.', k(0, 376, 360, 24)],
      ['Getriebegehäuse', 'Hier aufgeschnitten gezeichnet. Innen hat es Nuten: In ihnen halten sich die Lamellen fest, die sich nie mitdrehen dürfen.', (c) => (Automat.quer(c) ? 'M8 28H24L92 52H352V214H350V356H142V214H92V356L24 382H8Z' : 'M8 28H24L92 98H346V294H92L24 372H8Z')],
      ['Eingangswelle', 'Sie bringt die Kraft vom Wandler zu den Kupplungen.', (c) => k(76, Automat.ACHSE(c)[0] - 10, 254, 20)],
      ['Ausgang zur Kardanwelle', 'Hinter dem letzten Planetensatz geht die Kraft hier hinaus.', (c) => k(330, Automat.ACHSE(c)[0] - 26, 28, 52), { wenn: Automat.nag }],
    ],
    trommel: [
      ['Werkbank', 'Kleine Teile legt man hier der Reihe nach auf. Bei Lamellen zählt auch die Seite: Was eingelaufen ist, bleibt, wie es war.', (c) => (Automat.nag(c) ? k(0, 322, 360, 78) : k(0, 374, 360, 26))],
      ['Kupplungstrommel', (c) => `Hier aufgeschnitten gezeichnet. ${Automat.nag(c) ? 'Von diesen dreien dreht sich jede für sich.' : 'Alle drei Kupplungen teilen sich diese eine Trommel, sie dreht mit der Eingangswelle.'} Die Stahllamellen hängen außen in ihren Nuten, die Reiblamellen innen an der Nabe.`, (c) => (Automat.nag(c) ? ['k1', 'k2', 'k3'].map((id) => k(Automat.PLATZ[id] - 52, 82, 104, 202)).join('') : k(58, 54, 244, 278) + k(166, 332, 28, 44))],
    ],
    kopf: [
      ['Schnitt durch den Motor', (c) => `So sähe der Motor aus, wenn man ihn mitten durch einen Zylinder schneidet. ${MB.B(c).gegen ? 'Einlass und Auslass liegen bei diesem Motor auf derselben Seite, hintereinander.' : 'Blau kommt die frische Luft herein, braun geht das Abgas hinaus.'}`, k(20, 178, 320, 222)],
      ['Motorblock von oben', (c) => MB.sagt.deck(c), (c) => { const K = MB.kopffeld(c); return k(K.x, K.y, K.w, K.h); }],
      ['Motorblock', (c) => `${MB.sagt.block(c)} Dunkelblau ist das Kühlwasser.`, (c) => k(96, 325, MB.unten(c) ? 218 : 168, 75)],
      ['Kolben', 'Bei 3000 Umdrehungen geht er fünfzigmal in der Sekunde auf und ab.', (c) => { const K = MB.kopffeld(c), r = MB.bohrung(K); return Zylinder.bis(K.n).map((i) => o(K.X(i - 1), K.q(.5), r)).join(''); }],
      ['Kolben mit drei Ringen', 'Die oberen zwei Ringe halten den Druck im Zylinder, der untere streift das Öl ab. Sind sie verschlissen, verbrennt der Motor Öl.', k(138, 340, 84, 60), { wenn: drin('block.kolben') }],
    ],
    heben: [
      ['Spritzwand', 'Sie trennt den Motorraum vom Innenraum und hält Lärm, Hitze und Dämpfe draußen. Alle Kabel und Leitungen gehen hier durch Gummitüllen.', k(60, 40, 240, 240)],
      ['Radhaus', 'Dahinter dreht sich das Rad. Oben auf dem Blech sitzt der Dom mit dem Federbein.', k(-10, -10, 74, 236) + k(296, -10, 74, 236)],
      ['Längsträger', 'Zwei Träger laufen links und rechts am Motor vorbei nach vorn. Auf ihnen sitzen die Motorlager. Bei einem Unfall falten sie sich zusammen und schlucken die Wucht.', k(12, 280, 64, 66) + k(284, 280, 64, 66)],
      ['Achsträger', (c) => (c.id === 'p911' ? 'Er verbindet beide Seiten. An ihm hängen die Lenker der Hinterachse.' : 'Er verbindet beide Seiten. An ihm hängen die Querlenker und meist auch das Lenkgetriebe.'), 'M70 346H290L280 372H80Z'],
      [(c) => (Kurbel.unten(c) ? 'Hubtisch' : 'Motorkran'), (c) => (Kurbel.unten(c) ? 'Der Boxer geht nach unten hinaus: Der Tisch nimmt ihn auf, dann wird das Auto darüber hochgehoben.' : 'Er zieht an zwei Ösen am Motor. Der gelbe Balken lässt sich verschieben, bis die Last genau in der Mitte hängt.'), (c) => (Kurbel.unten(c) ? k(60, 300, 240, 90) : k(108, -10, 144, 78)), { wenn: weg('heben.lager') }],
    ],
    block: [
      ['Der Motor von oben', 'So liegen die Zylinder. Links ist vorn, dort laufen Riemen oder Kette. Zerlegt wird dieser Teil beim Zylinderkopf.', k(28, 32, 304, 84), { wenn: (c) => !Kurbel.boxer(c) }],
      ['Zylinderkopf', 'Erst wenn er herunten ist, können die Kolben hinaus. Ausgebaut wird er beim Zylinderkopf.', (c) => { const g = Kurbel.plan(c); return Kurbel.boxer(c) ? k(40, g.ky - g.hoch - 24, 286, 24) + k(40, g.ky + g.hoch, 286, 24) : k(32, g.y0 - 17, 302, 17); }, { wenn: drin('kopf.kopf') }],
      ['Ölwanne', 'Unter ihr liegen die Pleuellager. Ausgebaut wird sie bei „Ölwanne & Filter“.', (c) => { const g = Kurbel.plan(c), u = g.ky + g.r * .55, t = g.ky + g.r + 12; return `M28 ${u}H338V${u + 8}L324 ${t + 26}Q320 ${t + 32} 310 ${t + 32}H56Q46 ${t + 32} 42 ${t + 26}L28 ${u + 8}Z`; }, { wenn: (c, j) => !Kurbel.boxer(c) && drin('oel.wanne')(c, j) }],
      ['Motorständer', 'Hier ist der Motor angeschraubt. Er lässt sich um die eigene Achse drehen, so kommt man von oben und von unten dran.', k(340, -10, 30, 420), { wenn: weg('heben.motor') }],
    ],
    pleuel: [['Der Rand vom Kolben, vergrößert', 'So sieht er im Schnitt aus. In den oberen zwei Nuten sitzen die Verdichtungsringe, in der unteren der Ölabstreifring. Durch die Bohrung dahinter läuft das abgestreifte Öl zurück in die Wanne.', o(284, 262, 68)]],
    hv: [['Gehäuse der Hochvoltbatterie', 'Es schützt die Module vor Wasser, Schmutz und Stößen.', k(20, 60, 320, 290)]],
    sich: [
      ['Fußraum', 'Teppich und Verkleidung. Der Kasten sitzt links unter dem Armaturenbrett.', k(0, 300, 360, 100)],
      ['Sicherungsträger', 'Leere Steckplätze gehören meist zu Extras, die dieses Auto nicht hat.', k(6, 6, 348, 292)],
      ['Lenkrad und Lenksäule', 'Die Säule geht durch die Spritzwand hinunter zum Lenkgetriebe.', 'M-20 420A150 150 0 0 1 120 312', { strich: 26 }],
      ['Bremspedal', (c) => (c.sbc ? 'Es ist hier vor allem ein Schalter. Wie fest es sich anfühlt, macht eine Feder.' : `Es drückt über eine Stange auf ${c.hydropneu ? 'das Bremsventil' : teile('hydr', c).some((t) => t.id === 'bkv') ? 'den Bremskraftverstärker' : 'den Hauptzylinder'}.`), 'M260 304H277V354L300 366H326V395H260Z'],
    ],
    leucht: [
      [(c) => (c.pritsche ? 'Bordwand' : 'Seitenteil'), (c) => (c.pritsche ? 'Die Außenwand der Ladefläche. Sie ist mit dem Boden der Wanne verschweißt.' : 'Der hintere Kotflügel. Er ist mit der Karosserie verschweißt.'), k(0, 0, 360, 400)],
      [(c) => Aufsicht.artKlappe(c), 'Schloss und Kabel sitzen darin.', (c) => (geo(c).h ? 'M158 -5H365V405H158Z' : 'M274 -5H365V286H274Z'), { wenn: drin('karo.klappe') }],
      ['Offenes Heck', (c) => `${Aufsicht.artKlappe(c)} auf der Werkbank. Was darin steckt, liegt jetzt auch dort: ${geo(c).h ? 'Schloss, Kennzeichenlampe und Kabel' : 'Schloss und Kabel'}.`, (c) => (geo(c).h ? 'M158 -5H365V405H158Z' : 'M274 -5H365V286H274Z'), { wenn: weg('karo.klappe') }],
      ['Öffnung im Blech', 'Hier sitzt die Rückleuchte. Ihre Dichtung hält das Wasser draußen.', (c) => k(...geo(c).loch)],
      ['Kennzeichen', 'Im Dunkeln muss es beleuchtet und auf 20 Meter lesbar sein.', (c) => k(geo(c).tafel[0] - 6, geo(c).tafel[1] - 6, 184, 72), { wenn: (c, j) => !geo(c).h || !j.raus.includes('karo.klappe') }],
    ],
    karov: [
      ['Karosserie', 'Dach, Säulen und Schweller sind miteinander verschweißt.', (c) => k(-10, -c.H - 5, c.L + 20, c.H + 10), vorn],
      ['Unterboden', UNTERBODEN, (c) => k(50, -27 - Karo.masse(c).hub, c.L - 100, 13), { lage: vorn.lage }],
      ['Trittbrett', `${TRITT} Ausgebaut wird es bei der Karosserie hinten.`, (c) => CarArt.anbauten(c).tritt, { lage: vorn.lage, wenn: kaefer(drin('karoh.tritt')) }],
      ['Rand für den Kotflügel', KOTFLRAND, (c) => CarArt.anbauten(c, 1).kotfl, { ...vorn, wenn: frei(weg('karov.kotfl')) }],
      ['Stoßdämpfer', 'Er bremst das Schwingen der Federung. Ausgebaut wird er bei der Vorderachse.', (c) => { const x = Karo.masse(c).xf; return `M${x - 16} -66L${x - 3} ${-c.R - 3}`; }, { lage: vorn.lage, strich: 9, wenn: kaefer((c, j) => weg('karov.kotfl')(c, j) && drin('fahrwerk.federbein')(c, j)) }],
      ['Rohre der Vorderachse', 'Darin liegen die Drehstäbe quer unter dem Auto. Sie sind hier die Federn.', (c) => { const x = Karo.masse(c).xf; return o(x - 16, -39, 8) + o(x - 16, -25, 8); }, { lage: vorn.lage, voll: 1, wenn: kaefer((c, j) => weg('karov.kotfl')(c, j) && weg('rad.rad')(c, j)) }],
      ['Schwinge vorn', 'Sie sitzt hinter dem Rad am Rahmen und trägt es nach vorn. Zerlegt wird sie bei der Vorderachse.', (c) => { const x = Karo.masse(c).xf; return `M${x + 38} -31L${x} ${-c.R}`; }, { lage: vorn.lage, strich: 12, wenn: ente(weg('karov.kotfl')) }],
      ['Dachreling', 'Sie ist unter dem Dachhimmel verschraubt und trägt den Dachträger.', (c) => `M${c.rails[0]} ${4 - c.H}H${c.rails[1]}`, { lage: vorn.lage, strich: 17, wenn: (c) => c.rails }],
      ['Scheiben', (c) => (schlicht(c) ? 'Die Frontscheibe steckt in einem Rahmen aus Gummi, geklebt ist nichts.' : 'Die Frontscheibe ist eingeklebt und macht die Karosserie steifer.'), (c) => CarArt.path(c.glass), { lage: vorn.lage }],
      [(c) => teil('karo.haube').nenn(c), (c) => { const r = rand(teil('karo.haube').nenn(c)); return `Zum Schrauben reicht es, ${r === 'seinen' ? 'ihn' : 'sie'} aufzustellen. Von der Seite sieht man nur ${r} Rand.`; }, (c) => Karo.masse(c).keil, vorn],
      ['Scheinwerfer', 'Er wird bei Batterie & Licht ausgebaut.', (c) => kiste(Karo.masse(c).lv), { lage: vorn.lage, wenn: drin('strom.scheinwerfer') }],
      ['Vorderrad', 'Es kommt bei Rad & Bremse vorn herunter.', (c) => o(Karo.masse(c).xf, -c.R, c.R), { lage: vorn.lage, wenn: drin('rad.rad') }],
      [(c) => (c.ente ? 'Radnabe' : 'Bremse'), (c) => (c.ente ? 'Eine Bremse sucht man hier vergeblich, sie sitzt innen am Getriebe.' : 'Zerlegt wird sie bei Rad & Bremse vorn.'), (c) => o(Karo.masse(c).xf, -c.R, 13), { lage: vorn.lage, wenn: weg('rad.rad') }],
    ],
    karoh: [
      ['Karosserie', 'Dach und Säulen sind miteinander verschweißt.', (c) => k(-10, -c.H - 5, c.L + 20, c.H + 10), hinten],
      ['Unterboden', UNTERBODEN, (c) => k(50, -27 - Karo.masse(c).hub, c.L - 100, 13), { lage: hinten.lage }],
      ['Rand für den Kotflügel', KOTFLRAND, (c) => CarArt.anbauten(c, 1).kotflh, { ...hinten, wenn: frei(weg('karoh.kotflh')) }],
      ['Federstrebe', 'Eine Platte aus Federstahl. Vorn sitzt sie auf dem Drehstab, hinten trägt sie das Rad.', (c) => { const x = Karo.masse(c).xr; return `M${x - 46} ${-c.R - 4}L${x - 8} ${-c.R}`; }, { lage: hinten.lage, strich: 10, wenn: kaefer(weg('karoh.kotflh')) }],
      ['Schwinge hinten', 'Sie sitzt vor dem Rad am Rahmen und zieht es hinter sich her. Zerlegt wird sie bei der Hinterachse.', (c) => { const x = Karo.masse(c).xr; return `M${x - 38} -31L${x} ${-c.R}`; }, { lage: hinten.lage, strich: 12, wenn: ente(weg('karoh.kotflh')) }],
      ['Stoßdämpfer', 'Er bremst das Schwingen der Federung. Ausgebaut wird er bei der Hinterachse.', (c) => { const x = Karo.masse(c).xr; return `M${x + 16} -66L${x + 4} ${-c.R - 3}`; }, { lage: hinten.lage, strich: 9, wenn: kaefer((c, j) => weg('karoh.kotflh')(c, j) && drin('hachse.daempfer')(c, j)) }],
      ['Dachreling', 'Sie ist unter dem Dachhimmel verschraubt und trägt den Dachträger.', (c) => `M${c.rails[0]} ${4 - c.H}H${c.rails[1]}`, { lage: hinten.lage, strich: 17, wenn: (c) => c.rails }],
      ['Scheiben', (c) => (schlicht(c) ? 'Die hinteren Scheiben stecken in Gummi, die in der Tür läuft in einer Schiene.' : 'Die hinteren Scheiben sind eingeklebt oder laufen in der Tür.'), (c) => CarArt.path(c.glass), { lage: hinten.lage }],
      [(c) => Aufsicht.artKlappe(c), (c) => `Von der Seite sieht man nur ${rand(Aufsicht.artKlappe(c))} Rand.`, (c) => Karo.masse(c).sklappe, hinten],
      ['Rückleuchte', (c) => `Sie hat ihre eigene Baugruppe mit ${motordeckel(c) ? 'dem Motordeckel' : Aufsicht.artKlappe(c) === 'Hecktür' ? 'der Hecktür' : 'der Heckklappe'}.`, (c) => kiste(Karo.masse(c).lh), { lage: hinten.lage, wenn: drin('leucht.glas') }],
      ['Hinterrad', 'Beim Bremsen drückt das Gewicht nach vorn, darum sind die Bremsen hinten kleiner.', (c) => o(Karo.masse(c).xr, -c.R, c.R), { lage: hinten.lage, wenn: drin('hachse.rad') }],
      ['Bremstrommel', 'Zerlegt wird sie bei der Trommelbremse hinten.', (c) => o(Karo.masse(c).xr, -c.R, 13), { lage: hinten.lage, wenn: (c, j) => Trommel.hat(c) && weg('hachse.rad')(c, j) }],
      ['Reserverad', 'Es hängt an der Hecktür und ist schwer. Darum schlagen deren Scharniere mit den Jahren aus.', (c) => k(c.reserve[0] - 12, -c.reserve[1] - c.reserve[2], 22, c.reserve[2] * 2), { lage: hinten.lage, wenn: (c) => c.reserve }],
    ],
    tuerin: [
      ['Hohlraum der Tür', 'Regen rinnt an der Scheibe vorbei hier herein. Unten sind Löcher, durch die er wieder hinausläuft.', () => Tuer.LOCH],
      ['Fensterrahmen', 'Er gehört zum Türblech. Innen läuft die Scheibe in einer Führung.', (c) => Tuer.FENSTER(c), { strich: 21, vor: 'schloss', wenn: (c) => !Tuer.rahmenlos(c) }],
      ['Seitenaufprallschutz', 'Ein Rohr aus hochfestem Stahl. Kracht es von der Seite, hält es dagegen.', 'M60 306L268 214', { strich: 24, wenn: (c) => !schlicht(c) }],
      ['Türsäule', 'Hier hängt die Tür am Auto.', 'M346 -5H365V405H346Q338 405 338 390V240L346 196Z', { vor: 'schloss' }],
      ['Türblech', 'Durch die große Öffnung kommst du an alles, was in der Tür steckt.', () => `M14 150H326V370Q326 390 306 390H36Q14 390 14 368Z${Tuer.LOCH}`, { vor: 'schloss' }],
      ['Türscharniere', 'Sie tragen die ganze Tür.', `${k(320, 172, 22, 22)}${k(320, 348, 22, 22)}`, { vor: 'schloss' }],
    ],
    hydr: [
      ['Radhaus', (c) => (motorlos(c) ? 'Darunter dreht sich das Vorderrad.' : 'Dahinter liegt der Motorraum, darunter dreht sich das Vorderrad.'), 'M-4 292H110Q148 292 160 318L172 404H-4Z'],
      ['Bremsscheibe und Sattel', 'Zerlegt werden sie bei Rad & Bremse vorn.', `${o(30, 376, 74)}M88 336q34 -4 36 22v46H86Z`],
      ['Teppich', 'Darunter liegt das Bodenblech.', 'M270 326H364V404H262Z'],
      ['Armaturenbrett', 'Darunter sind die Pedale aufgehängt.', 'M262 -4H364V64Q312 80 276 58Z'],
      ['Spritzwand', trennt, 'M226 -4H242V246L280 326H364V340H270L226 254Z'],
      ['Bremsleitungen', 'Rohre aus Stahl. Rosten sie durch, ist der Druck weg.', 'M82 188V214Q82 226 94 226H160Q172 226 172 238V262M116 188V204Q116 210 124 210H180Q192 210 192 222V262M160 300H146Q140 300 140 308M212 282H226M212 298H226', { strich: 15 }],
      [(c) => (c.sbc ? 'Hydraulikeinheit' : Abs.hat(c) ? 'ABS-Block' : 'Verteiler'), (c) => (c.sbc ? 'Sie bremst mit dem Druck aus ihrem Speicher, dein Fuß gibt nur den Befehl. Zerlegt wird sie bei der elektrischen Bremse.' : Abs.hat(c) ? 'Blockiert ein Rad, lässt er dort den Druck kurz nach, viele Male in der Sekunde.' : 'Hier teilen sich die Leitungen zu den Rädern auf. ABS hat dieses Auto keines.'), k(150, 262, 62, 54), { wenn: (c) => !Abs.block(c) }],
      ['Druckstange', (c) => (c.sbc ? 'Sie geht vom Pedal durch die Spritzwand in die Pedaleinheit und spannt dort eine Feder.' : c.hydropneu ? 'Sie geht vom Pedal durch die Spritzwand und drückt dort auf ein Ventil. Kraft braucht das kaum.' : 'Sie geht vom Pedal durch die Spritzwand und schiebt den Kolben im Verstärker.'), 'M240 170H299', { strich: 20 }],
      ['Bremspedal', (c) => (c.sbc ? 'Es ist hier vor allem ein Schalter. Wie fest es sich anfühlt, macht eine Feder.' : c.hydropneu ? 'Es bewegt sich nur ein paar Millimeter. Wer von einem anderen Auto kommt, bremst damit beim ersten Mal viel zu stark.' : 'Ein Hebel: Er macht aus deiner Fußkraft das Drei- bis Vierfache.'), 'M238 84H304V104L314 190L300 290L296 318L268 312L282 270L296 190L286 106H238Z'],
    ],
    laden: [
      ['Garage beim Kunden', 'Hier hängen Zählerkasten und Wallbox, nicht bei dir in der Werkstatt.', 'M0 0H360V142H0Z'],
      ['Leitung zur Wallbox', 'Fünf Adern laufen darin: drei Phasen, der Neutralleiter und der grüngelbe Schutzleiter.', 'M62 104V120H300V104', { strich: 16 }],
      [(c) => (EAntrieb.W(c).bug ? 'Nase vom Auto' : 'Seitenteil hinten links'), (c) => (EAntrieb.W(c).bug ? 'Bei diesem Auto sitzt die Ladedose ganz vorn, hinter dem Logo.' : 'Bei diesem Auto sitzt die Ladedose hinten links, neben der Rückleuchte.'), 'M0 142H360V322H0Z'],
      ['Fach für die Ladedose', 'Ein Kasten aus Kunststoff. Regen läuft unten durch ein Loch wieder ins Freie.', (c) => k(66, 172, 120, EAntrieb.W(c).ccs ? 144 : 118)],
      [(c) => (EAntrieb.W(c).bug ? 'Motorraum' : 'Unter der Rückbank'), (c) => (EAntrieb.W(c).bug ? 'Von der Dose sind es nur ein paar Handbreit bis hierher. Die Leitung ist darum kurz.' : 'Hier liegt alles direkt auf der großen Batterie, trocken und gut geschützt.'), 'M0 322H360V400H0Z'],
    ],
    eantr: [
      ['Achsträger', (c) => `Ein Rahmen unter dem ${c.heck ? 'Heck' : 'Vorderwagen'}. Der ganze Antrieb hängt in Gummilagern daran, damit man ihn innen nicht hört.`, (c) => (EAntrieb.W(c).kohlen ? k(-4, 364, 368, 22) : k(-4, 40, 368, 20) + k(-4, 360, 368, 22))],
      ['Zweite Antriebswelle', 'Sie geht zum anderen Rad und ist genauso gebaut wie die erste.', (c, j) => { const y = EAntrieb.ORT[c.id].welle[1]; return `M-4 ${y}H${drin('eantr.motor')(c, j) ? 170 : EAntrieb.W(c).kohlen ? 50 : 30}`; }, { strich: 24 }],
      ['Kühlschlauch', 'Das Wasser kommt vom Kühler, läuft durch Ladegerät, Umrichter und Motor und wieder zurück.', (c, j) => `M42 322Q6 280 10 150T56 70${drin('eantr.motor')(c, j) ? 'M78 322Q104 306 100 270' : ''}`, { strich: 20, wenn: (c) => !!EAntrieb.W(c).pumpe }],
      ['Untersetzung, herausgezeichnet', 'Der Antrieb liegt auf der Werkbank. Hier siehst du die Stelle, an der die Antriebswelle hineingeht.', o(286, 330, 66), { wenn: weg('eantr.motor') }],
    ],
    emotor: [
      ['Gehäuse', (c) => `Aluminium, hier aufgeschnitten gezeichnet. ${EAntrieb.W(c).kohlen ? 'In der Wand läuft Kühlwasser rund um den Ständer.' : 'Gekühlt wird innen, mit dem Öl der Untersetzung.'}`, 'M46 60H216V96H340V108H226V88H58V96H46ZM46 204H58V212H200V236H216V364H340V352H228V232L216 200H46Z'],
      ['Ständer mit Wicklungen', 'Drei Phasen, auf viele Kupferspulen verteilt. Er ist fest ins Gehäuse geschrumpft und kommt nur mit ihm heraus.', k(68, 58, 138, 32) + k(68, 174, 138, 32)],
    ],
    luft: [
      [(c) => (motorlos(c) ? 'Vorderwagen' : 'Motorraum'), 'Hinter der Spritzwand beginnt der Innenraum.', 'M-4 96H92V404H-4Z'],
      ['Teppich', 'Darunter liegt das Bodenblech.', 'M92 340H364V404H92Z'],
      ['Frontscheibe', 'Warme, trockene Luft hält sie innen frei.', 'M100 -8H250L130 92H96Z'],
      ['Spritzwand', trennt, 'M84 96H98V326H364V342H84Z'],
      ['Windlauf', 'Durch das Gitter vor der Scheibe saugt die Lüftung frische Luft an.', 'M-4 62Q40 56 92 74L132 92V104H96Q50 84 -4 88Z'],
      ['Armaturenbrett mit Luftkanal', 'Klappen darin verteilen die Luft auf Scheibe, Gesicht und Füße.', 'M126 92Q200 70 276 82Q344 96 350 158V262Q346 296 322 306V340H300Q312 200 288 128Q190 104 126 108Z'],
      ['Gehäuse der Lüftung', 'Die Pfeile zeigen den Weg der Luft. Sie muss an allem vorbei, was hier sitzt.', 'M104 118H186Q198 118 200 132V146H288Q304 146 304 162V304Q304 320 288 320H206Q192 320 186 304V286H122Q104 286 104 268Z'],
      ['Umluftklappe', 'Hier in der Lupe. Sie sitzt hinter dem Handschuhfach und lässt entweder Luft von draußen oder Luft aus dem Auto zum Gebläse.', k(252, 354, 104, 40), { wenn: Normal.umluft }],
      ['Leitungen der Klimaanlage', 'Durch die eine kommt flüssiges Kältemittel zum Verdampfer, durch die andere geht es als kaltes Gas zurück.', 'M84 262H-6M84 275H-6', { strich: 13, wenn: Kabine.klima }],
      ['Rohre zum Heizungskühler', 'Hinter der Spritzwand wird aus den beiden Schläuchen Rohr. Hier gibt es keine Schelle, die undicht werden könnte.', 'M98 296H188M98 313H188', { strich: 13, wenn: Heizung.hat }],
      ['Trennwand', 'Sie hält die kalte Luft vom Heizungskühler fern. Nur durch die Öffnung darüber kommt sie hin.', 'M254 206V312', { strich: 9, wenn: Heizung.klappe }],
      ['Weg für kalte Luft', 'Steht die Temperaturklappe unten, geht die Luft hier vorbei, über den Heizungskühler hinweg.', 'M254 148H292V171H262Z', { wenn: Heizung.klappe }],
      ['Leitungen der Klimaanlage', 'Dieses Auto heizt elektrisch. Hier fließt Kältemittel zum Verdampfer und zurück.', 'M84 312H60Q46 312 46 328V404M84 296H40Q26 296 26 312V404', { strich: 15, wenn: E }],
    ],
    glas: [
      ['Dachkante und Säulen', (c) => (schlicht(c) ? 'Sie rahmen die Scheibe ein und tragen bei einem Überschlag das Dach. Geklebt ist hier nichts, die Scheibe steckt in einem Gummi.' : 'Sie rahmen die Scheibe ein und tragen bei einem Überschlag das Dach. Die Scheibe hilft ihnen dabei, darum muss sie überall fest kleben.'), (c) => Scheibe.schale(c) + Scheibe.umriss(c, -9)],
      ['Kasten unter der Scheibe', 'Alles Wasser von der Scheibe rinnt hier herein. Dahinter saugt auch die Lüftung ihre Luft an.', (c) => { const b = Scheibe.FORM[c.id][3], w = Scheibe.FORM[c.id][5]; return `M6 ${b + 8}Q180 ${b + w * 2 + 18} 354 ${b + 8}V318Q180 330 6 318Z`; }],
      ['Dichtung der Haube', (c) => (motorlos(c) ? 'Sie hält Regen und Staub aus dem Kofferraum heraus.' : 'Sie hält Dampf und Gestank vom Motor aus der Lüftung heraus.'), 'M20 320Q180 333 340 320', { strich: 13 }],
      [(c) => (motorlos(c) ? 'Kofferraum vorn' : 'Motorraum'), (c) => (motorlos(c) ? 'Hier liegt kein Motor.' : 'Von oben siehst du ihn unter „Zerlegen“ als ganzes Bild.'), 'M24 328Q180 341 336 328V404H24Z'],
      ['Behälter fürs Wischwasser', 'Eine kleine Pumpe drückt das Wasser von hier zu den Düsen.', k(284, 348, 48, 56), { wenn: (c) => !motorlos(c) }],
      ['Kotflügel', 'Beide werden im Reiter „Karosserie“ abgebaut.', (c) => { const b = Scheibe.FORM[c.id][3] + 4; return `M-6 ${b}L20 ${b + 8}Q26 300 24 330L18 404H-6ZM366 ${b}L340 ${b + 8}Q334 300 336 330L342 404H366Z`; }],
      ['Innenraum', 'Leg eine Decke darüber, sonst rieseln die Splitter in alle Ritzen.', (c) => Scheibe.umriss(c, 7), { wenn: weg('glas.frontscheibe') }],
      ['Lenkrad', 'Es sitzt gut einen Drittelmeter neben der Mitte vom Auto. Abgenommen wird es bei der Lenkung.', (c) => o(Scheibe.lenkx, Scheibe.FORM[c.id][3] - 40, 40), { wenn: weg('glas.frontscheibe') }],
    ],
  };

  /** Käfer, RX-8, Trabant, Ente und Smart haben für viele Baugruppen ihre eigene Tafel (kaeferfest.js, wankelfest.js, trabantfest.js, entefest.js, smartfest.js), alle anderen Autos teilen sich die hier */
  const tafel = (sid, c) => (Kaefer.luft(c) && Kaefer.FEST[sid]) || (Wankel.wankel(c) && Wankel.FEST[sid]) || (c.zweitakt && Trabant.FEST[sid]) || (c.ente && Ente.FEST[sid]) || (Civic.hat(c) && Civic.FEST[sid]) || (c.boden && Smart.FEST[sid]) || (Raeder.ist(c) && Raeder.FEST[sid]) || FEST[sid] || [];
  let nr = 0; const wort = (x, c) => (typeof x === 'function' ? x(c) : x);
  /** Flächen einer Baugruppe als SVG. vor = '' für alles, was ganz hinten liegt, sonst vor welchem Teil */
  function flaechen(sid, c, j, vor, an) {
    return tafel(sid, c).map(([name, , d, w = {}], i) => {
      if ((wort(w.vor, c) || '') !== vor || (w.wenn && !w.wenn(c, j))) return '';
      const u = w.rand ? `fe${++nr}` : '', p = `<path class="flaeche neben ${w.strich ? 'linie' : ''} ${an === `${sid}.${i}` ? 'an' : ''}" fill-rule="${w.voll ? 'nonzero' : 'evenodd'}" d="${typeof d === 'function' ? d(c, j) : d}" ${w.strich ? `style="fill:none;stroke-width:${w.strich};pointer-events:stroke;stroke-linecap:round"` : ''} ${u ? `clip-path="url(#${u})"` : ''} data-a="erklaer" data-id="${sid}.${i}" role="button" aria-label="${wort(name, c)}"/>`;
      return w.lage ? `<g transform="${w.lage(c)}">${u ? `<clipPath id="${u}"><path d="${w.rand(c)}"/></clipPath>` : ''}${p}</g>` : p;
    }).join('');
  }
  /** Name und Text zu einer angetippten Fläche */
  const sagt = (id, c) => { const [s, i] = String(id).split('.'), f = tafel(s, c)[i]; return f && [wort(f[0], c), wort(f[1], c)]; };

  window.Fest = { FEST, tafel, flaechen, sagt };
})();
