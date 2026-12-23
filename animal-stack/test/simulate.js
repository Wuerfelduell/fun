/* node animal-stack/test/simulate.js [Sekunden]
   Prüft die Formen und lässt zwei Bots spielen: Partielänge, Turmhöhe, Beruhigungszeit. */
'use strict';
const S = require('../physics.js'), assert = require('assert');
const area = q => Math.abs(q.reduce((s, a, i) => { const b = q[(i + 1) % q.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0)) / 2;

for (const f of S.FORMS) for (const side of f.sides) {
  const sum = side.parts.reduce((s, q) => s + area(q), 0);
  assert(Math.abs(sum - f.area) / f.area < 0.03, f.def.id + ': Stücke decken die Kontur nicht ab');
  assert(side.parts.every(q => q.length >= 3 && q.length <= 8), f.def.id + ': Stück mit zu vielen Ecken');
}
// jedes Tier steht aufrecht allein auf dem Deck
S.FORMS.forEach((f, k) => { for (const flip of [false, true]) {
  const t = new S.Tower(); t.add(k, flip, 0, S.hangY(0, k, flip, 0), 0);
  for (let i = 0; i < 300; i++) t.step();
  assert(t.items.length === 1 && Math.abs(t.items[0].a) < 0.4, f.def.id + ' bleibt nicht stehen: ' + (t.items[0] || {}).a);
} });

const until = Date.now() + (+process.argv[2] || 20) * 1000, turns = [], tops = [], calm = [];
const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(6.2832 * Math.random());
while (Date.now() < until) {
  const t = new S.Tower(); let h = 0, top = 0, n = 0, lost = 0;
  while (lost < 3 && n < 80) {
    const k = Math.floor(Math.random() * S.FORMS.length), flip = Math.random() < 0.5, bot = new S.Bot(t, k, flip, Math.random, 12);
    while (!bot.think(50));
    const a = bot.best.a + gauss() * 0.05, was = t.fallen.length; let s = 0;
    t.add(k, flip, bot.best.x + gauss() * 0.15, S.hangY(h, k, flip, a), a); n++;
    do { t.step(); s += S.STEP; } while (s < 11 && (s < 0.5 || t.items.some(i => i.y > 0.35 && i.body.getLinearVelocity().length() > 0.3) || !(t.quiet() || (s > 1.7 && t.still(0.03)) || (s > 6 && t.still(0.15)))));
    calm.push(s); t.freeze(); h = t.height(); if (t.fallen.length > was) lost++; else top = Math.max(top, h);
  }
  turns.push(n); tops.push(top);
}
const mid = a => a.sort((x, y) => x - y)[a.length >> 1].toFixed(1);
console.log(`Formen in Ordnung. ${turns.length} Bot-Partien: ${mid(turns)} Züge, höchster Turm ${mid(tops)} m, Ruhe nach ${mid(calm)} s, längste ${calm[calm.length - 1].toFixed(1)} s`);
