/* Spielt ganze Türchen über die Oberfläche am simulierten Handy. Gespielt wird, was das Computerteam aus simulate.js sagt.
   node bescherung/test/browser.js [Bilderordner]   NUR=1,24 nur einzelne */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), { denke, R } = require('./simulate.js');
const WURZEL = path.join(__dirname, '../..'), BILDER = process.argv[2], TYP = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', woff2: 'font/woff2' };
const server = http.createServer((q, r) => { const p = path.join(WURZEL, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYP[p.split('.').pop()] || 'application/octet-stream' }); r.end(d); }); });
/* Türchen, Leute, Breite, Höhe */
const FAELLE = [['1', 1, 360, 640], ['3', 2, 412, 915], ['4', 3, 390, 780], ['7', 4, 360, 640], ['11', 2, 844, 390], ['12', 6, 360, 640], ['14', 3, 390, 844], ['16', 5, 360, 640], ['19', 2, 412, 915], ['20', 4, 390, 780], ['24', 6, 390, 844], ['post', 1, 360, 640]].filter((f) => !process.env.NUR || process.env.NUR.split(',').includes(f[0]));
async function fall(browser, [id, leute, w, h]) {
  const fehler = [], ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: BILDER ? 2 : 1, hasTouch: true, isMobile: true }), page = await ctx.newPage(); page.setDefaultTimeout(15000);
  page.on('pageerror', (e) => fehler.push(e.message)); page.on('console', (m) => { if (m.type() === 'error') fehler.push(m.text()); });
  const bild = async (n) => { if (BILDER) await page.screenshot({ path: path.join(BILDER, `${id}-${leute}-${n}.png`) }); };
  await page.addInitScript(([s]) => { window.TEMPO = 0.12; if (!localStorage.getItem('bescherung.buch')) localStorage.setItem('bescherung.buch', JSON.stringify({ sterne: s })); }, [id === '1' ? {} : Object.fromEntries(Array.from({ length: id === 'post' ? 14 : +id - 1 }, (_, i) => [i + 1, 1 + (i % 3)]))]);
  await page.goto(`http://localhost:${server.address().port}/bescherung/?players=${leute}`); await page.waitForSelector('.kalender'); await bild('kalender');
  if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth || [...document.querySelectorAll('.kalender *')].some((e) => !e.closest('svg') && e.getBoundingClientRect().right > innerWidth + 1))) fehler.push('Kalender zu breit');
  if (id === 'post') await page.tap('[data-t=post]'); else { await page.tap(`[data-t=tuer][data-k="${id}"]`); await bild('auftrag'); await page.tap('[data-t=los]'); }
  const hol = () => page.evaluate(() => JSON.parse(JSON.stringify(Probe.S))), ruhig = () => page.waitForFunction(() => !Probe.laeuft || Probe.S.ende), feld = (c) => page.evaluate((k) => Probe.punkt(k), c);
  const wisch = async (c, r) => { const [x, y] = await feld(c), d = [[0, -40], [40, 0], [0, 40], [-40, 0]][r]; await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + d[0], y + d[1], { steps: 3 }); await page.mouse.up(); };
  const eng = async () => { const s = await page.evaluate(() => { const o = [...document.querySelectorAll('.spiel button')].filter((b) => { const r = b.getBoundingClientRect(); return r.width < 43.5 || r.height < 43.5 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1; }).map((b) => 'Knopf ' + b.dataset.t); const t = document.querySelector('.text'); if (t && t.scrollHeight > t.clientHeight + 2) o.push('Text zu lang: ' + t.textContent); return o; }); if (s.length) fehler.push(s.join(', ')); };
  const lage = (Q) => JSON.stringify([Q.rest, Q.leute, Q.packs, Q.splitt, Q.zeit, Q.onkel.map((o) => o.c), Q.krampus]);
  let S = await hol(), griffe = 0, zuege = 0;
  while (!S.ende && zuege < 60 && !fehler.length) {
    for (const [a, v, kl] of denke(S)) {
      const T = R.kopie(S), E = R[a](T, v, kl); if (!E) break; griffe++; const ich = S.leute[S.dran].c;
      if (a === 'streu') { await page.tap('[data-t=splitt]'); await bild('splitt'); await page.touchscreen.tap(...await feld(v)); } else if (kl) await page.touchscreen.tap(...await feld(R.nachbar(ich, v))); else await wisch(ich, v);
      await ruhig(); S = await hol(); if (lage(S) !== lage(T)) { fehler.push(`${a} ${v} ${kl} hat etwas anderes getan`); if (process.env.LAUT) console.log(lage(T), lage(S)); break; } if (S.ende) break; await eng();
      if (griffe === 5) { await page.tap('[data-t=zurueck]'); await ruhig(); S = await hol(); break; }
    }
    if (fehler.length || S.ende) break; if (zuege % 4 === 1) { await page.waitForTimeout(180); await bild('zug' + zuege); } await page.tap('[data-t=fertig]'); await ruhig(); zuege++; S = await hol(); if (!S.ende) await eng();
    if (zuege % 4 === 2) { await page.waitForTimeout(220); await bild('neu' + zuege); }
    if (zuege === 3 && !S.ende) { await page.reload(); await page.waitForSelector('.kalender'); await page.tap('[data-t=weiter]'); const N = await hol(); if (lage(N) !== lage(S) || N.dran !== S.dran) fehler.push('Spielstand weg'); S = N; }
  }
  if (!fehler.length) { await page.waitForSelector('#blatt:not([hidden]) h2'); await page.waitForTimeout(900); await bild('ende'); await page.tap('#blatt [data-t=kalender]'); await page.tap('[data-t=regeln]'); if (leute === 6) await bild('regeln'); await page.tap('#blatt [data-t=zu]'); } else await bild('fehler');
  console.log(`${fehler.length ? 'FEHLER' : 'ok    '} Türchen ${id} zu ${leute} (${w}×${h}): ${zuege} Züge, ${griffe} Griffe, ${S.ende}, Zeit ${S.zeit}/${S.zeitMax} ${fehler.slice(0, 3).join(' | ')}`); await ctx.close(); return fehler.length;
}
server.listen(0, async () => {
  if (BILDER) fs.mkdirSync(BILDER, { recursive: true }); const browser = await chromium.launch(), rest = FAELLE.slice(); let n = 0;
  await Promise.all([1, 2, 3].map(async () => { while (rest.length) { const f = rest.shift(); try { n += await fall(browser, f); } catch (e) { n++; console.log('FEHLER', f.join(' '), e.message.split('\n').slice(0, 4).join(' ')); } } }));
  await browser.close(); server.close(); process.exit(n ? 1 : 0);
});
