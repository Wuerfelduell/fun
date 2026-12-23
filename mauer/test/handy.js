/* Spielt am nachgestellten Handy mit echten Fingern. Braucht Playwright und einen Webserver im Hauptordner:
   python3 -m http.server 8123 &  node mauer/test/handy.js [1|-3|2..6] [garten|haus|burg] [Bildordner] [Breite x Höhe] */
const { chromium } = require('playwright'), path = require('path'), Bot = require('../bot.js'), { Wand } = require('../regeln.js');
const [leute = '2', wand = 'garten', dir = '/tmp', size = '360x640'] = process.argv.slice(2), [width, height] = size.split('x').map(Number);
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width, height }, hasTouch: true })).newPage(), errs = []; p.setDefaultTimeout(5000); p.on('pageerror', e => { errs.push(e.message); if (errs.length < 3) console.log(e.stack); }); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  const pic = n => p.screenshot({ path: path.join(dir, `m${leute}-${n}.png`) });
  await p.goto('http://localhost:8123/mauer/?players=' + Math.max(1, Number(leute))); await p.waitForTimeout(500); await p.click(`[data-n="${leute}"]`); await p.click(`[data-w=${wand}]`); await pic('menue'); await p.click('#kLos'); await pic('hilfe'); await p.click('#kHilfeZu'); await p.evaluate(() => { Spiel.tempo = 3; });
  const t0 = Date.now(); let z = 0, dran = [], klopfer = 0;
  while (Date.now() - t0 < 110000) {
    const s = await p.evaluate(() => ({ phase: Spiel.phase, modus: Spiel.modus, cur: Spiel.cur, bot: Spiel.cur >= 0 && Spiel.sp[Spiel.cur].bot, pal: Spiel.pal, w: Spiel.w && { g: Spiel.w.g, c: Spiel.w.c, st: Spiel.w.st, W: Spiel.w.W, H: Spiel.w.H, u: Spiel.w.u }, k: Spiel.klopf && !Spiel.klopf.fertig && { b: Spiel.klopf.b, frei: Spiel.klopf.frei }, zeug: Spiel.cur >= 0 && Spiel.sp[Spiel.cur].zeug, weg: Spiel.zeugWeg }));
    if (s.modus === 'ende') break;
    if (s.phase === 'wahl') {
      const w = Object.assign(Object.create(Wand.prototype), s.w), q = Bot.zug(w, s.pal, 'mittel'); z++; dran.push(s.cur);
      if (s.zeug.length && !s.weg) { const k = await p.$('#zeug button:not([disabled])'); if (k) { await k.click(); if (await p.evaluate(() => Spiel.zeugAn)) { await pic('samen'); const [x, y] = await p.evaluate(() => { const b = Spiel.w.st.find(b => b.p >= 0 && b.p !== Spiel.cur); return Bild.hin(b.x + b.n / 2, b.y + 0.5); }); await p.mouse.click(x, y); } } }
      const k = await p.$(`#palette [data-p="${q.slot}"]`), r = await k.boundingBox(); await p.mouse.move(r.x + r.width / 2, r.y + 20); await p.mouse.down();
      const [x, y] = await p.evaluate(q => Bild.hin(q.x + q.n / 2 + q.ab / 2, q.y + 0.5), q); await p.mouse.move(x, y + 90); if (z === 9) await pic('ziehen0'); await p.mouse.move(x, y + 46); await p.mouse.up(); if (z === 9 || z === 16) await pic('ziehen' + z);
      for (let i = 0; i < q.ab; i++) await p.click('[data-t=ab]'); if (q.ab) await p.mouse.click(Math.min(x, width - 12), y); await p.click('[data-t=setz]').catch(async e => { await pic('hängt'); console.log(JSON.stringify(q), await p.evaluate(() => JSON.stringify([Spiel.phase, Spiel.wahl, Spiel.len, Spiel.ab, Spiel.orte, !!Spiel.druck, !!Spiel.zug, Spiel.plane, Spiel.pal]))); throw e; }); await p.waitForTimeout(260); if (z === 9) await pic('klopf'); continue;
    }
    if (s.phase === 'klopf' && s.k && s.k.frei) {
      const [stelle, mm] = Bot.schlaege(s.k.b, 'mittel', 1)[0] || []; if (stelle == null) { await p.click('[data-t=passt]'); continue; } klopfer++;
      const [x, y] = await p.evaluate(([b, q]) => Bild.hin(b.x + b.n * (q + 1) / 2, b.y - 0.6), [s.k.b, stelle]); await p.mouse.move(x, y); await p.mouse.down(); await p.evaluate(mm => new Promise(r => { const f = () => Spiel.klopf && Spiel.klopf.hub >= mm - 0.4 ? r() : requestAnimationFrame(f); f(); }), mm); if (klopfer === 14) await pic('hammer'); await p.mouse.up(); await p.waitForTimeout(80); continue;
    }
    await p.waitForTimeout(40); if (z === 20) { z++; await pic('mitte'); }
  }
  await p.waitForTimeout(1200); await pic('ende'); console.log(leute, wand, 'Züge', z, dran.join(''), 'Sekunden', Math.round((Date.now() - t0) / 1000), '|', await p.textContent('#kTitel'), '|', await p.textContent('#kText'), '|', await p.textContent('#kExtra'), '| Fehler', errs);
  const ok = await p.evaluate(() => Spiel.modus === 'ende'); await b.close(); process.exitCode = errs.length || !ok ? 1 : 0;
})();
