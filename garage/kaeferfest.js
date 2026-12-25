/* Was am Käfer bleibt, wenn man schraubt: Schilder für alles, was in seinen Bildern festsitzt.
   Seine Bilder sehen ganz anders aus als die der übrigen Autos. Für diese Baugruppen gilt darum nur seine eigene Tafel, die allgemeine in fest.js bleibt außen vor.
   Aufbau wie dort: Kaefer.FEST.baugruppe = [Name, Text, Fläche, { wenn, vor, strich, voll }] */
(() => {
  const A = Achsen, G = (sid, name) => A.FEST[sid].find((e) => e[0] === name), linie = (a, b) => `M${A.s(a)}L${A.s(b)}`;
  const k = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}Z`, o = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
  /** Dasselbe Rechteck links und rechts von der Mitte */
  const zwei = (x, y, w, h) => k(x, y, w, h) + k(360 - x - w, y, w, h);
  const weg = (key) => (c, j) => !!(j && j.raus && j.raus.includes(key)), drin = (key) => (c, j) => !weg(key)(c, j);
  const [LX, LY] = A.LR, KW = Kaefer.KURBEL, ZV = Kaefer.ZV, SW = [214, 300];

  // ---------- Texte, die in mehreren Bildern vorkommen ----------
  const GEHAEUSE = 'Zwei Hälften aus einer leichten Magnesiumlegierung, in der Mitte zusammengeschraubt. Eine Ölwanne gibt es nicht, das Öl steht unten im Gehäuse.';
  const ZYLINDER = 'Vier einzelne Rohre aus Grauguss, jedes mit eigenen Rippen rundherum. Kühlwasser gibt es nicht, die Rippen geben ihre Hitze an die Luft vom Gebläse ab. Ausgebaut werden sie bei „Kolben & Kurbelwelle“.';
  const KOPF = 'Aluminium mit Rippen, je ein Kopf für zwei Zylinder. Links sitzen Zylinder 3 und 4, rechts 1 und 2. Ausgebaut wird er beim Zylinderkopf.';
  const DECKEL = 'Darunter arbeiten die Kipphebel. Ein Bügel aus Federstahl hält den Deckel, ganz ohne Schrauben.';
  const TUNNEL = 'Das Rückgrat vom Käfer: ein Kasten aus Blech, der vom Rahmenkopf bis zum Getriebe läuft. In ihm gleiten die Seile für Kupplung, Gas, Heizung und Handbremse nach hinten.';
  const KOPFRAHMEN = 'Das vordere Ende vom Rahmen. An ihm hängt die ganze Vorderachse mit vier Schrauben. Rostet er durch, ist das bei jedem Käfer eine teure Sache.';
  const ACHSROHRE = 'Zwei Rohre quer unter dem Auto. In jedem steckt ein Bündel aus flachen Federstäben, das links und rechts verdreht wird, wenn ein Rad einfedert. Andere Federn hat die Vorderachse nicht.';
  const KURBELLENKER = 'Zwei kurze Arme übereinander. Sie stecken auf den Federstäben und führen das Rad. Ausgebaut werden sie bei der Vorderachse.';
  const DREHSTABROHR = 'Es liegt quer unter dem Auto. In ihm stecken die Drehstäbe, das sind die Federn der Hinterachse.';
  const STOESSELROHRE = 'In jedem läuft eine Stößelstange vom Gehäuse zum Kopf. Durch dieselben Rohre rinnt das Öl wieder zurück. Heraus kommen sie beim Zylinderkopf.';
  const GETRIEBE = 'Es sitzt vor dem Motor und enthält auch das Differential. Motor und Getriebe halten mit nur vier Schrauben aneinander.';

  // ---------- Umrisse, die der Zeichnung folgen ----------
  const kotfluegel = (c) => `M${A.bogen(-12, c.R + 5, 1.72, -.32)}L262 262V84Q262 22 208 18H88Q36 20 28 56Z`, WAND = 'M28 56Q36 20 88 18H208Q262 22 262 84V146H366V-6H28Z';
  const kreis = (u, r) => A.kreisweg(u, r), gx = A.p([57, 0, 0])[0];
  const TURM = [[15, 16, -12], [27, 16, -12], [27, 16, 12], [26, 16, 36], [18, 16, 36], [15, 16, 12]].map((q, i) => `${i ? 'L' : 'M'}${A.s(q)}`).join('') + 'Z';
  const RAHMENKOPF = `M${A.s([46, 6, 12])}H372V${A.p([46, 6, -12])[1]}H${A.p([46, 6, 0])[0]}Z`;
  const KASTENRAND = 'M264 82Q264 62 284 62H326Q344 62 344 84V316Q344 338 326 338H284Q264 338 264 318Z', RUMPF = 'M130 262L146 246H214L230 262V340L212 362H148L130 340Z', UNTEN = 'M126 92L140 76H220L234 92V300L220 316H140L126 300Z';
  const REIHEN = zwei(70, 104, 46, 84) + zwei(70, 204, 46, 84), ROHRE = [124, 144, 248, 268].map((y) => zwei(68, y - 5, 60, 10)).join('');
  /** Beim Ölsieb ist derselbe Motor von unten größer gezeichnet */
  const naeher = { lage: () => 'translate(-144 -124) scale(1.8 1.6)' };

  Kaefer.FEST = {
    rad: [
      ['Radhaus', 'Die Innenseite vom Kotflügel. Beim Käfer ist jeder Kotflügel nur angeschraubt, das Blech dahinter gehört zur Karosserie.', 'M-5 40H365V120Q300 70 180 70T-5 130Z'],
      ['Kurbellenker', KURBELLENKER, 'M-6 172L60 186V214L-6 208ZM-6 250L60 236V262L-6 286Z'],
      ['Ankerblech', 'Eine Platte aus Stahlblech, fest am Achsschenkel. An ihr hängt alles, was in der Trommel arbeitet. Durch die zwei Löcher unten kommt man mit dem Schraubendreher an die Stellräder, ohne die Trommel abzunehmen.', o(180, 212, 134)],
      ['Loch für den Radzylinder', 'Hinter dem Blech kommt hier der Bremsschlauch an. Durch die zwei kleinen Löcher gehen die Schrauben.', o(180, 116, 13), { wenn: weg('rad.radzyl') }],
      ['Achszapfen', 'Er gehört zum Achsschenkel und dreht sich nicht. Auf ihm läuft die Trommel in zwei Kegelrollenlagern. Links ist er hohl: Durch ihn geht die Welle zum Tacho.', o(180, 212, 34)],
    ],
    bremst: Trommel.FEST,
    fahrwerk: [
      ['Radhaus', 'Die Innenseite vom Kotflügel. Beim Käfer ist jeder Kotflügel nur angeschraubt.', kotfluegel],
      ['Vorderwagen', 'Blech der Karosserie, hier aufgeschnitten gezeichnet. Dahinter ist beim Käfer kein Motor, sondern der Kofferraum mit Tank und Reserverad.', WAND],
      ['Stabilisator', 'Eine Drehstange quer unter dem Auto. Klemmen halten sie an den beiden unteren Kurbellenkern. Sie sorgt dafür, dass sich das Auto in der Kurve weniger neigt.', linie([20, 24, -6], [66, 24, -6]), { strich: 18 }],
      ['Seitenteil der Vorderachse', 'Es hält die beiden Achsrohre zusammen. Oben ist der Stoßdämpfer daran festgeschraubt.', TURM],
      ['Achsrohre', ACHSROHRE, linie([18, 16, 8], [95, 16, 8]) + linie([18, 16, -7], [95, 16, -7]), { strich: 26 }],
      ['Rahmenkopf', KOPFRAHMEN, RAHMENKOPF],
      G('fahrwerk', 'Vorderrad'),
      ['Bremse vorn', 'Eine Trommelbremse, hier von innen gesehen. Zerlegt wird sie bei „Rad & Bremse vorn“.', kreis(4, 14) + kreis(-1, 12.5), { voll: 1 }],
      ['Achsschenkel', 'An ihm sitzen Achszapfen und Bremse. Beim Lenken schwenkt er um die beiden Traggelenke, eines oben und eines unten.', G('fahrwerk', 'Achsschenkel')[2]],
      ['Spurstange', 'Eine Stange mit Gewinde. Dreht man sie, wird sie länger oder kürzer, und das Rad schwenkt.', linie([25, -14, -3], [92, -17, 3]), { strich: 24, vor: 'spur', wenn: drin('lenkung.axial') }],
    ],
    lenkung: [
      ['Innenraum', 'Oben beginnt die Frontscheibe, unten sind die Pedale.', k(-6, -6, 372, 200)],
      ['Armaturenbrett', 'Nur Blech, lackiert wie das Auto. Durch die Schlitze klingt der Lautsprecher, die Knöpfe schalten Licht und Wischer.', 'M-6 26Q180 6 366 26V150Q180 160 -6 150Z'],
      ['Rundinstrument', 'Der einzige Zeiger im Käfer zeigt das Tempo. Darum herum sitzen Tankuhr und Kontrolllampen. Angetrieben wird der Tacho vom linken Vorderrad.', o(LX, 52, 31)],
      ['Handschuhfach', 'Hat mit der Lenkung nichts zu tun.', k(258, 42, 92, 62)],
      ['Stirnwand', 'Sie trennt den Innenraum vom Vorderwagen. Die Lenksäule geht durch ein abgedichtetes Loch.', k(-6, 178, 372, 50)],
      ['Lenksäule', 'Sie bringt die Drehung vom Lenkrad nach unten. Bei einem Aufprall schiebt sie sich zusammen.', `M${LX} ${LY + 4}L126 176L127 190`, { strich: 32 }],
      ['Achsrohre', ACHSROHRE, 'M52 278H308M52 352H308', { strich: 26 }],
      ['Seitenteil der Vorderachse', 'Es hält die beiden Achsrohre zusammen. Oben ist der Stoßdämpfer daran festgeschraubt.', zwei(44, 246, 16, 126)],
      ['Rahmenkopf', KOPFRAHMEN, 'M166 258H236L246 278V352L236 372H166L156 352V278Z'],
      ['Vorderrad', 'Es kommt bei „Rad & Bremse vorn“ herunter.', k(-14, 246, 44, 136), { wenn: drin('rad.rad') }],
      ['Rechtes Vorderrad', 'Gearbeitet wird links, rechts geht alles genauso.', k(330, 246, 44, 136)],
      ['Achsschenkel', 'An seinem Hebel zieht die Spurstange, und er schwenkt mit dem Rad.', 'M30 284h10l8 14v32l-8 14h-10ZM330 284h-10l-8 14v32l8 14h10Z'],
      ['Spurstangenkopf', 'Ein Kugelgelenk am Ende der Spurstange. Es wird bei der Vorderachse gewechselt.', o(58, 314, 12) + o(302, 314, 12), { wenn: drin('fahrwerk.spur') }],
    ],
    hachse: [
      ['Radhaus hinten', 'Die Innenseite vom Kotflügel. Steine und Salz schlagen hier dauernd dagegen. Beim Käfer ist jeder Kotflügel nur angeschraubt.', kotfluegel],
      ['Karosserie hinten', 'Blech, hier aufgeschnitten gezeichnet. Dahinter liegen Rückbank und Batterie.', WAND],
      ['Drehstabrohr', DREHSTABROHR, linie([22, 42, 2], [90, 42, 2]) + `M${A.s([20, 42, 2])}h.1`, { strich: 44 }],
      ['Getriebe', GETRIEBE, `M${gx + 4} 186Q${gx + 12} 176 ${gx + 26} 176H372V338H${gx + 30}Q${gx + 8} 336 ${gx + 4} 318Z`],
      ['Gelenk der Achse', 'Hier schwenkt das Achsrohr am Getriebe auf und ab. Weil es nur dieses eine Gelenk gibt, kippt das Rad beim Einfedern mit. So eine Achse heißt Pendelachse.', o(gx + 8, 254, 31)],
      ['Achsrohr', 'In ihm dreht sich die Achswelle im Öl vom Getriebe. Es schwenkt am Getriebe auf und ab, und das Rad sitzt fest an seinem Ende.', linie([9, 0, 0], [54, 0, .5]), { strich: 36, vor: 'daempfer' }],
      ['Bremse hinten', 'Eine Trommelbremse. Innen drücken zwei Backen nach außen, auch wenn man die Handbremse zieht. Zerlegt wird sie bei „Trommelbremse hinten“.', kreis(4, 14) + kreis(-1, 12.5), { voll: 1, vor: 'daempfer' }],
    ],
    motor: [
      ['Heizbirne', 'In ihr läuft das heiße Auspuffrohr. Luft vom Gebläse streicht daran vorbei und heizt den Innenraum. Zerlegt wird sie bei „Auspuff & Heizung“.', k(20, 4, 252, 28) + k(20, 368, 252, 28)],
      ['Zylinderkopf mit Ventildeckel', KOPF, k(40, 34, 218, 66) + k(40, 300, 218, 66)],
      ['Motorgehäuse', GEHAEUSE, k(40, 148, 224, 104)],
      ['Luftleitblech', 'Es hält die Luft vom Gebläse dicht an den Rippen der Zylinder. Fehlt es, bläst sie ins Leere, und der Motor wird zu heiß. In die runden Löcher drückt sich der Gummi vom Kerzenstecker.', 'M44 98H254L262 108V142L254 152H44ZM44 248H254L262 258V292L254 302H44Z'],
      ['Untere Riemenscheibe', 'Sie sitzt auf der Kurbelwelle und treibt den Keilriemen. Hier ist beim Käfer hinten. Abgenommen wird sie bei „Gebläse & Keilriemen“.', k(4, 158, 20, 84) + k(24, 192, 16, 16), { voll: 1 }],
      ['Träger der Lichtmaschine', 'Ein Bock aus Guss, fest auf dem Motorgehäuse. In seiner Wanne liegt sonst die Lichtmaschine.', 'M52 176H132L140 186V214L132 224H52Z', { wenn: weg('geblaese.lima') }],
      ['Lichtmaschine', 'Auf ihrer Welle sitzt im Gebläsekasten auch das Lüfterrad. Ausgebaut wird sie bei „Gebläse & Keilriemen“.', k(28, 177, 118, 46), { wenn: drin('geblaese.lima') }],
      ['Öleinfüllstutzen', 'Hier kommen die zweieinhalb Liter Motoröl hinein.', k(44, 232, 30, 26) + o(59, 245, 15), { voll: 1 }],
      ['Gebläsekasten', 'Er steht quer über dem Motor, von oben sieht man nur seine Kante. Darin dreht sich das Lüfterrad. Abgenommen wird er bei „Gebläse & Keilriemen“.', KASTENRAND, { wenn: drin('geblaese.kasten') }],
      ['Getriebeglocke', 'Mit vier Schrauben hängt der ganze Motor am Getriebe. Einen eigenen Halter hat er nicht.', k(262, 90, 76, 220), { wenn: weg('geblaese.kasten') }],
    ],
    geblaese: [
      ['Zylinder', ZYLINDER, zwei(60, 260, 70, 66), { wenn: drin('kopf.kopf') }],
      ['Zylinderkopf', KOPF, zwei(28, 256, 34, 74), { wenn: drin('kopf.kopf') }],
      ['Ventildeckel', DECKEL, zwei(8, 262, 22, 62), { wenn: drin('kopf.kopf') }],
      ['Auspuffrohre', 'Sie kommen hinten aus den Köpfen und münden in den Auspufftopf.', 'M308 330Q312 362 292 372M52 330Q48 362 68 372', { strich: 20, wenn: drin('kopf.kopf') }],
      ['Motorgehäuse', `${GEHAEUSE} Die Fuge zwischen den Hälften ist zugleich die Marke für die Zündung.`, RUMPF],
      ['Ende der Kurbelwelle', 'Hier sitzt sonst die untere Riemenscheibe. Sie treibt über den Keilriemen Lichtmaschine und Lüfterrad an.', o(...KW, 20), { wenn: weg('geblaese.kscheibe') }],
      ['Träger der Lichtmaschine', 'Ein Bock aus Guss, fest auf dem Motorgehäuse. Oben liegt die Lichtmaschine in einer Wanne und wird von einem Band gehalten.', 'M160 246H200L206 196H154Z'],
      ['Öleinfüllstutzen', 'Hier kommen die zweieinhalb Liter Motoröl hinein.', `M208 225L212 247Q244 246 254 220L234 210Q228 224 208 225Z${o(247, 208, 16)}`, { voll: 1 }],
      ['Auspufftopf', 'Er sammelt das Abgas aller vier Zylinder und dämpft den Lärm. Abgenommen wird er bei „Auspuff & Heizung“.', k(30, 368, 300, 30), { wenn: drin('heizung.topf') }],
    ],
    heizung: [
      ['Drehstabrohr', DREHSTABROHR, zwei(-6, 20, 116, 20)],
      ['Getriebe', GETRIEBE, 'M96 -6H264L250 66H110Z'],
      ['Rahmengabel', 'Zwei Arme am hinteren Ende vom Rahmen. Zwischen ihnen hängt das Getriebe in Gummilagern, und hinten daran der Motor.', 'M112 -6H132L122 74H100ZM248 -6H228L238 74H260Z'],
      ['Ventildeckel', DECKEL, zwei(18, 104, 26, 186)],
      ['Zylinderkopf', KOPF, zwei(42, 98, 30, 198)],
      ['Zylinder', ZYLINDER, REIHEN],
      ['Stößelrohre', STOESSELROHRE, ROHRE, { wenn: drin('kopf.rohre') }],
      ['Motorgehäuse', GEHAEUSE, UNTEN],
      ['Deckel vom Ölsieb', 'Er kommt bei „Ölsieb & Ölpumpe“ herunter.', o(180, 206, 35)],
    ],
    oel: [
      ['Zylinder', ZYLINDER, REIHEN, naeher],
      ['Stößelrohre', STOESSELROHRE, ROHRE, { ...naeher, wenn: drin('kopf.rohre') }],
      ['Motorgehäuse', GEHAEUSE, UNTEN, naeher],
      ['Öffnung vom Ölsieb', 'Hier sitzt sonst das Sieb mit seinem Deckel. Aus dem Rohr in der Mitte holt sich die Pumpe das Öl.', o(180, 206, 78), { wenn: weg('oel.sieb') }],
      ['Öffnung der Ölpumpe', 'Die Pumpe steckt hinten im Gehäuse. Das Ende der Nockenwelle greift in sie hinein und dreht sie.', o(180, 352, 27), { wenn: weg('oel.pumpe') }],
      ['Bohrung vom Überdruckventil', 'In ihr gleiten Kolben und Feder.', o(102, 330, 17), { wenn: weg('oel.regler') }],
    ],
    kopf: [
      ['Schnitt durch den Motor', 'So sähe der Motor aus, wenn man ihn mitten durch einen Zylinder schneidet und die Hälfte aufrecht hinstellt. Im Auto liegt der Zylinder flach. Blau kommt die frische Luft herein, braun geht das Abgas hinaus.', k(20, 178, 320, 222)],
      ['Zylinder von der Kopfseite', 'Jeder Zylinder ist ein eigenes Rohr aus Grauguss mit quadratischen Rippen. Der Kopf wird auf zwei davon gepresst, lange Stehbolzen ziehen alles gegen das Gehäuse.', (c) => { const K = Motorbau.kopffeld(c); return k(K.x, K.y, K.w, K.h); }],
      ['Zylinder mit Kühlrippen', 'Kühlwasser gibt es nicht. Die Rippen geben ihre Hitze an die Luft vom Gebläse ab.', k(96, 325, 168, 75)],
      ['Kolben', 'Bei 3000 Umdrehungen geht er fünfzigmal in der Sekunde hin und her.', (c) => { const K = Motorbau.kopffeld(c), r = Motorbau.bohrung(K); return Zylinder.bis(K.n).map((i) => o(K.X(i - 1), K.q(.5), r)).join(''); }],
      ['Kolben mit drei Ringen', 'Die oberen zwei Ringe halten den Druck im Zylinder, der untere streift das Öl ab. Sind sie verschlissen, verbrennt der Motor Öl.', k(138, 340, 84, 60), { wenn: drin('block.kolben') }],
    ],
    kupplung: [
      ['Motorgehäuse', 'Der Motor von der Seite. Beim Käfer kommt er mitsamt der Kupplung nach hinten heraus, das Getriebe bleibt im Auto.', 'M-10 62H84Q96 62 96 74V300L84 312H-10Z'],
      ['Ende der Kurbelwelle', 'Daran sitzt das Schwungrad. Vier Passstifte und eine einzige große Hohlschraube halten es.', o(110, 190, 20), { wenn: weg('heben.motor') }],
    ],
    heben: [
      ['Hinterrad', 'Das Auto steht hinten hoch auf Böcken, damit der Motor darunter durchpasst.', zwei(2, 252, 46, 126)],
      ['Motorraum', 'Hinter diesem Blech sitzt man auf der Rückbank.', 'M66 -6H294V262H66Z'],
      ['Getriebeglocke', 'Das Getriebe bleibt im Auto. Aus der Mitte schaut seine Welle, auf ihr steckt sonst die Kupplungsscheibe. In die vier Löcher am Rand gehören die Schrauben vom Motor.', o(180, 188, 72), { wenn: weg('heben.motor') }],
      ['Rangierwagenheber', 'Auf seinem Teller liegt der Motor beim Ablassen. Er trägt das ganze Gewicht, rund hundert Kilo.', 'M130 326H230V342L220 350L236 366L250 396H110L124 366L140 350L130 342Z'],
      ['Schlussblech', 'Es schließt den Motorraum hinten ab. Der Motordeckel darüber ist schon offen.', 'M52 -10H308Q318 60 314 132Q312 200 306 238Q180 268 54 238Q48 200 46 132Q42 60 52 -10ZM104 14Q180 3 256 14L269 187Q180 207 91 187Z', { vor: 'kabel' }],
      ['Kotflügel hinten', 'Beim Käfer ist jeder Kotflügel nur angeschraubt. Abgebaut werden sie im Reiter „Karosserie“.', 'M-10 90Q34 88 50 140Q62 200 58 262Q28 282 -10 278ZM370 90Q326 88 310 140Q298 200 302 262Q332 282 370 278Z', { vor: 'kabel' }],
      ['Rückleuchte', 'Sie hat ihre eigene Baugruppe.', o(20, 164, 21) + o(340, 164, 21), { vor: 'kabel' }],
    ],
    strom: [
      ['Boden unter der Rückbank', 'Hier ist Platz für Batterie und Spannungsregler. Wird es feucht, rostet zuerst die Stelle unter der Batterie.', k(-6, 20, 372, 202)],
      ['Seitenwand', 'Blech der Karosserie. An ihr sitzt der Spannungsregler.', 'M-6 20H112L126 222H-6Z'],
      ['Mitteltunnel', TUNNEL, 'M150 40H198L208 222H140Z'],
      ['Rückbank', 'Sie ist hochgeklappt. Innen hat sie Federn aus Stahl, und die liegen genau über der Batterie.', 'M-6 -6H366V26Q180 46 -6 26Z'],
      ['Kotflügel vorn links', 'Beim Käfer sitzt der Scheinwerfer im Kotflügel. Abgebaut wird der im Reiter „Karosserie“.', 'M34 404Q34 268 140 236Q262 206 334 256Q374 288 374 404Z'],
      ['Lampentopf', 'Ein Topf aus Blech, von hinten in den Kotflügel geschweißt. Steht Wasser darin, rostet er von innen durch.', o(...SW, 58)],
      ['Stoßstange', 'Sie sitzt auf zwei Haltern aus Stahl. Der vordere Blinker steckt bei diesem Baujahr in ihr.', k(-14, 372, 388, 25)],
    ],
    hydr: [
      ['Kofferraum vorn', 'Beim Käfer liegt der Motor hinten. Hier vorn sind Tank, Reserverad und Gepäck.', 'M-6 -6H224V214L230 232L196 250L176 236H-6Z'],
      ['Tank', 'Er liegt ganz vorn im Auto. Eine Leitung im Mitteltunnel bringt das Benzin nach hinten zur Pumpe am Motor.', 'M-6 70Q60 40 128 62L150 84L142 196Q80 226 -6 204Z'],
      ['Radhaus', 'Blech der Karosserie. Darunter dreht sich das linke Vorderrad.', 'M-6 236H176L196 250H226V404H-6Z'],
      ['Trommelbremse vorn', 'Zerlegt wird sie bei „Rad & Bremse vorn“.', `${o(30, 376, 80)}M100 344v26h22v-26Z`, { voll: 1 }],
      ['Fußraum', 'Hier stehen Kupplung, Bremse und Gas nebeneinander.', 'M240 -6H366V336H292L240 196Z'],
      ['Teppich', 'Darunter liegt das Bodenblech.', 'M282 350H366V404H270Z'],
      ['Armaturenbrett', 'An ihm hängt beim Käfer kein Pedal, sie stehen alle auf dem Boden.', 'M262 -4H366V52Q314 70 276 46Z'],
      ['Rahmenkopf', KOPFRAHMEN, 'M226 218L280 350L268 404H226Z'],
      ['Stirnwand', 'Sie trennt den Vorderwagen vom Innenraum. Vorn ist der Hauptzylinder daran festgeschraubt.', 'M224 -4H240V196L292 336H366V350H280L224 214Z'],
      ['Bremsleitungen', 'Rohre aus Stahl. Rosten sie durch, ist der Druck weg.', 'M164 306H150Q140 306 140 298M204 304V328Q204 338 216 338H232', { strich: 15 }],
      ['Druckstange', 'Sie geht vom Pedal durch die Stirnwand und schiebt die Kolben im Hauptzylinder. Einen Bremskraftverstärker hat der Käfer nicht, die ganze Kraft kommt vom Fuß.', 'M242 288H304', { strich: 18 }],
      ['Bremspedal', 'Ein Hebel: Er macht aus deiner Fußkraft ein Mehrfaches. Beim Käfer steht er auf dem Boden und schwenkt unten um einen Bolzen.', 'M300 326Q314 262 284 208', { strich: 30 }],
    ],
    sich: [
      ['Fußraum', 'Teppich und Verkleidung. Der Kasten sitzt links unter dem Armaturenbrett.', k(0, 300, 360, 100)],
      ['Sicherungsträger', 'Zwölf Sicherungen für das ganze Auto. Jede ist ein kleiner Stab mit einem Streifen aus Blech, zwei Zungen aus Federblech klemmen sie fest.', k(6, 6, 348, 292)],
      ['Lenkrad und Lenksäule', 'Die Säule geht durch die Stirnwand hinunter zum Lenkgetriebe.', 'M-20 420A150 150 0 0 1 120 312', { strich: 26 }],
      ['Bremspedal', 'Es steht auf dem Boden und drückt über eine Stange direkt auf den Hauptzylinder. Einen Bremskraftverstärker gibt es nicht.', 'M258 314H320V342H304Q316 372 310 404H290Q296 372 282 342H258Z'],
    ],
    leucht: [
      ['Schlussblech', 'Es verbindet hinten die beiden Seiten und ist mit der Karosserie verschweißt.', k(0, 0, 360, 400)],
      ['Kotflügel hinten', 'Er ist nur angeschraubt. Die Rückleuchte sitzt an ihm und nicht an der Karosserie. Ausgebaut wird er bei der Karosserie hinten.', `${Elektrik.KEDER}H-5V-5Z`, { wenn: drin('karoh.kotflh') }],
      ['Radkasten', 'Der Kotflügel ist ab, und mit ihm der Platz für die Rückleuchte. Hier hängen nur noch die Kabel.', `${Elektrik.KEDER}H-5V-5Z`, { wenn: weg('karoh.kotflh') }],
      ['Keder', 'Ein Band aus Kunststoff zwischen Kotflügel und Karosserie. Ohne ihn reibt Blech auf Blech, und dort beginnt der Rost.', Elektrik.KEDER, { strich: 18, wenn: drin('karoh.kotflh') }],
      ['Öffnung im Kotflügel', 'Hier sitzt die Rückleuchte. Ihre Dichtung hält das Wasser draußen.', (c) => k(...Elektrik.geo(c).loch), { wenn: drin('karoh.kotflh') }],
      ['Motordeckel', 'Schloss und Kennzeichenlampe sitzen darin.', Elektrik.MOTORDECKEL, { wenn: drin('karo.klappe') }],
      ['Motorraum', 'Der Motordeckel liegt auf der Werkbank, mit Schloss und Kennzeichenlampe. Dahinter steht der Kasten vom Gebläse.', Elektrik.MOTORDECKEL, { wenn: weg('karo.klappe') }],
      ['Kennzeichen', 'Im Dunkeln muss es beleuchtet und auf 20 Meter lesbar sein.', k(240, 166, 120, 72), { wenn: drin('karo.klappe') }],
      ['Stoßstange hinten', 'Ausgebaut wird sie bei der Karosserie hinten.', k(0, 374, 360, 26), { wenn: drin('karoh.stossh') }],
    ],
    zvert: [
      ['Kabel zur Zündspule', 'Es kommt von Klemme 1 der Spule. Über die Kontakte geht der Strom von hier an Masse.', `M-6 ${ZV[1]}H40`, { strich: 22 }],
      ['Verteilergehäuse', 'Unten greift seine Welle in ein Zahnrad auf der Kurbelwelle. Dreht man das ganze Gehäuse, wandert der Zündzeitpunkt.', o(...ZV, 130)],
      ['Grundplatte', 'Auf ihr sitzen die Kontakte. Die Unterdruckdose kann sie ein Stück verdrehen.', o(...ZV, 110)],
      ['Kerbe für Zylinder 1', 'Zeigt der Verteilerfinger genau hierher, ist Zylinder 1 an der Reihe.', `M${ZV[0] - 62} ${ZV[1] - 112}l-6 -12`, { strich: 20 }],
      ['Klammern der Kappe', 'Zwei Spangen aus Federblech. Sie halten die Verteilerkappe.', k(ZV[0] - 135, ZV[1] - 16, 14, 32) + k(ZV[0] + 121, ZV[1] - 16, 14, 32)],
    ],
    vergas: [
      ['Werkbank', 'Hier ist es hell und sauber. In einem Vergaser zählt jedes Staubkorn.', k(-10, 342, 380, 70)],
      ['Vergasergehäuse', 'Zinkdruckguss, hier aufgeschnitten gezeichnet. So sieht man das Becken links und den Luftschacht rechts.', `M60 158H262V322L246 336H76L60 322Z${k(56, 330, 210, 12)}`, { voll: 1 }],
      ['Schwimmerkammer', 'Ein kleiner Vorrat Benzin. Der Schwimmer sorgt dafür, dass es immer gleich hoch steht.', k(74, 158, 76, 128)],
      ['Luftschacht', 'Durch ihn saugt der Motor seine Luft. An der engen Stelle strömt sie am schnellsten, dort sinkt der Druck, und das zieht das Benzin aus dem Röhrchen.', 'M174 158H242V206Q226 224 242 246V336H174V246Q190 224 174 206Z'],
      ['Benzinkanäle', 'Feine Bohrungen im Guss. Der eine führt zum Röhrchen in der engen Stelle, der andere nach unten zum Leerlauf.', 'M150 268H162V212H186M162 268V306H176', { strich: 13 }],
    ],
  };
})();
