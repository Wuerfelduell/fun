/* Spielt auf einem nachgebauten Handy nur über sichtbare Knöpfe: Aufträge, Einkauf, Bahn, jede Störung an jeder Anlage,
   ein geplanter Stillstand und jeder Handgriff. Aufruf: node test/browser.js [Bildordner] [Teil]
   Teile: a bis d (Bedienung und je ein Viertel der Störungen), h (Handgriffe, oder einzeln h:kran,naht), n (Neues aus Ausbau 2 und alter Spielstand). Ohne Teil läuft alles; die Teile dürfen nebeneinander laufen. */
const { chromium, devices } = require('playwright'), path = require('path'), out = process.argv[2] || '/tmp', teil = process.argv[3] || 'abcdhn';
const url = process.env.URL || 'file://' + path.resolve(__dirname, '../index.html');
const fehler = []; const pruef = (ok, was) => { if (!ok) { fehler.push(was); console.log('FEHLER', was); } };
(async () => {
  const b = await chromium.launch(), c = await b.newContext({ ...devices['Pixel 7'] }), p = await c.newPage(); p.setDefaultTimeout(8000);
  p.on('pageerror', (e) => pruef(false, 'Skript: ' + e.stack.slice(0, 300))); p.on('console', (m) => m.type() === 'error' && pruef(false, m.text()));
  await p.goto(url); await p.tap('[data-a=los]');
  const tap = (s) => p.locator(s).first().tap({ timeout: 4000 }), nav = (n) => tap(`#nav button:nth-child(${n})`), zeit = (m) => p.evaluate((x) => Werk.schritt(x), m), warte = (ms) => p.waitForTimeout(ms);
  await nav(2); await tap('[data-a=annehmen]'); await tap('[data-a=annehmen]'); await tap('[data-w="auf|laufend"]'); await tap('[data-a=oeffne]'); await tap('[data-a=vor]:not([disabled])');
  pruef(await p.evaluate(() => Werk.S.auftraege.length) === 2, 'Aufträge angenommen');
  await nav(3); const g = await p.evaluate(() => Werk.S.geld); await tap('[data-a=kauf]'); pruef(await p.evaluate(() => Werk.S.geld) < g, 'Koks gekauft');
  await tap('[data-w="ein|aus"]'); await tap('[data-w=dispo]'); await tap('[data-w="ein|roh"]'); await tap('[data-a=dispo]'); await tap('[data-a=dlief] >> nth=1'); await tap('[data-a=dan]'); pruef(await p.evaluate(() => Werk.S.dispo.koks.an && Werk.S.dispo.koks.i === 1), 'Einkaufsbüro');
  await nav(4); await tap('[data-w="3|coils"]'); await zeit(120); pruef(await p.evaluate(() => Werk.S.loks[2].linie) === 'coils', 'Lok gewechselt');

  if (/^[a-dhn]*[a-d]/.test(teil)) {
  // Jede Störung nur mit Knöpfen beheben
  const alle = await p.evaluate((tl) => Object.entries(Daten.ANLAGE).flatMap(([i, a]) => Object.keys(a.teile).map((t) => [i, t, a.energie, 0])).filter((x, i) => tl.includes('abcd'[i % 4])), teil);
  const sperren = async (en) => { await tap('[data-a=sperren]'); for (const e of en) await tap(`[data-a=energie][data-w="${e}"]`); await tap('[data-a=sperrja]'); };
  for (const [id, t, en] of alle) {
    await p.evaluate(([i, x]) => { const S = Werk.S; S.stoer = {}; S.still = {}; S.geld = 5e6; S.tempo = 0; S.ofen.herd = 100; for (const k in S.teile) S.teile[k].w = .1; S.vorrat[i + '.' + x] = 0; S.teilWeg = []; S.ausbau.eaf = 1; S.letzterFall[i + '.' + x] = (Object.keys(S.teile).indexOf(i + '.' + x) >> 2) % 2; Werk.stoere(i, x); document.querySelector('#meldung').innerHTML = ''; Abstich.zeige('anlage', i); }, [id, t]);
    for (let n = await p.locator('[data-a=messen]').count(); n > 0; n--) await tap('[data-a=messen]');
    await tap(`[data-a=repariere][data-w="${id}|${t}"]`); await sperren(en); await zeit(4); await warte(460);
    await p.evaluate(() => Abstich.zeige('anlage', document.querySelector('[data-a=teil]').dataset.w.split('.')[0]));
    await tap('.still [data-a=teil]'); await tap('[data-a=teilja][data-w="1"]'); await zeit(430);
    await p.evaluate((i) => Abstich.zeige('anlage', i), id); pruef(await p.locator('[data-a=selbst]').count() === 1, `${id}.${t}: selbst anpacken`);
    await zeit(1200); await p.evaluate((i) => Abstich.zeige('anlage', i), id); await tap('[data-a=anfahren]'); await zeit(40); await warte(500);
    pruef(await p.locator('#modal h2').count() === 1 && !(await p.evaluate((i) => Werk.S.stoer[i], id)), `${id}.${t}: läuft wieder`); await tap('#modal [data-a=zu]');
  }
  console.log(alle.length, 'Störungen über Knöpfe behoben');
  // Falsche Diagnose: Fehler bleibt
  await p.evaluate(() => { Werk.S.vorrat['bb.walzen'] = 1; Werk.stoere('bb', 'dues'); Abstich.zeige('anlage', 'bb'); }); await tap('[data-a=repariere][data-w="bb|walzen"]'); await sperren(await p.evaluate(() => Daten.ANLAGE.bb.energie)); await zeit(200); await p.evaluate(() => Abstich.zeige('anlage', 'bb')); await tap('[data-a=anfahren]'); await zeit(40); pruef(await p.evaluate(() => !!Werk.S.stoer.bb), 'falsches Teil lässt Fehler stehen');
  await p.evaluate(() => { Werk.S.stoer = {}; Werk.S.still = {}; }); await nav(5); await warte(300); await tap('[data-a=planen][data-w=hochofen]'); await tap('[data-a=wahl] >> nth=0'); await tap('[data-a=wahl] >> nth=1'); await tap('[data-a=beginn][data-w="4"]'); await tap('[data-a=planja]'); pruef(await p.evaluate(() => Werk.S.still.hochofen.jobs.length) === 2, 'Stillstand geplant');

  }
  if (teil.startsWith('h:') ? false : teil.includes('n')) {
    // Alter Spielstand von vor dem Ausbau: läuft weiter, behält Stufe, Geld und Störung
    const alt = require('fs').readFileSync(path.join(__dirname, 'stand_v1.json'), 'utf8'), stand = JSON.parse(alt);
    await p.evaluate((x) => { Werk.setze(JSON.parse(x)); Werk.sichern(); Werk.setze = null; Werk.sichern = () => {}; localStorage.setItem('abstich.v1', x); }, alt); await p.reload(); await warte(300);
    const da = await p.evaluate(() => ({ stufe: Werk.stufe(), geld: Werk.S.geld, st: Object.keys(Werk.S.stoer), auf: Werk.S.auftraege.length })); pruef(da.stufe === 3 && Math.abs(da.geld - stand.geld) < 1e5 && da.st.join() === Object.keys(stand.stoer).join() && da.auf === stand.auftraege.length, 'alter Stand ' + JSON.stringify(da));
    for (const id of await p.evaluate(() => Object.keys(Daten.ANLAGE))) { await p.evaluate((i) => Abstich.zeige('anlage', i), id); await warte(60); }
    for (const id of da.st) { await p.evaluate((i) => Abstich.zeige('anlage', i), id); pruef((await p.locator('.stoer p').first().innerText()).length > 10, 'alte Störung hat Text'); }
    await p.evaluate(() => { Werk.S.stoer = {}; Werk.S.still = {}; for (const k in Werk.S.teile) Werk.S.teile[k].w = .05; Werk.schritt(3000); }); pruef(await p.evaluate(() => Number.isFinite(Werk.S.geld) && Number.isFinite(Werk.S.gas) && Werk.S.kurve.length > 90), 'alter Stand rechnet weiter');
    // Elektroofen bauen, Auftrag umstellen, schmelzen
    await p.evaluate(() => { const S = Werk.S; S.stoer = {}; S.still = {}; S.geld = 2e7; S.lose = []; S.plan = []; S.auftraege = []; for (const m of ['koks', 'feinerz', 'pellets']) S.lager[m] = 9000; S.lager.hbi = 0; S.angebote = [{ id: 9001, prod: 's355j2', n: 2, kunde: 'Windpark Nordsee', tage: 9, faktor: 1, ab: 1e9 }, { id: 9002, prod: 's355mc', n: 1, kunde: 'Profilbau Enns', tage: 9, faktor: 1.2, ab: 1e9, gruen: true }]; Abstich.zeige('anlage', 'eaf'); });
    await tap('[data-a=ausbau][data-w=eaf]'); await nav(2); await tap('[data-w="auf|anfragen"]'); await tap('[data-a=annehmen][data-w="9001"]'); await tap('[data-a=annehmen][data-w="9002"]'); await tap('[data-w="auf|laufend"]'); await tap('[data-a=oeffne][data-w="9001"]'); await tap('[data-a=ofen][data-w="9001|eaf"]'); await p.screenshot({ path: `${out}/auftrag.png` });
    await nav(3); await tap('[data-w="ein|roh"]'); await tap('[data-a=kauf][data-w="hbi|0"]'); pruef(await p.evaluate(() => Werk.S.unterwegs.some((u) => u.mat === 'hbi')), 'Eisenschwamm bestellt');
    const gr = await p.evaluate(() => { const S = Werk.S; S.lager.hbi = 2000; S.lager.schrott = 3000; let l; for (let i = 0; i < 400 && !l; i++) { Werk.schritt(10); S.stoer = {}; for (const k in S.teile) S.teile[k].w = .05; l = S.lose.find((x) => x.auf === 9002 && x.w.CO2); } return l && [l.w.CO2, l.w.CU, Werk.maengel(l).some((m) => m.k === 'CO2')]; }); pruef(gr && gr[0] < .8 && !gr[2], 'CO₂-arme Schmelze ' + gr);
    // Selbst blasen und selbst walzen über die Knöpfe, Abbruch lässt die Schmelze weiterlaufen
    for (const [id, a] of [['stahlwerk', 'blasen'], ['gb', 'walzen']]) {
      const ok = await p.evaluate(([i, x]) => { const S = Werk.S; if (i === 'gb') { const l = S.lose.find((q) => q.pos !== 'arbeit') || S.lose[0]; Object.assign(l, { prod: 's355j2', ort: 'gb', pos: 'warten', halt: 0, geprueft: false, hand: undefined }); } for (let n = 0; n < 200 && !Werk.uebernehmbar(i); n++) { S.stoer = {}; Werk.schritt(5); } S.tempo = 1; Abstich.zeige('anlage', i); return !!Werk.uebernehmbar(i); }, [id, a]); pruef(ok, a + ' möglich');
      await tap(`[data-a=${a}]`); await tap('[data-ab]'); pruef(await p.evaluate((i) => !Werk.inArbeit(i).halten && !Werk.inArbeit(i).hand, id), a + ': Abbruch');
    }
    await p.evaluate(() => Abstich.zeige('anlage', 'bb')); await tap('[data-a=kopiere]'); await p.screenshot({ path: `${out}/kopie.png` }); const von = await p.evaluate(() => { const b = document.querySelector('[data-a=kopieja]').dataset.w; Werk.S.rez.bb[b].kuehl = 77; return b; }); await tap(`[data-a=kopieja][data-w="${von}"]`); pruef(await p.evaluate(() => Object.values(Werk.S.rez.bb).filter((x) => x.kuehl === 77).length) === 2, 'Rezept übernommen');
    await tap('[data-a=menue]'); await tap('[data-a=ziele]'); await p.screenshot({ path: `${out}/ziele.png` }); await tap('#modal [data-a=zu]'); console.log('Neues geprüft');
  }
  // Handgriffe: jeder muss mit ruhiger Hand gut zu schaffen sein
  const HAND = {
    async kran(o) { for (let k = 0; k < 800; k++) { const s = await o.lage(); if (await o.aus()) return; const ziel = s.s.voll ? 300 : 38 + 46 * s.luken.indexOf(Math.max(...s.luken)); await o.zieh(ziel, 300); if (s.s.ph === 'frei' && Math.abs(s.s.x - ziel) < 6 && Math.abs(s.s.w) < .13 && Math.abs(s.s.wv) < .5) await o.knopf(0, 60); await warte(60); } },
    async abstich(o) { for (let k = 0; k < 1500; k++) { if (await o.aus()) return; const s = (await o.lage()).s; if (s.ph === 0) { if (s.heiss < .3) await o.runter(0); if (s.heiss > .65) await o.hoch(0); } else if (s.ph === 1) { await o.hoch(0); if (s.pf > .9) await o.knopf(0, 30); } else if (s.ph === 3) { if (!s.halt && s.masse < .1) await o.runter(0); if (s.masse > s.ziel - .03) await o.hoch(0); } await warte(25); } },
    async kreuz(o) { for (const i of [0, 4, 2, 6, 1, 5, 3, 7]) { const [x, y] = await o.ruf((l, a) => l.pos(a), i); await o.zieh(x, y); for (let k = 0; k < 200 && (await o.lage()).m[i] < .82; k++) await warte(12); await o.los(); } },
    async spritzen(o) { for (let k = 0; k < 300; k++) { const s = await o.lage(), i = s.d.indexOf(Math.min(...s.d)); if (s.d[i] > .93) break; const [, y] = await o.ruf((l, a) => l.wand(a), i); await o.zieh(150, y); await warte(40); } await o.los(); await o.knopf(0, 40); },
    async walze(o) { for (let k = 0; k < 700; k++) { if (await o.aus()) return; const s = (await o.lage()).s; if (s.warte > 0) { await o.hoch(0); } else { const v0 = s.v; let x = s.x, v = v0; while (v > .3) { v += (-v * .75 - 9) * .02; x += v * .02; } if (x < 246) await o.runter(0); else await o.hoch(0); } await warte(18); } },
    async richten(o) { for (const [key, plus, minus] of [['v', 1, 0], ['h', 3, 2]]) for (let k = 0; k < 30; k++) { const f = (await o.lage()).f[key]; if (Math.abs(f) < .02) break; await o.knopf(f > 0 ? minus : plus, 10); } await o.knopf(4, 20); },
    async gurt(o) { for (let k = 0; k < 400; k++) { if (await o.aus()) return; const s = (await o.lage()).s; await o.zieh(180 - (s.x * .025 + s.vx * .012) * 130 - s.wind * 1.8, 300); await warte(60); } },
    async naht(o) { let x = 42; for (let k = 0; k < 500; k++) { if (await o.aus()) return; const y = await o.ruf((l, a) => l.fuge(a), x); await o.zieh(x, y); x += .9; await warte(20); } },
    async schaben(o) { for (let r = 0; r < 14; r++) for (let x = 14; x < 350; x += 5) { if (await o.aus()) return; await o.zieh(r % 2 ? 350 - x : x, await o.ruf(() => 0, 0) || await p.evaluate(() => { const c = document.querySelector('#spiel canvas'); return c.clientHeight / c.clientWidth * 360 * .45; })); await warte(18); } },
    async blasen(o) { let kalt = false; for (let k = 0; k < 900; k++) { if (await o.aus()) return; const { s, te, c } = await o.lage(), ho = await p.evaluate(() => { const q = document.querySelector('#spiel canvas'); return q.clientHeight / q.clientWidth * 360; }), h = Math.max(0, Math.min(1, .5 + (.5 - s.schaum) * 1.4 - (s.p > .22 && s.p < .75 ? .22 : 0))); if (c < .046) { await o.knopf(2, 20); continue; } await o.zieh(180, ho * (.1 + .3 * (1 - h))); if (te > 1690 && !kalt) { kalt = true; await o.knopf(0, 20); } await warte(40); } },
    async walzen(o) { for (let k = 0; k < 900; k++) { if (await o.aus()) return; const l = await o.lage(), s = l.s, d = l.o.d; if (s.ph === 'halt') { const fast = s.h * .81 <= d, warten = s.h < d * 1.7 && s.T > l.o.et[1] + (fast ? -15 : 45); if (!warten) { const h = Math.max(d, s.h * .81), y = await p.evaluate(() => { const c = document.querySelector('#spiel canvas'); return c.clientHeight / c.clientWidth * 360 * .84; }); await o.zieh(await o.ruf((q, a) => q.xv(a), h), y); await o.los(); await o.knopf(0, 20); } } await warte(50); } },
    async klemmen(o) { const s = await o.lage(), y = await o.ruf((l) => [l.ky(), l.ay()], 0); for (let i = 0; i < 6; i++) { const a = s.folge[i]; await o.zieh(40 + i * 56, y[1] + 10); await o.los(); await o.zieh(40 + s.plan[a] * 56, y[0]); await o.los(); } await o.knopf(0, 20); },
  };
  for (const n of teil.startsWith('h:') ? teil.slice(2).split(',') : teil.includes('h') ? Object.keys(HAND) : []) {
    await p.evaluate((x) => { window.erg = undefined; Hand.start(x, 'Probe ' + x, (q) => { window.erg = q; }); }, n); await warte(120);
    const r = await p.locator('#spiel canvas').boundingBox(), f = r.width / 360; let unten = false; const mitte = async (i) => { const q = await p.locator(`#spiel [data-k="${i}"]`).boundingBox(); return [q.x + q.width / 2, q.y + q.height / 2]; }; let kd = false;
    const o = { lage: () => p.evaluate(() => (Hand.spiel ? JSON.parse(JSON.stringify(Hand.spiel.lage())) : {})), ruf: (fn, a) => p.evaluate(`(${fn})(Hand.spiel.lage(), ${JSON.stringify(a)})`), aus: () => p.locator('.urteil').count(),
      async zieh(x, y) { await p.mouse.move(r.x + x * f, r.y + y * f); if (!unten) { await p.mouse.down(); unten = true; } }, async los() { await p.mouse.up(); unten = false; },
      async runter(i) { if (kd) return; await p.mouse.move(...await mitte(i)); await p.mouse.down(); kd = true; }, async hoch() { if (kd) { await p.mouse.up(); kd = false; } },
      async knopf(i, ms) { const war = unten; if (unten) { await p.mouse.up(); unten = false; } await p.mouse.move(...await mitte(i)); await p.mouse.down(); await warte(ms); await p.mouse.up(); if (war) unten = false; } };
    const bild = warte(1500).then(() => p.screenshot({ path: `${out}/hand_${n}.png` })); try { await HAND[n](o); } catch (e) { if (!await o.aus()) pruef(false, n + ': ' + e.message.slice(0, 160)); } await bild; if (unten || kd) await p.mouse.up(); await warte(300);
    pruef(await o.aus() === 1, `${n}: kommt zum Ende`); if (await o.aus()) { const t = await p.locator('.urteil').innerText(); await tap('[data-weiter]'); const q = await p.evaluate(() => window.erg); console.log(n, q.toFixed(2), t.replace(/\n+/g, ' | ')); pruef(q > .6, `${n}: gut spielbar`); } else await tap('[data-ab]');
  }
  // Jedes Blatt darf nicht breiter sein als das Handy
  await p.setViewportSize({ width: 360, height: 640 }); for (const x of await p.evaluate(() => Object.keys(Daten.ANLAGE))) { await p.evaluate((i) => Abstich.zeige('anlage', i), x); const w = await p.evaluate(() => { const i = document.querySelector('#inhalt'); return [i.scrollWidth, i.clientWidth]; }); pruef(w[0] <= w[1], `${x} zu breit ${w}`); }
  for (const n of [2, 3, 4, 5]) { await nav(n); const w = await p.evaluate(() => { const i = document.querySelector('#inhalt'); return [i.scrollWidth, i.clientWidth]; }); pruef(w[0] <= w[1], `Blatt ${n} zu breit ${w}`); }
  // Speichern und Laden
  await p.evaluate(() => { Werk.S.gut = 17; Werk.sichern(); }); await p.reload(); pruef(await p.evaluate(() => Werk.S.gut) === 17, 'Stand geladen');
  await b.close(); console.log(fehler.length ? `${fehler.length} Fehler` : 'OK'); process.exit(fehler.length ? 1 : 0);
})();
