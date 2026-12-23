/* Eselsrücken, die Schichten: Züge und Wagen würfeln, und ein Rechner, der den Fahrplan nach einer Probefahrt festlegt. */
(() => {
  'use strict';
  const E = typeof require === 'function' ? require('./engine.js') : window.Esel, { C } = E;
  const wuerfel = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

  /* zuege: Linie und Zahl der Wagen für Halt 3, 2, 1. luft: wie großzügig der Fahrplan ist. */
  const SCHICHTEN = [
    { name: 'Probetag', gleise: 3, zuege: ['W003', 'O003'], ein: [6], auto: true, luft: 2.1, neu: [
      'Oben schiebt die Berglok die Wagen über den Eselsrücken, so heißt der Ablaufberg. Von dort rollen sie allein.',
      'Tipp auf die Weichen, damit jeder Wagen ins richtige Gleis läuft. Der helle Weg zeigt, wohin es gerade geht. Unter einem Wagen lässt sich keine Weiche stellen.',
      'Steht ein Zug komplett im Gleis, tipp unten auf sein Signal, dann fährt er ab.'] },
    { name: 'Umsortieren', gleise: 3, zuege: ['N021', 'S012'], ein: [6], auto: true, luft: 1.9, neu: [
      'Die Ziffer ist der Halt. Der nächste Halt hängt hinten: Wagen 1 wird zuerst abgehängt, also steht er am Zugende. Vorn ist unten.',
      'Was falsch steht, holt die Berglok zurück. Tipp auf einen stehenden Wagen: Er und alle darüber werden hochgezogen und laufen noch einmal ab.'] },
    { name: 'Drei Richtungen', gleise: 4, zuege: ['W012', 'N021', 'O111'], ein: [5, 4], auto: true, luft: 1.8, neu: [
      'Der zweite Güterzug wartet vor dem Signal. Du holst ihn herein, sobald der Berg frei ist.'] },
    { name: 'Handbremse', gleise: 4, zuege: ['S021', 'W012', 'O022'], ein: [5, 5], luft: 2.2, neu: [
      'Ab heute stellst du die Gleisbremse selbst. Die Zahl ist das Tempo, mit dem der Wagen die Bremse verlässt.',
      'Beladene Wagen rollen weit, leere bleiben früh stehen. Je voller das Gleis, desto kürzer der Weg.',
      'Mehr als 5 km/h beim Aufstoßen gibt Bruch. Bleibt ein Wagen zu früh stehen, muss die Berglok die Lücke zuschieben.'] },
    { name: 'Vier Richtungen', gleise: 5, zuege: ['N112', 'O021', 'S012', 'W021'], ein: [7, 6], luft: 2.05 },
    { name: 'Bremse aus', gleise: 5, zuege: ['W013', 'S112', 'N022'], ein: [6, 6], luft: 2.05, bremse: 2, neu: [
      'Bei Wagen mit rotem Strich ist die Bremse ausgeschaltet. Mitfahren dürfen sie.',
      'Vom letzten und vorletzten Wagen muss aber mindestens einer bremsen. Das steht so in der Eisenbahn-Bau- und Betriebsordnung.'] },
    { name: 'Gefahrgut', gleise: 5, zuege: ['O122', 'N021', 'W112'], ein: [6, 6], luft: 2.05, rid: 1, neu: [
      'Raute 1 ist Sprengstoff, Raute 3 ist Benzin. Im selben Zug muss mindestens ein anderer Wagen dazwischen hängen.',
      'Der Sprengstoffwagen trägt den Rangierzettel „Vorsichtig verschieben“ (Dreieck). Hier verträgt er höchstens 2,5 km/h beim Aufstoßen.'] },
    { name: 'Doppelter Westen', gleise: 5, zuege: ['W021', 'N112', 'W013', 'O121'], ein: [7, 7], luft: 1.95, neu: [
      'Heute fahren zwei Züge nach Westen. Tipp auf die Abfahrtstafel, um den Zug auszuwählen, und dann auf das Signal am Gleis. Ohne Auswahl gilt der frühere.'] },
    { name: 'Volle Einfahrt', gleise: 6, zuege: ['S122', 'O022', 'N112', 'W121', 'S021'], ein: [7, 7, 7], luft: 1.9, bremse: 2, rid: 1 },
    { name: 'Nachtschicht', gleise: 6, zuege: ['N122', 'W112', 'O221', 'S122', 'N021', 'W012'], ein: [8, 7, 7, 5], luft: 1.8, bremse: 3, rid: 2, nacht: true },
    { name: 'Frost', gleise: 5, zuege: ['S112', 'O022', 'W121', 'N021'], ein: [7, 7], luft: 1.95, eis: 6, wetter: 'schnee', neu: [
      'Es friert. Eine vereiste Weiche rührt sich erst, wenn du sie ein paarmal antippst.', 'Die Berglok fährt auch nicht über eine vereiste Weiche, wenn die falsch steht.'] },
    { name: 'Ablaufverbot', gleise: 5, zuege: ['N121', 'W022', 'S112', 'O012'], ein: [7, 7], luft: 1.95, verbot: 3, neu: [
      'Wagen mit drei Dreiecken dürfen nicht allein rollen: Abstoß- und Ablaufverbot. Rollt einer trotzdem, gilt das als Bruch.',
      'Tipp auf einen Wagen oben am Berg. Dann bringt die Berglok ihn und alle davor ins eingestellte Gleis. Das geht mit jedem Wagen und kostet nur Zeit.',
      'Auch im Gleis vertragen sie höchstens 2,5 km/h beim Aufstoßen.'] },
    { name: 'Gegenwind', gleise: 5, zuege: ['O122', 'S021', 'N112', 'W022'], ein: [7, 8], luft: 1.95, wind: true, bremse: 2, neu: [
      'Der Windsack am Berg zeigt, wann es bläst. Gegenwind bremst alle Wagen, leere viel stärker als beladene.'] },
    { name: 'Baustelle', gleise: 6, zuege: ['W122', 'N012', 'O121', 'S022', 'W021'], ein: [7, 7, 7], luft: 1.9, sperre: 150, rid: 1, neu: [
      'Ein Gleis ist gesperrt, bis die Rotte fertig ist. Die Uhrzeit steht auf der Absperrung. Bis dahin gehört dort kein Wagen hinein.'] },
    { name: 'Heiligabend', gleise: 6, zuege: ['O122', 'N112', 'S221', 'W121', 'N012', 'O021'], ein: [8, 7, 7, 5], luft: 1.85, eis: 6, verbot: 2, wind: true, bremse: 2, rid: 1, wetter: 'schnee', nacht: true, neu: [
      'Alles auf einmal: Schnee, Wind und Wagen, die nicht rollen dürfen. Danach ist Bescherung.'] },
  ];

  const LADUNG = ['kohle', 'schotter', 'stahl', 'dach', 'kiste', 'dach'];
  function wagen(rnd, linie, halt, zug) { const leer = rnd() < 0.36; return { linie, halt, zug, leer, art: leer ? 'offen' : LADUNG[Math.floor(rnd() * LADUNG.length)], rid: 0, sacht: false, ohneBremse: false, verbot: false }; }
  const mische = (rnd, a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  function besonders(rnd, je, zuege, was, zahl) {
    // Nur Linien mit einem einzigen Zug: sonst könnte man die Wagen so vertauschen, dass ein Zug nicht mehr aufgeht
    const gut = mische(rnd, je.map((_, i) => i).filter((i) => zuege.filter((z) => z.linie === zuege[i].linie).length === 1 && je[i].length > 2));
    for (const i of gut) {
      if (!zahl) return; const cs = je[i];
      for (let v = 0; v < 30; v++) {
        const alt = cs.map((c) => ({ ...c })), [a, b] = mische(rnd, cs.filter((c) => !c.rid && !c.ohneBremse && (was === 'rid' || c.halt < 3))); if (!b) break;
        if (was === 'rid') { if (Math.abs(a.halt - b.halt) > 1) continue; Object.assign(a, { rid: 1, sacht: true, art: 'dach', leer: false }); Object.assign(b, { rid: 3, art: 'kessel', leer: false }); } else a.ohneBremse = b.ohneBremse = true;
        if (E.machbar([], cs)) { zahl -= was === 'rid' ? 1 : 2; break; } cs.forEach((c, k) => Object.assign(c, alt[k]));
      }
    }
  }

  function wuerfle(s, saat) {
    const rnd = wuerfel(saat); let id = 0;
    const zuege = s.zuege.map((k, i) => ({ id: i, linie: k[0], nr: 40000 + Math.floor(rnd() * 9000), soll: [3, 2, 1].flatMap((h, q) => Array(+k[q + 1]).fill(k[0] + h)), at: 1e9 }));
    const je = zuege.map((z) => z.soll.map((n) => wagen(rnd, z.linie, +n[1], z.id)));
    if (s.rid) besonders(rnd, je, zuege, 'rid', s.rid); if (s.bremse) besonders(rnd, je, zuege, 'bremse', s.bremse);
    if (s.verbot) mische(rnd, je.flat().filter((c) => !c.rid && !c.ohneBremse)).slice(0, s.verbot).forEach((c) => Object.assign(c, { verbot: true, sacht: true, art: 'kessel', leer: false }));
    // Frühe Züge kommen eher früh, aber gut durchgemischt
    const alle = je.flatMap((cs, i) => cs.map((c) => [i + rnd() * (s.misch || 2.2), c])).sort((a, b) => a[0] - b[0]).map((x) => x[1]); alle.forEach((c) => { c.id = id++; });
    const ein = []; let k = 0; s.ein.forEach((n, j) => { ein.push({ at: j * 40, cars: alle.slice(k, j === s.ein.length - 1 ? undefined : k + n) }); k += n; });
    const p = { gleise: s.gleise, auto: s.auto, nacht: s.nacht, wetter: s.wetter, zuege, ein, grenze: s.grenze || 30 };
    if (s.eis) p.eis = Array.from({ length: s.eis }, (_, i) => ({ t: 14 + i * (s.eisTakt || 24) + rnd() * 14, w: Math.floor(rnd() * (s.gleise - 1)) }));
    if (s.wind) p.wind = { ab: Math.floor(rnd() * 60) }; if (s.sperre) p.sperre = { gleis: Math.floor(rnd() * s.gleise), bis: s.sperre };
    return p;
  }

  /* ---------- Rechner: spielt den Plan ruhig und ohne Vorausschau durch ---------- */
  function rechner(g) {
    const ziel = new Map(); let wahl = null;
    const zugWagen = new Map(); g.plan.ein.forEach((e) => e.cars.forEach((c) => { if (!zugWagen.has(c.zug)) zugWagen.set(c.zug, []); zugWagen.get(c.zug).push(c); }));
    const passt = (c) => { const T = ziel.get(c.zug), da = T === undefined ? [] : g.gleis[T]; const ids = new Set([...da, c].map((q) => q.id)); return E.machbar([...da, c], zugWagen.get(c.zug).filter((q) => !ids.has(q.id))); };
    const belegt = () => new Set(ziel.values());
    function gleisFuer(c) {
      const b = belegt(), leer = g.gleis.map((_, i) => i).filter((i) => !g.gesperrt(i) && !b.has(i) && !g.gleis[i].length), sortier = g.gleis.map((_, i) => i).filter((i) => !g.gesperrt(i) && !b.has(i));
      if (passt(c)) { if (ziel.has(c.zug)) return ziel.get(c.zug); if (leer.length && sortier.length > 1) { ziel.set(c.zug, leer[0]); return leer[0]; } }
      const offen = sortier.filter((i) => g.gleis[i].length < C.PLATZ); const wert = (i) => g.gleis[i].length || (leer.length > 1 ? 2.5 : 7.5); // das letzte freie Gleis bleibt für einen Zug
      return offen.sort((x, y) => wert(x) - wert(y))[0] ?? sortier[0];
    }
    const eisfrei = (i) => { const w = g.yard.wege[i].kn; g.yard.weichen.forEach((x) => { if (x.eis && w.includes(x.kids[x.stell ^ 1])) g.stelle(x); }); };
    return () => {
      const B = g.berg;
      for (const [z, i] of ziel) { if (g.gleis[i].length === g.zuege[z].soll.length && !g.gleis[i].some((c) => c.v)) { const r = g.fahre(i, g.zuege[z]); if (r.ok) { ziel.delete(z); } else if (r.grund && /Luft/.test(r.grund) && !B.cars.length && !g.rollt() && (B.zustand === 'bereit' || B.zustand === 'leer')) { eisfrei(i); g.ziehe(i, null); return; } } }
      if (B.zustand !== 'bereit' && B.zustand !== 'leer') return;
      if (B.cars.length) {
        const c = B.cars[0], unterwegs = g.frei.some((o) => o.v > 0 && o.weg[o.weg.length - 1].blatt === undefined);
        if (unterwegs) { if (B.f > 4) g.druecke(false); return; }
        if (!wahl || wahl.c !== c) wahl = { c, i: gleisFuer(c) };
        const w = g.yard.wege[wahl.i].kn; let ok = true;
        g.yard.weichen.forEach((x) => { const k = x.kids.findIndex((q) => w.includes(q)); if (k >= 0 && x.stell !== k && !g.stelle(x)) ok = false; });
        if (ok && c.verbot) { if (!g.rollt()) g.setze(1); else if (B.druck) g.druecke(false); return; }
        if (ok !== B.druck) g.druecke(ok); return;
      }
      if (g.rollt()) return; wahl = null;
      const b = belegt(), sort = g.gleis.map((_, i) => i).filter((i) => !g.gesperrt(i) && !b.has(i) && g.gleis[i].length && !g.abfahrt[i]);
      const gut = sort.map((i) => [i, g.gleis[i].filter(passt).length]).sort((x, y) => y[1] - x[1])[0];
      if (gut && gut[1] && (gut[1] > 1 || !g.wartend().length)) { eisfrei(gut[0]); g.ziehe(gut[0], g.gleis[gut[0]][0]); return; }
      if (g.kannHolen()) g.hole(); else if (sort.length && !g.ein.some((e) => !e.drin)) { const i = sort[Math.floor(g.t) % sort.length]; eisfrei(i); g.ziehe(i, g.gleis[i][0]); }
    };
  }
  function probefahrt(plan, bis = 1500) {
    const g = E.spiel({ ...plan, auto: true, grenze: 1e9 }), tu = rechner(g); while (!g.aus && g.t < bis) { tu(); g.schritt(1 / 25); g.ereignis.length = 0; }
    return g;
  }
  /** Fertiger Plan aus einer Beschreibung wie in SCHICHTEN. Die Abfahrtszeit ist die Zeit des Rechners mal Zuschlag, auf volle Minuten. */
  function baue(s, saat) {
    for (let v = 0; v < 20; v++) {
      const p = wuerfle(s, saat + v * 7919), g = probefahrt(p, 900); if (g.aus !== 'geschafft') continue;
      p.zuege.forEach((z, k) => { z.at = Math.ceil((g.zuege[k].weg * s.luft + 12) / C.MINUTE) * C.MINUTE; }); p.versuche = v + 1; p.probe = g.t; ordne(p); return p;
    }
    throw new Error('Kein Fahrplan für ' + s.name);
  }
  const schicht = (i, saat) => baue(SCHICHTEN[i], saat);

  /** Tagesdienst: für jedes Datum (20261224) ein eigener Fahrplan mit zwei Besonderheiten. */
  function tag(datum) {
    const rnd = wuerfel(datum * 31), m = mische(rnd, ['012', '021', '112', '121', '022', '122']), l = mische(rnd, ['N', 'O', 'S', 'W']), zuege = l.map((q, i) => q + m[i]);
    const n = zuege.reduce((s, z) => s + [...z.slice(1)].reduce((a, b) => a + +b, 0), 0), extra = mische(rnd, [{ eis: 5, wetter: 'schnee' }, { verbot: 2 }, { wind: true }, { sperre: 120 }, { rid: 1 }, { bremse: 2 }]);
    return baue({ name: 'Tagesdienst', gleise: rnd() < 0.5 ? 5 : 6, zuege, ein: [Math.ceil(n / 2), Math.floor(n / 2)], luft: 1.9, ...extra[0], ...extra[1], nacht: rnd() < 0.3 }, datum);
  }
  /** Wettdienst bis 4 Leute: für alle derselbe Plan. */
  const wette = (saat, auto) => baue({ name: 'Wettdienst', gleise: 4, zuege: ['W012', 'N021', 'S012'], ein: [5, 4], luft: 1.9, auto }, saat);
  /** Wettdienst zu fünft und sechst: kürzer. Jeder Platz bekommt eigene, aber für den Rechner gleich schwere Wagenreihen, damit alle zuschauen dürfen. */
  function wetteKurz(saat, auto, platz) {
    const s = { name: 'Wettdienst', gleise: 3, zuege: ['W012', 'N021'], ein: [6], luft: 1.9, grenze: 16, auto }, erster = baue(s, saat), reihe = (p) => p.ein[0].cars.map(E.name).join(), da = [reihe(erster)], zeit = new Map(erster.zuege.map((z) => [z.linie, z.at])); let p = erster;
    for (let k = 1, n = 0; n < platz; k++) {
      const q = baue(s, saat + k * 101), eng = 1 + k / 150; // findet sich nichts, darf es etwas ungleicher werden
      if (da.includes(reihe(q)) || Math.abs(q.probe - erster.probe) > 2.5 * eng || q.zuege.some((z) => Math.abs(z.at - zeit.get(z.linie)) > C.MINUTE * eng)) continue;
      p = q; n++; da.push(reihe(q));
    }
    p.zuege.forEach((z) => { z.at = zeit.get(z.linie); });
    return p;
  }
  function ordne(p) { const alt = p.zuege.slice().sort((a, b) => a.at - b.at), neu = new Map(alt.map((z, k) => [z.id, k])); p.ein.forEach((e) => e.cars.forEach((c) => { c.zug = neu.get(c.zug); })); alt.forEach((z, k) => { z.id = k; }); p.zuege = alt; }

  /** Dauerdienst: immer neue Züge, der Takt wird enger, bis der Fahrplan kippt. */
  function dauer(saat) {
    const rnd = wuerfel(saat), linien = [], muster = ['012', '021', '111', '112', '022', '121', '013'], zuege = [];
    for (let i = 0; i < 60; i++) { if (!linien.length) linien.push(...mische(rnd, ['N', 'O', 'S', 'W'])); zuege.push(linien.pop() + muster[Math.floor(rnd() * (i < 4 ? 3 : muster.length))]); }
    const n = zuege.reduce((s, z) => s + [...z.slice(1)].reduce((a, b) => a + +b, 0), 0), ein = []; for (let r = n; r > 0; r -= 6) ein.push(Math.min(6, r));
    const p = wuerfle({ gleise: 5, zuege, ein, grenze: 30, misch: 1.5, eis: 30, eisTakt: 45 }, saat); let t = 70; const fertig = [];
    p.zuege.forEach((z, i) => { t += z.soll.length * Math.max(5.5, 16 - i * 0.4); z.at = Math.ceil((t + 30) / C.MINUTE) * C.MINUTE; fertig[i] = t; });
    const letzter = new Map(); p.ein.forEach((e, j) => e.cars.forEach((c) => { if (!letzter.has(c.zug) || letzter.get(c.zug) < j) letzter.set(c.zug, j); }));
    p.ein.forEach((e) => { const erste = Math.min(...e.cars.map((c) => c.zug)); e.at = Math.max(0, fertig[erste] - 120); }); for (let j = p.ein.length - 2; j >= 0; j--) p.ein[j].at = Math.min(p.ein[j].at, p.ein[j + 1].at);
    p.eis.forEach((e) => { e.t += 200; }); p.dauer = true; return p;
  }

  const Plan = { SCHICHTEN, schicht, tag, wette, wetteKurz, dauer, probefahrt, rechner, wuerfle };
  if (typeof module !== 'undefined') module.exports = Plan; else window.Plan = Plan;
})();
