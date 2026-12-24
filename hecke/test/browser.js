/* Spielt ganze Partien mit Fingern am simulierten Handy durch. Die Züge denkt sich der Computer aus, ausgeführt werden sie mit Tippen und Ziehen.
   node hecke/test/browser.js [Bilderordner oder -] [Nummern der Fälle, zum Beispiel 0,3] */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '../..'), BILDER = process.argv[2] === '-' ? '' : process.argv[2], NUR = process.argv[3] && process.argv[3].split(',').map(Number), ART = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', woff2: 'font/woff2' };
const server = http.createServer((q, a) => { let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, d) => { a.writeHead(e ? 404 : 200, { 'content-type': ART[f.split('.').pop()] || 'text/plain' }); a.end(d); }); });
/* Leute, 'streit' oder Nummer des Auftrags, Breite, Höhe, Computer dazu */
const FAELLE = [[1, 'streit', 360, 640, 2], [2, 'streit', 390, 844, 0], [3, 'streit', 360, 640, 1], [4, 'streit', 360, 640], [5, 'streit', 360, 640], [6, 'streit', 360, 640], [6, 'streit', 640, 360], [1, 0, 360, 640], [1, 'tag', 390, 844], [2, 10, 360, 640], [6, 15, 360, 640], [1, 20, 640, 360], [3, 23, 360, 640]];
async function fall(browser, [n, was, w, h, bots], nr) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: BILDER ? 2 : 1, hasTouch: true }), fehler = [], wo = `${nr}: ${n} Leute, ${was}, ${w}×${h}`, art = {}; let zuege = 0, geladen = false, bild = 0;
  page.on('pageerror', (e) => fehler.push(e.message)); page.on('console', (m) => m.type() === 'error' && fehler.push(m.text())); page.setDefaultTimeout(8000);
  await page.addInitScript(() => { window.TEMPO = 0.02; if (!localStorage.getItem('stutzig.buch')) localStorage.setItem('stutzig.buch', JSON.stringify({ gelesen: true, ton: false, sterne: Object.fromEntries(Array.from({ length: 24 }, (_, i) => [i, 1])) })); });
  await page.goto(`http://localhost:${server.address().port}/hecke/?players=${n}`); await page.waitForSelector('.eingang');
  const klick = (s) => page.click(s), cdp = await page.context().newCDPSession(page), t = (type, q) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: q ? [{ x: q[0], y: q[1] }] : [] });
  const ziehe = async (l) => { const o = await page.evaluate((l) => l.map(([x, y]) => Probe.finger(x, y)), l); await t('touchStart', o[0]); for (const p of o.slice(1)) await t('touchMove', p); await t('touchEnd'); };
  const foto = async (name) => { if (BILDER) await page.screenshot({ path: path.join(BILDER, `${nr}-${name}.png`) }); };
  /* Knöpfe groß genug, nichts abgeschnitten, nichts aus dem Bild */
  const passt = async (wann) => { const l = await page.evaluate(() => [...document.querySelectorAll('.spiel button')].filter((b) => { const r = b.getBoundingClientRect(); return r.right > innerWidth + 1 || r.bottom > innerHeight + 1 || r.left < -1 || r.top < -1 || r.height < 43 || r.width < 43; }).map((b) => `${b.textContent.slice(0, 20)} ${Math.round(b.offsetWidth)}×${Math.round(b.offsetHeight)}`).concat([...document.querySelectorAll('.kopf i, .zeug button, .tun button, .karte, .karte i, .titelzeile, .zahlt p')].filter((x) => x.scrollWidth > x.clientWidth + 1).map((x) => 'zu lang: ' + x.textContent))); if (l.length) fehler.push(wann + ': ' + [...new Set(l)].join(', ')); };
  if (was === 'streit') { if (bots != null && (await page.$(`[data-t=bots][data-k="${bots}"]`))) await klick(`[data-t=bots][data-k="${bots}"]`); await foto('eingang'); await klick('[data-t=streit]'); }
  else { await klick(was === 'tag' ? '[data-t=tag]' : `[data-t=auftrag][data-k="${was}"]`); await foto('auftrag'); await klick('[data-t=los]'); }
  for (let k = 0; k < 200 && !fehler.length; k++) {
    await page.waitForFunction(() => !document.querySelector('#blatt').hidden || (!Probe.laeuft && (Probe.S.fertig || !Probe.S.leute[Probe.S.dran].bot)), null, { timeout: 30000 });
    const lage = await page.evaluate(() => ({ blatt: !document.querySelector('#blatt').hidden, fertig: Probe.S.fertig, phase: Probe.S.phase, zug: Probe.S.zug, garten: Probe.S.garten }));
    if (lage.blatt) break;
    if (lage.fertig) { await passt('Abrechnung'); await foto(`urteil${lage.garten}`); const weiter = await page.$('.tisch [data-t=garten], .tisch [data-t=schluss]'); if (!weiter) break; await weiter.click(); continue; }
    if (lage.phase === 'fahne') { await passt('Fähnchen'); if (bild < 2) await foto('fahne' + bild++); const g = await page.evaluate(() => Regeln.botFahne(Probe.S)); if (g < 0) await klick('[data-t=spaeter]'); else { await klick(`[data-t=kunde][data-k="${g}"]`); await klick('[data-t=stecken]'); if (await page.evaluate((z) => Probe.S.zug === z.zug && Probe.S.garten === z.garten && Probe.S.gesteckt !== Probe.S.zug, lage)) fehler.push('Fähnchen steckt nicht'); } await page.waitForFunction((z) => Probe.S.zug !== z.zug, lage).catch(async () => fehler.push('hängt nach Fähnchen: ' + (await page.evaluate(() => JSON.stringify([Probe.S.zug, Probe.S.phase, Probe.laeuft, document.querySelector('.tisch').textContent]))))); continue; }
    if (k > 8 && !geladen) { geladen = true; await page.reload(); await page.waitForSelector('.eingang'); await klick('[data-t=weiter]'); continue; }
    zuege++; await passt('Zug');
    const tut = async (z) => {
      art[z.k] = (art[z.k] || 0) + 1; await klick(`[data-t=zeug][data-k=${z.k}]`); if (z.k === 'schablone' && was === 'streit') await klick(`[data-t=kunde][data-k="${z.fig}"]`);
      if (z.k === 'schere') await ziehe(z.weg); else if (z.k === 'saege') await ziehe([z.weg[Math.floor(z.weg.length * 0.3)], z.weg[Math.floor(z.weg.length * 0.7)]]); else await ziehe([[z.x, z.y]]);
      const p = await page.evaluate(() => Probe.plan && !!Probe.plan.w); if (!p) { if (z.k === 'schere') fehler.push('Schnitt ohne Wirkung ' + z.weg[0] + ' bis ' + z.weg[z.weg.length - 1]); return false; }
      if (z.k === 'schere' && art.schere === 2) await foto('schnitt'); if (z.k !== 'schere' && art[z.k] === 1) await foto(z.k);
      await klick('[data-t=ja]'); return true;
    };
    const z = await page.evaluate(() => { const z = Regeln.botZug(Probe.S, Math.random, 'geselle'); if (Probe.S.art === 'streit' && Regeln.kiste(Probe.S).nest && Math.random() < 0.3) z.nest = { k: 'nest', x: 50, y: 60 }; return z; });
    if (z.nest && (await tut(z.nest))) { await page.waitForFunction(() => !Probe.laeuft); if (await page.evaluate(() => Probe.S.phase !== 'schnitt')) fehler.push('Nach dem Nest nicht mehr dran'); z.t = await page.evaluate(() => Regeln.botZug(Probe.S, Math.random, 'geselle').t); }
    if (!z.t || !(await tut(z.t))) await klick('[data-t=aussetzen], [data-t=nochmal]').then(async () => { const a = await page.$('[data-t=aussetzen]:not(:disabled)'); if (a && z.t) await a.click(); });
    await page.waitForFunction((z) => Probe.S.zug !== z.zug || Probe.S.phase === 'fahne' || Probe.S.fertig, lage).catch(async () => fehler.push('hängt: ' + JSON.stringify(z.t && { ...z.t, weg: 0 }) + (await page.evaluate(() => JSON.stringify([Probe.S.zug, Probe.S.phase, Probe.laeuft, Probe.werkzeug, !!Probe.plan, document.querySelector('.tisch').textContent]))))); if (k === 199) fehler.push('kein Ende');
  }
  if (!fehler.length) {
    if (!geladen && zuege > 9) fehler.push('nie geladen'); if (was === 'streit') { await page.waitForSelector('.ausgang'); await page.waitForTimeout(300); await foto('ende'); }
    const aus = await page.evaluate(() => { const S = Probe.S, B = document.querySelector('#blatt'); return (S.art === 'streit' ? document.querySelector('.ausgang').textContent + ', ' + S.leute.map((l) => l.punkte) + ' | ' + S.album.map((a) => a.id + ' ' + a.p).join(', ') : Regeln.mittel(S) + ' %') + (B.scrollWidth > innerWidth + 1 ? ' ZU BREIT' : ''); }); if (/BREIT|NaN|undefined/.test(aus)) fehler.push(aus);
    await page.locator('[data-t=raus]').last().click().catch(async () => { await klick('[data-t=pause]'); await klick('#blatt [data-t=raus]'); }); await page.waitForSelector('.eingang'); if (await page.$('[data-t=weiter]')) fehler.push('Alte Partie noch gespeichert');
    if (!fehler.length) console.log('ok    ', wo, '|', aus, '|', zuege, 'Züge', JSON.stringify(art));
  }
  if (fehler.length) { console.log('FEHLER', wo, [...new Set(fehler)].join(' | ')); await foto('fehler'); process.exitCode = 1; } await page.close();
}
server.listen(0, async () => { const b = await chromium.launch(), l = FAELLE.map((f, i) => [f, i]).filter(([, i]) => !NUR || NUR.includes(i)); await Promise.all([0, 1, 2, 3].map(async () => { while (l.length) { const [f, i] = l.shift(); await fall(b, f, i).catch((e) => { console.log('FEHLER', i, f.join(), e.message.slice(0, 500)); process.exitCode = 1; }); } })); await b.close(); server.close(); });
