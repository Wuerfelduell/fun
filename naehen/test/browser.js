/* Spielt ganze Partien mit Fingern am simulierten Handy durch. node naehen/test/browser.js [Bilderordner oder -] [Nummern der Fälle, zum Beispiel 0,3] */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '../..'), BILDER = process.argv[2] === '-' ? '' : process.argv[2], NUR = process.argv[3] && process.argv[3].split(',').map(Number), ART = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', woff2: 'font/woff2' };
const server = http.createServer((q, a) => { let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, d) => { a.writeHead(e ? 404 : 200, { 'content-type': ART[f.split('.').pop()] || 'text/plain' }); a.end(d); }); });
/* Leute, Auftrag oder Kunde, Breite, Höhe, Computer dazu, selbst lenken */
const FAELLE = [[1, 'keiler', 360, 640, 2, true], [1, 0, 390, 844], [1, 'tag', 360, 640], [2, 'diva', 360, 640, 0, true], [2, 'hamster', 390, 844, 1], [3, 'admiral', 360, 640, 0], [4, 'foerster', 360, 640, 1], [5, 'krake', 360, 640, 0], [6, 'keiler', 360, 640, 0], [6, 'krake', 640, 360, 0], [6, 'diva', 360, 640, 0], [6, 23, 360, 640], [3, 11, 640, 360]];
async function fall(browser, [n, was, w, h, bots, lenken]) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: BILDER ? 2 : 1, hasTouch: true }), fehler = [], wo = `${n} Leute, ${was}, ${w}×${h}`;
  let zuege = 0, geplatzt = 0; const guete = {};
  const foto = (name) => BILDER && page.screenshot({ path: path.join(BILDER, `${name}-${n}-${was}-${w}.png`) });
  page.on('pageerror', (e) => fehler.push(e.message)); page.on('console', (m) => m.type() === 'error' && fehler.push(m.text())); page.setDefaultTimeout(9000);
  await page.addInitScript((lenken) => { window.TEMPO = 0.03; if (!localStorage.getItem('platzangst.buch')) localStorage.setItem('platzangst.buch', JSON.stringify({ gelesen: true, ton: false, lenken, sterne: Object.fromEntries(Array.from({ length: 23 }, (_, i) => [i, 1])) })); }, !!lenken);
  await page.goto(`http://localhost:${server.address().port}/naehen/?players=${n}`); await page.waitForSelector('.eingang'); await foto('menue');
  const klick = (s) => page.click(s), cdp = await page.context().newCDPSession(page), finger = (type, p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [{ x: p[0], y: p[1] }] : [] });
  if (typeof was === 'number' || was === 'tag') { await klick(`[data-t=auftrag][data-k="${was}"]`); await foto('auftrag'); await klick('[data-t=los]'); }
  else { await klick(`[data-t=kunde][data-k=${was}]`); if (await page.$(`[data-t=bots][data-k="${bots}"]`)) await klick(`[data-t=bots][data-k="${bots}"]`); await klick('[data-t=fest]'); }
  for (let k = 0; k < 80 && !fehler.length; k++) {
    await page.waitForFunction(() => !document.querySelector('#blatt').hidden || (!Probe.laeuft && !Probe.S.leute[Probe.S.dran].bot && !Probe.S.ende), null, { timeout: 40000 });
    if (await page.evaluate(() => !document.querySelector('#blatt').hidden)) break;
    if (k === 4) { await page.reload(); await page.waitForSelector('.eingang'); await klick('[data-t=weiter]'); await page.waitForTimeout(150); }
    zuege++;
    const eng = await page.evaluate(() => [...document.querySelectorAll('#app button')].filter((b) => { const r = b.getBoundingClientRect(); return r.right > innerWidth + 1 || r.bottom > innerHeight + 1 || r.left < -1 || r.height < 43 || r.width < 43; }).map((b) => `zu klein oder draußen: ${b.textContent}`).concat([...document.querySelectorAll('.kopf, .reihe button, .tun button, .titelzeile, .programm, .sage')].filter((x) => x.scrollWidth > x.clientWidth + 1 || x.scrollHeight > x.clientHeight + 2).map((x) => 'zu lang: ' + x.textContent)));
    if (eng.length) fehler.push([...new Set(eng)].join(', '));
    const z = await page.evaluate(() => Regeln.botZug(Probe.S, Math.random, 'geselle'));
    const tippNaht = async (i) => { await page.waitForTimeout(40); await page.touchscreen.tap(...(await page.evaluate((i) => Probe.ort(i), i))); const g = await page.evaluate(() => Probe.wahl.naht); if (g !== i) fehler.push(`Tippen trifft Naht ${g} statt ${i}`); };
    if (z.naht >= 0) {
      await tippNaht(z.naht); await klick(`[data-t=garn][data-k="${z.garn}"]`); if (k === Math.min(9, n + 3)) await foto('wahl'); await klick('[data-t=naehen]');
      if (lenken) {
        await page.waitForSelector('#maschine:not([hidden])'); let x = w / 2; const y = h * 0.8; await finger('touchStart', [x, y]); const faul = k % 3 === 2;
        for (let j = 0; j < 700; j++) { const st = await page.evaluate(() => Maschine.stand && { abw: Maschine.stand.abw, s: Maschine.stand.s }); if (!st) break; if (!faul) x -= st.abw / 1.15; await finger('touchMove', [x, y]); if (j === 25 && k < 3) await foto('maschine' + k); await page.waitForTimeout(8); }
        await finger('touchEnd'); await page.waitForFunction(() => document.querySelector('#maschine').hidden);
        const g = await page.evaluate((i) => Probe.S.naehte[i] && Probe.S.naehte[i].haelt - Regeln.GARNE[Probe.S.naehte[i].garn].haelt, z.naht); guete[(faul ? 'losgelassen ' : 'gelenkt ') + g] = (guete[(faul ? 'losgelassen ' : 'gelenkt ') + g] || 0) + 1;
      }
      await page.waitForFunction(() => !Probe.laeuft); if (!(await page.evaluate((i) => Probe.S.genaeht && !!Probe.S.naehte[i], z.naht))) fehler.push('Naht nicht genäht');
    }
    for (const q of ['nadel', 'trenner']) if (z[q] >= 0) { await klick(`[data-t=werkzeug][data-k=${q}]`); await tippNaht(z[q]); await klick('[data-t=naehen]'); await page.waitForFunction(() => !Probe.laeuft); if (await page.evaluate((q) => Probe.S.leute[Probe.S.dran][q], q)) fehler.push(q + ' ohne Wirkung'); }
    await klick(`[data-t=gericht][data-k="${z.gericht}"]`); if (k === Math.min(11, n * 2 + 2)) { await page.waitForTimeout(200); await foto('speise'); }
    await klick('[data-t=servieren]'); await page.waitForTimeout(20); if (k === 79) fehler.push('kein Ende');
  }
  if (!fehler.length) {
    await page.waitForTimeout(BILDER ? 900 : 50); await foto('ende');
    const t = await page.evaluate(() => { const S = Probe.S; return document.querySelector('.ausgang').textContent + (S.art === 'auftrag' ? `, ${Regeln.haelt(S)} halten, Ziel ${S.ziel}` : ', Punkte ' + S.leute.map((_, i) => Regeln.punkte(S, i))) + `, geplatzt ${S.geplatzt}`; });
    await page.locator('#blatt [data-t=raus]').click(); await page.waitForSelector('.eingang'); if (await page.$('[data-t=weiter]')) fehler.push('Alte Partie noch gespeichert'); else console.log('ok    ', wo, '|', t, '|', zuege, 'Züge', JSON.stringify(guete));
  }
  if (fehler.length) { console.log('FEHLER', wo, [...new Set(fehler)].join(' | ')); await foto('fehler'); process.exitCode = 1; }
  await page.close();
}
server.listen(0, async () => { const b = await chromium.launch(), l = FAELLE.filter((_, i) => !NUR || NUR.includes(i)); await Promise.all([0, 1, 2, 3].map(async () => { while (l.length) { const f = l.shift(); await fall(b, f).catch((e) => { console.log('FEHLER', f.join(), e.message.slice(0, 400)); process.exitCode = 1; }); } })); await b.close(); server.close(); });
