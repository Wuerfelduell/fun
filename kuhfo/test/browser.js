/* Spielt ganze Nächte über die Oberfläche am simulierten Handy. Gespielt wird, was das Computerteam sagt.
   node kuhfo/test/browser.js [Bilderordner]   NUR=milch,schiff nur einzelne */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), { R, denke } = require('./team.js');
const WURZEL = path.join(__dirname, '../..'), BILDER = process.argv[2], TYP = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', woff2: 'font/woff2' };
const server = http.createServer((q, r) => { const p = path.join(WURZEL, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYP[p.split('.').pop()] || 'application/octet-stream' }); r.end(d); }); });
/* Nacht, Leute, Breite, Höhe */
const FAELLE = [['milch', 1, 360, 640], ['mist', 2, 412, 915], ['huepf', 5, 360, 640], ['wiederkehr', 3, 390, 780], ['grauen', 6, 360, 640], ['dick', 2, 844, 390], ['kostuem', 4, 390, 844], ['kreise', 6, 412, 915], ['blobb', 2, 360, 640], ['schiff', 6, 390, 780], ['dauer', 1, 360, 640]].filter((f) => !process.env.NUR || process.env.NUR.split(',').includes(f[0]));
const lage = (S) => JSON.stringify([S.zug, S.dran, S.gespielt, S.hand, S.dinge.map((o) => [o.i, o.art, o.c, o.hp, o.d]), S.landung, S.ende]);
async function fall(browser, [id, leute, w, h], nr) {
  const fehler = [], ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: BILDER ? 2 : 1, hasTouch: true, isMobile: true }), page = await ctx.newPage(); page.setDefaultTimeout(15000);
  page.on('pageerror', (e) => fehler.push(e.message)); page.on('console', (m) => { if (m.type() === 'error') fehler.push(m.text()); });
  const bild = async (n) => { if (BILDER) await page.screenshot({ path: path.join(BILDER, `${id}-${leute}-${n}.png`) }); };
  await page.addInitScript(([k, r]) => { window.TEMPO = 0.1; if (!localStorage.getItem('kuhfo.buch')) localStorage.setItem('kuhfo.buch', JSON.stringify({ kuehe: k, rollen: r })); }, [id === 'milch' ? {} : Object.fromEntries(R.NAECHTE.map((a, i) => [a.id, 1 + (i % 3)])), [0, 1, 2, 3, 4, 5].map((i) => (i + nr) % 6)]);
  await page.goto(`http://localhost:${server.address().port}/kuhfo/?players=${leute}`); await page.waitForSelector('.kino'); await bild('kino');
  if (id === 'dauer') await page.tap('[data-t=dauer]'); else { await page.tap(`[data-t=nacht][data-k=${id}]`); await bild('auftrag'); await page.tap('[data-t=los]'); }
  const hol = () => page.evaluate(() => JSON.parse(JSON.stringify(Probe.S))), ruhig = () => page.waitForFunction(() => !Probe.laeuft || Probe.S.ende), tipp = async (...a) => { const [x, y] = await page.evaluate((q) => Probe.feld(...q), a); await page.touchscreen.tap(x, y); };
  const eng = async () => { const s = await page.evaluate(() => { const o = [...document.querySelectorAll('.spiel button')].filter((b) => { const r = b.getBoundingClientRect(); return r.width < 43.5 || r.height < 43.5 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1; }).map((b) => 'Knopf zu klein: ' + b.dataset.t); const t = document.querySelector('.text'); if (t && t.firstChild.offsetHeight > t.clientHeight + 2) o.push('Text zu lang: ' + t.textContent); document.querySelectorAll('.hand b, .stand > span, .reihe .gross').forEach((b) => { if (b.scrollWidth > b.parentNode.clientWidth + 1 || b.getClientRects().length > 1) o.push('zu breit: ' + b.textContent); }); const st = document.querySelector('.stand'); if (st && st.scrollWidth > st.clientWidth) o.push('Leiste zu breit'); return o; }); if (s.length) fehler.push([...new Set(s)].join(', ')); };
  let S = await hol(), griffe = 0, zuege = 0; if (w < 500) { const f = await page.evaluate(() => { const a = Probe.feld(0), b = Probe.feld(1); return b[0] - a[0]; }); if (f < 43.5) fehler.push('Felder nur ' + f.toFixed(1)); }
  while (!S.ende && zuege < 40 && !fehler.length) {
    for (const [a, n, z] of denke(S, () => 0.5, 0.999, 3)) {
      const T = R.kopie(S); R[a](T, n, z); griffe++; let c = z && z.c, ziel = z;
      if (a === 'wach') await page.tap('[data-t=sonder]'); else {
        if (a === 'locke') { await page.tap('[data-t=sonder]'); c = n; ziel = { z }; } else { await page.tap(`[data-t=karte][data-k="${n}"]`); if (z.tritt) await page.tap('[data-t=sonder]'); } await eng(); if (griffe % 6 === 1) await bild('karte' + griffe);
        await tipp(c); await eng(); if (griffe % 6 === 2) await bild('pfeile' + griffe); if (ziel.d !== undefined) await tipp(c, [0, 0.75, 0, -0.75][ziel.d], [-0.75, 0, 0.75, 0][ziel.d]); else if (ziel.z !== undefined) await tipp(ziel.z);
      }
      await ruhig(); S = await hol(); if (lage(S) !== lage(T)) { fehler.push(`${a} ${JSON.stringify(z)} hat etwas anderes getan`); await bild('fehler'); break; } if (S.ende) break; await eng();
      if (griffe === 5) { await page.tap('[data-t=zurueck]'); await ruhig(); S = await hol(); break; }
    }
    if (fehler.length || S.ende) break; if (zuege % 4 === 1) { await page.waitForTimeout(150); await bild('zug' + zuege); }
    if (zuege % 3 === 1 && S.hand[S.dran].length) { const k = S.hand[(S.dran + 1) % S.hand.length].length; await page.tap('[data-t=karte][data-k="0"]'); await page.tap('[data-t=stecke]'); S = await hol(); if (k < R.HANDMAX && S.hand[(S.dran + 1) % S.hand.length].length !== k + 1) fehler.push('Zustecken ging nicht'); await eng(); }
    await page.tap('[data-t=fertig]'); await ruhig(); zuege++; S = await hol(); if (!S.ende) await eng();
    if (zuege === 2 && !S.ende) { await page.tap('[data-t=leut]'); await bild('leut'); await page.tap('[data-t=zu]'); await page.reload(); await page.waitForSelector('.kino'); await page.tap('[data-t=weiter]'); const N = await hol(); if (lage(N) !== lage(S)) fehler.push('Spielstand weg'); }
  }
  if (!fehler.length) { await page.waitForSelector('#blatt:not([hidden]) h2'); await page.waitForTimeout(700); await bild('ende'); await page.tap('[data-t=kino]'); await page.waitForSelector('.kino'); }
  await ctx.close(); console.log(`${id} zu ${leute} (${w}×${h}): ${fehler.length ? 'FEHLER ' + fehler.join(' | ') : `gut, ${S.ende}, ${zuege} Züge, ${R.kuehe(S).length} Kühe`}`); return fehler.length;
}
server.listen(0, async () => { const browser = await chromium.launch(); let n = 0, i = 0; await Promise.all([0, 1, 2].map(async () => { while (i < FAELLE.length) { const k = i++; try { n += await fall(browser, FAELLE[k], k); } catch (e) { n++; console.log(FAELLE[k][0] + ': FEHLER ' + e.message.split('\n')[0]); } } })); await browser.close(); server.close(); process.exit(n ? 1 : 0); });
