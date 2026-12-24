/* Die Aufträge: allein oder gemeinsam einen Topf nach Vorlage drehen. Neue nur hinten anhängen, die Sterne hängen an der Nummer.
   form: Außenradien von unten nach oben in cm, h: Höhe. ton: Größe des Batzens, batzen: sein Radius und seine Höhe.
   griffe: so viele hat man allein. sterne: Deckung in Prozent für 1, 2, 3 Sterne.
   weich: Festigkeit am Anfang (1 = normal). kopf: die Vorlage verschwindet beim ersten Griff.
   griffe und sterne kommen aus test/auftraege.js, nach jeder Änderung an der Physik neu rechnen. */
(() => {
  const T = typeof module !== 'undefined' ? require('./topf.js').Topf : window.Topf;
  const AUFTRAEGE = [
    { name: 'Hundenapf', wer: 'Dackel Waldi', sagt: 'Wuff. Flach, sonst komm ich nicht ran.', form: [6.6, 7.2, 7.8, 8.2], h: 6 },
    { name: 'Häferl', wer: 'Oma Hedi', sagt: 'Für den Malzkaffee, aber ein großes!', form: [5.2, 5.2, 5.2, 5.2], h: 10.5 },
    { name: 'Müslischale', wer: 'Student Kevin', sagt: 'Es gibt heut Müsli. Wie immer.', form: [5.4, 7.2, 8.6, 9.4], h: 6.5 },
    { name: 'Bierkrug', wer: 'Wirt Schorsch', sagt: 'Ein Maß ist ein Maß!', form: [5.8, 5.5, 5.2, 5], h: 14 },
    { name: 'Blumentopf', wer: 'Kaktus Karl', sagt: 'Ich brauch Platz für die Füße.', form: [4.8, 5.8, 6.8, 7.8], h: 9.5 },
    { name: 'Eierbecher', wer: 'Ei Egon', sagt: 'Aber für mein großes Ich, gell?', form: [5.5, 4.5, 3.7, 4.7, 5.7], h: 8.6 },
    { name: 'Schmalztopf', wer: 'Fleischhauer Franz', sagt: 'Rund wie ich.', form: [5.4, 7.2, 7.8, 7.2, 5.6], h: 9 },
    { name: 'Vase', wer: 'Frau Rosa', sagt: 'Für eine einzelne, sehr lange Rose.', form: [4.8, 4.6, 4, 3.3, 3], h: 12.8 },
    { name: 'Suppentopf', wer: 'Koch Gulasch-Gerd', sagt: 'Zwölf Leute, eine Suppe.', form: [6.1, 7.6, 8, 7.8, 7.4], h: 8.7, ton: 430 },
    { name: 'Tulpe', wer: 'Holländer Piet', sagt: 'Oben ein bissl offen, wie ich.', form: [5.2, 6.2, 5.8, 5.4, 6.6], h: 12 },
    { name: 'Obstteller', wer: 'Papagei Coco', sagt: 'Breiter! Breiter! Breiter!', form: [6, 8, 10, 11.4], h: 5 },
    { name: 'Bowling-Kegel', wer: 'Kegelklub', sagt: 'Der alte ist umgefallen.', form: [4.5, 5.6, 5.2, 3.5, 3, 3.3], h: 13.2 },
    { name: 'Spardose', wer: 'Schwein Rosi', sagt: 'Bitte nicht zu ähnlich.', form: [5.1, 7.2, 7.8, 6.7, 4, 2.8], h: 10.1 },
    { name: 'Regentonne', wer: 'Gärtner Moos', sagt: 'Für sehr kleinen Regen.', form: [5.7, 6.4, 6.6, 6.4, 5.7], h: 13, ton: 450 },
    { name: 'Eieruhr', wer: 'Koch Gulasch-Gerd', sagt: 'Fünf Minuten, keine sechs!', form: [5.6, 4.6, 3.1, 3, 4.2, 5.2], h: 11, batzen: [4.4, 9] },
    { name: 'Weicher Krug', wer: 'Wirt Schorsch', sagt: 'Der Ton ist vom Kübel ganz unten.', form: [5.8, 6.4, 6, 5.2, 5], h: 11, weich: 0.62 },
    { name: 'Teekanne', wer: 'Miss Marmelade', sagt: 'Schnabel mach ich selber dran.', form: [4.6, 6.7, 7.2, 6.3, 4.3, 3.8], h: 8.4, ton: 430 },
    { name: 'Vase aus dem Kopf', wer: 'Professor Vergiss', sagt: 'Die Zeichnung? Die hatte ich eben noch!', form: [5, 5.8, 6, 5, 4.2, 4.8], h: 12.5, kopf: true },
    { name: 'Turm von Pisa', wer: 'Tourist Toni', sagt: 'Aber ein gerader, bitte.', form: [5.2, 4.8, 4.6, 4.5, 4.5], h: 16, batzen: [4.2, 9], ton: 420 },
    { name: 'Sektglas', wer: 'Oma Hedi', sagt: 'Man gönnt sich ja sonst nichts.', form: [5.4, 3.6, 3, 3.6, 4.4, 4.6], h: 12, batzen: [4, 9] },
    { name: 'Badewanne', wer: 'Ente Quentin', sagt: 'Ich will drin schwimmen.', form: [6.8, 9.2, 10, 10.4], h: 7.5, ton: 470 },
    { name: 'Butterweich', wer: 'Fleischhauer Franz', sagt: 'Eile! Er zerrinnt mir in der Hand.', form: [5.5, 6.8, 7.4, 6.6, 5.5], h: 9.1, weich: 0.55 },
    { name: 'Glocke', wer: 'Pfarrer Bimmel', sagt: 'Kopfüber, aus dem Gedächtnis.', form: [4.2, 4.5, 4.9, 5.6, 7.2], h: 10.5, batzen: [4.4, 8], kopf: true },
    { name: 'Meisterstück', wer: 'Die Innung', sagt: 'Bauch, Hals und Lippe. Dann reden wir weiter.', form: [4.6, 7.1, 7.4, 5.2, 3.3, 3.3, 4.6], h: 12.3, ton: 430 },
  ];
  // [griffe, 1 Stern, 2 Sterne, 3 Sterne] je Auftrag, aus test/auftraege.js
  const ZAHLEN = [
    [7, 78, 87, 93], [8, 78, 87, 93], [10, 78, 87, 93], [8, 78, 87, 93], [8, 78, 87, 93], [8, 78, 87, 93],
    [7, 76, 85, 91], [15, 76, 85, 91], [10, 78, 87, 93], [9, 78, 87, 93], [12, 78, 87, 93], [11, 77, 86, 92],
    [15, 76, 85, 91], [8, 77, 86, 92], [6, 66, 75, 81], [7, 78, 87, 93], [7, 76, 85, 91], [8, 78, 87, 93],
    [8, 78, 87, 93], [6, 68, 77, 83], [16, 78, 87, 93], [6, 76, 85, 91], [8, 78, 87, 93], [11, 76, 85, 91],
  ];

  const misch = (a, f) => { const x = f * (a.length - 1), i = Math.min(a.length - 2, Math.floor(x)), u = x - i, p = a[Math.max(0, i - 1)], q = a[i], r = a[i + 1], s = a[Math.min(a.length - 1, i + 2)];
    return 0.5 * (2 * q + (r - p) * u + (2 * p - 5 * q + 4 * r - s) * u * u + (3 * q - p - 3 * r + s) * u * u * u); };
  /** Zielumriss eines Auftrags */
  const ziel = (a) => ({ h: a.h, r: Array.from({ length: 30 }, (_, i) => misch(a.form, (i + 0.5) / 30)) });
  const start = (a) => { const t = T.neu(a.ton || 380, ...(a.batzen || [5, 7])); t.fest = a.weich || 1; return t; };

  /* Zu mehrt hat jede Hand nur eine Richtung. h: hoch und runter, b: breit und schmal, w: nur weiter, e: nur enger */
  const HAENDE = [null, ['*'], ['h', 'b'], ['h', 'w', 'e'], ['h', 'w', 'h', 'e'], ['h', 'w', 'h', 'e', 'b'], ['h', 'w', 'e', 'h', 'w', 'e']];
  const HAND = { '*': 'alles', h: 'hoch und runter', b: 'breit und schmal', w: 'nur weiter', e: 'nur enger' };
  const darf = (hand, dr, dz) => (hand === '*' ? true : hand === 'h' ? !dr : !dz && (hand === 'b' || (hand === 'w' ? dr > 0 : dr < 0)));
  const griffe = (a, n) => (n === 1 ? a.griffe : Math.ceil(a.griffe * 1.5) + 2);
  const nass = (n) => (n === 1 ? 0.975 : 0.985);

  AUFTRAEGE.forEach((a, i) => { a.nr = i; const z = ZAHLEN[i] || [12, 80, 87, 92]; a.griffe = z[0]; a.sterne = z.slice(1); });
  /** Auftrag des Tages: eine Mischung aus zwei Vorlagen, für alle am selben Tag gleich */
  function heute(tag) {
    const z = T.zufall(tag * 13 + 5), a = AUFTRAEGE[Math.floor(z() * 20)], b = AUFTRAEGE[Math.floor(z() * 20)], f = 0.35 + 0.3 * z();
    const wer = AUFTRAEGE[Math.floor(z() * 24)].wer;
    return { nr: -1, name: 'Topf des Tages', wer, sagt: 'Heute muss es genau der sein.', h: a.h + (b.h - a.h) * f, ton: Math.round((a.ton || 380) * (1 - f) + (b.ton || 380) * f),
      form: Array.from({ length: 7 }, (_, i) => misch(a.form, i / 6 * 0.999) * (1 - f) + misch(b.form, i / 6 * 0.999) * f), griffe: Math.round((a.griffe + b.griffe) / 2) + 1, sterne: [80, 87, 92] };
  }

  const Auftraege = { liste: AUFTRAEGE, ziel, start, HAENDE, HAND, darf, griffe, nass, heute };
  if (typeof module !== 'undefined') module.exports = { Auftraege }; else window.Auftraege = Auftraege;
})();
