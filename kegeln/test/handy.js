/* Spielt eine ganze Partie am nachgestellten Handy mit echten Wischern. Braucht Playwright und einen Webserver im Hauptordner:
   python3 -m http.server 8099 &  node kegeln/test/handy.js [2 bis 6|bot|bots] [abend|haus|ansage] [Bildordner] [Breite x Höhe] [bahn,bahn,...] */
const { chromium, devices } = require('playwright'), path = require('path');
const [seat = '2', kind = 'abend', dir = '/tmp', size = '', lanes = ''] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] }), dev = { ...devices['Pixel 7'], deviceScaleFactor: 1 }; if (size) { const [width, height] = size.split('x').map(Number); dev.viewport = { width, height }; }
  const p = await (await b.newContext(dev)).newPage(), errs = [], c = await p.context().newCDPSession(p); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  const tag = [seat, kind, size || 'p7'].join('-'), seen = new Set(), pic = async n => { if (seen.has(n)) return; seen.add(n); await p.screenshot({ path: path.join(dir, `k-${tag}-${n}.png`) }); };
  const touch = (type, x, y, t) => c.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }], timestamp: t });
  /** Wischen: von (x, y) um dx, dy in sec Sekunden, bow = Bogen nach rechts in Pixeln */
  async function wipe(x, y, dx, dy, sec, bow) { const t = Date.now() / 1000, n = 10; await touch('touchStart', x, y, t); for (let i = 1; i <= n; i++) { const u = i / n; await touch('touchMove', x + dx * u + Math.sin(u * Math.PI) * bow, y - dy * u, t + sec * u); } await touch('touchEnd', 0, 0, t + sec + 0.004); }
  await p.goto('http://localhost:8099/kegeln/?players=' + (Number(seat) || 1)); await p.waitForTimeout(1500); await pic('menu'); if (seat === 'bot') { await p.click('#btnPractice'); await pic('ueben'); await p.click('#btnPracticeBack'); }
  if (seat === 'bots') await p.click('#seats button:nth-child(2)'); await p.click(`[data-kind=${kind}]`); if (lanes) await p.evaluate(l => { Spiel.setLanes(l); Spiel.lane(); }, lanes.split(',')); await p.evaluate(() => { Spiel.tempo = 3; });
  const W = dev.viewport.width, H = dev.viewport.height, t0 = Date.now(); let throws = 0, cards = 0, nasty = 0, placed = 0, old = '', stuck = Date.now();
  while (Date.now() - t0 < 280000) {
    const s = await p.evaluate(() => ({ mode: Spiel.mode, bot: Spiel.cur && Spiel.cur.bot, pb: Spiel.prev && Spiel.prev.bot, nr: Spiel.nr, tn: Spiel.throwNr, say: document.querySelector('#say.show') && document.querySelector('#say').innerText, id: Spiel.world.lane.id, i: Spiel.cur && Spiel.cur.i }));
    const key = JSON.stringify(s); if (key !== old) { old = key; stuck = Date.now(); } else if (Date.now() - stuck > 45000) { errs.push('hängt: ' + key); await pic('haengt'); break; }
    if (s.mode === 'intro') { await p.waitForTimeout(400); await pic('intro-' + s.id); }
    else if (s.mode === 'result' && s.say) await pic('sagt-' + s.say.split('\n')[0].replace(/\W/g, ''));
    else if (s.mode === 'roll') await pic('rollt-' + s.id);
    else if (s.mode === 'nasty' && !s.pb) { nasty++; if (nasty % 2) { await p.click('#hand button:first-child'); await p.waitForTimeout(250); const y = H * 0.45; await touch('touchStart', W * 0.45, y); await touch('touchEnd'); await p.waitForTimeout(150); await pic('gemein'); } await p.click('#hand .go'); }
    else if (s.mode === 'ansage' && !s.bot) { await p.waitForTimeout(80); await pic('ansage'); await p.click(`#hand button:nth-child(${3 + Math.random() * 6 | 0})`); }
    else if (s.mode === 'place' && !s.bot) { placed++; await pic('hausnummer'); const l = p.locator('#houses button:not(:disabled)'); await l.nth(Math.random() * await l.count() | 0).click(); await p.waitForTimeout(150); }
    else if (s.mode === 'card') { cards++; await p.waitForTimeout(500); const btn = await p.textContent('#btnNext'), end = btn === 'Nochmal'; await pic(end ? 'ende' : 'karte' + s.nr); console.log(s.id, '|', await p.textContent('#cardTitle'), '|', (await p.locator('.line').allInnerTexts()).map(t => t.replace(/\s+/g, ' ')).join(' / ')); if (end) break; await p.click('#btnNext'); }
    else if (s.mode === 'aim' && !s.bot) {
      await p.waitForTimeout(120); await pic('zielt-' + s.id + s.tn); const g = () => Math.random() + Math.random() - 1, before = await p.evaluate(() => Spiel.startX);
      if (throws % 3 === 0) { const t = Date.now() / 1000; await touch('touchStart', W * 0.5, H * 0.75, t); for (let i = 1; i < 6; i++) await touch('touchMove', W * 0.5 + i * 4, H * 0.75, t + i * 0.05); await touch('touchEnd', 0, 0, t + 0.4); const x = await p.evaluate(() => [Spiel.startX, Spiel.mode]); if (x[1] !== 'aim' || (x[0] <= before && before < 0.95)) errs.push('Schieben geht nicht ' + x); }
      await wipe(W * 0.5, H * 0.8, g() * 25, H * 0.33, 0.17 + Math.random() * 0.1, throws % 4 === 3 ? 25 : 0); throws++; await p.waitForTimeout(60); const m = await p.evaluate(() => Spiel.mode); if (m === 'aim') errs.push('Wurf kam nicht an');
    } else await p.waitForTimeout(30);
  }
  console.log(tag, 'Karten', cards, 'Würfe', throws, 'Gemeinheiten', nasty, 'Hausnummern', placed, 'Sekunden', Math.round((Date.now() - t0) / 1000), 'Fehler', errs); await b.close(); process.exitCode = errs.length || cards < 4 ? 1 : 0;
})();
