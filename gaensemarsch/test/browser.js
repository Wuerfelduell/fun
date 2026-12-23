/* Spielt ganze Ausbrüche über die Oberfläche am simulierten Handy. Gespielt wird, was das Computerteam aus simulate.js sagt.
   node gaensemarsch/test/browser.js [Bilderordner] */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), { denke, R } = require('./simulate.js');
const WURZEL = path.join(__dirname, '../..'), BILDER = process.argv[2], TYP = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', woff2: 'font/woff2' };
const server = http.createServer((q, r) => { const p = path.join(WURZEL, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYP[p.split('.').pop()] || 'application/octet-stream' }); r.end(d); }); });
/* Ausbruch, Leute, Breite, Höhe */
const FAELLE = [['probe', 1, 360, 640], ['theke', 2, 412, 915], ['affen', 4, 390, 780], ['dick', 3, 360, 640], ['bahn', 5, 360, 640], ['luft', 2, 844, 390], ['tore', 6, 390, 844], ['nacht', 2, 412, 915], ['schluessel', 3, 390, 780], ['tag', 6, 360, 640], ['schicht', 1, 360, 640]].filter((f) => !process.env.NUR || process.env.NUR.split(',').includes(f[0]));
async function fall(browser, [id, leute, w, h]) {
  const fehler = [], ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: BILDER ? 2 : 1, hasTouch: true, isMobile: true }), page = await ctx.newPage(); page.setDefaultTimeout(15000);
  page.on('pageerror', (e) => fehler.push(e.message)); page.on('console', (m) => { if (m.type() === 'error') fehler.push(m.text()); });
  const bild = async (n) => { if (BILDER) await page.screenshot({ path: path.join(BILDER, `${id}-${leute}-${n}.png`) }); };
  await page.addInitScript(([s]) => { window.TEMPO = 0.12; if (!localStorage.getItem('gaensemarsch.buch')) localStorage.setItem('gaensemarsch.buch', JSON.stringify({ sterne: s })); }, [id === 'probe' ? {} : Object.fromEntries(R.AUSBRUECHE.map((a) => [a.id, 1]))]);
  await page.goto(`http://localhost:${server.address().port}/gaensemarsch/?players=${leute}`); await page.waitForSelector('.kassa'); await bild('kassa');
  if (id === 'schicht') await page.tap('[data-t=schicht]'); else { await page.tap(`[data-t=ausbruch][data-k=${id}]`); await bild('auftrag'); await page.tap('[data-t=los]'); }
  const hol = () => page.evaluate(() => JSON.parse(JSON.stringify(Probe.S))), ruhig = () => page.waitForFunction(() => !Probe.laeuft || Probe.S.ende), punkt = async (a) => { const [x, y] = await page.evaluate(([f, k]) => Probe[f](k), a); await page.touchscreen.tap(x, y); };
  const eng = async () => { const s = await page.evaluate(() => { const o = [...document.querySelectorAll('.spiel button')].filter((b) => { const r = b.getBoundingClientRect(); return r.width < 43.5 || r.height < 43.5 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1; }).map((b) => 'Knopf ' + b.dataset.t); const t = document.querySelector('.text'); if (t && t.scrollHeight > t.clientHeight + 2) o.push('Text zu lang: ' + t.textContent); const z = [...document.querySelectorAll('.zug')].find((q) => q.scrollWidth > q.clientWidth + 1); if (z) o.push('Reihe zu breit'); return o; }); if (s.length) fehler.push(s.join(', ')); };
  let S = await hol(), griffe = 0, zuege = 0;
  while (!S.ende && zuege < 90 && !fehler.length) {
    for (const [a, v] of denke(S)) {
      const T = R.kopie(S); R[a](T, v); griffe++;
      if (a === 'geh') await punkt(['feld', v]); else if (a === 'fang') await punkt(['wesen', 't' + v]);
      else if (a === 'gib' || a === 'nimm') { if (!(await page.$('[data-t=tauschzu]'))) await punkt(['wesen', 'f' + v]); if (!(await page.$('[data-t=tauschzu]'))) { fehler.push('Tausch geht nicht auf'); break; } if (griffe % 5 === 0) await bild('tausch'); await eng(); await page.tap(`[data-t=${a}]`); await ruhig(); await page.tap('[data-t=tauschzu]'); } else await page.tap(`[data-t=${a}]`);
      await ruhig(); S = await hol(); const lage = (Q) => JSON.stringify([Q.rest, Q.leutchen.map((L) => [L.c, L.reihe]), Q.tiere.map((t) => [t.wo, t.wo === 'frei' ? t.c : 0])]); if (lage(S) !== lage(T)) { fehler.push(`${a} ${v} hat etwas anderes getan`); await bild('fehler'); break; } if (S.ende) break; await eng();
      if (griffe === 6) { await page.tap('[data-t=zurueck]'); await ruhig(); S = await hol(); break; }
    }
    if (fehler.length || S.ende) break; if (zuege % 7 === 3) { await page.waitForTimeout(180); await bild('zug' + zuege); } await page.tap('[data-t=fertig]'); if (zuege % 9 === 4 && BILDER) { await page.waitForTimeout(60); await bild('lauf' + zuege); } await ruhig(); zuege++; S = await hol();
    if (zuege === 3 && !S.ende) { await page.reload(); await page.waitForSelector('.kassa'); await page.tap('[data-t=weiter]'); const N = await hol(); if (N.zug !== S.zug || N.dran !== S.dran) fehler.push('Spielstand weg'); S = N; }
  }
  if (!fehler.length) { await page.waitForSelector('#blatt:not([hidden]) h2'); await page.waitForTimeout(700); await bild('ende'); await page.tap('#blatt [data-t=kassa]'); await page.tap('[data-t=regeln]'); if (leute === 6) await bild('regeln'); await page.tap('#blatt [data-t=zu]'); } else await bild('fehler');
  console.log(`${fehler.length ? 'FEHLER' : 'ok    '} ${id} zu ${leute} (${w}×${h}): ${zuege} Züge, ${griffe} Griffe, ${S.ende}, Chaos ${S.chaos} ${fehler.slice(0, 3).join(' | ')}`); await ctx.close(); return fehler.length;
}
server.listen(0, async () => {
  if (BILDER) fs.mkdirSync(BILDER, { recursive: true }); const browser = await chromium.launch(), rest = FAELLE.slice(); let n = 0;
  await Promise.all([1, 2, 3].map(async () => { while (rest.length) { const f = rest.shift(); try { n += await fall(browser, f); } catch (e) { n++; console.log('FEHLER', f.join(' '), e.message.split('\n').slice(0, 4).join(' ')); } } }));
  await browser.close(); server.close(); process.exit(n ? 1 : 0);
});
