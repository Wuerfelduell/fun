/* Spielt Aufträge über die sichtbaren Knöpfe: node dach/test/betrieb.js huette rinne ... (ohne Namen alle). Arbeiten in zufälliger Reihenfolge, bis zur Übergabe. */
const seite = require('./seite'), { spiele } = require('./spieler');
(async () => {
  const { pg, fehler, ende } = await seite(), alle = await pg.evaluate(() => Object.keys(Daten.TYP)), L = process.argv.slice(2).length ? process.argv.slice(2) : alle; let schlecht = 0;
  const modal = () => pg.evaluate(() => { const m = document.querySelector('#modal'); return m.hidden ? null : { t: m.querySelector('h2') ? m.querySelector('h2').textContent : '', k: [...m.querySelectorAll('.reihe > button')].map((b) => b.textContent) }; });
  const druck = (i) => pg.evaluate((n) => document.querySelectorAll('#modal .reihe > button')[n].click(), i);
  for (const typ of L) {
    await pg.evaluate((t) => { Firma.neu(); Firma.G.geld = 9000; Firma.G.angebote = [Daten.neuerAuftrag(t)]; UI.zeig('auftrag'); }, typ); await pg.click('[data-i="0"]'); let ergebnis = '', n = 0, warte = 0, g = [];
    try {
      for (; n < 260 && !ergebnis; n++) {
        if (await pg.evaluate(() => !!Hand.jetzt)) { g.push(await spiele(pg)); continue; }
        const m = await modal();
        if (m) {
          const S = await pg.evaluate(() => (Firma.S ? Firma.S.n : '')); if (!S) { ergebnis = m.t; const t = await pg.evaluate(() => document.querySelector('#modal .inhalt').innerText.replace(/\s+/g, ' ')); console.log(typ.padEnd(8), `${n} Schritte, ${warte}-mal gewartet, ${g.length} Handgriffe:`, t.slice(0, 330)); await druck(0); break; }
          const leih = m.k.findIndex((k) => k.includes('leihen')), auf = m.k.findIndex((k) => /^(Anfangen|Zahlen|Verflixt|Gut)/.test(k));
          if (leih >= 0) await druck(leih); else if (auf >= 0) await druck(auf);
          else if (m.k[m.k.length - 1] === 'Abbrechen') { const i = await pg.evaluate((t) => { const B = Firma.arb(Firma.S), A = Object.values(B).find((a) => a.n === t && a.wahl); return A.wahl(Firma.S).findIndex((w) => !w[5].length); }, m.t); await druck(i < 0 ? m.k.length - 1 : i); } else await druck(m.k.length - 1); continue;
        }
        const offen = await pg.$$eval('#buehne [data-w]:not(.gut)', (l) => l.map((b) => b.dataset.w)); const fehlt = await pg.evaluate(() => Firma.fehlt(Firma.S)); if (!fehlt.length) { await pg.click('#fertig'); const f = await modal(); if (f && f.k[0].includes('Abzug')) { console.log('  Mängel:', await pg.evaluate(() => JSON.stringify(Firma.urteil(Firma.S).m))); await druck(0); } continue; }
        const kann = await pg.evaluate((l) => l.filter((id) => !Firma.imWeg(Firma.S, id)), fehlt.filter((x) => offen.includes(x)));
        if (!kann.length) { warte++; await pg.click('#warten'); const w = await modal(); await druck(w.k.findIndex((k) => k.includes('morgen'))); continue; }
        await pg.click(`#buehne [data-w="${kann[Math.floor(Math.random() * kann.length)]}"]`);
      }
    } catch (e) { ergebnis = ''; console.log(typ, 'FEHLER', e.message.split('\n').slice(0, 3).join(' ')); }
    if (!ergebnis) { schlecht++; console.log(typ, 'NICHT FERTIG nach', n, await pg.evaluate(() => JSON.stringify(Firma.S && { a: Object.keys(Firma.S.a), weg: Firma.fehlt(Firma.S).map((i) => [i, Firma.imWeg(Firma.S, i)]) })), await modal()); await pg.screenshot({ path: `/tmp/fehl-${typ}.png` }); await pg.evaluate(() => { if (Hand.jetzt) Hand.jetzt.spiel.schluss(); }); }
  }
  console.log(schlecht ? `${schlecht} hängen` : 'alle fertig', fehler); await ende(); process.exitCode = schlecht || fehler.length ? 1 : 0;
})();
