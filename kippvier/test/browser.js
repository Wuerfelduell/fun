// node kippvier/test/browser.js [Bildordner] [nur diese Spielerzahl]: spielt Partien mit 1 bis 6 Leuten auf einem simulierten Handy mit echten Berührungen durch.
// Braucht Playwright. Die Zeit läuft dabei schneller.
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const wurzel = path.join(__dirname, '../..'), bilder = process.argv[2], nur = +process.argv[3] || 0;
const ART = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const server = http.createServer((q, a) => {
  let f = path.join(wurzel, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html';
  fs.readFile(f, (e, d) => { a.writeHead(e ? 404 : 200, { 'content-type': ART[path.extname(f)] || 'application/octet-stream' }); a.end(d); });
});
async function partie(browser, adresse, n, brett) {
  const seite = await browser.newPage({ viewport: n >= 4 ? { width: 360, height: 640 } : { width: 412, height: 839 }, hasTouch: true, deviceScaleFactor: 2 });
  const fehler = []; seite.on('pageerror', (e) => fehler.push(e.message)); seite.on('response', (r) => r.status() >= 400 && fehler.push(r.url()));
  await seite.addInitScript(() => { const r = window.requestAnimationFrame.bind(window); let z = 0, alt = 0; window.requestAnimationFrame = (f) => r((t) => { if (t !== alt) { z += 48; alt = t; } f(z); }); });
  const gesehen = new Set(), bild = async (x) => { if (gesehen.has(x)) return; gesehen.add(x); if (bilder) await seite.screenshot({ path: path.join(bilder, `${n}-${x}.png`) }); };
  await seite.goto(`${adresse}?players=${n}`); await seite.waitForTimeout(400); await bild('start');
  await seite.tap(`[data-brett="${brett}"]`); await seite.tap('[data-ziel="2"]'); await seite.tap('#regeln'); await bild('regeln'); await seite.tap('#gut'); await seite.tap('#los');
  let zuege = 0, geladen = false;
  for (const ende = Date.now() + 75e3; Date.now() < ende && !(await seite.isVisible('#nochmal'));) {
    const lage = await seite.evaluate(() => {
      const s = KippVier.stand, a = document.querySelector('#ansage').textContent; if (!Brett.offen) return { a };
      const m = Brett.mass, z = Bot.denken(s, Math.random() < 0.5 ? 'locker' : 'zaeh'); return { a, z, e: typeof z === 'string' && z.length > 1 ? z[0] : '', x: m.x + ((typeof z === 'string' ? z.slice(1) : z) - (m.n - 1) / 2) * m.k, y: m.y };
    });
    if (/Bombe|klebt|Geschenk|Kette|Joker|kippt|Rutsch|Vierer|Voll/.test(lage.a)) await bild(lage.a.split(/[ !]/)[0]);
    if (lage.z === undefined) { await seite.waitForTimeout(25); continue; }
    if (zuege === 6) { await bild('mitte'); await seite.tap('#menue'); await bild('pause'); await seite.tap('#fort'); }
    if (zuege === 9 && !geladen) { // Weiterspielen nach Neuladen
      geladen = true; const vor = await seite.evaluate(() => KippVier.stand.feld.join()); await seite.reload(); await seite.tap('#weiter');
      if (vor !== await seite.evaluate(() => KippVier.stand.feld.join())) fehler.push('Spielstand nach Neuladen anders'); continue;
    }
    const vorher = await seite.evaluate(() => KippVier.stand.feld.join());
    if (lage.e) await seite.tap(`[data-e="${lage.e}"]`);
    if (typeof lage.z === 'string' && !lage.e) await seite.tap(`[data-k="${lage.z}"]`, { timeout: 3000 }).catch((e) => fehler.push('Kippknopf: ' + e.message)); else await seite.touchscreen.tap(lage.x, lage.y);
    await seite.waitForFunction((v) => KippVier.stand.feld.join() !== v || document.querySelector('#nochmal'), vorher, { timeout: 4000 }).catch(() => fehler.push('Zug ohne Wirkung: ' + JSON.stringify(lage)));
    zuege++;
  }
  await seite.waitForTimeout(900); await bild('ende');
  const titel = await seite.textContent('#blatt h2').catch(() => 'KEIN ENDE'); let wieder = false;
  if (/gewinnt/.test(titel)) { await seite.tap('#nochmal'); await seite.waitForTimeout(100); wieder = await seite.evaluate(() => KippVier.stand.punkte.every((p) => p === 0) && document.querySelector('#blatt').hidden); }
  console.log(`${n} Menschen, Brett ${brett}: ${titel}, ${zuege} Züge von Hand, Nochmal ${wieder ? 'geht' : 'GEHT NICHT'}`, fehler.length ? fehler : '');
  await seite.close(); return fehler.length || !wieder;
}
/** Löst Rätsel mit Tipps, nimmt dabei zurück und prüft, dass Gelöstes gemerkt wird. */
async function raetsel(browser, adresse) {
  const seite = await browser.newPage({ viewport: { width: 360, height: 640 }, hasTouch: true, deviceScaleFactor: 2 }), fehler = [];
  seite.on('pageerror', (e) => fehler.push(e.message)); const bild = (x) => bilder && seite.screenshot({ path: path.join(bilder, `raetsel-${x}.png`) });
  await seite.goto(adresse); await seite.tap('#raetsel'); await bild('liste');
  for (const nr of [0, 20, 39]) {
    await seite.tap(`[data-r="${nr}"]`); await seite.waitForFunction(() => Brett.offen); await bild(nr);
    const falsch = await seite.evaluate(() => { const m = Brett.mass, x = [0, 1, 2, 3, 4, 5].find((s) => Regeln.frei(KippVier.stand, s)); return [m.x + (x - 2.5) * m.k, m.y]; });
    await seite.touchscreen.tap(...falsch); await seite.waitForFunction(() => KippVier.raetsel.verlauf.length === 2); await seite.waitForTimeout(700); await seite.tap('#zurueck');
    for (let i = 0; i < 9 && !(await seite.isVisible('#alle')); i++) {
      await seite.waitForFunction(() => Brett.offen || document.querySelector('#blatt:not([hidden]) #alle')); if (await seite.isVisible('#alle')) break;
      if (!i) { await seite.tap('#tipp'); await seite.waitForTimeout(250); await bild(nr + '-tipp'); await seite.waitForTimeout(1300); }
      const z = await seite.evaluate(() => { const { verlauf, nr: n } = KippVier.raetsel, m = Brett.mass, q = Raetsel.loesen(KippVier.stand, RAETSEL[n].zuege - verlauf.length + 1).zuege[0]; return { q, l: verlauf.length, x: m.x + (q - 2.5) * m.k, y: m.y }; });
      if (typeof z.q === 'string') await seite.tap(`[data-k="${z.q}"]`); else await seite.touchscreen.tap(z.x, z.y);
      await seite.waitForFunction((l) => KippVier.raetsel.verlauf.length > l, z.l, { timeout: 5000 });
      await seite.waitForFunction(() => Brett.offen || document.querySelector('#blatt:not([hidden]) #alle'), null, { timeout: 9000 });
    }
    await seite.waitForTimeout(700); await bild(nr + '-ende'); await seite.tap('#alle');
  }
  const zahl = await seite.locator('.g1').count(); console.log(`Rätsel: ${zahl} von 3 gelöst und gemerkt`, fehler.length ? fehler : ''); await seite.close(); return zahl !== 3 || fehler.length;
}
server.listen(0, async () => {
  const browser = await chromium.launch(), adresse = `http://localhost:${server.address().port}/kippvier/`;
  const schlecht = await Promise.all([...(nur ? [] : [raetsel(browser, adresse)]), ...[[1, 'glatt'], [2, 'windrad'], [3, 'glatt'], [4, 'vier'], [5, 'nagel'], [6, 'glatt']].filter(([n]) => !nur || nur === n).map(([n, b]) => partie(browser, adresse, n, b))]);
  await browser.close(); server.close(); process.exit(schlecht.some(Boolean) ? 1 : 0);
});
