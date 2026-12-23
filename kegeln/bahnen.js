/* Die Bahnen: was sie mit der Kugel machen. Wie sie aussehen, steht in zeichnen.js.
   x: quer, d: Weg ab der Wurflinie, t: Sekunden. Alles hängt nur von x, d und t ab, nie vom Zufall.
   Felder (alle freiwillig):
     h(x, d, t)      Höhe des Bodens            hole(x, d)     true: hier ist kein Boden
     mu(x, d)        Reibung der Kugel          belt(x, d, t)  [vx, vd] der Bodenoberfläche
     push(x, d, t)   [ax, ad] Schub auf die Kugel
     posts(t)        [{ x, d, r, h, e, kick, vx }]  runde Hindernisse, vx = Eigentempo quer
     bar(t)          { x, d, y, a, len, r, w }  Stange, die sich um ihr Ende dreht
     deck(t)         { a, w } der ganze Kegelplatz dreht sich um seine Mitte
     hop(t, row)     Höhe der stehenden Kegel   roll(t)        Schräglage der ganzen Bahn */
(function (root) {
  'use strict';
  const W = 1.4, smooth = (a, b, v) => { const u = Math.max(0, Math.min(1, (v - a) / (b - a))); return u * u * (3 - 2 * u); };
  const hill = (d, c, w) => Math.abs(d - c) < w ? (1 + Math.cos(Math.PI * (d - c) / w)) / 2 : 0;
  const fade = d => smooth(1.5, 4.5, d) * (1 - smooth(12, 14.6, d));
  const onDisc = (x, d) => x * x + (d - PLATTE.d) ** 2 < PLATTE.r ** 2 && Math.abs(x) < W;
  const MOLES = [[-0.75, 5.5, 0], [0.7, 7.2, 2.1], [-0.15, 9, 4.2], [-0.95, 11, 1.2], [0.6, 12.4, 3.3]];

  const PLATTE = { d: 8.6, r: 1.35, w: 2.6 }, PLANETEN = [[-2, 5.5, 2.6], [2, 9, 3], [-2, 12.4, 2.6]];
  const zug = t => -3.4 + ((t % 5.2 + 5.2) % 5.2) * 3.4;

  const BAHNEN = [
    { id: 'stamm', name: 'Stammtisch', hint: 'Ganz normal. Genieß es, so lang es geht.' },
    { id: 'rinne', name: 'Regenrinne', hint: 'Die Bahn ist rund. Die Kugel schaukelt hin und her.', h: (x, d) => 0.3 * (x / W) ** 2 * fade(d) },
    { id: 'kamel', name: 'Kamelritt', hint: 'Drei Buckel, alle schief. Zu schnell heißt: abheben.', h: (x, d) => (0.17 * (1 + 0.5 * x / W) * hill(d, 4.6, 1.8) + 0.23 * (1 - 0.5 * x / W) * hill(d, 8.4, 1.9) + 0.28 * (1 + 0.5 * x / W) * hill(d, 12.2, 1.9)) },
    { id: 'karussell', name: 'Karussell', hint: 'Die Kegel fahren im Kreis. Warte auf eine gute Lücke.', deck: t => ({ a: t * 0.8, w: 0.8 }) },
    { id: 'foen', name: 'Föhnwelle', hint: 'Seifige Bahn, und der Föhn wechselt die Seite.', mu: () => 0.012, push: (x, d, t) => [d > 4.5 && d < 11.5 ? 1.5 * Math.max(-1, Math.min(1, 3 * Math.sin(t * 0.9))) : 0, 0] },
    { id: 'wurst', name: 'Bratwurst', hint: 'Die Wurst dreht ihre Runden. Wirf, wenn sie wegschwenkt.', bar: t => ({ x: -1.75, d: 8.5, y: 0.36, a: t * 1.5, len: 2.7, r: 0.21, w: 1.5 }) },
    { id: 'schanze', name: 'Badewanne', hint: 'Über die Schanze springen. Zu lahm, und es macht platsch.', h: (x, d) => d <= 9 ? 0.8 * smooth(4.6, 10.4, d) : 0, hole: (x, d) => d > 9 && d < 12.4 },
    { id: 'pilze', name: 'Schwammerl', hint: 'Die Pilze federn. Such dir einen Weg durch, vielleicht mit Drall.', posts: () => [[-1, 5.5], [1, 7.5], [-0.6, 10], [1, 12.5]].map(([x, d]) => ({ x, d, r: 0.26, h: 0.9, e: 0.85, kick: 1.3 })) },
    { id: 'koffer', name: 'Kofferband', hint: 'Drei Bänder ziehen seitlich. Schau auf die Pfeile.', mu: (x, d) => d > 3 && d < 13.4 ? 0.3 : 0.075, belt: (x, d) => [d > 3 && d < 6 ? 3.6 : d > 6.8 && d < 9.8 ? -3.6 : d > 10.6 && d < 13.4 ? 3.6 : 0, 0] },
    { id: 'floh', name: 'Flohzirkus', hint: 'Die Kegel hüpfen. Triff sie, wenn sie unten sind.', hop: (t, row) => { const u = ((t - row * 0.05) % 2 + 2) % 2 / 0.9; return u < 1 ? 4.4 * u * (1 - u) : 0; } },
    { id: 'maulwurf', name: 'Maulwürfe', hint: 'Mal ist die Bahn frei, mal schaut wer raus.', posts: t => MOLES.map(([x, d, k]) => ({ x, d, r: 0.29, h: 0.75 * smooth(0, 0.55, Math.sin(t * 1.25 + k)) - 0.02, e: 0.55, kick: 0 })) },
    { id: 'platte', name: 'Plattenspieler', hint: 'Die Scheibe dreht deine Kugel vom Kurs. Tempo hilft.', mu: (x, d) => onDisc(x, d) ? 0.3 : 0.075, belt: (x, d) => onDisc(x, d) ? [PLATTE.w * (PLATTE.d - d), PLATTE.w * x] : [0, 0] },
    { id: 'alm', name: 'Almabtrieb', hint: 'Kühe haben Vorrang. Roll an ihnen vorbei.', posts: t => [[6, 0], [11, 2.4]].map(([d, k]) => ({ x: 1.1 * Math.sin(t * 0.75 + k), d, r: 0.34, h: 1, e: 0.5, kick: 0.3, vx: 0.825 * Math.cos(t * 0.75 + k) })) },
    { id: 'zug', name: 'Bahnübergang', hint: 'Der Zug kommt oft. Wirf, sobald er durch ist.', posts: t => [0, 1, 2, 3].map(i => { const x = zug(t) - i * 0.95; return { x, d: 9, r: 0.43, h: Math.abs(x) < 3 ? 0.9 : 0, e: 0.4, kick: 0.6, vx: 3.4 }; }) },
    { id: 'weltall', name: 'Weltall', hint: 'Drei Planeten ziehen die Kugel zu sich.', mu: () => 0.04, push: (x, d) => { let a = 0, b = 0; for (const [px, pd, k] of PLANETEN) { const dx = px - x, dd = pd - d, f = k * Math.exp(-(dx * dx + dd * dd) / 3.2) / Math.hypot(dx, dd, 0.3); a += f * dx * 1.6; b += f * dd * 0.5; } return [a, b]; } },
    { id: 'geister', name: 'Geisterbahn', hint: 'Finster! Nur im Blitz siehst du, wie sich die Kegel drehen.', deck: t => ({ a: 0.6 * Math.sin(t * 0.7), w: 0.42 * Math.cos(t * 0.7) }) },
    { id: 'baum', name: 'Baumstamm', hint: 'Die Bahn ist oben rund. Nur die Mitte hält dich.', h: (x, d) => -0.11 * (x / W) ** 2 * fade(d) },
    { id: 'see', name: 'Hohe See', hint: 'Das Schiff schwankt, und die Kugel mit ihm.', roll: t => 0.1 * Math.sin(t * 1.15) },
  ];
  for (const b of BAHNEN) b.time = !!(b.deck || (b.push && b.id !== 'weltall') || b.bar || b.hop || ['maulwurf', 'alm', 'zug'].includes(b.id) || b.roll);
  BAHNEN.PLATTE = PLATTE; BAHNEN.PLANETEN = PLANETEN;
  root.Bahnen = BAHNEN;
  if (typeof module !== 'undefined') module.exports = BAHNEN;
})(typeof window !== 'undefined' ? window : globalThis);
