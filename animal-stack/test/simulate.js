/* node animal-stack/test/simulate.js [Sekunden je Unterlage]
   Prüft Formen, Aufgaben, Kleber und Welle und lässt Bots auf jeder Unterlage spielen. */
'use strict';
const S = require('../physics.js'), TASKS = require('../tasks.js'), assert = require('assert');
const area = q => Math.abs(q.reduce((s, a, i) => { const b = q[(i + 1) % q.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0)) / 2;
const run = (t, s) => { for (let i = 0; i < s * 60; i++) t.step(); };
const KIND = Object.fromEntries(S.FORMS.map((f, i) => [f.def.id, i]));

for (const f of S.FORMS) for (const side of f.sides) {
  const sum = side.parts.reduce((s, q) => s + area(q), 0);
  assert(Math.abs(sum - f.area) / f.area < 0.03, f.def.id + ': Stücke decken die Kontur nicht ab');
  assert(side.parts.every(q => q.length >= 3 && q.length <= 8), f.def.id + ': Stück mit zu vielen Ecken');
}
// jedes Tier steht aufrecht allein auf dem Deck, auch als Riese
S.FORMS.forEach((f, kind) => { for (const flip of [false, true]) for (const size of [1, 1.4]) {
  const t = new S.Tower(), p = { kind, flip, size }; t.add(p, 0, S.hangY(0, p, 0), 0); run(t, 5);
  assert(t.items.length === 1 && Math.abs(t.items[0].a) < 0.4, f.def.id + ' bleibt nicht stehen');
} });
// Aufgaben nennen nur Tiere und Unterlagen, die es gibt
TASKS.forEach((t, i) => { assert(S.MAPS[t.map], 'Aufgabe ' + (i + 1)); t.animals.forEach(a => assert(a in KIND, `Aufgabe ${i + 1}: ${a}`)); });
// Kleber: ein Schwein hält an der Bordkante, wo es ohne Kleber abrutscht, auch in der Kopie für den Bot
for (const glue of [false, true]) {
  const t = new S.Tower(), p = { kind: KIND.schwein, flip: false, size: 1 }, it = t.add(p, 2.75, S.hangY(0, p, 0), 0);
  if (glue) t.glue = it;
  run(t, 5); assert.strictEqual(t.items.length, glue ? 1 : 0, 'Kleber ' + glue);
  if (glue) { assert(t.glued.length > 0); const c = t.copy(); c.items[0].body.setAwake(true); run(c, 4); assert.strictEqual(c.items.length, 1, 'Kleber fehlt in der Kopie'); }
}
// Welle: das Deck schwingt und steht danach wieder gerade
{ const t = new S.Tower('kutter'); let max = 0; t.startWave(); for (let i = 0; i < 300; i++) { t.step(); max = Math.max(max, Math.abs(t.tilt)); } assert(max > 0.05 && t.tilt === 0 && t.wave < 0); }
console.log(`${S.FORMS.length} Tiere, ${TASKS.length} Aufgaben, Kleber und Welle in Ordnung.`);

const sec = +process.argv[2] || 6, gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(6.2832 * Math.random());
const at = (a, f) => a.sort((x, y) => x - y)[Math.floor(a.length * f)].toFixed(1);
for (const map in S.MAPS) {
  const until = Date.now() + sec * 1000, turns = [], tops = [], calm = [];
  while (Date.now() < until) {
    const t = new S.Tower(map); let h = 0, top = 0, n = 0, lost = 0;
    while (lost < 3 && n < 60) {
      const p = { kind: Math.floor(Math.random() * S.FORMS.length), flip: Math.random() < 0.5, size: 1 }, bot = new S.Bot(t, p, Math.random, 12);
      while (!bot.think(50));
      const a = bot.best.a + gauss() * 0.05, was = t.fallen.length; let s = 0;
      t.add(p, bot.best.x + gauss() * 0.15, S.hangY(h, p, a), a); n++;
      do { t.step(); s += S.STEP; } while (!t.settled(s));
      calm.push(s);
      if (t.map.waves && n % 5 === 0) { t.startWave(); s = 0; do { t.step(); s += S.STEP; } while (!t.settled(s)); }
      t.freeze(); h = t.height(); if (t.fallen.length > was) lost++; else top = Math.max(top, h);
    }
    turns.push(n); tops.push(top);
  }
  console.log(`${map.padEnd(8)} ${turns.length} Partien, ${at(turns, 0.5)} Züge bis drei Stürze, Turm ${at(tops, 0.5)} m, Ruhe nach ${at(calm, 0.5)} s (95 %: ${at(calm, 0.95)} s)`);
}
