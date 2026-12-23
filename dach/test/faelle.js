/* Rechnet alle Schadensfälle durch: node dach/test/faelle.js. Jeder muss mit der richtigen Arbeit an der richtigen Stelle lösbar sein und mit falscher nicht. */
const seite = require('./seite');
(async () => {
  const { pg, fehler, ende } = await seite();
  const r = await pg.evaluate(() => {
    const { TUN, FALL, hier, neuerFall } = Faelle, aus = {}, INNEN = ['eis', 'kondens', 'abluft', 'regenrohr'], RINNE = ['kupfer', 'rinnevoll']; Firma.dauer = (S, m) => { S.min += m; return []; }; Firma.zahl = () => {}; Firma.sichern = () => {};
    const ort = (d) => (INNEN.includes(d.id) ? 'innen' : 'aussen'), yy = (d) => (RINNE.includes(d.id) ? -1 : d.y);
    for (const id of Object.keys(FALL)) {
      const a = aus[id] = { n: 0, loesbar: 0, keineArbeit: new Set(), falschGeholfen: {}, ohneTropf: 0, direkt: 0, mangel: new Set(), min: 0 };
      for (let i = 0; i < 150; i++) {
        const S = neuerFall(id), D = S.haus.D.filter((d) => !d.harmlos), roh = JSON.stringify(S); a.n++; if (Leck.offen(S.haus).length !== D.length) a.ohneTropf++;
        D.forEach((d) => { const w = Leck.innen(S.haus, d).tropf; if (w && w[0] === d.x && w[1] === d.y) a.direkt++; });
        for (const d of D) { const l = hier(S.haus, d.x, yy(d), ort(d)), t = l.filter((q) => TUN[q].heilt.includes(d.id) && !TUN[q].teuer && (!TUN[q].m || TUN[q].nurwenn && d.id !== TUN[q].nurwenn)); if (!t.length) { a.keineArbeit.add(`${d.id}@${d.x},${d.y}: ${l}`); continue; } Firma.reparieren(S, t[0], d.x, yy(d), ort(d), { m: [] }); a.min += TUN[t[0]].min; }
        const u = Firma.urteil(S); if (u.geloest && !u.m.length) a.loesbar++; u.m.forEach((m) => a.mangel.add(m.id));
        // Gegenprobe: zwei zufällige Stellen, irgendeine Arbeit
        for (let k = 0; k < 6; k++) { const T = JSON.parse(roh), x = Hand.ri(0, 11), y = Hand.ri(0, 8), o = Math.random() < 0.3 ? 'innen' : 'aussen', q = Hand.wahl(hier(T.haus, x, y, o)); if (T.haus.D.some((d) => !d.harmlos && Math.abs(d.x - x) < 2 && Math.abs(d.y - y) < 2)) continue; Firma.reparieren(T, q, x, y, o, { m: [] }); if (Firma.urteil(T).geloest) a.falschGeholfen[q] = (a.falschGeholfen[q] || 0) + 1; }
      }
      a.min = Math.round(a.min / a.n); a.zeit = FALL[id].zeit; a.keineArbeit = [...a.keineArbeit].slice(0, 3); a.mangel = [...a.mangel];
    } return aus;
  });
  let schlecht = 0; for (const [id, a] of Object.entries(r)) { const ok = a.loesbar === a.n && !a.ohneTropf && a.min < a.zeit; if (!ok) schlecht++; console.log(ok ? ' ok ' : 'FEHL', id.padEnd(10), `lösbar ${a.loesbar}/${a.n}, Arbeit ${a.min} von ${a.zeit} min, tropft direkt darunter ${a.direkt}`, a.ohneTropf ? `ohne Tropfen ${a.ohneTropf}` : '', a.keineArbeit.join(' | '), a.mangel.join(), Object.keys(a.falschGeholfen).length ? `anderswo gelöst durch ${JSON.stringify(a.falschGeholfen)}` : ''); }
  console.log(schlecht ? `${schlecht} Fälle mit Fehlern` : 'alle Fälle lösbar', fehler); await ende(); process.exitCode = schlecht ? 1 : 0;
})();
