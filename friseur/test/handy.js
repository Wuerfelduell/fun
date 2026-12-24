/* node friseur/test/handy.js 3 /tmp        ganze Partie zu dritt mit Fingern (1 = gegen die Computer)
   node friseur/test/handy.js s2 /tmp 4     Salonkunde Nummer 2 zu viert   · Bilder landen im angegebenen Ordner
   MAL=1 schaltet den Zeitraffer aus, BREIT=640 HOCH=360 prüft quer */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const { Haar } = require('../haar.js'), { Regeln } = require('../regeln.js');
const fehlerliste = [], W = path.join(__dirname, '../..'), ART = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', json: 'application/json', woff2: 'font/woff2' }, was = process.argv[2] || '3', ziel = process.argv[3] || '/tmp', b0 = +process.env.BREIT || 360, h0 = +process.env.HOCH || 640;
(async () => { process.on('unhandledRejection', (e) => { console.log(e.message, fehlerliste.join('\n')); process.exit(1); });
  const srv = http.createServer((a, b) => { let p = path.join(W, decodeURIComponent(a.url.split('?')[0])); if (p.endsWith('/')) p += 'index.html'; fs.readFile(p, (e, d) => { b.writeHead(e ? 404 : 200, { 'content-type': ART[p.split('.').pop()] || 'text/plain' }); b.end(d); }); }).listen(0);
  const br = await chromium.launch(), cx = await br.newContext({ viewport: { width: b0, height: h0 }, deviceScaleFactor: +process.env.DPR || 1, hasTouch: true, isMobile: true }), pg = await cx.newPage(), fehler = fehlerliste, salon = was[0] === 's', n = salon ? +process.argv[4] || 1 : +was; let nr = 0;
  pg.setDefaultTimeout(6000); pg.on('pageerror', (e) => fehler.push(e.stack.slice(0, 400))); pg.on('console', (m) => { if (m.type() === 'error') fehler.push(m.text()); });
  const foto = (x) => pg.screenshot({ path: `${ziel}/${was}-${String(nr++).padStart(2, '0')}-${x}.png` }), cdp = await cx.newCDPSession(pg), z = Haar.zufall(3);
  const wisch = async (a, b) => { const f = (t, p) => cdp.send('Input.dispatchTouchEvent', { type: t, touchPoints: p ? [{ x: p[0], y: p[1] }] : [] }); await f('touchStart', a); for (let i = 1; i <= 5; i++) await f('touchMove', [a[0] + (b[0] - a[0]) * i / 5, a[1] + (b[1] - a[1]) * i / 5]); await f('touchEnd'); };
  const ueberlauf = async (wo) => { const u = await pg.evaluate(() => [...document.querySelectorAll('#unten button, #kopf .platz span, .hinweis')].filter((e) => e.scrollWidth > e.clientWidth + 1 || e.getBoundingClientRect().bottom > innerHeight + 1).map((e) => e.textContent.trim().slice(0, 30))); if (u.length) console.log('ZU BREIT/TIEF', wo, u.join(' | ')); };
  await pg.goto(`http://localhost:${srv.address().port}/friseur/?players=${n}`); await pg.waitForTimeout(500); await pg.evaluate((m) => { Kahl.mal = m; }, +process.env.MAL || 5); await foto('menue'); await ueberlauf('menue');
  if (salon) { await pg.evaluate(() => { for (const k of Kunden) Kahl.SP.sterne[k.id] = 1; }); await pg.tap('#kA'); await pg.waitForTimeout(700); await foto('liste'); await pg.locator('.karte').nth(+was.slice(1)).tap(); } else await pg.tap('#kS');
  let bilder = 0, probe = 0;
  for (let i = 0; i < 1500; i++) {
    const s = await pg.evaluate(() => ({ ph: Kahl.G.phase, bot: Kahl.G.bot, art: Kahl.G.art, los: !!document.querySelector('#kLos'), nein: !!document.querySelector('#kNo'), trocken: Kahl.G.trocken, rest: Kahl.G.rest }));
    if (s.nein) { await pg.waitForTimeout(300); await foto('sieg'); await ueberlauf('sieg'); break; }
    if (s.ph === 'ergebnis' && s.art === 'salon') { await pg.waitForTimeout(300); await foto('ergebnis'); await ueberlauf('ergebnis'); break; }
    if (s.ph === 'ergebnis') { await pg.waitForTimeout(250); await foto('ergebnis'); await ueberlauf('ergebnis'); await pg.tap('#kLos'); await pg.waitForTimeout(100); continue; }
    if (s.ph === 'auftritt') { if (bilder++ < 2) { await pg.waitForTimeout(200); await foto('auftritt'); await ueberlauf('auftritt'); } await pg.tap('#kLos'); continue; }
    if (s.ph === 'foehn') { if (bilder++ < 9) { await pg.waitForTimeout(150); await foto('foehn'); } }
    if (s.ph !== 'ziel' || s.bot) { await pg.waitForTimeout(60); continue; }
    const st = await pg.evaluate(() => ({ st: Kahl.G.kopf.st.map((x) => Object.assign({}, x)), w: Kahl.G.kopf.w, m: Kahl.mitte(), dran: Kahl.G.art === 'streit' ? Kahl.G.P.dran : 0, ma: !!document.querySelector('[data-t=maschine]:not([disabled])') }));
    const d = Regeln.denk({ st: st.st, w: st.w }, st.dran, salon ? 9 : 2, z, st.ma), r = await pg.evaluate(() => { const q = document.getElementById('bild').getBoundingClientRect(); return [q.left, q.top]; });
    if (salon && d.v < 0.6) { await pg.tap('#kF'); await pg.waitForTimeout(200); continue; }
    if (!d.a) { d.a = [60, 200]; d.b = [110, 200]; }
    if (!salon && probe < 3) { const t = ['probe', 'wuchs', 'hicks'][probe++]; await pg.tap(`[data-t=${t}]`); if (t !== 'hicks') { await wisch([r[0] + st.m[0] + d.a[0] * st.m[2], r[1] + st.m[1] + d.a[1] * st.m[2]], [r[0] + st.m[0] + d.b[0] * st.m[2], r[1] + st.m[1] + d.b[1] * st.m[2]]); await foto(t); await ueberlauf(t); await pg.tap('#kSchnipp'); await pg.waitForTimeout(800); await foto(t + '2'); } }
    if (d.maschine) { await pg.tap('[data-t=maschine]'); await pg.locator('.auf button').nth(Haar.MASCHINE.indexOf(d.auf)).tap(); }
    const p = await pg.evaluate(() => Kahl.pose()), y = async (q) => { const w = await pg.evaluate(([a, b]) => Kahl.ausKopf(a, b), [q, p]); return [Math.max(2, Math.min(b0 - 2, r[0] + st.m[0] + w[0] * st.m[2])), Math.max(r[1] + 2, r[1] + st.m[1] + w[1] * st.m[2])]; }; await wisch(await y(d.a), await y(d.b)); if (bilder++ < 9) { await foto('zielen'); await ueberlauf('zielen'); } await pg.tap('#kSchnipp'); if (bilder < 6) { await pg.waitForTimeout(40); await foto('schnitt'); } await pg.waitForTimeout(100);
  }
  console.log(was, 'Bilder', nr, 'Fehler', fehler.length, fehler.slice(0, 4).join('\n')); await br.close(); srv.close();
})();
