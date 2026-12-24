/* Spielt ganze Partien am simulierten Handy, nur mit Tippen, und meldet Fehler und Überlauf.
   Aufruf: node sattelfest/test/handy.js [Bilderordner]   (braucht Playwright) */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..'), BILDER = process.argv[2], TYP = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', woff2: 'font/woff2' };
const srv = http.createServer((q, a) => { let p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (p.endsWith(path.sep)) p += 'index.html'; fs.readFile(p, (e, d) => { a.writeHead(e ? 404 : 200, { 'content-type': TYP[p.split('.').pop()] || 'text/plain' }); a.end(e ? '' : d); }); });
async function partie(b, port, name, w, h, q, vor, wochen) {
  const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }), p = await c.newPage(), fehler = new Set(), da = {};
  p.on('pageerror', (e) => fehler.add(e.message + (e.stack || '').split('\n')[1])); p.on('console', (m) => { if (m.type() === 'error') fehler.add(m.text()); });
  await p.addInitScript(() => { window.TESTLAUF = 0.03; }); await p.goto(`http://localhost:${port}/sattelfest/${q}`);
  const bild = async (n) => {
    if (da[n]) return; da[n] = 1; await p.waitForTimeout(260);
    const eng = await p.evaluate(PRUEF);
    if (eng.length) console.log(`  ${name}/${n} eng:`, eng.join(' | ')); if (BILDER) await p.screenshot({ path: path.join(BILDER, `${name}-${n}.png`) });
  };
  const PRUEF = () => { const l = []; for (const e of document.querySelectorAll('#app button, #app h1, #app h2, #app p, #app small, .seite button, .seite p, .seite h2, .seite h3')) { const r = e.getBoundingClientRect(); if (!r.width || e.closest('.tabs, .fahrer, .stationen, .halte')) continue; if (r.left < -1 || r.right > innerWidth + 1 || (!e.closest('.seite, .start, .ende, .setup, .liste, .log') && r.bottom > innerHeight + 1) || e.scrollWidth > e.clientWidth + 2) l.push((e.className || e.tagName) + ':' + e.textContent.slice(0, 30)); } const u = document.querySelector('.pult'), k = document.querySelector('.feld'); if (u && u.scrollHeight > u.clientHeight + 2) l.push('Pult läuft über'); if (k && k.clientHeight < 220) l.push('Karte nur ' + k.clientHeight); return l; };
  const tipp = (x) => p.tap(x, { timeout: 2500 }).catch((e) => fehler.add(x + ' ' + e.message.split('\n')[0]));
  await bild('start'); for (const v of vor) { await tipp(v); await bild('vor' + vor.indexOf(v)); } await bild('regeln'); await tipp('.seite > .k:last-child'); await p.waitForTimeout(60);
  const t0 = Date.now(); let ende = false, geladen = false, buero = 0, n = 0;
  while (Date.now() - t0 < 100000) {
    const z = await p.evaluate(() => { const s = Spiel.s, g = (q) => !!document.querySelector(q); return { ph: s && s.phase, tag: s && s.tag, ende: g('.ende'), blatt: g('.seite'), frage: g('.frage .k'), plan: g('[data-a=abfahrt]'), aus: g('.pult [data-a=tagaus]'), gebot: g('[data-a=biete]'), ausEnde: g('[data-a=ausEnde]'), montag: g('[data-a=montag]'), ohne: s && s.phase === 'plan' && Spiel.wahl.halte.length === 0 }; });
    if (z.ende) { await p.waitForTimeout(400); await bild('ende'); ende = true; break; }
    if (wochen && z.ph === 'plan' && z.tag >= wochen * 5) { ende = true; break; }
    if (z.montag) { await bild(z.tag > 5 ? 'woche2' : 'woche'); await tipp('[data-a=montag]'); continue; }
    if (z.frage) { const f = await p.evaluate(() => (document.querySelector('.frage h2') || { textContent: '' }).textContent); await bild('frage-' + f.replace(/\W/g, '')); const k = await p.$$('.antworten .k'); if (k.length) await k[Math.floor(Math.random() * k.length)].tap({ timeout: 1500 }).catch(() => {}); continue; }
    if (z.ausEnde) { await bild('zuschlag'); await tipp('[data-a=ausEnde]'); continue; } if (z.gebot) { await bild('ausschreibung'); await tipp(`[data-a=biete][data-v="${Math.random() < 0.5 ? 0 : 1}"]`); continue; }
    if (z.aus) { await bild('abend'); await tipp('[data-a=tagaus]'); continue; }
    if (z.plan) {
      n++; if (z.tag === 2 && !geladen) { geladen = true; const a = await p.evaluate(() => JSON.stringify([Spiel.s.spieler, Spiel.s.markt])); await p.reload(); await tipp(name.startsWith('firma') ? '[data-a=firma]' : '[data-a=weiterMatch]'); await p.waitForTimeout(60); if (await p.evaluate(() => JSON.stringify([Spiel.s.spieler, Spiel.s.markt])) !== a) fehler.add('Weiterspielen ändert den Stand'); continue; }
      if (z.ohne) { await bild('plan-leer'); await tipp('[data-a=boerse]'); await bild('boerse'); const frei = await p.$('.nehmen:not([disabled])'); if (frei) { await frei.tap(); await p.waitForTimeout(40); } else await tipp('.zu'); }
      await bild('plan' + (z.tag > 2 ? '-spaet' : '')); if (await p.$('.laderaum.rot')) { await tipp('[data-a=laderaum]'); await bild('laderaum'); await tipp('.zu'); } 
      if (buero < 4 && n > 1) { await tipp('[data-a=buero]'); await tipp(`.reiter button:nth-child(${buero + 1})`); await bild('buero' + buero); if (buero === 1) { const m = await p.$('[data-a=miete]:not([disabled])'); if (m) await m.tap(); } if (await p.$('.seite')) await tipp('.zu'); buero++; }
      const k = await p.evaluate(() => { const t = [...document.querySelectorAll('.tab .punkt')]; if (!t.length || window.__t === Spiel.s.tag + '-' + Spiel.s.dran + '-' + t.length) return false; window.__t = Spiel.s.tag + '-' + Spiel.s.dran + '-' + t.length; t[0].parentNode.setAttribute('data-tipp', ''); return true; }); if (k) { await tipp('[data-tipp]'); continue; }
      await tipp('[data-a=abfahrt]'); await p.waitForTimeout(20); if (await p.$("[data-a=abfahrt]")) await p.tap("[data-a=abfahrt]", { timeout: 400 }).catch(() => {}); await bild('fahrt'); continue;
    }
    await p.waitForTimeout(25);
  }
  console.log(name, ende ? 'fertig gespielt' : 'NICHT FERTIG ' + await p.evaluate(() => JSON.stringify([Spiel.s && Spiel.s.phase, Spiel.s && Spiel.s.tag])), `${((Date.now() - t0) / 1000).toFixed(0)} s`, fehler.size ? 'FEHLER ' + [...fehler].join(' | ') : 'ohne Fehler'); await c.close(); return ende && !fehler.size;
}
(async () => {
  await new Promise((r) => srv.listen(0, r)); const port = srv.address().port, b = await chromium.launch();
  const l = [['firma', 360, 640, '?players=1', ['[data-a=firma]', '[data-v=LNZ]'], 3], ['computer', 412, 860, '?players=1', ['[data-a=setup]', '[data-a=los]']], ['zwei', 360, 640, '?players=2', ['[data-a=setup]', '[data-a=los]']], ['vier', 390, 780, '?players=4', ['[data-a=setup]', '[data-a=los]']], ['fünf', 360, 640, '?players=5', ['[data-a=setup]', '[data-a=los]']], ['sechs', 360, 640, '?players=6', ['[data-a=setup]', '[data-a=los]']]];
  const ok = await Promise.all(l.map((x) => partie(b, port, ...x))); await b.close(); srv.close(); process.exit(ok.every(Boolean) ? 0 : 1);
})();
