// Spielt ganze Abende in einem simulierten Handy durch, nur mit dem Finger.
// Aufruf: node imbiss/test/browser.js [Bilderordner] [Name,Name]   (braucht Playwright)
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..'), BILDER = process.argv[2], NUR = process.argv[3];
const TYP = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', woff2: 'font/woff2' };
const srv = http.createServer((q, a) => {
  let p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (p.endsWith(path.sep)) p += 'index.html';
  fs.readFile(p, (e, d) => { a.writeHead(e ? 404 : 200, { 'content-type': TYP[p.split('.').pop()] || 'text/plain' }); a.end(e ? '' : d); });
});
const SEL = ([a, b, c]) => ({ zutat: `[data-a=zutat][data-i="${b}"]`, herd: `[data-h="${b}"][data-i="${c}"]`, gast: `#g${b} button`, tablett: `[data-a=tablett][data-i="${b}"]`, taube: '#taube button', sicherung: '#dunkel button', flucht: '#rennt button' }[a]);
async function abend(b, port, name, ort, leute, w, h) {
  const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true }), p = await c.newPage(), fehler = new Set(), da = new Set(), tat = {}; let ende = false;
  p.setDefaultTimeout(5000); p.on('pageerror', (e) => fehler.add(e.stack.slice(0, 300))); p.on('console', (m) => { if (m.type() === 'error') fehler.add(m.text()); });
  await p.addInitScript(([ort]) => { window.TESTLAUF = 5; if (!localStorage.getItem('imbiss.stand') && ort) localStorage.setItem('imbiss.stand', JSON.stringify({ sterne: { bahnhof: 3, freibad: 2, geisterbahn: 1, finanzamt: 1, opernball: 1 } })); }, [ort]);
  await p.goto(`http://localhost:${port}/imbiss/?players=${leute}`); await p.evaluate(() => document.fonts.ready);
  const bild = async (n) => {
    if (da.has(n)) return; da.add(n); if (!/feuer|taube|strom|flucht|klecks|voll/.test(n)) await p.waitForTimeout(500);
    const eng = await p.evaluate((n) => { // Nichts darf über den Rand ragen, abgeschnitten oder zu klein zum Treffen sein.
      const W = innerWidth, H = innerHeight, l = [], laden = document.querySelector('#laden.zu'), wo = laden || document.querySelector('#app');
      for (const e of wo.querySelectorAll('button, h1, h2, h3, p, li, #meldung span, #kassa b, .blase')) { const r = e.getBoundingClientRect(); if (!r.width || /feuer|flucht/.test(n) || document.querySelector('.schwebend') || (!laden && e.closest('#laden')) || e.closest('#rennt, #taube')) continue; if (r.left < -1 || r.right > W + 1 || (r.bottom > H + 1 && !wo.matches('.start, .feierabend')) || (getComputedStyle(e).display !== 'inline' && e.scrollWidth > e.clientWidth + 3 && !e.matches('.stehplatz>button, #herd button'))) l.push(`${e.className || e.tagName}:${e.textContent.slice(0, 25)}`); if (e.tagName === 'BUTTON' && (r.width < 38 || r.height < 40)) l.push(`klein ${Math.round(r.width)}x${Math.round(r.height)} ${e.dataset.a}`); }
      if (document.querySelector('.start, .feierabend') && document.querySelector('#app').scrollHeight > H + 2) l.push('Seite höher als der Schirm: ' + document.querySelector('#app').scrollHeight); const e = laden && laden.querySelector('.erbe'); if (e && e.scrollHeight > e.clientHeight + 2) l.push('Erbe abgeschnitten');
      return l;
    }, n);
    if (eng.length) console.log(`  ${name}/${n} eng:`, [...new Set(eng)].join(' | '));
    if (BILDER) await p.screenshot({ path: path.join(BILDER, `${name}-${n}.png`) });
  };
  const cdp = await c.newCDPSession(p), touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  if (!ort) { await bild('regeln'); await p.tap('[data-a=zu]'); } await bild('start');
  if (ort) { await p.tap('[data-a=zeug]'); await bild('zeug'); await p.tap('[data-a=kauf][data-i=stuhl]'); await p.tap('#blatt [data-a=zu]'); }
  await p.tap(`[data-a=ort][data-i="${ort}"]`);
  const t0 = Date.now(); let neuGeladen = false;
  while (Date.now() - t0 < 200000) {
    const z = await p.evaluate(() => { const s = Spiel.s; return { schritt: Spiel.schritt, n: s.schicht, rat: Spiel.schritt === 'schicht' ? Regeln.rat(s) : null, zeigt: [s.taube && 'taube', s.dunkel && 'strom', s.flucht && 'flucht', s.flecken.length && 'klecks', document.querySelector('.rat') && 'rat', Regeln.brennt(s) && 'feuer', s.gaeste.every(Boolean) && s.tablett.length > 1 && 'voll'].filter(Boolean) }; });
    if (z.schritt === 'ende') { await p.waitForSelector('.feierabend'); await bild('ende'); ende = true; break; }
    if (z.schritt === 'uebergabe') {
      if (z.n === 2 && !neuGeladen) { neuGeladen = true; const vor = await p.evaluate(() => Spiel.s.geld + '/' + Spiel.s.tablett); await p.reload(); await p.tap('[data-a=weiterspielen]'); if (await p.evaluate(() => Spiel.s.geld + '/' + Spiel.s.tablett) !== vor) fehler.add('Weiterspielen verliert den Stand'); }
      await bild('uebergabe' + Math.min(z.n, 3)); if (z.zeigt.length > 1) await bild('erbe'); await p.waitForTimeout(520); await p.tap(`.wahl button >> nth=${Math.floor(Math.random() * 2)}`).catch((e) => fehler.add('Mitbringsel: ' + e.message.slice(0, 200))); continue;
    }
    for (const x of z.zeigt) await bild(x);
    if (!z.rat) { await p.waitForTimeout(40); continue; }
    tat[z.rat[0]] = (tat[z.rat[0]] || 0) + 1;
    if (z.rat[0] === 'fleck') { const r = await p.locator(`[data-id="${z.rat[1]}"]`).boundingBox({ timeout: 200 }).catch(() => 0); if (!r) continue; const x = r.x + 54, y = r.y + 54; await touch('touchStart', x, y); for (let i = 0; i < 6; i++) await touch('touchMove', x + (i % 2 ? -34 : 34), y); await touch('touchEnd'); continue; }
    const r = await p.locator(SEL(z.rat)).boundingBox({ timeout: 200 }).catch(() => 0); if (!r) continue;
    // Liegt ein Fleck darüber, trifft der Finger den Fleck: erst wischen.
    const x = r.x + r.width / 2, y = r.y + r.height * 0.6, f = await p.evaluate(([x, y]) => document.elementFromPoint(x, y)?.closest('.fleck')?.dataset.id, [x, y]);
    if (f) { await touch('touchStart', x, y); for (let i = 0; i < 6; i++) await touch('touchMove', x + (i % 2 ? -34 : 34), y); await touch('touchEnd'); tat.freigewischt = (tat.freigewischt || 0) + 1; continue; }
    await touch('touchStart', x, y); await touch('touchEnd'); await p.waitForTimeout(110);
  }
  const s = await p.evaluate(() => ({ geld: Spiel.s.geld, ziele: Spiel.s.ziele, ruf: Spiel.s.ruf, bedient: Spiel.s.stat.map((x) => x.bedient) }));
  console.log(name, ende ? 'fertig' : 'NICHT FERTIG', JSON.stringify(s), JSON.stringify(tat), fehler.size ? 'FEHLER ' + [...fehler].join(' | ') : 'ohne Fehler');
  await c.close(); return ende && !fehler.size && s.bedient.every((n) => n > 0);
}
(async () => {
  await new Promise((r) => srv.listen(0, r)); const port = srv.address().port, b = await chromium.launch();
  const alle = [['solo', 0, 1, 360, 640], ['zwei', 1, 2, 412, 839], ['drei', 2, 3, 390, 664], ['vier', 3, 4, 360, 640], ['fuenf', 4, 5, 360, 640], ['sechs', 5, 6, 360, 640]].filter((x) => !NUR || NUR.split(',').includes(x[0]));
  const ok = await Promise.all(alle.map((x) => abend(b, port, ...x).catch((e) => { console.log(x[0], 'ABBRUCH', e.message.slice(0, 300)); return false; })));
  await b.close(); srv.close(); process.exit(ok.every(Boolean) ? 0 : 1);
})();
