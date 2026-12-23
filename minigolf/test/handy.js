/* Spielt am nachgestellten Handy mit echten Fingerzügen. Braucht Playwright und einen Webserver im Hauptordner:
   python3 -m http.server 8099 &  node minigolf/test/handy.js [2..6|bot|1] [Bahnen|von-bis] [Bildordner]   KLEIN=1 nimmt 360 × 640 */
const { chromium, devices } = require('playwright'), path = require('path');
const Bot = require('../bot.js'), G = require('../physik.js');
const [seat = '2', len = '6', dir = '/tmp'] = process.argv.slice(2);
const [from, to] = len.includes('-') ? len.split('-').map(Number) : [0, 0], want = from ? to - from + 1 : Number(len);
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext(process.env.KLEIN ? { viewport: { width: 360, height: 640 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } : devices['Pixel 7']), p = await ctx.newPage(), errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('http://localhost:8099/minigolf/?players=' + (seat === 'bot' ? 1 : seat)); await p.waitForTimeout(1500);
  await p.screenshot({ path: path.join(dir, 'g-menu.png') });
  if (seat === 'bot') await p.click('#seats button:nth-child(2)');
  if (from) await p.evaluate(([a, z]) => Spiel.start(Array.from({ length: z - a + 1 }, (_, i) => a - 1 + i)), [from, to]);
  else await p.click(`[data-len="${len}"]`); await p.waitForTimeout(700); await p.screenshot({ path: path.join(dir, 'g-intro.png') });
  let shots = 0, cards = 0; const seen = new Set(), t0 = Date.now(), limit = Number(process.env.SEK || 100) * 1000;
  while (Date.now() - t0 < limit) {
    const s = await p.evaluate(() => { const S = Spiel, w = S.world, q = S.players[S.cur]; return { mode: S.mode, bot: q && q.bot, lane: S.lane, i: q && q.i, still: q && q.ball && q.ball.still, tick: w && w.tick, balls: w && w.balls, items: w && w.items }; });
    if (s.mode === 'intro') { await p.touchscreen.tap(180, 360); continue; }
    if (s.mode === 'card') {
      cards++; await p.waitForTimeout(400); await p.screenshot({ path: path.join(dir, 'g-card.png') });
      if (await p.textContent('#btnNext') === 'Neue Runde') { console.log('Runde zu Ende:', await p.textContent('#cardTitle'), '|', await p.textContent('#cardText'), '| Ringe', await p.evaluate(() => localStorage.getItem('bande.rings'))); break; }
      await p.click('#btnNext'); continue;
    }
    if (s.mode !== 'aim' || s.bot || !s.still) { await p.waitForTimeout(60); continue; }
    const w = new G.World(G.build(s.lane), s.tick); w.quiet = true; w.balls = s.balls; w.items = s.items;
    const plan = new Bot.Planner(w, s.i, 90); while (!plan.work(200)); const { angle, power } = plan.best, d = 14 + power * 150;
    await p.mouse.move(180, 360); await p.mouse.down(); await p.mouse.move(180 - Math.cos(angle) * d / 2, 360 - Math.sin(angle) * d / 2); await p.mouse.move(180 - Math.cos(angle) * d, 360 - Math.sin(angle) * d);
    if (!seen.has(s.lane.id)) { seen.add(s.lane.id); await p.waitForTimeout(60); await p.screenshot({ path: path.join(dir, `g-${s.lane.id}.png`) }); }
    await p.mouse.up(); shots++; await p.waitForTimeout(120);
  }
  console.log(seat, 'Bahnen', cards, 'Schläge', shots, 'Sekunden', Math.round((Date.now() - t0) / 1000), 'Fehler', errs);
  await b.close(); process.exitCode = errs.length || cards < want ? 1 : 0;
})();
