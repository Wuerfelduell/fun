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
    return { s, fehler, finger, metrik: (m) => cdp.send('Emulation.setDeviceMetricsOverride', m), bild: (n) => ziel && s.screenshot({ path: path.join(ziel, n + '.png') }), zu: () => k.close(), warte: (z) => s.waitForFunction((q) => Schafe.zustand === q, z, { timeout: 15000 }) };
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
    await q.s.click('[data-tu=regeln]'); await q.s.click('[data-w="6"]'); await q.bild('1-regeln'); await q.s.click('[data-tu=fertig]');
    await q.s.click('[data-tu=los]'); await q.warte('spiel'); await q.s.waitForTimeout(6000); await q.bild('1-spiel');
    pruefe(await q.s.evaluate(() => Schafe.w.schafe.some((s) => s.in > 0)), 'Bots sammeln Schafe');
    const weiden = [];
    for (let r = 1; r <= 6; r++) {
      const id = await q.s.evaluate(() => Schafe.w.runde.id); weiden.push(id);
      await q.s.evaluate(() => { Schafe.w.t = Math.max(Schafe.w.t, 22); }); await q.s.waitForTimeout(1500); await q.bild('1-' + id);
      if (id === 'nacht') pruefe(await q.s.evaluate(() => !!Schafe.w.wolf), 'Wolf kommt in der Nacht');
      // Rot bekommt am Schluss alle Schafe, damit der Sieger feststeht.
      await q.s.evaluate(() => { Schafe.w.schafe.forEach((s, k) => { if (s.schwarz) return; s.x = 20 + k * 4; s.y = Schafe.w.H - 25; }); Schafe.zeit = .05; }); await q.s.waitForSelector('table'); await q.bild('1-ende' + r);
      pruefe(await q.s.$eval('.blatt', (e) => e.getBoundingClientRect().height <= innerHeight - 20), 'Ergebnis nach Runde ' + r + ' passt auf 360 x 640');
      if (r < 6) { await q.s.click('[data-tu=los]'); await q.warte('spiel'); }
    }
    pruefe(new Set(weiden).size === 6 && weiden[0] === 'wiese', 'sechs verschiedene Weiden: ' + weiden);
    pruefe(await q.s.evaluate(() => document.querySelector('h1').textContent === 'Rot gewinnt!' && localStorage.getItem('bande.rings') === '[1,0,0,0]'), 'Sieg wird gezeigt und an die App gemeldet');
    await q.s.click('[data-tu=noch]'); pruefe(await q.s.isVisible('[data-tu=los]'), 'Nochmal fängt neu an');
    pruefe(!q.fehler.length, 'allein ohne Fehler ' + q.fehler); await q.zu();
  }
  async function zwei() {
    const q = await seite('schafe/'); await q.bild('0-leute'); await q.s.click('[data-w="2"]'); await q.s.click('[data-tu=regeln]'); await q.s.click('[data-tu=bots][data-w=nein]'); await q.bild('2-regeln'); await q.s.click('[data-tu=fertig]'); await q.bild('2-karte');
    pruefe(await q.s.evaluate(() => Schafe.w.hunde.length) === 2, 'Duell ohne Bots'); await q.s.click('[data-tu=los]'); await q.warte('spiel'); await q.s.waitForTimeout(400); await q.bild('2-spiel');
    for (let r = 1; r <= 3; r++) {
      await q.s.evaluate(() => { const { w } = Schafe; w.sache = null; w.bock = null; for (const s of w.schafe) { s.x = 180; s.y = w.H / 2 + 60; s.flieht = 0; } Schafe.zeit = .02; }); await q.s.waitForSelector('[data-tu=los]'); if (r === 3) await q.bild('2-gleich'); await q.s.click('[data-tu=los]'); await q.warte('spiel');
    }
    pruefe(await q.s.evaluate(() => Schafe.w.schafe.length) === 1, 'Gleichstand führt zum Stechen'); await q.bild('2-stechen');
    await q.s.evaluate(() => { const s = Schafe.w.schafe[0]; s.x = 330; s.y = 30; }); await q.s.waitForSelector('[data-tu=noch]'); await q.bild('2-sieg');
    pruefe(await q.s.textContent('h1') === 'Blau gewinnt!', 'Stechen hat einen Sieger');
    pruefe(!q.fehler.length, 'zwei Spieler ohne Fehler ' + q.fehler); await q.zu();
  }
  async function team() {
    const q = await seite('schafe/?players=2'); await q.s.click('[data-tu=regeln]'); await q.s.click('[data-tu=teams][data-w=ja]'); await q.s.click('[data-tu=fertig]'); await q.bild('t-karte');
    await q.s.click('[data-tu=los]'); await q.warte('spiel');
    pruefe(await q.s.evaluate(() => Schafe.w.teams && Schafe.w.hunde.length === 4), 'Teams: zwei Menschen gegen zwei Bots');
    for (let r = 1; r <= 3; r++) {
      await q.s.evaluate(() => { const { w } = Schafe; w.schafe.forEach((s, k) => { if (s.schwarz) return; s.x = k % 2 ? 25 : 335; s.y = k % 2 ? w.H - 30 - k * 3 : 30 + k * 3; }); Schafe.zeit = .05; }); await q.s.waitForSelector('table'); if (r === 1) await q.bild('t-runde');
      if (r < 3) { await q.s.click('[data-tu=los]'); await q.warte('spiel'); }
    }
    await q.bild('t-sieg'); pruefe(await q.s.textContent('h1') === 'Rot und Blau gewinnen!' && await q.s.evaluate(() => localStorage.getItem('bande.rings')) === '[1,1,0,0]', 'beide im Team bekommen einen Ring');
    pruefe(!q.fehler.length, 'Teams ohne Fehler ' + q.fehler); await q.zu();
  }
  async function pruefung() {
    const q = await seite('schafe/?players=1', { viewport: { width: 360, height: 640 } }); await q.s.click('[data-tu=pruefung]'); await q.bild('p-liste');
    pruefe(await q.s.$$eval('.aufgaben button:not(:disabled)', (l) => l.length) === 2, 'am Anfang sind zwei Aufgaben offen');
    await q.s.click('[data-w="0"]'); await q.bild('p-aufgabe'); await q.s.click('[data-tu=los]'); await q.warte('spiel');
    await q.s.evaluate(() => Schafe.w.schafe.forEach((s, k) => { s.x = 30 + k * 20; s.y = Schafe.w.H - 40; })); await q.s.waitForSelector('[data-tu=weiter]'); await q.bild('p-geschafft');
    pruefe(await q.s.evaluate(() => localStorage.getItem('schafe.pruefung').startsWith('[3,')), 'drei Sterne werden gespeichert');
    await q.s.click('[data-tu=weiter]'); await q.s.click('[data-tu=los]'); await q.warte('spiel'); await q.s.evaluate(() => { Schafe.zeit = .05; }); await q.s.waitForSelector('.gross-sterne'); await q.bild('p-zeitum');
    pruefe(await q.s.textContent('h1') === 'Zeit um', 'Zeitlimit greift');
    await q.s.evaluate(() => localStorage.setItem('schafe.pruefung', JSON.stringify(Array(12).fill(1)))); await q.s.click('[data-tu=zurueck]');
    for (const k of [7, 11]) { await q.s.click(`[data-w="${k}"]`); await q.s.click('[data-tu=los]'); await q.warte('spiel'); await q.s.waitForTimeout(k === 11 ? 7000 : 500); await q.bild('p-' + (k + 1)); await q.s.click('#halt'); await q.s.click('[data-tu=neu]'); await q.s.click('[data-tu=zurueck]'); }
    await q.bild('p-liste2'); pruefe(!q.fehler.length, 'Hirtenprüfung ohne Fehler ' + q.fehler); await q.zu();
  }
  async function viele(n, breit, winkel, teams) {
    const [b0, h0] = breit ? [640, 360] : [360, 640], name = n + (breit ? 'q' : 'h') + (teams ? 't' : '');
    const q = await seite('schafe/?players=' + n, { viewport: { width: b0, height: h0 }, screen: { width: b0, height: h0 } });
    if (winkel !== undefined) { await q.metrik({ width: b0, height: h0, deviceScaleFactor: 2, mobile: true, screenOrientation: { type: winkel === 270 ? 'landscapeSecondary' : 'landscapePrimary', angle: winkel } }); await q.s.waitForTimeout(200); }
    await q.bild(name + '-karte');
    if (teams) { await q.s.click('[data-tu=regeln]'); await q.s.click('[data-tu=teams][data-w=ja]'); await q.s.click('[data-tu=fertig]'); }
    await q.s.click('[data-tu=los]'); await q.warte('spiel');
    pruefe(await q.s.evaluate((k) => Schafe.w.hunde.length === k && Schafe.w.quer === k, teams ? 6 : n), name + ': so viele Hunde wie Leute, Weide quer');
    // Jeder tippt kurz an den Rand seines Lenkfelds, der zur Weide zeigt: Alle Hunde laufen in die Mitte und laufen weiter.
    const vor = await q.s.evaluate(() => Schafe.w.hunde.map((h) => h.y));
    const orte = await q.s.evaluate(() => { const m = document.getElementById('weide').getBoundingClientRect(), mx = m.x + m.width / 2, my = m.y + m.height / 2, hoch = m.height > m.width; return Object.keys(Schafe.felder).map((i) => { const r = Schafe.felder[i].el.querySelector('.lenk').getBoundingClientRect(), k = Schafe.felder[i].el.querySelector('.knopf').getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2; return { x: hoch ? x + Math.sign(mx - x) * r.width * .4 : x, y: hoch ? y : y + Math.sign(my - y) * r.height * .4, bx: k.x + k.width / 2, by: k.y + k.height / 2, kw: Math.max(k.width, k.height), kh: Math.min(k.width, k.height), lang: Math.max(r.width, r.height), i: +i }; }); });
    pruefe(orte.every((o) => o.kh >= 44 && o.kw >= 44 && o.lang >= 90), name + ': Felder groß genug');
    for (const o of orte) { await q.finger('touchStart', [{ x: o.x, y: o.y, id: o.i }]); await q.finger('touchEnd', []); }
    await q.s.waitForTimeout(350); const nach = await q.s.evaluate(() => Schafe.w.hunde.map((h) => h.y));
    pruefe(orte.every((o) => (nach[o.i] - vor[o.i]) * (o.i > 2 ? 1 : -1) > 12), name + ': kurz tippen genügt, jeder Hund läuft zur Mitte weiter');
    const b = orte[orte.length - 1]; await q.finger('touchStart', [{ x: b.bx, y: b.by, id: 1 }]); await q.finger('touchEnd', []); await q.s.waitForTimeout(50);
    pruefe(await q.s.evaluate((i) => Schafe.w.hunde.filter((h) => h.i < Object.keys(Schafe.felder).length && h.bell > 0).map((h) => h.i).join() === String(i), b.i), name + ': Wuff-Knopf bellt nur beim eigenen Hund');
    await q.s.waitForTimeout(500); await q.bild(name + '-spiel');
    for (let r = 1; r <= 3; r++) {
      await q.s.evaluate((i) => { const { w } = Schafe, z = Herde.heim(w, i); w.schafe.forEach((s, k) => { if (s.schwarz) return; s.x = z.x - 30 + k % 7 * 9; s.y = z.y; }); Schafe.zeit = .05; }, n - 1);
      await q.s.waitForSelector('table'); await q.bild(name + '-ende' + r); if (r < 3) { await q.s.click('[data-tu=los]'); await q.warte('spiel'); }
    }
    const ringe = JSON.parse(await q.s.evaluate(() => localStorage.getItem('bande.rings')));
    pruefe(ringe[n - 1] === 1 && ringe[0] === 0, name + ': Ring für ' + ['Pink', 'Türkis'][n - 5]); pruefe(!q.fehler.length, name + ': ohne Fehler ' + q.fehler); await q.zu();
  }
  async function app() {
    const q = await seite('spiele/'); const k = await q.s.evaluate(() => (window.GAMES || []).find((g) => g.id === 'schafe'));
    pruefe(k && k.live, 'steht in der Spiele-App'); await q.bild('app-oben');
    const kachel = q.s.getByText('Schafe klauen').locator('visible=true').first(); await kachel.scrollIntoViewIfNeeded(); await q.s.waitForTimeout(300); await q.bild('app'); await kachel.click(); await q.s.waitForTimeout(1200); await q.bild('app-auf');
    const f = q.s.frames().find((x) => x.url().includes('/schafe/')); pruefe(!!f && /players=[1-4]/.test(f.url()), 'öffnet sich aus der App');
    if (f) { await f.click('[data-tu=heim]'); await q.s.waitForTimeout(700); pruefe(!q.s.frames().some((x) => x.url().includes('/schafe/')), 'zurück zur Spielauswahl'); }
    pruefe(!q.fehler.length, 'App ohne Fehler ' + q.fehler); await q.zu();
  }
  const nurViele = process.argv[3] === 'viele'; // node browser.js Ordner viele: nur fünf und sechs Leute
  const r = await Promise.allSettled(nurViele ? [] : [vier(), allein(), zwei(), app(), team(), pruefung()]);
  r.push(...await Promise.allSettled([viele(5, false), viele(6, false), viele(5, true, 90, true), viele(6, true, 90), viele(6, true, 270)]));
  for (const x of r) if (x.status === 'rejected') { console.log('FEHLER', x.reason); process.exitCode = 1; }
  await b.close(); server.close();
})();
