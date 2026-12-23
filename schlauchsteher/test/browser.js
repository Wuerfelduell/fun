/* Spielt ganze Einsätze über die Oberfläche am simulierten Handy durch und achtet auf Fehler.
   node schlauchsteher/test/browser.js [Bilderordner] */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '../..'), BILDER = process.argv[2], ART = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', woff2: 'font/woff2' };
const server = http.createServer((q, a) => { let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, d) => { a.writeHead(e ? 404 : 200, { 'content-type': ART[f.split('.').pop()] || 'text/plain' }); a.end(d); }); });
const FAELLE = [[1, 0, 360, 640], [2, 6, 360, 640], [3, 9, 390, 844], [4, 10, 360, 640], [5, 11, 360, 640], [6, 8, 360, 640], [6, 11, 640, 360], [3, 'nacht', 390, 844]];

async function fall(browser, [n, i, w, h]) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, hasTouch: true }), fehler = []; const wo = `${n} Leute, Einsatz ${i}, ${w}×${h}`;
  page.on('pageerror', (e) => fehler.push(e.message)); page.on('console', (m) => m.type() === 'error' && fehler.push(m.text()));
  await page.addInitScript(() => { window.TEMPO = 0.02; localStorage.setItem('schlauchsteher.buch', JSON.stringify({ sterne: Object.fromEntries('toast katze grill fondue altbau oper aqua foehn silvester hotel halten turm'.split(' ').map((k) => [k, 2])), nacht: {}, stufe: 'normal', kiste: 'schaum', rollen: ['pumpe', 'leiter', 'rauch', 'tuch', 'chef', 'hund'], leute: 2, ton: false, gelesen: true })); });
  await page.goto(`http://localhost:${server.address().port}/schlauchsteher/?players=${n}`); await page.tap(i === 'nacht' ? '[data-t=nacht]' : `[data-t=einsatz][data-k="${i}"]`); await page.tap('[data-t=los]');
  const tipp = async (s) => page.locator(s).first().tap({ timeout: 4000 }); let zuege = 0;
  for (let k = 0; k < 900; k++) {
    await page.waitForFunction(() => !Probe.laeuft || !document.querySelector('#blatt').hidden, null, { timeout: 9000 });
    const z = await page.evaluate(() => {
      const S = Probe.S, R = Regeln; if (!document.querySelector('#blatt').hidden) return { ende: true };
      const quer = [...document.querySelectorAll('#app button')].filter((b) => { const r = b.getBoundingClientRect(); return (!b.matches('.roll') && (r.right > innerWidth + 1 || r.bottom > innerHeight + 1)) || b.offsetHeight < 44 || b.offsetWidth < 44; }).map((b) => b.dataset.t);
      if (!S.geworfen) return { t: '[data-t=wirf]', quer, wirf: true, S: S.zug };
      if (document.querySelector('[data-t=gabefertig]')) return { t: document.querySelector('.w.an') ? '[data-t=gabefertig]' : '.w:not(:disabled)', quer };
      if (document.querySelector('[data-t=tu]')) return { t: '[data-t=tu]', quer };
      /* einfaches Team: tragen, holen, löschen, sonst irgendwohin */
      const zug = R.zuege(S), last = R.last(S, S.dran), gut = (a) => ({ gib: a.p < S.C ? 9 : 0, spring: a.chance > 60 ? 8 : 0, nimm: 8, auf: 5, spritz: S.zimmer[a.p] && S.zimmer[a.p].feuer ? 6 + S.zimmer[a.p].feuer / 4 : 0, geh: last ? (a.p < S.fig[S.dran].p ? 7 : 0) : S.nochmal || S.fig[S.dran].p < S.C ? Math.random() * 5 : 1, leiter: 0, ab: 0 }[a.t]);
      const a = zug.sort((x, y) => gut(y) - gut(x))[0]; if (a && gut(a) > 1.5) return { t: `[data-t=ort][data-k="${a.p}"]`, quer };
      if (S.nochmal && R.frei(S).length > 1) return { t: '[data-t=nochmal]', quer }; return { t: '[data-t=fertig]', quer };
    });
    if (z.ende) break; if (z.quer.length) fehler.push('außerhalb oder zu klein: ' + z.quer); if (z.wirf) zuege++; if (fehler.length) break;
    await tipp(z.t); if (BILDER && k === 14) { await page.waitForTimeout(500); await page.screenshot({ path: path.join(BILDER, `spiel-${n}-${i}-${w}.png`) }); }
    if (k === 899) fehler.push('kein Ende');
  }
  if (!fehler.length) { if (BILDER) { await page.waitForTimeout(900); await page.screenshot({ path: path.join(BILDER, `ende-${n}-${i}-${w}.png`) }); } const e = await page.evaluate(() => Probe.S.ende); console.log('ok   ', wo, `${zuege} Züge`, e.sieg ? `geschafft, ${e.sterne} Sterne` : 'verloren: ' + e.grund); await page.locator('[data-t=wache]').tap(); }
  else { console.log('FEHLER', wo, [...new Set(fehler)].join(' | ')); process.exitCode = 1; }
  await page.close();
}
server.listen(0, async () => { const b = await chromium.launch(); const l = [...FAELLE]; await Promise.all([0, 1, 2].map(async () => { while (l.length) { const f = l.shift(); await fall(b, f).catch((e) => { console.log('FEHLER', f.join(), e.message.slice(0, 400)); process.exitCode = 1; }); } })); await b.close(); server.close(); });
