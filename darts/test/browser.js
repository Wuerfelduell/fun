/* Spielt eine ganze Partie am nachgestellten Handy mit echten Fingerzügen. Die Zeit läuft dabei schneller.
   python3 -m http.server 8099 &  node darts/test/browser.js [Menschen 1-6] [5|10|301|leben] [Bildordner] [Breite x Höhe] [Port] [allein] */
const { chromium, devices } = require('playwright'), [n = '2', art = '5', dir = '/tmp', size = '412x839', port = '8099'] = process.argv.slice(2);
(async () => {
  const [width, height] = size.split('x').map(Number), b = await chromium.launch(), c = await b.newContext({ ...devices['Pixel 7'], viewport: { width, height }, deviceScaleFactor: 2 }), p = await c.newPage(), err = [];
  p.on('pageerror', (e) => err.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') err.push(m.text()); });
  let bilder = 0; const pic = (name) => p.screenshot({ path: `${dir}/d-${n}-${art}-${width}-${name}.png` });
  if (+n === 1 && process.argv[7] === 'allein') await p.addInitScript(() => localStorage.setItem('darts.sitze', '["mensch","leer","leer","leer"]'));
  await p.goto(`http://localhost:${port}/darts/?players=${n}`); await p.waitForTimeout(1500); await pic('start'); await p.click(`[data-wahl="${art}"]`); await p.click('#los');
  await p.evaluate(() => { Zitterpartie.halt = true; window.lauf = (sek) => { for (let i = 0; i < sek * 60; i++) Zitterpartie.schritt(1 / 60); }; });
  const cd = await c.newCDPSession(p), touch = (type, x, y) => cd.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  let wuerfe = 0, karten = 0, ab = 0; const t0 = Date.now();
  while (Date.now() - t0 < 100000) {
    const s = await p.evaluate(() => { const Z = Zitterpartie; if (Z.mode === 'zielen' || Z.mode === 'flug' || Z.mode === 'nach' || Z.mode === 'bereit' && Z.bot(Z.s.dran)) lauf(0.4); return { mode: Z.mode, bot: Z.mode === 'bereit' && Z.bot(Z.s.dran), t: Z.t, s: Z.s }; });
    if (s.mode === 'karte') { karten++; if (karten === 1) { await p.waitForTimeout(300); await pic('karte'); } await p.click('#fort'); continue; }
    if (s.mode === 'ende') { await p.waitForTimeout(700); await pic('ende'); break; }
    if (s.mode !== 'bereit' || s.bot) continue;
    if (wuerfe % 7 === 5) await p.click(`.joker button:nth-child(${wuerfe % 3 + 1}):not(:disabled)`, { timeout: 200 }).catch(() => {});
    if (wuerfe % 9 === 4) { await p.click('#menue'); await p.click('#fort'); await p.evaluate(() => { Zitterpartie.halt = true; }); }
    const halten = wuerfe === 3 ? 7 : 1.5 + Math.random() * 0.5, z = await p.evaluate((h) => { const Z = Zitterpartie, q = Bot.plan(Z.s, Z.t, 'zaeh'), v = Bot.finger(Z.s, q, Z.t + h), P = Zeichnen.pix(0, 0); return { ...v, kehr: Scheiben.S[Z.s.scheibe].verkehrt ? -1 : 1, cx: P.x, cy: P.y, u: Zeichnen.M.u }; }, halten);
    // Finger setzt mit Abstand unter der Mitte auf und schiebt dann zum Ziel
    const x0 = z.cx, y0 = z.cy + 92; await p.evaluate(() => { Zitterpartie.halt = false; }); await touch('touchStart', x0, y0); await p.evaluate(() => { Zitterpartie.halt = true; }); await touch('touchMove', x0 + z.x * z.u / 1.2 * z.kehr, Math.min(height - 2, y0 + z.y * z.u / 1.2));
    await p.evaluate((h) => { for (let i = 0; i < h * 60 && Zitterpartie.mode === 'zielen'; i++) Zitterpartie.schritt(1 / 60); }, halten); if (halten > 6) { if ((await p.evaluate(() => Zitterpartie.mode)) !== 'zielen') ab++; }
    if (wuerfe % 3 === 1 && bilder++ < 9) await pic('ziel' + bilder);
    await p.evaluate(() => { Zitterpartie.halt = false; }); await touch('touchEnd'); await p.evaluate(() => { Zitterpartie.halt = true; }); wuerfe++;
    if (await p.evaluate(() => Zitterpartie.mode === 'bereit')) err.push('Wurf kam nicht an');
    if (wuerfe % 3 === 2) { await p.evaluate(() => lauf(0.45)); await pic('treffer' + bilder); }
  }
  const e = await p.evaluate(() => ({ mode: Zitterpartie.mode, s: Zitterpartie.s, ringe: localStorage.getItem('bande.rings') })); if (e.mode !== 'ende') err.push('nicht fertig: ' + e.mode);
  console.log(n, art, size, 'Würfe von Hand', wuerfe, 'Joker übrig', JSON.stringify(e.s.joker), 'Karten', karten, 'abgerutscht', ab, 'Punkte', e.s.punkte.join('/'), 'Ringe', e.ringe, 'Sekunden', Math.round((Date.now() - t0) / 1000), 'Fehler', err); await b.close(); process.exitCode = err.length ? 1 : 0;
})();
