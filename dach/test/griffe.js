/* Alle Handgriffe einmal sauber spielen: node dach/test/griffe.js [name] [bildordner]. Erwartet hohe Güte und keine Mängel. */
const seite = require('./seite'), { spiele } = require('./spieler');
const L = [['leiter', {}], ['klang', { n: 8 }], ['latten', {}], ['latten', { biber: 40 }], ['schnur', {}], ['folie', {}], ['kette', { n: 10 }], ['biber', {}], ['biber', { schiefer: true }], ['flex', { n: 2 }], ['first', {}], ['klammern', {}], ['hauen', {}], ['nageln', { auf: 'schiefer' }], ['nageln', { auf: 'bahn' }], ['schweissen', { temp: 18 }], ['schweissen', { temp: 2 }], ['naht', {}], ...['kamin', 'fenster', 'kehle', 'warmdach', 'attika', 'gruen'].map((s) => ['lagen', { satz: s }]), ['falz', { temp: 6 }], ['rinne', {}], ['loeten', {}], ['plane', {}], ['schlag', { wind: 0.6 }]];
(async () => {
  const [, , nur, bild] = process.argv, { pg, fehler, ende } = await seite(); let schlecht = 0;
  for (const [n, p] of L) {
    if (nur && nur !== 'alle' && nur !== n) continue; await pg.evaluate(([a, b]) => { window.erg = null; Hand.start(a, { titel: a, ...b }, (r) => { window.erg = r; }); }, [n, p]); await pg.waitForTimeout(150); const t0 = Date.now();
    const mitte = bild ? setTimeout(() => pg.screenshot({ path: `${bild}/${n}${p.satz || ''}.png` }).catch(() => {}), ['hauen', 'klammern', 'schnur', 'first', 'falz'].includes(n) ? 500 : 900) : 0;
    let f = ''; try { await spiele(pg); } catch (e) { f = e.message.split('\n')[0]; } clearTimeout(mitte); const r = await pg.evaluate(() => window.erg); if (f || !r || r.g < 0.85 || r.m.length) schlecht++;
    console.log(n.padEnd(11), JSON.stringify(p).padEnd(20), r ? `Güte ${r.g.toFixed(2)}` : 'KEIN ERGEBNIS', `${((Date.now() - t0) / 1000).toFixed(1)} s`, r ? JSON.stringify(r.werte) : '', r && r.m.length ? JSON.stringify(r.m) : '', f); if (await pg.evaluate(() => !!Hand.jetzt)) { await pg.evaluate(() => Hand.jetzt.spiel.schluss()); await pg.waitForTimeout(100); }
  }
  console.log(schlecht ? `${schlecht} nicht sauber` : 'alles sauber', fehler); await ende(); process.exitCode = schlecht || fehler.length ? 1 : 0;
})();
