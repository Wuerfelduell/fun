// Spielt ganze Partien in einem simulierten Handy durch, nur mit Tippen.
// Aufruf: node blubb/test/browser.js [Bilderordner]   (braucht Playwright)
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..'), BILDER = process.argv[2];
const ART = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', woff2: 'font/woff2' };
const srv = http.createServer((q, a) => {
  let p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (p.endsWith(path.sep)) p += 'index.html';
  fs.readFile(p, (e, d) => { a.writeHead(e ? 404 : 200, { 'content-type': ART[p.split('.').pop()] || 'text/plain' }); a.end(e ? '' : d); });
});
async function partie(b, port, name, w, h, q, vor = [], liga = null) {
  const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }), p = await c.newPage(), fehler = new Set(), da = new Set();
  p.setDefaultTimeout(5000);
  p.on('pageerror', (e) => fehler.add(e.message)); p.on('console', (m) => { if (m.type() === 'error') fehler.add(m.text()); });
  await p.addInitScript(() => { window.TESTLAUF = 0.1; if (!localStorage.getItem('blubb.liga')) localStorage.setItem('blubb.liga', '[3,2,1,3,1,1,1,2]'); });
  await p.goto(`http://localhost:${port}/blubb/${q}`); await p.evaluate(() => document.fonts.ready);
  const bild = async (n) => {
    if (da.has(n)) return; da.add(n);
    const eng = await p.evaluate(() => { // nichts darf überstehen oder abgeschnitten sein
      const l = [], wurzel = document.querySelector('#blatt:not([hidden])') || document.querySelector('#app');
      for (const e of wurzel.querySelectorAll('button, h1, h2, .zettel, canvas, .innen, .sitz strong, .tafel b')) { const r = e.getBoundingClientRect(); if (r.width && !e.closest('.liste') && (r.left < -1 || r.right > innerWidth + 1 || r.top < -1 || r.bottom > innerHeight + 1 || (e.tagName !== 'H1' && e.scrollWidth > e.clientWidth + 2))) l.push(`${e.className || e.tagName}:${e.textContent.trim().slice(0, 25)}`); }
      const k = wurzel.querySelector('canvas'), u = k && k.parentElement.nextElementSibling; if (u && k.getBoundingClientRect().bottom > u.getBoundingClientRect().top) l.push('Wanne verdeckt, was darunter steht');
      return l;
    });
    if (eng.length) { fehler.add(`${n} eng: ${eng.join(' | ')}`); }
    if (BILDER) { await p.waitForTimeout(60); await p.screenshot({ path: path.join(BILDER, `${name}-${n}.png`) }); }
  };
  const feld = async (x, y) => { const r = await (await p.$('canvas')).boundingBox(), d = Math.max(11, r.width * 0.038), z = (r.width - 2 * d) / await p.evaluate(() => Regeln.N); return [r.x + d + (x + 0.5) * z, r.y + d + (y + 0.5) * z]; };
  const tipp = async (x, y) => p.touchscreen.tap(...await feld(x, y));
  for (const v of vor) await p.tap(v);
  await bild('start'); await p.tap('[data-a=regeln]'); await bild('regeln'); await p.tap('[data-a=zu]'); if (!liga) await p.tap('[data-a=los]'); else { await p.tap('[data-a=liga]'); await bild('liga'); await p.tap(`[data-a=ligaspiel][data-i="${liga}"]`); }
  let ende = false, geladen = false; const t0 = Date.now(), nutz = {};
  while (Date.now() - t0 < 80000 && !fehler.size) {
    const s = await p.evaluate(() => ({ ereignis: !!document.querySelector('.ereignis'), ring: Spiel.bauen && !!Spiel.bauen.ring, warte: Spiel.warte, zug: Spiel.G && Spiel.G.zug, bau: !!Spiel.bauen, um: Spiel.bauen && Spiel.bauen.umzug, gib: !!document.querySelector('[data-a=bin]'), ende: !!document.querySelector('.ende') }));
    if (s.ende) { await bild('ende'); ende = true; break; }
    if (s.gib) { await bild('gib'); await p.tap('[data-a=bin]'); continue; }
    if (s.ereignis) await bild('ereignis');
    if (s.ring) {
      await bild('ring'); const [x, y] = await p.evaluate(() => { const q = Spiel.bauen.flotte.find((t) => t.id !== 'ente' && !Regeln.versenkt(t)); return [q.x, q.y]; });
      await tipp(x, y); await p.tap('[data-a=baufertig]:not([disabled])'); if (!await p.evaluate(() => Spiel.G.sitze[Spiel.G.dran].schiffe.some((q) => q.ring))) fehler.add('Ring fehlt'); continue;
    }
    if (s.bau && !s.um) {
      for (const id of await p.evaluate(() => Object.keys(Spiel.G.sitze[Spiel.bauen.i].wahl))) if (Math.random() < 0.5) await p.tap(`[data-a=tauschen][data-i=${id}]`);
      await p.tap('[data-a=mischen]'); const v = await p.evaluate(() => JSON.stringify(Spiel.bauen.flotte));
      for (let i = 0; i < await p.evaluate(() => Spiel.bauen.flotte.length); i++) { const [x, y] = await p.evaluate((k) => { const q = Spiel.bauen.flotte[k]; return [q.x, q.y]; }, i); await tipp(x, y); }
      if (v === await p.evaluate(() => JSON.stringify(Spiel.bauen.flotte))) console.log('  Hinweis: kein Schiff ließ sich drehen');
      await bild('bauen'); await p.tap('[data-a=baufertig]'); await p.waitForTimeout(30); await bild('banner'); continue;
    }
    if (s.um) {
      // ein Schiff mit der Maus dahin ziehen, wo es passt
      const m = await p.evaluate(() => { const R = Regeln, i = Spiel.bauen.i, S = Spiel.G.sitze[i], q = R.umparkbar(S)[0], f = S.feld.map((v, c) => (v === 'g' && R.felder(q).includes(c) ? '.' : v)), z = R.plaetze(S.schiffe, q.id, f).filter((t) => t.quer === q.quer && (t.x !== q.x || t.y !== q.y))[0]; return z && [q.x, q.y, z.x, z.y]; });
      await bild('umparken');
      if (!m) { await p.tap('[data-a=abbruch]'); continue; }
      await p.mouse.move(...await feld(m[0], m[1])); await p.mouse.down(); await p.mouse.move(...await feld((m[0] + m[2]) / 2, (m[1] + m[3]) / 2)); await p.mouse.move(...await feld(m[2], m[3])); await p.mouse.up();
      if (await p.$('[data-a=baufertig][disabled]')) { fehler.add('Umparken ging nicht'); break; } await p.tap('[data-a=baufertig]'); continue;
    }
    if (!s.warte) { await p.waitForTimeout(25); continue; }
    if (s.zug > 5 && !geladen) { geladen = true; await bild('mitte'); await p.reload(); await p.tap('[data-a=weiterspielen]'); const n = await p.evaluate(() => Spiel.G.zug); if (n < s.zug) fehler.add('Weiterspielen verliert Züge'); continue; }
    if (!da.has('eigen') && s.zug > 2) { const r = await (await p.$('.spick')).boundingBox(); await p.mouse.move(r.x + 20, r.y + 20); await p.mouse.down(); await bild('eigen'); await p.mouse.up(); }
    // ein vernünftiger Zug, wie ihn der Bot fände, aber getippt
    const a = await p.evaluate(() => { const S = Spiel.G.sitze[Spiel.G.dran], t = S.typ; S.typ = 'schwamm'; let z; const h = S.wahl.schlepper; if (Math.random() < 0.35 && !Regeln.sperre(Spiel.G, Spiel.G.dran, h)) z = { art: h }; else z = Bot.denken(Spiel.G); S.typ = t; return z; });
    nutz[a.art] = (nutz[a.art] || 0) + 1;
    if (a.ziel !== undefined && a.ziel !== await p.evaluate(() => Spiel.ziel)) await p.tap(`[data-a=ziel][data-i="${a.ziel}"]`);
    if (a.art !== 'kanone') await p.tap(`[data-w=${a.art}]`);
    if (['umparken', 'ring'].includes(a.art)) { await p.tap('[data-a=feuer]'); await p.waitForTimeout(20); if (await p.$('[data-a=schaut]')) { await bild('wegschauen'); await p.tap('[data-a=schaut]'); } continue; }
    const n = await p.evaluate(() => Regeln.N);
    if (a.art === 'torpedo') await tipp(...{ l: [-0.3, a.k], r: [n - 0.7, a.k], o: [a.k, -0.3], u: [a.k, n - 0.7] }[a.von]); else await tipp(a.c % n, Math.floor(a.c / n));
    await bild(`peil-${a.art}`); const v = await p.evaluate(() => Spiel.G.sitze[Spiel.G.dran].schuss); await p.tap('[data-a=feuer]:not([disabled])');
    if (a.art !== 'radar' && v === await p.evaluate(() => Math.max(...Spiel.G.sitze.filter(Boolean).map((q) => q.schuss)))) await p.waitForTimeout(10);
  }
  console.log(name, ende ? 'fertig gespielt' : 'NICHT FERTIG', JSON.stringify(nutz), fehler.size ? `FEHLER ${[...fehler].join(' || ')}` : 'ohne Fehler');
  await c.close(); return ende && !fehler.size;
}
(async () => {
  await new Promise((r) => srv.listen(0, r)); const port = srv.address().port, b = await chromium.launch();
  const ok = await Promise.all([
    partie(b, port, 'fuenf', 360, 640, '?players=5', ['[data-i="5"]']),
    partie(b, port, 'sechs', 360, 640, '?players=6'),
    partie(b, port, 'liga', 360, 640, '?players=1', [], '8'),
    partie(b, port, 'solo', 360, 640, '?players=1'),
    partie(b, port, 'zwei', 412, 860, '?players=2'),
    partie(b, port, 'vier', 360, 640, '?players=2', ['[data-i="2"]', '[data-i="3"]', '[data-i="3"]', '[data-i="3"]']),
  ]);
  await b.close(); srv.close(); process.exit(ok.every(Boolean) ? 0 : 1);
})();
