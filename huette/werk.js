/* Das Rechenmodell des Werks: ohne Bild und ohne Bedienung, läuft auch in Node (test/simulate.js).
   Zeit in Spielminuten, Mengen in Tonnen, Geld in Euro. Der Spielstand S ist reines JSON. */
(function (raum) {
'use strict';
const D = raum.Daten, { LOS, ANLAGE, PRODUKT, ROHSTOFF, LINIE, AUSBAU, STUFEN } = D, STUFEN_ALT = [0, 6, 16, 30, 48];
const TAG = 1440, SPEICHER = 'abstich.v1', EISEN = 160;
const klemm = (x, a, b) => Math.min(b, Math.max(a, x)), zuf = () => W.zufall();
const wahl = (l) => l[Math.floor(zuf() * l.length)];
let S = null;

const W = {
  zufall: Math.random, TAG, EISEN,
  get S() { return S; },
  melde: () => {}, // von der Oberfläche gesetzt: (text, art, ort)
};

/* ---------- Anfang, Speichern ---------- */
/** Felder, die später dazugekommen sind: alte Stände bekommen sie beim Laden */
const frisch = () => ({ gas: 150, energie: { ein: 0, aus: 0, erd: 0, geld: 0, gestern: null, faktor: 1 }, kurve: [], ziele: {}, stat: { reihe: 0, erste: 0, meister: 0, sorten: {}, ruhe: S ? S.t : 0, ofen: 0 }, letzterFall: {}, stufeMin: 0 });
function auffrischen() {
  if (!S.ziele) S.stufeMin = STUFEN_ALT.filter((x) => S.gut >= x).length - 1; // die Stufen sind weiter auseinandergerückt, niemand fällt zurück
  for (const [k, v] of Object.entries(frisch())) if (S[k] === undefined) S[k] = v;
  for (const k in ROHSTOFF) { S.lager[k] ??= 0; S.guete[k] ??= 1; S.schwefel[k] ??= 0; }
  for (const [id, a] of Object.entries(ANLAGE)) {
    for (const [key, , , , , , wert] of a.regler) for (const z of a.je === 'anlage' ? [S.reg[id] ??= {}] : Object.keys(PRODUKT).map((p) => (S.rez[id][p] ??= {}))) z[key] ??= wert;
    for (const [k, t] of Object.entries(a.teile)) { S.teile[id + '.' + k] ??= { w: .08 + zuf() * .3, faktor: 1 }; S.vorrat[id + '.' + k] ??= t.lief <= 1 ? 1 : 0; }
  }
  for (const l of S.lose) delete l.halten;
}
W.neu = () => {
  const reg = {}, rez = {}, teile = {}, vorrat = {};
  for (const [id, a] of Object.entries(ANLAGE)) {
    const werte = Object.fromEntries(a.regler.map((r) => [r[0], r[6]]));
    if (a.je === 'anlage') reg[id] = werte; else rez[id] = Object.fromEntries(Object.keys(PRODUKT).map((p) => [p, { ...werte }]));
    for (const [k, t] of Object.entries(a.teile)) { teile[id + '.' + k] = { w: .08 + zuf() * .5, faktor: 1 }; vorrat[id + '.' + k] = t.lief <= 1 ? 1 : 0; }
  }
  S = {
    v: 1, t: 6 * 60, geld: 5e6, ruf: 60, gut: 0, nr: 1, reg, rez, teile, vorrat, tempo: 1,
    lager: { koks: 3600, feinerz: 8200, pellets: 5400, kohle: 1700, schrott: 1500, hbi: 0 }, guete: Object.fromEntries(Object.keys(ROHSTOFF).map((k) => [k, 1])), schwefel: Object.fromEntries(Object.keys(ROHSTOFF).map((k) => [k, 0])),
    bunker: { koks: 420, pellets: 640, sinter: 1300, sinterQ: 1, feinerz: 1200 },
    unterwegs: [], teilWeg: [], pegel: 420, pegelZiel: 430,
    ofen: { si: .46, tm: 1478, herd: 190, haengt: 0, rate: 0, druck: 1.3 },
    becken: 29, pfannen: [1, 2, 3, 4].map((id) => ({ id, ort: 'ho', t: 0, tm: 0 })), abstich: null,
    lose: [], plan: [], auftraege: [], angebote: [], naechstesAngebot: 0,
    loks: [1, 2, 3].map((id) => ({ id, linie: ['roheisen', 'brammen', 'versand'][id - 1], seite: 0, rest: 0, last: [] })),
    still: {}, stoer: {}, trupp: { mech: 2, elek: 1, feuer: 1 }, ausbau: {}, dispo: {}, log: [], buch: { ein: 0, aus: 0, tage: [] }, farbe: null, berichte: [], ende: false, ...frisch(),
  };
  S.teile['baender.rollen'].w = 1.1; // die erste Störung kommt am ersten Tag, das Teil dafür liegt da
  for (let i = 0; i < 3; i++) neuesAngebot();
  // Zwei Schmelzen liegen schon als Brammen da, damit die Walzwerke gleich etwas zu tun haben
  for (const p of ['dd11', 's355j2']) { const l = neuesLos(p, 0); Object.assign(l.w, { C: .04, S: .009, H: 4, U: 28, seig: 1.4, riss: 0, schale: 0 }); l.ort = 'blager'; l.pos = 'fertig'; }
  return S;
};
W.laden = () => { try { const s = JSON.parse(localStorage.getItem(SPEICHER)); if (s && s.v === 1) { S = s; auffrischen(); return S; } } catch (e) { /* unlesbar: neu */ } return null; };
W.sichern = () => { try { if (S) localStorage.setItem(SPEICHER, JSON.stringify(S)); } catch (e) { /* ohne Speicher */ } };
W.setze = (s) => { S = s; auffrischen(); };
W.da = (id) => !ANLAGE[id].kauf || !!S.ausbau[ANLAGE[id].kauf];

const log = (text, art = 'info', ort = null) => { S.log.unshift({ t: S.t, text, art, ort }); S.log.length = Math.min(S.log.length, 60); W.melde(text, art, ort); };
const zahle = (x) => { S.geld -= x; if (x > 0) S.buch.aus += x; else S.buch.ein -= x; };

/* ---------- Zustand einer Anlage ---------- */
W.w = (id, teil) => S.teile[id + '.' + teil].w;
const schlimm = (id, teil) => klemm((W.w(id, teil) - .5) * 2, 0, 1.2); // 0 bis zur halben Lebensdauer, dann wächst die Wirkung
W.steht = (id) => !!S.stoer[id] || (S.still[id] && S.still[id].phase !== 'geplant');
W.stufe = () => { let s = 0; while (s + 1 < STUFEN.length && S.gut >= STUFEN[s + 1]) s++; return Math.max(s, S.stufeMin); };
W.platz = () => (S.ausbau.lager ? 8 : 4);
W.beckenPlatz = () => (S.ausbau.lager ? 16 : 9);
W.brammenPlatz = () => (S.ausbau.lager ? 24 : 12);
const lose = (ort, pos) => S.lose.filter((l) => l.ort === ort && (!pos || l.pos === pos));
W.lose = lose;
W.inArbeit = (id) => S.lose.find((l) => l.ort === id && l.pos === 'arbeit');
W.rezept = (id, prod) => (ANLAGE[id].je === 'anlage' ? S.reg[id] : S.rez[id][prod]);

function neuesLos(prod, auf) { const l = { id: S.nr++, prod, auf, ort: 'stahlwerk', pos: 'warten', w: {}, acc: {}, sum: 0, rest: 0 }; S.lose.push(l); return l; }

/* ---------- Wasser ---------- */
const kuehlkraft = () => klemm(1 - (S.becken - 29) * .009, .6, 1.12);
W.kuehlkraft = kuehlkraft;
function wasser(dt) {
  const pumpen = W.steht('wasser') ? 1.3 : S.reg.wasser.pumpen * (1 - .45 * schlimm('wasser', 'filter')) * (1 - .3 * schlimm('wasser', 'pumpe'));
  const last = 9 + (W.steht('hochofen') ? 2 : 10) + (W.inArbeit('strang') ? 6 : 0) + (W.inArbeit('bb') ? 7 : 0) + (W.inArbeit('gb') ? 4 : 0) + lose('becken').length * .5;
  const aussen = 11 + 3 * Math.sin((S.t / TAG - .35) * 2 * Math.PI) + 4 * schlimm('wasser', 'turm');
  const ziel = aussen + last * 1.55 / pumpen;
  S.becken += (klemm(ziel, 8, 62) - S.becken) * dt / 180;
  zahle(S.reg.wasser.pumpen * 9 * dt / 10);
}

/* ---------- Sinter und Bänder ---------- */
W.sinterWerte = () => {
  const r = S.reg.sinter, rost = schlimm('sinter', 'rost'), geb = schlimm('sinter', 'geblaese'), hb = schlimm('sinter', 'haube');
  const durch = 91 * (r.v / 2.4) * (1 + (4.6 - r.grus) * .05) * (1 + (1.8 - r.bas) * .06) * (1 + .12 * rost + .1 * geb);
  const roh = klemm((durch - 97) * .05, 0, .6);
  const festigkeit = klemm(1 - Math.max(0, 4.3 - r.grus) * .13 - Math.max(0, r.grus - 5.2) * .05 - roh * .6 - .12 * hb, .3, 1);
  return { durch, festigkeit, menge: 2.25 * (r.v / 2.4) * (1 - roh) * (1 - .15 * rost), roh };
};
function sinter(dt) {
  const b = S.bunker, laeuft = !W.steht('sinter') && b.feinerz > 0 && b.sinter < 1800;
  S.sinterLauf = laeuft; if (!laeuft) return;
  const w = W.sinterWerte(), m = w.menge * dt, g = w.festigkeit * S.guete.feinerz;
  b.sinterQ = (b.sinterQ * b.sinter + g * m) / (b.sinter + m); b.sinter += m; b.feinerz = Math.max(0, b.feinerz - m * .92);
  zahle(m * (2 + S.reg.sinter.grus * 1.1 + S.reg.sinter.bas * 2));
}
function baender(dt) {
  const b = S.bunker, L = S.lager, lauf = S.bandLauf = { erz: 0, koks: 0, sinter: 0 };
  if (W.steht('baender')) return;
  const rate = 4.5 * dt;
  const f = Math.min(rate, L.feinerz, 1600 - b.feinerz); if (f > 0) { L.feinerz -= f; b.feinerz += f; lauf.erz = 1; }
  const wa = S.reg.baender.band; // 0 Koks, 1 im Wechsel, 2 Pellets
  for (const [m, an, cap] of [['koks', wa < 2, 650], ['pellets', wa > 0, 1000]]) {
    if (!an) continue;
    const x = Math.min(rate * (wa === 1 ? .5 : 1), L[m], cap - b[m]); if (x > 0) { L[m] -= x; b[m] += x; lauf.koks = 1; lauf.was = m; }
  }
  lauf.sinter = b.sinter > 0 && !W.steht('hochofen') ? 1 : 0;
}

/* ---------- Hochofen ---------- */
W.ofenZiel = () => {
  const r = S.reg.hochofen, waerme = r.koks * S.guete.koks + Math.min(r.kohle, 170) * .9 * S.guete.kohle + Math.max(0, r.kohle - 170) * .3 + (r.hw * (1 - .1 * schlimm('hochofen', 'winderhitzer')) - 1120) * .13;
  const bedarf = 469 + (r.sinter - 62) * .15 + Math.max(0, S.reg.sinter.grus - 5.2) * 9 + (1 - S.guete.pellets) * 60;
  const ueber = waerme - bedarf;
  return { si: klemm(.48 + ueber * .0075, .1, 1.6), tm: klemm(1480 + ueber * .8, 1330, 1560) };
};
W.druck = () => {
  const r = S.reg.hochofen;
  return 1.36 * (r.wind / 100) ** 1.4 * (1 + (355 - r.koks) * .0022 + (r.kohle - 130) * .0013 + (1 - S.guete.koks) * 1.3 + (1 - S.bunker.sinterQ) * .7 + (62 - r.sinter) * .0015);
};
function hochofen(dt) {
  const o = S.ofen, r = S.reg.hochofen, b = S.bunker, steht = W.steht('hochofen');
  const zS = r.sinter / 100, bed = { koks: r.koks / 1000, sinter: 1.6 * zS, pellets: 1.6 * (1 - zS) };
  const leer = b.koks <= 5 || b.sinter <= 5 || b.pellets <= 5 || (r.kohle > 0 && S.lager.kohle <= 0);
  o.druck = steht ? 0 : W.druck();
  if (o.haengt > 0) o.haengt -= dt;
  else if (!steht && o.druck > 1.6 && zuf() < (o.druck - 1.55) * .16 * dt / 60 * 3) { o.haengt = 200; o.tm -= 28; o.si -= .1; log('Der Möller im Hochofen hängt und stürzt nach.', 'warn', 'hochofen'); }
  const blas = 1 - .1 * schlimm('hochofen', 'blasform') - .08 * schlimm('hochofen', 'gicht');
  o.leer = leer;
  o.rate = steht ? 0 : 1.72 * (r.wind / 100) * blas * (o.haengt > 0 ? .55 : 1) * (leer ? .15 : 1) * (S.guete.feinerz * zS + S.guete.pellets * (1 - zS));
  const m = o.rate * dt;
  if (m > 0) {
    b.koks = Math.max(0, b.koks - m * bed.koks); b.sinter = Math.max(0, b.sinter - m * bed.sinter); b.pellets = Math.max(0, b.pellets - m * bed.pellets);
    S.lager.kohle = Math.max(0, S.lager.kohle - m * r.kohle / 1000);
    const z = W.ofenZiel(); o.si += (z.si - o.si) * dt / 420; o.tm += (z.tm - o.tm) * dt / 420;
    if (leer) o.tm -= dt * .06;
  } else { o.tm -= dt * .05; o.si = Math.max(.12, o.si - dt * .00018); }
  o.tm = klemm(o.tm, 1280, 1560); o.herd += m;
  o.s = klemm(.03 + (1.8 - S.reg.sinter.bas) * .018 - (o.si - .46) * .015 + S.schwefel.koks + S.schwefel.kohle + S.schwefel.feinerz, .012, .09);
  zahle(m * 17 + (steht ? 30 * dt : 0));
  // Abstich: läuft, sobald ein leerer Wagen am Ofen steht
  if (S.abstich) {
    const p = S.pfannen.find((x) => x.id === S.abstich.p);
    if (S.abstich.bohrt > 0) S.abstich.bohrt -= dt;
    else {
      const x = Math.min(6.5 * dt * (o.tm < 1400 ? .5 : 1), EISEN - p.t, o.herd); o.herd -= x; p.t += x;
      if (p.t >= EISEN - .5) { Object.assign(p, { t: EISEN, tm: o.tm - 38, si: o.si, s: o.s, ort: 'ho', voll: true }); S.abstich = null; }
    }
  } else if (o.herd > 110 && !S.stoer.hochofen) {
    const p = S.pfannen.find((x) => x.ort === 'ho' && !x.voll); if (p) S.abstich = { p: p.id, bohrt: 8 };
  }
  if (o.herd > 400 && !o.warn) { o.warn = 1; log('Der Herd im Hochofen ist fast voll.', 'warn', 'hochofen'); }
  if (o.herd < 330) o.warn = 0;
  if (o.herd > 520 && !S.stoer.hochofen) { S.teile['hochofen.blasform'].w = 1.1; o.herd = 500; stoere('hochofen', 'blasform'); }
  if (o.tm < 1385 && !o.kalt) { o.kalt = 1; log('Das Roheisen ist unter 1385 °C. Der Hochofen wird kalt.', 'alarm', 'hochofen'); }
  if (o.tm > 1420) o.kalt = 0;
}

/** Notlösung, wenn das Roheisen nirgends hin kann: in die Grube kippen und als Masseln billig verkaufen */
W.grube = () => { const p = S.pfannen.find((x) => x.voll && x.ort !== 'zug'); if (!p) return false; Object.assign(p, { voll: false, t: 0 }); zahle(-EISEN * 130); log('Ein Pfannenwagen wurde in die Grube gekippt. Die Masseln bringen wenig Geld.', 'warn', 'bahn'); return true; };

/* ---------- Gas und Strom ---------- */
// Leistungen in MW, Energie in MWh, Preise in €/MWh. Gichtgas 1,6 MWh und Konvertergas 0,2 MWh je Tonne
const GASPLATZ = 400, KESSEL = 150, ERDGAS = 46;
W.GASPLATZ = GASPLATZ;
W.strompreis = (t = S.t) => { const h = t / 60 % 24; return (h < 6 ? 62 : h < 10 ? 128 : h < 16 ? 74 : h < 21 ? 142 : 84) * S.energie.faktor; };
W.teuer = (t = S.t) => { const h = t / 60 % 24; return (h >= 6 && h < 10) || (h >= 16 && h < 21); };
const STROM = { bb: 17, gb: 11, kw: 12, zn: 5, fb: 3, strang: 2, stahlwerk: 7, sinter: 5, hafen: 1 }, WAERME = { bb: 44, gb: 38, zn: 12, fb: 7, stahlwerk: 0, sinter: 3 };
function energie(dt) {
  const e = S.energie, h = dt / 60; let braucht = 6 + S.reg.wasser.pumpen * .8, warm = 0;
  for (const id in STROM) if (W.laeuft(id)) { braucht += STROM[id]; warm += WAERME[id] || 0; }
  if (W.laeuft('eaf')) braucht += S.reg.eaf.mw * .95;
  const gicht = S.ofen.rate * 60 * 1.6, konv = W.laeuft('stahlwerk') ? 34 : 0, wind = S.ofen.rate > 0 ? 48 : 0;
  let gas = S.gas + (gicht * (1 - .12 * schlimm('kraft', 'gasometer')) + konv - wind - warm) * h; e.fackel = 0;
  if (gas < 0) { e.erd -= gas; zahle(-gas * ERDGAS); gas = 0; }
  const steht = W.steht('kraft'), last = steht ? 0 : S.reg.kraft.fahr === 1 && W.teuer() ? 100 : S.reg.kraft.last;
  const dampf = Math.min(gas, KESSEL * last / 100 * h); gas -= dampf; if (gas > GASPLATZ) { e.fackel = (gas - GASPLATZ) / h; gas = GASPLATZ; }
  const macht = dampf / h * .37 * (1 - .2 * schlimm('kraft', 'turbine') - .15 * schlimm('kraft', 'kessel')), saldo = macht - braucht;
  S.gas = gas; e.macht = macht; e.braucht = braucht; e.zu = gicht + konv; e.warm = warm + wind; e.ein += macht * h; e.aus += braucht * h;
  const geld = saldo * h * W.strompreis() * (saldo > 0 ? .85 : 1.1); e.geld += geld; zahle(-geld);
}
function kurven() { if (S.t - (S.kurveT || 0) < 30) return; S.kurveT = S.t; S.kurve.push([Math.round(S.ofen.tm), Math.round(S.ofen.si * 100) / 100, Math.round(S.ofen.druck * 100) / 100]); if (S.kurve.length > 96) S.kurve.shift(); }

/* ---------- Prozesswerte: was die Anzeigen beim jetzigen Rezept zeigen ---------- */
/** Kupfer im Schrott in %, hängt am selben Einkauf wie der Schwefel: Stanzabfall 0,06, Schredder 0,32 */
W.schrottCu = () => .06 + S.schwefel.schrott * 43;
W.elektro = (prod) => {
  const r = S.reg.eaf, h = r.hbi / 100, z = S.rez.stahlwerk[prod], vak = z.beh === 2;
  const kwh = 430 + r.hbi * 1.5;
  return { C: vak ? .0075 : .05, S: (.03 * (1 - h) + S.schwefel.schrott * (1 - h)) * Math.exp(-2.1 * z.mg) * .5 + .0012, H: vak ? 1.7 : 5.2, U: 27, CU: W.schrottCu() * (1 - h), CO2: .36 + h * .85, kwh, zeit: 14 + kwh * LOS / 1000 / (r.mw * .95) * 60 };
};
W.schmelze = (prod, p, hand) => {
  const r = S.rez.stahlwerk[prod], tm = (p ? p.tm : S.ofen.tm - 60), si = p ? p.si : S.ofen.si, s = p ? p.s : S.ofen.s || .03;
  let te = 1658 + (tm - 1425) * .45 + (si - .46) * 170 - (r.schrott - 18) * 5.5 + (r.o2 - 52) * 9;
  if (hand) te = hand.te;
  let C = hand ? hand.C : klemm(.042 * Math.exp(-(r.o2 - 52) * .22) , .02, .35), sch = s * Math.exp(-2.1 * r.mg) * (1 - .3 * S.schwefel.schrott) + .0015 + S.schwefel.schrott * r.schrott / 100 * .5, H = 4.6;
  const nach = te < 1630; const tEnd = nach ? Math.min(1648, te + 26) : te; if (nach) C *= .7;
  let U = tEnd - 1630, zeit = 42 + (nach ? 18 : 0);
  if (r.beh === 1) { U = 27; sch *= .5; zeit += 14; }
  if (r.beh === 2) { U -= 15; C = Math.min(C, .0035 + Math.max(0, C - .035) * .3); H = 1.7; zeit += 18; }
  return { te, nach, C, S: sch, H, U, CU: W.schrottCu() * r.schrott / 100 + .004, CO2: 1.9, zeit };
};
W.breitband = (prod) => {
  const r = S.rez.bb[prod], d = PRODUKT[prod].d, k = kuehlkraft();
  const ET = 880 + (r.ofen - 1230) * .4 + (r.v - 10) * 8 + (d - 3) * 9;
  const HT = Math.max(60, ET - r.kuehl * 5.6 * k * (1 - .4 * schlimm('bb', 'dues')) * (3 / d) ** .45 * (10 / r.v) ** .6);
  return { ET, HT, PR: 32 + 75 * schlimm('bb', 'walzen'), zunder: r.ofen > 1265 ? 1 : 0, zeit: 620 / r.v };
};
W.grobblech = (prod, l) => {
  const r = S.rez.gb[prod], d = PRODUKT[prod].d;
  const ET = l && l.hand ? l.hand.ET : 955 + (r.ofen - 1170) * .4 - r.pause * 15 * (20 / d) ** .45 - 50 * schlimm('gb', 'ofen');
  return { ET, KR: .8 * (20 / d) + r.acc * .32 * kuehlkraft() * (20 / d) ** .9 * (1 - .4 * schlimm('gb', 'kuehlbalken')), zeit: 85 + r.pause * 7 };
};
W.kalt = (prod, l) => {
  const r = S.rez.kw[prod], ht = l && l.w.HT || 590;
  const kalt = PRODUKT[prod].wege.length === 2;
  return { BZ: 105 * (120 / r.v) * (1 - .3 * schlimm('kw', 'wanne')) * (1 - Math.max(0, ht - 640) * .0011), PL: (38 + 45 * schlimm('kw', 'walzen') - r.bieg) * .62, ...(kalt ? { GT: r.glueh, DG: r.dress } : {}), zeit: 78 * 120 / r.v + (kalt ? 12 : 0) };
};
W.zink = (prod) => { const r = S.rez.zn[prod]; return { GT: r.glueh - (r.v - 120) * .28, ZN: 138 * Math.sqrt(r.v / 120 * 300 / r.druck) * (1 + .3 * schlimm('zn', 'duese')), zeit: 82 * 120 / r.v }; };
W.lack = (prod) => { const r = S.rez.fb[prod]; return { LS: r.lack * (1 - .3 * schlimm('fb', 'lackwalze')), PMT: 226 + (r.ofen - 250) * .62 - (r.v - 80) * .8 - 26 * schlimm('fb', 'umluft'), zeit: 80 * 80 / r.v }; };
W.guss = (prod, l) => {
  const v = S.rez.strang[prod].vg, seg = schlimm('strang', 'segment'), U = l ? l.w.U : 28;
  return { U, seig: Math.max(.5, 1.35 + (v - 1.05) * 2.6 + (U - 27) * .035 + seg * 1.6), grenze: 1.5 - (U - 27) * .007 - .22 * schlimm('strang', 'kokille') - .15 * (1 - kuehlkraft()), zeit: LOS / (2.6 * v) };
};
const PROZESS = { bb: W.breitband, gb: W.grobblech, kw: W.kalt, zn: W.zink, fb: W.lack, strang: W.guss };
W.werte = (id, prod, l) => (id === 'stahlwerk' ? W.schmelze(prod, l && l.eisen, l && l.hand) : PROZESS[id] ? PROZESS[id](prod, l) : {});

/* ---------- Stahlwerk und Guss ---------- */
const ofen = (p) => { const a = S.auftraege.find((x) => x.id === p.auf); return a && a.ofen === 'eaf' && S.ausbau.eaf ? 'eaf' : 'ho'; };
W.geplant = (id) => S.plan.filter((p) => ofen(p) === (id === 'eaf' ? 'eaf' : 'ho'));
function elektroofen(dt) {
  if (!S.ausbau.eaf || W.steht('eaf')) return;
  let l = W.inArbeit('eaf');
  if (!l) {
    const i = S.plan.findIndex((x) => ofen(x) === 'eaf'), h = S.reg.eaf.hbi / 100, t = LOS * 1.08;
    S.eafWartet = i < 0 ? 'auftrag' : lose('stahlwerk', 'fertig').length >= 2 ? 'guss' : S.lager.schrott < t * (1 - h) ? 'schrott' : S.lager.hbi < t * h ? 'hbi' : null; if (S.eafWartet) return;
    const pl = S.plan.splice(i, 1)[0]; l = neuesLos(pl.prod, pl.auf); l.ort = 'eaf'; l.pos = 'arbeit'; l.gesamt = l.rest = W.elektro(l.prod).zeit; S.lager.schrott -= t * (1 - h); S.lager.hbi -= t * h;
  }
  const x = W.elektro(l.prod), { zeit, kwh, ...w } = x; l.rest -= dt * l.gesamt / zeit; mittle(l, w, dt); if (l.rest > 0) return;
  schliesse(l); l.ort = 'stahlwerk'; l.pos = 'fertig'; l.seit = S.t; const r = S.rez.stahlwerk[l.prod]; zahle(6000 + r.mg * 2600 + 3200 + (r.beh === 2 ? 5200 : 0));
}
/** Selbst übernehmen: während des Handgriffs steht die Schmelze (halten), danach gilt das Ergebnis statt des Rezepts */
W.uebernehmbar = (id) => { const l = W.inArbeit(id); return l && !l.hand && !l.halten && !W.steht(id) && l.rest / (id === 'gb' ? 1 : l.gesamt) > .15 ? l : null; };
W.uebernimm = (l, erg) => {
  delete l.halten; if (!erg) return; l.hand = erg; l.acc = {}; l.sum = 0; l.rest *= .7;
  if (erg.auswurf) { zahle(erg.auswurf * 9000); S.teile['stahlwerk.futter'].w += .006 * erg.auswurf; } if (erg.zuviel) S.teile['gb.walzen'].w += .02 * erg.zuviel;
};
function stahlwerk(dt) {
  if (W.steht('stahlwerk')) return;
  let l = W.inArbeit('stahlwerk');
  if (!l) {
    if (lose('stahlwerk', 'fertig').length >= 2 || S.lager.schrott < 60) { S.stahlWartet = S.lager.schrott < 60 ? 'schrott' : 'guss'; return; }
    const p = S.pfannen.find((x) => x.ort === 'sw' && x.voll && !x.weg); if (!p) { S.stahlWartet = 'eisen'; return; }
    S.stahlWartet = null;
    const i = S.plan.findIndex((x) => ofen(x) !== 'eaf'), pl = i >= 0 ? S.plan.splice(i, 1)[0] : { prod: 'dd11', auf: 0 }; l = neuesLos(pl.prod, pl.auf); l.pos = 'arbeit';
    l.eisen = { tm: p.tm, si: p.si, s: p.s }; const x = W.schmelze(l.prod, l.eisen); l.gesamt = l.rest = x.zeit;
    S.lager.schrott -= LOS * S.rez.stahlwerk[l.prod].schrott / 100 * .9; Object.assign(p, { t: 0, voll: false });
  }
  if (l.halten) return;
  const x = W.schmelze(l.prod, l.eisen, l.hand); l.rest -= dt; mittle(l, { C: x.C, S: x.S, H: x.H, U: x.U, CU: x.CU, CO2: x.CO2, te: x.te }, dt);
  if (l.rest > 0) return;
  const r = S.rez.stahlwerk[l.prod]; schliesse(l); if (l.hand && x.te >= 1645 && x.te <= 1685 && !stahlMangel(l)) ziel('blasen'); l.pos = 'fertig'; l.seit = S.t;
  zahle(6500 + r.mg * 2600 + r.o2 * 25 + [0, 3200, 5200][r.beh] + (x.nach ? 2500 : 0));
  if (l.w.te > 1690) S.teile['stahlwerk.futter'].w += .012;
  if (x.nach) log(`Schmelze ${l.id} war mit ${Math.round(x.te)} °C zu kalt und wurde nachgeblasen.`, 'info', 'stahlwerk');
}
const stahlMangel = (l) => W.maengel(l).some((m) => ['C', 'S', 'H', 'CU'].includes(m.k));
const mittle = (l, w, dt) => { for (const [k, v] of Object.entries(w)) if (k !== 'zeit' && k !== 'grenze' && k !== 'nach') l.acc[k] = (l.acc[k] || 0) + v * dt; l.sum += dt; };
const schliesse = (l) => { for (const k in l.acc) l.w[k] = l.acc[k] / l.sum; l.acc = {}; l.sum = 0; };

function guss(dt) {
  if (W.steht('strang')) return;
  let l = W.inArbeit('strang');
  if (!l) {
    if (lose('blager').length >= W.brammenPlatz()) { S.gussWartet = 'platz'; return; }
    l = lose('stahlwerk', 'fertig')[0]; if (!l) { S.gussWartet = 'stahl'; return; }
    if (S.rez.strang[l.prod].kuehl === 1 && lose('becken').length >= W.beckenPlatz()) { S.gussWartet = 'becken'; return; }
    S.gussWartet = null; l.w.U -= Math.max(0, S.t - l.seit - 20) * .12; l.ort = 'strang'; l.pos = 'arbeit'; l.gesamt = l.rest = W.guss(l.prod, l).zeit;
    if (l.w.U < 9) { S.lose.splice(S.lose.indexOf(l), 1); nachholen(l); S.teile['strang.verteiler'].w += .12; zahle(38000); log(`Schmelze ${l.id} ist im Verteiler eingefroren: nur ${Math.round(l.w.U)} °C Überhitzung.`, 'alarm', 'strang'); return; }
  }
  const x = W.guss(l.prod, l), v = S.rez.strang[l.prod].vg; l.rest -= dt * (LOS / (2.6 * v) > 0 ? l.gesamt / x.zeit : 1); mittle(l, { seig: x.seig }, dt);
  if (v > x.grenze && zuf() < (v - x.grenze) * 1.6 * dt / 60) {
    S.lose.splice(S.lose.indexOf(l), 1); nachholen(l); S.teile['strang.segment'].w += .15; zahle(90000);
    log('Durchbruch am Strangguss: Die Schale ist gerissen, eine Schmelze ist verloren.', 'alarm', 'strang'); S.teile['strang.kokille'].w = 1; stoere('strang', 'kokille'); return;
  }
  if (l.rest > 0) return;
  schliesse(l); const k = S.rez.strang[l.prod].kuehl, p = PRODUKT[l.prod]; zahle(3200);
  l.w.riss = p.heikel && k === 1 ? 1 : 0; l.w.schale = p.sicht && k === 0 ? 1 : 0; if (k === 2) l.w.H = Math.max(1.2, l.w.H - 2.2);
  l.warm = k === 0; if (k === 0) { l.ort = 'blager'; l.pos = 'fertig'; } else { l.ort = k === 1 ? 'becken' : 'haube'; l.pos = 'arbeit'; l.gesamt = l.rest = k === 1 ? 240 : 900; }
}
function kuehlen(dt) {
  for (const l of S.lose) if (l.ort === 'becken' || l.ort === 'haube') {
    l.rest -= dt * (l.ort === 'becken' ? (W.steht('wasser') ? .25 : kuehlkraft()) : 1);
    if (l.rest <= 0 && lose('blager').length < W.brammenPlatz() + 3) { l.ort = 'blager'; l.pos = 'fertig'; }
  }
}

/* ---------- Walz- und Bandanlagen ---------- */
const KOSTEN = { bb: 3400, gb: 5200, kw: 3000, zn: 3000, fb: 4200 };
function strasse(id, dt) {
  if (W.steht(id)) return;
  let l = W.inArbeit(id);
  if (!l) {
    if (lose(id, 'fertig').length >= W.platz()) return;
    l = lose(id, 'warten').sort((a, b) => frist(a) - frist(b))[0]; if (!l) return;
    if (id === 'fb') { const f = S.farbe; const gl = lose(id, 'warten').find((x) => x.farbe === f); if (gl) l = gl; }
    l.pos = 'arbeit'; l.gesamt = l.rest = 1; l.dran = S.t; l.ruest = id === 'fb' && l.farbe !== S.farbe ? 60 : 0; if (id === 'fb') S.farbe = l.farbe;
  }
  if (l.ruest > 0) { l.ruest -= dt; return; }
  if (l.halten) return;
  const x = PROZESS[id](l.prod, l), zeit = x.zeit * (l.warm && (id === 'bb' || id === 'gb') ? .85 : 1);
  l.rest -= dt / zeit; mittle(l, x, dt);
  if (l.rest > 0) return;
  schliesse(l); l.pos = 'fertig'; l.halt = (l.halt || 0) + 1;
  zahle(KOSTEN[id] - (l.warm && l.halt === 1 ? 1500 : 0) + (id === 'zn' ? l.w.ZN * 45 : id === 'fb' ? l.w.LS * 260 : 0));
  if (id === 'bb' && S.rez.bb[l.prod].ofen < 1190) S.teile['bb.walzen'].w += .012;
  if (l.halt >= PRODUKT[l.prod].wege.length) pruefe(l);
}
const frist = (l) => { const a = S.auftraege.find((x) => x.id === l.auf); return a ? a.bis : 1e12; };
function weiterreichen() { // im Kaltwerk läuft das Band ohne Bahn weiter
  for (const l of S.lose) if (l.pos === 'fertig' && l.halt && l.halt < PRODUKT[l.prod].wege.length && l.ort !== 'bb') {
    const z = PRODUKT[l.prod].wege[l.halt]; if (lose(z, 'warten').length < W.platz()) { l.ort = z; l.pos = 'warten'; }
  }
}

/* ---------- Prüfen und Ausliefern ---------- */
W.soll = (prod, a) => (a && a.gruen ? [...PRODUKT[prod].soll, ['CO2', null, .8]] : PRODUKT[prod].soll);
W.maengel = (l) => W.soll(l.prod, S.auftraege.find((x) => x.id === l.auf)).filter(([k, a, b]) => { const v = l.w[k], n = D.WERT[k].nk, r = v == null ? null : +v.toFixed(n); return r != null && ((a != null && r < a) || (b != null && r > b)); }).map(([k, a, b]) => { const v = l.w[k]; const hoch = b != null && v > b; return { k, v, a, b, hoch, warum: hoch ? D.WERT[k].hoch : D.WERT[k].tief }; });
function pruefe(l) {
  const m = W.maengel(l); l.gut = !m.length; l.geprueft = true;
  const z = S.stat; z.reihe = m.length ? 0 : z.reihe + 1; if (z.reihe >= 10) ziel('reihe10'); if (z.reihe >= 40) ziel('reihe40'); if (!m.length && l.hand && l.hand.ET) ziel('walz');
  if (m.length) {
    S.berichte.unshift({ t: S.t, los: l.id, prod: l.prod, auf: l.auf, m, neu: 1 }); S.berichte.length = Math.min(20, S.berichte.length);
    nachholen(l); l.auf = 0; log(`Prüfung nicht bestanden: Schmelze ${l.id}, ${PRODUKT[l.prod].name}. Der Bericht liegt bei den Aufträgen.`, 'warn', l.ort);
  } else l.auf && (S.auftraege.find((a) => a.id === l.auf) || {}).fertig++;
}
function nachholen(l) { const a = S.auftraege.find((x) => x.id === l.auf); if (a) a.fehlt++; }
W.nachplanen = (a) => { if (!a.fehlt) return; for (let i = 0; i < a.fehlt; i++) S.plan.unshift({ prod: a.prod, auf: a.id }); a.fehlt = 0; };
W.vorziehen = (a) => { const v = S.plan.filter((p) => p.auf === a.id); S.plan = [...v, ...S.plan.filter((p) => p.auf !== a.id)]; };
W.passt = (l, a) => !a.gruen || (l.w.CO2 != null && l.w.CO2 < .85);
W.umwidmen = (l, a) => { // eine noch ungewalzte Schmelze einem anderen Auftrag geben
  if (!W.passt(l, a)) return false;
  if (l.halt || !['strang', 'becken', 'haube', 'blager', 'stahlwerk'].includes(l.ort)) return false;
  const alt = S.auftraege.find((x) => x.id === l.auf), i = S.plan.findIndex((p) => p.auf === a.id);
  if (i >= 0) S.plan.splice(i, 1); else if (a.fehlt > 0) a.fehlt--; else return false;
  if (alt) alt.fehlt++; const p = PRODUKT[a.prod]; l.prod = a.prod; l.auf = a.id;
  if (l.ort !== 'stahlwerk' && l.ort !== 'strang') { l.w.riss = p.heikel && !l.warm && l.w.H > 2.4 ? 1 : 0; l.w.schale = p.sicht && l.warm ? 1 : 0; }
  return true;
};
function liefere(l) {
  S.lose.splice(S.lose.indexOf(l), 1);
  const p = PRODUKT[l.prod], a = S.auftraege.find((x) => x.id === l.auf);
  let preis = p.preis * LOS;
  if (!l.gut) preis *= .5; else if (!a) preis *= .78; else preis *= a.faktor * (S.t > a.bis ? .88 : 1);
  zahle(-preis); if (!l.gut) return;
  S.gut++; S.stat.sorten[l.prod] = 1; if (Object.keys(S.stat.sorten).length >= 9) ziel('sorten'); if (S.gut >= 100) ziel('hundert'); if (p.wege.includes('fb')) ziel('bunt');
  const vor = W.stufe(); if (S.gut === STUFEN[vor] && vor > S.stufeMin) log(`Neue Kunden fragen an: ${Object.values(PRODUKT).filter((x) => x.stufe === vor).map((x) => x.name).join(' und ')}.`, 'gut');
  if (!a) return; a.weg++;
  if (a.weg >= a.n) {
    const spaet = S.t > a.bis; ziel('ware'); if (!spaet && a.n >= 8) ziel('gross'); if (a.gruen) ziel('gruen'); S.auftraege.splice(S.auftraege.indexOf(a), 1); S.ruf = klemm(S.ruf + (spaet ? -3 : 3), 0, 100);
    log(`${a.kunde}: Auftrag ${spaet ? 'verspätet' : 'pünktlich'} geliefert.`, spaet ? 'warn' : 'gut');
  }
}

/* ---------- Bahn ---------- */
const zielplatz = (z) => W.platz() - lose(z, 'warten').length - S.loks.reduce((n, k) => n + k.last.filter((i) => { const l = S.lose.find((x) => x.id === i); return l && l.ziel === z; }).length, 0);
W.wartend = (linie) => {
  if (linie === 'roheisen') return S.pfannen.filter((p) => p.ort === 'ho' && p.voll).length;
  if (linie === 'brammen') return lose('blager', 'fertig').length;
  if (linie === 'coils') return S.lose.filter((l) => l.ort === 'bb' && l.pos === 'fertig' && !l.geprueft).length;
  return S.lose.filter((l) => l.geprueft && l.pos === 'fertig').length;
};
function bahn(dt) {
  if (W.steht('bahn')) return;
  for (const k of S.loks) {
    if (k.rest > 0) { k.rest -= dt; if (k.rest <= 0) ankunft(k); continue; }
    if (k.wunsch !== undefined) { k.linie = k.wunsch; delete k.wunsch; k.seite = 0; if (k.linie) { k.rest = 12; k.fahrt = 12; k.leer = true; k.wechsel = true; } continue; }
    if (!k.linie) continue;
    if (k.linie === 'roheisen') {
      const voll = S.pfannen.filter((p) => p.ort === 'ho' && p.voll), leer = S.pfannen.filter((p) => p.ort === 'sw' && !p.voll);
      if (k.seite === 0 && voll.length) { k.last = [voll[0].id]; voll[0].ort = 'zug'; los(k); }
      else if (k.seite === 0 && leer.length) los(k);
      else if (k.seite === 1 && (leer.length || voll.length)) { k.last = leer.map((p) => p.id); leer.forEach((p) => { p.ort = 'zug'; }); los(k); }
    } else if (k.seite === 1) los(k);
    else {
      const auf = []; let q = [];
      if (k.linie === 'brammen') q = lose('blager', 'fertig').sort((a, b) => frist(a) - frist(b)).map((l) => (l.ziel = PRODUKT[l.prod].wege[0], l));
      if (k.linie === 'coils') q = lose('bb', 'fertig').filter((l) => !l.geprueft).sort((a, b) => frist(a) - frist(b)).map((l) => (l.ziel = 'kw', l));
      if (k.linie === 'versand') q = S.lose.filter((l) => l.geprueft && l.pos === 'fertig').sort((a, b) => frist(a) - frist(b));
      const max = k.linie === 'versand' ? 3 : 2;
      const frei = {};
      for (const l of q) { if (auf.length >= max) break; if (k.linie !== 'versand') { frei[l.ziel] ??= zielplatz(l.ziel); if (frei[l.ziel] <= 0) continue; frei[l.ziel]--; } auf.push(l); }
      if (auf.length) { auf.forEach((l) => { l.pos = 'fahrt'; l.von = l.ort; l.ort = 'zug'; }); k.last = auf.map((l) => l.id); los(k); }
    }
  }
  for (const p of S.pfannen) if (p.voll && p.ort !== 'zug' || p.voll) { p.tm -= dt * .17; if (p.tm < 1240 && !p.baer) { p.baer = 1; } if (p.baer && p.ort !== 'zug') { Object.assign(p, { voll: false, t: 0, baer: 0, ort: 'rep', bis: S.t + 600 }); zahle(25000); log('In einem Pfannenwagen ist das Roheisen erstarrt. Er muss ausgebrochen werden.', 'alarm', 'bahn'); } }
  for (const p of S.pfannen) if (p.ort === 'rep' && S.t > p.bis) { p.ort = 'ho'; }
}
function los(k) { k.fahrt = k.rest = LINIE[k.linie].fahrt * (1 + .4 * schlimm('bahn', 'weiche')); k.leer = !k.last.length; k.wechsel = false; }
function ankunft(k) {
  if (k.wechsel) { k.wechsel = false; k.leer = false; return; }
  k.seite = 1 - k.seite; const last = k.last; k.last = [];
  if (k.linie === 'roheisen') { for (const i of last) S.pfannen.find((p) => p.id === i).ort = k.seite ? 'sw' : 'ho'; return; }
  for (const i of last) { const l = S.lose.find((x) => x.id === i); if (!l) continue; if (k.linie === 'versand') liefere(l); else { l.ort = l.ziel; l.pos = 'warten'; delete l.ziel; } }
}
W.lok = (id, linie) => { const k = S.loks.find((x) => x.id === id); if (!k) return; if (k.rest <= 0 && !k.last.length && k.linie === linie) return; if (k.linie === linie) delete k.wunsch; else k.wunsch = linie; };

/* ---------- Einkauf und Hafen ---------- */
W.pegelText = () => (S.pegel < 250 ? 'Niedrigwasser: halbe Ladung' : S.pegel > 600 ? 'Hochwasser: Schifffahrt gesperrt' : 'normal');
W.bestelle = (mat, i) => {
  const r = ROHSTOFF[mat], a = r.angebote[i], t = a.bahn ? r.menge : S.pegel < 250 ? r.menge / 2 : r.menge;
  if (S.geld - t * a.preis < -1.5e6) return 'Die Bank gibt dafür keinen Kredit.';
  zahle(t * a.preis); S.unterwegs.push({ mat, i, t, voll: t, bahn: !!a.bahn, an: S.t + a.tage * TAG * (.85 + zuf() * .3), da: false }); return null;
};
W.bestelleTeil = (key, eil) => { const [a, b] = key.split('.'), t = ANLAGE[a].teile[b]; zahle(t.preis * 1000 * (eil ? 2.5 : 1)); S.teilWeg.push({ key, an: S.t + (eil ? 420 : t.lief * TAG) }); };
function ein(mat, i, t) { const a = ROHSTOFF[mat].angebote[i], L = S.lager[mat] + 1; S.guete[mat] = (S.guete[mat] * L + a.q * t) / (L + t); S.schwefel[mat] = (S.schwefel[mat] * L + a.s * t) / (L + t); S.lager[mat] += t; }
W.schiff = () => S.unterwegs.find((u) => u.da && !u.bahn);
function hafen(dt) {
  S.pegel = klemm(S.pegel + (S.pegelZiel - S.pegel) * dt / 1800, 140, 720);
  if (zuf() < dt / (TAG * 2.2)) S.pegelZiel = wahl([190, 230, 330, 400, 430, 460, 520, 640]);
  for (const u of S.unterwegs) if (!u.da && S.t >= u.an) { if (!u.bahn && S.pegel > 600) continue; u.da = true; if (!u.bahn) log(`Ein Schiff mit ${ROHSTOFF[u.mat].name} hat angelegt.`, 'info', 'hafen'); }
  for (const u of S.unterwegs.filter((x) => x.da && x.bahn)) { const x = Math.min(u.t, 7 * dt, Math.max(0, ROHSTOFF[u.mat].platz - S.lager[u.mat])); u.t -= x; ein(u.mat, u.i, x); }
  const s = W.schiff(); S.kranLauf = false;
  if (s && !W.steht('hafen')) { const x = Math.min(s.t, 9 * dt * (S.ausbau.kran ? 2 : 1) * (1 - .35 * schlimm('hafen', 'seile')), Math.max(0, ROHSTOFF[s.mat].platz - S.lager[s.mat])); if (x > 0) { s.t -= x; ein(s.mat, s.i, x); S.kranLauf = true; } }
  S.unterwegs = S.unterwegs.filter((u) => !(u.da && u.t <= .5));
  for (const u of S.teilWeg) if (S.t >= u.an) { S.vorrat[u.key]++; const [a, b] = u.key.split('.'); log(`Ersatzteil da: ${ANLAGE[a].teile[b].name}, ${ANLAGE[a].name}.`, 'info'); }
  S.teilWeg = S.teilWeg.filter((u) => S.t < u.an);
  if (S.ausbau.dispo) for (const [m, d] of Object.entries(S.dispo)) if (d.an) { const da = S.lager[m] + S.unterwegs.filter((u) => u.mat === m).reduce((n, u) => n + u.t, 0); if (da < d.unter && !W.bestelle(m, d.i)) log(`Einkauf bestellt ${ROHSTOFF[m].name}.`, 'info'); }
}
W.selbstEntladen = (q) => { const s = W.schiff(); if (!s) return 0; const x = Math.min(s.t, 1500 * q, Math.max(0, ROHSTOFF[s.mat].platz - S.lager[s.mat])); s.t -= x; ein(s.mat, s.i, x); return x; };

/* ---------- Verschleiß, Störung, Stillstand ---------- */
const LAEUFT = { hafen: () => S.kranLauf, baender: () => true, sinter: () => S.sinterLauf, hochofen: () => S.ofen.rate > 0, wasser: () => true, bahn: () => S.loks.some((k) => k.rest > 0), kraft: () => S.energie.macht > 0 };
W.laeuft = (id) => !W.steht(id) && (LAEUFT[id] ? !!LAEUFT[id]() : !!W.inArbeit(id));
function verschleiss(dt) {
  for (const [id, a] of Object.entries(ANLAGE)) {
    if (!W.laeuft(id)) continue;
    const eile = id === 'bb' ? 1.4 : id === 'eaf' ? .5 + S.reg.eaf.mw / 170 : 1;
    for (const k of Object.keys(a.teile)) {
      const p = S.teile[id + '.' + k]; p.w += dt / (a.teile[k].leben * TAG) * p.faktor * eile;
      if (p.w > .82 && zuf() < (p.w - .8) ** 2 * 1.1 * dt / 60) { stoere(id, k); break; }
    }
  }
}
function stoere(id, teil) { if (S.stoer[id]) return; const s = S.still[id]; if (s && s.phase !== 'geplant') return; delete S.still[id]; const key = id + '.' + teil, n = ANLAGE[id].teile[teil].faelle.length, f = S.letzterFall[key] === undefined ? Math.floor(zuf() * n) : (S.letzterFall[key] + 1) % n; S.letzterFall[key] = f; S.stat.ruhe = S.t; S.stoer[id] = { teil, fall: f, seit: S.t, gem: [], falsch: [] }; if (id === 'hochofen') S.abstich = null; log(`Störung: ${ANLAGE[id].name} steht.`, 'alarm', id); }
W.stoere = stoere;
W.fall = (id) => { const s = S.stoer[id]; return ANLAGE[id].teile[s.teil].faelle[s.fall || 0]; };
W.messen = (id, k) => { const s = S.stoer[id]; if (!s || s.gem.includes(k)) return; s.gem.push(k); W.schritt(8); };
W.befund = (id, k) => { const f = W.fall(id); return f.b[k] || ANLAGE[id].mess[k][1]; };

W.planeStill = (id, teile, inStd) => { S.still[id] = { start: S.t + inStd * 60, phase: 'geplant', jobs: teile.map((teil) => ({ teil, rest: ANLAGE[id].teile[teil].dauer * 60, st: 'wartet', q: 1 })) }; };
W.absagen = (id) => { if (S.still[id] && S.still[id].phase === 'geplant') delete S.still[id]; };
/** Freischalten abgeschlossen. fehlt = Energien, die nicht gesperrt wurden. */
W.freigeben = (id, fehlt) => {
  const s = S.still[id]; if (!s || s.phase !== 'sperren') return;
  if (fehlt.length) { S.ruf = klemm(S.ruf - 6, 0, 100); zahle(60000); s.jobs.forEach((j) => { j.rest += 180; }); log(`Beinahe-Unfall bei ${ANLAGE[id].name}: nicht gesperrt war ${fehlt.join(' und ')}. Die Arbeit ruhte drei Stunden.`, 'alarm', id); }
  s.phase = 'arbeit'; s.beginn = S.t;
};
/** Selbst angepackt: q von 0 bis 1 */
W.selbst = (id, teil, q) => { const j = S.still[id] && S.still[id].jobs.find((x) => x.teil === teil); if (!j || j.selbst) return; j.selbst = true; if (q > .9 && ++S.stat.meister >= 5) ziel('hand'); j.q = .55 + .65 * q; j.rest *= 1 - .75 * (.4 + .6 * q); };
W.anfahren = (id) => { const s = S.still[id]; if (s && s.phase === 'bereit') { s.phase = 'probe'; s.rest = 30; } };
W.truppFrei = (g) => S.trupp[g] - Object.values(S.still).reduce((n, s) => n + (s.phase === 'arbeit' ? s.jobs.filter((j) => j.st === 'laeuft' && ANLAGE_von(s).teile[j.teil].gewerk === g).length : 0), 0);
const ANLAGE_von = (s) => ANLAGE[Object.keys(S.still).find((k) => S.still[k] === s)];
function stillstaende(dt) {
  for (const [id, s] of Object.entries(S.still)) {
    if (s.phase === 'geplant') {
      if (S.t >= s.start && !(W.inArbeit(id) && !['hochofen'].includes(id)) && !(id === 'hochofen' && S.abstich)) { s.phase = 'sperren'; log(`Stillstand ${ANLAGE[id].name}: Die Anlage steht und wartet auf das Freischalten.`, 'warn', id); }
    } else if (s.phase === 'arbeit') {
      for (const j of s.jobs) {
        const t = ANLAGE[id].teile[j.teil], key = id + '.' + j.teil;
        if (j.st === 'wartet') { j.grund = S.vorrat[key] <= 0 ? 'teil' : W.truppFrei(t.gewerk) <= 0 ? 'trupp' : null; if (!j.grund) { S.vorrat[key]--; j.st = 'laeuft'; } }
        else if (j.st === 'laeuft') { j.rest -= dt; if (j.rest <= 0) { j.st = 'fertig'; S.teile[key] = { w: 0, faktor: 1 / j.q }; } }
      }
      if (s.jobs.every((j) => j.st === 'fertig')) { s.phase = 'bereit'; log(`${ANLAGE[id].name}: Alle Arbeiten sind fertig.`, 'gut', id); }
    } else if (s.phase === 'probe') {
      s.rest -= dt; if (s.rest > 0) continue;
      const st = S.stoer[id]; delete S.still[id];
      if (st && !s.jobs.some((j) => j.teil === st.teil)) { st.falsch.push(...s.jobs.map((j) => j.teil)); log(`${ANLAGE[id].name} läuft nicht an. Der Fehler ist noch da.`, 'alarm', id); }
      else { if (st) { S.gefunden = { id, teil: st.teil, fall: st.fall || 0, erst: !st.falsch.length, t: S.t }; if (!st.falsch.length && ++S.stat.erste >= 3) ziel('nase'); delete S.stoer[id]; } log(`${ANLAGE[id].name} läuft wieder.`, 'gut', id); }
    }
  }
}

/* ---------- Aufträge ---------- */
const KUNDEN = { bb: ['Rohrwerk Traun', 'Profilbau Enns', 'Lkw-Rahmen Steyr'], gb: ['Brückenbau Innviertel', 'Baumaschinen Lingen', 'Windpark Nordsee', 'Druckbehälter Wels'], kw: ['Waschmaschinen Ried', 'Regalbau Marchtrenk', 'Möbelwerk Perg'], zn: ['Autowerk Graz', 'Türenwerk Győr', 'Autowerk Dingolfing'], fb: ['Fassaden Salzburg', 'Dach und Wand Krems', 'Garagentore Rohrbach'] };
const FARBEN = [['Ziegelrot', '#9c3b26'], ['Anthrazit', '#3a4148'], ['Reinweiß', '#eceee6'], ['Moosgrün', '#3f5a3a'], ['Enzianblau', '#25507e']];
function neuesAngebot() {
  const st = W.stufe(), moegl = Object.keys(PRODUKT).filter((k) => PRODUKT[k].stufe <= st);
  const gew = moegl.map((k) => 1 + (PRODUKT[k].stufe === st ? 1.4 : 0) - (S.angebote.some((a) => a.prod === k) ? .8 : 0)); let x = zuf() * gew.reduce((a, b) => a + b, 0), i = 0; while ((x -= gew[i]) > 0) i++;
  const prod = moegl[i], p = PRODUKT[prod], n = 2 + Math.floor(zuf() * (Math.min(st, 6) + 3)) + (st >= 3 && zuf() < .15 ? 4 : 0), weg = p.wege[p.wege.length - 1];
  const tage = 1 + n * .16 + p.wege.length * .35 + zuf() * 1.3, eil = tage < 2 ? 1.08 : 1;
  const gruen = !!S.ausbau.eaf && zuf() < .4 && !p.soll.some(([k, , b]) => k === 'C' && b < .0075);
  S.angebote.push({ id: S.nr++, prod, n, kunde: wahl(KUNDEN[weg]), tage: Math.round(tage * 4) / 4, faktor: Math.round((.94 + S.ruf / 900 + zuf() * .12) * eil * (gruen ? 1.2 : 1) * 100) / 100, gruen, ab: S.t + TAG * (.8 + zuf()), ...(weg === 'fb' ? { farbe: wahl(FARBEN) } : {}) });
}
W.annehmen = (id) => {
  const i = S.angebote.findIndex((a) => a.id === id); if (i < 0) return; const a = S.angebote.splice(i, 1)[0];
  S.auftraege.push({ id: a.id, prod: a.prod, n: a.n, kunde: a.kunde, bis: S.t + a.tage * TAG, faktor: a.faktor, farbe: a.farbe, gruen: a.gruen, ofen: a.gruen ? 'eaf' : 'ho', fertig: 0, weg: 0, fehlt: 0 });
  for (let k = 0; k < a.n; k++) S.plan.push({ prod: a.prod, auf: a.id });
};
W.storno = (id) => { const a = S.auftraege.find((x) => x.id === id); if (!a) return; S.auftraege.splice(S.auftraege.indexOf(a), 1); S.plan = S.plan.filter((p) => p.auf !== id); S.lose.forEach((l) => { if (l.auf === id) l.auf = 0; }); S.ruf = klemm(S.ruf - 7, 0, 100); };
function auftraege(dt) {
  S.angebote = S.angebote.filter((a) => a.ab > S.t);
  if (S.t >= S.naechstesAngebot) { if (S.angebote.length < 5) neuesAngebot(); S.naechstesAngebot = S.t + 150 + zuf() * 260 * (1.4 - S.ruf / 125); }
  for (const a of [...S.auftraege]) if (S.t > a.bis + 2.5 * TAG) { log(`${a.kunde} hat den Auftrag gekündigt.`, 'alarm'); W.storno(a.id); }
  for (const l of S.lose) if (l.auf && !l.farbe) { const a = S.auftraege.find((x) => x.id === l.auf); if (a && a.farbe) l.farbe = a.farbe[1]; }
}

W.kaufe = (k) => {
  const a = AUSBAU[k], n = S.ausbau[k] || 0; if (n >= a.max || S.geld < a.preis * 1e6 || (a.ab || 0) > W.stufe()) return false; zahle(a.preis * 1e6); S.ausbau[k] = n + 1;
  if (k === 'lok') S.loks.push({ id: S.loks.length + 1, linie: null, seite: 0, rest: 0, last: [] });
  if (k === 'pfanne') S.pfannen.push({ id: S.pfannen.length + 1, ort: 'ho', t: 0, tm: 0 });
  if (k === 'mech' || k === 'feuer') S.trupp[k]++;
  return true;
};

/* ---------- Ziele ---------- */
function ziel(k) { if (S.ziele[k]) return; const z = D.ZIELE.find((x) => x[0] === k); S.ziele[k] = S.t; zahle(-z[3] * 1000); log(`Ziel erreicht: ${z[1]}. Prämie ${z[3]}.000 €.`, 'gut'); }
function ziele(dt) {
  const z = S.stat; z.ofen = S.ofen.rate > 0 && S.ofen.tm >= 1465 && S.ofen.tm <= 1500 ? z.ofen + dt : 0; if (z.ofen >= TAG) ziel('ofen24'); if (S.t - z.ruhe >= 3 * TAG) ziel('ruhe');
}
function tageswechsel() {
  const e = S.energie; if (e.ein >= e.aus && e.aus > 0) ziel('strom');
  const f = wahl([.8, .9, 1, 1, 1.1, 1.25, 1.7]); if (f > 1.5) log('Windflaute in halb Europa: Strom kostet heute fast das Doppelte.', 'warn', 'kraft');
  S.energie = { ...e, gestern: { ein: e.ein, aus: e.aus, erd: e.erd, geld: e.geld }, ein: 0, aus: 0, erd: 0, geld: 0, faktor: f };
}

/* ---------- Ein Zeitschritt ---------- */
function klein(dt) {
  const tag = Math.floor(S.t / TAG); S.t += dt;
  hafen(dt); baender(dt); sinter(dt); wasser(dt); hochofen(dt); stahlwerk(dt); elektroofen(dt); guss(dt); kuehlen(dt);
  for (const id of ['bb', 'gb', 'kw', 'zn', 'fb']) strasse(id, dt);
  weiterreichen(); bahn(dt); verschleiss(dt); stillstaende(dt); auftraege(dt); energie(dt); kurven(); ziele(dt);
  zahle(195 * dt); // Löhne und Fixkosten, rund 280.000 € am Tag
  if (Math.floor(S.t / TAG) > tag) { S.buch.tage.push({ t: tag + 1, ein: S.buch.ein, aus: S.buch.aus, geld: S.geld }); S.buch.tage = S.buch.tage.slice(-14); S.buch.ein = S.buch.aus = 0; tageswechsel(); }
  if (S.geld < 0 && !S.minus) { S.minus = 1; log('Das Konto ist im Minus. Bei 3 Mio. € Schulden übernimmt die Bank das Werk.', 'alarm'); } if (S.geld > 3e5) S.minus = 0;
  if (S.geld < -3e6) S.ende = true;
}
W.schritt = (min) => { while (min > 0 && !S.ende) { const d = Math.min(2, min); klein(d); min -= d; } };
W.log = log;
raum.Werk = W;
})(typeof window === 'undefined' ? globalThis : window);
