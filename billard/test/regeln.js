/* node billard/test/regeln.js [Partien je Tisch]: Regeln, Physik und ganze Partien Bot gegen Bot auf jedem Tisch. */
const assert = require('assert'), T = require('../tische.js'), K = require('../physik.js'), Rg = require('../regeln.js'), Bot = require('../bot.js');
const partien = Number(process.argv[2] || 2), nur = process.argv[3], W = -1, S = 8;

const w1 = (rest, cur, erste, versenkt) => { const r = rest.slice(); return { ...Rg.werte(r, cur, { erste, versenkt }), rest: r }; };
let e = w1([5, 5], 0, 0, [0]); assert(e.nochmal && !e.foul && e.rest[0] === 4);
e = w1([5, 5], 0, 1, [1]); assert(!e.nochmal && !e.foul && e.rest[1] === 4 && e.fremde.length === 1);
e = w1([5, 5], 0, null, []); assert.equal(e.foul, 'luft');
e = w1([5, 5], 0, 0, [0, W]); assert(e.foul === 'weiss' && !e.nochmal && e.rest[0] === 4);
e = w1([0, 3], 0, 8, [S]); assert(e.sieg);
e = w1([1, 3], 0, 0, [0, S]); assert(e.sieg);
e = w1([0, 3], 0, 8, [S, W]); assert(!e.sieg && e.zurueck.includes(S) && e.rest[0] === 1);
e = w1([3, 3], 0, 0, [S]); assert(e.frueh && e.rest[0] === 4 && e.zurueck.length === 2);
e = w1([5, 5], 0, 0, [S]); assert.deepEqual(e.zurueck, [S]);

// Effet: gegen eine ruhende Kugel gerade voraus, Nachläufer läuft weiter, Rückläufer kommt zurück
const lauf = (hoch, seite, winkel = -Math.PI / 2, kugel = true) => { const w = new K.Welt(T[0]); w.lege(W, 180, 420); if (kugel) w.lege(0, 180, 340); w.spiele(winkel, 0.5, seite, hoch); while (!w.ruhig) w.step(); return w; };
const vor = lauf(1, 0).weiss, mitte = lauf(0, 0).weiss, rueck = lauf(-1, 0).weiss;
console.log('Weiße bleibt bei y =', 'oben', vor.y | 0, 'Mitte', mitte.y | 0, 'unten', rueck.y | 0);
assert(vor.y < 300 && rueck.y > 420 && mitte.y < rueck.y && mitte.y > vor.y);
const re = lauf(0, 1, -Math.PI / 2, false).weiss, li = lauf(0, -1, -Math.PI / 2, false).weiss; console.log('Seiteneffet x: rechts', re.x | 0, 'links', li.x | 0); assert(Math.abs(re.x + li.x - 360) < 1 && re.x > 200);
// Joker
{ const bau = (j, eigen = 0) => { const w = new K.Welt(T[0]); w.lege(W, 180, 460); w.lege(1, 180, 400); w.lege(0, 180, 330); w.lege(1, 215, 330); w.joker = j; w.eigen = eigen; w.spiele(-Math.PI / 2, 0.35, 0, 0); while (!w.ruhig) w.step(); return w; };
  assert.equal(bau('geist').stoss.erste, 0); assert.equal(bau(null).stoss.erste, 1); const b = bau('bombe'), n = bau(null); assert(b.balls[3].x > n.balls[3].x + 40, 'Bombe schiebt');
  assert(w1([2, 2], 0, 1, []).nochmal === false && Rg.werte([2, 2], 0, { erste: 1, versenkt: [] }, 'nochmal').nochmal && !Rg.werte([2, 2], 0, { erste: null, versenkt: [] }, 'nochmal').nochmal); }
// Die Ziellinie stimmt mit dem Stoß überein
for (const def of T) { const w = K.aufbau(def, 2, 5), z = K.ziel(w, -1.4, 0.6, 0.5, -0.5), c = w.kopie(); c.spiele(-1.4, 0.6, 0.5, -0.5); for (let i = 0; i < 900 && !c.treffer; i++) c.step(); if (z.treffer) assert.equal(z.treffer.x, c.treffer.x); }

