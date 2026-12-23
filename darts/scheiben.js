/* Die fünfzehn Scheiben: Maße, Bewegung und Punkte, ohne Bild. Läuft auch in Node.
   Maßeinheit: Scheibenmitte ist 0/0, der Rand einer großen Scheibe liegt bei 100, y zeigt nach unten.
   Jede Scheibe hat
     neu(r)               Zustand anlegen (nur einfache Daten, wird gespeichert); r ist ein Zufallsgeber
     lage(t, z)           Verschiebung x/y, Drehung a, Größe s zur Zeit t; Pfeile stecken in der Scheibe und machen mit
     treffer(z, x, y, t)  { pkt, was, weg } für einen Punkt auf der Scheibe; weg: Pfeil bleibt nicht stecken, Punkte sind sicher
     nach(z, treffer)     Zustand nach dem Wurf, optional
     zieh(z, x, y, t)     lenkt den Pfeil vor dem Einschlag ab, optional
     verkehrt             true: die Hand geht nach links, wenn der Finger nach rechts geht */
(function (wurzel) {
  'use strict';
  const { sin, cos, hypot, atan2, PI, floor, max, min, exp } = Math;
  const FELDER = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
  const RING = { voll: 7, bull: 16, t0: 51, t1: 62, d0: 89, d1: 100 };
  const still = () => ({ x: 0, y: 0, a: 0, s: 1 });
  const daneben = { pkt: 0, was: 'In die Wand', wand: true };
  const weich = (v) => { v = max(0, min(1, v)); return v * v * (3 - 2 * v); };

  /** Kreise mit den Radien rs ohne Überlappung in einen Kreis vom Radius R legen. */
  function streuen(r, rs, R, luft, innen = 0) {
    for (let versuch = 0; versuch < 200; versuch++) {
      const o = [];
      for (const q of rs) {
        let p = null;
        for (let i = 0; i < 90 && !p; i++) {
          const w = r() * 2 * PI, d = innen + Math.sqrt(r()) * (R - q - innen), k = { x: cos(w) * d, y: sin(w) * d, r: q };
          if (o.every((n) => hypot(n.x - k.x, n.y - k.y) > n.r + q + luft)) p = k;
        }
        if (!p) break; o.push(p);
      }
      if (o.length === rs.length) return o;
    }
    throw new Error('passt nicht');
  }
  const drauf = (l, x, y) => l.findIndex((k) => hypot(k.x - x, k.y - y) <= k.r);

  const S = {
    klassik: {
      name: 'Stammtisch', text: 'Die gute alte Scheibe. Innerer Ring zählt dreifach, äußerer doppelt.',
      neu: () => ({}), lage: still,
      treffer(z, x, y) {
        const d = hypot(x, y); if (d > 120) return daneben; if (d > RING.d1) return { pkt: 0, was: 'Knapp vorbei' };
        if (d <= RING.voll) return { pkt: 50, was: 'Volltreffer!' }; if (d <= RING.bull) return { pkt: 25, was: 'Bull' };
        const f = FELDER[floor(((atan2(x, -y) / PI * 10 + 20.5) % 20))];
        if (d >= RING.t0 && d <= RING.t1) return { pkt: f * 3, was: 'Dreifach ' + f }; if (d >= RING.d0) return { pkt: f * 2, was: 'Doppel ' + f };
        return { pkt: f, was: 'Einfach ' + f };
      },
    },
    pizza: {
      name: 'Drehwurm', text: 'Salami 25, Pilze 35, Oliven 50. Finger weg vom Chili!',
      neu: (r) => ({ b: streuen(r, [14, 14, 14, 14, 14, 11, 11, 11, 11, 11, 7.5, 7.5, 7.5, 7.5], 84, 3).map((k, i) => ({ ...k, art: i < 5 ? 'salami' : i < 8 ? 'pilz' : i < 10 ? 'chili' : 'olive', a: r() * 6 })) }),
      lage: (t) => ({ x: 0, y: 0, a: t * 0.38, s: 1 }),
      treffer(z, x, y) {
        const d = hypot(x, y), k = z.b[drauf(z.b, x, y)]; if (d > 102) return daneben;
        if (k) return { salami: { pkt: 25, was: 'Salami' }, pilz: { pkt: 35, was: 'Pilz' }, chili: { pkt: -15, was: 'Autsch, Chili!' }, olive: { pkt: 50, was: 'Olive!' } }[k.art];
        return d > 87 ? { pkt: 5, was: 'Nur Rand' } : { pkt: 10, was: 'Käse' };
      },
    },
    kuckuck: {
      name: 'Kuckucksuhr', text: 'Wenn der Kuckuck rausschaut, ist er 60 wert.',
      neu: () => ({}),
      lage: (t) => { const a = 0.29 * sin(t * 1.55); return { x: -sin(a) * 150, y: cos(a) * 150 - 150, a, s: 1 }; },
      offen: (t) => { const u = t % 4.6; return weich((u - 1.7) / 0.25) * (1 - weich((u - 4.3) / 0.25)); },
      treffer(z, x, y, t) {
        const d = hypot(x, y); if (d > 74) return daneben;
        if (d <= 16) return this.offen(t) > 0.5 ? { pkt: 60, was: 'Kuckuck!' } : { pkt: 5, was: 'Tür zu' };
        return d <= 33 ? { pkt: 30, was: 'Innenring' } : d <= 53 ? { pkt: 20, was: 'Mitte' } : { pkt: 10, was: 'Außen' };
      },
    },
    kaese: {
      name: 'Löcherkäse', text: 'Orange Lochränder 40, Maus 60. Im leeren Loch ist der Pfeil weg.',
      neu: (r) => ({ l: streuen(r, [21, 20, 19, 18, 17, 16, 15], 95, 5).map((k) => ({ ...k, w: 1 })), f: floor(r() * 7) }),
      lage: still,
      maus: (z, t) => { const n = floor(t / 3.4), u = t % 3.4; return { i: (z.f + n * 3) % 7, h: weich((u - 0.3) / 0.3) * (1 - weich((u - 3) / 0.3)) }; },
      treffer(z, x, y, t) {
        if (hypot(x, y) > 100) return daneben; const i = drauf(z.l, x, y); if (i < 0) return { pkt: 15, was: 'Käse' };
        const k = z.l[i], m = this.maus(z, t); if (hypot(k.x - x, k.y - y) > k.r - 5.5) return { pkt: 40, was: 'Lochrand!' };
        return m.i === i && m.h > 0.5 ? { pkt: 60, was: 'Maus gefangen!', weg: 'maus' } : { pkt: 0, was: 'Durchs Loch', weg: 'loch' };
      },
    },
    maul: {
      name: 'Großmaul', text: 'Offenes Maul 50, offene Augen 30. Verschluckte Pfeile sind sicher.',
      neu: () => ({}), lage: (t) => ({ x: 0, y: sin(t * 1.3) * 5, a: 0.05 * sin(t * 0.9), s: 1 }),
      auf: (t) => { const u = t % 3.8; return weich((u - 1) / 0.5) * (1 - weich((u - 3) / 0.35)); },
      auge: (t, i) => { const u = (t + i * 1.6) % 3.3; return weich((u - 0.9) / 0.18) * (1 - weich((u - 3.1) / 0.18)); },
      treffer(z, x, y, t) {
        if (hypot(x, y) > 97) return daneben; const o = this.auf(t), my = (y - 42) / (6 + 21 * o);
        if ((x / 46) ** 2 + my * my <= 1) return o > 0.4 ? { pkt: 50, was: 'Happs!', weg: 'maul' } : { pkt: 15, was: 'Mund zu' };
        for (const i of [0, 1]) if (hypot(x - (i ? 34 : -34), y + 30) <= 20) return this.auge(t, i) > 0.5 ? { pkt: 30, was: 'Ins Auge!' } : { pkt: 10, was: 'Auge zu' };
        return hypot(x, y - 1) <= 11 ? { pkt: 25, was: 'Nase!' } : { pkt: 10, was: 'Backe' };
      },
    },
    karussell: {
      name: 'Karussell', text: 'Kleine Teller zählen mehr. Und es dreht auch mal um.',
      teller: [[30, 24], [60, 11], [20, 27], [50, 14], [40, 19]].map(([pkt, r], i) => ({ pkt, r, x: 72 * sin(i * PI * 0.4), y: -72 * cos(i * PI * 0.4) })),
      neu: () => ({}), lage: (t) => ({ x: 0, y: 0, a: 0.3 * t + 2.1 * sin(t * 0.42), s: 1 }),
      treffer(z, x, y) {
        const k = this.teller[drauf(this.teller, x, y)]; if (k) return { pkt: k.pkt, was: k.pkt + 'er-Teller' };
        return hypot(x, y) <= 25 ? { pkt: 10, was: 'Nabe' } : daneben;
      },
    },
    ballons: {
      name: 'Ballonbude', text: 'Was platzt, ist sicher. Die Kleinen bringen am meisten.',
      neu: (r) => ({ b: streuen(r, [22, 22, 22, 22, 19, 19, 19, 19, 16, 16, 16, 13, 13], 113, 1).map((k, i) => ({ ...k, pkt: [10, 20, 30, 50][i < 4 ? 0 : i < 8 ? 1 : i < 11 ? 2 : 3], f: i % 5, leer: 0 })) }),
      lage: still, ort: (k, t) => ({ x: k.x + 3 * sin(t * 1.1 + k.y), y: k.y + 3 * sin(t * 1.4 + k.x), r: k.r }),
      treffer(z, x, y, t) {
        const i = z.b.findIndex((k) => { const o = this.ort(k, t); return !k.leer && hypot(o.x - x, o.y - y) <= o.r; });
        return i < 0 ? { pkt: 0, was: 'Nur Luft', wand: true } : { pkt: z.b[i].pkt, was: 'Peng!', weg: 'ballon', i };
      },
      nach(z, h) { for (const k of z.b) if (k.leer) k.leer--; if (h.i >= 0) z.b[h.i].leer = 4; },
    },
    magnet: {
      name: 'Magnetfeld', text: 'Der Magnet zieht deinen Pfeil zu sich. Ziel auf die andere Seite.',
      neu: (r) => ({ w: r() * 6.28, d: r() < 0.5 ? -1 : 1 }), lage: still,
      ort: (z, t) => { const a = z.w + z.d * t * 0.22; return { a, x: cos(a) * 112, y: sin(a) * 112 }; },
      zieh(z, x, y, t) { const m = this.ort(z, t), dx = m.x - x, dy = m.y - y, l = hypot(dx, dy) || 1, k = min(l, 46 * exp(-l / 190)) / l; return { x: x + dx * k, y: y + dy * k }; },
      treffer(z, x, y) {
        const d = hypot(x, y); if (d > 100) return daneben;
        return d <= 10 ? { pkt: 50, was: 'Volltreffer!' } : d <= 26 ? { pkt: 35, was: 'Stark' } : d <= 48 ? { pkt: 20, was: 'Gut' } : d <= 74 ? { pkt: 10, was: 'Geht so' } : { pkt: 5, was: 'Am Rand' };
      },
    },
    wolle: {
      name: 'Heiß gewaschen', text: 'Schrumpft mit jedem Wurf. Dafür ist jeder Ring dann mehr wert.',
      neu: () => ({ n: 0 }), lage: (t, z) => ({ x: 0, y: 0, a: 0.06 * sin(t * 0.8), s: max(0.42, 0.91 ** z.n) }),
      wert: (z, i) => [50, 30, 20, 10][i] + min(z.n, 9) * 3,
      treffer(z, x, y) { const d = hypot(x, y), i = [13, 38, 68, 100].findIndex((r) => d <= r); return i < 0 ? daneben : { pkt: this.wert(z, i), was: ['Volltreffer!', 'Kuschelig', 'Masche', 'Randmasche'][i] }; },
      nach(z) { z.n++; },
    },
    dunkel: {
      name: 'Stromausfall', text: 'Dein Finger ist die Taschenlampe. Bei Blitz siehst du alles.',
      neu: (r) => ({ b: streuen(r, [22, 20, 20, 17, 17, 14, 12], 94, 6).map((k, i) => ({ ...k, pkt: [20, 20, 30, 30, 40, 50, 60][i] })) }), lage: still,
      blitz: (t) => { const u = t % 4.2; return u < 0.12 || (u > 0.22 && u < 0.5) ? 1 : 0; },
      treffer(z, x, y) { if (hypot(x, y) > 100) return daneben; const k = z.b[drauf(z.b, x, y)]; return k ? { pkt: k.pkt, was: k.pkt >= 50 ? 'Im Dunkeln!' : 'Erwischt' } : { pkt: 5, was: 'Holz' }; },
    },
    enten: {
      name: 'Entenparade', text: 'Je kleiner und schneller die Ente, desto mehr Punkte.',
      // y, Radius, Abstand, Tempo und Punkte je Reihe; hinten schwimmen die kleinen
      reihen: [{ y: -60, r: 13, luecke: 60, v: 34, pkt: 60 }, { y: -7, r: 17, luecke: 74, v: -23, pkt: 40 }, { y: 53, r: 23, luecke: 92, v: 15, pkt: 20 }],
      neu: () => ({ leer: [[0, 0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0]] }), lage: still,
      ort(j, i, t) { const q = this.reihen[j], n = [5, 4, 3][j], L = n * q.luecke, x = (((i * q.luecke + q.v * t) % L) + L) % L - L / 2; return { x, y: q.y + 3 * sin(t * 2.2 + i * 2 + j), r: q.r }; },
      treffer(z, x, y, t) {
        for (const j of [2, 1, 0]) for (let i = 0; i < z.leer[j].length; i++) { const o = this.ort(j, i, t); if (!z.leer[j][i] && Math.abs(o.x) < 116 && hypot(o.x - x, o.y - y) <= o.r) return { pkt: this.reihen[j].pkt, was: ['Flotte Ente!', 'Ente!', 'Dicke Ente'][j], weg: 'ente', j, i }; }
        return Math.abs(x) > 122 || Math.abs(y) > 112 ? daneben : { pkt: 0, was: 'Nur Kulisse' };
      },
      nach(z, h) { for (const l of z.leer) l.forEach((v, i) => { if (v) l[i]--; }); if (h.weg) z.leer[h.j][h.i] = 4; },
    },
    rad: {
      name: 'Glücksrad', text: 'Es dreht, bremst und steht kurz still. Schwarz kostet 20.',
      felder: [[60, 10], [10, 46], [-20, 26], [25, 30], [5, 44], [50, 14], [15, 40], [-20, 26], [35, 22], [10, 44], [20, 34], [40, 24]],
      neu: (r) => ({ a: r() * 6.28 }),
      lage(t, z) { const n = floor(t / 5.2), u = t % 5.2, sprung = (k) => 4.4 + 5.1 * (0.5 + 0.5 * sin(k * 12.9 + 1)); let a = (z && z.a) || 0; for (let k = 0; k < n; k++) a += sprung(k); return { x: 0, y: 0, a: a + sprung(n) * (1 - (1 - min(1, u / 3)) ** 3), s: 1 }; },
      treffer(z, x, y) {
        const d = hypot(x, y); if (d > 102) return daneben; if (d <= 13) return { pkt: 25, was: 'Nabe' };
        let w = ((atan2(x, -y) * 180 / PI) + 360) % 360; for (const [pkt, b] of this.felder) { if ((w -= b) < 0) return { pkt, was: pkt < 0 ? 'Pleite!' : pkt >= 50 ? 'Jackpot!' : 'Feld ' + pkt }; } return { pkt: 10, was: 'Feld 10' };
      },
    },
    torte: {
      name: 'Tortenschlacht', text: 'Getroffene Stücke sind gegessen und sicher. Die Kirsche ist 40 wert.',
      stuecke: [[10, 68], [50, 23], [20, 52], [40, 28], [10, 64], [30, 35], [20, 54], [30, 36]],
      neu: () => ({ leer: Array(8).fill(0), kirsche: 0 }), lage: (t) => ({ x: 0, y: 0, a: 0.5 * sin(t * 0.5) + t * 0.12, s: 1 }),
      treffer(z, x, y) {
        const d = hypot(x, y); if (d > 108) return daneben; if (d <= 12) return z.kirsche ? { pkt: 0, was: 'Kirsche ist weg' } : { pkt: 40, was: 'Kirsche!', weg: 'torte', i: 8 };
        if (d > 95) return { pkt: 0, was: 'Nur Teller' }; let w = ((atan2(x, -y) * 180 / PI) + 360) % 360, i = 0; while (i < 7 && (w -= this.stuecke[i][1]) >= 0) i++;
        return z.leer[i] ? { pkt: 0, was: 'Schon gegessen' } : { pkt: this.stuecke[i][0], was: 'Mjam!', weg: 'torte', i };
      },
      nach(z, h) { if (h.i === 8) z.kirsche = 1; else if (h.i >= 0) z.leer[h.i] = 1; if (z.leer.filter((v) => !v).length < 2) { z.leer.fill(0); z.kirsche = 0; } },
    },
    spiegel: {
      name: 'Spiegelsaal', text: 'Verkehrte Welt: Finger nach rechts, Hand nach links.', verkehrt: true,
      neu: () => ({}), lage: (t) => ({ x: 26 * sin(t * 0.55), y: 0, a: 0, s: 0.88 }),
      treffer(z, x, y) { const d = hypot(x, y); if (d > 100) return daneben; return d <= 12 ? { pkt: 50, was: 'Volltreffer!' } : d <= 30 ? { pkt: 35, was: 'Stark' } : d <= 54 ? { pkt: 20, was: 'Gut' } : { pkt: 10, was: 'Am Rand' }; },
    },
    bombe: {
      name: 'Zeitbombe', text: 'Der Bauch wird immer mehr wert. Beim Knall kostet er 20.',
      stufen: [5, 10, 15, 20, 25, 30, 40, 50, 60, 75], neu: () => ({}), lage: (t) => { const u = (t % 7.2) / 6.2; return { x: u > 0.7 && u < 1 ? sin(t * 60) * 1.6 : 0, y: 0, a: 0, s: 1 }; },
      stufe: (t) => floor((t % 7.2) / 0.62), wert(t) { const n = this.stufe(t); return n < 10 ? this.stufen[n] : -20; },
      treffer(z, x, y, t) { const d = hypot(x, y - 6), w = this.wert(t); if (d > 92) return daneben; return d <= 36 ? { pkt: w, was: w < 0 ? 'Bumm!' : w >= 60 ? 'Auf die Sekunde!' : 'Bauch' } : { pkt: 10, was: 'Mantel' }; },
    },
  };
  for (const id in S) S[id].id = id;

  /** Punkt vor der Wand -> Punkt auf der Scheibe, und zurück. */
  const hinein = (l, x, y) => { const c = cos(l.a), s = sin(l.a), dx = (x - l.x) / l.s, dy = (y - l.y) / l.s; return { x: dx * c + dy * s, y: dy * c - dx * s }; };
  const hinaus = (l, x, y) => { const c = cos(l.a), s = sin(l.a); return { x: l.x + l.s * (x * c - y * s), y: l.y + l.s * (x * s + y * c) }; };

  const api = { S, IDS: Object.keys(S), FELDER, RING, hinein, hinaus };
  if (typeof module !== 'undefined') module.exports = api; else wurzel.Scheiben = api;
})(this);
