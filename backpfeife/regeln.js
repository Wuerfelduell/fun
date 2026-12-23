/* Backpfeife: alle Regeln, die Teig-Physik und die Computergegner. Kein Bildschirm, läuft auch in Node.
   Der Spielstand S ist reines JSON. Längen sind Ofen-Einheiten, Zeit wird in Runden gezählt. */
(() => {
  /* a: halbe Länge am Schnitt entlang, b: quer dazu, p: Form (2 rund, größer = eckiger).
     trieb: wie weit [a, b] im Ofen aufgeht. zeit: Runden bis „gold“ bei Hitze 1. masse: wie schwer es zu schieben ist. */
  const TEIG = {
    semmel: { name: 'Semmel', viele: 'Semmeln', a: 6.6, b: 6.6, p: 2, trieb: [0.24, 0.24], zeit: 1.15, masse: 1, wert: 5, text: 'Klein, leicht und schnell fertig. Geht nach allen Seiten ein bisschen auf.' },
    laib: { name: 'Hauslaib', viele: 'Hauslaibe', a: 9, b: 8.6, p: 2, trieb: [0.08, 0.62], zeit: 2.7, masse: 3, wert: 11, text: 'Groß und langsam. Reißt am Schnitt auf und drückt nach beiden Seiten.' },
    wecken: { name: 'Wecken', viele: 'Wecken', a: 12.5, b: 5.4, p: 2.5, trieb: [0.05, 0.7], zeit: 2, masse: 2.2, wert: 8, text: 'Lang und schmal, wird im Ofen dick. Schiebt eine ganze Reihe weg.' },
    striezel: { name: 'Striezel', viele: 'Striezel', a: 9.5, b: 5.6, p: 2, trieb: [0.6, 0.08], zeit: 1.5, masse: 1.5, wert: 8, text: 'Geflochten und süß. Wächst in die Länge und stößt mit den Enden.' },
    kasten: { name: 'Kastenbrot', viele: 'Kastenbrote', a: 10.5, b: 6, p: 5, trieb: [0.02, 0.1], zeit: 3.1, masse: 9, wert: 12, text: 'Schwer wie ein Ziegel. Geht kaum auf, lässt sich aber auch kaum schieben.' },
    bombe: { name: 'Germbombe', viele: 'Germbomben', a: 6, b: 6, p: 2, trieb: [1, 1], zeit: 1.8, masse: 2.4, wert: 4, text: 'Wem ist da der Germ ausgekommen? Wird doppelt so breit und räumt den Ofen auf.' },
  };
  const SORTEN = Object.keys(TEIG), HAEUFIG = { semmel: 5, laib: 4, wecken: 4, striezel: 3, kasten: 2, bombe: 2 };
  /* Bräune b: bis wohin welche Stufe reicht und was sie wert ist. Resch ist kurz vor verbrannt. */
  const STUFEN = [{ id: 'teig', bis: 0.45, mal: 0, name: 'noch Teig' }, { id: 'blass', bis: 0.8, mal: 0.5, name: 'blass' }, { id: 'gold', bis: 1.25, mal: 1, name: 'goldbraun' }, { id: 'resch', bis: 1.6, mal: 1.5, name: 'resch' }, { id: 'kohle', bis: 99, mal: 0, name: 'verbrannt' }];
  const GARE = [{ id: 'jung', bis: 0, mal: 1.5, kostet: 2, name: 'jung', text: 'Noch jung: geht wild auf und reißt ein, −2.' }, { id: 'reif', bis: 2, mal: 1, kostet: 0, name: 'reif', text: '' }, { id: 'muede', bis: 99, mal: 0.3, kostet: 2, name: 'müde', text: 'Müde: zu lange gestanden, bleibt flach, −2.' }];
  const ZEUG = {
    klaps: { name: 'Backpfeife', text: 'Gib irgendeinem Brot mit dem Schießer einen Schubs. Zieh vom Brot aus in die Richtung, in die es rutschen soll.' },
    schwaden: { name: 'Schwaden', text: 'Ein Kübel Wasser in den Ofen: Im Dampf geht alles, was noch nicht braun ist, sofort weiter auf.' },
    holz: { name: 'Nachlegen', text: 'Mehr Holz! Eine Runde lang backt der ganze Ofen fast doppelt so schnell.' },
    papier: { name: 'Abdecken', text: 'Leg Papier auf eines deiner Brote. Es wird eine Runde lang nicht dunkler.' },
  };
  /* Trinkgeld zum Start: Wer später drankommt, dessen letzter Teig backt kürzer. Der Letzte bekommt alles, die davor anteilig. Mit Computern ausgemessen. */
  const TRINKGELD = 9;
  const KLEBT = 1, KLEBT_MAX = 2, KOHLE = -2, HOLZ = 1.8, RUNDEN = [0, 10, 10, 9, 8, 7, 6], GROSS = [0, 60, 60, 73, 84, 94, 103], NACHT_W = 78, NACHT_DT = 1 / 3, ECKEN = 20, TICKS = 24;
  /* Die Öfen. hitze(u, v) mit u von links nach rechts und v von hinten nach vorn, beides 0 bis 1. */
  const OEFEN = {
    stein: { name: 'Steinofen', text: 'Hinten liegt die Glut, vorn ist es mild.', hitze: (u, v) => 1.6 - 0.95 * v, glut: (u, v) => v < 0.1 },
    eck: { name: 'Eckfeuer', text: 'Die Glut liegt hinten links. Rechts vorn dauert alles ewig.', hitze: (u, v) => Math.max(0.5, 1.75 - 0.95 * Math.hypot(u, v)), glut: (u, v) => Math.hypot(u, v) < 0.27 },
    zwei: { name: 'Zwei Feuer', text: 'Glut links und rechts, in der Mitte ist es angenehm.', hitze: (u) => 0.75 + 0.9 * Math.abs(2 * u - 1) ** 1.5, glut: (u) => u < 0.075 || u > 0.925 },
    saeule: { name: 'Säulenofen', text: 'Mitten im Ofen steht ein Pfeiler. Er gibt nicht nach.', hitze: (u, v) => 1.55 - 0.9 * v, glut: (u, v) => v < 0.09, saeule: [0.5, 0.52, 0.085] },
    schief: { name: 'Schiefer Herd', text: 'Der Boden fällt nach vorn ab. Alles rutscht langsam zum Dackel.', hitze: (u, v) => 1.6 - 0.9 * v, glut: (u, v) => v < 0.09, rutsch: 6 },
    dreh: { name: 'Drehofen', text: 'Der runde Boden dreht sich, jede Runde eine Viertelumdrehung.', hitze: (u, v) => 1.5 - 0.9 * v, glut: (u, v) => v < 0.09, rund: true, dreh: Math.PI / 2 },
  };

  const wuerfler = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const stufe = (b) => STUFEN.find((s) => b < s.bis), gareVon = (alter) => GARE.find((g) => alter <= g.bis), kopie = (S) => JSON.parse(JSON.stringify(S));
  const ich = (S) => S.leute[S.dran];

  /* ---------- Teig und Bretter ---------- */
  function neuerTeig(S, i) {
    const L = S.leute[i], k = L.gezogen++;
    if (S.art === 'wett') { /* Alle bekommen dieselbe Folge, damit das Glück keiner allein hat. */
      const r = wuerfler(S.saat * 977 + k * 131)(), liste = S.sorten || SORTEN, summe = liste.reduce((n, t) => n + HAEUFIG[t], 0); let x = r * summe; for (const t of liste) if ((x -= HAEUFIG[t]) < 0) return { t, alter: 0 }; return { t: liste[0], alter: 0 };
    }
    /* Nachtschicht: bevorzugt, was noch bestellt und nicht schon unterwegs ist. */
    const r = wuerfler(S.saat * 977 + S.gezogen++ * 131), offen = S.bestellt.filter((b) => !b.da).map((b) => b.t); for (const t of [...S.brote.filter((x) => stufe(x.b).id !== 'kohle').map((x) => x.t), ...S.leute.flatMap((l) => l.brett.filter(Boolean).map((x) => x.t))]) { const j = offen.indexOf(t); if (j >= 0) offen.splice(j, 1); }
    const liste = offen.length ? offen : S.bestellt.map((b) => b.t); return { t: liste[Math.floor(r() * liste.length)], alter: 0 };
  }
  function neu({ art = 'wett', ofen = 'stein', leute, saat = 1, runden, bestellt = [], zuege, name = '', nr = null, sorten = null }) {
    const n = leute.length, W = art === 'wett' ? GROSS[n] : NACHT_W, H = OEFEN[ofen].rund ? W : Math.round(W * 0.95);
    const S = { art, ofen, W, H, saat, name, nr, sorten, zug: 0, zuege: art === 'wett' ? n * (runden || RUNDEN[n]) : zuege, dt: art === 'wett' ? 1 / n : NACHT_DT, dran: art === 'wett' ? saat % n : 0, brote: [], id: 1, holz: 0, dackel: [], gezogen: 0, raus: false, ende: false, bestellt: bestellt.map((b) => ({ ...b, da: false })), leute: leute.map((l) => ({ ...l, brett: [null, null, null], gezogen: 0, trink: 0, regal: [], zeug: { klaps: 1, schwaden: 1, holz: 1, papier: 1 } })) };
    for (let k = 0; k < 3; k++) for (let i = 0; i < n; i++) { const t = neuerTeig(S, i); t.alter = k < 2 ? 1 : 0; S.leute[i].brett[k] = t; } if (art === 'wett') S.leute.forEach((L, i) => { L.trink = Math.round((TRINKGELD * ((i - S.dran + n) % n)) / Math.max(1, n - 1)); }); return S;
  }

  /* ---------- Form ---------- */
  const mass = (br) => { const T = TEIG[br.t], g = br.g * gareVon(br.alter).mal; return { a: T.a * (1 + T.trieb[0] * g), b: T.b * (1 + T.trieb[1] * g), p: T.p }; };
  const EINHEIT = {}; function rand(p) { if (!EINHEIT[p]) EINHEIT[p] = Array.from({ length: ECKEN }, (_, i) => { const w = (i / ECKEN) * Math.PI * 2, c = Math.cos(w), s = Math.sin(w), r = (Math.abs(c) ** p + Math.abs(s) ** p) ** (-1 / p); return [c * r, s * r]; }); return EINHEIT[p]; }
  function ecken(br) { const { a, b, p } = mass(br), c = Math.cos(br.w), s = Math.sin(br.w); return rand(p).map(([x, y]) => [br.x + x * a * c - y * b * s, br.y + x * a * s + y * b * c]); }
  const groesste = (br) => { const m = mass(br); return Math.max(m.a, m.b) * (m.p > 3 ? 1.12 : 1.02); };
  const mund = (S) => (OEFEN[S.ofen].rund ? [S.W * 0.24, S.W * 0.76] : [S.W * 0.12, S.W * 0.88]);
  const saeule = (S) => { const s = OEFEN[S.ofen].saeule; return s ? { x: s[0] * S.W, y: s[1] * S.H, r: s[2] * S.W } : null; };
  const hitzeAn = (S, x, y) => { const O = OEFEN[S.ofen], u = Math.max(0, Math.min(1, x / S.W)), v = Math.max(0, Math.min(1, y / S.H)); return O.glut(u, v) ? 3.6 : O.hitze(u, v); };

  /** Trennungsachsen für zwei konvexe Vielecke: kleinste Überlappung [Tiefe, nx, ny] von A nach B, sonst null. */
  function ueber(A, B, ax, ay, bx, by) {
    let tiefe = 1e9, nx = 0, ny = 0; for (const P of [A, B]) for (let i = 0; i < P.length / 2; i++) {
      const p = P[i], q = P[i + 1], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; let x = (q[1] - p[1]) / l, y = -(q[0] - p[0]) / l, a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
      for (const e of A) { const d = e[0] * x + e[1] * y; if (d < a0) a0 = d; if (d > a1) a1 = d; } for (const e of B) { const d = e[0] * x + e[1] * y; if (d < b0) b0 = d; if (d > b1) b1 = d; }
      const d = Math.min(a1 - b0, b1 - a0); if (d <= 0) return null; if (d < tiefe) { tiefe = d; nx = x; ny = y; }
    } if ((bx - ax) * nx + (by - ay) * ny < 0) { nx = -nx; ny = -ny; } return [tiefe, nx, ny];
  }
  const spitze = (P, x, y) => { let m = -1e9, sx = 0, sy = 0, n = 0; for (const e of P) { const d = e[0] * x + e[1] * y; if (d > m) m = d; } for (const e of P) if (e[0] * x + e[1] * y > m - 0.35) { sx += e[0]; sy += e[1]; n++; } return [sx / n, sy / n]; };

  /* Wände: Was in der Öffnung über die Kante hängt, darf das; alles andere wird zurückgeschoben. */
  function wand(S, br, P) {
    let dx = 0, dy = 0; const [m0, m1] = mund(S);
    if (OEFEN[S.ofen].rund) { const R = S.W / 2; let t = 0, ux = 0, uy = 0; for (const [x, y] of P) { const ex = x - R, ey = y - R, d = Math.hypot(ex, ey); if (d > R && !(ey > 0 && x > m0 && x < m1) && d - R > t) { t = d - R; ux = -ex / d; uy = -ey / d; } } dx = ux * t; dy = uy * t; } else {
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of P) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > S.H && (x < m0 || x > m1) && y > y1) y1 = y; } if (x0 < 0) dx = -x0; else if (x1 > S.W) dx = S.W - x1; if (y0 < 0) dy = -y0; else if (y1 > S.H) { if (br.x > m0 + 2 && br.x < m1 - 2) dx += br.x < S.W / 2 ? 0.4 : -0.4; else dy = S.H - y1; }
    } if (dx || dy) { br.x += dx; br.y += dy; for (const e of P) { e[0] += dx; e[1] += dy; } } return Math.hypot(dx, dy);
  }
  /** Schiebt alles auseinander, was sich überlappt. Liefert je Brot, wie viel Druck übrig blieb. */
  function loese(S, mal, schwer = 0) {
    const l = S.brote, n = l.length, P = l.map(ecken), r = l.map(groesste), druck = new Array(n).fill(0), Z = saeule(S), ZP = Z && Array.from({ length: ECKEN }, (_, i) => [Z.x + Z.r * Math.cos((i / ECKEN) * 6.2832), Z.y + Z.r * Math.sin((i / ECKEN) * 6.2832)]);
    const ruecke = (i, dx, dy, px, py, f) => { const b = l[i], rx = px - b.x, ry = py - b.y, w = Math.max(-0.06, Math.min(0.06, ((rx * dy - ry * dx) / (r[i] * r[i])) * 0.55 * f)); b.x += dx; b.y += dy; b.w += w; if (w) P[i] = ecken(b); else for (const e of P[i]) { e[0] += dx; e[1] += dy; } };
    for (let m = 0; m < mal; m++) { let ruhig = true; druck.fill(0);
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const A = l[i], B = l[j], q = r[i] + r[j]; if ((A.x - B.x) ** 2 + (A.y - B.y) ** 2 > q * q) continue; const u = ueber(P[i], P[j], A.x, A.y, B.x, B.y); if (!u) continue; const [t, nx, ny] = u;
        /* Anschuss: Nur weicher Teig klebt an. Wer schon eine Kruste hat, bleibt sauber. */
        if (A.b < STUFEN[0].bis && !A.klebt.includes(B.id)) A.klebt.push(B.id); if (B.b < STUFEN[0].bis && !B.klebt.includes(A.id)) B.klebt.push(A.id); druck[i] = Math.max(druck[i], t); druck[j] = Math.max(druck[j], t); if (t < 0.15) continue; ruhig = false;
        const ma = A.id === schwer ? 40 : TEIG[A.t].masse, mb = B.id === schwer ? 40 : TEIG[B.t].masse, fa = mb / (ma + mb), fb = 1 - fa, k = t * 0.9, p1 = spitze(P[i], nx, ny), p2 = spitze(P[j], -nx, -ny), px = (p1[0] + p2[0]) / 2, py = (p1[1] + p2[1]) / 2; ruecke(i, -nx * k * fa, -ny * k * fa, px, py, 1); ruecke(j, nx * k * fb, ny * k * fb, px, py, 1); }
      for (let i = 0; i < n; i++) { if (Z && Math.hypot(l[i].x - Z.x, l[i].y - Z.y) < r[i] + Z.r) { const u = ueber(ZP, P[i], Z.x, Z.y, l[i].x, l[i].y); if (u) { const p = spitze(P[i], -u[1], -u[2]); ruecke(i, u[1] * u[0], u[2] * u[0], p[0], p[1], 1); druck[i] = Math.max(druck[i], u[0]); if (u[0] > 0.15) ruhig = false; } } const d = wand(S, l[i], P[i]); if (d > 0.15) ruhig = false; if (d > druck[i]) druck[i] = d; } if (ruhig) break; } return druck;
  }

  /* ---------- Die Zeit vergeht ---------- */
  /** Ein Takt in TICKS kleinen Schritten, damit man zusehen kann. art: 'zeit' (nach jedem Zug), 'schwaden', 'klaps'. */
  const takt = (S, art = 'zeit', mehr = {}) => ({ art, i: 0, n: TICKS, ...mehr });
  function tick(S, k) {
    const z = k.art === 'zeit', dt = z ? S.dt / k.n : 0, O = OEFEN[S.ofen], los = [], vorher = S.brote.map((b) => b.g); k.i++;
    if (z && O.dreh) { const w = O.dreh * dt, c = Math.cos(w), s = Math.sin(w), R = S.W / 2; for (const b of S.brote) { const x = b.x - R, y = b.y - R; b.x = R + x * c - y * s; b.y = R + x * s + y * c; b.w += w; } } if (z && O.rutsch) for (const b of S.brote) b.y += O.rutsch * dt;
    for (const b of S.brote) { if (z) { const f = b.neu ? 0.62 / k.n : 0.42 * dt; b.g = Math.min(Math.max(1, b.g), b.g + f); if (b.papier > 0) b.papier = Math.max(0, b.papier - dt); else b.b += (dt * hitzeAn(S, b.x, b.y) * (S.holz > 0 ? HOLZ : 1)) / TEIG[b.t].zeit * STUFEN[1].bis; } else if (k.art === 'schwaden' && b.b < STUFEN[1].bis) b.g += 0.38 / k.n; else if (k.art === 'klaps' && b.id === k.id) { b.x += (k.dx * k.weit) / k.n; b.y += (k.dy * k.weit) / k.n; } }
    if (z) S.holz = Math.max(0, S.holz - dt); const druck = loese(S, 7, k.art === 'klaps' ? k.id : 0); S.brote.forEach((b, i) => { if (druck[i] > 1.1 && k.art !== 'klaps') b.g = Math.min(b.g, vorher[i]); });
    const R = S.W / 2; S.brote = S.brote.filter((b) => { const weg = O.rund ? Math.hypot(b.x - R, b.y - R) > R : b.y > S.H; if (weg) { los.push(b); S.dackel.push({ t: b.t, b: b.b, wer: b.wer }); } return !weg; }); if (k.i === k.n && z) for (const b of S.brote) b.neu = false; return los;
  }
  const GROB = { n: 8 }, ganz = (S, k) => { const l = []; while (k.i < k.n) l.push(...tick(S, k)); return l; };

  /* ---------- Was man tun darf ---------- */
  const frisch = (S, d, x, y, w) => ({ id: 0, t: d.t, alter: d.alter, x, y, w, g: 0, b: 0, wer: S.dran, klebt: [], papier: 0, neu: true });
  function darf(S, d, x, y, w) {
    const f = frisch(S, d, x, y, w), P = ecken(f), O = OEFEN[S.ofen], Z = saeule(S), R = S.W / 2; for (const [px, py] of P) { if (px < 0 || py < 0 || px > S.W || py > S.H || O.glut(px / S.W, py / S.H) || (O.rund && Math.hypot(px - R, py - R) > R) || (Z && Math.hypot(px - Z.x, py - Z.y) < Z.r)) return false; }
    const r = groesste(f); for (const b of S.brote) if (Math.hypot(b.x - x, b.y - y) < r + groesste(b)) { const u = ueber(P, ecken(b), x, y, b.x, b.y); if (u && u[0] > 0.1) return false; } return true;
  }
  /** Nächster erlaubter Platz zu einem Wunschpunkt, damit der Finger nicht zielen muss. */
  function platzBei(S, d, x, y, w, weit = 16) { if (darf(S, d, x, y, w)) return { x, y }; for (let r = 1; r <= weit; r += 1) for (let k = 0, n = Math.max(8, Math.round(r * 4)); k < n; k++) { const a = (k / n) * Math.PI * 2, X = x + r * Math.cos(a), Y = y + r * Math.sin(a); if (darf(S, d, X, Y, w)) return { x: X, y: Y }; } return null; }
  function einschiessen(S, i, x, y, w) { const L = ich(S), d = L.brett[i]; if (!d || !darf(S, d, x, y, w)) return null; const b = { ...frisch(S, d, x, y, w), id: S.id++ }; S.brote.push(b); L.brett[i] = null; return b; }
  function fuettern(S, i) { const L = ich(S), d = L.brett[i]; if (!d) return false; S.dackel.push({ t: d.t, b: 0, wer: S.dran }); L.brett[i] = null; return true; }

  /** Was ein Brot gerade bringt: { p, teile } mit den Abzügen einzeln. */
  function wert(br, b = br.b) { const s = stufe(b), T = TEIG[br.t], G = gareVon(br.alter); if (s.id === 'kohle') return { p: KOHLE, stufe: s, teile: [['verbrannt', KOHLE]] }; const roh = Math.round(T.wert * s.mal), teile = [[s.name, roh]]; if (!roh) return { p: 0, stufe: s, teile }; if (G.kostet) teile.push([G.id === 'jung' ? 'aufgerissen' : 'flach', -G.kostet]); if (br.klebt.length) teile.push(['angeklebt', -Math.min(KLEBT_MAX, KLEBT * br.klebt.length)]); return { p: Math.max(0, teile.reduce((n, t) => n + t[1], 0)), stufe: s, teile }; }
  const passt = (w, s) => (w === 'egal' ? ['blass', 'gold', 'resch'].includes(s) : w === s), GENAU = { gold: 0, resch: 0, egal: 1 };
  /** Welche offene Bestellung ein Brot erfüllt: zuerst die genaueste. */
  const bestellungFuer = (S, br, b = br.b) => { const s = stufe(b).id; let best = -1; S.bestellt.forEach((o, i) => { if (!o.da && o.t === br.t && passt(o.w, s) && (best < 0 || GENAU[o.w] < GENAU[S.bestellt[best].w])) best = i; }); return best; };
  const darfHolen = (S, br) => !S.raus && !!br && (S.art === 'nacht' || br.wer === S.dran);
  function verbuche(S, br) { const w = wert(br), e = { t: br.t, b: br.b, p: w.p, teile: w.teile, stufe: w.stufe.id, wer: br.wer, alter: br.alter, kleb: br.klebt.length }; if (S.art === 'nacht') { const i = bestellungFuer(S, br); e.auf = i; if (i >= 0) S.bestellt[i].da = true; S.leute[S.dran].regal.push(e); } else S.leute[br.wer].regal.push(e); return e; }
  function hole(S, id) { const br = S.brote.find((b) => b.id === id); if (!darfHolen(S, br)) return null; S.brote.splice(S.brote.indexOf(br), 1); S.raus = true; const e = verbuche(S, br); if (S.art === 'nacht' && S.bestellt.every((o) => o.da)) { S.ende = true; S.uebrig = S.zuege - S.zug - 1; } return e; }
  /** Papier auf ein Brot, Holz, Schwaden, Backpfeife. Schwaden und Backpfeife liefern einen Takt zum Abspielen. */
  function werkzeug(S, k, id, dx, dy) { const L = ich(S); if (!L.zeug[k]) return null; if (k === 'papier') { const b = S.brote.find((x) => x.id === id); if (!b || (S.art === 'wett' && b.wer !== S.dran)) return null; b.papier = 1; } L.zeug[k]--; if (k === 'holz') S.holz = Math.max(S.holz, 1); if (k === 'schwaden') return takt(S, 'schwaden'); if (k === 'klaps') { const l = Math.hypot(dx, dy) || 1; return takt(S, 'klaps', { id, dx: dx / l, dy: dy / l, weit: 17 }); } return true; }
  /** Nach dem Takt: Brett auffüllen, der Teig wird älter, der Nächste ist dran. */
  function weiter(S) { const i = S.dran, L = ich(S); L.brett.forEach((d) => { if (d) d.alter++; }); for (let k = 0; k < 3; k++) if (!L.brett[k]) L.brett[k] = neuerTeig(S, i); S.zug++; S.raus = false; if (S.art === 'nacht' && S.bestellt.every((o) => o.da)) { S.ende = true; S.uebrig = S.zuege - S.zug; } else if (S.zug >= S.zuege) { S.ende = true; S.uebrig = 0; } S.dran = (i + 1) % S.leute.length; }
  /** Am Ende kommt alles heraus, wie es gerade ist. */
  function raeumen(S) { const l = []; while (S.brote.length) l.push(verbuche(S, S.brote.shift())); return l; }
  const punkte = (S, i) => S.leute[i].regal.reduce((n, e) => n + e.p, S.leute[i].trink || 0), erfuellt = (S) => S.bestellt.filter((b) => b.da).length;
  const rang = (S) => { const l = S.leute.map((_, i) => ({ i, p: punkte(S, i) })).sort((a, b) => b.p - a.p); l.forEach((x) => { x.rang = 1 + l.filter((y) => y.p > x.p).length; }); return l; };
  /** Sterne der Nachtschicht: 60 %, 80 %, alles. */
  const grenzen = (S) => { const n = S.bestellt.length; return [Math.ceil(n * 0.6), Math.min(n - 1, Math.ceil(n * 0.8)), n]; }, sterne = (S) => grenzen(S).filter((g) => erfuellt(S) >= g).length;

  /* ---------- Vorausschau ---------- */
  /** Bräune nach k eigenen Runden (Wettbacken) oder Zügen (Nacht), wenn das Brot liegen bleibt. Der Drehofen wird mitgerechnet. */
  function braune(S, br, k) { const O = OEFEN[S.ofen], ein = S.art === 'wett' ? 1 : S.dt, n = O.dreh || O.rutsch || S.holz || br.papier ? 6 : 1, dt = (k * ein) / (k * n || 1); let { b, x, y } = br, h = S.holz, p = br.papier; const R = S.W / 2; for (let i = 0; i < k * n; i++) { if (O.dreh) { const w = O.dreh * dt, c = Math.cos(w), s = Math.sin(w), X = x - R, Y = y - R; x = R + X * c - Y * s; y = R + X * s + Y * c; } if (O.rutsch) y += O.rutsch * dt; if (p > 0) p -= dt; else b += ((dt * hitzeAn(S, x, y) * (h > 0.001 ? HOLZ : 1)) / TEIG[br.t].zeit) * STUFEN[1].bis; h -= dt; } return b; }
  /** Ab wann welche Stufe: { gold: 2, resch: 3, kohle: 4 }, gezählt in Runden oder Zügen. */
  function prognose(S, br) { const aus = {}; for (let k = 1; k <= 30; k++) { const s = stufe(braune(S, br, k)).id; if (aus[s] === undefined) aus[s] = k; if (s === 'kohle') break; } return aus; }
  const restRunden = (S, i) => { const n = S.leute.length, z = S.zuege - S.zug - 1; return S.art === 'wett' ? Math.floor((z + n - 1 - ((i - S.dran + n) % n)) / n) : z; };

  /* ---------- Computer ---------- */
  const STARK = { lehrling: { orte: 5, neid: 0, klebt: 0.3, fehl: 0.3 }, geselle: { orte: 14, neid: 0.35, klebt: 1, fehl: 0.06 }, meister: { orte: 34, neid: 0.75, klebt: 1, fehl: 0 } };
  /** Was ein Brot voraussichtlich noch bringt, wenn sein Besitzer es zur besten Zeit holt. */
  function aussicht(S, br) { const m = Math.max(1, restRunden(S, br.wer)); let best = Math.max(0, wert(br).p * (S.raus ? 0 : 1)), ende = 0; for (let k = 1; k <= m; k++) { const b = braune(S, br, k), p = wert(br, b).p; best = Math.max(best, p * 0.94 ** (k - 1)); if (k === m) ende = p; if (b > 1.6) { if (k < m && best <= 0) return KOHLE; break; } } return best || Math.min(0, ende); }
  const nutzen = (S, i, neid) => { let n = 0; for (const b of S.brote) n += aussicht(S, b) * (b.wer === i ? 1 : -neid); return n; };
  /** Nacht: wie gut die Brote im Ofen zu den offenen Bestellungen passen. */
  function nachtnutzen(S) { const offen = S.bestellt.filter((o) => !o.da).map((o) => ({ ...o })), rest = S.zuege - S.zug - 1; let n = 0; const belegt = {}; for (const br of [...S.brote].sort((a, b) => b.b - a.b)) { let best = null; for (let k = 0; k <= rest; k++) { if (belegt[k] && k < rest) continue; const s = stufe(braune(S, br, k)).id; if (s === 'kohle') break; const o = offen.find((x) => x.t === br.t && x.w === s) || offen.find((x) => x.t === br.t && passt(x.w, s)); if (o) { best = { o, k }; break; } } if (best) { belegt[best.k] = 1; offen.splice(offen.indexOf(best.o), 1); n += 10 - best.k * 0.12; } } return n; }
  /** Bester Zug: { holen, zeug, ein: {i, x, y, w} | fuettern: i }. zufall: Funktion 0..1 */
  function* botDenkt(S, zufall = Math.random, stark) {
    const i = S.dran, L = ich(S), K = STARK[stark || L.bot] || STARK.geselle, nacht = S.art === 'nacht', aus = { holen: 0, ein: null, fuettern: -1, zeug: null }; let T = kopie(S);
    if (!T.raus) { let best = nacht ? 0 : 0.5; for (const b of T.brote) { if (!darfHolen(T, b)) continue; if (nacht) { const o = bestellungFuer(T, b); if (o < 0) { if (stufe(b.b).id === 'kohle' && best < 0.2) { best = 0.2; aus.holen = b.id; } continue; } const s = stufe(b.b).id, mehr = T.bestellt.some((x) => !x.da && x.t === b.t && x.w === 'resch') && T.bestellt[o].w !== 'resch' && restRunden(T, i) > 3 && b.b > 1.1; let q = 2; for (let k = 1; k <= 3; k++) if (bestellungFuer(T, b, braune(T, b, k)) < 0) { q = 6 - k; break; } if (mehr || (s === 'blass' && q < 3)) q *= 0.3; if (q > best) { best = q; aus.holen = b.id; } } else { const jetzt = wert(b).p, dann = restRunden(T, i) > 0 || S.zug < S.zuege - 1 ? wert(b, braune(T, b, 1)).p : jetzt, spaeter = restRunden(T, i) > 1 ? wert(b, braune(T, b, 2)).p * 0.9 : 0; const q = jetzt > 0 ? jetzt - Math.max(dann, spaeter) + 0.8 + (zufall() < K.fehl ? 4 : 0) : jetzt < 0 ? 0.4 : -1; if (q > best) { best = q; aus.holen = b.id; } } } if (aus.holen) hole(T, aus.holen); if (T.ende) return aus; }
    const rest = restRunden(T, i), basis = kopie(T); ganz(basis, takt(basis, 'zeit', GROB)); const guete = (X) => (nacht ? nachtnutzen(X) : nutzen(X, i, K.neid)), null0 = guete(basis); let best = { q: null0 + (nacht ? 0.05 : 0.3) };
    if (rest > 0 || nacht) for (let j = 0; j < 3; j++) { const d = L.brett[j]; if (!d || (j > 0 && L.brett.slice(0, j).some((e) => e && e.t === d.t && e.alter === d.alter))) continue; for (let v = 0; v < K.orte; v++) { const w = Math.floor(zufall() * 8) * (Math.PI / 8), o = darfZufall(T, d, w, zufall); if (!o) continue; const X = kopie(T); yield; X.brote.push({ ...frisch(X, d, o.x, o.y, w), id: X.id++ }); ganz(X, takt(X, 'zeit', GROB)); let q = guete(X); if (d.alter >= 2) q += nacht ? 0.3 : 0.8; if (!nacht && K.fehl) q += (zufall() - 0.5) * K.fehl * 10; if (q > best.q) best = { q, i: j, x: o.x, y: o.y, w }; } }
    if (best.x !== undefined) aus.ein = { i: best.i, x: best.x, y: best.y, w: best.w }; else { const alt = L.brett.findIndex((d) => d && (d.alter > 2 || (nacht && !T.bestellt.some((o) => !o.da && o.t === d.t)))); if (alt >= 0 && rest > 1) aus.fuettern = alt; }
    if (!nacht && K.neid && zufall() < 0.5 && S.zug > S.leute.length) aus.zeug = botZeug(T, i, K, null0, zufall); return aus;
  }
  function botZug(S, zufall, stark) { const g = botDenkt(S, zufall, stark); for (;;) { const r = g.next(); if (r.done) return r.value; } }
  function darfZufall(S, d, w, zufall) { for (let k = 0; k < 14; k++) { const x = zufall() * S.W, y = zufall() * S.H; if (darf(S, d, x, y, w)) return { x, y }; } return platzBei(S, d, zufall() * S.W, zufall() * S.H, w, 10); }
  function botZeug(S, i, K, null0, zufall) { const L = S.leute[i], spaet = S.zug > S.zuege * 0.7, ab = spaet ? 1.5 : 4; let best = null; const probe = (k, id, dx, dy) => { const X = kopie(S), t = werkzeug(X, k, id, dx, dy); if (!t) return; if (t !== true) ganz(X, t); ganz(X, takt(X, 'zeit', GROB)); const q = nutzen(X, i, K.neid) - null0; if (q > ab && (!best || q > best.q)) best = { q, k, id, dx, dy }; }; if (L.zeug.klaps) for (const b of S.brote) if (b.wer !== i) for (let v = 0; v < 2; v++) { const a = zufall() * 6.283; probe('klaps', b.id, Math.cos(a), Math.sin(a)); } if (L.zeug.holz) probe('holz'); if (L.zeug.schwaden) probe('schwaden'); if (L.zeug.papier) for (const b of S.brote) if (b.wer === i && b.b > 0.7) probe('papier', b.id); return best; }

  const Regeln = { TEIG, SORTEN, STUFEN, GARE, ZEUG, OEFEN, RUNDEN, STARK, TICKS, KLEBT, wuerfler, stufe, gareVon, kopie, ich, neu, mass, ecken, mund, saeule, hitzeAn, takt, tick, ganz, frisch, darf, platzBei, einschiessen, fuettern, wert, passt, bestellungFuer, darfHolen, hole, werkzeug, weiter, raeumen, punkte, erfuellt, rang, grenzen, sterne, braune, prognose, restRunden, botDenkt, botZug };
  if (typeof module !== 'undefined') module.exports = Regeln; else window.Regeln = Regeln;
})();
