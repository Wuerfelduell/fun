// Spielt ganze Partien in einem simulierten Handy durch, nur mit Tippen.
// Aufruf: node kriechspur/test/browser.js [Bilderordner]   (braucht Playwright)
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..'), BILDER = process.argv[2];
const TYP = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', woff2: 'font/woff2' };
const srv = http.createServer((q, a) => {
  let p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (p.endsWith(path.sep)) p += 'index.html';
  fs.readFile(p, (e, d) => { a.writeHead(e ? 404 : 200, { 'content-type': TYP[p.split('.').pop()] || 'text/plain' }); a.end(e ? '' : d); });
});
async function partie(b, port, name, w, h, q, vor = []) {
  const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }), p = await c.newPage(), fehler = new Set(), da = new Set(), zuege = {};
  p.on('pageerror', (e) => fehler.add(e.message)); p.on('console', (m) => { if (m.type() === 'error') fehler.add(m.text()); });
  await p.addInitScript(() => { window.TESTLAUF = 0.02; }); await p.goto(`http://localhost:${port}/kriechspur/${q}`); for (const v of vor) await p.tap(v);
  const bild = async (n) => {
    if (da.has(n)) return; da.add(n);
    // Nichts darf über den Rand ragen, überlaufen, zu klein sein oder sich im Pult drängeln.
    const eng = await p.evaluate(() => {
      const l = [], sicht = document.querySelector('#blatt').hidden ? '#app' : '#blatt';
      for (const e of document.querySelectorAll(`${sicht} button, ${sicht} h1, ${sicht} h2, ${sicht} p, ${sicht} b, ${sicht} small`)) {
        const r = e.getBoundingClientRect(); if (!r.width) continue; const t = (e.className || e.tagName) + ':' + e.textContent.slice(0, 26);
        if (r.left < -1 || r.right > innerWidth + 1 || e.scrollWidth > e.clientWidth + 2 && e.clientWidth) l.push('breit ' + t);
        if (sicht === '#app' && (r.top < -1 || r.bottom > innerHeight + 1)) l.push('hoch ' + t);
        if (e.tagName === 'BUTTON' && (r.width < 43 || r.height < 39)) l.push(`klein ${Math.round(r.width)}x${Math.round(r.height)} ` + t);
        if (parseFloat(getComputedStyle(e).fontSize) < 12) l.push('Schrift ' + t);
      }
      for (const m of document.querySelectorAll('#pult, #ansage, #ansage p, .was, .hand button, .quote')) if (m.scrollHeight > m.clientHeight + 2) l.push(`voll ${m.id || m.className} ${m.scrollHeight}>${m.clientHeight} ` + m.textContent.slice(0, 40));
      return l;
    });
    if (eng.length) fehler.add(`${n} eng: ${eng.slice(0, 5).join(' | ')}`);
    if (BILDER) { await p.waitForTimeout(260); await p.screenshot({ path: path.join(BILDER, `${name}-${n}.png`) }); }
  };
  const tippe = (q2) => p.tap(q2, { timeout: 3000 }).catch((e) => fehler.add(e.message.split('\n')[0]));
  await p.waitForTimeout(300); await bild('start'); await tippe('[data-a=los]'); await bild('regeln'); await tippe('[data-a=gelesen]');
  const t0 = Date.now(); let ende = false, geladen = false, n = 0;
  while (Date.now() - t0 < 80000) {
    const z = await p.evaluate(() => ({ w: Spiel.wartet, r: Spiel.s.rennen, zug: Spiel.s.zug, wetter: Spiel.s.wetter, knopf: ['startschuss', 'weiter', 'nochmal'].find((a) => document.querySelector(`#blatt:not([hidden]) [data-a=${a}]`)) }));
    if (z.knopf === 'nochmal') { await bild('ende'); ende = true; break; }
    if (z.knopf) { await bild(z.knopf); await tippe(`#blatt [data-a=${z.knopf}]`); continue; }
    if (!z.w) { await p.waitForTimeout(8); continue; }
    if (z.r === 2 && z.zug > 4 && !geladen) {
      geladen = true; const wie = () => p.evaluate(() => JSON.stringify([Spiel.s.b, Spiel.s.wetten, Spiel.s.p, Spiel.s.dran])), v = await wie(); await p.reload(); await tippe('[data-a=weiterspielen]'); if ((await wie()) !== v) fehler.add('Weiterspielen verliert etwas'); await bild('leute-vorher'); await tippe('[data-a=leute]'); await bild('leute'); await tippe('[data-a=zu]'); await tippe('[data-a=menue]'); await bild('menue'); await tippe('[data-a=zu]'); continue;
    }
    await bild(z.zug > 9 ? 'zug-spaet-' + z.wetter : 'zug');
    // Reihum alle Arten von Zügen, das Ziel sucht der Bot aus. So kommt jedes Ding einmal dran.
    const zug = await p.evaluate((k) => { const s = Spiel.s, d = s.p[s.dran].hand.find((x) => !(window.schon || (window.schon = new Set())).has(x)) || s.p[s.dran].hand[0]; if (k % 3 === 1 && d) { schon.add(d); for (let v = 0; v < 400; v++) { const y = { a: 'ding', d, l: v % 5, c: 1 + (v * 7) % 11, i: v % 5, r: v % 2 ? 1 : -1 }; if (Regeln.erlaubt(s, y)) return { ...y, ziel: Regeln.DINGE[d].ziel }; } } return Bot.zug(s); }, n++);
    zuege[zug.d || zug.a] = (zuege[zug.d || zug.a] || 0) + 1; const vorher = await p.evaluate(() => [Spiel.s.rennen, Spiel.s.zug, Spiel.s.phase].join());
    if (zug.a === 'wette') { await tippe(`[data-a=quote][data-art=${zug.art}][data-i="${zug.i}"]`); await bild('wette'); if (zug.gratis) await tippe('[data-a=setz][data-i=g]'); else await tippe('[data-a=setz]:last-child'); } else if (zug.a === 'ruf') { await tippe('[data-a=rufen]'); await tippe(`[data-a=wer][data-i="${zug.i}"]`); await bild('ruf'); await tippe('[data-a=mach]'); } else {
      await tippe(`[data-a=ding][data-d=${zug.d}]`); const ziel = zug.ziel || (zug.l !== undefined ? 'feld' : zug.r ? 'stups' : 'schnecke');
      if (ziel === 'feld' || ziel === 'flaeche') { const o = await p.evaluate(([l, c2]) => { const r = document.querySelector('.bahn').getBoundingClientRect(), k = Bahn.ort(l, c2); return [r.left + k.x, r.top + k.y]; }, [zug.l, zug.c]); await p.touchscreen.tap(...o); } else await tippe(`[data-a=wer][data-i="${zug.i}"]`);
      await bild('ding-' + zug.d); await tippe(ziel === 'stups' ? `[data-a=stups][data-i="${zug.r}"]` : '[data-a=mach]');
    }
    if (await p.evaluate((v) => [Spiel.s.rennen, Spiel.s.zug, Spiel.s.phase].join() === v, vorher)) fehler.add('Zug kam nicht an: ' + JSON.stringify(zug));
  }
  console.log(name, ende ? 'fertig gespielt' : 'NICHT FERTIG', n, 'Züge', JSON.stringify(zuege), fehler.size ? 'FEHLER\n   ' + [...fehler].join('\n   ') : 'ohne Fehler');
  await c.close(); return ende && !fehler.size;
}
(async () => {
  await new Promise((r) => srv.listen(0, r)); const port = srv.address().port, b = await chromium.launch();
  const ok = await Promise.all([
    partie(b, port, 'solo', 360, 640, '?players=1'), partie(b, port, 'zwei', 412, 840, '?players=2', ['[data-a=rennen][data-i="5"]']), partie(b, port, 'drei', 390, 700, '?players=3'), partie(b, port, 'fünf', 360, 640, '?players=5'), partie(b, port, 'sechs', 360, 640, '?players=6'),
  ]);
  await b.close(); srv.close(); process.exit(ok.every(Boolean) ? 0 : 1);
})();
