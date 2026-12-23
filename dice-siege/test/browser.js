/* Spielt ganze Partien in der echten Seite, mit zufällig tippenden Menschen und echten Bots.
   Aufruf: URL=http://localhost:8123/fun/dice-siege/ node test/browser.js */
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const base = process.env.URL || 'http://localhost:8123/fun/dice-siege/';
/* Alles 40-mal so schnell: Wartezeiten und Animationen. */
const fast = () => {
  const st = window.setTimeout, an = Element.prototype.animate; window.setTimeout = (f, m, ...a) => st(f, m / 40, ...a);
  Element.prototype.animate = function (k, o) { return an.call(this, k, { ...o, duration: o.duration / 40, delay: 0 }); };
};
const SIZES = [[360, 640], [412, 860], [640, 360], [800, 360]];
async function match(b, humans, bots, mode, k) {
  const [width, height] = SIZES[k % SIZES.length], c = await b.newContext({ viewport: { width, height }, isMobile: true, hasTouch: true }), p = await c.newPage(), errs = [];
  p.setDefaultTimeout(5000); p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  await p.addInitScript(fast); await p.goto(`${base}?players=${humans}`);
  await p.click(`[data-v=${mode}]`); await p.click(`[data-key=bots] [data-v="${bots}"]`); await p.click('#startBtn'); await p.click('#okBtn');
  const end = Date.now() + 40000; let done = null, reloaded = false;
  while (!done && !errs.length && Date.now() < end) {
    done = await p.evaluate(() => {
      const q = (s) => document.querySelector(s), all = (s) => [...document.querySelectorAll(s)], on = (s) => q(s) && !q(s).disabled, pick = (l) => l[Math.floor(Math.random() * l.length)], r = Math.random(), d = window.diceSiege;
      if (d.g.over && q('#again')) return { title: q('#sheet h1').innerText, rings: localStorage.getItem('bande.rings'), winner: d.g.winner, won: d.g.won, turns: d.g.turns, round: d.g.round };
      if (d.busy || !q('#veil').hidden) return null;
      const wide = document.documentElement.scrollWidth - innerWidth, deep = q('#desk').scrollHeight - q('#desk').clientHeight, over = q('#yard').getBoundingClientRect().bottom - q('#desk').getBoundingClientRect().top;
      if (wide > 0 || deep > 1 || over > 1) return { title: `Überlauf ${wide} ${deep} ${over} mit ${d.g.dice.length} Würfeln`, bad: true };
      const spots = all('.spot.can'), buys = all('[data-buy]:not(:disabled)'), bets = all('[data-bet]:not(:disabled)'), dice = all('.die');
      if (spots.length && r < 0.1) pick(spots).click(); else if (r < 0.2) pick(dice).click(); else if (on('[data-roll]') && r < 0.6) q('[data-roll]').click();
      else if (bets.length && r < 0.66) pick(bets).click(); else if (on('[data-bank]')) q('[data-bank]').click(); else if (buys.length && r < 0.85) pick(buys).click(); else if (on('[data-end]')) q('[data-end]').click();
      return null;
    });
    // Einmal mittendrin neu laden und weiterspielen
    if (!done && !reloaded && await p.evaluate(() => !window.diceSiege.busy && window.diceSiege.g.turns > 5)) { reloaded = true; const t = await p.evaluate(() => window.diceSiege.g.turns); await p.reload(); await p.click('#resume'); if (await p.evaluate(() => window.diceSiege.g.turns) < t) errs.push('Spielstand verloren'); }
    await p.waitForTimeout(6);
  }
  if (done && done.bad) errs.push(done.title);
  else if (done) { // Ring nur für Menschen, und die Revanche läuft wieder an
    const six = (f) => [0, 1, 2, 3, 4, 5].map(f).join(), rings = done.rings && JSON.parse(done.rings), got = rings ? six((i) => rings[i] || 0) : null, human = done.winner !== null && done.winner !== undefined && done.winner < humans;
    const want = mode === 'dragon' ? (done.won ? six((i) => +(i < humans)) : null) : human ? six((i) => +(i === done.winner)) : null;
    if (got !== want) errs.push(`Ring falsch: ${got} statt ${want}`);
    await p.click('#again'); await p.waitForTimeout(60);
    if (!(await p.evaluate(() => window.diceSiege.g.round === 1 && !window.diceSiege.g.over && document.querySelector('#veil').hidden))) errs.push('Revanche startet nicht');
  }
  if (!done) errs.push('nicht fertig geworden');
  console.log(`${width}x${height} ${mode}, ${humans} Menschen, ${bots} Bots:`, done ? `${done.title} (Runde ${done.round}, ${done.turns} Züge)` : '', errs.length ? errs : 'ok');
  await c.close(); return !errs.length;
}
(async () => {
  const b = await chromium.launch(), games = [[1, 1], [1, 3], [1, 5], [2, 0], [2, 2], [3, 0], [3, 2], [4, 0], [5, 0], [5, 1], [6, 0], [6, 0], [1, 0, 'dragon'], [2, 0, 'dragon'], [3, 1, 'dragon'], [4, 0, 'dragon'], [5, 0, 'dragon'], [6, 0, 'dragon']];
  let ok = true, k = 0;
  await Promise.all([0, 1, 2, 3].map(async () => { while (k < games.length) { const j = k++, [h, n, m = 'siege'] = games[j]; ok = await match(b, h, n, m, j) && ok; } }));
  await b.close(); process.exit(ok ? 0 : 1);
})();
