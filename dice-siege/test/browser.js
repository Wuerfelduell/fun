/* Spielt ganze Partien in der echten Seite, mit zufällig tippenden Menschen und echten Bots.
   Aufruf: URL=http://localhost:8123/fun/dice-siege/ node test/browser.js */
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const base = process.env.URL || 'http://localhost:8123/fun/dice-siege/';
const fast = () => { const st = window.setTimeout; window.setTimeout = (f, m, ...a) => st(f, m / 40, ...a); };
async function match(b, humans, bots) {
  const c = await b.newContext({ viewport: { width: 360, height: 640 }, isMobile: true, hasTouch: true }), p = await c.newPage(), errs = [];
  p.setDefaultTimeout(5000); p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  await p.addInitScript(fast); await p.goto(`${base}?players=${humans}`);
  await p.click(`#bots button:nth-child(${bots + 1})`); await p.click('#goBtn');
  const end = Date.now() + 40000; let done = null;
  while (!done && Date.now() < end) {
    done = await p.evaluate(() => {
      const q = (s) => document.querySelector(s), on = (s) => q(s) && !q(s).disabled, pick = (l) => l[Math.floor(Math.random() * l.length)], r = Math.random();
      if (q('#winOv.show')) return { title: q('#winTitle').innerText, rings: localStorage.getItem('bande.rings'), winner: window.diceSiege.g.winner, turns: window.diceSiege.g.turns };
      if (q('.overlay.show') || window.diceSiege.busy) return null;
      const aim = [...document.querySelectorAll('.player.aim')], buys = [...document.querySelectorAll('[data-buy]:not(:disabled)')], bets = [...document.querySelectorAll('[data-gamble]:not(:disabled)')], dice = [...document.querySelectorAll('.die')];
      if (aim.length && r < 0.1) pick(aim).click(); else if (r < 0.2) pick(dice).click(); else if (on('#rollBtn') && r < 0.6) q('#rollBtn').click();
      else if (bets.length && r < 0.7) pick(bets).click(); else if (on('#bankBtn')) q('#bankBtn').click(); else if (buys.length && r < 0.8) pick(buys).click(); else if (on('#endBtn')) q('#endBtn').click();
      return null;
    });
    await p.waitForTimeout(6);
  }
  let ok = !!done && !errs.length;
  if (done) { // Ring nur für Menschen, und die Revanche läuft wieder an
    const human = done.winner !== null && done.winner < humans, want = human ? [0, 1, 2, 3].map((i) => +(i === done.winner)).join() : null;
    if ((done.rings && JSON.parse(done.rings).join()) !== want) { ok = false; errs.push('Ring falsch: ' + done.rings); }
    await p.click('#againBtn');
    if (!(await p.evaluate(() => window.diceSiege.g.turns === 1 && !window.diceSiege.busy && !document.querySelector('.overlay.show')))) { ok = false; errs.push('Revanche startet nicht'); }
  }
  console.log(`${humans} Menschen, ${bots} Bots:`, done ? `${done.title} (${done.turns} Züge)` : 'NICHT FERTIG', errs.length ? errs : 'ok');
  await c.close(); return ok;
}
(async () => {
  const b = await chromium.launch(), games = [[1, 1], [1, 2], [1, 3], [2, 0], [2, 2], [3, 0], [3, 1], [4, 0]];
  const r = await Promise.all(games.map(([h, n]) => match(b, h, n)));
  await b.close(); process.exit(r.every(Boolean) ? 0 : 1);
})();
