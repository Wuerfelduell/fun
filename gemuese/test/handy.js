/* Spielt am nachgestellten Handy mit echten Fingerzügen. Webserver im Hauptordner: python3 -m http.server 8099
   node gemuese/test/handy.js [Menschen 1-6] [quer|hoch|klein|kleinquer] [Bildordner] [Tempo] */
const { chromium, devices } = require('playwright'), path = require('path'), { WAFFEN } = require('../welt.js');
const [n = '2', lage = 'quer', dir = '/tmp', tempo = '3'] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch(), c = await b.newContext(lage.startsWith('klein') ? { viewport: lage === 'klein' ? { width: 360, height: 640 } : { width: 640, height: 360 }, hasTouch: true, isMobile: true } : { ...devices[lage === 'quer' ? 'Pixel 7 landscape' : 'Pixel 7'] }), p = await c.newPage(), errs = [], pic = async k => p.screenshot({ path: path.join(dir, `k-${lage}-${n}-${k}.png`) });
  p.on('pageerror', e => errs.push(e.stack)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('http://localhost:8099/gemuese/?players=' + n); await p.waitForTimeout(900); await pic('menue'); await p.tap('#kStart'); await p.evaluate(t => { Spiel.tempo = t; }, Number(tempo));
  const arten = {}; let wuerfe = 0, bilder = new Set(), gelaufen = false; const t0 = Date.now(), einmal = async k => { if (!bilder.has(k)) { bilder.add(k); await pic(k); } }; let zuletzt = 0;
  while (Date.now() - t0 < 75000) {
    const s = await p.evaluate(() => ({ modus: Spiel.modus, mensch: Spiel.mensch, nr: Spiel.zugNr, shots: Spiel.welt.shots.length }));
    if (s.modus === 'ende') { await p.waitForTimeout(1300); await pic('ende'); console.log('Ende:', await p.textContent('#siegtext'), '|', await p.textContent('#siegmehr'), '| Ringe', await p.evaluate(() => localStorage.getItem('bande.rings'))); break; }
    if (s.shots) await einmal('flug' + Math.min(3, wuerfe)); if (s.modus === 'zug' && !s.mensch) { await einmal('bot'); if (!bilder.has('schnell')) { bilder.add('schnell'); await p.tap('#kSchnell'); } };
    if (s.modus !== 'zug' || !s.mensch || s.nr === zuletzt) { await p.waitForTimeout(50); continue; } zuletzt = s.nr; await einmal('zug');
    if (!gelaufen) { gelaufen = true; const x0 = await p.evaluate(() => Spiel.figur.x), k = await p.locator('#kRechts').boundingBox(); await p.mouse.move(k.x + 20, k.y + 20); await p.mouse.down(); await p.waitForTimeout(300); await p.mouse.up(); console.log('gelaufen', (await p.evaluate(() => Spiel.figur.x)) - x0); await p.tap('#kWaffe'); await p.waitForTimeout(400); await pic('waffen'); await p.tap('#kZu'); }
    await p.waitForTimeout(500);
    const plan = await p.evaluate(() => { const w = Spiel.welt, f = Spiel.figur; if (!f) return null; const b = new window.Bot(w, f, 2); b.liste = b.liste.filter(a => a.p.n === 0); while (!b.denke()); const [x, y] = Spiel.aufBild(f.x, f.y); return { ...b.best, sx: x, sy: y, weit: Spiel.weit(), id: b.best.id }; });
    if (!plan || await p.evaluate(() => Spiel.modus !== 'zug')) continue; arten[plan.id] = (arten[plan.id] || 0) + 1;
    await p.tap('#kWaffe'); await p.tap(`.waffe:nth-child(${WAFFEN.findIndex(w => w.id === plan.id) + 1})`);
    if (plan.id === 'regen') { await p.waitForTimeout(700); const x = await p.evaluate(x => Spiel.aufBild(x, 0)[0], plan.x); await p.touchscreen.tap(Math.max(2, x), 200); await einmal('regen'); await p.tap('#kLos'); wuerfe++; continue; }
    await p.waitForTimeout(250); [plan.sx, plan.sy] = await p.evaluate(() => Spiel.aufBild(Spiel.figur.x, Spiel.figur.y));
    const l = 12 + plan.kraft * (plan.weit - 12), ex = plan.sx - Math.cos(plan.winkel) * l, ey = plan.sy - Math.sin(plan.winkel) * l; await p.mouse.move(plan.sx, plan.sy); await p.mouse.down(); await p.mouse.move((plan.sx + ex) / 2, (plan.sy + ey) / 2); await p.mouse.move(ex, ey); await p.waitForTimeout(250); await einmal('ziel'); await p.mouse.up(); wuerfe++;
  }
  const fps = await p.evaluate(() => new Promise(r => { let n = 0; const t = performance.now(), f = () => { n++; performance.now() - t > 1000 ? r(n) : requestAnimationFrame(f); }; f(); }));
  console.log(n, lage, 'Würfe', wuerfe, 'Züge', zuletzt, arten, 'Bilder je s', fps, 'Fehler', errs); await b.close(); process.exitCode = errs.length ? 1 : 0;
})();
