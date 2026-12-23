/* Denkaufgabe und Akkord mit echten Berührungen: node mauer/test/allein.js [Bildordner] (Webserver wie bei handy.js) */
const { chromium } = require('playwright'), dir = process.argv[2] || '/tmp';
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 360, height: 640 }, hasTouch: true, isMobile: true })).newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); const t = await p.context().newCDPSession(p);
  const f = (type, x, y) => t.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] }), pic = n => p.screenshot({ path: `${dir}/ma-${n}.png` });
  await p.goto('http://localhost:8123/mauer/'); await p.tap('#kAufgaben'); await p.waitForTimeout(300); await pic('liste'); await p.evaluate(() => { Spiel.tempo = 3; });
  for (const nr of [1, 16]) {
    await p.evaluate(i => Spiel.aufgabe(i), nr); const l = await p.evaluate(() => Regeln.loese(Spiel.w, Spiel.vorrat)); let i = 0;
    while (l.length) { const k = await p.evaluate(l => l.findIndex(q => Spiel.w.geht(...q)), l), [x, y, n] = l.splice(k, 1)[0], r = await (await p.$(`#palette [data-p="${n}"]`)).boundingBox(), [X, Y] = await p.evaluate(q => Bild.hin(q[0] + q[2] / 2, q[1] + 0.5), [x, y, n]); await f('touchStart', r.x + 20, r.y + 20); await f('touchMove', X, Y + 80); await f('touchMove', X, Y + 46); if (++i === 12) await pic('aufgabe' + nr); await f('touchEnd'); }
    await p.waitForTimeout(700); console.log('Aufgabe', nr + 1, await p.textContent('#kTitel')); await pic('fertig' + nr);
  }
  await p.evaluate(() => Spiel.aufgabe(5)); for (let i = 0; i < 4; i++) await p.tap('[data-t=hilf]'); const [x, y] = await p.evaluate(() => Bild.hin(0.5, 0.5)); const vor = await p.evaluate(() => Spiel.folge.length); await p.touchscreen.tap(x, y); console.log('Tipps gelegt', vor, 'nach Antippen', await p.evaluate(() => Spiel.folge.length));
  await p.tap('#kPause'); await pic('pause'); await p.tap('#kMenue'); await p.tap('#kAkkord'); await p.evaluate(() => { Spiel.tempo = 1; }); const ende = Date.now() + 25000; let n = 0;
  while (Date.now() < ende) { const s = await p.evaluate(() => Spiel.modus === 'ende' ? 'ende' : Spiel.phase === 'klopf' && Spiel.klopf && !Spiel.klopf.fertig && Spiel.klopf.frei > 0); if (s === 'ende') break; if (!s) { await p.waitForTimeout(30); continue; } await p.waitForTimeout(n ? 250 : 700); await f('touchStart', 180, 300); await p.waitForTimeout(360 + Math.random() * 200); if (++n === 1) await pic('akkord'); await f('touchEnd'); await p.waitForTimeout(60); }
  await p.waitForTimeout(500); await pic('akkordende'); console.log(await p.textContent('#kTitel'), 'Fehler', errs); await b.close(); process.exitCode = errs.length ? 1 : 0;
})();
