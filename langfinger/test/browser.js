/* Spielt ganze Einbrüche über die Oberfläche am simulierten Handy durch und achtet auf Fehler. Ob die Bande gewinnt, ist hier egal.
   node langfinger/test/browser.js [Bilderordner] */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '../..'), BILDER = process.argv[2], ART = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', woff2: 'font/woff2' };
const server = http.createServer((q, a) => { let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, d) => { a.writeHead(e ? 404 : 200, { 'content-type': ART[f.split('.').pop()] || 'text/plain' }); a.end(d); }); });
/* Die langen Partien zuerst, damit am Ende alle zugleich fertig sind */
const FAELLE = [[6, 9, 390, 844], [6, 7, 360, 640], [6, 5, 360, 640], [3, 8, 640, 360], [5, 4, 360, 640], [4, 3, 360, 640], [3, 2, 390, 844], [2, 6, 390, 844], [2, 1, 360, 640], [2, 'serie', 360, 640], [1, 0, 360, 640]];
const IDS = 'verein post kalb kroetenbach zoo klo dackel robo laser kroesus'.split(' ');

async function fall(browser, [n, i, w, h]) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, hasTouch: true }), fehler = [], wo = `${n} Leute, Bank ${i}, ${w}×${h}`;
  page.on('pageerror', (e) => fehler.push(e.message)); page.on('console', (m) => m.type() === 'error' && fehler.push(m.text()));
  await page.addInitScript((ids) => { window.TEMPO = 0.02; localStorage.setItem('langfinger.buch', JSON.stringify({ sterne: Object.fromEntries(ids.map((k) => [k, 2])), serie: {}, stufe: 'normal', leute: 2, crew: [3, 0, 4, 1, 5, 2], beute: 0, ton: false, gelesen: true })); }, IDS);
  await page.goto(`http://localhost:${server.address().port}/langfinger/?players=${n}`);
  if (BILDER && (n === 6 || n === 1)) await page.screenshot({ path: path.join(BILDER, `versteck-${n}-${i}.png`) });
  await page.tap(i === 'serie' ? '[data-t=serie]' : `[data-t=bank][data-k="${i}"]`); if (BILDER) await page.screenshot({ path: path.join(BILDER, `briefing-${i}.png`) }); await page.tap('[data-t=los]');
  let zuege = 0, bilder = 0;
  for (let k = 0; k < 1500; k++) {
    await page.waitForFunction(() => !Probe.laeuft && !(Probe.S.ende && document.querySelector('#blatt').hidden), null, { timeout: 9000 });
    const z = await page.evaluate(() => {
      const S = Probe.S, R = Regeln, blatt = document.querySelector('#blatt'); if (S.ende) return { ende: S.ende };
      const quer = [...document.querySelectorAll('button')].filter((b) => { const r = b.getBoundingClientRect(); if (!r.width) return false; return r.right > innerWidth + 1 || r.left < -1 || (blatt.hidden && r.bottom > innerHeight + 1) || r.height < 43.5 || r.width < 43.5; }).map((b) => b.dataset.t);
      if (!blatt.hidden) { const f = [...blatt.querySelectorAll('[data-t=dreh]:not(:disabled)')]; return f.length ? { t: `[data-t=dreh][data-k="${f[f.length >> 1].dataset.k}"]`, quer, tresor: true } : { t: '[data-t=weg]', quer }; }
      const f = S.fig[S.dran]; if (f.haft) return { t: '[data-t=klammer]', quer };
      const T = Probe.T, W = Probe.W, V = R.vorschau(S), a = T.findIndex((x) => ['nimm', 'knack', 'klau', 'frei'].includes(x.t) && !V.seh.has(x.ort)); if (a >= 0) return { tat: a, quer };
      if (S.schritte > 1) { /* zum Ziel, sonst irgendwohin im Dunkeln */
        const heim = f.last.length || S.geholt.length >= S.soll, ziel = heim ? [S.N] : S.orte.filter((o) => o.was).map((o) => o.p), D = Array(S.N + 1).fill(99), q = [...ziel]; ziel.forEach((p) => { D[p] = 0; });
        while (q.length) { const p = q.shift(), nb = p === S.N ? R.ausgaenge(S) : [0, 1, 2, 3].map((r) => R.nach(S, p, r)); for (const y of nb) if (y >= 0 && D[y] === 99 && (y === S.N || !R.fest(S, y))) { D[y] = D[p] + 1; q.push(y); } }
        const m = []; for (let p = 0; p <= S.N; p++) if (W.D[p] > 0 && W.D[p] < Math.max(2, S.schritte) && R.frei(S, p)) m.push([D[p] + (V.seh.has(p) ? 2 : 0) + Math.random() * 1.5, p]); m.sort((x, y) => x[0] - y[0]); if (m.length && m[0][0] < D[f.p] + 0.5) return { ort: m[0][1], quer }; }
      if (document.querySelector('[data-t=tarn]:not(:disabled)')) return { t: '[data-t=tarn]', quer }; if (S.schritte && Math.random() < 0.1) return { t: '[data-t=pfeif]', quer }; return { t: '[data-t=fertig]', quer, ende1: true };
    });
    if (z.ende) break; if (z.quer.length) fehler.push('außerhalb oder zu klein: ' + z.quer); if (z.ende1) zuege++; if (fehler.length) break;
    if (BILDER && ((z.ende1 && [5, 14].includes(zuege)) || (z.tresor && !bilder++))) { await page.waitForTimeout(500); await page.screenshot({ path: path.join(BILDER, `spiel-${i}-${n}-${z.tresor ? 'tresor' : zuege}.png`) }); }
    await page.locator(z.t || (z.ort !== undefined ? `[data-t=ort][data-k="${z.ort}"]` : `[data-t=tat][data-k="${z.tat}"]`)).first().tap({ timeout: 2000 });
    if (k === 1499) fehler.push('kein Ende');
  }
  if (!fehler.length) { await page.waitForFunction(() => !document.querySelector('#blatt').hidden); if (BILDER) await page.screenshot({ path: path.join(BILDER, `ende-${i}-${n}.png`) }); await page.tap('[data-t=versteck]'); }
  console.log(fehler.length ? 'FEHLER' : 'ok', wo, zuege + ' Züge', await page.evaluate(() => localStorage.getItem('langfinger.lauf') ? 'Spielstand übrig' : ''), fehler.slice(0, 3).join(' | ')); await page.close(); return fehler.length;
}
server.listen(0, async () => { const browser = await chromium.launch(), offen = FAELLE.slice(); let n = 0; await Promise.all([0, 1, 2, 3].map(async () => { while (offen.length) n += await fall(browser, offen.shift()).catch((e) => { console.log('FEHLER', e.message.split('\n').slice(0, 3).join(' ')); return 1; }); })); await browser.close(); server.close(); process.exitCode = n ? 1 : 0; });
