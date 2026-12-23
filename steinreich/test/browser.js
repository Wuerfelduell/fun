/* Spielt ganze Tempel über die Oberfläche am simulierten Handy durch, gelenkt vom Computerteam, und achtet auf Fehler.
   node steinreich/test/browser.js [Bilderordner] [Tempel 0 bis 9 oder reise] */
const { chromium } = require('playwright'), NUR = process.argv[3], http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '../..'), BILDER = process.argv[2], ART = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', woff2: 'font/woff2' };
const server = http.createServer((q, a) => { let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, d) => { a.writeHead(e ? 404 : 200, { 'content-type': ART[f.split('.').pop()] || 'text/plain' }); a.end(d); }); });
/* Leute, Tempel, Breite, Höhe */
const FAELLE = [[6, 9, 360, 640], [6, 7, 390, 844], [5, 8, 360, 640], [3, 6, 640, 360], [4, 5, 360, 640], [2, 'reise', 360, 640], [4, 4, 390, 844], [2, 3, 360, 640], [6, 2, 640, 360], [3, 1, 360, 640], [1, 0, 360, 640]];
const IDS = 'schieb kugel loch kroete gang zu affe zwei riss goetze'.split(' ');

async function fall(browser, [n, i, w, h]) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, hasTouch: true, deviceScaleFactor: BILDER ? 2 : 1 }), fehler = [], wo = `${n} Leute, ${i}, ${w}×${h}`;
  page.on('pageerror', (e) => fehler.push(e.stack)); page.on('console', (m) => m.type() === 'error' && fehler.push(m.text()));
  await page.addInitScript((ids) => { window.TEMPO = 0.02; if (!localStorage.getItem('steinreich.buch')) localStorage.setItem('steinreich.buch', JSON.stringify({ sterne: Object.fromEntries(ids.map((k) => [k, 2])), regal: { schieb: 1 }, crew: [3, 0, 5, 1, 4, 2], ton: false, gelesen: true })); }, IDS);
  const foto = (name) => BILDER && page.screenshot({ path: path.join(BILDER, `${name}-${i}-${n}.png`) }), ruhig = () => page.waitForFunction(() => !Probe.laeuft, null, { timeout: 5000 }).catch(() => { throw new Error(`${wo}: hängt. ${fehler.slice(0, 2).join(' | ')}`); });
  await page.goto(`http://localhost:${server.address().port}/steinreich/?players=${n}`); await page.addScriptTag({ url: '../steinreich/test/team.js' }); await foto('katalog');
  await page.tap(i === 'reise' ? '[data-t=reise]' : `[data-t=tempel][data-k="${i}"]`); await foto('briefing'); await page.tap('[data-t=los]');
  const tippe = (s) => page.locator(s).first().tap({ timeout: 2000 }); let zuege = 0, etappen = 0, fotos = {};
  for (; zuege < 90 && !fehler.length;) {
    await ruhig(); const blatt = await page.evaluate(() => !document.querySelector('#blatt').hidden);
    if (blatt) { await foto('blatt' + etappen); if (await page.locator('[data-t=kauf]').count() && etappen++ < 3) { await tippe('[data-t=kauf]'); await tippe('[data-t=weg]'); continue; } break; }
    const eng = await page.evaluate(() => [...document.querySelectorAll('button')].filter((b) => { const r = b.getBoundingClientRect(); if (!r.width) return false; return r.right > innerWidth + 1 || r.left < -1 || r.bottom > innerHeight + 1 || r.height < 43.5 || r.width < 43.5; }).map((b) => b.dataset.t)); if (eng.length) fehler.push('außerhalb oder zu klein: ' + eng);
    const zug = await page.evaluate(() => Team.zug(Probe.S)), wahr = async () => page.evaluate(() => ({ ende: Probe.S.ende, was: Probe.S.fig.map((f) => f.z).filter(Boolean)[0], z: Probe.S.zug }));
    for (const [k, h2] of zug.entries()) {
      const [was, a, b, d] = h2;
      if (was === 'geh') await tippe(`[data-t=feld][data-k="${a[a.length - 1]}"]`);
      else if (was === 'schieb' && zuege % 3) { const f = await page.locator(`[data-t=feld][data-k="${a ? 12 + b : b * 6 + 2}"]`).boundingBox(), x = f.x + f.width / 2, y = f.y + f.height / 2; await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + (a ? 0 : d * 20), y + (a ? d * 20 : 0)); await page.mouse.move(x + (a ? 0 : d * 40), y + (a ? d * 40 : 0)); if (!fotos.wisch) { fotos.wisch = 1; await foto('wisch'); } await page.mouse.up(); }
      else if (was === 'schieb') { await tippe('[data-t=schieb]'); await tippe(`[data-t=feld][data-k="${a ? b : b * 6}"]`); if (!fotos.pfeil) { fotos.pfeil = 1; await foto('pfeile'); } await tippe(`[data-t=pfeil][data-a="${a}"][data-d="${d}"]`); }
      else { await tippe(`[data-t=${was === 'wirf' ? 'wurf' : 'angel'}]`); await page.waitForTimeout(5); if (await page.evaluate(() => !Probe.laeuft && !!document.querySelector('.gesicht'))) { if (!fotos[was]) { fotos[was] = 1; await foto(was); } await tippe(`.gesicht[data-k="${a}"]`); } }
      await ruhig(); if (k === 0 && zuege === 1 && !(await wahr()).ende) { const v = await page.evaluate(() => JSON.stringify(Probe.S.platten.map((t) => t.id)) + Probe.S.dran); await tippe('[data-t=undo]'); await ruhig(); if (was === 'schieb' && v === await page.evaluate(() => JSON.stringify(Probe.S.platten.map((t) => t.id)) + Probe.S.dran)) fehler.push('Zurücknehmen tut nichts'); zuege = 1.5; break; }
    }
    if (zuege === 1.5) { zuege = 2; continue; }
    const S = await wahr(); if (S.ende) { zuege++; continue; } if (S.was && !fotos[S.was]) { fotos[S.was] = 1; await foto(S.was); } if (S.z === 6) await foto('spiel'); await tippe('[data-t=fertig]'); zuege++;
    if (zuege === 6) { await ruhig(); const v = await page.evaluate(() => Probe.S.ende ? null : JSON.stringify(Probe.S)); if (v) { await page.reload(); await page.addScriptTag({ url: '../steinreich/test/team.js' }); await tippe('[data-t=weiter]'); if (v !== await page.evaluate(() => JSON.stringify(Probe.S))) fehler.push('Weiterspielen lädt etwas anderes'); } }
  }
  const E = await page.evaluate(() => Probe.S && Probe.S.ende); if (!E && !fehler.length) fehler.push('kein Ende'); console.log(fehler.length ? 'FEHLER' : 'ok', wo, zuege + ' Züge', E, fehler.slice(0, 3).join(' | ')); await page.close(); return fehler.length;
}
server.listen(0, async () => { const browser = await chromium.launch(), offen = FAELLE.filter((f) => !NUR || String(f[1]) === NUR); let n = 0; await Promise.all([0, 1, 2].map(async () => { while (offen.length) n += await fall(browser, offen.shift()).catch((e) => { console.log('FEHLER', e.message.split('\n').slice(0, 6).join(' ')); return 1; }); })); await browser.close(); server.close(); process.exitCode = n ? 1 : 0; });
