/* Spielt am nachgestellten Handy mit echten Fingerzügen. Braucht Playwright und einen Webserver im Hauptordner:
   python3 -m http.server 8099 &  node billard/test/handy.js [1|bot|2|3|4|5|6] [tour|Tisch] [Bildordner] [Breite×Höhe] */
const { chromium, devices } = require('playwright'), path = require('path');
const T = require('../tische.js'), K = require('../physik.js'), Bot = require('../bot.js');
const [sitz = '2', was = 'tour', dir = '/tmp', mass] = process.argv.slice(2), port = process.env.PORT || 8099;
(async () => {
  const b = await chromium.launch(), g = mass ? { viewport: { width: +mass.split('x')[0], height: +mass.split('x')[1] }, hasTouch: true, isMobile: true } : devices['Pixel 7'];
  const p = await (await b.newContext(g)).newPage(), fehler = []; p.on('pageerror', e => fehler.push(e.message)); p.on('console', m => { if (m.type() === 'error') fehler.push(m.text()); });
  const foto = n => p.screenshot({ path: path.join(dir, `b-${sitz}-${was}-${n}.png`) });
  await p.goto(`http://localhost:${port}/billard/?players=${sitz === 'bot' ? 1 : sitz}`); await p.waitForTimeout(700); await foto('menu');
  if (sitz === 'bot') await p.click('#seats button:nth-child(2)');
  if (was === 'tour') await p.click('#btnTour'); else await p.evaluate(t => Spiel.start([t]), was);
  let stoesse = 0, karten = 0, daneben = 0, jokers = 0, ende = false; const t0 = Date.now(), grenze = Number(process.env.SEK || 100) * 1000;
  while (Date.now() - t0 < grenze) {
    const s = await p.evaluate(() => { const S = Spiel, w = S.welt; return { modus: S.modus, bot: S.leute[S.cur] && S.leute[S.cur].bot, cur: S.cur, rest: S.rest, joker: (S.leute[S.cur] || {}).joker, hand: S.hand, winkel: S.winkel, sicht: S.sicht, w: w && { id: w.def.id, balls: w.balls, satz: w.satz, scheibe: w.scheibe, balken: w.balken, glas: w.glas } }; });
    if (s.modus === 'intro') { await p.touchscreen.tap(180, 330); await p.waitForTimeout(100); continue; }
    if (s.modus === 'card') {
      if (!await p.isVisible('#btnNext')) { await p.waitForTimeout(200); continue; }
      karten++; await p.waitForTimeout(350); await foto('karte'); console.log('Karte:', await p.textContent('#cardTitle'), '|', await p.textContent('#cardText'));
      if (await p.textContent('#btnNext') === 'Nochmal') { ende = true; break; } await p.click('#btnNext'); continue;
    }
    if (s.modus !== 'ziel' || s.bot) { await p.waitForTimeout(80); continue; }
    const w = new K.Welt(T.find(t => t.id === s.w.id)); Object.assign(w, { balls: s.w.balls, satz: s.w.satz, scheibe: s.w.scheibe, balken: s.w.balken, glas: s.w.glas });
    const d = new Bot.Denker(w, s.rest, s.cur, 'schwer', s.hand, s.joker); while (!d.arbeite(500)); const z = d.stoss(), auf = (x, y) => [(x * s.sicht.s + s.sicht.ox) / s.sicht.dpr, (y * s.sicht.s + s.sicht.oy) / s.sicht.dpr];
    let [x, y] = [w.balls[0].x, w.balls[0].y];
    if (z.pos) { await p.mouse.move(...auf(x, y)); await p.mouse.down(); await p.mouse.move(...auf(...z.pos), { steps: 14 }); await p.mouse.up(); const n = await p.evaluate(() => [Spiel.welt.weiss.x, Spiel.welt.weiss.y]); if (Math.hypot(n[0] - x, n[1] - y) < 1 && Math.hypot(z.pos[0] - x, z.pos[1] - y) > 5) fehler.push('Weiße lässt sich nicht legen'); [x, y] = n; }
    if (z.joker) { jokers++; await p.click('#btnJoker'); await p.waitForTimeout(350); if (jokers === 1) await foto('joker'); await p.click(`.joker:nth-child(${s.joker.indexOf(z.joker) + 1})`); await p.waitForTimeout(250); }
    // mit dem Finger um die Weiße drehen
    const r = 150, a0 = s.winkel, cx = Math.cos(a0) * r, cy = Math.sin(a0) * r; await p.mouse.move(...auf(x + cx, y + cy));
    const drin = (q, e) => { const f = auf(q, e); return f[1] > 66 && f[1] < p.viewportSize().height - 118 && f[0] > 2 && f[0] < p.viewportSize().width - 2; };
    let dreh = z.winkel - a0; while (dreh > Math.PI) dreh -= 2 * Math.PI; while (dreh < -Math.PI) dreh += 2 * Math.PI;
    for (const teil of [1, 2]) { const off = [0, 1, 2, 3, 4, 5, 6, 7].map(k => k * Math.PI / 4).find(o => [0, 0.25, 0.5, 0.75, 1].every(u => drin(x + Math.cos(o + dreh / 2 * u) * 60, y + Math.sin(o + dreh / 2 * u) * 60))) ?? 0;
      await p.mouse.move(...auf(x + Math.cos(off) * 60, y + Math.sin(off) * 60)); await p.mouse.down(); if (Math.abs(dreh) < 0.3) await p.waitForTimeout(230); for (let k = 1; k <= 8; k++) await p.mouse.move(...auf(x + Math.cos(off + dreh / 2 * k / 8) * 60, y + Math.sin(off + dreh / 2 * k / 8) * 60)); await p.mouse.up(); }
    const ist = await p.evaluate(() => Spiel.winkel), ab = Math.abs(Math.atan2(Math.sin(ist - z.winkel), Math.cos(ist - z.winkel))); if (ab > 0.05) daneben++;
    const q = await p.locator('#queue').boundingBox(), max = Math.min(200, q.width * 0.66), zug = 8 + z.kraft * (max - 8); await p.mouse.move(q.x + q.width - 20, q.y + 30); await p.mouse.down(); await p.mouse.move(q.x + q.width - 20 - zug, q.y + 30, { steps: 4 });
    if (stoesse % 5 === 0) await foto('stoss' + stoesse); await p.mouse.up(); stoesse++; await p.waitForTimeout(z.joker === 'bombe' ? 420 : 150); if (z.joker) await foto('nach-' + z.joker); await p.mouse.click(...auf(180, 300));
  }
  console.log(sitz, was, 'Karten', karten, 'Stöße', stoesse, 'schlecht gezielt', daneben, 'Joker', jokers, 'Sekunden', Math.round((Date.now() - t0) / 1000), ende ? 'zu Ende' : 'ABGEBROCHEN', 'Fehler', fehler); await b.close(); process.exitCode = fehler.length || !ende ? 1 : 0;
})();
