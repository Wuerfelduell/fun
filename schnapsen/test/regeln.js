// node schnapsen/test/regeln.js: Regeln an gestellten Lagen und in Zufallspartien prüfen
const assert = require('assert');
const R = require('../regeln.js');
const B = require('../bot.js');
const K = (f, r) => f * 5 + 'UOKZA'.indexOf(r);
const lage = (o) => ({ ...R.geben(0), atout: 0, zu: null, tisch: [], dran: 0, stiche: [0, 0], augen: [0, 0], ansagen: [0, 0], talon: [], ...o });

// Farb- und Stichzwang
let s = lage({ hand: [[], [K(1, 'O'), K(1, 'A'), K(0, 'U')]], tisch: [{ p: 0, c: K(1, 'K') }], dran: 1 });
assert.deepEqual(R.spielbar(s), [K(1, 'A')]);
s.hand[1] = [K(1, 'O'), K(0, 'U'), K(2, 'A')]; assert.deepEqual(R.spielbar(s), [K(1, 'O')]);
s.hand[1] = [K(0, 'U'), K(2, 'A')]; assert.deepEqual(R.spielbar(s), [K(0, 'U')]);
s.hand[1] = [K(3, 'U'), K(2, 'A')]; assert.equal(R.spielbar(s).length, 2);
s.talon = [1, 2]; s.hand[1] = [K(1, 'O'), K(1, 'A'), K(0, 'U')]; assert.equal(R.spielbar(s).length, 3);

// Ansage zählt erst mit einem Stich
s = lage({ hand: [[K(0, 'O'), K(0, 'K')], [K(1, 'A'), K(1, 'U')]] });
R.tun(s, { t: 'ansage', f: 0 });
assert.equal(R.summe(s, 0), 0); assert.equal(s.ansagen[0], 40);
assert.deepEqual(R.spielbar(s).sort(), [K(0, 'O'), K(0, 'K')].sort());
R.tun(s, { t: 'karte', c: K(0, 'K') }); R.tun(s, { t: 'karte', c: K(1, 'U') }); R.einziehen(s);
assert.equal(R.summe(s, 0), 46);

// Lohn: Schneider, schwarz, zugedreht
s = lage({ augen: [66, 32], stiche: [3, 1] }); assert.equal(R.lohn(s, 0), 2);
s.augen[1] = 33; assert.equal(R.lohn(s, 0), 1);
s.stiche[1] = 0; assert.equal(R.lohn(s, 0), 3);
s = lage({ augen: [66, 40], stiche: [3, 2], zu: { wer: 0, augen: 20, stiche: 1 } });
assert.equal(R.lohn(s, 0), 2); assert.equal(R.lohn(s, 1), 2);
s.zu.stiche = 0; assert.equal(R.lohn(s, 1), 3);
// falsch gemeldet
s = lage({ augen: [50, 10], stiche: [3, 1] }); R.tun(s, { t: 'genug' });
assert.deepEqual(s.ende, { sieger: 1, punkte: 2, grund: 'falsch' });
// verzockt
s = lage({ hand: [[K(1, 'U')], [K(1, 'A')]], stiche: [2, 1], augen: [30, 12], zu: { wer: 0, augen: 12, stiche: 1 } });
R.tun(s, { t: 'karte', c: K(1, 'U') }); R.tun(s, { t: 'karte', c: K(1, 'A') }); R.einziehen(s);
assert.deepEqual(s.ende, { sieger: 1, punkte: 2, grund: 'verzockt' });

// Zufall: Karten gehen nie verloren, Bot-Vermutungen passen immer zum Gesehenen
for (let n = 0; n < 3000; n++) {
  s = R.geben(n % 2);
  let halt = 0;
  while (!s.ende) {
    assert(++halt < 80);
    assert.equal(new Set([...s.hand[0], ...s.hand[1], ...s.talon, ...s.gespielt]).size, 20);
    if (s.tisch.length === 2) { R.einziehen(s); continue; }
    const p = s.dran, g = 1 - p, w = B.auswuerfeln(s, p, Math.random);
    assert.equal(w.hand[g].length, s.hand[g].length); assert.equal(w.talon.length, s.talon.length);
    assert(s.bekannt[g].every((c) => s.hand[g].includes(c))); assert(s.hand[g].every((c) => !s.nicht[g].includes(c)));
    if (!s.talon.length && !s.zu) assert.deepEqual(w.hand[g].sort(), s.hand[g].slice().sort());
    const z = R.spielbar(s).map((c) => ({ t: 'karte', c }));
    R.paare(s).forEach((f) => z.push({ t: 'ansage', f }, { t: 'ansage', f }));
    if (R.darfTauschen(s)) z.push({ t: 'tausch' });
    if (R.darfZudrehen(s) && Math.random() < 0.2) z.push({ t: 'zu' });
    if (R.darfMelden(s) && R.summe(s, p) >= 66) z.push({ t: 'genug' });
    R.tun(s, z[Math.floor(Math.random() * z.length)]);
  }
  assert(s.ende.punkte >= 1 && s.ende.punkte <= 3);
}
console.log('Regeln in Ordnung');
