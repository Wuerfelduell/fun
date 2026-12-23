/* Schaut sich alle Bildschirme an. Server auf Port 8123 über dem Ordner darüber: node test/bilder.js [breite höhe] */
const { chromium } = require('playwright'); const OUT = process.env.OUT || '/tmp/schmiede'; require('fs').mkdirSync(OUT, { recursive: true });
(async () => {
  const w = Number(process.argv[2]) || 412, h = Number(process.argv[3]) || 839, b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, locale: 'de-AT' })).newPage();
  p.on('pageerror', (e) => console.log('FEHLER', e.message, e.stack.split('\n')[1])); p.on('console', (m) => m.type() === 'error' && console.log('KONSOLE', m.text()));
  await p.goto('http://localhost:8123/schmiede/?players=1'); await p.waitForTimeout(500); const bild = (n) => p.screenshot({ path: `${OUT}/${n}.png` });
  await bild('start'); await p.click('#solo'); await p.waitForTimeout(200); await bild('willkommen'); await p.click('#modal .knopf'); await bild('auftraege');
  await p.click('#nav [data-s="geraet"]'); await bild('geraete'); await p.click('#nav [data-s="buch"]'); await p.click('summary >> nth=5'); await bild('buch');
  for (const [n, sp, o] of [['stahl', 'stahl', { form: 'messer', gut: ['c75'] }], ['schmieden-feuer', 'schmieden', { form: 'messer' }], ['schmieden', 'schmieden', { form: 'messer', ort: 'amboss', warm: 1080 }], ['biegen', 'biegen', { st: 's235', L: 240, dick: 12, boegen: [[8, 88, -195], [140, 92, 200]] }], ['drehen', 'drehen', { st: 's235', umdr: 2, dick: 12 }], ['lochen', 'lochen', { st: 's235', n: 2, breit: 24, dick: 8 }], ['schweissen', 'schweissen', { st: 's235' }], ['haerten', 'haerten', { st: 'c75', form: 'messer', art: 'klinge' }], ['anlassen', 'anlassen', { st: 'c75', art: 'klinge', soll: [57, 60] }], ['schleifen', 'schleifen', { winkel: [25, 35], Tan: 230 }], ['nieten', 'nieten', { beweglich: true }]]) {
    await p.evaluate(([s, q]) => Hand.start(s, { titel: s, ...q }, () => {}), [sp, o]); await p.waitForTimeout(700); if (n === 'stahl') { const y = await p.evaluate(() => Hand.jetzt.punkt(180, Hand.jetzt.spiel.stand().y[1])); await p.mouse.click(...y); await p.waitForTimeout(300); } await bild(`g-${n}`); await p.evaluate(() => document.querySelector('.zurueck').click());
  }
  await b.close();
})();
