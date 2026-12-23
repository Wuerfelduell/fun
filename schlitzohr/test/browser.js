// Spielt ganze Pokale in einem simulierten Handy, nur über die Knöpfe. Die Uhr wird von Hand gestellt.
// Aufruf: node schlitzohr/test/browser.js [Bilderordner]   (braucht Playwright)
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..'), OUT = process.argv[2];
const TYP = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', woff2: 'font/woff2' };
const srv = http.createServer((q, a) => {
  let p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (p.endsWith(path.sep)) p += 'index.html';
  fs.readFile(p, (e, d) => { a.writeHead(e ? 404 : 200, { 'content-type': TYP[p.split('.').pop()] || 'text/plain' }); a.end(e ? '' : d); });
});

async function cup(b, port, name, w, h, n, strecke = -1) {
  const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }), p = await c.newPage(), bad = [];
  p.on('pageerror', (e) => bad.push(e.stack)); p.on('console', (m) => { if (m.type() === 'error') bad.push(m.text()); });
  await p.addInitScript((m) => { if (!localStorage.getItem('schlitzohr.strecke')) localStorage.setItem('schlitzohr.strecke', m); }, strecke);
  await p.addInitScript(() => { const raf = window.requestAnimationFrame.bind(window); let first = true; window.requestAnimationFrame = (f) => { if (first) { first = false; return raf(f); } return 0; }; });
  await p.goto(`http://localhost:${port}/schlitzohr/${n ? '?players=' + n : ''}`); await p.waitForTimeout(400);
  const shot = async (k) => { if (OUT) await p.screenshot({ path: path.join(OUT, `${name}-${k}.jpg`), type: 'jpeg', quality: 85 }); };
  // Drückt die Knöpfe wie ein Mensch: schaut voraus, reagiert aber spät. Läuft, bis die Bedingung gilt.
  const run = (max, want) => p.evaluate(([max, want]) => {
    const T = SchlitzTest, S = Schlitz, zs = [...document.querySelectorAll('.zone')]; let i = 0;
    if (window.of !== T.world) { window.of = T.world; window.hands = zs.map(() => S.newBot(1)); window.lag = zs.map(() => []); }
    const done = { rennen: () => T.phase === 'race' && T.world.t > 4.5, raus: () => T.world.cars.some((c) => c.fly > .6 && c.fly < 1.2), pfote: () => T.world.paw && T.world.paw.t > .8, tatze: () => T.world.paw && T.world.paw.t > 1.25, luft: () => T.world.cars.some((c) => c.air > .3 && c.air < .7), zug: () => T.world.train && T.world.train.t > .7, sauger: () => T.world.vac && Math.abs(T.world.vac.x - 50) > 24 && Math.abs(T.world.vac.x - 50) < 40, ampel: () => document.querySelectorAll('#lamps i.on').length === 2, ende: () => T.phase === 'over', lauf: () => T.heat === 1 && T.phase === 'ready' }[want];
    for (; i < max && !done(); i++) {
      zs.forEach((z, k) => { const seat = +z.dataset.s, c = T.world.cars.find((o) => o.seat === seat); lag[k].push(S.think(T.world, c, hands[k], 1 / 60)); const on = lag[k].length > 5 && lag[k].shift(); if (on !== T.gas[seat]) z.dispatchEvent(new PointerEvent(on ? 'pointerdown' : 'pointerup', { pointerId: 50 + k, bubbles: true, cancelable: true })); });
      T.tick(1 / 60, true);
    }
    T.tick(1 / 60); return done();
  }, [max, want]);
  if (!n) { await p.evaluate(() => { for (let i = 0; i < 300; i++) SchlitzTest.tick(1 / 60, i < 299); }); await shot('start'); await p.click('#pickN button:nth-child(2)'); await p.click('#btnStart'); n = 2; }
  for (let r = 0; r < 4; r++) {
    await p.evaluate(() => SchlitzTest.tick(1 / 60)); await p.waitForTimeout(350); if (r === 0) await shot('bereit');
    for (const z of await p.$$('.zone')) await z.tap();
    if (!await run(400, 'ampel')) bad.push('Ampel geht nicht an'); if (!r) await shot('ampel');
    if (!await run(1200, 'rennen')) bad.push('Rennen läuft nicht'); await shot('rennen' + r);
    for (const k of (strecke === -1 ? [[], ['raus'], ['luft'], ['pfote', 'tatze']] : [['zug'], ['sauger'], ['raus'], ['luft']])[r]) { await run(1500, k); await shot(k); }
    if (n > 4) {   // zweiter Lauf mit den anderen
      if (!await run(7200, 'lauf')) bad.push('Zweiter Lauf kommt nicht'); await p.waitForTimeout(350); if (!r) await shot('lauf2');
      for (const z of await p.$$('.zone')) await z.tap();
    }
    if (!await run(7200, 'ende')) { bad.push('Rennen endet nicht: ' + await p.evaluate(() => JSON.stringify([SchlitzTest.phase, SchlitzTest.gas, SchlitzTest.world.t, SchlitzTest.world.cars.map((c) => [c.s, c.v, c.place, c.fly, c.gas])]))); await shot('fest'); break; } if (r % 3 === 0) await shot('karte' + r); if (r < 3) await p.click('#btnAgain');
  }
  if (bad.length) { console.log(name, 'FEHLER', bad.join('\n')); await c.close(); return 1; }
  const pts = await p.evaluate(() => SchlitzTest.points.join('/'));
  await p.click('#btnAgain'); await p.click('#btnPause'); if (!await p.evaluate(() => SchlitzTest.paused)) bad.push('Pause geht nicht'); await shot('pause'); await p.click('#btnGo');
  console.log(name, n, 'Punkte', pts, bad.length ? 'FEHLER ' + bad.join('\n') : 'ok'); await c.close(); return bad.length;
}

srv.listen(0, async () => {
  const port = srv.address().port, b = await chromium.launch(); if (OUT) fs.mkdirSync(OUT, { recursive: true });
  const bad = await Promise.all([['klein', 360, 640, 4], ['pixel', 412, 839, 1], ['iphone', 390, 750, 0], ['drei', 390, 844, 3], ['quer', 800, 360, 4], ['quersolo', 740, 360, 1], ['klein2', 360, 640, 4, -2], ['pixel2', 412, 839, 1, -2], ['drei2', 390, 750, 3, -2], ['quer2', 800, 360, 2, -2], ['fuenf', 360, 640, 5], ['sechs', 360, 640, 6, -2], ['sechsquer', 640, 360, 6], ['dreiquer', 740, 360, 3]].map((a) => cup(b, port, ...a)));
  await b.close(); srv.close(); process.exit(bad.some(Boolean) ? 1 : 0);
});
