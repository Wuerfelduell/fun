// Spielt ganze Partien in einem simulierten Handy durch, nur mit Tippen.
// Aufruf: node risiko/test/browser.js [Bilderordner]   (braucht Playwright)
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..'), BILDER = process.argv[2];
const TYP = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', woff2: 'font/woff2' };
const srv = http.createServer((q, a) => {
  let p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (p.endsWith(path.sep)) p += 'index.html';
  fs.readFile(p, (e, d) => { a.writeHead(e ? 404 : 200, { 'content-type': TYP[p.split('.').pop()] || 'text/plain' }); a.end(e ? '' : d); });
});
async function partie(b, port, name, w, h, q, vor) {
  const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }), p = await c.newPage(), fehler = [], seen = new Set();
  p.on('pageerror', e => fehler.push(e.message)); p.on('console', m => { if (m.type() === 'error') fehler.push(m.text()); });
  await p.addInitScript(() => { window.TESTLAUF = .02; });
  await p.goto(`http://localhost:${port}/risiko/${q}`); await p.waitForSelector('[data-w=los]');
  for (const v of vor || []) await p.click(v);
  const bild = async n => { if (BILDER && !seen.has(n)) { seen.add(n); await p.waitForTimeout(350); await p.screenshot({ path: path.join(BILDER, `${name}-${n}.png`) }); } };
  await bild('start'); await p.click('[data-w=los]');
  const tap = (q, o) => p.click(q, { timeout: 1500, ...o }).catch(() => {});
  let zuege = 0, t0 = Date.now();
  while (Date.now() - t0 < 55000) {
    const z = await p.evaluate(() => {
      const s = Spiel.s, R = Regeln, da = q => !!document.querySelector(q);
      if (s.phase === 'over') return { over: s.winner, round: s.round, ende: da('#blatt:not([hidden]) [data-b=noch]') };
      if (da('#blatt:not([hidden]) [data-b=tausch]')) return { q: '[data-b=tausch]', n: 'karten' };
      if (da('#blatt:not([hidden]) [data-b=zu]')) return { q: '[data-b=zu]', n: 'karten' };
      if (s.players[s.turn].kind !== 'mensch') return { bot: 1 };
      if (da('[data-a=nach]')) return { q: '[data-a=nach]', n: 'nachziehen' };
      if (s.phase === 'place') {
        if (da('[data-a=karten]') && R.findSet(s.players[s.turn].cards)) return { q: '[data-a=karten]', n: 'setzen-karten' };
        if (da('[data-a=rest]')) return { q: '[data-a=rest]', n: 'rest' };
        if (s.pool) { const f = Bot.place(s)[0]; return { q: `.tok[data-f="${f}"]`, n: 'setzen' }; }
        return { q: '[data-a=angriff]', n: 'gesetzt' };
      }
      if (s.phase === 'attack') {
        if (da('[data-a=sturm]:not([disabled])')) return { q: Math.random() < .3 ? '[data-a=wurf]' : '[data-a=sturm]', n: 'kampf' };
        if (da('[data-a=wurf]')) return { bot: 1 };
        const a = Bot.attack(s); if (a) return { q: `.tok[data-f="${a[0]}"]`, dann: `.tok[data-f="${a[1]}"]`, n: 'ziele' };
        const m = da('[data-a=ziehen]') && Bot.move({ ...s, phase: 'move' }); return m ? { zieh: m } : { q: '[data-a=fertig]', n: 'fertig', zug: 1 };
      }
      return { q: '[data-a=fertig]', zug: 1 };
    });
    if (z.over !== undefined) { if (!z.ende) { await p.waitForTimeout(60); continue; } await bild('ende'); console.log(name, 'Sieger', z.over, 'Runde', z.round, 'Züge', zuege, fehler.length ? 'FEHLER ' + fehler.join(' | ') : 'ohne Fehler'); await c.close(); return !fehler.length; }
    if (z.bot) { await bild('bot'); await p.waitForTimeout(25); continue; }
    if (z.zieh) { await tap('[data-a=ziehen]'); await bild('verschieben'); await tap(`.tok[data-f="${z.zieh[0]}"]`, { force: true }); await tap(`.tok[data-f="${z.zieh[1]}"]`, { force: true }); await bild('schieben'); await tap('[data-a=schieb]'); zuege++; continue; }
    if (z.dann) { if (!(await p.evaluate(q => !!document.querySelector('.feld[transform*="-1.3"]') && document.querySelector(q), z.q))) await tap(z.q, { force: true }); await bild(z.n); await tap(z.dann, { force: true }); continue; }
    await bild(z.n); await tap(z.q, { force: z.q.startsWith('.tok') }); if (z.zug) zuege++;
  }
  console.log(name, 'NICHT FERTIG', JSON.stringify(await p.evaluate(() => ({ phase: Spiel.s.phase, turn: Spiel.s.turn, panel: document.querySelector('#panel').innerText }))), fehler.join(' | ')); await c.close(); return false;
}
(async () => {
  await new Promise(r => srv.listen(0, r)); const port = srv.address().port, b = await chromium.launch();
  const ok = await Promise.all([
    partie(b, port, 'solo', 360, 640, '?players=1'),
    partie(b, port, 'duell', 412, 800, '?players=2', ['[data-w=dreh][data-v=true]']),
    partie(b, port, 'vier', 393, 851, '?players=4', ['[data-w=kurz][data-v=false]']),
    partie(b, port, 'quer', 800, 360, '?players=3', ['[data-w=sitz3][data-v=bot]']),
  ]);
  await b.close(); srv.close(); process.exit(ok.every(Boolean) ? 0 : 1);
})();
