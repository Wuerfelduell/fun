/* Spielt am simulierten Handy durch die Oberfläche und bricht bei jedem Fehler ab.
   node rauswurf/test/browser.js [Bilderordner] [Namen, z. B. fuenf,sechs] */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const WURZEL = path.join(__dirname, '../..'), BILDER = process.argv[2];
const ART = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', woff2: 'font/woff2', json: 'application/json', png: 'image/png' };
const server = http.createServer((q, a) => {
  let f = path.join(WURZEL, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html';
  fs.readFile(f, (e, d) => { a.writeHead(e ? 404 : 200, { 'content-type': ART[f.split('.').pop()] || 'text/plain' }); a.end(d); });
});

async function partie(browser, basis, players, groesse, name) {
  const seite = await browser.newPage({ viewport: groesse, hasTouch: true, deviceScaleFactor: BILDER ? 2 : 1 });
  if (name !== 'solo') await seite.emulateMedia({ reducedMotion: 'reduce' });   // halbe Zeiten, damit der Test kurz bleibt
  const fehler = [];
  seite.on('pageerror', (e) => fehler.push(e.stack)); seite.on('console', (m) => { if (m.type() === 'error') fehler.push(m.text()); });
  // Uhr zwölfmal so schnell: gleiche Abläufe, kürzere Wartezeit
  await seite.addInitScript(() => { const echt = window.requestAnimationFrame.bind(window), start = performance.now.bind(performance); let t = 0; window.requestAnimationFrame = (f) => echt(() => { f(t += 58); }); performance.now = () => t || start() * 0; });
  await seite.goto(`${basis}/rauswurf/?players=${players}`);
  const bild = async (n) => { if (BILDER) await seite.screenshot({ path: path.join(BILDER, `${name}-${n}.png`) }); };
  await bild('regeln');
  await seite.click('[data-k=karten]'); await bild('karten'); await seite.click('[data-k=z]'); await seite.click('[data-k=ok]');
  if (name === 'sechs') { await seite.click('#menu'); await seite.click('[data-k=n]'); await bild('einstellen'); await seite.click('[data-k=los]'); if (await seite.isVisible('#blatt')) { await bild('hausordnung'); await seite.click('[data-k=w]'); } }
  const gesehen = new Set(); let n = 0, karten = 0;
  const einmal = async (k) => { if (!gesehen.has(k)) { gesehen.add(k); await bild(k); } };
  while (++n < 4000) {
    await seite.waitForFunction(() => window.Rauswurf.wartet || document.querySelector('.sieger'), null, { timeout: 60000 });
    if (await seite.$('.sieger')) break;
    const passt = await seite.evaluate(() => [document.documentElement.scrollWidth <= innerWidth, document.getElementById('tresen').getBoundingClientRect().bottom <= innerHeight + 1, document.getElementById('text').scrollHeight <= 52 || document.getElementById('text').textContent, [...document.querySelectorAll('.wer')].every((e) => e.scrollWidth <= e.clientWidth + 1) || 'Kopfleiste']);
    if (passt.some((x) => x !== true)) fehler.push('Platz: ' + JSON.stringify(passt));
    const phase = await seite.evaluate(() => window.Rauswurf.s.phase);
    await einmal(phase);
    if (n === 6) { // neu laden: der Stand muss wiederkommen
      const vor = await seite.evaluate(() => JSON.stringify(window.Rauswurf.s)); await seite.reload(); await seite.click('[data-k=w]');
      const nach = await seite.evaluate(() => JSON.stringify(window.Rauswurf.s)); if (vor !== nach) fehler.push('Stand nach Neuladen anders'); continue;
    }
    const zu = await seite.$('.karte.zu'); if (zu && phase !== 'wirt') { await zu.click(); await einmal('offen'); }
    const spielbar = phase === 'wirt' ? null : await seite.$('#hand button.karte:not(.nicht):not(.zu)');
    if (spielbar && Math.random() < 0.6) {
      const art = await spielbar.textContent(); await spielbar.click(); await einmal('karte-' + art);
      await seite.click('#hand .gross:not(.leise)'); karten++;
      for (let k = 0; k < 3 && await seite.evaluate(() => window.Rauswurf.wartet); k++) {
        await einmal('ziel-' + art);
        const extra = await seite.$('#hand .reihe button:not(:disabled), #hand.wahl button.gross:not(.leise)');
        if (extra) await extra.click(); else await tippe(seite);
      }
      continue;
    }
    if (await seite.isVisible('#knopf')) await seite.click('#knopf'); else await tippe(seite);
  }
  await bild('ende');
  const s = await seite.evaluate(() => window.Rauswurf.s);
  if (s.phase !== 'ende') fehler.push('Partie nicht fertig');
  console.log(`${name}: ${s.zug} Züge, ${karten} Karten von Hand, Sieger ${s.sieger}, Fehler ${fehler.length}`);
  await seite.close();
  return fehler;
}
/** Tippt eine zufällige Zielstelle wirklich auf dem Bildschirm an. */
async function tippe(seite) {
  const p = await seite.evaluate(() => { const z = window.Rauswurf.ziele, k = z[Math.floor(Math.random() * z.length)]; if (!k) return null; const m = document.querySelector('#brett svg').getScreenCTM(), q = new DOMPoint(k.x, k.y).matrixTransform(m); return [q.x, q.y]; });
  if (!p) throw Error('nichts zum Tippen');
  await seite.touchscreen.tap(p[0], p[1]);
}
server.listen(0, async () => {
  const basis = `http://127.0.0.1:${server.address().port}`, browser = await chromium.launch();
  const nur = process.argv[3], alle = [
    ['fuenf', 5, { width: 360, height: 640 }], ['sechs', 6, { width: 360, height: 640 }],
    ['solo', 1, { width: 360, height: 640 }], ['zwei', 2, { width: 412, height: 860 }],
    ['vier', 4, { width: 390, height: 750 }], ['drei-quer', 3, { width: 800, height: 380 }],
  ].filter((x) => !nur || nur.split(',').includes(x[0]));
  const f = (await Promise.all(alle.map(([name, n, groesse]) => partie(browser, basis, n, groesse, name)))).flat();
  await browser.close(); server.close();
  if (f.length) { console.error([...new Set(f)].slice(0, 10).join('\n')); process.exit(1); }
  console.log('alles gut');
});
