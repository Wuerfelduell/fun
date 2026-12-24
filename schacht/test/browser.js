/* Spielt ganze Schichten über die Oberfläche am simulierten Handy. Die Züge denkt sich das Computerteam aus simulate.js aus.
   node schacht/test/browser.js [Bilderordner]   FALL='[1,412,915,"letzte"]' spielt nur diesen Fall, zwölfmal */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), { runde } = require('./simulate.js'), R = require('../regeln.js');
const ROOT = path.join(__dirname, '../..'), BILDER = process.argv[2], ART = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', woff2: 'font/woff2' };
const server = http.createServer((q, a) => { let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, d) => { a.writeHead(e ? 404 : 200, { 'content-type': ART[f.split('.').pop()] || 'text/plain' }); a.end(d); }); });
const FAELLE = process.env.FALL ? Array(12).fill(JSON.parse(process.env.FALL)) : [[6, 360, 640, 'frueh'], [5, 360, 640, 'letzte'], [4, 390, 844, 'nacht'], [3, 360, 640, 'frueh'], [2, 640, 360, 'frueh'], [1, 360, 640, 'frueh'], [6, 640, 360, 'nacht'], [1, 412, 915, 'letzte']];

async function fall(browser, [n, w, h, stufe]) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, hasTouch: true }), fehler = [], wo = `${n} Leute, ${stufe}, ${w}×${h}`; let nr = 0, zuege = 0, ende = null, tote = 0, plan = null;
  const bild = (k) => BILDER && page.screenshot({ path: path.join(BILDER, `${n}-${w}-${k}.png`) });
  page.on('pageerror', (e) => fehler.push(e.stack.split('\n').slice(0, 2).join(' '))); page.on('console', (m) => m.type() === 'error' && fehler.push(m.text()));
  await page.addInitScript((stufe) => { window.TEMPO = 0.02; if (!localStorage.getItem('schacht.buch')) localStorage.setItem('schacht.buch', JSON.stringify({ stufe, ton: false })); }, stufe);
  await page.goto(`http://localhost:${server.address().port}/schacht/?players=${n}`); await bild('titel'); await page.tap('[data-t=figur]'); await page.fill('input', 'Ö<b>&"x'); await page.tap('[data-t=tausch]'); await bild('figur'); await page.tap('#blatt .gross'); await page.tap('[data-t=los]');
  const tippe = async (p) => { const b = await page.locator('canvas').boundingBox(), c = b.width / R.B; await page.touchscreen.tap(b.x + (p % R.B + 0.5) * c, b.y + (Math.floor(p / R.B) + 0.5) * c); };
  const griff = async (g, z) => { await page.tap(`[data-t=griff][data-k=${g}]`); if (z !== undefined && await page.locator('[data-t=griff][aria-pressed=true]').count()) { await tippe(z); await page.waitForFunction(() => !document.querySelector('[data-t=griff][aria-pressed=true]'), null, { timeout: 1500 }); } };
  for (let k = 0; k < 700 && !fehler.length; k++) {
    await page.waitForFunction(() => !document.querySelector('#blatt').hidden || (!Probe.laeuft && !Probe.S.ende), null, { timeout: 9000 });
    const z = await page.evaluate(() => { const blatt = document.querySelector('#blatt'), auf = !blatt.hidden, s = [];
      for (const b of document.querySelectorAll(auf ? '#blatt button' : 'button')) { const r = b.getBoundingClientRect(); if (r.width && (r.right > innerWidth + 1 || r.left < -1 || (!auf && r.bottom > innerHeight + 1) || r.height < 43.5 || r.width < 43.5)) s.push(`Knopf ${b.dataset.t}${b.dataset.k} ${r.width}×${r.height}`); if (b.scrollWidth > b.clientWidth + 1) s.push('Text zu breit: ' + b.textContent); }
      if (!auf) { const r = document.querySelector('canvas').getBoundingClientRect(), f = document.querySelector('.feld').getBoundingClientRect(); if (r.width / 7 < 40) s.push('Feld nur ' + r.width / 7); if (r.bottom > f.bottom + 1 || r.right > innerWidth + 8) s.push('Feld ragt hinaus'); }
      return { auf, s, S: JSON.parse(JSON.stringify(Probe.S)), knopf: auf ? [...blatt.querySelectorAll('[data-t]')].map((b) => b.dataset.t) : [] }; });
    if (z.s.length) { fehler.push([...new Set(z.s)].join(', ')); await bild('fehler'); break; }
    if (z.auf) { await bild(`blatt${nr++}`); plan = null; if (z.knopf.includes('nochmal')) { ende = z.S.ende; tote = z.S.tote.length; break; } const t = z.knopf.filter((x) => ['zu', 'weg', 'opfer', 'hinauf'].includes(x)); await page.locator(`#blatt [data-t=${t[0]}]`).nth(Math.floor(Math.random() * t.length)).tap(); continue; }
    const S = z.S, i = S.dran, l = S.leute[i]; if (!plan || i <= plan.bei) { plan = runde(S, false, R.weit(S.fels, S.ziel.p), i); } plan.bei = i; const a = plan[i];
    if (a && a.nr !== undefined) { await tippe(S.dinger.find((d) => d.nr === a.nr).p); await page.waitForFunction((nr) => Probe.S.dinger.some((d) => d.nr === nr && d.brems), a.nr, { timeout: 1500 }); }
    else if (a) { if (a.g && a.vor) await griff(a.g, a.z); if (a.p !== l.p) { await tippe(a.p); await page.waitForFunction(([i, p]) => Probe.S.leute[i].p === p, [i, a.p], { timeout: 1500 }).catch(() => {}); } if (a.p !== S.ziel.p) { if (a.g && !a.vor) await griff(a.g, a.z); const an = page.locator(`[data-t=licht][data-k="${a.r}"]:not([disabled])`); if (await an.count()) await an.tap(); }
      const p = await page.evaluate((i) => Probe.S.leute[i].p, i); if (p !== a.p) fehler.push(`Feld ${a.p} angetippt, steht auf ${p}, ${JSON.stringify(a)} ${JSON.stringify(l)} ${await page.textContent('.sagt')}`); }
    if (zuege % 5 === 0) await bild('zug' + String(zuege).padStart(3, '0')); if (zuege === 4) { await page.tap('[data-t=zurueck]:not([disabled])', { timeout: 500 }).catch(() => {}); }
    await page.tap('[data-t=fertig]'); zuege++; if (zuege === 5) plan = null;
    if (zuege === 7) { await page.waitForFunction(() => !Probe.laeuft); await page.reload(); await page.tap('[data-t=weiter]'); plan = null; }
  }
  if (!ende && !fehler.length) fehler.push('kein Ende'); if (!fehler.length) { await page.tap('[data-t=titel]'); await page.tap('[data-t=tote]'); await bild('totenbuch'); await page.tap('#blatt [data-t=zu]'); await page.tap('[data-t=regeln]'); await bild('regeln'); }
  console.log(`${fehler.length ? 'FEHLER' : 'ok    '} ${wo}: ${zuege} Züge, ${ende}, ${tote} Tote ${fehler.slice(0, 3).join(' | ')}`); await page.close(); return fehler.length;
}
server.listen(0, async () => {
  if (BILDER) fs.mkdirSync(BILDER, { recursive: true }); const browser = await chromium.launch(); let n = 0; const rest = FAELLE.slice();
  await Promise.all([1, 2, 3, 4].map(async () => { while (rest.length) { const f = rest.shift(); try { n += await fall(browser, f); } catch (e) { n++; console.log('FEHLER', f.join(' '), e.message.split('\n').slice(0, 5).join(' ')); } } }));
  await browser.close(); server.close(); process.exit(n ? 1 : 0);
});
