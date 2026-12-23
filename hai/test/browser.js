// Spielt ganze Partien in einem simulierten Handy durch, nur mit Tippen.
// Aufruf: node hai/test/browser.js [Bilderordner]   (braucht Playwright)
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
  await p.addInitScript(() => { window.TESTLAUF = 0.08; });
  await p.goto(`http://localhost:${port}/hai/${q}`);
  for (const v of vor) await p.tap(v);
  const bild = async (n) => {
    if (da.has(n)) return; da.add(n);
    // Nichts darf über den Rand ragen, überlaufen oder abgeschnitten sein.
    const eng = await p.evaluate(() => {
      const l = [];
      for (const e of document.querySelectorAll('#app button, #app h1, #app h2, #app p, .seite > *, .karte')) {
        const r = e.getBoundingClientRect(); if (!r.width) continue;
        if (r.left < -1 || r.right > innerWidth + 1 || r.top < -1 || r.bottom > innerHeight + 1 || e.scrollWidth > e.clientWidth + 2) l.push(e.className + ':' + e.textContent.slice(0, 30));
      }
      const m = document.querySelector('.mitte'); if (m) for (const e of m.children) if (e.getBoundingClientRect().height > m.clientHeight + 6) l.push('Pult zu voll: ' + m.textContent.slice(0, 40));
      return l;
    });
    if (eng.length) console.log(`  ${name}/${n} eng:`, eng.join(' | '));
    if (BILDER) { await p.waitForTimeout(260); await p.screenshot({ path: path.join(BILDER, `${name}-${n}.png`) }); }
  };
  await bild('start'); await p.tap('[data-a=los]'); await p.waitForTimeout(280); await bild('regeln'); await p.tap('[data-a=gelesen]');
  const t0 = Date.now(); let ende = false, geladen = false;
  while (Date.now() - t0 < 60000) {
    const z = await p.evaluate(() => ({ w: Spiel.wartet, ph: Spiel.s.phase, r: Spiel.s.runde, ende: !!document.querySelector('.ende'), karte: !!document.querySelector('.karte') }));
    if (z.ende) { await p.waitForTimeout(900); await bild('ende'); ende = true; break; }
    if (!z.w) { await p.waitForTimeout(12); continue; }
    if (z.r === 3 && !geladen) {
      geladen = true; const vor2 = await p.evaluate(() => JSON.stringify(JSON.parse(localStorage.getItem('hai.stand')).f));
      await p.reload(); await p.tap('[data-a=weiterspielen]'); if (await p.evaluate(() => JSON.stringify(Spiel.s.f)) !== vor2) fehler.add('Weiterspielen verliert Häuser'); continue;
    }
    // Was auf dem Brett steht, muss der Miete aus den Regeln entsprechen.
    const falsch = await p.evaluate(() => Regeln.HAEUSER.filter((i) => Spiel.s.f[i][0] >= 0 && !document.querySelector('.szene') && document.querySelector(`.feld[data-f="${i}"] text`).textContent !== String(Regeln.miete(Spiel.s, i))));
    if (falsch.length) fehler.add('Falsche Miete auf dem Brett: ' + falsch);
    await bild(z.karte ? 'karte' : z.ph + (z.r > 4 ? '-spaet' : ''));
    const tipp = await p.evaluate(() => {
      const zug = Bot.zug(Spiel.s), k = [...document.querySelectorAll('[data-z]')];
      const t = k.find((e) => e.dataset.z === JSON.stringify(zug)) || k[Math.floor(Math.random() * k.length)];
      if (t) { t.setAttribute('data-tipp', ''); return true; }
      const f = document.querySelector(`.feld[data-f="${zug.f}"]`); f.setAttribute('data-tipp', ''); return true;
    });
    if (tipp) await p.tap('[data-tipp]', { timeout: 2000, force: true }).catch((e) => fehler.add(e.message.split('\n')[0]));
    await p.evaluate(() => document.querySelectorAll('[data-tipp]').forEach((e) => e.removeAttribute('data-tipp')));
  }
  console.log(name, ende ? 'fertig gespielt' : 'NICHT FERTIG bei ' + await p.evaluate(() => Spiel.s.phase), fehler.size ? 'FEHLER ' + [...fehler].join(' | ') : 'ohne Fehler');
  await c.close(); return ende && !fehler.size;
}
(async () => {
  await new Promise((r) => srv.listen(0, r)); const port = srv.address().port, b = await chromium.launch();
  const ok = await Promise.all([
    partie(b, port, 'solo', 360, 640, '?players=1'),
    partie(b, port, 'zwei', 412, 800, '?players=2', ['[data-a=runden][data-i="1"]']),
    partie(b, port, 'vier', 360, 640, '?players=4'),
    partie(b, port, 'sechs', 360, 640, '?players=6'),
    partie(b, port, 'fünf', 360, 640, '?players=5'),
  ]);
  await b.close(); srv.close(); process.exit(ok.every(Boolean) ? 0 : 1);
})();
