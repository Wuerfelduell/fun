/* Spielt ganze Fahrten über die Oberfläche am simulierten Handy durch und achtet auf Fehler. Die Züge denkt sich das Computerteam aus simulate.js aus.
   node schieflage/test/browser.js [Bilderordner] */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), { zug } = require('./simulate.js');
const ROOT = path.join(__dirname, '../..'), BILDER = process.argv[2], ART = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', woff2: 'font/woff2' };
const server = http.createServer((q, a) => { let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, d) => { a.writeHead(e ? 404 : 200, { 'content-type': ART[f.split('.').pop()] || 'text/plain' }); a.end(d); }); });
/* Leute, Fahrt, Breite, Höhe, Anteil zufälliger Züge */
const FAELLE = [[6, 9, 360, 640, 0], [6, 5, 390, 844, 0.2], [5, 7, 360, 640, 0.1], [4, 6, 360, 640, 0.1], [3, 8, 640, 360, 0.1], [3, 4, 360, 640, 0.1], [2, 3, 390, 844, 0.3], [2, 2, 360, 640, 0], [1, 0, 360, 640, 0], [6, 1, 360, 640, 1], [2, 'grosse', 360, 640, 0]];
const IDS = 'hafen quallen minen klavier tang eis wale strom graben atlantis'.split(' ');

async function fall(browser, [n, i, w, h, wirr]) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, hasTouch: true }), fehler = [], wo = `${n} Leute, Fahrt ${i}, ${w}×${h}`, bild = (name) => BILDER && page.screenshot({ path: path.join(BILDER, name + '.png') });
  page.on('pageerror', (e) => fehler.push(e.message)); page.on('console', (m) => m.type() === 'error' && fehler.push(m.text()));
  await page.addInitScript((ids) => { window.TEMPO = 0.02; if (!localStorage.getItem('schieflage.buch')) localStorage.setItem('schieflage.buch', JSON.stringify({ sterne: Object.fromEntries(ids.map((k) => [k, 2])), rekord: {}, stufe: 'normal', leute: 2, crew: [5, 0, 1, 3, 4, 2], ton: false, gelesen: true })); }, IDS);
  await page.goto(`http://localhost:${server.address().port}/schieflage/?players=${n}`); await bild(`hafen-${n}-${i}`);
  await page.tap(i === 'grosse' ? '[data-t=grosse]' : `[data-t=fahrt][data-k="${i}"]`); await bild(`briefing-${i}`); await page.tap('[data-t=los]');
  let zuege = 0, etappen = 0; const fertig = () => page.waitForFunction(() => !Probe.laeuft, null, { timeout: 9000 });
  const pruefe = async () => { const q = await page.evaluate(() => { const zu = document.querySelector('#blatt').hidden; return [...document.querySelectorAll(zu ? '#app button' : '#blatt button')].filter((b) => { const r = b.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1 || (zu && r.bottom > innerHeight + 1) || r.height < 43.5 || r.width < 43.5); }).map((b) => b.dataset.t + b.textContent).concat([...document.querySelectorAll('#ansage')].filter((e) => e.scrollHeight > e.clientHeight + 2).map((e) => 'Text zu lang: ' + e.textContent)); }); if (q.length) fehler.push('außerhalb, zu klein oder zu lang: ' + q); };
  for (let k = 0; k < 140 && !fehler.length; k++) {
    await fertig(); const S = await page.evaluate(() => Probe.S);
    if (S.ende) { await page.waitForFunction(() => !document.querySelector('#blatt').hidden); await pruefe(); await bild(`ende-${i}-${n}`); if (S.ende.sieg && S.f.etappe && ++etappen < 3) { await page.tap('[data-t=umbau]'); continue; } break; }
    const taten = Math.random() < wirr ? null : zug(S); 
    for (let j = 0; j < (taten ? taten.length : 3); j++) {
      const T = await page.evaluate(() => Probe.T); if (!T.length) break; const a = taten ? taten[j] : T[Math.floor(Math.random() * T.length)], nr = T.findIndex((q) => ['t', 'p', 'z', 'i'].every((x) => q[x] === a[x])); if (nr < 0) { fehler.push('Tat fehlt: ' + JSON.stringify(a)); break; }
      if (a.t === 'geh') await page.evaluate((p) => document.querySelector(`.tipp[data-k="${p}"]`).dispatchEvent(new MouseEvent('click', { bubbles: true })), a.p);
      else { if (a.t === 'scheuch') { await page.tap('#taten [data-t=wahl]'); await pruefe(); await page.tap(`[data-t=wahl][data-k="${a.i}"]`); } await page.tap(`[data-t=tat][data-k="${nr}"]`, { timeout: 2000 }); }
      await pruefe(); if (j === 0 && k === 4) { await page.tap('[data-t=undo]'); const Z = await page.evaluate(() => Probe.S); if (Z.hand !== S.hand) fehler.push('Rückgängig stimmt nicht'); j--; k += 0.5; }
    }
    k = Math.floor(k); zuege++; if ([4, 9, 14].includes(zuege) && BILDER) { await page.waitForTimeout(900); await bild(`spiel-${i}-${n}-${zuege}`); }
    if (zuege === 6) { await page.reload(); await page.tap('[data-t=weiter]'); const Z = await page.evaluate(() => Probe.S.zug); if (Z !== S.zug) fehler.push('Spielstand stimmt nicht'); }
    const soll = await page.evaluate(() => { const v = Regeln.vorschau(Probe.S); return [v.x, v.y]; }); await page.tap('[data-t=fahr]'); await fertig(); const ist = await page.evaluate(() => [Probe.S.x, Probe.S.y]); if (soll.join() !== ist.join()) fehler.push(`Vorschau ${soll}, gelandet ${ist}`); await pruefe();
  }
  const ende = await page.evaluate(() => JSON.stringify(Probe.S.ende)); if (ende === 'null') fehler.push('kein Ende'); if (!fehler.length) { await page.tap('[data-t=hafen]'); if (await page.evaluate(() => localStorage.getItem('schieflage.lauf'))) { if (etappen < 3) fehler.push('Spielstand übrig'); } }
  console.log(fehler.length ? 'FEHLER' : 'ok', wo, zuege + ' Züge', ende, fehler.slice(0, 3).join(' | ')); await page.close(); return fehler.length;
}
server.listen(0, async () => { const browser = await chromium.launch(), offen = FAELLE.slice(); let n = 0; await Promise.all([0, 1, 2, 3].map(async () => { while (offen.length) n += await fall(browser, offen.shift()).catch((e) => { console.log('FEHLER', e.message.split('\n').slice(0, 3).join(' ')); return 1; }); })); await browser.close(); server.close(); process.exitCode = n ? 1 : 0; });