// Jeder Kniff ist mit seiner Lösung zu schaffen, auch leicht daneben
const Kn = require('../kniffe.js');
if (!nur) Kn.KNIFFE.forEach((k, i) => {
  let gut = 0; const l = k.loesung; for (const d of [-0.006, 0, 0.006]) for (const e of [-0.02, 0, 0.02]) { const w = Kn.kniffWelt(k, K, T.find(t => t.id === k.tisch)); w.spiele(l[0] + d, l[1] + e, l[2], l[3]); while (!w.ruhig) w.step(); if (Kn.kniffGeschafft(k, w.stoss)) { gut++; if (!d && !e) gut += 100; } }
  console.log('Kniff', i + 1, k.tisch, gut - 100, 'von 9'); assert(gut >= 105, 'Kniff ' + (i + 1));
});

for (const def of T.filter(t => !nur || t.id === nur)) {
  let stoesse = 0, sek = 0, denk = 0, max = 0, foul = 0, lang = 0, treffer = 0, joker = 0, kunst = 0;
  for (let n = 0; n < partien; n++) {
    const sp = Number(process.env.LEUTE) || 2 + n % 5, rest = Array(sp).fill(Rg.KUGELN[sp]), w = K.aufbau(def, sp, Rg.KUGELN[sp]); let cur = 0, hand = false, z = 0;
    for (; z < 300; z++) {
      const t0 = Date.now(), d = new Bot.Denker(w, rest, cur, 'mittel', hand, Object.keys(Rg.JOKER)); while (!d.arbeite(1000)); denk += Date.now() - t0; max = Math.max(max, Date.now() - t0);
      const s = d.stoss(); if (s.pos) Object.assign(w.weiss, { x: s.pos[0], y: s.pos[1], da: true });
      w.joker = s.joker || null; w.eigen = cur; if (s.joker) joker++; w.spiele(s.winkel, s.kraft, s.seite, s.hoch); let k = 0; for (; !w.ruhig; k++) { w.step(); if (k > 5000) throw new Error(def.id + ' kommt nicht zur Ruhe'); }
      sek += k * K.DT; lang = Math.max(lang, k * K.DT); const e = Rg.werte(rest, cur, w.stoss, s.joker); if (Rg.kunst(w.stoss, cur)) kunst++; w.endeStoss(); if (e.foul) foul++; if (e.eigene) treffer++;
      if (e.sieg) break;
      const hol = l => l.forEach(f => { const b = w.balls.find(q => !q.da && q.wer === f); assert(b, 'Kugel fehlt'); w.zurueck(b); }); hol(e.zurueck); hand = !!e.foul; if (e.weiss) hol([W]);
      if (w.beginneUmzug()) { let u = 0; while (!w.ruhig) { w.step(); if (++u > 5000) throw new Error('Umzug hängt'); } const v = w.stoss.versenkt; v.forEach(f => { if (f >= 0 && f < sp) rest[f]--; }); if (v.includes(S)) hol([S]); if (v.includes(W)) { hol([W]); hand = true; } }
      for (const b of w.balls) if (b.da) { assert(K.drin(def.umriss, b.x, b.y), def.id + ' Kugel draußen'); assert(Number.isFinite(b.x)); }
      for (let f = 0; f < sp; f++) assert.equal(w.balls.filter(b => b.da && b.wer === f).length, rest[f]);
      for (const b of w.balls) if (b.da && (def.inseln || []).some(u => K.drin(u, b.x, b.y))) throw new Error('Kugel in der Insel');
      if (!e.nochmal) cur = (cur + 1) % sp;
    }
    assert(z < 300, def.id + ' endet nicht'); stoesse += z + 1;
  }
  console.log(def.id.padEnd(8), 'Stöße je Partie', (stoesse / partien).toFixed(0).padStart(3), '| Rollzeit', (sek / stoesse).toFixed(1), 'längste', lang.toFixed(1), '| versenkt', (treffer / stoesse * 100).toFixed(0) + '%', 'Foul', (foul / stoesse * 100).toFixed(0) + '%', '| Kunst', (kunst / stoesse * 100).toFixed(0) + '%', 'Joker', joker, '| Bot denkt', (denk / stoesse).toFixed(0), 'max', max, 'ms');
}
