/* Die Gangprobe: Gang, Abfall, Magnetismus und Lagen einer Uhr. Läuft auch in Node. */
(function (root) {
  'use strict';
  /* gang: s/Tag je Rückerweg 1, abfall: ms je Trägerweg 1, lage: Unterschied liegend/hängend, magnet: Chance */
  const UHREN = [
    { name: 'Opas Taschenuhr', gang: 240, abfall: 5, lage: 0, magnet: 0, griffe: 7, schlag: 0.4 },
    { name: 'Armbanduhr', gang: 420, abfall: 7, lage: 8, magnet: 0.5, griffe: 7, schlag: 0.25 },
    { name: 'Winzige Damenuhr', gang: 680, abfall: 9, lage: 14, magnet: 0.5, griffe: 7, schlag: 0.2 },
  ];
  const MIT = 0.25, HAFT = 0.028, SCHLEPP = 0.013, MAGNET = 150;
  const grenz = x => Math.max(-1, Math.min(1, x));
  function neu(nr, rnd) {
    const U = UHREN[nr], v = () => (rnd() < 0.5 ? -1 : 1), a = 0.3 + rnd() * 0.12;
    const u = { nr, griffe: U.griffe, magnet: rnd() < U.magnet, lage: U.lage * v(), liegt: true, x: 0, y: 0, x0: v() * a, y0: v() * (0.3 + rnd() * 0.12) }; return u;
  }
  const mitte = u => UHREN[u.nr].gang * (u.x - u.x0) + (u.magnet ? MAGNET : 0);
  /** Was die Zeitwaage zeigt. Beim Abfall zählt der Betrag, das Vorzeichen sieht man an den Linien nicht. */
  const messen = (u, liegt) => { const l = liegt === undefined ? u.liegt : liegt; return { gang: mitte(u) + (l ? 1 : -1) * u.lage / 2, abfall: UHREN[u.nr].abfall * (u.y - u.y0), amplitude: l ? 292 : 262 }; };
  /** Ein Griff mit der Pinzette: der Hebel haftet zuerst und rutscht dann mit Rückstand nach. */
  function greifen(u, was) { return { was, von: u[was], x: u.x, haft: HAFT * (0.8 + Math.random() * 0.5), los: false }; }
  function schieben(u, g, weg) {
    let h = u[g.was] - g.von; const d = weg - h, vor = u[g.was];
    if (!g.los && Math.abs(d) < g.haft) return 0; g.los = true;
    if (Math.abs(d) > SCHLEPP) u[g.was] = grenz(g.von + weg - Math.sign(d) * SCHLEPP);
    const s = u[g.was] - vor; if (g.was === 'y') u.x = grenz(u.x + s * MIT); return s;
  }
  /** Fehlerpunkte: Gang über beide Lagen gemittelt, 5 je Millisekunde Abfall, 20 für vergessenen Magnetismus. */
  function abrechnen(u) {
    const a = messen(u, true), b = messen(u, false), gang = (Math.abs(a.gang) + Math.abs(b.gang)) / 2, abfall = Math.abs(a.abfall), tag = (a.gang + b.gang) / 2;
    return { liegend: a.gang, haengend: b.gang, tag, abfall, magnet: u.magnet, fehler: Math.round(gang + abfall * 5 + (u.magnet ? 20 : 0)), chrono: !u.magnet && tag >= -4 && tag <= 6 && abfall <= 0.8 };
  }
  /** Bots: ihr Endergebnis, gewürfelt nach Können. */
  function bot(u, stufe, rnd) {
    const k = { leicht: 3, mittel: 1.5, schwer: 0.7 }[stufe], U = UHREN[u.nr], g = () => (rnd() + rnd() + rnd() - 1.5) * 1.3;
    u.magnet = u.magnet && rnd() < { leicht: 0.4, mittel: 0.1, schwer: 0 }[stufe]; u.y = u.y0 + g() * k * 0.05; u.x = u.x0 - (u.magnet ? MAGNET / U.gang : 0) + g() * k * 0.016; return u;
  }
  const G = { UHREN, neu, messen, greifen, schieben, abrechnen, bot, MIT };
  if (typeof module !== 'undefined') module.exports = G; else root.Gang = G;
})(typeof self !== 'undefined' ? self : this);
