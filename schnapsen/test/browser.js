// node schnapsen/test/browser.js [Bilderordner]: Partien im simulierten Handy durchspielen
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const wurzel = path.join(__dirname, '../..'), bilder = process.argv[2];
const TYP = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const srv = http.createServer((q, a) => {
  let f = path.join(wurzel, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html';
  fs.readFile(f, (e, d) => { a.writeHead(e ? 404 : 200, { 'content-type': TYP[path.extname(f)] || 'text/plain' }); a.end(d); });
}).listen(0, async () => {
  const b = await chromium.launch(), fehler = [];
  const url = `http://localhost:${srv.address().port}/schnapsen/`;
  async function spiel(id, frage, vor, groesse, runden) {
    const k = await b.newContext({ viewport: groesse, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
    const s = await k.newPage();
    // schneller: Wartezeiten auf ein Zehntel
    await s.addInitScript(() => { const t = window.setTimeout; window.setTimeout = (f, ms, ...r) => t(f, ms / 10, ...r); const u = performance.now.bind(performance); performance.now = () => u() * 10; });
    s.on('pageerror', (e) => fehler.push(`${id}: ${e.message}`)); s.on('console', (m) => m.type() === 'error' && fehler.push(`${id}: ${m.text()}`));
    await s.goto(url + frage); await s.waitForTimeout(300);
    let n = 0; const bild = async (x) => { if (bilder) await s.screenshot({ path: `${bilder}/${id}-${x}.png` }); };
    await bild('start'); await vor(s);
    let geschafft = 0, z = 0, decke = 0, leer = 0; const gesehen = new Set();
    while (geschafft < runden && z++ < 1500 && leer < 200) {
      const st = await s.evaluate(() => {
        const v = (e) => e && !e.hidden, q = (x) => document.querySelector(x);
        const kn = [...document.querySelectorAll('#knoepfe button')];
        return { ende: v(q('#blatt')) && !!q('[data-tu=weiter]'), decke: v(q('#decke')),
          offen: [...document.querySelectorAll('.karte.offen')].length, hand: document.querySelectorAll('.karte.hand:not(.matt)').length, knopf: kn.map((e) => e.dataset.tu),
          dran: /Du |Jetzt|Farbe/.test((q('#hinweis') || {}).textContent || ''),
          raus: kn.some((e) => { const r = e.getBoundingClientRect(); return r.left < 0 || r.right > innerWidth || e.scrollHeight > e.clientHeight + 1; }) };
      });
      if (st.raus) fehler.push(`${id}: Knopf passt nicht (${st.knopf})`);
      for (const x of st.knopf) { const y = x.replace(/\d/, ''); if (!gesehen.has(y)) { gesehen.add(y); await s.waitForTimeout(450); await bild(`knopf-${y}`); } }
      if (st.ende) { geschafft++; if (geschafft === 1) { await s.waitForTimeout(500); await bild('ende'); } await s.click('[data-tu=weiter]'); }
      else if (st.decke) { if (!decke++) { await s.waitForTimeout(500); await bild('decke'); } if (await s.evaluate(() => document.querySelectorAll('.karte.hand').length)) fehler.push(`${id}: Hand offen unter der Decke`); await s.click('[data-tu=aufdecken]'); }
      else if (st.dran && st.hand) {
        leer = 0;
        if (n++ === 2) { await s.waitForTimeout(500); await bild('spiel'); }
        const a = st.knopf.find((x) => x === 'tausch' || x.startsWith('ansage') || (x === 'zu' && Math.random() < 0.12) || (x === 'genug' && Math.random() < 0.1));
        if (a) { await s.click(`[data-tu=${a}]`); if (a === 'zu') await s.click('[data-tu=zu]').catch(() => {}); } else await s.evaluate(() => { const l = document.querySelectorAll('.karte.hand:not(.matt)'); l[Math.floor(Math.random() * l.length)].click(); });
        await s.waitForTimeout(20);
      } else { leer++; await s.waitForTimeout(40); }
    }
    console.log(id, 'Runden', geschafft, 'Züge', n, 'Knöpfe', [...gesehen].join(' '));
    if (geschafft < runden) { fehler.push(`${id}: hängt`); await bild('haenger'); }
    await k.close();
  }
  const gegen = (g) => async (s) => { await s.click(`[data-w=${g}]`); await s.click('[data-tu=gegen]'); };
  await Promise.all([
    spiel('ferdl', '?players=1', gegen('ferdl'), { width: 360, height: 640 }, 12),
    spiel('hofrat', '?players=1', gegen('hofrat'), { width: 412, height: 840 }, 8),
    spiel('zweit', '?players=2', async () => {}, { width: 390, height: 760 }, 8),
    spiel('streng', '', async (s) => { await s.click('[data-w=fr]'); await gegen('resi')(s); await s.click('[data-tu=menue]'); await s.click('[data-tu=zaehlen]'); if (bilder) await s.screenshot({ path: `${bilder}/menue.png` }); await s.click('[data-tu=zurueck]'); }, { width: 360, height: 640 }, 10),
  ]);
  console.log(fehler.length ? [...new Set(fehler)].join('\n') : 'keine Fehler');
  await b.close(); srv.close(); process.exit(fehler.length ? 1 : 0);
});
