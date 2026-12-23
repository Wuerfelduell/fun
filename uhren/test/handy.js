/* Spielt am nachgestellten Handy. Braucht Playwright und einen Webserver im Hauptordner:
   python3 -m http.server 8123 &  node uhren/test/handy.js [-1|-3|2..6|a1..a30|g-1|g2..g6] [Bildordner] [Breite x Höhe] */
const { chromium } = require('playwright'), path = require('path'), R = require('../regeln.js'), AUFG = require('../aufgaben.js');
const [was = '2', dir = '/tmp', size = '360x640'] = process.argv.slice(2), [width, height] = size.split('x').map(Number), gang = was[0] === 'g', auf = was[0] === 'a', leute = gang ? was.slice(1) : auf ? '1' : was;
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width, height }, hasTouch: true, deviceScaleFactor: process.env.SCHARF ? 2 : 1 })).newPage(), errs = []; p.setDefaultTimeout(6000); p.on('pageerror', e => { errs.push(e.message); if (errs.length < 3) console.log(e.stack); }); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  const bilder = new Set(), pic = async n => { if (!bilder.has(n)) { bilder.add(n); await p.screenshot({ path: path.join(dir, `u${was}-${n}.png`) }); } };
  await p.goto('http://localhost:8123/uhren/?players=' + Math.max(1, Number(leute))); await p.waitForTimeout(400); const t0 = Date.now(), lang = () => Date.now() - t0 < 170000; let info = '';
  const ort = id => p.evaluate(i => { const o = Bild.ort(i); return [o.x, o.y]; }, id);
  if (auf) {
    await p.click('#kAufgaben'); await pic('liste'); const nr = Number(was.slice(1)) - 1; await p.click(`[data-nr="${nr}"]`); await p.waitForTimeout(200); await pic('leer'); const { loesen } = require('./loesen.js'), f = loesen(AUFG[nr], 400);
    await p.mouse.click(...await ort(f[0][0])); await p.click('[data-auf]'); await p.waitForFunction(() => Spiel.phase === 'befund'); await pic('befund'); await p.click('[data-auf]'); await p.click('[data-leer]');
    for (const [id, t] of f) { await p.click(`[data-t=${t === R.RAD ? 'rad' : 'trieb'}]`); await p.mouse.click(...await ort(id)); } await pic('gebaut'); await p.click('[data-auf]'); await p.waitForTimeout(1500); await pic('laeuft'); await p.waitForSelector('#karte.da', { timeout: 15000 }); await pic('ende'); info = await p.evaluate(() => JSON.stringify(Spiel.P.sterne));
  } else {
    await p.click(`[data-n="${leute}"]`); await pic('menue'); await p.click(gang ? '#kGang' : '#kLos'); await pic('hilfe'); await p.click('#kHilfeZu'); await p.evaluate(() => { Spiel.tempo = 3; }); const dran = [], stat = { hand: 0, weg: 0 };
    while (lang()) {
      const s = await p.evaluate(() => ({ modus: Spiel.modus, phase: Spiel.phase, cur: Spiel.cur, bot: Spiel.sp[Spiel.cur].bot, karte: !!document.querySelector('#karte.da'), probe: !!Spiel.probe, gesetzt: Spiel.gesetzt, zug: Spiel.zug, titel: document.querySelector('#kTitel').textContent }));
      if (s.modus === 'ende') break; if (s.karte) { await pic(gang ? (s.titel.includes('dran') ? 'dran' : s.titel.includes('fertig') ? 'zwischen' : 'uhr') : 'zwischen'); await p.click('#kWeiter'); continue; }
      if (gang) {
        if (s.phase !== 'mess') { await p.waitForTimeout(50); continue; } dran.push(s.cur);
        const mag = await p.evaluate(() => Gangspiel.Z.u.magnet); await p.waitForTimeout(900); await pic('start'); if (mag) { await pic('magnet'); await p.click('#gMag'); }
        for (const [id, k, z] of [['hY', 'y', 'y0'], ['hX', 'x', 'x0'], ['hX', 'x', 'x0']]) { const b = await (await p.$('#' + id)).boundingBox(), d = await p.evaluate(([k, z]) => (Gangspiel.Z.u[z] - Gangspiel.Z.u[k]) * 260, [k, z]); if (Math.abs(d) < 5) continue; const x = b.x + b.width / 2 - d / 2; await p.mouse.move(x, b.y + 30); await p.mouse.down(); await p.mouse.move(x + d * 0.6, b.y + 30, { steps: 4 }); await pic('griff'); await p.mouse.move(x + d + Math.sign(d) * 3, b.y + 30, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(450); }
        if (await p.isVisible('#gUm')) await p.click('#gUm'); await p.waitForTimeout(900); await pic('fertig'); await p.click('#gAb'); continue;
      }
      if (s.probe) { await pic('hand'); stat.hand++; const gut = Math.random() < 0.8; await p.evaluate(gut => new Promise(ok => { const f = () => { const q = Spiel.probe; if (!q) return ok(); const a = Math.sin(q.t * Math.PI * 2 / q.dauer) * 70 * Math.PI / 180, drin = Math.abs(a - q.mitte) < q.breit * 0.4; if (q.alt > 0.4 && drin === gut) { document.querySelector('#hand').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); return ok(); } requestAnimationFrame(f); }; f(); }), gut); if (!gut) { stat.weg++; await p.waitForTimeout(330); await pic('weg'); } await p.waitForTimeout(330); continue; }
      if (s.phase === 'wahl' && !s.bot) {
        if (!s.gesetzt) { dran.push(s.cur); await pic('zug'); if (s.zug > 5) await pic('mitte'); }
        const plan = await p.evaluate(() => { const S = Spiel, q = Regeln.botZug(S.G, S.cur, S.sp, 'mittel', Math.random, S.zug ? 5 : 1); if (S.gesetzt && !(q.plus > 0)) return null; if (!S.gesetzt && S.sp[S.cur].pinzette && S.zug > 6 && Regeln.greifbar(S.G).length && Math.random() < 0.15) return { pinz: Regeln.greifbar(S.G)[0] }; return q.zug[0] || null; });
        if (!plan) { await p.click('[data-fertig]'); continue; }
        if (plan.pinz !== undefined) { await p.click('[data-t=pinzette]'); await p.waitForTimeout(100); await pic('pinzette'); await p.mouse.click(...await ort(plan.pinz)); } else { await p.click(`[data-t=${plan.rubin ? 'rubin' : plan.t === R.RAD ? 'rad' : 'trieb'}]`); await p.mouse.click(...await ort(plan.id)); await pic('geist'); }
        if (dran.length === 9) { await p.click('[data-lupe]'); await p.waitForTimeout(100); await pic('lupe'); await p.click('[data-lupe]'); } await p.click('[data-setz]'); continue;
      }
      if (await p.evaluate(() => !!Spiel.weg && Spiel.wegT > 1)) await pic('kraftweg'); if (await p.evaluate(() => !!Spiel.klemmt)) await pic('klemmt'); await p.waitForTimeout(40);
    }
    await p.waitForTimeout(300); await pic('ende'); if (await p.evaluate(() => Spiel.modus !== 'ende')) errs.push('HÄNGT'); info = `Reihenfolge ${dran.join('')} ${JSON.stringify(stat)} ${await p.textContent('#kTitel')} | ${await p.evaluate(() => Spiel.sp.map(q => q.p).join('/'))}`;
  }
  console.log(was, size, info, 'Sekunden', Math.round((Date.now() - t0) / 1000), '| Fehler', errs.length, errs.slice(0, 3)); await b.close(); process.exitCode = errs.length ? 1 : 0;
})();
