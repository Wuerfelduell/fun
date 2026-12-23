/* Der Betrieb hinter den Straßen: Unterhalt, Extras am Straßenrand, Aufträge der Bürgermeister, Großprojekte und Tagesbilanz.
 * Hängt sich wie materials.js an Game an und läuft auch ohne Browser. */
(function (root) {
'use strict';
const node = typeof require !== 'undefined' && typeof module !== 'undefined';
const KP = node ? require('./junctions.js') : root.KP, SIM = node ? require('./sim.js') : root.SIM;
const { CELL, CLS, DX, DY, T, half } = KP, { Game, W, H, TOWNS, DT, DAY, DAYS } = SIM;

/* ---- Stellschrauben ---- */
const UPKEEP = [0, 0, 7, 17, 25];          /* T€ je km und Tag bei normalem Unterhalt */
const CARE = [                              /* Unterhalt: Kosten, Ziel-Zustand, Tempo der Erneuerung je Tag */
  { name: 'Flickwerk', text: 'Billig. Nach ein paar Tagen fahren alle Schlangenlinien um die Löcher.', cost: 0.3, aim: 0.15, up: 0.3 },
  { name: 'Ordentlich', text: 'Hält die Straßen in Schuss, ohne zu glänzen.', cost: 1, aim: 0.78, up: 0.7 },
  { name: 'Wie geleckt', text: 'Immer frischer Asphalt. Darauf fährt es sich etwas schneller.', cost: 1.8, aim: 1, up: 1.2 },
];
const REWARD = [140, 220, 360, 600, 1000, 1700, 2800, 4200]; /* Lohn eines normalen Auftrags je Stufe */
const OPEN = 3, STEP = 6;                   /* offene Aufträge; Sekunden zwischen zwei Abrechnungen */

const EXTRAS = {
  tafel: { name: 'Werbetafel', cost: 45, lvl: 0, day: 1, max: l => 3 + 2 * l, text: 'Verdient an jedem, der davor steht. Je mehr Stau, desto mehr Geld.' },
  blitzer: { name: 'Blitzer', cost: 60, lvl: 1, day: 4, max: l => 2 + 2 * l, text: 'Kassiert bei Rasern, und an Kreuzungen in der Nähe kracht es seltener. Beliebt macht er nicht.' },
  pannen: { name: 'Pannenhilfe', cost: 160, lvl: 1, day: 22, max: l => 1 + l, text: 'Räumt Unfälle, Bäume und Liegenbleiber im Umkreis von 14 km dreimal so schnell weg.' },
  rast: { name: 'Raststätte', cost: 320, lvl: 3, day: 20, max: l => 2 * l - 3, text: 'Nur an der Autobahn. Wer weit fährt, macht Pause und zahlt Raststättenpreise.' },
};
const GAPS = { tafel: 3, blitzer: 6, pannen: 6, rast: 8 }; /* Mindestabstand zu einem gleichen Extra in Feldern */
const REACH = 14;

const ART = {
  zwerg: { name: 'Riesenzwerg', cost: 40, text: 'Vier Meter Gartenzwerg.' },
  spargel: { name: 'Der Spargel', cost: 60, text: 'Offiziell ein Leuchtturm.' },
  kuh: { name: 'Betonkuh', cost: 80, text: 'Muht nicht. Zum Glück.' },
  rohr: { name: '„Begegnung IV“', cost: 160, text: 'Rostiges Rohr. Der Künstler war auch ratlos.' },
  ufo: { name: 'Ufo', cost: 220, text: 'Gelandet und keine Ausfahrt gefunden.' },
  gold: { name: 'Dein Denkmal', cost: 0, text: 'Du. In Gold. Sechs Meter hoch.', proj: 'gold' },
};

const PROJECTS = {
  funk: { name: 'Verkehrsleitzentrale', lvl: 2, cost: 900, days: 0.6, text: 'Ein Raum voller Bildschirme und eine Kaffeemaschine.', gain: 'Nur noch halb so viele Unfälle.' },
  bahn: { name: 'Straßenbahn', lvl: 3, cost: 2600, days: 1, text: 'Fährt überall hin, wo gerade keiner wohnt.', gain: 'Jedes siebte Auto bleibt in der Garage.' },
  leise: { name: 'Flüsterasphalt', lvl: 4, cost: 5500, days: 1, text: 'So leise, dass man wieder die Nachbarn hört.', gain: 'Unterhalt kostet ein Drittel weniger, die Leute sind zufriedener.' },
  flug: { name: 'Flughafen-Ausbau', lvl: 5, cost: 11000, days: 1.5, text: 'Eröffnung: bald. Ganz bestimmt.', gain: 'Doppelt so viele Reisende.' },
  gold: { name: 'Dein Denkmal', lvl: 7, cost: 45000, days: 2, text: 'Du, in Gold, sechs Meter hoch.', gain: 'Du stellst es auf einen Kreisel deiner Wahl. Mehr kann man nicht erreichen.' },
};
const MISHAPS = [
  'Der Brandschutz wurde vergessen. Komplett.', 'Die Rolltreppen sind zu kurz.', 'In der Baugrube wohnt jetzt eine seltene Kröte. Sie heißt Gisela.', 'Der Architekt hat Meter und Fuß verwechselt.',
  'Alle Türen gehen nach innen auf. Auch die am Notausgang.', 'Das Dach ist fertig. Leider auf dem Nachbarhaus.', 'Der Bauleiter ist im Urlaub, und keiner weiß wo.', 'Das Fundament wurde nach dem Plan von 1974 gegossen.',
  'Die Ausschreibung hat der Schwager gewonnen.', 'Es fehlen 4.000 Unterschriften und ein Kugelschreiber.',
];
const RADIO = [
  'Auf der Landstraße kommt Ihnen ein Traktor entgegen. Er hat Vorfahrt. Immer.', 'Freie Fahrt auf allen Strecken. Kleiner Scherz.', 'Ein Hörer meldet: Er steht. Mehr wollte er nicht sagen.',
  'Achtung, auf der Fahrbahn liegt ein Sofa. Es ist frei.', 'Wer gerade im Kreisel fährt: Sie dürfen auch wieder raus.', 'Bitte bilden Sie eine Rettungsgasse. Nein, nicht so.',
  'Heute wird geblitzt. Wo, sagen wir nicht. Es ist die Stelle hinter der Kurve.', 'Die Baustelle wird pünktlich fertig, meldet die Baustelle.', 'Ein Falschfahrer meldet: Hunderte!', 'Der Stau löst sich auf. Dahinter fängt der nächste an.',
  'Das Navi empfiehlt: Bitte wenden. Seit 40 Minuten.', 'Der Bürgermeister fährt heute Rad. Bitte hupen.', 'Glückwunsch an den Fahrer im roten Kombi: Der Blinker geht seit 12 km.', 'Reißverschluss heißt: immer einer. Einer!',
  'Eine Ente führt acht Küken über die Hauptstraße. Wir melden uns, wenn es weitergeht.', 'Die Umleitung führt zurück zur Umleitung.',
];
const ADS = ['Hier könnten Sie stehen. Tun Sie ja.', 'Bestattungen Krause: Fahr ruhig weiter so', 'Na, auch im Stau?', 'Zu Fuß wären Sie schon da.', 'Hupen hilft! Nicht.', 'Eis! 400 m zurück', 'Bahnfahren. Haha.', 'Ruf doch mal Mutti an'];

const any = a => a[Math.random() * a.length | 0], round = n => n < 100 ? Math.round(n / 5) * 5 : n < 1000 ? Math.round(n / 10) * 10 : Math.round(n / 50) * 50;
const mid = e => { const c = e >> 1, x = c % W, y = (c / W) | 0; return e & 1 ? [x, y + 0.5] : [x + 0.5, y]; };
const list = q => q.length > 1 ? q.slice(0, -1).join(', ') + ' und ' + q[q.length - 1] : q[0];

/* ---- Aufträge: make liefert Vorgaben oder null, got den Fortschritt gegenüber goal ---- */
const JOBS = {
  weg: { w: 4, days: 3, /* schneller von Ort zu Ort */
    make(b, g) {
      const h = g.clock(), A = g.towns.filter(t => t.on); if (h < 6 || h > 20) return null; let best = null;
      for (let i = 0; i < 14; i++) {
        const p = any(A), q = any(A), d = Math.abs(p.x - q.x) + Math.abs(p.y - q.y); if (p === q || d < 12 || d > 26 + g.level * 5) continue;
        const w = b.way(p, q); if (!w) continue; const goal = Math.floor(w.t > w.fr * 1.6 ? Math.min(w.t * 0.72, w.fr * 0.95) : Math.min(w.t * 0.8, w.fr * 0.86)), ideal = d * CELL / CLS[2].v; if (goal < ideal * 1.25 + 6) continue;
        const r = w.t / ideal; if (!best || r > best.r) best = { r, a: p.i, b: q.i, t0: Math.round(w.t), goal, pay: 0.8 + d / 22 };
      }
      return best;
    },
    text: (j, g) => `Von ${g.towns[j.a].name} nach ${g.towns[j.b].name} dauert es ${j.t0} Minuten. Schaff es in ${j.goal}.`,
    now(j, b, g) { const w = b.way(g.towns[j.a], g.towns[j.b]); if (w) j.now = Math.round(w.t); const h = g.clock(); j.hit = w && w.t <= j.goal && h > 5 && h < 21 ? (j.hit || 0) + 1 : 0; return j.hit > 1; },
    state: j => `Gerade ${j.now || j.t0} Minuten`, part: j => Math.max(0, Math.min(1, (j.t0 - (j.now || j.t0)) / (j.t0 - j.goal))), show: (j, g) => [g.towns[j.a], g.towns[j.b]] },
  typ: { w: 3, days: 3, /* einen neuen Knotenpunkt ausprobieren */
    make(b, g) { const L = Object.keys(T).filter(i => !T[i].hidden && T[i].cost && T[i].lvl <= g.level && !g.stamps[i] && T[i].cost < 200 + g.money * 1.4); if (!L.length) return null; const type = any(L); return { type, goal: 40, pay: 0.5 + T[type].cost * 0.7 / REWARD[g.level] }; },
    text: j => `Wir wollen auch mal was Besonderes: Bau ein Exemplar von „${T[j.type].name}“ und lass 40 Autos durch.`,
    now(j, b, g) { j.now = 0; for (const p of g.net.placed.values()) if (p.type === j.type) j.now = Math.max(j.now, Math.min(40, p.served || 0)); return !!g.stamps[j.type] || j.now >= 40; }, state: j => `${j.now || 0} von 40 Autos` },
  km: { w: 2, days: 3,
    make(b, g) { const c = g.level < 3 ? 2 : 3; return { cls: c, goal: (c === 2 ? 12 : 10) + 4 * g.level, from: b.km[c], pay: 0.6 + 0.12 * g.level }; },
    text: j => `Bau ${j.goal} km ${j.cls === 2 ? 'Hauptstraße' : 'Autobahn'}. Ausbauen zählt auch.`, now(j, b) { j.now = Math.min(j.goal, b.km[j.cls] - j.from); return j.now >= j.goal; }, state: j => `${j.now || 0} von ${j.goal} km` },
  maut: { w: 2, days: 2,
    make(b, g) { const L = b.days.slice(-2).map(d => d.maut || 0); if (!L.length || Math.max(...L) < 60) return null; return { goal: round(Math.max(...L) * 1.25), pay: 0.8 }; },
    text: j => `Nimm an einem einzigen Tag ${j.goal.toLocaleString('de-DE')} T€ Maut ein.`, now(j, b) { j.now = Math.round(b.today()); return j.now >= j.goal; }, state: j => `Heute ${(j.now || 0).toLocaleString('de-DE')} T€` },
  gruen: { w: 2, days: 3,
    make(b, g) { const L = g.towns.filter(t => t.on && g.green[t.i] < 84); if (!L.length) return null; const t = L.reduce((p, q) => g.green[q.i] < g.green[p.i] ? q : p); return { a: t.i, goal: Math.min(96, g.green[t.i] + 12), pay: 0.7 }; },
    text: (j, g) => `${g.towns[j.a].name} sieht nur noch Asphalt. Bring das Grün auf ${j.goal} %.`, now(j, b, g) { j.now = g.green[j.a]; return j.now >= j.goal; }, state: j => `Gerade ${j.now} %`, show: (j, g) => [g.towns[j.a]] },
  unfall: { w: 3, days: 2,
    make(b, g) { let r = null; for (const [k, h] of g.works.hist) { const J = b.nodeAt(k); if (h.n > 2 && J && g.works.level(J) > 0 && (!r || h.n > r.n)) r = { k, n: h.n, lv: g.works.level(J) }; } return r && { cell: r.k, n: r.n, lv: r.lv, goal: 1, pay: 0.75 }; },
    text: (j, g, b) => `Bei ${b.near(j.cell % W, (j.cell / W) | 0).name} hat es an einer Kreuzung schon ${j.n} mal gekracht. Bau sie sicherer um.`, now(j, b, g) { const J = b.nodeAt(j.cell); return !J || g.works.level(J) < j.lv; }, state: () => 'Noch genauso gefährlich', show: j => [{ x: j.cell % W, y: (j.cell / W) | 0 }] },
  kunst: { w: 1, days: 3,
    make(b, g) { if (g.level < 1) return null; const L = g.towns.filter(t => t.on && !b.artNear(t)); return L.length ? { a: any(L).i, goal: 1, pay: 0.6 } : null; },
    text: (j, g) => `${g.towns[j.a].name} hat keine Kultur. Bau dort einen Kreisel und stell etwas Schönes drauf. Oder irgendwas.`, now: (j, b, g) => b.artNear(g.towns[j.a]), state: () => 'Bisher nur Gras', show: (j, g) => [g.towns[j.a]] },
  gate: { w: 2, days: 3,
    make(b, g) { const L = g.level < 2 ? [] : g.gates.map((q, i) => i).filter(i => !g.gateOn(g.gates[i])); return L.length ? { gate: any(L), goal: 1, pay: 1.8 } : null; },
    text: (j, g) => `Schließ die Autobahn ${g.gates[j.gate].name} an. Dort warten Leute mit Geld.`, now: (j, b, g) => g.gateOn(g.gates[j.gate]), state: () => 'Noch nicht angeschlossen', show: (j, g) => [g.gates[j.gate]] },
  bahn: { w: 1, days: 3,
    make(b, g) { const L = [...g.rail.X.values()].filter(X => X.t > 60 && X.ts / X.t > 0.12); return L.length ? { x: L.reduce((p, q) => q.ts > p.ts ? q : p).x, goal: 1, pay: 0.7 } : null; },
    text: (j, g, b) => `Am Bahnübergang bei ${b.near(j.x, g.rail.y).name} altern die Leute vor der Schranke. Schaff ihn ab.`, now: (j, b, g) => g.rail.under.has(j.x) || !g.rail.X.has(j.x), state: () => 'Schranke noch da', show: (j, g) => [{ x: j.x, y: g.rail.y }] },
};

class Betrieb {
  constructor(g) {
    this.g = g; this.ex = new Map(); this.cond = new Map(); this.care = 1; this.km = { 2: 0, 3: 0 }; this.ver = 0; this.at = []; this.flash = [];
    this.jobs = []; this.done = 0; this.next = 30; this.last = ''; this.uid = 1; this.proj = {}; this.days = []; this.led = {}; this.day = this.date(); this.m0 = g.money; this.t0 = g.total; this.trips0 = 0; this.hits0 = 0;
    this.t1 = 0; this.t6 = 0; this.radio = 150; this.cat = null; this.poor = false; this.verT = 0; this.cost = 0; this.inc = 0; this.side = 0;
    this.own = new Set(); for (const q of g.gates) for (let i = 0, x = q.x, y = q.y; i < 2; i++) { this.own.add(g.net.ek(x, y, q.d)); x += DX[q.d]; y += DY[q.d]; } /* die Stummel am Kartenrand unterhält der Bund */
  }
  date() { return Math.floor(this.g.hours() / 24); }
  has(id) { return !!this.proj[id] && this.proj[id].left <= 0; }
  /* ---- Kasse ---- */
  book(k, n) { this.led[k] = (this.led[k] || 0) + n; }
  gain(k, n) { if (this.g.sandbox) return; this.g.money += n; this.book(k, n); if (k !== 'auftrag') this.inc += n; }
  perMin() { return this.g.perMin() + this.side - this.cost * 60 / DAY; } /* was je Minute hängen bleibt, ohne Bauen */
  spend(k, n) { this.cat = k; this.g.pay(n); this.cat = null; }
  today() { return this.g.total - this.t0; }
  crashes() { let n = 0; for (const h of this.g.works.hist.values()) n += h.n; return n; }
  /* laufender Tag als Bilanz, der Rest sind Förderung und Kleinkram */
  sheet() {
    const g = this.g, d = { d: this.day, maut: this.today(), ...this.led }, sum = Object.keys(d).reduce((a, k) => k === 'd' ? a : a + d[k], 0), rest = g.sandbox ? 0 : g.money - this.m0 - sum;
    if (Math.abs(rest) >= 1) d.rest = rest; return Object.assign(d, { net: g.sandbox ? sum : g.money - this.m0, trips: g.trips - this.trips0, sat: Math.round(g.sat) });
  }
  close() {
    const g = this.g, s = this.sheet(); this.days.push(s); if (this.days.length > 14) this.days.shift();
    this.led = {}; this.day = this.date(); this.m0 = g.money; this.t0 = g.total; this.trips0 = g.trips; this.poor = false; g.events.push({ k: 'day', s });
  }
  /* ---- Orte und Wege ---- */
  near(x, y) { let b = null, bd = 1e9; for (const t of this.g.towns) if (t.on) { const d = Math.hypot(t.x - x, t.y - y); if (d < bd) { bd = d; b = t; } } return b; }
  nodeAt(k) { const o = this.g.net.owner.get(k); return this.g.net.nodes.get(o ? this.g.key(o.x, o.y) : k) || null; }
  artNear(t) { for (const p of this.g.net.placed.values()) if (p.art && Math.hypot(p.x - t.x, p.y - t.y) < 9) return true; return false; }
  door(t) { let b = null, bd = 1e9; for (const q of this.g.b.values()) if (q.t === t.i && q.acc) { const d = Math.hypot(q.x - t.x, q.y - t.y); if (d < bd) { bd = d; b = q; } } return b; }
  /* Fahrzeit von Ortsmitte zu Ortsmitte auf dem schnellsten Weg, Maut egal: t jetzt, fr bei leerer Straße */
  way(p, q) {
    const A = this.door(p), Z = this.door(q), tr = this.g.tr; if (!A || !Z) return null; const s = tr.goals(A), z = tr.goals(Z), r = tr.route(s, z, 1e9); if (!r) return null;
    let t = 0, fr = 0; r.forEach((D, i) => { const a = i ? 0 : (s.find(o => o.D === D) || { s: 0 }).s / D.len, e = i < r.length - 1 ? 1 : (z.find(o => o.D === D) || { s: D.len }).s / D.len, f = Math.max(0, e - a); t += D.tt * f; fr += D.fr * f; if (i < r.length - 1) { const m = D.to.tm[D.ta * 4 + r[i + 1].fa] || 0; t += m; fr += m; } });
    return { t, fr, r };
  }
  /* ---- Zustand der Straßen ---- */
  edges(L) { const g = this.g, E = []; for (let i = 1; i < L.seq.length; i++) { const [x, y] = L.seq[i - 1], [a, b] = L.seq[i]; E.push(g.net.ek(x, y, a > x ? 0 : a < x ? 2 : b > y ? 1 : 3)); } return E; }
  mine(L) { return L.cls > 1; }
  mark() { /* nach jedem Umbau: Tempo je Zustand setzen, Extras ihren Straßen zuordnen */
    const g = this.g, pos = new Map(); for (const k of this.cond.keys()) if ((g.net.edges.get(k) || 0) < 2) this.cond.delete(k);
    for (const L of g.net.links) { if (this.mine(L)) this.grade(L); for (const e of this.edges(L)) if (this.ex.has(e)) pos.set(e, L); }
    this.at = [];
    for (const [e, x] of this.ex) {
      const L = pos.get(e); if (!L || g.net.lev.get(e) || x.k === 'rast' && (L.cls < 3 || g.net.road(x.c % W, (x.c / W) | 0) || g.net.owner.has(x.c))) { this.ex.delete(e); g.events.push({ k: 'gone', x }); continue; }
      const [mx, my] = mid(e), p = L.P.reduce((a, q) => Math.hypot(q.x - mx * CELL, q.y - my * CELL) < Math.hypot(a.x - mx * CELL, a.y - my * CELL) ? q : a), v = e & 1, o = half(L.cls) + (v ? x.k === 'tafel' ? 14 : x.k === 'pannen' ? 12 : 6 : 3), c = x.k === 'rast';
      const a = e >> 1, at = i => (g.b.has(a + i) ? 1 : 0) + (g.b.has(a + W + i) ? 1 : 0), u = v ? [at(1) > at(-1) ? -1 : 1, 0] : [0, -1]; /* an waagrechten Straßen dahinter, damit nichts die Fahrbahn verdeckt, sonst auf der Seite mit weniger Häusern */ this.at.push({ e, x, L, s: p.s, X: c ? (x.c % W) * CELL : mx * CELL + u[0] * o, Y: c ? ((x.c / W) | 0) * CELL : my * CELL + u[1] * o, cx: mx, cy: my });
    }
  }
  grade(L) {
    let s = 0, n = 0; for (const e of this.edges(L)) { s += this.cond.get(e) ?? 1; n++; } const c = n ? s / n : 1, f = c < 0.6 ? 0.62 + 0.38 * c / 0.6 : c > 0.93 ? 1.05 : 1, b = Math.min(4, (c * 5) | 0);
    if (L.cb !== b) { L.cb = b; this.dirt = true; } L.cond = c; for (const D of L.d) { D.pf = Math.min(1, 0.3 + c); /* für Löcher zahlt keiner den vollen Preis */ D.vf = f; D.fr = D.len / (CLS[D.cls].v * f); }
  }
  rate(L) { let c = 0; for (const e of this.edges(L)) if (!this.own.has(e)) c += UPKEEP[L.cls] * (this.g.net.lev.get(e) ? 1.6 : 1); return c; } /* Brücken und Tunnel sind teurer */
  perDay() { /* Unterhalt und laufende Kosten je Tag, getrennt */
    let road = 0, node = 0, ex = 0; for (const L of this.g.net.links) if (this.mine(L)) road += this.rate(L);
    for (const p of this.g.net.placed.values()) node += T[p.type].cost * 0.014; for (const x of this.ex.values()) ex += EXTRAS[x.k].day;
    const f = CARE[this.care].cost * (this.has('leise') ? 0.67 : 1); return { road: road * f, node: node * f, ex, sum: (road + node) * f + ex };
  }
  wear(days) {
    const g = this.g, P = this.perDay(), due = P.sum * days; let q = CARE[this.care]; this.cost = P.sum;
    if (!g.sandbox) {
      if (g.money >= due) { g.money -= due; this.book('unterhalt', -(P.road + P.node) * days); if (P.ex) this.book('extras', -P.ex * days); }
      else { q = CARE[0]; if (!this.poor && due > 0) { this.poor = true; g.events.push({ k: 'poor' }); } }
    }
    for (const L of g.net.links) if (this.mine(L)) {
      const n = L.d.reduce((a, D) => a + D.lanes.reduce((m, l) => m + l.length, 0), 0), use = Math.min(1, n * 90 / L.len), down = (0.12 + 0.38 * use) * days; let ch = false;
      for (const e of this.edges(L)) if (!this.own.has(e)) { const c = this.cond.get(e) ?? 1, v = c > q.aim ? Math.max(q.aim, c - down) : Math.min(q.aim, c + q.up * days); if (v !== c) { v >= 0.999 ? this.cond.delete(e) : this.cond.set(e, v); ch = true; } } if (ch) this.grade(L);
    }
    this.verT += days; if (this.dirt && this.verT > 0.05) { this.dirt = false; this.verT = 0; this.ver++; }
  }
  /* sofort neue Decke */
  fixCost(L) { let c = 0; for (const e of this.edges(L)) c += (1 - (this.cond.get(e) ?? 1)) * CLS[L.cls].cost * 0.8; return Math.round(c); }
  fix(L) { this.spend('unterhalt', this.fixCost(L)); for (const e of this.edges(L)) this.cond.delete(e); this.grade(L); this.dirt = false; this.ver++; }
  /* ---- Extras am Straßenrand ---- */
  price(k) { return EXTRAS[k].cost; }
  countOf(k) { let n = 0; for (const x of this.ex.values()) if (x.k === k) n++; return n; }
  planExtra(k, L, wx, wy) { /* wx, wy: Weltkoordinaten der angetippten Stelle */
    const g = this.g, t = EXTRAS[k]; if (!L) return { err: 'Tippe auf eine Straße.' }; if (!g.sandbox && g.level < t.lvl) return { err: `Gibt es ab Stufe „${SIM.LEVELS[t.lvl].name}“.` };
    if (k === 'rast' && L.cls < 3) return { err: 'Eine Raststätte braucht eine Autobahn.' }; if (!g.sandbox && this.countOf(k) >= t.max(g.level)) return { err: `Mehr als ${t.max(g.level)} davon genehmigt dir auf dieser Stufe keiner.` };
    let best = null, bd = 1e9, why = 'Hier ist kein Platz.';
    for (const e of this.edges(L)) {
      const [mx, my] = mid(e), d = Math.hypot(mx * CELL - wx, my * CELL - wy); if (d >= bd) continue;
      if (this.ex.has(e)) { why = 'Hier steht schon etwas.'; continue; } if (g.net.lev.get(e) || g.water.has(e >> 1) || g.water.has((e >> 1) + (e & 1 ? W : 1))) { why = 'Auf Brücken und in Tunneln geht das nicht.'; continue; }
      if ([...this.ex].some(([o, x]) => { if (x.k !== k) return false; const [ox, oy] = mid(o); return Math.hypot(ox - mx, oy - my) < GAPS[k]; })) { why = 'Zu nah am nächsten davon.'; continue; }
      let c = -1; if (k === 'rast') { const a = e >> 1, x = a % W, y = (a / W) | 0, C = e & 1 ? [[x + 1, y], [x - 1, y], [x + 1, y + 1], [x - 1, y + 1]] : [[x, y + 1], [x, y - 1], [x + 1, y + 1], [x + 1, y - 1]], f = C.find(([u, v]) => g.free(u, v)); if (!f) { why = 'Neben der Autobahn ist kein freies Feld.'; continue; } c = g.key(...f); }
      bd = d; best = { e, c };
    }
    return best && bd < 90 ? { ...best, k, cost: t.cost } : { err: why };
  }
  addExtra(pl) { this.spend('bau', pl.cost); this.ex.set(pl.e, { k: pl.k, c: pl.c, got: 0, n: 0, born: this.g.time, ad: Math.random() * ADS.length | 0 }); this.mark(); return pl; }
  dropExtra(e) { this.ex.delete(e); this.mark(); }
  habit(x) { return 0.4 + 0.6 * Math.exp(-(this.g.time - x.born) / DAY / 1.6); } /* einen alten Blitzer kennt jeder */
  shoot(dt) {
    const g = this.g;
    for (const q of this.at) {
      if (q.x.k !== 'blitzer' && q.x.k !== 'rast') continue; const cam = q.x.k === 'blitzer', p = cam ? 0.11 * this.habit(q.x) : 0.12;
      for (const D of q.L.d) { const s = D.side ? q.L.len - q.s : q.s; for (const l of D.lanes) for (const c of l) {
        if (c.s < s || c.s - c.v * dt >= s || Math.random() > p) continue; if (cam ? c.v < CLS[D.cls].v * 0.78 : !c.far) continue;
        const n = cam ? 1.5 + Math.random() * 3.5 : 1.5 + Math.random() * 3; q.x.got += n; q.x.n++; this.gain(cam ? 'blitzer' : 'rast', n); this.flash.push({ x: q.X, y: q.Y, t: 0, k: q.x.k, n }); if (this.flash.length > 12) this.flash.shift();
        if (cam) g.sat = Math.max(0, g.sat - 0.12);
      } }
    }
  }
  safe(J) { /* Faktor auf die Unfallgefahr */
    let f = this.has('funk') ? 0.5 : 1; for (const q of this.at) if (q.x.k === 'blitzer' && Math.hypot(q.cx - J.x, q.cy - J.y) < 5) { f *= 0.5; break; } return f;
  }
  second() { /* einmal je Sekunde */
    const g = this.g, help = this.at.filter(q => q.x.k === 'pannen'), nah = (x, y) => help.some(q => Math.hypot(q.cx - x / CELL, q.cy - y / CELL) < REACH);
    for (const q of this.at) if (q.x.k === 'tafel') { let n = 0; for (const D of q.L.d) { const s = D.side ? q.L.len - q.s : q.s; for (const l of D.lanes) for (const c of l) if (Math.abs(c.s - s) < 130) n += c.v < 5 ? 1 : 0.07; } if (n) { const v = n * 0.02; q.x.got += v; this.gain('werbung', v); } }
    if (help.length) { for (const w of g.works.wrecks) if (w.left > 1 && nah(w.x, w.y)) { w.left = Math.max(0.5, w.left - 2); q3(help, w); } for (const b of g.blocks.list) if (b.kind !== 'herd' && b.left > 1) { const p = g.blocks.point(b); if (nah(p.x, p.y)) { b.left = Math.max(0.5, b.left - 2); q3(help, p); } } }
    const work = Object.entries(this.proj).filter(([, p]) => p.left > 0);
    for (const [id, p] of work) {
      if (p.ask) continue; p.left -= p.slow ? 0.5 : 1; const f = 1 - p.left / p.time;
      if (!g.sandbox && p.late < 2 && f > (p.late ? 0.72 : 0.35)) { p.late++; p.ask = { text: any(MISHAPS.filter(m => !(p.said || []).includes(m))), cost: round(PROJECTS[id].cost * (0.1 + Math.random() * 0.12)) }; (p.said = p.said || []).push(p.ask.text); g.events.push({ k: 'mishap', id }); }
      if (p.left <= 0) { p.left = 0; this.ver++; g.events.push({ k: 'proj', id }); }
    }
    this.radio -= 1; if (this.radio <= 0) { this.radio = 130 + Math.random() * 120; g.events.push({ k: 'radio', text: this.news() }); }
  }
  news() { /* mal echter Stau, mal Unsinn */
    const w = this.worst(1)[0]; if (w && Math.random() < 0.55) return `${w.km} km Stau bei ${w.town.name}. ${any(['Fahren Sie bitte außen rum. Wenn es ein Außen gibt.', 'Grund: alle wollten gleichzeitig los.', 'Bringen Sie Zeit mit. Und Kekse.', 'Wer dort wohnt, geht besser zu Fuß.'])}`; return any(RADIO);
  }
  worst(n = 3) { /* wo gerade am meisten Zeit verloren geht */
    const g = this.g, L = []; for (const l of g.net.links) { let v = 0; for (const D of l.d) { const c = D.lanes.reduce((a, q) => a + q.length, 0), q = Math.min(1, D.fr / D.tt); if (q < 0.62) v += c * (1 - q); } if (v > 3) L.push([v, l]); }
    const R = []; for (const [v, l] of L.sort((a, b) => b[0] - a[0])) { const [x, y] = l.seq[l.seq.length >> 1], t = this.near(x, y); if (R.length >= n) break; if (R.some(q => Math.hypot(q.x - x, q.y - y) < 5)) continue; R.push({ L: l, x, y, town: t, km: Math.max(1, l.seq.length - 1), q: Math.min(...l.d.map(D => Math.min(1, D.fr / D.tt))), n: Math.round(v) }); } return R;
  }
  /* ---- Großprojekte ---- */
  startProj(id) { const p = PROJECTS[id]; this.spend('projekt', p.cost); this.proj[id] = { left: this.g.sandbox ? 5 : p.days * DAY, time: this.g.sandbox ? 5 : p.days * DAY, late: 0, paid: p.cost }; }
  answer(id, pay) { const p = this.proj[id]; if (!p || !p.ask) return; if (pay) { this.spend('projekt', p.ask.cost); p.paid += p.ask.cost; } else { p.left += p.time * 0.3; p.time *= 1.3; } p.ask = null; }
  /* ---- Aufträge ---- */
  offer() {
    const g = this.g, pool = Object.keys(JOBS).filter(k => k !== this.last && !this.jobs.some(j => j.k === k));
    while (pool.length) {
      let r = Math.random() * pool.reduce((a, k) => a + JOBS[k].w, 0), i = 0; while (i < pool.length - 1 && (r -= JOBS[pool[i]].w) > 0) i++; const k = pool.splice(i, 1)[0], q = JOBS[k].make(this, g); if (!q) continue;
      const j = { id: this.uid++, k, now: undefined, ...q, pay: round(REWARD[g.level] * q.pay), until: g.time + JOBS[k].days * DAY }; if (JOBS[k].now(j, this, g)) continue; this.jobs.push(j); this.last = k; g.events.push({ k: 'job', what: 'neu', j }); return j;
    }
    return null;
  }
  text(j) { return JOBS[j.k].text(j, this.g, this); }
  state(j) { return JOBS[j.k].state(j); }
  part(j) { return JOBS[j.k].part ? JOBS[j.k].part(j) : j.goal > 1 ? Math.min(1, (j.now || 0) / j.goal) : 0; }
  where(j) { return JOBS[j.k].show ? JOBS[j.k].show(j, this.g) : null; }
  refuse(j) { this.jobs = this.jobs.filter(q => q !== j); this.next = Math.max(this.next, 25); }
  check() {
    const g = this.g; if (g.sandbox) return;
    for (const j of [...this.jobs]) {
      if (JOBS[j.k].now(j, this, g)) { this.jobs = this.jobs.filter(q => q !== j); this.done++; this.gain('auftrag', j.pay); g.sat = Math.min(100, g.sat + 4); this.next = Math.min(this.next, 20); g.events.push({ k: 'job', what: 'fertig', j }); }
      else if (g.time > j.until) { this.jobs = this.jobs.filter(q => q !== j); g.events.push({ k: 'job', what: 'verfallen', j }); }
    }
    this.next -= STEP; if (this.next <= 0) this.next = this.jobs.length < OPEN && this.offer() ? 70 : 20;
  }
  tick() {
    const g = this.g; if (g.works.warming) return; this.shoot(DT);
    this.t1 += DT; if (this.t1 >= 1) { this.t1 -= 1; this.second(); }
    this.t6 += DT; if (this.t6 >= STEP) {
      this.t6 -= STEP; this.side += (this.inc * 60 / STEP - this.side) * 0.15; this.inc = 0; this.wear(STEP / DAY); this.check();
      const art = new Set(); for (const p of g.net.placed.values()) if (p.art) art.add(p.y * W + p.x); const up = Math.min(6, art.size) * 0.05 + (this.has('leise') ? 0.25 : 0); if (up) g.sat += (100 - g.sat) * up / 60;
      if (this.date() !== this.day) this.close();
    }
  }
  save() {
    const { care, km, jobs, done, next, last, uid, proj, days, led, day, trips0, radio } = this;
    return { ex: [...this.ex], cond: [...this.cond].map(([e, c]) => [e, Math.round(c * 100)]), care, km, jobs, done, next, last, uid, proj, days, led, day, m0: this.m0, t0: this.t0, trips0, radio };
  }
  load(o) {
    if (!o) { this.day = this.date(); this.m0 = this.g.money; this.t0 = this.g.total; this.trips0 = this.g.trips; this.mark(); if (!this.g.sandbox) { this.offer(); this.offer(); this.g.events = this.g.events.filter(e => e.k !== 'job'); } return; } /* alter Stand: gleich etwas zu tun */
    for (const k of ['care', 'done', 'next', 'last', 'uid', 'day', 'm0', 't0', 'trips0', 'radio']) if (o[k] !== undefined) this[k] = o[k]; for (const k of ['jobs', 'proj', 'days', 'led', 'km']) if (o[k]) this[k] = o[k];
    this.jobs = this.jobs.filter(j => JOBS[j.k]); this.ex = new Map((o.ex || []).filter(([, x]) => EXTRAS[x.k])); this.cond = new Map((o.cond || []).map(([e, c]) => [e, c / 100])); this.mark();
  }
}
/* wer hilft gerade wo: für das gelbe Auto auf der Karte */
const q3 = (help, p) => { const h = help.reduce((a, q) => Math.hypot(q.X - p.x, q.Y - p.y) < Math.hypot(a.X - p.x, a.Y - p.y) ? q : a); h.x.n++; h.busy = { x: p.x, y: p.y, t: 1.4 }; };

/* ---- Anschluss an das Spiel ---- */
const P = Game.prototype, wrap = (n, f) => { const o = P[n]; P[n] = function (...a) { return f.call(this, o, a); }; };
wrap('start', function (o, a) { const r = o.apply(this, a); this.biz = new Betrieb(this); this.biz.mark(); return r; });
wrap('tick', function (o, a) { const r = o.apply(this, a); if (!this.over && this.biz) this.biz.tick(); return r; });
wrap('warm', function (o, a) { const r = o.apply(this, a), b = this.biz; if (b) { b.day = b.date(); b.m0 = this.money; b.t0 = this.total; b.led = {}; } return r; });
wrap('save', function (o, a) { return { ...o.apply(this, a), biz: this.biz.save() }; });
wrap('load', function (o, a) { const r = o.apply(this, a); this.biz = new Betrieb(this); this.biz.load(Game.migrate(a[0]).biz); return r; });
wrap('changed', function (o, a) { const r = o.apply(this, a); if (this.biz) this.biz.mark(); return r; });
wrap('pay', function (o, a) { if (this.biz && !this.sandbox) this.biz.book(this.biz.cat || 'bau', -a[0]); return o.apply(this, a); });
wrap('applyRoad', function (o, a) { const b = this.biz, pl = a[0]; if (b && pl.cls > 1) { b.km[Math.min(3, pl.cls)] += pl.E.length; for (const [x, y, d] of pl.E) b.cond.delete(this.net.ek(x, y, d)); } return o.apply(this, a); });
wrap('free', function (o, a) { if (this.biz && this.biz.ex.size) { const k = this.key(a[0], a[1]); for (const x of this.biz.ex.values()) if (x.c === k) return false; } return o.apply(this, a); });
wrap('demand', function (o, a) { return o.apply(this, a) * (this.biz && this.biz.has('bahn') ? 0.86 : 1); });

const api = { Betrieb, CARE, EXTRAS, ART, PROJECTS, JOBS, ADS, REACH, list };
if (node) module.exports = api; else root.BETRIEB = api;
})(this);
