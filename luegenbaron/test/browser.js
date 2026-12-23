// Spielt ganze Partien in einem simulierten Handy durch, nur mit Tippen.
// Aufruf: node luegenbaron/test/browser.js [Bilderordner]   (braucht Playwright)
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..'), BILDER = process.argv[2];
const TYP = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', woff2: 'font/woff2' };
const srv = http.createServer((q, a) => {
  let p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (p.endsWith(path.sep)) p += 'index.html';
  fs.readFile(p, (e, d) => { a.writeHead(e ? 404 : 200, { 'content-type': TYP[p.split('.').pop()] || 'text/plain' }); a.end(e ? '' : d); });
});
async function partie(b, port, name, w, h, q, vor = []) {
  const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }), p = await c.newPage(), fehler = new Set(), da = new Set();
  p.on('pageerror', (e) => fehler.add(e.message)); p.on('console', (m) => { if (m.type() === 'error') fehler.add(m.text()); });
  await p.addInitScript(() => { window.TESTLAUF = 0.12; });
  await p.goto(`http://localhost:${port}/luegenbaron/${q}`);
  for (const v of vor) await p.tap(v);
  const bild = async (n) => {
    if (da.has(n)) return; da.add(n);
    // Nichts darf über den Rand ragen oder abgeschnitten sein.
    const eng = await p.evaluate(() => {
      const W = innerWidth, H = innerHeight, l = [];
      for (const e of document.querySelectorAll('#app button, #app h1, #app h2, #app p, .pad > *, .ansage, .ruf')) { if (document.querySelector('#blatt:not([hidden])')) break; const r = e.getBoundingClientRect(); if (r.width && (r.left < -1 || r.right > W + 1 || r.top < -1 || r.bottom > H + 1 || e.scrollWidth > e.clientWidth + 2)) l.push(e.className + ':' + e.textContent.slice(0, 25)); }
      const bü = document.querySelector('.bühne'); if (bü && bü.scrollHeight > bü.clientHeight + 2) l.push('Bühne zu voll');
      return l;
    });
    if (eng.length) console.log(`  ${name}/${n} eng:`, eng.join(' | '));
    if (BILDER) await p.screenshot({ path: path.join(BILDER, `${name}-${n}.png`) });
  };
  await bild('start'); await p.tap('[data-a=los]'); await bild('regeln'); await p.tap('#blatt [data-a=zurueck]');
  const t0 = Date.now(); let ende = false, geladen = false;
  while (Date.now() - t0 < 90000) {
    const z = await p.evaluate(() => ({ schritt: Spiel.schritt, runde: Spiel.s.round, laune: Spiel.s.laune, stein: !!document.querySelector('[data-a=luege]'), liste: [...document.querySelectorAll('[data-klage]')].map((e) => e.dataset.klage), gewonnen: !!document.querySelector('.bühne .folge .ding') }));
    if (z.schritt === 'ende') { await bild('ende'); ende = true; break; }
    if (z.schritt === 'gib') {
      if (z.runde === 3 && !geladen) { geladen = true; await p.reload(); await p.tap('[data-a=weiterspielen]'); if (await p.evaluate(() => Spiel.s.round) !== 3) fehler.add('Weiterspielen verliert die Runde'); continue; }
      await bild('gib'); await p.tap('[data-a=bin]');
    } else if (z.schritt === 'geheim') {
      for (let k = Math.floor(Math.random() * 5); k--;) await p.tap(Math.random() < 0.5 ? '[data-a=mehr]' : '[data-a=weniger]');
      if (await p.$('[data-a=luege]')) await p.tap(Math.random() < 0.5 ? '[data-a=luege]' : '[data-a=ehrlich]');
      await bild('geheim'); if (z.laune) await bild('laune-' + z.laune); if (z.runde > 4) await bild('geheim-spaet'); await p.tap('[data-a=zu]');
    } else if (z.schritt === 'bereit') { await bild('bereit'); await p.tap('[data-a=bereit]'); }
    else if (z.schritt === 'ansagen') { await p.waitForTimeout(90); await bild('ansagen'); await p.waitForTimeout(30); }
    else if (z.schritt === 'licht') {
      await p.waitForTimeout(80); await bild('licht');
      if (Math.random() < 0.4 && await p.$('[data-schwur]')) { await p.tap('[data-schwur]', { timeout: 300 }).catch(() => {}); await p.waitForTimeout(40); }
      if (await p.$('.stempel')) await bild('schwur');
      const k = z.liste[Math.floor(Math.random() * z.liste.length)];
      if (k !== undefined) await p.tap(`[data-${Math.random() < 0.5 ? 'klage' : 'glaub'}="${k}"]`, { timeout: 400 }).catch(() => {});
    } else if (z.schritt === 'wirbel') { await bild('wirbel'); await p.waitForTimeout(30); }
    else if (z.schritt === 'ergebnis') { await p.waitForTimeout(140); await bild(z.gewonnen ? 'verkauft' : 'erwischt'); await p.tap('[data-a=weiter]:not([disabled])', { timeout: 1500 }).catch(() => {}); }
  }
  console.log(name, ende ? 'fertig gespielt' : 'NICHT FERTIG bei ' + await p.evaluate(() => Spiel.schritt), fehler.size ? 'FEHLER ' + [...fehler].join(' | ') : 'ohne Fehler');
  await c.close(); return ende && !fehler.size;
}
(async () => {
  await new Promise((r) => srv.listen(0, r)); const port = srv.address().port, b = await chromium.launch();
  const ok = await Promise.all([
    partie(b, port, 'solo', 360, 640, '?players=1', ['[data-a=laenge][data-i="1"]']),
    partie(b, port, 'zwei', 412, 800, '?players=2', ['[data-a=laenge][data-i="1"]', '[data-a=staerke][data-i="1"]']),
    partie(b, port, 'drei', 360, 640, '?players=3', ['[data-a=sitz][data-i="3"]', '[data-a=sitz][data-i="3"]']),
    partie(b, port, 'vier', 360, 640, '?players=4', ['[data-a=laenge][data-i="1"]']),
    partie(b, port, 'fünf', 360, 640, '?players=5'),
    partie(b, port, 'sechs', 360, 640, '?players=6', ['[data-a=laenge][data-i="1"]']),
    partie(b, port, 'sechsquer', 640, 360, '?players=6'),
    partie(b, port, 'vierzwei', 360, 640, '?players=4', ['[data-a=sitz][data-i="4"]', '[data-a=sitz][data-i="4"]', '[data-a=sitz][data-i="5"]', '[data-a=sitz][data-i="5"]']),
  ]);
  await b.close(); srv.close(); process.exit(ok.every(Boolean) ? 0 : 1);
})();
