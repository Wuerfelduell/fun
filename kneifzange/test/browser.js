// Spielt ganze Partien in einem simulierten Handy durch, nur mit dem Finger.
// Aufruf: node kneifzange/test/browser.js [Bilderordner] [solo|zwei|drei|vier|fuenf|sechs|tour6|tour1|tour4]   (braucht Playwright)
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..'), BILDER = process.argv[2], NUR = process.argv[3];
const TYP = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', woff2: 'font/woff2' };
const srv = http.createServer((q, a) => {
  let p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (p.endsWith(path.sep)) p += 'index.html';
  fs.readFile(p, (e, d) => { a.writeHead(e ? 404 : 200, { 'content-type': TYP[p.split('.').pop()] || 'text/plain' }); a.end(e ? '' : d); });
});
async function partie(b, port, name, w, h, q, bomben) {
  const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true }), p = await c.newPage(), fehler = new Set(), da = new Set(), tat = {};
  p.setDefaultTimeout(5000);
  p.on('pageerror', (e) => fehler.add(e.stack.slice(0, 300))); p.on('console', (m) => { if (m.type() === 'error') fehler.add(m.text()); });
  await p.addInitScript(() => { window.TESTLAUF = 0.12; });
  await p.goto(`http://localhost:${port}/kneifzange/${q}`); await p.evaluate(() => document.fonts.ready);
  const bild = async (n) => {
    if (da.has(n)) return; da.add(n);
    if (!['halten', 'knall', 'schubsen'].includes(n)) await p.evaluate(() => Promise.all((document.querySelector('#pult') || document.body).getAnimations({ subtree: true }).filter((a) => a.effect.getTiming().iterations < 9).map((a) => a.finished.catch(() => {}))));
    // Nichts darf über den Rand ragen oder abgeschnitten sein.
    const eng = await p.evaluate(() => {
      const W = innerWidth, H = innerHeight, l = [], a = document.querySelector('#app');
      for (const e of document.querySelectorAll('#app button, #app h1, #app h2, #app p, #app small, #app b, #app strong, #meldung span, .schild')) { const r = e.getBoundingClientRect(); if (r.width && (r.left < -1 || r.right > W + 1 || r.top < -1 || r.bottom > H + 1 || (getComputedStyle(e).display !== 'inline' && !e.matches('.kabel') && e.scrollWidth > e.clientWidth + 2))) l.push(`${e.className || e.tagName}:${e.textContent.slice(0, 25)}`); }
      const u = document.querySelector('#pult'); if (u ? u.getBoundingClientRect().bottom > H + 2 || u.previousElementSibling.getBoundingClientRect().bottom > u.getBoundingClientRect().top + 2 : a.scrollHeight > a.clientHeight + 2) l.push('Seite zu hoch');
      return l;
    });
    if (eng.length && !['regeln', 'knall'].includes(n)) console.log(`  ${name}/${n} eng:`, eng.join(' | '));
    if (BILDER) await p.screenshot({ path: path.join(BILDER, `${name}-${n}.png`) });
  };
  const finger = await c.newCDPSession(p);
  const fass = async (sel, ms) => {
    const r = await p.locator(sel).boundingBox(); if (!r) return;
    await finger.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: r.x + r.width / 2, y: r.y + r.height / 2 }] });
    if (ms) { await p.waitForTimeout(ms); }
    return () => finger.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  };
  await bild('start'); if (bomben) await p.tap(`[data-a=laenge][data-i="${bomben}"]`); else { await p.tap('[data-a=art][data-i="1"]'); await bild('start-tour'); } await p.tap('[data-a=los]'); await bild('regeln'); await p.tap('#blatt [data-a=zurueck]');
  const t0 = Date.now(); let ende = false, geladen = false;
  while (Date.now() - t0 < 100000) {
    const z = await p.evaluate(() => { const s = Spiel.s; return { schritt: Spiel.schritt, nr: s.nr, art: s.art, muss: s.muss, finale: s.finale, zu: s.kabel ? s.kabel.map((k, i) => (k.ab || (k.mark && k.scharf) ? -1 : i)).filter((i) => i >= 0) : [], darf: s.phase === 'zug' ? ['kneifen', 'spicken', 'schubsen', 'doppelt'].filter((k) => Regeln.darf[k](s)) : [], knall: !!document.querySelector('.krach'), held: s.phase !== 'zug' }; });
    if (z.schritt === 'ende') { await p.waitForTimeout(150); await bild('ende'); ende = true; break; }
    if (z.schritt === 'bilanz') { await bild(z.nr < 0 ? 'vorhang' : 'bilanz'); await p.tap('[data-a=bombe]'); await p.waitForTimeout(80); await bild('bombe-' + await p.evaluate(() => Spiel.s.art)); continue; }
    if (z.schritt === 'wette') { await bild('wette'); await p.tap('.tipps button >> nth=' + Math.floor(Math.random() * 2)); tat.wette = (tat.wette || 0) + 1; await p.waitForTimeout(40); await bild('gewettet'); continue; }
    if (z.schritt === 'zug') {
      await p.waitForFunction(() => Spiel.bereit, null, { timeout: 5000 }).catch(() => {}); if (!await p.evaluate(() => Spiel.bereit)) continue;
      if (z.nr === 1 && !geladen) { geladen = true; const vor = await p.evaluate(() => JSON.stringify(Spiel.s)); await p.reload(); await p.tap('[data-a=weiterspielen]'); if (await p.evaluate(() => JSON.stringify(Spiel.s)) !== vor) fehler.add('Weiterspielen verliert den Stand'); continue; }
      if (z.finale) await bild('finale'); else if (z.muss) await bild('muss');
      const x = Math.random(), tu = x < 0.12 && z.darf.includes('kneifen') ? 'kneifen' : x < 0.3 && z.darf.includes('spicken') ? 'spicken' : x < 0.4 && z.darf.includes('schubsen') ? 'schubsen' : x < 0.5 && z.darf.includes('doppelt') ? 'doppelt' : '';
      if (tu) tat[tu] = (tat[tu] || 0) + 1;
      const k = z.zu[Math.floor(Math.random() * z.zu.length)];
      if (tu && tu !== 'spicken') { await p.tap(`[data-a=${tu}]`); await p.waitForTimeout(60); await bild(tu); continue; }
      if (tu) { await p.tap('[data-a=spicken]'); await bild('spickt'); const frei = await p.evaluate(() => Spiel.s.kabel.findIndex((q) => !q.ab && !q.mark)); (await fass(`[data-k="${frei}"]`))(); await p.waitForTimeout(80); await bild('gespickt'); continue; }
      if (k === undefined) { await p.tap('[data-a=kneifen]').catch(() => {}); continue; }
      if (!da.has('losgelassen')) { // Kurz antippen darf nicht schneiden.
        da.add('losgelassen'); const los = await fass(`[data-k="${k}"]`, 10); await los(); await p.waitForTimeout(150);
        if (await p.evaluate((i) => Spiel.s.kabel[i].ab, k)) fehler.add('Antippen schneidet schon'); await bild('getippt');
      }
      const los = await fass(`[data-k="${k}"]`, 60); await bild('halten'); await p.waitForFunction(() => Spiel.schritt !== 'zug', null, { timeout: 3000 }); await los(); tat.schneiden = (tat.schneiden || 0) + 1;
    } else if (z.knall) { await bild('knall'); await p.waitForTimeout(15); } else if (z.held) { await p.waitForTimeout(60); await bild('vorbei'); } else await p.waitForTimeout(15);
  }
  console.log(name, ende ? 'fertig gespielt' : 'NICHT FERTIG bei ' + await p.evaluate(() => Spiel.schritt), JSON.stringify(tat), fehler.size ? 'FEHLER ' + [...fehler].join(' | ') : 'ohne Fehler');
  await c.close(); return ende && !fehler.size;
}
(async () => {
  await new Promise((r) => srv.listen(0, r)); const port = srv.address().port, b = await chromium.launch();
  const alle = [['solo', 360, 640, '?players=1', 5], ['zwei', 412, 839, '?players=2', 3], ['drei', 390, 664, '?players=3', 5], ['vier', 360, 640, '?players=4', 8], ['fuenf', 360, 640, '?players=5', 3], ['sechs', 360, 640, '?players=6', 5], ['tour6', 360, 640, '?players=6', 0], ['tour1', 360, 640, '?players=1', 0], ['tour4', 390, 844, '?players=4', 0]].filter((x) => !NUR || NUR.split(',').includes(x[0]));
  const ok = await Promise.all(alle.map((x) => partie(b, port, ...x).catch((e) => { console.log(x[0], 'ABBRUCH', e.message.slice(0, 200)); return false; })));
  await b.close(); srv.close(); process.exit(ok.every(Boolean) ? 0 : 1);
})();
