/* Wie viele Nähte halten am Ende jedes Auftrags? Computer nähen gemeinsam. node naehen/test/auftraege.js
   Die Zeile „ZIELE“ gehört in auftraege.js. Nötig, sobald sich Regeln, Kunden oder Aufträge ändern. */
const R = require('../regeln.js'), { AUFTRAEGE, desTages } = require('../auftraege.js'), { zug } = require('./simulate.js'), V = 40;
function spiele(a, koennen) {
  return Array.from({ length: V }, (_, v) => { const w = R.wuerfler(v * 13 + 1), S = R.neu({ ...a, art: 'auftrag', leute: [{ name: '', platz: 0, bot: koennen }] }); while (!S.ende) zug(S, w); return R.haelt(S); }).sort((x, y) => x - y);
}
const ziele = AUFTRAEGE.map((a, i) => {
  const g = spiele(a, 'geselle'), l = spiele(a, 'lehrling'), q = (L, p) => L[Math.floor(p * (V - 1))];
  const drei = Math.max(3, q(g, 0.75)), zwei = Math.min(drei - 1, q(g, 0.35)), eins = Math.max(1, Math.min(zwei - 1, q(l, 0.4)));
  console.log(String(i + 1).padStart(2), a.name.padEnd(28), 'Lehrling', q(l, 0.1), q(l, 0.5), q(l, 0.9), '| Geselle', q(g, 0.1), q(g, 0.5), q(g, 0.9), '| von', R.KUNDEN[a.kunde].naehte.length, '| Ziel', eins, zwei, drei);
  return [eins, zwei, drei];
});
console.log('ZIELE', JSON.stringify(ziele));
let s = [0, 0, 0]; for (let d = 1; d <= 28; d++) { const a = desTages(`2027-02-${d}`, R.KUNDEN), L = spiele(a, 'geselle'); a.ziel.forEach((z, k) => { s[k] += L.filter((x) => x >= z).length / V / 28; }); }
console.log('Tagesauftrag: Geselle schafft 1, 2, 3 Sterne in', s.map((x) => Math.round(x * 100) + ' %').join(', '));
