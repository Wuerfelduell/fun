/* Beide Spiele zu Ende spielen: node maler/test/zumehrt.js [leute] [streit|kuebel] */
const seite = require('./seite');
(async () => {
  const n = +process.argv[2] || 6, was = process.argv[3], { pg, fehler, ende } = await seite(n > 1 ? `?players=${n}` : ''); if (n === 1) { await pg.click('#mehr'); await pg.click('.zahl6 .knopf'); }
  const da = () => pg.evaluate(() => !!document.querySelector('#modal .fenster') && !document.querySelector('#modal').hidden);
  if (was !== 'kuebel') {
    await pg.click('#a'); const t0 = Date.now();
    const S = () => pg.evaluate(() => { const s = Streit.test.S; return { z: s.zug, n: s.n, m: s.menschen, ende: s.zug >= s.n * s.runden, last: s.last }; });
    for (;;) {
      const s = await S(); if (s.ende) break; if (s.z % s.n >= s.m) { await pg.waitForFunction((z) => Streit.test.S.zug > z, s.z, { timeout: 15000 }); continue; }
      const extra = Math.floor(s.z / s.n); if (extra === 1) { await pg.click('[data-k=beutel]'); const o = await pg.evaluate(() => Streit.test.ort(60, 60)); await pg.mouse.click(...o); await pg.waitForTimeout(1000); } if (extra === 2) await pg.click('[data-k=voll]');
      const p = await pg.evaluate(() => Streit.test.denke().map((q) => Streit.test.ort(...q))); await pg.mouse.move(...p[0]); await pg.mouse.down(); for (const q of p) await pg.mouse.move(...q); await pg.mouse.up(); await pg.waitForTimeout(60);
      const v = await S(); if (v.z === s.z && v.last > 0) await pg.click('[data-k=ende]'); await pg.waitForFunction((z) => Streit.test.S.zug > z, s.z);
    }
    await pg.waitForSelector('.rang'); console.log(n, 'Wandstreit zu Ende', ((Date.now() - t0) / 1000).toFixed(0) + ' s', (await pg.textContent('#modal h2')), await pg.evaluate(() => [localStorage['bande.rings'], Streit.Regeln.stand(Streit.test.S).punkte.map((x) => x.toFixed(1)).join(' ')])); await pg.click('#modal .knopf:last-child');
  }
  if (was !== 'streit') {
    await pg.click('#k'); await pg.click('#modal .gelb'); const st = [];
    for (let k = 0; k < 5; k++) {
      // Guter Mitspieler: gibt dazu, was der Lösung noch fehlt
      while (!(await da())) {
        const t = await pg.evaluate(() => { const s = Kuebel.test, hat = [...document.querySelectorAll('.taten [data-p]')].map((b) => b.dataset.p), f = Object.keys(s.loesung).filter((p) => s.r[p] < s.loesung[p]); const p = hat.find((q) => f.includes(q)); return { p, m: p ? Math.min(3, s.loesung[p] - s.r[p]) : 0, fertig: !f.length, zug: s.zug }; });
        if (t.fertig) { await pg.click('[data-x]'); break; } if (t.p) { for (let i = 1; i < t.m; i++) await pg.click('[data-m]'); await pg.click(`[data-p=${t.p}]`); } else await pg.click('[data-n]'); await pg.waitForFunction((z) => Kuebel.test.zug > z, t.zug); await pg.waitForTimeout(480);
      }
      st.push(await pg.evaluate(() => Kuebel.test.sterne.slice(-1)[0])); await pg.click('#modal .blau');
    }
    console.log(n, 'Kübel zu Ende', st.join(' '), await pg.textContent('#modal h2'));
  }
  console.log(fehler); await ende(); process.exitCode = fehler.length ? 1 : 0;
})();
