/* TEAM=1: zwei gegen zwei oder drei gegen drei, TEAM=2: drei Paare. DECK=krapfen,fassl,nervoes,wind: Ereignisse vorgeben.
   Spielt am nachgestellten Handy mit echten Fingerzügen. Braucht Playwright und einen Webserver im Hauptordner:
   python3 -m http.server 8099 &  node eisstock/test/handy.js [2|3|4|5|6|bot|bots] [wild|klassisch] [Bildordner] [Breite x Höhe] */
const { chromium, devices } = require('playwright'), path = require('path'), Bot = require('../bot.js'), G = require('../physik.js');
const [seat = '2', kind = 'wild', dir = '/tmp', size = ''] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch(), dev = { ...devices['Pixel 7'], deviceScaleFactor: 1 }; if (size) { const [width, height] = size.split('x').map(Number); dev.viewport = { width, height }; }
  const p = await (await b.newContext(dev)).newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  const pic = n => p.screenshot({ path: path.join(dir, `e-${seat}-${n}.png`) });
  await p.goto('http://localhost:8099/eisstock/?players=' + (Number(seat) || 1)); await p.waitForTimeout(700); await pic('menu');
  if (seat === 'bots') await p.click('#seats button:nth-child(2)'); if (process.env.TEAM) await p.click(`${seat === '6' ? '#six' : '#team'} button:nth-child(${Number(process.env.TEAM) + 1})`); await p.click(`[data-kind=${kind}]`); if (process.env.DECK) await p.evaluate(d => { Spiel.setDeck(d.split(',')); Spiel.kehre(); }, process.env.DECK); await p.evaluate(() => { Spiel.tempo = 3; });
  let shots = 0, cards = 0, last = -1; const t0 = Date.now(), who = [];
  while (Date.now() - t0 < 150000) {
    const s = await p.evaluate(() => { const w = Spiel.world, q = Spiel.players[Spiel.cur]; return { mode: Spiel.mode, cu: Spiel.cu, nr: Spiel.nr, bot: q.bot, i: q.i, hand: q.hand, left: q.left, pull: Spiel.pull, cam: Spiel.cam, name: Spiel.ev && Spiel.ev.name, w: { ice: w.ice, stocks: w.stocks, daube: w.daube, sides: w.sides, treats: w.treats } }; });
    if (s.mode === 'card') {
      cards++; await p.waitForTimeout(350); await pic('karte' + s.nr); const btn = await p.textContent('#btnNext'); console.log(s.name, '|', await p.textContent('#cardTitle'), '|', await p.textContent('#cardText'));
      if (btn === 'Nochmal') { console.log('Ende, Ringe', await p.evaluate(() => localStorage.getItem('bande.rings'))); break; } await p.click('#btnNext'); continue;
    }
    if (s.mode === 'measure') { if (last !== 100 + s.nr) { last = 100 + s.nr; await p.waitForTimeout(600); await pic('messen' + s.nr); } continue; }
    if (s.mode !== 'aim' || s.bot || s.cu > 0.02) { await p.waitForTimeout(40); continue; }
    const w = Object.assign(Object.create(G.World.prototype), { ...s.w, tick: 0, events: [], quiet: true }), plan = new Bot.Planner(w, s.i, s.hand, 'mittel', s.left); while (!plan.work(200)); const q = plan.shot();
    if (kind === 'wild') await p.click(`#hand button:nth-child(${['normal', 'dick', 'pick'].indexOf(q.type) + 1})`);
    if (q.spin) await p.click(q.spin < 0 ? '#btnLeft' : '#btnRight');
    // Weltrichtung zurück in eine Zugrichtung am Bild, wie in spiel.js
    const d = 14 + q.power * s.pull, C = s.cam, sn = Math.sin(C.th), cs = Math.cos(C.th), at = (x, y) => { const dy = y - C.ty + cs * C.D, dep = dy * cs + sn * C.D * sn, up = dy * sn - sn * C.D * cs; return [C.s * C.D * x / dep, -C.s * C.D * up / dep]; }, o = at(0, 0), e = at(Math.sin(q.angle) * 9, Math.cos(q.angle) * 9), l = Math.hypot(e[0] - o[0], e[1] - o[1]), ux = (e[0] - o[0]) / l, uy = (e[1] - o[1]) / l, x = 200, y = 380;
    await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x - ux * d / 2, y - uy * d / 2); await p.mouse.move(x - ux * d, y - uy * d);
    if (last !== s.nr && w.stocks.length > 2) { last = s.nr; await p.waitForTimeout(80); await pic('zielen' + s.nr); }
    await p.mouse.up(); who.push(s.i); shots++; await p.waitForTimeout(60); const m = await p.evaluate(() => Spiel.mode); if (m !== 'slide' && m !== 'aim') errs.push('Schuss kam nicht an: ' + m);
  }
  console.log(seat, kind, 'Kehren', cards, 'Schüsse', shots, who.join(''), 'Sekunden', Math.round((Date.now() - t0) / 1000), 'Fehler', errs); await b.close(); process.exitCode = errs.length || cards < 3 ? 1 : 0;
})();
