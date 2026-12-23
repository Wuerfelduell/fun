/* Startet einen kleinen Server und einen Browser im Handyformat. Aufruf in den anderen Dateien hier. */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const WURZEL = path.join(__dirname, '../..'), ART = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', json: 'application/json', woff2: 'font/woff2' };
module.exports = async (suche = '', w = 360, h = 640) => {
  const srv = http.createServer((a, b) => { let p = path.join(WURZEL, decodeURIComponent(a.url.split('?')[0])); if (p.endsWith('/')) p += 'index.html'; fs.readFile(p, (e, d) => { b.writeHead(e ? 404 : 200, { 'content-type': ART[p.split('.').pop()] || 'text/plain' }); b.end(d); }); }).listen(0);
  const br = await chromium.launch(), cx = await br.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true }), pg = await cx.newPage(), fehler = [];
  pg.setDefaultTimeout(4000); pg.on('pageerror', (e) => fehler.push(e.stack.slice(0, 500))); pg.on('console', (m) => { if (m.type() === 'error') fehler.push(m.text()); });
  await pg.goto(`http://localhost:${srv.address().port}/maler/${suche}`); await pg.waitForTimeout(300); return { pg, fehler, ende: async () => { await br.close(); srv.close(); } };
};
