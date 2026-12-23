/* Aufträge über die sichtbaren Knöpfe fertig machen: node maler/test/betrieb.js [auftrag ...]. Erwartet mindestens 4 Sterne. */
const seite = require('./seite'), spieler = require('./spieler');
(async () => {
  const { pg, fehler, ende } = await seite(), P = spieler(pg); let schlecht = 0; pg.setDefaultTimeout(5000);
  const alle = await pg.evaluate(() => Daten.AUFTRAG.map((o) => o.id)), los = process.argv.slice(2).filter((a) => !a.startsWith('/')), bild = process.argv.find((a) => a.startsWith('/') && /bild/.test(a));
  for (const id of los.length ? los : alle) {
    const t0 = Date.now();
    await pg.evaluate((i) => { Firma.neu(); const o = Daten.AUFTRAG.find((q) => q.id === i); Firma.G.angebote = [o]; Firma.annehmen(i); document.querySelector('#modal').hidden = true; UI.zeige(); }, id);
    await pg.click('[data-s=stelle]');
    const o = await pg.evaluate(() => { const j = Firma.G.jobs[0], s = Szene.SZENE[j.o.szene]; return { ...j.o, nr: j.nr, rechte: s.m, kanten: Szene.kanten(j.o.szene), toene: Object.fromEntries(Object.entries(Farbe.TON).map(([k, t]) => [k, t.r])), pasten: Farbe.PASTE, muster: Object.fromEntries(Object.entries(Muster.TAPETE).map(([k, t]) => [k, { r: t.r, vers: t.versetzt }])) }; });
    const tue = async (a, antwort = [], extra = {}) => {
      const gr = await pg.evaluate((q) => Firma.ARBEIT[q].gruppe, a); await pg.click(`[data-g=${gr}]`);
      for (let v = 0; v < 3; v++) { await pg.click(`[data-a=${a}]`); if (/heute nicht mehr/.test(await pg.textContent('#meldung')) && (await pg.evaluate(() => document.querySelector('#meldung').className)) === 'an' && !(await pg.evaluate(() => !!Hand.jetzt || !!document.querySelector('.vorwahl')))) { await pg.evaluate(() => { document.querySelector('#meldung').className = ''; }); await pg.click('[data-g=fertig]'); await pg.click('[data-p=abend]'); await pg.click(`[data-g=${gr}]`); } else break; }
      for (const w of antwort) await pg.click(`.wahl[data-w="${w}"]`); if (antwort.length) await pg.click('.vorwahl .knopf.blau');
      const n = await pg.evaluate(() => Hand.jetzt && Hand.jetzt.name); if (!n) return;
      await P.ziel[n]({ nr: o.nr, rechte: o.rechte, kanten: o.kanten, pasten: o.pasten, ...extra });
      await pg.waitForFunction(() => !Hand.jetzt); if (bild) await pg.screenshot({ path: `${bild}/${id}_${a}.png` });
    };
    const trocken = async () => { for (let i = 0; i < 30 && (await pg.evaluate(() => Firma.nass(Firma.G.jobs[0]) || Firma.jetzt() < Firma.G.jobs[0].z.bis)); i++) { await pg.click('[data-g=fertig]'); const h = await pg.evaluate(() => Firma.G.stunde); await pg.click(h <= 16 ? '[data-p="2"]' : '[data-p=abend]'); } };
    const z = (a) => o.ziel.find((q) => q.art === a), moebel = o.szene === 'kommode', tap = z('tapete'), g = o.grund, menge = '4.2';
    try {
      await tue('wisch'); if (o.alt) { await tue('abloesen'); await trocken(); }
      if (g === 'leim') { await tue('waschen', ['wasser']); await trocken(); }
      if (g === 'schimmel') { await tue('rat', ['kasten']); await tue('waschen', ['alkohol']); await trocken(); }
      if (g === 'wasser') await trocken();
      for (let i = 0; i < 2 && (o.loecher || o.risse); i++) { await tue('spachteln'); await trocken(); }
      if (o.loecher || o.risse || moebel || g === 'latex') { await tue('schleifen', [], { voll: moebel || g === 'latex' }); await trocken(); }
      if (g === 'nikotin' || g === 'wasser') await tue('grund', ['sperr']); else if (moebel || g === 'latex') await tue('grund', ['haft']); else await tue('grund', ['tief']);
      await trocken(); if (!moebel && !tap) await tue('abkleben');
      const r1 = (z('farbe') || z('lack') || {}).ton, x = { lack: moebel };
      if (r1) for (let i = 0; i < 3; i++) { if (i % 2 === 0) await tue('misch1', [menge], { rezept: o.toene[r1] }); await tue(moebel ? 'lack1' : 'streich1', [], x); const d = await pg.evaluate(() => { const j = Firma.G.jobs[0]; return Wand.pruefe(Firma.w(j), Szene.SZENE[j.o.szene].maske, j.k[1].rgb).durch; }); if (d < 0.03 || i === 2) { if (!moebel && !z('streifen') && !z('walze')) await tue('bandab'); await trocken(); break; } await trocken(); }
      if (z('streifen')) { const s = z('streifen'); await tue('linien'); await tue('misch2', ['2.8'], { rezept: o.toene[s.ton] }); for (let i = 0; i < 4; i++) { for (const [u, ob] of s.cm) { await tue('streich2', [], { zonen: [150 - ob / 2, 150 - u / 2] }); if (s.cm.length > 1 && u !== s.cm[s.cm.length - 1][0]) continue; } const d = await pg.evaluate(() => { const j = Firma.G.jobs[0]; return Wand.pruefe(Firma.w(j), Szene.SZENE[j.o.szene].maske, j.k[2].rgb, Firma.zonenmaske(j)).durch; }); if (d < 0.05) break; await trocken(); } await tue('bandab'); }
      if (z('walze')) { await tue('misch2', ['1.4'], { rezept: o.toene[z('walze').ton] }); await tue('walze'); await tue('bandab'); }
      if (tap) { const m = o.muster[tap.muster]; await tue('zuschnitt', [], m); await tue('kleister', tap.sorte === 'vlies' ? ['wand', '0'] : ['bahn', '10']); await tue('tapezieren', [], { muster: tap.muster }); }
      await pg.click('[data-g=fertig]'); if (bild) await pg.screenshot({ path: `${bild}/${id}_ende.png` });
      const r = await pg.evaluate(() => { const j = Firma.G.jobs[0]; const l = Firma.pruefen(j).map((q) => `${q.titel} (${q.wert}) ${q.text.slice(0, 60)}`), n = Firma.G.tag - j.frist, t = Firma.G.tag; const e = Firma.uebergabe(j); return { s: e.sterne, l, n, t, plus: e.plus }; });
      if (r.s < 4) schlecht++;
      console.log(id.padEnd(8), `${r.s} Sterne, Tag ${r.t}, ${r.n > 0 ? r.n + ' zu spät' : 'pünktlich'}, bleibt ${r.plus} €, ${((Date.now() - t0) / 1000).toFixed(0)} s`, r.l.join(' | '));
    } catch (e) { schlecht++; console.log(id, 'HÄNGT', e.message.split('\n').slice(0, 3).join(' '), await pg.textContent('#meldung')); await pg.screenshot({ path: `/tmp/haengt_${id}.png` }); await pg.evaluate(() => { const s = document.querySelector('#spiel'); if (Hand.jetzt) Hand.jetzt.spiel.schluss(); s.hidden = true; s.innerHTML = ''; }).catch(() => {}); }
  }
  console.log(schlecht ? `${schlecht} nicht gut` : 'alles gut', fehler); await ende(); process.exitCode = schlecht || fehler.length ? 1 : 0;
})();
