/* Spielt über die Oberfläche am simulierten Handy, mit echten Fingerbewegungen. Gezogen wird, wie es das Computer-Team aus simulate.js sagt.
   node umzug/test/browser.js [Bilderordner] */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), { team } = require('./simulate.js'), R = require('../regeln.js');
const WURZEL = path.join(__dirname, '../..'), BILDER = process.argv[2], TYP = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', woff2: 'font/woff2' };
const server = http.createServer((q, r) => { const p = path.join(WURZEL, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYP[p.split('.').pop()] || 'application/octet-stream' }); r.end(d); }); });
/* Wohnung, Leute, Breite, Höhe */
const FAELLE = [['bude', 1, 360, 640], ['eck', 2, 412, 915], ['porzellan', 6, 360, 640], ['nass', 3, 390, 780], ['kater', 5, 360, 640], ['altbau', 4, 412, 915], ['nachbar', 2, 844, 390], ['villa', 6, 390, 780], ['saison', 3, 360, 640]];
async function fall(browser, [id, leute, w, h]) {
  const wo = `${id} zu ${leute} (${w}×${h})`, fehler = [], ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: BILDER ? 2 : 1, hasTouch: true, isMobile: true }), page = await ctx.newPage();
  page.on('pageerror', (e) => fehler.push(e.message)); page.on('console', (m) => { if (m.type() === 'error') fehler.push(m.text()); });
  const bild = async (n) => { if (BILDER) await page.screenshot({ path: path.join(BILDER, `${id}-${leute}-${n}.png`) }); };
  const alle = {}; R.WOHNUNGEN.forEach((q) => { alle[q.id] = 1; });
  await page.addInitScript((s) => { window.TEMPO = 0.15; if (!localStorage.getItem('umzug.buch')) localStorage.setItem('umzug.buch', JSON.stringify({ sterne: s, stufe: 'leicht' })); }, alle);
  await page.goto(`http://localhost:${server.address().port}/umzug/?players=${leute}`); await page.waitForSelector('.haupt');
  if (id === 'saison') await page.tap('[data-t=saison]'); else { await page.tap(`[data-k=${id}]`); await bild('auftrag'); await page.tap('[data-t=los]'); }
  const finger = await ctx.newCDPSession(page), tipp = (type, p) => finger.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [{ x: p[0], y: p[1] }] : [] }), ort = (x, y) => page.evaluate(([a, b]) => Probe.ort(a, b), [x, y]);
  const hol = () => page.evaluate(() => JSON.parse(JSON.stringify({ ...Probe.S, vorher: null }))), eng = async () => { const s = await page.evaluate(() => [...document.querySelectorAll('.spiel button')].filter((b) => { const r = b.getBoundingClientRect(); return r.width < 43.5 || r.height < 43.5 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1; }).map((b) => b.dataset.t)); if (s.length) fehler.push('Knopf zu klein oder draußen: ' + s); };
  let S = await hol(), T = team(S), zuege = 0, halt = 0;
  while (!S.ende && zuege < 60 && !fehler.length) {
    await page.waitForFunction(() => !Probe.laeuft || !document.querySelector('#blatt').hidden, null, { timeout: 15000 }); S = await hol(); if (S.ende) break; T.zug(S); let fest = null;
    for (let n = 0; n < 5; n++) {
      const b = T.denke(S, fest); if (!b) break; const g = R.griff(S.stuecke[b.k], b.h), p = await ort(g[0], g[1] - 5), z = await ort(g[0] + Math.cos(b.r) * b.l, g[1] - 5 + Math.sin(b.r) * b.l);
      if (!fest) { await tipp('touchStart', p); await tipp('touchEnd'); fest = b; if (await page.evaluate(() => !Probe.S.griff)) { fehler.push('Griff nicht gepackt: ' + S.stuecke[b.k].art); break; } if (b.a >= 0) { await page.tap(`[data-t=halt][data-k="${b.a}"]`); halt++; } await eng(); if (zuege === 4) { await page.waitForTimeout(150); await bild('griff'); } }
      await tipp('touchStart', p); for (let i = 1; i <= 4; i++) await tipp('touchMove', [p[0] + ((z[0] - p[0]) * i) / 4, p[1] + ((z[1] - p[1]) * i) / 4]); await page.waitForTimeout(60 + b.l * 5); if (zuege === 6 && !n) await bild('zieht'); await tipp('touchEnd');
      const alt = zuege; if (await page.evaluate(() => Probe.laeuft || !!Probe.S.ende || !Probe.S.griff)) { S = null; break; } S = await hol(); if (T.nah(S) || S.griff.atem < 5) break;
    }
    if (S !== null && await page.evaluate(() => !Probe.laeuft)) await page.tap('[data-t=fertig]'); zuege++; S = await hol();
    if (zuege === 3) { await page.waitForFunction(() => !Probe.laeuft); await page.reload(); await page.waitForSelector('.haupt'); await page.tap('[data-t=weiter]'); if ((await hol()).zug !== 3) fehler.push('Spielstand weg'); S = await hol(); }
    if (zuege === 5) { await page.waitForFunction(() => !Probe.laeuft); await page.tap('[data-t=werk][data-k=zurueck]'); S = await hol(); if (S.zug !== 4) fehler.push('Nochmal geht nicht'); }
    if (zuege % 6 === 0) { await page.waitForTimeout(200); await bild('zug' + zuege); }
  }
  if (!fehler.length) { await page.waitForSelector('#blatt:not([hidden]) h2', { timeout: 15000 }); await page.waitForTimeout(500); await bild('ende'); await page.tap('#blatt [data-t=haupt]'); await page.tap('[data-t=regeln]'); await bild('regeln'); await page.tap('#blatt [data-t=zu]'); }
  console.log(`${fehler.length ? 'FEHLER' : 'ok    '} ${wo}: ${zuege} Züge, ${halt}× festgehalten, ${S.ende}, ${S.kaution} € ${fehler.slice(0, 3).join(' | ')}`); await ctx.close(); return fehler.length;
}
server.listen(0, async () => {
  if (BILDER) fs.mkdirSync(BILDER, { recursive: true }); const browser = await chromium.launch(), rest = FAELLE.slice(); let n = 0;
  await Promise.all([1, 2, 3].map(async () => { while (rest.length) { const f = rest.shift(); try { n += await fall(browser, f); } catch (e) { n++; console.log('FEHLER', f.join(' '), e.message.split('\n').slice(0, 4).join(' ')); } } }));
  await browser.close(); server.close(); process.exit(n ? 1 : 0);
});
