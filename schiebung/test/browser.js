/* node schiebung/test/browser.js <Menschen 1 bis 6> [Bilderordner]: spielt am simulierten Handy einen ganzen Abend mit Fingern.
   BREIT=640 HOCH=360 prüft quer, BOTS=2 setzt Computer dazu, DPR=2 macht scharfe Bilder. */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), R = require('../regeln.js');
const W = path.join(__dirname, '../..'), ART = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', woff2: 'font/woff2' };
const n = +process.argv[2] || 2, ziel = process.argv[3], b0 = +process.env.BREIT || 360, h0 = +process.env.HOCH || 640, bots = process.env.BOTS === undefined ? (n === 1 ? 2 : 0) : +process.env.BOTS;
(async () => {
  const srv = http.createServer((a, b) => { let p = path.join(W, decodeURIComponent(a.url.split('?')[0])); if (p.endsWith('/')) p += 'index.html'; fs.readFile(p, (e, d) => { b.writeHead(e ? 404 : 200, { 'content-type': ART[p.split('.').pop()] || 'text/plain' }); b.end(d); }); }).listen(0);
  const br = await chromium.launch(), cx = await br.newContext({ viewport: { width: b0, height: h0 }, deviceScaleFactor: +process.env.DPR || 1, hasTouch: true, isMobile: true }), pg = await cx.newPage(), fehler = [], eng = new Set();
  pg.setDefaultTimeout(8000); pg.on('pageerror', (e) => fehler.push(e.stack.slice(0, 400))); pg.on('console', (m) => { if (m.type() === 'error') fehler.push(m.text()); });
  let nr = 0; const da = {}; const foto = async (x, max = 2) => { if (ziel && (da[x] = (da[x] || 0) + 1) <= max) await pg.screenshot({ path: `${ziel}/${n}-${b0}-${String(nr++).padStart(2, '0')}-${x}.png` }); };
  const passt = async (wo) => { for (const x of await pg.evaluate(() => [...document.querySelectorAll('button, #unten p, .platz, #tafel, #karte, .rang span')].filter((e) => e.offsetParent && (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 2 || (!e.closest('.seite, #start') && e.getBoundingClientRect().bottom > innerHeight + 1))).map((e) => e.id + e.className + e.textContent.trim().slice(0, 40)))) eng.add(wo + ': ' + x); };
  const cdp = await cx.newCDPSession(pg), finger = (t, p) => cdp.send('Input.dispatchTouchEvent', { type: t, touchPoints: p ? [{ x: p[0], y: p[1] }] : [] });
  const lage = () => pg.evaluate(() => { const r = document.getElementById('bild').getBoundingClientRect(), { G } = Schiebung, l = Schiebung.lage(); return { ph: G.phase, bot: G.bot, karte: !document.getElementById('karte').hidden, blatt: !document.getElementById('blatt').hidden, P: G.P, x: r.left + l.ox, y: r.top + l.oy, m: l.m, probe: G.probe }; });
  await pg.goto(`http://localhost:${srv.address().port}/schiebung/?players=${n}`); await pg.waitForTimeout(400);
  await pg.evaluate((b) => { Schiebung.S.bots = b; }, bots); await pg.tap('[data-l="0"]'); await foto('start'); await passt('start');
  await pg.tap('#sN'); await foto('regeln'); await passt('regeln'); await pg.tap('#b1'); await pg.evaluate(() => { Schiebung.mal = 4; });
  let ende = '', zuege = 0, neuGeladen = false; const t0 = Date.now();
  while (Date.now() - t0 < (+process.env.ZEIT || 55) * 1000 && !ende) {
    const s = await lage();
    if (s.ph === 'ende') { await foto('ende'); await passt('ende'); ende = R.rangliste(s.P).map((x) => `${x.l.name} ${x.wert}`).join(', '); break; }
    if (s.karte) { await foto('karte', 3); await passt('karte'); await pg.tap('#cL'); continue; }
    if (s.ph === 'ergebnis') { await pg.waitForTimeout(150); await foto('ergebnis', 3); await passt('ergebnis'); await pg.tap('#kN'); continue; }
    if (s.ph === 'bereit') { await foto('bereit', 1); await pg.evaluate(() => { Schiebung.mal = 1; }); await pg.tap('#kL'); if ((da.fall || 0) < 3) { await pg.waitForTimeout(1300); await foto('fall', 3); } await pg.evaluate(() => { Schiebung.mal = 4; }); continue; }
    if (s.ph === 'fall') { await pg.waitForTimeout(30); continue; }
    if (s.bot) { if (s.probe) await foto('computer', 1); await pg.waitForTimeout(30); continue; }
    if (s.ph === 'setzen') {
      zuege++; const z = R.sofort(s.P); await passt('setzen'); await foto('setzen', 1); const vor = s.P.leute[s.P.dran].nuesse;
      for (let i = 0; i < z.n; i++) await pg.touchscreen.tap(s.x + s.m * (8 + (z.f + 0.5) * 49.14), s.y + s.m * 390);
      const t = await lage(); if (t.P.jetzt[z.f] !== Math.min(z.n, vor)) fehler.push(`gesetzt ${t.P.jetzt[z.f]} statt ${z.n}`); await foto('gesetzt'); await passt('gesetzt');
      if (zuege === 3 && !neuGeladen) { neuGeladen = true; await pg.reload(); await pg.waitForTimeout(300); await foto('fortsetzen'); await pg.tap('#sW'); await pg.evaluate(() => { Schiebung.mal = 4; }); continue; }
      await pg.tap('#kS'); continue;
    }
    if (s.ph === 'schrauben') {
      const z = R.sofort(s.P, true).teil; await foto('schrauben', 1); await passt('schrauben'); if (!z) { await pg.tap('#kA'); continue; }
      const k = await pg.locator(`.werk[data-i="${s.P.leute[s.P.dran].hand.indexOf(z.t)}"]`).boundingBox(), a = [k.x + k.width / 2, k.y + 30], e = [s.x + s.m * z.x, s.y + s.m * (z.y + 46)];
      await finger('touchStart', a); for (let i = 1; i <= 5; i++) await finger('touchMove', [a[0] + (e[0] - a[0]) * i / 5, a[1] + (e[1] - a[1]) * i / 5]); await foto('ziehen', 2); await finger('touchEnd');
      let t = await lage(); if (!t.probe || Math.hypot(t.probe.x - z.x, t.probe.y - z.y) > 3) fehler.push('Teil liegt falsch ' + JSON.stringify([z, t.probe]));
      if (t.probe && z.t !== 'foehn' && z.w && Math.sign(t.probe.w) !== Math.sign(z.w)) await pg.tap('#kD');
      await passt('teil'); await foto('teil', 4); await pg.tap('#kF'); await pg.waitForTimeout(170); await foto('quoten', 2); continue;
    }
    await pg.waitForTimeout(25);
  }
  console.log(`${n} Leute, ${b0}×${h0}:`, ende || 'NICHT FERTIG ' + JSON.stringify({ ...(await lage()), P: 0 }) + ' Kugel ' + ((await lage()).P || {}).nr, '| Züge', zuege, '| Fehler', fehler.length, fehler.slice(0, 3).join('\n'), eng.size ? '| ZU ENG ' + [...eng].join(' ; ') : '');
  await br.close(); srv.close();
})().catch((e) => { console.log(n, 'ABBRUCH', e.message); process.exit(1); });
