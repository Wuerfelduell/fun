// Spielt ganze Partien in einem nachgestellten Handy, mit echten Fingerstrichen.
// Aufruf: node kritzel/test/handy.js [Bilderordner]   (braucht Playwright)
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..'), BILDER = process.argv[2];
const TYP = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', woff2: 'font/woff2', json: 'application/json' };
const srv = http.createServer((q, a) => { let p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (p.endsWith(path.sep)) p += 'index.html'; fs.readFile(p, (e, d) => { a.writeHead(e ? 404 : 200, { 'content-type': TYP[p.split('.').pop()] || 'application/octet-stream' }); a.end(e ? '' : d); }); });
async function partie(b, port, name, w, h, n, länge = 1, modus = 'reihum') {
  const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }), p = await c.newPage(), fehler = new Set(), da = new Set(), aus = {};
  p.on('pageerror', (e) => fehler.add(e.message)); p.on('console', (m) => { if (m.type() === 'error') fehler.add(m.text()); });
  await p.addInitScript(() => { window.TESTLAUF = 0.25; });
  await p.goto(`http://localhost:${port}/kritzel/?players=${n}`); await p.waitForFunction(() => window.Kritzel && Kritzel.vorlagen);
  const bild = async (k) => {
    if (da.has(k)) return; da.add(k);
    const eng = await p.evaluate(() => { const l = []; for (const e of document.querySelectorAll('#app button, #app h1, #app p, #app canvas, #app .stand, #app .blase')) { const r = e.getBoundingClientRect(); if (r.width && (r.left < -1 || r.right > innerWidth + 1 || (r.top < -1 && !e.closest('.ende')) || (r.bottom > innerHeight + 1 && !e.closest('.ende')) || e.scrollWidth > e.clientWidth + 3)) l.push(e.className + ':' + e.textContent.slice(0, 25)); } return l; });
    if (eng.length) fehler.add(`${k} zu eng: ${eng.join(' | ')}`);
    if (BILDER) await p.screenshot({ path: path.join(BILDER, `${name}-${k}.png`) });
  };
  await p.tap(`[data-a=modus][data-i="${modus}"]`); await bild('start'); await p.tap('[data-a=regeln]'); await bild('regeln'); await p.tap('#blatt [data-a=zu]');
  if (modus === 'könig') await p.tap(`[data-a=länge][data-i="${länge}"]`);
  else if (n > 1) { await p.tap('[data-a=eigene]'); await p.fill('textarea', 'Tante Gerti\n<b>Opel</b>\nKatze'); await bild('eigene'); await p.tap('[data-a=merken]'); await p.tap(`[data-a=länge][data-i="${länge}"]`); }
  await p.tap('[data-a=los]');
  const t0 = Date.now(); let fertig = false, neu = false, wetten = 0;
  while (Date.now() - t0 < 110000) {
    const z = await p.evaluate(() => ({ s: Kritzel.schritt, art: Kritzel.d && Kritzel.d.art, wort: Kritzel.d && Kritzel.d.wort, zug: Kritzel.s && Kritzel.s.zug, bilder: Kritzel.s && Kritzel.s.bilder }));
    if (z.s === 'ende') {
      if (n === 6) { const [d] = await Promise.all([p.waitForEvent('download'), p.tap('[data-a=teilen]')]); if (BILDER) await d.saveAs(path.join(BILDER, 'geteilt.png')); } await bild('ende'); await p.evaluate(() => { document.querySelector('.ende').scrollTop = 9999; }); await bild('ende-unten'); fertig = true; const g = await p.evaluate(() => [Kritzel.s.punkte, Kritzel.s.könig, localStorage.getItem('bande.rings')]); console.log(name, JSON.stringify(g), JSON.stringify(aus)); break; }
    if (z.s === 'gib') { if (z.zug === 2 && !neu) { neu = true; await p.reload(); await p.tap('[data-a=weiterspielen]'); if (await p.evaluate(() => Kritzel.s.zug) !== 2) fehler.add('Weiterspielen verliert den Zug'); continue; } await bild(z.zug ? 'gib-später' : 'gib'); await p.tap('[data-a=bin]'); }
    else if (z.s === 'wahl') { if (z.zug % 4 !== 1) { await p.evaluate((k) => { Kritzel.s.befehl = k; }, ['zitter', 'linie', 'tinte', 'spiegel', 'dick', 'fünf'][(n + (z.zug >> 1)) % 6]); await p.tap('[data-a=wette]'); wetten++; } await bild(z.zug % 4 === 1 ? 'wahl' : 'wahl-wette'); await p.tap(`[data-a=nimm][data-i="${z.zug % 3 === 2 ? 1 : 0}"]`); }
    else if (z.s === 'bereit') { await bild((n > 1 && z.art === 'könig' ? 'finale-' : 'bereit-') + z.art); await p.tap('[data-a=ab]'); }
    else if (z.s === 'malen' && z.art === 'mensch') {
      // Eine echte Vorlage mit dem Finger nachfahren
      const plan = await p.evaluate(() => { const i = Woerter.BEKANNT.indexOf(Kritzel.d.wort), v = Kritzel.vorlagen[i] || Object.values(Kritzel.vorlagen)[7], r = document.querySelector('.blattpapier').getBoundingClientRect(), g = Math.min(r.width, r.height) * 0.8 / 255; return v[0].map((q) => { const l = []; for (let k = 0; k < q.length; k += 2) l.push([r.left + r.width * 0.1 + q[k] * g, r.top + r.height * 0.08 + q[k + 1] * g]); return l; }); });
      let k = 0;
      for (const s of plan) {
        if (await p.evaluate(() => Kritzel.schritt !== 'malen')) break;
        if (k++ === 1) await p.tap('[data-a=stift][data-i="1"]', { timeout: 500 }).catch(() => {});
        await p.mouse.move(...s[0]); await p.mouse.down(); for (const q of s.slice(1)) await p.mouse.move(...q); await p.mouse.up();
      }
      if (n > 1 && z.zug === 0) { await p.tap('[data-a=pause]'); await bild('pause'); await p.tap('[data-a=wort]'); await p.tap('#blatt [data-a=zu]'); }
      await bild('malen');
      if (n > 1 && z.zug % 2) await p.tap('.treffer button', { timeout: 500 }).catch(() => {});
      else { await p.waitForFunction(() => Kritzel.d && Kritzel.d.gesagt.size, null, { timeout: 9000 }).catch(() => {}); await bild('könig-rät'); await p.waitForFunction(() => Kritzel.schritt !== 'malen', null, { timeout: 25000 }); }
    } else if (z.s === 'malen' && n > 1) {
      const letztes = await p.evaluate(() => Kritzel.s.zug === Kritzel.s.züge - 1), recht = await p.evaluate(() => Woerter.BEKANNT.indexOf(Kritzel.d.wort)), k0 = await p.evaluate(() => Kritzel.s.könig);
      await p.waitForTimeout(700); await bild('finale'); await p.tap('[data-a=drück][data-i="0"]'); await bild('finale-wahl'); await p.tap(`.worte button:not([data-i="${recht}"])`);
      if (await p.evaluate(() => Kritzel.s.könig) !== k0 + 1) fehler.add('Irrtum im Finale zählt nicht');
      await p.tap(`[data-a=drück][data-i="${n - 1}"]`); await bild('finale-wahl2'); const lang = n === 3 && letztes; if (lang) await p.waitForFunction(() => Kritzel.d.raus.length === 2, null, { timeout: 5000 }); else { await p.tap(`.worte [data-i="${recht}"]`); const b1 = await p.evaluate(() => Kritzel.s.bilder.at(-1)); if (b1.wer !== n - 1 || (letztes ? b1.pot % 2 : b1.pot > 5)) fehler.add('Finale falsch gewertet'); }
      if (lang) await p.waitForFunction(() => Kritzel.schritt !== 'malen', null, { timeout: 25000 });
    } else if (z.s === 'malen') {
      await p.waitForTimeout(1500); if (z.zug === 1) await p.tap(`.worte button:not([data-i="${await p.evaluate(() => Woerter.BEKANNT.indexOf(Kritzel.d.wort))}"])`); await bild('könig-malt');
      if (z.zug < 6) await p.tap(`.worte [data-i="${await p.evaluate(() => Woerter.BEKANNT.indexOf(Kritzel.d.wort))}"]`); else await p.waitForFunction(() => Kritzel.schritt !== 'malen', null, { timeout: 25000 });
    } else if (z.s === 'ergebnis') {
      const b1 = z.bilder[z.bilder.length - 1], art = b1.von < 0 ? 'k' : 'm'; aus[art + b1.wer] = (aus[art + b1.wer] || 0) + 1; await bild(`ergebnis-${art}${b1.wer}${b1.befehl ? '-wette' : ''}`);
      if (n > 1 && z.zug === 3 && art === 'm') { const a = await p.evaluate(() => JSON.stringify([Kritzel.s.punkte, Kritzel.s.könig])); await p.tap('[data-a=stimmt]'); await bild('stimmt'); await p.tap('#blatt [data-i="-2"]'); await p.tap('[data-a=stimmt]'); await p.tap(`#blatt [data-i="${b1.wer}"]`); if (a !== await p.evaluate(() => JSON.stringify([Kritzel.s.punkte, Kritzel.s.könig]))) fehler.add('Korrigieren verrechnet sich'); }
      await p.tap('[data-a=weiter]');
    }
  }
  console.log(name, fertig ? 'fertig gespielt' : 'NICHT FERTIG', fehler.size ? 'FEHLER ' + [...fehler].join('\n  ') : 'ohne Fehler'); await c.close(); return fertig && !fehler.size;
}
(async () => {
  await new Promise((r) => srv.listen(0, r)); const o = srv.address().port, b = await chromium.launch();
  // Drittes Argument: 'reihum' oder 'könig' prüft nur diesen Modus, ohne beide nacheinander
  const reihum = () => [partie(b, o, 'solo', 360, 640, 1), partie(b, o, 'zwei', 412, 840, 2), partie(b, o, 'drei', 390, 750, 3), partie(b, o, 'vier', 360, 640, 4, 0), partie(b, o, 'fünf', 360, 640, 5, 0), partie(b, o, 'sechs', 360, 640, 6, 1)];
  const könig = () => [1, 2, 3, 4, 5, 6].map((n) => partie(b, o, `könig${n}`, n === 3 ? 390 : 360, n === 3 ? 750 : 640, n, n % 2, 'könig'));
  const ok = []; for (const [name, f] of [['reihum', reihum], ['könig', könig]]) if (!process.argv[3] || process.argv[3] === name) ok.push(...await Promise.all(f()));
  await b.close(); srv.close(); process.exit(ok.every(Boolean) ? 0 : 1);
})();
