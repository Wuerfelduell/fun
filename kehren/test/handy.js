/* Spielt am nachgestellten Handy mit echten Fingern. Braucht Playwright und einen Webserver im Hauptordner:
   python3 -m http.server 8123 &  node kehren/test/handy.js [-1|-3|2..6|pruefung] [Bildordner] [Breite x Höhe] */
const { chromium } = require('playwright'), path = require('path');
const [leute = '2', dir = '/tmp', size = '360x640'] = process.argv.slice(2), [width, height] = size.split('x').map(Number), pruefung = leute === 'pruefung';
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width, height }, hasTouch: true })).newPage(), errs = []; p.setDefaultTimeout(5000); p.on('pageerror', e => { errs.push(e.message); if (errs.length < 3) console.log(e.stack); }); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  const bilder = new Set(), pic = async n => { if (!bilder.has(n)) { bilder.add(n); await p.screenshot({ path: path.join(dir, `k${leute}-${n}.png`) }); } };
  await p.goto('http://localhost:8123/kehren/?players=' + (pruefung ? 1 : Math.max(1, Number(leute)))); await p.waitForTimeout(400);
  if (pruefung) { await p.click('#kAufgaben'); await pic('gitter'); await p.click('[data-nr="1"]'); } else { await p.click(`[data-n="${leute}"]`); await pic('menue'); await p.click('#kLos'); await pic('hilfe'); await p.click('#kHilfeZu'); }
  await p.evaluate(() => { Spiel.tempo = 3; }); const t0 = Date.now(), dran = [], wolken = []; let i = 0;
  const wisch = async (x, y, dx, dy) => { await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x + dx, y + dy, { steps: 6 }); await p.mouse.up(); };
  while (Date.now() - t0 < 150000) {
    const s = await p.evaluate(() => ({ modus: Spiel.modus, phase: Spiel.phase, cur: Spiel.cur, bot: !!Spiel.lenker, karte: document.querySelector('#karte.da') && document.querySelector('#kTitel').textContent, zug: Spiel.zug, y: Spiel.gang && Spiel.gang.y, voll: Spiel.gang && (Spiel.gang.F.ofen + Spiel.gang.luft) / Spiel.gang.F.band[0], wahl: Spiel.wahl, W: innerWidth }));
    if (s.modus === 'ende' || (pruefung && s.karte)) break;
    if (s.karte) { await pic(s.karte === 'Puff!' ? 'puff' : 'karte'); if (s.karte === 'Puff!') wolken.push(s.zug); await p.click('#kWeiter').catch(() => {}); continue; }
    if (s.phase === 'wahl') {
      dran.push(s.cur); await pic('strasse'); await p.mouse.click(await p.evaluate(i => { const h = Bild.haus(i); return h.x + h.w / 2; }, i++ % 4), height * 0.5); await pic('haus'); if (i === 3) await p.click('[data-gold]'); if (i % 2) await p.click('[data-b=stern]');
      const k = await p.$('[data-kehr]:not([disabled])'); if (k && i % 4) await k.click(); else { const r = await p.$('[data-raum]:not([disabled])'); if (r) await r.click(); else if (k) await k.click(); } await pic('start'); continue;
    }
    if (s.phase === 'gang' && !s.bot) { if (s.voll > (i % 5 === 1 ? 9 : 0.95)) { if (pruefung) await p.click('#kRaum'); else await p.click('#kFertig').catch(() => {}); } else { const k = Math.floor(Date.now() / 300) % 2 ? 1 : -1; await wisch(width / 2, height * (0.3), k * 40, 190); if (s.y > 300) await pic('gang'); await wisch(width / 2, height * 0.6, -k * 30, -90); } continue; }
    if (s.phase === 'gang' && s.bot) await pic('bot'); if (s.phase === 'raum') await pic('raum'); await p.waitForTimeout(60);
  }
  await p.waitForTimeout(600); await pic('ende'); const ok = pruefung ? await p.evaluate(() => !!document.querySelector('#karte.da')) : await p.evaluate(() => Spiel.modus === 'ende');
  console.log(leute, size, ok ? 'fertig' : 'HÄNGT', 'Reihenfolge', dran.join(''), 'Wolken', wolken.length, 'Sekunden', Math.round((Date.now() - t0) / 1000), '|', await p.textContent('#kTitel'), '|', await p.textContent('#kText'), '| Fehler', errs.length, errs.slice(0, 3)); await b.close(); process.exitCode = errs.length || !ok ? 1 : 0;
})();
