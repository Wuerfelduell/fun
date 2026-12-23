// Spielt Schichten im simulierten Handy, nur durch Antippen; der Rechner sagt, was zu tun ist. Die Uhr wird von Hand gestellt.
// Aufruf: node eselsruecken/test/browser.js [Bilderordner]   (braucht Playwright)
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..'), OUT = process.argv[2], TYP = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', woff2: 'font/woff2' };
const srv = http.createServer((q, a) => { let p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (p.endsWith(path.sep)) p += 'index.html'; fs.readFile(p, (e, d) => { a.writeHead(e ? 404 : 200, { 'content-type': TYP[p.split('.').pop()] || 'text/plain' }); a.end(e ? '' : d); }); });

async function lauf(b, port, name, w, h, schichten) {
  const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }), p = await c.newPage(), bad = [];
  p.on('pageerror', (e) => bad.push(e.stack)); p.on('console', (m) => { if (m.type() === 'error') bad.push(m.text()); });
  await p.addInitScript(() => { window.requestAnimationFrame = () => 0; if (!localStorage.getItem('eselsruecken.v1')) localStorage.setItem('eselsruecken.v1', JSON.stringify({ sterne: Array(14).fill(1), rekord: 0 })); });
  await p.goto(`http://localhost:${port}/eselsruecken/?players=1`); await p.waitForTimeout(400); p.setDefaultTimeout(5000);
  const shot = async (k) => { if (OUT) await p.screenshot({ path: path.join(OUT, `${name}-${k}.jpg`), type: 'jpeg', quality: 88 }); };
  await shot('menue');
  for (const nr of schichten) {
    await p.click(`.liste:last-of-type .schicht:nth-child(${nr})`); await shot(nr + '-anfang'); await p.click('#blatt .knopf');
    // Der Rechner ruft statt der Spielfunktionen Fingertipper auf
    const r = await p.evaluate(async () => {
      const T = EselTest, g = T.g, cv = document.querySelector('#bild'), alle = { ...g }, k = Math.min(cv.clientWidth / 360, cv.clientHeight / 584), ox = (cv.clientWidth - 360 * k) / 2, R = cv.getBoundingClientRect();
      const tipp = (x, y) => cv.dispatchEvent(new PointerEvent('pointerdown', { clientX: R.left + ox + x * k, clientY: R.top + y * k, bubbles: true })), klick = (s) => { const e = document.querySelector(s); if (!e || e.disabled) throw Error('Knopf fehlt: ' + s); e.click(); };
      const fremd = Object.create(g, {
        stelle: { value: (w) => { const s = w.stell; tipp(w.x, w.y); return w.stell !== s; } },
        druecke: { value: (an) => { if (g.berg.druck !== an && document.querySelector('#haupt') && !document.querySelector('#haupt').disabled) klick('#haupt'); } }, hole: { value: () => klick('#haupt') },
        setze: { value: (n) => { const o = Bild.lage(g, g.berg.weg, g.berg.f - (n - 1) * 32)[0]; tipp(o[0], o[1]); if (!T.ui.wahl || !T.ui.wahl.berg) throw Error('Bergwahl geht nicht'); klick('#haupt'); } },
        ziehe: { value: (i, c) => { if (T.ui.vor || !['bereit', 'leer'].includes(g.berg.zustand)) return; const q = c || g.gleis[i][0], o = Bild.lage(g, q.weg, q.s)[0]; tipp(o[0], o[1]); if (!T.ui.wahl || T.ui.wahl.c !== q) throw Error('Auswahl geht nicht: ' + [o, q.s, q.v, i, g.gleis[i].map((e) => e.s | 0), g.berg.zustand, T.pause, !!T.ui.wahl].join(' ')); klick(c ? '#haupt' : '#neben'); } },
        fahre: { value: (i, z) => { klick(`[data-zug="${z.id}"]`); tipp(g.yard.xs[i], 566); if (T.ui.zug) klick(`[data-zug="${z.id}"]`); return z.weg ? { ok: true } : { grund: 'Luft' }; } },
      });
      const tu = Plan.rechner(fremd); window.weiter = (bis) => {
        const ende = g.t + bis; while (g.t < ende && !g.aus && !T.pause) {
          if (!g.auto) { const c = g.inBremse() || g.berg.cars[0]; if (c) { const b = g.fuehrt().at(-1).blatt, n = g.gleis[b].filter((o) => o !== c).length, d = g.yard.wege[b].ende - 76 - 32 * n, soll = ((c.leer ? 0.28 : 0.14) * d + 8 + (c.sacht ? 8 : 22)) / 11.2; let i = [5, 8, 10, 13].findIndex((q) => q >= soll - 0.4); if (i < 0) i = 3; if (i !== g.stufe) document.querySelectorAll('.stufe')[i]?.dispatchEvent(new PointerEvent('pointerdown', { cancelable: true })); } }
          tu(); T.takt(1 / 30);
        }
        return [g.aus, T.pause, Math.round(g.t), g.verspaetung(), g.schaden, g.zuege.filter((z) => z.weg).length];
      }; return weiter(7);
    });
    await shot(nr + '-a'); let s = r, i = 0; while (!s[0] && !s[1] && i++ < 60) { s = await p.evaluate(() => weiter(15)); if (i === 2 || i === 5) await shot(`${nr}-${i}`); }
    if (s[0] !== 'geschafft') bad.push(`Schicht ${nr}: ${s}  ${await p.innerText('#blatt')}`); await shot(nr + '-ende'); console.log(name, 'Schicht', nr, 'Zeit', s[2], 'Verspätung', s[3], 'Bruch', s[4]);
    await p.click('#blatt .knopf:last-child');
  }
  // Mitten in der Schicht neu laden: Es muss alles noch so dastehen
  await p.click('.liste:last-of-type .schicht:nth-child(3)'); await p.click('#blatt .knopf'); await p.evaluate(() => { const T = EselTest; for (let i = 0; i < 150; i++) T.takt(1 / 30); document.querySelector('#haupt').click(); for (let i = 0; i < 400; i++) T.takt(1 / 30); document.querySelector('#btnPause').click(); });
  const bild = () => p.evaluate(() => JSON.stringify([EselTest.g.n, EselTest.g.frei.map((c) => [c.id, c.s, c.v]), EselTest.g.berg.f])), vorher = await bild(); await p.reload(); await p.waitForTimeout(300); await shot('weiter'); await p.click('.schicht.dran'); if (await bild() !== vorher) bad.push('Fortsetzen stimmt nicht'); await p.click('#blatt .knopf'); await p.click('#btnPause'); await p.click('button:text-is("Andere Schicht")');
  // Pause, Vorschriften und ein falscher Zug
  await p.click('.liste:last-of-type .schicht:nth-child(1)'); await p.click('#blatt .knopf');
  await p.evaluate(() => { for (let i = 0; i < 200; i++) EselTest.takt(1 / 30); document.querySelector('#haupt').click(); for (let i = 0; i < 700; i++) EselTest.takt(1 / 30); const g = EselTest.g, i = g.gleis.findIndex((r) => r.length), cv = document.querySelector('#bild'), R = cv.getBoundingClientRect(), k = Math.min(cv.clientWidth / 360, cv.clientHeight / 584); cv.dispatchEvent(new PointerEvent('pointerdown', { clientX: R.left + (cv.clientWidth - 360 * k) / 2 + g.yard.xs[i] * k, clientY: R.top + 566 * k })); });
  await shot('falsch'); if (!/Wagenmeister/.test(await p.innerText('#blatt'))) bad.push('Falscher Zug fällt nicht auf'); else await p.click('#blatt .knopf');
  await p.click('#btnPause'); await shot('pause'); await p.click('button:text-is("Vorschriften")'); await p.click('button:text-is("Zurück")'); await p.click('button:text-is("Weiter")'); if (await p.evaluate(() => EselTest.pause)) bad.push('Pause hängt');
  // Wettdienst zu zweit, beide lassen den Fahrplan kippen
  await p.goto(`http://localhost:${port}/eselsruecken/?players=2`); await p.waitForTimeout(300); await shot('wette'); await p.click('#blatt .knopf');
  for (let i = 0; i < 2; i++) { await p.click('#blatt .knopf'); await p.evaluate(() => { let i = 0; while (!EselTest.pause && i++ < 40000) EselTest.takt(1 / 20, i % 20); }); if (!i) await p.click('#blatt .knopf'); }
  await shot('wettende'); if (!/Unentschieden/.test(await p.innerText('#blatt'))) bad.push('Wettdienst endet nicht: ' + await p.innerText('#blatt'));
  // Zu fünft und sechst: Jeder fährt etwas anderes, der letzte Platz lässt seine Züge fahren und gewinnt
  for (const n of [5, 6]) {
    await p.goto(`http://localhost:${port}/eselsruecken/?players=${n}`); await p.waitForTimeout(250); await shot('wette' + n); await p.click('#blatt .knopf'); const plaene = new Set();
    for (let i = 0; i < n; i++) {
      if (i === n - 1) await shot('dran' + n); await p.click('#blatt .knopf'); plaene.add(await p.evaluate(() => JSON.stringify(EselTest.g.ein[0].cars.map((c) => [c.linie, c.halt, c.leer, c.art])))); if (i === n - 1) await shot('spiel' + n);
      await p.evaluate((gut) => { const T = EselTest, tu = gut ? Plan.rechner(T.g) : () => {}; let k = 0; while (!T.pause && k++ < 40000) { tu(); T.takt(1 / 30, k % 20); } }, i === n - 1); if (i < n - 1) await p.click('#blatt .knopf');
    }
    await shot('ende' + n); const t = await p.innerText('#blatt'), ring = await p.evaluate(() => JSON.parse(localStorage.getItem('bande.rings') || '[]')); if (!t.startsWith(n === 5 ? 'Pink gewinnt' : 'Türkis gewinnt') || !ring[n - 1] || plaene.size !== n) bad.push(`Wettdienst ${n}: ${t} ${ring} ${plaene.size}`);
  }
  console.log(name, bad.length ? 'FEHLER ' + bad.join('\n') : 'ok'); await c.close(); return bad.length;
}
srv.listen(0, async () => {
  const port = srv.address().port, b = await chromium.launch(); if (OUT) fs.mkdirSync(OUT, { recursive: true });
  const bad = await Promise.all([['klein', 360, 640, [1, 4, 7, 12]], ['pixel', 412, 839, [2, 3, 5, 6, 13]], ['iphone', 390, 664, [8, 9, 14]], ['gross', 430, 932, [10, 11, 15]]].map((a) => lauf(b, port, ...a))); await b.close(); srv.close(); process.exit(bad.some(Boolean) ? 1 : 0);
});
