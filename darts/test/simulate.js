/* node darts/test/simulate.js [Partien] [tour|301|leben] [2-6]: Regeln prüfen und ganze Partien nur mit Bots spielen, ohne Bild. */
const assert = require('assert'), Sch = require('../scheiben.js'), R = require('../regeln.js'), Bot = require('../bot.js'), Hand = require('../hand.js');
const K = (x, y) => Sch.S.klassik.treffer({}, x, y).pkt, pol = (g, d) => [Math.sin(g * Math.PI / 180) * d, -Math.cos(g * Math.PI / 180) * d];
assert.strictEqual(K(0, 0), 50); assert.strictEqual(K(0, -56), 60); assert.strictEqual(K(0, -95), 40); assert.strictEqual(K(...pol(18, 75)), 1); assert.strictEqual(K(...pol(-18, 75)), 5); assert.strictEqual(K(75, 0), 6); assert.strictEqual(K(-75, 0), 11); assert.strictEqual(K(0, 75), 3); assert.strictEqual(K(0, -110), 0);
for (let i = 0; i < 40; i++) { const l = { x: 9, y: -4, a: i, s: 0.7 }, p = Sch.hinein(l, 30, 12), q = Sch.hinaus(l, p.x, p.y); assert(Math.hypot(q.x - 30, q.y - 12) < 1e-9); }
{ // Raushauen nimmt die Punkte wieder weg, eigene Pfeile bleiben
  const s = R.neu({ n: 2, scheiben: ['klassik', 'pizza'] }); R.werfen(s, 0, -56, 0); R.weiter(s); assert.strictEqual(R.stand(s, 0), 60); assert.strictEqual(s.dran, 1);
  const e = R.werfen(s, 3, -56, 0); assert.strictEqual(e.raus.length, 1); assert.deepStrictEqual([R.stand(s, 0), R.stand(s, 1)], [0, 60]);
}
{ // 301: überworfen zurück auf den Stand vom Anfang des Zugs, genau null gewinnt
  const s = R.neu({ art: '301', n: 2 }); s.punkte = [70, 301]; s.zug.start = 70; R.werfen(s, 0, -56, 0); R.weiter(s); assert.strictEqual(s.punkte[0], 10); assert.strictEqual(s.dran, 0);
  R.werfen(s, 0, -75, 0); assert.strictEqual(s.punkte[0], 70); R.weiter(s); assert.strictEqual(s.dran, 1); s.punkte[1] = 50; s.zug.start = 50; R.werfen(s, 0, 0, 0); assert.strictEqual(s.sieger, 1);
}
{ // Gleichstand geht ins Stechen
  const s = R.neu({ n: 2, scheiben: ['klassik'] }); while (!s.fertig) { R.werfen(s, 0, 170, 0); R.weiter(s); } R.abrechnen(s); assert.deepStrictEqual(s.stechen, [0, 1]);
  R.werfen(s, 0, 0, 0); R.weiter(s); R.werfen(s, 0, 170, 0); assert(s.fertig); R.abrechnen(s); assert.strictEqual(s.sieger, 0);
}
{ // Überbieten: gleich viel reicht nicht, der Verlierer fängt neu an, der Letzte mit Leben gewinnt
  const s = R.neu({ art: 'leben', n: 3 }); s.scheiben = ['klassik']; R.aufhaengen(s); R.werfen(s, 0, -75, 0); R.weiter(s); assert.deepStrictEqual([s.latte, s.dran], [20, 1]);
  const e = R.werfen(s, 0, -75, 0); assert(!e.geschafft); R.weiter(s); assert.deepStrictEqual([s.leben, s.latte, s.dran], [[3, 2, 3], 0, 1]); s.leben = [0, 1, 1]; R.werfen(s, 0, 170, 0); assert.strictEqual(s.sieger, 2);
}
{ // Joker: Gold verdoppelt, Brocken haut weiter raus
  const s = R.neu({ n: 2, scheiben: ['klassik', 'pizza'] }); s.an = 'gold'; R.werfen(s, 0, -56, 0); R.weiter(s); assert.deepStrictEqual([R.stand(s, 0), s.joker[0].gold, s.an], [120, 0, null]);
  s.an = 'dick'; assert.strictEqual(R.werfen(s, 0, -75, 0).raus.length, 1);
}
{ // Allein: Tour ist nach drei Pfeilen je Scheibe zu Ende
  const s = R.neu({ n: 1, scheiben: ['torte'] }); for (let i = 0; i < 3; i++) { assert.strictEqual(R.doppelt(s), false); R.werfen(s, 0, 0, 0); R.weiter(s); } assert(s.fertig); R.abrechnen(s); assert.strictEqual(s.sieger, 0); assert.strictEqual(s.punkte[0], 40);
}
function wurf(s, t, st) { const z = Bot.plan(s, t, st), f = Math.random() * 6.28, k = R.nerven(s, s.dran) * (z.joker === 'wasser' ? Hand.WASSER : 1); t += z.warte; s.an = z.joker; for (let h = 0; ; h += 1 / 60) { const w = Hand.wackeln(h, f, k); if (Bot.loslassen(z, h, w)) { const q = Bot.finger(s, z, t + h); return [q.x + w.x, q.y + w.y, t + h + Hand.FLUG]; } } }
const N = +process.argv[2] || 60, summe = {};
for (const art of process.argv[3] ? [process.argv[3]] : ['tour', '301', 'leben']) for (const n of process.argv[4] ? [+process.argv[4]] : [2, 3, 4, 5, 6]) {
  const siege = Array(n).fill(0); let wuerfe = 0, raus = 0, stechen = 0, grenze = 0;
  for (let g = 0; g < N; g++) {
    const s = R.neu({ art, n, zahl: 15, beginnt: g % n }), st = (p) => (p ? 'locker' : 'zaeh'); let t = Math.random() * 9;
    for (let i = 0; s.sieger === null; i++) {
      assert(i < 1500); const p = s.dran, id = s.scheibe, e = R.werfen(s, ...wurf(s, t, st(p))); t = Math.random() * 60; wuerfe++; raus += e.raus.length;
      if (art !== '301') { const q = summe[id] ||= { zaeh: [0, 0], locker: [0, 0], wand: 0, n: 0 }; q[st(p)][0] += e.pkt; q[st(p)][1]++; q.n++; q.wand += !!e.wand; }
      R.weiter(s); if (s.fertig && s.sieger === null) R.abrechnen(s);
    }
    siege[s.sieger]++; stechen += !!s.stechen; grenze += s.runde > R.RUNDEN;
  }
  console.log(art, n, 'Siege (erster ist zäh)', siege.join(' '), '| Würfe je Partie', (wuerfe / N).toFixed(0), '| rausgehauen', (raus / N).toFixed(1), '| Stechen', stechen, '| Rundengrenze', grenze);
}
for (const id in summe) { const q = summe[id]; console.log(id.padEnd(10), 'zäh', (q.zaeh[0] / q.zaeh[1]).toFixed(1), 'locker', (q.locker[0] / q.locker[1]).toFixed(1), 'Wand', (100 * q.wand / q.n).toFixed(0) + ' %'); }
