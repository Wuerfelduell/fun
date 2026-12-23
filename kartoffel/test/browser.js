// node kartoffel/test/browser.js [Bildordner]: spielt Partien mit 1 bis 6 Leuten auf einem simulierten Handy durch.
// Mit BLICK=5,6 nur die Partien mit so vielen Menschen. Braucht Playwright. Die Zeit läuft dabei schneller.
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const wurzel = path.join(__dirname, '../..'), bilder = process.argv[2];
const ART = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const server = http.createServer((q, a) => {
  let f = path.join(wurzel, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html';
  fs.readFile(f, (e, d) => { a.writeHead(e ? 404 : 200, { 'content-type': ART[path.extname(f)] || 'application/octet-stream' }); a.end(d); });
});
async function partie(browser, adresse, n, mitBots, stufe) {
  const name = `${n}${mitBots ? 'bots' : ''}${stufe !== undefined ? 's' + (stufe + 1) : ''}`;
  const seite = await browser.newPage({ viewport: n > 3 ? { width: 360, height: 640 } : { width: 412, height: 839 }, hasTouch: true });
  const fehler = []; seite.on('pageerror', (e) => fehler.push(e.message)); seite.on('response', (r) => r.status() >= 400 && fehler.push(r.url()));
  if (stufe !== undefined) await seite.addInitScript((x) => { if (!localStorage.getItem('kartoffel.offen')) localStorage.setItem('kartoffel.offen', x); }, stufe);
  await seite.addInitScript(() => { const r = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = (f) => r((t) => f(t * 3)); });
  const bild = (x) => bilder && seite.screenshot({ path: path.join(bilder, `${name}-${x}.png`) });
  await seite.goto(`${adresse}?players=${n}`);
  await seite.click('#menue'); await bild('pause');
  if (mitBots) { await seite.click(`[data-b="${4 - n}"]`); await seite.click('.neu'); } else await seite.click('.haupt');
  for (const k of await seite.$$('.karte')) await k.click();
  const gesehen = new Set(); let gepustet = 0, gemerkt = 0;
  for (const bis = Date.now() + 120e3; Date.now() < bis;) {
    if (await seite.isVisible('#blatt')) break;
    const lage = await seite.evaluate(() => {
      const q = (x) => document.querySelector(x), tipp = (e) => e.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true }));
      const s = Kartoffel.stand, p = q('.pusten:not(:disabled)');
      if (p && s.laeuft && Math.random() < .1) { p.click(); return p.disabled ? 'puste' : ''; }
      for (const f of document.querySelectorAll('.haelt:not(.bot)')) {
        const z = [...f.querySelectorAll('.ziel:not(.leer)')], b = z[Math.floor(Math.random() * z.length)];
        if (f.classList.contains('darf') ? Math.random() < .3 : Math.random() < .03) { tipp(b); if (f.querySelector('.wunsch')) return 'wunsch'; }
      }
      return q('#patsch') ? 'patsch' : !q('#ansage').hidden ? 'ansage-' + s.sorte : q('.klebt') ? 'klebt-' + s.sorte : q('.s3') ? 'heiss' : '';
    });
    if (lage === 'puste') gepustet++; if (lage === 'wunsch') gemerkt++;
    if (lage && !gesehen.has(lage)) { gesehen.add(lage); if (lage === 'patsch') await seite.waitForTimeout(120); await bild(lage); }
    await seite.waitForTimeout(30);
  }
  await seite.waitForTimeout(1500); await bild('ende');
  const titel = await seite.textContent('#blatt h1'), runden = await seite.evaluate(() => Kartoffel.stand.runde);
  await seite.click('.haupt'); await seite.waitForTimeout(300);
  const wieder = await seite.evaluate(() => Kartoffel.stand.spieler.every((p) => p.herzen === p.max) && document.querySelector('#blatt').hidden);
  console.log(`${name}: ${titel} nach ${runden} Runden, gepustet ${gepustet}, vorgemerkt ${gemerkt}, Nochmal ${wieder ? 'geht' : 'GEHT NICHT'}`, fehler.length ? fehler : '');
  await seite.close(); return fehler.length || !wieder || titel === 'Pause';
}
server.listen(0, async () => {
  const browser = await chromium.launch(), adresse = `http://localhost:${server.address().port}/kartoffel/`;
  const schlecht = await Promise.all([[2], [3], [4], [5], [6], [2, true], [3, true], [1, false, 0], [1, false, 6], [1, false, 8], [1, false, 9], [1, false, 12]].filter(([n]) => !process.env.BLICK || process.env.BLICK.split(',').includes(String(n))).map((x) => partie(browser, adresse, ...x)));
  await browser.close(); server.close(); process.exit(schlecht.some(Boolean) ? 1 : 0);
});
