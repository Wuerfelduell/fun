// Spielt im simulierten Handy mit echten Berührungen: node schafe/test/browser.js [Ordner für Bilder]
const http = require('http'), fs = require('fs'), path = require('path'), { chromium, devices } = require('playwright');
const wurzel = path.join(__dirname, '../..'), ziel = process.argv[2];
const TYP = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', woff2: 'font/woff2', json: 'application/json', png: 'image/png' };
const server = http.createServer((q, a) => { let p = path.join(wurzel, decodeURIComponent(q.url.split('?')[0])); if (p.endsWith('/')) p += 'index.html'; fs.readFile(p, (f, d) => { a.writeHead(f ? 404 : 200, { 'content-type': TYP[p.split('.').pop()] || 'text/plain' }); a.end(d); }); });
const pruefe = (ok, was) => { console.log(ok ? 'ok    ' : 'FEHLER', was); if (!ok) process.exitCode = 1; };
(async () => {
  await new Promise((r) => server.listen(0, r)); const url = `http://localhost:${server.address().port}/`;
  const b = await chromium.launch();
  async function seite(pfad, geraet) {
    const k = await b.newContext({ ...devices['Pixel 7'], ...geraet }), s = await k.newPage(), fehler = [];
    s.on('pageerror', (e) => fehler.push(String(e))); s.on('console', (m) => { if (m.type() === 'error') fehler.push(m.text()); });
    await s.goto(url + pfad); await s.waitForFunction(() => document.fonts.status === 'loaded'); await s.waitForTimeout(250);
    const cdp = await k.newCDPSession(s), finger = (type, touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
    return { s, fehler, finger, bild: (n) => ziel && s.screenshot({ path: path.join(ziel, n + '.png') }), zu: () => k.close(), warte: (z) => s.waitForFunction((q) => Schafe.zustand === q, z, { timeout: 15000 }) };
  }
  const mitte = (s, i) => s.$eval(`.feld[data-i="${i}"]`, (e) => { const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });

  async function vier() {
    const q = await seite('schafe/?players=4'); await q.bild('4-karte'); await q.s.click('[data-tu=los]'); await q.bild('4-zaehlen'); await q.warte('spiel');
    const m = await Promise.all([0, 1, 2, 3].map((i) => mitte(q.s, i))), vor = await q.s.evaluate(() => Schafe.w.hunde.map((h) => [h.x, h.y]));
    const p = (dx, dy) => m.map((o, id) => ({ x: o.x + dx[id], y: o.y + dy[id], id }));
    await q.finger('touchStart', p([0, 0, 0, 0], [0, 0, 0, 0]));
    for (let k = 1; k <= 5; k++) await q.finger('touchMove', p([5 * k, -5 * k, -5 * k, 5 * k], [-6 * k, 6 * k, -6 * k, 6 * k]));
    await q.s.waitForTimeout(700); await q.bild('4-spiel');
    const nach = await q.s.evaluate(() => Schafe.w.hunde.map((h) => [h.x, h.y])), sx = [1, -1, -1, 1], sy = [-1, 1, -1, 1];
    pruefe(nach.every((n, i) => (n[0] - vor[i][0]) * sx[i] > 15 && (n[1] - vor[i][1]) * sy[i] > 15), 'vier Finger lenken gleichzeitig vier Hunde in die gezogene Richtung');
    await q.finger('touchEnd', []); await q.s.waitForTimeout(100);
    pruefe(await q.s.evaluate(() => Schafe.w.hunde.every((h) => h.sx === 0 && h.bell === 0)), 'Loslassen hält an, Ziehen bellt nicht');
    await q.finger('touchStart', [{ ...m[1], id: 1 }]); await q.finger('touchEnd', []); await q.s.waitForTimeout(60);
    pruefe(await q.s.evaluate(() => Schafe.w.hunde.map((h) => h.bell > 0).join() === 'false,true,false,false'), 'Antippen bellt, nur der eigene Hund');
    await q.s.click('#halt'); const t = await q.s.evaluate(() => Schafe.w.t); await q.s.waitForTimeout(300); await q.bild('4-pause');
    pruefe(t === await q.s.evaluate(() => Schafe.w.t), 'Pause hält die Uhr an'); await q.s.click('[data-tu=weiter]');
    await q.s.evaluate(() => { Schafe.zeit = .05; }); await q.s.waitForSelector('table'); await q.bild('4-runde1');
    pruefe(!q.fehler.length, 'vier Spieler ohne Fehler ' + q.fehler); await q.zu();
  }
  async function allein() {
    const q = await seite('schafe/?players=1', { viewport: { width: 360, height: 640 } }); await q.bild('1-karte');
    pruefe(await q.s.$eval('.blatt', (e) => e.getBoundingClientRect().bottom <= innerHeight && e.scrollWidth <= e.clientWidth), 'Karte passt auf 360 x 640');
    await q.s.click('[data-tu=los]'); await q.warte('spiel'); await q.s.waitForTimeout(6000); await q.bild('1-spiel');
    pruefe(await q.s.evaluate(() => Schafe.w.schafe.some((s) => s.in > 0)), 'Bots sammeln Schafe');
    for (let r = 1; r <= 3; r++) {
      await q.s.evaluate(() => { Schafe.w.t = Math.max(Schafe.w.t, 22); }); await q.s.waitForTimeout(1500); await q.bild('1-runde' + r);
      if (r === 3) pruefe(await q.s.evaluate(() => !!Schafe.w.wolf), 'Wolf kommt in der Nacht');
      // Rot bekommt am Schluss alle Schafe, damit der Sieger feststeht.
      await q.s.evaluate(() => { Schafe.w.schafe.forEach((s, k) => { s.x = 20 + k * 4; s.y = Schafe.w.H - 25; }); Schafe.zeit = .05; }); await q.s.waitForSelector('table'); await q.bild('1-ende' + r);
      if (r < 3) { await q.s.click('[data-tu=los]'); await q.warte('spiel'); }
    }
    pruefe(await q.s.evaluate(() => document.querySelector('h1').textContent === 'Rot gewinnt!' && localStorage.getItem('bande.rings') === '[1,0,0,0]'), 'Sieg wird gezeigt und an die App gemeldet');
    await q.s.click('[data-tu=noch]'); pruefe(await q.s.isVisible('[data-tu=los]'), 'Nochmal fängt neu an');
    pruefe(!q.fehler.length, 'allein ohne Fehler ' + q.fehler); await q.zu();
  }
  async function zwei() {
    const q = await seite('schafe/'); await q.bild('0-leute'); await q.s.click('[data-w="2"]'); await q.s.click('[data-w=nein]'); await q.bild('2-karte');
    pruefe(await q.s.evaluate(() => Schafe.w.hunde.length) === 2, 'Duell ohne Bots'); await q.s.click('[data-tu=los]'); await q.warte('spiel'); await q.s.waitForTimeout(400); await q.bild('2-spiel');
    for (let r = 1; r <= 3; r++) {
      await q.s.evaluate(() => { const { w } = Schafe; for (const s of w.schafe) { s.x = 180; s.y = w.H / 2 + 60; s.flieht = 0; } Schafe.zeit = .02; }); await q.s.waitForSelector('[data-tu=los]'); if (r === 3) await q.bild('2-gleich'); await q.s.click('[data-tu=los]'); await q.warte('spiel');
    }
    pruefe(await q.s.evaluate(() => Schafe.w.schafe.length) === 1, 'Gleichstand führt zum Stechen'); await q.bild('2-stechen');
    await q.s.evaluate(() => { const s = Schafe.w.schafe[0]; s.x = 330; s.y = 30; }); await q.s.waitForSelector('[data-tu=noch]'); await q.bild('2-sieg');
    pruefe(await q.s.textContent('h1') === 'Blau gewinnt!', 'Stechen hat einen Sieger');
    pruefe(!q.fehler.length, 'zwei Spieler ohne Fehler ' + q.fehler); await q.zu();
  }
  async function app() {
    const q = await seite('spiele/'); const k = await q.s.evaluate(() => (window.GAMES || []).find((g) => g.id === 'schafe'));
    pruefe(k && k.live, 'steht in der Spiele-App'); await q.bild('app-oben');
    const kachel = q.s.getByText('Schafe klauen').first(); await kachel.scrollIntoViewIfNeeded(); await q.s.waitForTimeout(300); await q.bild('app'); await kachel.click(); await q.s.waitForTimeout(1200); await q.bild('app-auf');
    const f = q.s.frames().find((x) => x.url().includes('/schafe/')); pruefe(!!f && /players=[1-4]/.test(f.url()), 'öffnet sich aus der App');
    if (f) { await f.click('[data-tu=heim]'); await q.s.waitForTimeout(700); pruefe(!q.s.frames().some((x) => x.url().includes('/schafe/')), 'zurück zur Spielauswahl'); }
    pruefe(!q.fehler.length, 'App ohne Fehler ' + q.fehler); await q.zu();
  }
  const r = await Promise.allSettled([vier(), allein(), zwei(), app()]);
  for (const x of r) if (x.status === 'rejected') { console.log('FEHLER', x.reason); process.exitCode = 1; }
  await b.close(); server.close();
})();
