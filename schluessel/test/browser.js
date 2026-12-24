/* Spielt ganze Partien mit Fingern am simulierten Handy durch. node schluessel/test/browser.js [Bilderordner oder -] [Nummern der Fälle, zum Beispiel 0,3] */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '../..'), BILDER = process.argv[2] === '-' ? '' : process.argv[2], NUR = process.argv[3] && process.argv[3].split(',').map(Number), ART = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', woff2: 'font/woff2' };
const server = http.createServer((q, a) => { let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, d) => { a.writeHead(e ? 404 : 200, { 'content-type': ART[f.split('.').pop()] || 'text/plain' }); a.end(d); }); });
/* Leute, 'wett' oder Auftrag, Breite, Höhe, Computer dazu */
const FAELLE = [[1, 'wett', 360, 640, 3], [2, 'wett', 390, 844, 0], [3, 'wett', 360, 640, 0], [4, 'wett', 360, 640, 1], [5, 'wett', 360, 640, 0], [6, 'wett', 360, 640, 0], [6, 'wett', 640, 360, 0], [1, 0, 360, 640], [1, 4, 390, 844], [2, 8, 360, 640], [6, 22, 360, 640], [1, 13, 640, 360], [3, 20, 360, 640], [1, 'tag', 412, 915]];
async function fall(browser, [n, was, w, h, bots]) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: BILDER ? 2 : 1, hasTouch: true }), fehler = [], wo = `${n} Leute, ${was}, ${w}×${h}`; let zuege = 0;
  const foto = (name) => BILDER && page.screenshot({ path: path.join(BILDER, `${name}-${n}-${was}-${w}.png`) }), klick = (s) => page.click(s);
  page.on('pageerror', (e) => fehler.push(e.message)); page.on('console', (m) => m.type() === 'error' && fehler.push(m.text())); page.setDefaultTimeout(9000);
  await page.addInitScript(() => { window.TEMPO = 0.05; if (!localStorage.getItem('schluesselreiz.buch')) localStorage.setItem('schluesselreiz.buch', JSON.stringify({ gelesen: true, gespielt: true, ton: false, sterne: Object.fromEntries(Array.from({ length: 23 }, (_, i) => [i, 1 + (i % 3)])) })); });
  await page.goto(`http://localhost:${server.address().port}/schluessel/?players=${n}`); await page.waitForSelector('.menue'); await foto('menue');
  if (was === 'wett') { if (await page.$(`[data-t=bots][data-k="${bots}"]`)) await klick(`[data-t=bots][data-k="${bots}"]`); await klick('[data-t=wett]'); } else await klick(`[data-t=auftrag][data-k="${was}"]`);
  const cdp = await page.context().newCDPSession(page), finger = (type, p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [{ x: p[0], y: p[1] }] : [] });
  let runden = 0;
  for (let k = 0; k < 90 && !fehler.length; k++) {
    await page.waitForFunction(() => !document.querySelector('#blatt').hidden || (!Probe.laeuft && !Probe.S.leute[Probe.S.dran].bot && !Probe.S.offen), null, { timeout: 30000 });
    if (await page.evaluate(() => !document.querySelector('#blatt').hidden)) { if (BILDER) await page.waitForTimeout(900); await foto('blatt' + runden++); if (await page.$('[data-t=naechster]')) { await klick('[data-t=naechster]'); continue; } break; }
    if (k === 3) { await page.reload(); await page.waitForSelector('.menue'); await klick('[data-t=weiter]'); await page.waitForFunction(() => !Probe.laeuft); if (await page.evaluate(() => Probe.S.leute[Probe.S.dran].bot || Probe.S.offen)) continue; }
    zuege++;
    const eng = await page.evaluate(() => { const r = (x) => x.getBoundingClientRect(), b = document.querySelector('.blase'), t = document.querySelector('.buehne'); return [...document.querySelectorAll('#app button')].filter((x) => r(x).right > innerWidth + 1 || r(x).bottom > innerHeight + 1 || r(x).height < 43 || r(x).width < 43).map((x) => 'zu klein oder draußen: ' + x.outerHTML.slice(0, 60)).concat([...document.querySelectorAll('.kopf, .leiste, .tag-p, .sage, .knoepfe button, .norm')].filter((x) => x.scrollWidth > x.clientWidth + 1 || x.scrollHeight > x.clientHeight + 2).map((x) => 'zu lang: ' + x.textContent), r(b).bottom > r(t).bottom ? [`Blase ragt ${Math.round(r(b).bottom - r(t).bottom)} hinaus: ${b.textContent}`] : [], r(document.querySelector('.schluessel')).height < 150 ? ['Schlüssel zu klein'] : []); });
    if (eng.length) fehler.push([...new Set(eng)].join(', '));
    let z = await page.evaluate(() => Regeln.botZug(Probe.S, 'geselle')); const nimm = async (q) => { await klick(`[data-t=werk][data-k=${q}]`); if (k < 9) await foto('werk-' + q); await klick('[data-t=nimm]'); };
    if (z.zinn) await nimm('zinn'); const tipp = async (i) => { const p = await page.evaluate((i) => Probe.ort(i), i); await page.touchscreen.tap(...p); const g = await page.evaluate(() => Probe.kerbe); if (g !== i) fehler.push(`Tippen trifft Kerbe ${g} statt ${i}`); return p; };
    let p = await tipp(z.i); if (z.hoer) { await nimm('hoer'); z = await page.evaluate(() => Regeln.botZug(Probe.S, 'geselle')); p = await tipp(z.i); } if (z.gold) await nimm('gold'); if (z.kaffee) await nimm('kaffee');
    if (k % 2) for (let j = 0; j < 9 && (await page.evaluate((i) => Probe.S.feil[i], z.i)) < z.d; j++) await klick('[data-t=feile]');
    else { await finger('touchStart', p); for (let j = 0; j < 400 && (await page.evaluate((i) => Probe.S.feil[i], z.i)) < z.d; j++) { await finger('touchMove', [p[0], p[1] + (j % 2 ? 0 : 26)]); if (j === 2 && k === 6) await foto('reiben'); await page.waitForTimeout(6); } await finger('touchEnd'); }
    const ist = await page.evaluate((i) => [Probe.S.feil[i], Probe.S.rost.includes(i)], z.i); if (ist[0] !== z.d && !(ist[1] && ist[0] === z.d + 1)) fehler.push(`gefeilt bis ${ist[0]} statt ${z.d}`);
    if (k === 7 || k === 12) await foto('zug' + k); await klick('[data-t=probe]'); if (k === 8) { await page.waitForTimeout(40); await foto('probe'); } await page.waitForTimeout(15); if (k === 89) fehler.push('kein Ende');
  }
  if (!fehler.length) {
    const t = await page.evaluate(() => document.querySelector('.ausgang').textContent + (Probe.S.art === 'wett' ? ', Punkte ' + Probe.S.leute.map((l) => l.punkte) : `, Geduld ${Probe.S.versuche} von ${Probe.S.von}`));
    await page.locator('#blatt [data-t=raus]').click(); await page.waitForSelector('.menue'); if (await page.$('[data-t=weiter]')) fehler.push('Alte Partie noch gespeichert'); else console.log('ok    ', wo, '|', t, '|', zuege, 'Züge');
  }
  if (fehler.length) { console.log('FEHLER', wo, [...new Set(fehler)].join(' | ')); await foto('fehler'); process.exitCode = 1; }
  await page.close();
}
server.listen(0, async () => { const b = await chromium.launch(), l = FAELLE.filter((_, i) => !NUR || NUR.includes(i)); await Promise.all([0, 1, 2, 3].map(async () => { while (l.length) { const f = l.shift(); await fall(b, f).catch((e) => { console.log('FEHLER', f.join(), e.message.slice(0, 400)); process.exitCode = 1; }); } })); await b.close(); server.close(); });
