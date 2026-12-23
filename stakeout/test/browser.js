/* Spielt im echten Browser ganze Partien mit zufälligen Tipps. Aufruf: node test/browser.js
   Adresse über URL=…, sonst http://localhost:8123/fun/stakeout/ (Ordner vorher mit einem Webserver bereitstellen). */
const { chromium } = require('playwright'), url = process.env.URL || 'http://localhost:8123/fun/stakeout/';
/* Beschleunigt Wartezeiten und Rad, damit eine Partie Sekunden dauert. */
const fast = () => { const st = window.setTimeout, an = Element.prototype.animate; window.setTimeout = (f, m, ...a) => st(f, m / 50, ...a); Element.prototype.animate = function (k, o) { return an.call(this, k, { ...o, duration: o.duration / 50 }); }; };
async function match(b, humans, bots, size, level) {
  const c = await b.newContext({ viewport: { width: size[0], height: size[1] }, isMobile: true, hasTouch: true }), p = await c.newPage(), errs = [], seen = new Set();
  p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  await p.addInitScript(fast); await p.goto(`${url}?players=${humans}`);
  await p.click(`[data-key=bots] [data-v="${bots}"]`); if (bots) await p.click(`[data-key=level] [data-v=${level}]`);
  await p.click('#startBtn'); await p.click('#okBtn');
  const end = Date.now() + 50000; let won = null, wide = 0;
  while (Date.now() < end && !won) {
    const r = await p.evaluate(() => {
      const q = (x) => [...document.querySelectorAll(x)], any = (l) => l[Math.floor(Math.random() * l.length)], tap = (e) => e.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      const over = document.documentElement.scrollWidth > innerWidth + 1 || q('#desk')[0].scrollHeight > q('#desk')[0].clientHeight + 1 ? document.querySelector('#desk').innerText : '';
      if (document.querySelector('#again')) return { won: document.querySelector('#sheet').innerText.replace(/\s+/g, ' '), over };
      const a = q('[data-raise],[data-again]'); if (a.length) { if (Math.random() < 0.3 && q('#desk [data-card=load]')[0]) q('#desk [data-card=load]')[0].click(); else any(a).click(); return { did: a[0].dataset.raise ? 'verteidigt' : 'nochmal', over }; }
      if (window.stakeout.busy) return { over };
      const go = q('[data-go]')[0], x = Math.random(), can = q('.hex.can');
      if (go) { const load = q('#desk [data-card=load]')[0]; if (load && x < 0.3) load.click(); else if (x < 0.4) q('[data-close]')[0].click(); else go.click(); return { did: 'gesetzt', over }; }
      if (q('[data-play]')[0]) { q('[data-play]')[0].click(); return { did: 'Karte', over }; }
      if (q('[data-close]')[0]) { if (can.length && x < 0.8) tap(any(can)); else q('[data-close]')[0].click(); return { did: 'gezielt', over }; }
      const cards = q('.trick:not(.duel)'); if (cards.length && x < 0.5) { any(cards).click(); return { over }; }
      if (can.length && x < 0.95) { const foe = q('.hex.foe'); tap(any(foe.length && x < 0.6 ? foe : can)); } else q('[data-end]')[0].click();
      return { did: 'getippt', over };
    });
    if (r.did) seen.add(r.did); if (r.over && !wide++) errs.push('zu groß: ' + r.over.replace(/\s+/g, ' ')); won = r.won; await p.waitForTimeout(6);
  }
  const rings = await p.evaluate(() => localStorage.getItem('bande.rings'));
  console.log(`${humans} Menschen, ${bots} Bots, ${size.join('x')}:`, won ? won.slice(0, 90) : 'NICHT FERTIG', '| Ringe', rings, '|', [...seen].join(' '), errs.length ? errs : 'ohne Fehler');
  await c.close(); return !!won && !errs.length;
}
(async () => {
  const b = await chromium.launch(), P = [360, 640], jobs = [[1, 1, P, 'easy'], [2, 0, P], [1, 3, [412, 860], 'hard'], [3, 0, P], [4, 0, [360, 640]], [2, 2, [800, 360], 'normal'], [3, 1, [393, 780], 'normal'], [1, 2, [1280, 720], 'normal'],
    [5, 0, P], [6, 0, P], [6, 0, [640, 360]], [1, 5, P, 'hard'], [2, 3, [412, 860], 'normal'], [5, 1, [800, 360], 'normal']];
  const r = []; await Promise.all([0, 1, 2, 3].map(async () => { while (jobs.length) r.push(await match(b, ...jobs.shift())); }));
  await b.close(); process.exit(r.every(Boolean) ? 0 : 1);
})();
