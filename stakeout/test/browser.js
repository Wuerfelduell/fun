/* Drives the real page with random clicks until matches finish. Usage: node test/browser.js [outDir] */
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright'), path = require('path'), out = process.argv[2] || '/tmp';
const url = process.env.URL || 'file://' + path.resolve(__dirname, '../index.html');
const fast = () => { const st = window.setTimeout, an = Element.prototype.animate; window.setTimeout = (f, m, ...a) => st(f, m / 40, ...a); Element.prototype.animate = function (k, o) { return an.call(this, k, { ...o, duration: o.duration / 40 }); }; };
async function match(b, cpu, n) {
  const page = await b.newPage({ viewport: { width: 1280, height: 720 } }), errs = [], seen = {};
  page.on('pageerror', (e) => errs.push(e.message)); page.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  await page.addInitScript(fast); await page.goto(url);
  await page.click(`#mode [data-v="${+cpu}"]`); await page.click('#len [data-v="6"]'); await page.click('#start-go');
  const end = Date.now() + 45000; let won = null;
  while (Date.now() < end && !won) {
    won = await page.evaluate((seen) => {
      const pick = (l) => l[Math.floor(Math.random() * l.length)], q = (x) => [...document.querySelectorAll(x)];
      if (document.querySelector('#again')) return document.querySelector('#stage').innerText.replace(/\s+/g, ' ');
      const acts = q('.acts button:not(:disabled):not([aria-pressed])');
      if (acts.length) { pick(acts).click(); return null; }
      if (document.querySelector('#bet-go')) { pick(q('[data-bet]')).click(); document.querySelector('#bet-go').click(); return null; }
      if (!document.querySelector('#veil').hidden || !document.querySelector('#btn-end')) return null;
      const t = q('.hex.target:not(.o0),.hex.target:not(.o1)'), r = Math.random(), drop = document.querySelector('#btn-drop');
      if (t.length && r < 0.6) pick(t).dispatchEvent(new MouseEvent('click', { bubbles: true }));
      else if (drop && r < 0.75) drop.click();
      else if (r < 0.8 && !document.querySelector('#btn-bet').disabled) document.querySelector('#btn-bet').click();
      else if (r < 0.86 || /No moves/.test(document.querySelector('.say').textContent)) document.querySelector('#btn-end').click();
      else { const m = q('.hex.can:not(.target)'); if (m.length) pick(m).dispatchEvent(new MouseEvent('click', { bubbles: true })); }
      return null;
    }, seen);
    await page.waitForTimeout(8);
  }
  console.log(`match ${n} ${cpu ? 'cpu' : '2p'}:`, won || 'TIMED OUT', errs.length ? errs : 'no errors');
  await page.close(); return won && !errs.length;
}
async function shots(b) {
  for (const [n, w, h] of [['desk', 1440, 810], ['pane', 720, 800], ['phone', 390, 780], ['land', 844, 390]]) {
    const p = await b.newPage({ viewport: { width: w, height: h } }); await p.addInitScript(fast); await p.goto(url);
    const shot = (x) => p.screenshot({ path: `${out}/${n}-${x}.png` });
    await shot('start'); await p.click('#start-go'); await p.waitForSelector('#btn-end');
    const over = await p.evaluate(() => [document.documentElement.scrollWidth - innerWidth, document.documentElement.scrollHeight - innerHeight, document.querySelector('#table').scrollHeight - innerHeight, ...[...document.querySelectorAll('.card')].map((c) => c.scrollHeight - c.clientHeight)]);
    console.log(n, 'overflow x,y,table,cards', over.join(' '));
    /* March both sides at each other until a showdown opens. */
    for (let i = 0; i < 200 && !(await p.$('.acts button')); i++) {
      await p.evaluate(() => {
        const e = document.querySelector('#btn-end'); if (!e) return;
        const red = !!document.querySelector('#p0.on'), x = (g) => +g.getAttribute('transform').match(/-?[\d.]+/)[0] * (red ? 1 : -1);
        const best = (l) => [...l].sort((a, b) => x(b) - x(a))[0], c = (g) => g.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        if (!document.querySelector('#p0.on .moves i:not(.gone), #p1.on .moves i:not(.gone)')) { e.click(); return; }
        const tg = document.querySelectorAll('.hex.target');
        if (tg.length) c(best(tg)); else if (document.querySelector('#btn-drop')) document.querySelector('#btn-drop').click();
        else if (document.querySelector('.hex.sel')) e.click(); else c(best(document.querySelectorAll('.hex.can')));
      });
      await p.waitForTimeout(25);
      if (i === 6) await shot('play');
    }
    await shot('duel'); await p.close();
  }
}
(async () => {
  const b = await chromium.launch(); let ok = true;
  const jobs = [match(b, false, 1), match(b, false, 2), match(b, true, 3), match(b, true, 4), shots(b)];
  for (const r of await Promise.all(jobs)) if (r === null || r === false) ok = false;
  await b.close(); process.exit(ok ? 0 : 1);
})();
