/* Spielt ganze Jagden über die Oberfläche am simulierten Handy durch und achtet auf Fehler. Der Spieler schummelt manchmal, damit es Siege und Niederlagen gibt.
   node polterabend/test/browser.js [Bilderordner] */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '../..'), BILDER = process.argv[2], ART = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', woff2: 'font/woff2' };
const server = http.createServer((q, a) => { let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, d) => { a.writeHead(e ? 404 : 200, { 'content-type': ART[f.split('.').pop()] || 'text/plain' }); a.end(d); }); });
/* Leute, Haus, Breite, Höhe, wie oft geschummelt wird */
const FAELLE = [[6, 9, 360, 640, 0.6], [5, 8, 360, 640, 0.6], [4, 7, 390, 844, 0.5], [3, 6, 640, 360, 0.6], [6, 5, 640, 360, 0.5], [2, 4, 360, 640, 0.5], [1, 3, 360, 640, 0.6], [1, 9, 390, 844, 0.7], [2, 2, 360, 640, 0], [3, 1, 360, 640, 0.5], [1, 0, 360, 640, 0.5], [4, 'nacht', 360, 640, 0.7]];
const IDS = 'schuppen reihenhaus hallenbad bibliothek pension gasthof oper turnsaal therme schloss'.split(' ');

async function fall(browser, [n, h, w, hh, schummel]) {
  const page = await browser.newPage({ viewport: { width: w, height: hh }, hasTouch: true }), fehler = [], wo = `${n} Leute, Haus ${h}, ${w}×${hh}`, bild = (k) => BILDER && page.screenshot({ path: path.join(BILDER, `${h}-${n}-${k}.png`) });
  page.on('pageerror', (e) => fehler.push(e.message)); page.on('console', (m) => m.type() === 'error' && fehler.push(m.text()));
  await page.addInitScript((ids) => { window.TEMPO = 0.03; if (!localStorage.getItem('polterabend.buch')) localStorage.setItem('polterabend.buch', JSON.stringify({ sterne: Object.fromEntries(ids.map((k) => [k, 2])), ton: false, crew: ids.slice(0, 6).map((_, i) => i).sort(() => Math.random() - 0.5) })); }, IDS);
  await page.goto(`http://localhost:${server.address().port}/polterabend/?players=${n}`); await bild('start');
  await page.tap(h === 'nacht' ? '[data-t=nacht]' : `[data-t=haus][data-k="${h}"]`); await bild('vorher'); await page.tap('[data-t=los]');
  let ende = null, zuege = 0;
  for (let k = 0; k < 400 && !fehler.length; k++) {
    await page.waitForFunction(() => !document.querySelector('#blatt').hidden || (!Probe.laeuft && !Probe.S.ende), null, { timeout: 9000 });
    const z = await page.evaluate((schummel) => {
      const S = Probe.S, R = Regeln, blatt = document.querySelector('#blatt'), eins = (a) => a[Math.floor(Math.random() * a.length)];
      const schlecht = [...document.querySelectorAll(blatt.hidden ? 'button' : '#blatt button')].filter((b) => { const r = b.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1 || (blatt.hidden && r.bottom > innerHeight + 1) || r.height < 43.5 || r.width < 43.5); }).map((b) => 'Knopf ' + b.dataset.t + b.dataset.k);
      if (blatt.hidden) { const s = document.querySelector('.stand').getBoundingClientRect(), q = document.querySelector('.schlange').lastElementChild.getBoundingClientRect(); if (q.right > s.left + 8 || s.right > innerWidth) schlecht.push('Reihe zu breit'); const f = document.querySelector('.feld').getBoundingClientRect(); if (f.width < 40) schlecht.push('Feld nur ' + f.width); if (document.querySelector('#pult').scrollWidth > document.querySelector('#pult').clientWidth + 1) schlecht.push('Pult zu breit'); }
      if (!blatt.hidden) { if (S.ende) return { ende: S.ende, schlecht }; return { sel: blatt.querySelector('[data-t=urteil]') ? `[data-t=urteil][data-k="${+(Math.random() < 0.7)}"]` : '#blatt .gross', schlecht, blatt: 1 }; }
      const l = S.leute[S.dran], leb = S.geister.map((g, i) => i).filter((i) => S.geister[i].p >= 0), ziel = S.geister[eins(leb)].p, irgend = eins(S.raum.map((_, c) => c).filter((c) => !S.geraete.some((g) => g.c === c)));
      if (l.tat && Math.random() < 0.3 && (R.LEUTE[l.id].id !== 'putz' || S.geraete.length)) return { nimm: 'tat', art: R.LEUTE[l.id].id, c: R.LEUTE[l.id].id === 'putz' ? S.geraete[0].c : ziel, g: eins(leb), schlecht };
      if (Math.random() < 0.1) return { nimm: 'zettel', c: irgend, schlecht };
      if (Math.random() < schummel) return { nimm: 'sauger', c: ziel, schlecht };
      const i = Math.floor(Math.random() * (l.hand.length + 1)); return i === l.hand.length ? { nimm: 'sauger', c: irgend, schlecht } : { nimm: i, art: l.hand[i], c: irgend, schlecht };
    }, schummel);
    if (z.schlecht.length) fehler.push([...new Set(z.schlecht)].join(', ')); if (z.ende) { ende = z.ende; break; }
    if (z.sel) { await page.waitForTimeout(30); if (!zuege % 5) await bild('blatt'); await page.locator(z.sel).first().tap(); await page.waitForTimeout(60); continue; }
    await page.tap(`[data-t=nimm][data-k="${z.nimm}"]`); zuege++;
    if (z.nimm !== 'zettel' && z.art === 'seher') { await page.tap(`[data-t=sehen][data-k="${z.g}"]`); continue; }
    if (z.nimm === 'zettel' || !['tee', 'bastler', 'pfeife', 'oma'].includes(z.art)) await page.locator(`[data-t=feld][data-k="${z.c}"]`).tap();
    if (zuege % 6 === 0) await bild('zug' + zuege);
    if (z.nimm !== 'zettel') await page.tap('[data-t=tu]');
    if (zuege === 5) { /* Neuladen mitten im Haus muss weitergehen */ await page.waitForFunction(() => !document.querySelector('#blatt').hidden || !Probe.laeuft); if (await page.evaluate(() => !Probe.S.ende)) { await page.reload(); await page.tap('[data-t=weiter]'); } }
  }
  await page.waitForTimeout(200); await bild('ende'); if (!ende && !fehler.length) fehler.push('kein Ende');
  if (!fehler.length) { await page.tap('#blatt [data-t=haupt]'); await page.tap('[data-t=regeln]'); await bild('regeln'); await page.tap('#blatt [data-t=zu]'); }
  console.log(`${fehler.length ? 'FEHLER' : 'ok    '} ${wo}: ${zuege} Aktionen, ${ende || '-'} ${fehler.slice(0, 3).join(' | ')}`); await page.close(); return fehler.length;
}
server.listen(0, async () => {
  if (BILDER) fs.mkdirSync(BILDER, { recursive: true }); const browser = await chromium.launch(); let n = 0; const rest = FAELLE.slice();
  await Promise.all([1, 2, 3, 4].map(async () => { while (rest.length) { const f = rest.shift(); try { n += await fall(browser, f); } catch (e) { n++; console.log('FEHLER', f.join(' '), e.message.split('\n').slice(0, 4).join(' ')); } } }));
  await browser.close(); server.close(); process.exit(n ? 1 : 0);
});
