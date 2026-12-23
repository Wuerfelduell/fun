// Spielt ganze Partien in einem simulierten Handy, nur über die Knöpfe. Die Uhr wird von Hand gestellt.
// Aufruf: node autoscooter/test/browser.js [Bilderordner]   (braucht Playwright)
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..'), OUT = process.argv[2];
const TYP = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', woff2: 'font/woff2' };
const srv = http.createServer((q, a) => {
  let p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (p.endsWith(path.sep)) p += 'index.html';
  fs.readFile(p, (e, d) => { a.writeHead(e ? 404 : 200, { 'content-type': TYP[p.split('.').pop()] || 'text/plain' }); a.end(e ? '' : d); });
});

// set: gespeicherte Einstellungen (art, bots, teams, tour); station: Tour ab dieser Station statt freiem Spiel
async function match(b, port, name, w, h, n, set = {}, station = -1) {
  const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }), p = await c.newPage(), bad = [];
  p.on('pageerror', (e) => bad.push(e.stack)); p.on('console', (m) => { if (m.type() === 'error') bad.push(m.text()); });
  await p.addInitScript((o) => { for (const k in o) localStorage.setItem('autoscooter.' + k, JSON.stringify(o[k])); }, set);
  // Nur das erste Bild läuft von selbst, danach stellt der Test die Uhr
  await p.addInitScript(() => { const raf = window.requestAnimationFrame.bind(window); let first = true; window.requestAnimationFrame = (f) => { if (first) { first = false; return raf(f); } return 0; }; });
  await p.goto(`http://localhost:${port}/autoscooter/${n ? '?players=' + n : ''}`); await p.waitForTimeout(400);
  const shot = async (k) => { if (OUT) await p.screenshot({ path: path.join(OUT, `${name}-${k}.jpg`), type: 'jpeg', quality: 85 }); };
  const idle = (k) => p.evaluate((m) => { for (let i = 0; i < m; i++) AutoscooterTest.tick(1 / 60, i < m - 1); }, k);
  if (!n) { await idle(180); await shot('start'); await p.click('#pickN button:nth-child(2)'); await shot('start2'); await p.click('#btnStart'); n = 2; }
  if (n === 1) { await idle(60); await shot('start'); if (station < 0) await p.click('#btnStart'); else { await p.click('#btnTour'); await shot('tour'); await p.click(`#tourList button:nth-child(${station + 1})`); } }
  await idle(1); await shot('bereit');
  if (n > 4) for (const z of await p.$$('.zone')) { const q = await z.boundingBox(), a = Math.max(q.width, q.height), c = Math.min(q.width, q.height); if (a < 90 || c < 64) bad.push(`Knopf zu klein: ${a} x ${c}`); }
  for (const z of await p.$$('.zone')) await z.tap();
  // Zufällige, aber menschenähnliche Knopfdrücke, höchstens so viele Bilder am Stück, bis die Bedingung gilt
  const run = (steps, goal) => p.evaluate(([max, want]) => {
    const T = AutoscooterTest, zs = [...document.querySelectorAll('.zone')], w = () => T.world;
    const done = {
      fahrt: () => T.phase === 'play' && w().t > 2.5, spaet: () => w().t > 10 || w().over, punkt: () => !!document.querySelector('.say .rows'),
      raus: () => w().over || w().cars.some((o) => !o.alive && w().t - o.fellAt > 1.5), nie: () => false,
    }[want];
    let i = 0;
    for (; i < max && T.phase !== 'over' && !done(); i++) {
      zs.forEach((z, k) => { if (Math.random() < 0.09) z.dispatchEvent(new PointerEvent(z.classList.contains('down') ? 'pointerup' : 'pointerdown', { pointerId: 50 + k, bubbles: true, cancelable: true })); });
      T.tick(1 / 60, true);
    }
    T.tick(1 / 60);
    return [T.phase, w().arena, T.score.join('/'), i, w().mode];
  }, [steps, goal]);
  await run(90, 'nie'); await shot('zahl'); await run(400, 'fahrt'); await shot('fahrt'); await run(3000, 'raus'); await shot('raus');
  await run(3000, 'punkt'); await idle(12); await p.waitForTimeout(700); await shot('punkt');
  const seen = new Set(); let r, t = 0;
  do {
    r = await run(60, 'nie'); t += 60;
    if (r[0] === 'play' && !seen.has(r[1] + r[4])) { seen.add(r[1] + r[4]); await run(900, 'spaet'); await shot(r[1] + '-' + r[4]); }
  } while (r[0] !== 'over' && t < 60 * 900);
  await idle(20); await shot('ende');
  if (r[0] !== 'over') bad.push('Partie endet nicht');
  await p.click('#btnAgain'); await p.click('#btnPause'); if (!await p.evaluate(() => AutoscooterTest.paused)) bad.push('Pause geht nicht'); await shot('pause');
  await p.click('#btnGo'); console.log(name, n, 'Punkte', r[2], bad.length ? 'FEHLER ' + bad.join('\n') : 'ok'); await c.close(); return bad.length;
}

srv.listen(0, async () => {
  const port = srv.address().port, b = await chromium.launch(); if (OUT) fs.mkdirSync(OUT, { recursive: true });
const bad = await Promise.all([
    ['klein', 360, 640, 4], ['pixel', 412, 839, 1, { bots: 1 }], ['iphone', 390, 750, 0], ['drei', 390, 844, 3, { art: 'sterne' }], ['quer', 800, 360, 4, { art: 'krone', teams: true }],
    ['quersolo', 740, 360, 1, { tour: [3, 2, 1] }, 3], ['team', 390, 780, 2, { teams: true, art: 'krone' }], ['tour', 360, 640, 1, { tour: [3, 2, 1, 1, 1, 1, 2, 3, 1] }, 9], ['ohne', 390, 780, 2, { bots: 0, art: 'oben' }],
    ['sechs', 360, 640, 6], ['sechsquer', 640, 360, 6, { teams: true }], ['fuenf', 844, 390, 5], ['fuenfhoch', 390, 780, 5, { teams: true, bots: 2, art: 'krone' }],
  ].map((a) => match(b, port, ...a)));
  await b.close(); srv.close(); process.exit(bad.some(Boolean) ? 1 : 0);
});
