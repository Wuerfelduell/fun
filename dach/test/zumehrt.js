/* Sturmnacht und Dachgleiche mit 1 bis 6 Leuten zu Ende spielen: node dach/test/zumehrt.js nacht|wette zahl [bildordner] */
const seite = require('./seite'), { spiele } = require('./spieler');
(async () => {
  const [, , was, zahl, bild] = process.argv, n = Number(zahl), { pg, fehler, ende } = await seite(n > 1 ? `?players=${n}` : ''), foto = async (x) => { if (bild) await pg.screenshot({ path: `${bild}/${was}${n}-${x}.png` }); }; let k = 0;
  const breit = () => pg.evaluate(() => [...document.querySelectorAll('#buehne *, #modal *')].filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline' || e.getBoundingClientRect().right > innerWidth + 1).map((e) => `${e.tagName}.${e.className}: ${e.textContent.slice(0, 30)}`).slice(0, 4));
  if (was === 'nacht') {
    await pg.click('#sturm'); if (n < 2) await pg.click('[data-n="1"]'); await foto('start'); await pg.click('#los'); await foto('leute'); await pg.click('#modal .haupt'); await pg.waitForTimeout(300); const ue = new Set();
    for (; k < 400; k++) {
      if (await pg.evaluate(() => !!Hand.jetzt)) { await spiele(pg); continue; } (await breit()).forEach((x) => ue.add(x));
      if (await pg.evaluate(() => !!Sturm.s.ende)) { await pg.waitForSelector('#modal:not([hidden])'); await foto('ende'); console.log(was, n, await pg.evaluate(() => document.querySelector('#modal .inhalt').innerText.replace(/\s+/g, ' ')), await pg.evaluate(() => localStorage.getItem('bande.rings'))); break; }
      const l = await pg.$$eval('[data-t]:not([disabled])', (b) => b.map((x) => x.dataset.t)); if (!l.length) { await pg.waitForTimeout(200); continue; }
      if (k === 12) await foto('mitte'); const t = ['flicken', 'kuebel', 'ziegel', 'plane'].find((x) => l.includes(x)); if (t && Math.random() < 0.8) { await pg.click(`[data-t="${t}"]`); continue; }
      const z = await pg.evaluate(() => { const s = Sturm.s, l2 = Nacht.ziele(s); if (!l2.length) return null; const [x, y] = l2[Math.floor(Math.random() * l2.length)], r = document.querySelector('#dach').getBoundingClientRect(), q = r.width / 360, H = r.height / q, cw = 304 / 6; return [r.left + (28 + (x + 0.5) * cw) * q, r.top + (y < 0 ? H - 40 : 26 + (3.5 - y) * (H - 104) / 4) * q]; });
      if (z && Math.random() < 0.9) await pg.mouse.click(...z); else await pg.click('[data-t="ende"]');
    } console.log('zu breit:', [...ue]);
  } else {
    if (n < 2) await pg.evaluate(() => Wette.start(2)); else await pg.click('#wett'); await foto('start'); await pg.click('#los');
    for (; k < 120; k++) {
      if (await pg.evaluate(() => !!Hand.jetzt)) { if (k === 1) await foto('hand'); if (Math.random() < 0.3 || process.env.EILIG) await pg.evaluate(() => Hand.jetzt.spiel.schluss()); else await spiele(pg); await pg.waitForTimeout(100); continue; }
      if (await pg.evaluate(() => !document.querySelector('#modal').hidden)) { if (k < 5) await foto('punkte'); await pg.click('#modal .haupt'); continue; }
      if (await pg.$('#w')) { await pg.waitForTimeout(900); if (await pg.$('#z')) { await foto('ende'); console.log(was, n, await pg.evaluate(() => `${document.querySelector('#buehne h2').textContent} ${Wette.W.pkt}`), await pg.evaluate(() => localStorage.getItem('bande.rings')), 'zu breit:', await breit()); break; } await foto('stand'); await pg.click('#w'); continue; }
      if (k < 3) await foto('wahl'); await pg.click(`[data-w="${Math.floor(Math.random() * 3)}"]`);
    }
  } if (k > 119 && was === 'wette' || k > 399) console.log(was, n, 'NICHT FERTIG'); console.log(fehler); await ende(); process.exitCode = fehler.length ? 1 : 0;
})();
