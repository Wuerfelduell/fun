/* node topf/test/browser.js <was> [Ordner für Bilder]: spielt am simulierten Handy mit echten Fingerbewegungen
   was: 1 bis 6 = ganze Partie Scherbengericht mit so vielen Menschen (1 = gegen Computer) · a1 bis a6 = Aufträge zu so vielen
   BREIT=640 HOCH=360 prüft quer, NR=17 wählt den Auftrag */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const { Topf: T } = require('../topf.js'), { Regeln: R } = require('../regeln.js'), { Auftraege: A } = require('../auftraege.js');
const W = path.join(__dirname, '../..'), ART = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', woff2: 'font/woff2' };
const was = process.argv[2] || '3', ziel = process.argv[3] || '/tmp', b0 = +process.env.BREIT || 360, h0 = +process.env.HOCH || 640, auf = was[0] === 'a', n = +was.replace('a', '');
(async () => {
  const srv = http.createServer((a, b) => { let p = path.join(W, decodeURIComponent(a.url.split('?')[0])); if (p.endsWith('/')) p += 'index.html'; fs.readFile(p, (e, d) => { b.writeHead(e ? 404 : 200, { 'content-type': ART[p.split('.').pop()] || 'text/plain' }); b.end(d); }); }).listen(0);
  const br = await chromium.launch(), cx = await br.newContext({ viewport: { width: b0, height: h0 }, deviceScaleFactor: +process.env.DPR || 1, hasTouch: true, isMobile: true }), pg = await cx.newPage(), fehler = [], eng = new Set(), z = T.zufall(n + 40);
  pg.setDefaultTimeout(8000); pg.on('pageerror', (e) => fehler.push(e.stack.slice(0, 400))); pg.on('console', (m) => { if (m.type() === 'error') fehler.push(m.text()); });
  let nr = 0; const foto = (x) => pg.screenshot({ path: `${ziel}/${was}-${String(nr++).padStart(2, '0')}-${x}.png` }), cdp = await cx.newCDPSession(pg);
  const passt = async (wo) => { for (const x of await pg.evaluate(() => [...document.querySelectorAll('button, #unten p, .platz, .auftrag b, .stand span, #zettel span')].filter((e) => e.offsetParent && (e.scrollWidth > e.clientWidth + 1 || (!e.closest('.seite, #start') && e.getBoundingClientRect().bottom > innerHeight + 1))).map((e) => e.textContent.trim().slice(0, 30)))) eng.add(wo + ': ' + x); };
  const finger = (t, p) => cdp.send('Input.dispatchTouchEvent', { type: t, touchPoints: p ? [{ x: p[0], y: p[1] }] : [] });
  const lage = () => pg.evaluate(() => { const r = document.getElementById('bild').getBoundingClientRect(), G = Ts.G; return { ph: G.phase, art: G.art, blatt: !document.getElementById('blatt').hidden, b1: (document.querySelector('.seite .haupt') || {}).textContent, dran: G.art === 'gericht' ? G.P.dran : G.dran, bot: G.art === 'gericht' && G.P.leute[G.P.dran].bot, P: G.P, t: G.t, hand: G.hand, sperre: G.sperre > G.zeit, m: G.m, x: r.left + Ts.mitte(), y: r.top + Ts.boden(), rest: G.rest, passt: G.passt, not: G.not }; });
  async function griff(s, g) { // Ring k greifen und in Richtung (dr, dz) ziehen
    let h = 0; for (let i = 0; i < g.k; i++) h += s.t.h[i]; h += s.t.h[g.k] / 2;
    const a = [Math.max(4, s.x - T.aussen(s.t, g.k) * s.m), s.y - h * s.m], f = s.m * 2.1 * (g.weg + 0.01);
    await finger('touchStart', a); for (let i = 1; i <= 4; i++) await finger('touchMove', [Math.max(1, a[0] - g.dr * f * i / 4), a[1] - g.dz * f * i / 4]);
    await pg.waitForTimeout(110); if (nr < 14) { await foto('griff'); await passt('griff'); } await pg.waitForTimeout(140); await finger('touchEnd');
  }
  await pg.goto(`http://localhost:${srv.address().port}/topf/?players=${n}`); await pg.waitForTimeout(500); await foto('menue'); await passt('menue');
  await pg.evaluate(() => { Ts.mal = 5; });
  if (auf) { await pg.evaluate(() => { for (let i = 0; i < 24; i++) if (i % 3) Ts.S.sterne[i] = i % 3; }); await pg.tap('#mA'); await pg.waitForTimeout(200); await foto('regal'); await passt('regal'); await pg.tap('#f' + (process.env.NR || 6)); } else await pg.tap('#mG');
  let ende = '', fertig = 0, zuege = 0; const t0 = Date.now();
  while (Date.now() - t0 < 100000) {
    const s = await lage();
    if (s.blatt) {
      await pg.waitForTimeout(80); if (nr < 26) await foto('blatt'); await passt('blatt'); fertig++;
      if (auf) { ende = `${s.b1} | passt ${s.passt.toFixed(0)}`; break; }
      if (s.b1 === 'Noch eine Partie') { ende = s.P.leute.map((l) => `${l.name} ${l.punkte} (${l.scherben})`).join(', '); break; }
      await pg.tap('#b1'); await pg.waitForTimeout(60); continue;
    }
    if (s.ph === 'fertig' && nr < 26) { await pg.waitForTimeout(170); await foto('fertig'); }
    if (s.ph !== 'bereit' || s.bot || s.sperre) { await pg.waitForTimeout(25); continue; }
    zuege++; if (nr < 14) await foto('zug'); await passt('zug');
    if (!auf) {
      s.P.leute[s.dran].bot = 2; const g = R.bot(s.P, z);
      if (g.schneiden) await pg.tap('#kS'); else if (g.foehn) await pg.tap('#kF'); else await griff(s, g);
    } else {
      const a = A.liste[+process.env.NR || 6], zi = A.ziel(a), u = T.kopie(s.t); u.fest *= A.nass(n);
      const w = (c, q) => T.deckung(T.umriss(c), zi) - 3 * Math.max(0, q - 0.75), v = w(u, T.not(u).q), g = R.such(u, w, 0.93, T.Z.griff, (x, y) => A.darf(s.hand, x, y), 2);
      if (!g || g.v < v + 0.15) { s.leer = (globalThis.leer = (globalThis.leer || 0) + 1); await pg.tap(n > 1 && globalThis.leer < n ? '#kP' : '#kA'); } else { globalThis.leer = 0; await griff(s, g); }
    }
    await pg.waitForTimeout(30);
  }
  console.log(was, ende || 'NICHT FERTIG ' + JSON.stringify({ ...(await lage()), t: 0, P: 0 }), '| Züge', zuege, 'Blätter', fertig, '| Fehler', fehler.length, fehler.slice(0, 3).join('\n'), eng.size ? '| ZU ENG ' + [...eng].join(' ; ') : '');
  await br.close(); srv.close();
})().catch((e) => { console.log(was, 'ABBRUCH', e.message); process.exit(1); });
