/* node geruest/test/handy.js 3 /tmp        ganze Partie zu dritt mit Fingern (1 = gegen die Computer)
   node geruest/test/handy.js a4 /tmp 2     Auftrag Nummer 4 zu zweit: erst umwerfen, dann richtig bauen
   MAL=1 schaltet den Zeitraffer aus, BREIT=640 HOCH=360 prüft quer, DPR=2 macht scharfe Bilder */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), { Regeln: R } = require('../regeln.js');
const W = path.join(__dirname, '../..'), ART = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', json: 'application/json', woff2: 'font/woff2' }, was = process.argv[2] || '3', ziel = process.argv[3] || '/tmp', b0 = +process.env.BREIT || 360, h0 = +process.env.HOCH || 640;
(async () => {
  const srv = http.createServer((a, b) => { let p = path.join(W, decodeURIComponent(a.url.split('?')[0])); if (p.endsWith('/')) p += 'index.html'; fs.readFile(p, (e, d) => { b.writeHead(e ? 404 : 200, { 'content-type': ART[p.split('.').pop()] || 'text/plain' }); b.end(d); }); }).listen(0);
  const br = await chromium.launch(), cx = await br.newContext({ viewport: { width: b0, height: h0 }, deviceScaleFactor: +process.env.DPR || 1, hasTouch: true, isMobile: true }), pg = await cx.newPage(), fehler = [], auftrag = was[0] === 'a', n = auftrag ? +process.argv[4] || 1 : +was; let nr = 0;
  const ende = async (x) => { if (x) console.log(x); console.log(was, 'Bilder', nr, 'Fehler', fehler.length, fehler.slice(0, 4).join('\n')); await br.close(); srv.close(); process.exit(fehler.length || x ? 1 : 0); };
  process.on('unhandledRejection', (e) => ende(e.message)); pg.setDefaultTimeout(6000); pg.on('pageerror', (e) => fehler.push(e.stack.slice(0, 400))); pg.on('console', (m) => { if (m.type() === 'error') fehler.push(m.text()); });
  const foto = (x) => pg.screenshot({ path: `${ziel}/${was}-${String(nr++).padStart(2, '0')}-${x}.png` }), cdp = await cx.newCDPSession(pg);
  const finger = async (a, b) => { const f = (t, p) => cdp.send('Input.dispatchTouchEvent', { type: t, touchPoints: p ? [{ x: p[0], y: p[1] }] : [] }); await f('touchStart', a); if (b) for (let i = 1; i <= 6; i++) await f('touchMove', [a[0] + (b[0] - a[0]) * i / 6, a[1] + (b[1] - a[1]) * i / 6]); await f('touchEnd'); };
  const eng = async (wo) => { const u = await pg.evaluate(() => [...document.querySelectorAll('#unten button, #unten span, #kopf .platz, .tafel b, .bogen button, .bogen li span, .bogen h2')].filter((e) => { const r = e.getBoundingClientRect(); return e.scrollWidth > e.clientWidth + 1 || r.right > innerWidth + 1 || (!e.closest('.bogen') && r.bottom > innerHeight + 1); }).map((e) => e.textContent.trim().slice(0, 30))); if (u.length) console.log('ZU ENG', wo, u.join(' | ')); };
  const mitte = (id) => pg.evaluate((i) => { const p = Stange.G.P ? Stange.G.P.teile.find((q) => q.id === i) : Stange.G.alle.find((q) => q.id === i), q = Buehne.punkte(p), r = document.getElementById('bild').getBoundingClientRect(), a = q[0], b = q[q.length - 1], f = p.t === 'D' ? 0.3 : p.t === 'S' ? 0.25 : 0.5; return [r.left + a[0] + (b[0] - a[0]) * f, r.top + a[1] + (b[1] - a[1]) * f]; }, id);
  const tempo = (m) => pg.evaluate((x) => { Buehne.mal = x; }, m), MAL = +process.env.MAL || 6;
  await pg.goto(`http://localhost:${srv.address().port}/geruest/?players=${n}`); await pg.waitForTimeout(600); await foto('menue'); await eng('menue'); await tempo(MAL);
  if (auftrag) {
    const i = +was.slice(1), soll = process.argv[5].split(' ').map((s) => { const m = s.match(/^([SBGDA])(k?)(\d)(\d)(.?)$/); return { z: m[2] ? 'P' : m[1], t: m[1], kurz: !!m[2], x: +m[3], e: +m[4], d: m[5] === '/' ? 1 : m[5] ? -1 : 0 }; });
    await pg.tap('#kBau'); await pg.waitForTimeout(300); await foto('liste'); await eng('liste'); await pg.evaluate((k) => Stange.auftrag(k), i); await pg.waitForTimeout(200); await foto('leer');
    const setz = async (l) => { for (const s of l) { await pg.tap(`[data-z=${s.z}]`); const id = await pg.evaluate((q) => Stange.G.alle.find((p) => p.t === q.t && p.x === q.x && p.e === q.e && !!p.kurz === q.kurz && (q.t !== 'D' || p.d > 0)).id, s), m = await mitte(id); await finger(m); if (s.d < 0) await finger(m); } };
    const pflicht = soll.filter((s) => s.t !== 'D' && s.t !== 'A'), rest = soll.filter((s) => !pflicht.includes(s)); await setz(pflicht); await pg.waitForTimeout(150); await foto('bau'); await eng('bau');
    await pg.tap('#kAbnahme'); await tempo(1.5); await pg.waitForTimeout(1000); await foto('abnahme'); await tempo(MAL); await pg.waitForSelector('.bogen'); await pg.waitForTimeout(300); await foto('ergebnis'); await eng('ergebnis');
    if (await pg.$('.bogen .sterne')) return ende('hielt schon ohne Diagonalen und Anker'); await pg.tap('#kLos'); await setz(rest); const falsch = await pg.evaluate((k) => Auftraege.kosten(Stange.G.teile) - k, soll.reduce((s, p) => s + R.wert(p), 0)); if (falsch) return ende('Bau stimmt nicht: ' + falsch);
    await foto('fertig'); await pg.tap('#kAbnahme'); await pg.waitForSelector('.bogen', { timeout: 15000 }); await pg.waitForTimeout(300); await foto('sterne'); await eng('sterne'); if (!(await pg.$('.bogen .sterne .an'))) return ende('keine Sterne'); return ende();
  }
  await pg.tap('#kAb'); let zuege = 0, bilder = 0, pfiff = 0; const z = R.zufall(+process.env.SAAT || 4);
  for (let k = 0; k < 4000; k++) {
    const s = await pg.evaluate(() => ({ ph: Stange.G.phase, blatt: !document.getElementById('blatt').hidden, ende: !!document.getElementById('kMenue') }));
    if (s.blatt) { await pg.waitForTimeout(300); await foto('ergebnis'); await eng('ergebnis'); if (s.ende) break; await pg.tap('#kLos'); await pg.waitForTimeout(150); continue; }
    if (s.ph !== 'zieh') { if (s.ph === 'laeuft' && await pg.evaluate(() => Buehne.B.koerper.length > 8) && bilder < 30) { bilder += 5; await tempo(1); await foto('sturz'); await tempo(MAL); } await pg.waitForTimeout(40); continue; }
    const P = await pg.evaluate(() => JSON.parse(JSON.stringify(Stange.G.P)));
    if (zuege === 1 && !pfiff++) { await pg.tap('#kPfiff'); await pg.waitForTimeout(100); await foto('pfiff'); const w = await pg.evaluate(() => { const o = Buehne.B.wahl[0], f = Buehne.feld(o.x, o.e), r = document.getElementById('bild').getBoundingClientRect(); return [r.left + f[0], r.top + f[1] - 22]; }); await finger(w); continue; }
    if (zuege === 2) { await pg.tap('#kAkkord'); }
    P.staerke = 1; let d = R.denk(P, z); if (d.jause) { await pg.tap('#kJause'); await pg.waitForTimeout(80); continue; }
    const m = await mitte(d.id); await finger(m); for (let v = 0; v < 6 && await pg.evaluate((i) => !Stange.G.sel || Stange.G.sel.id !== i, d.id); v++) await finger(m);
    if (await pg.evaluate((i) => !Stange.G.sel || Stange.G.sel.id !== i, d.id)) { const p = P.teile.find((q) => q.id === d.id); console.log('nicht getroffen', JSON.stringify(p)); await pg.evaluate((i) => { Stange.waehle(Stange.G.P.teile.find((q) => q.id === i)); Stange.tafel(); }, d.id); }
    if (zuege < 3 || zuege === 14) { await pg.waitForTimeout(120); await foto('gewaehlt'); await eng('gewaehlt'); }
    if (zuege % 2) await pg.tap('#kZieh'); else await finger(m, [m[0] + (m[0] > b0 / 2 ? -150 : 150), m[1] + 20]);
    await pg.waitForTimeout(60); if (await pg.evaluate(() => Stange.G.phase === 'zieh' && Stange.G.sel)) console.log('Ziehen ging nicht', zuege); zuege++;
  }
  console.log('Züge mit Finger', zuege, 'Ringe', await pg.evaluate(() => localStorage.getItem('bande.rings'))); await ende();
})();
