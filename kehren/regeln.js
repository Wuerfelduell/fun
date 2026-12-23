/* Regeln ohne Bild: Rauchfänge, Ruß, Besen am Seil, Ofen, Bots. Läuft auch in Node. */
(function () {
  'use strict';
  const RASTER = 10, DICK = 17; // Pixel je Wandstück, Dicke einer vollen Rußschicht
  const LOHN = 0.5, LOHN_GLANZ = 1, LOHN_OFEN = 0.4; // Taler je Schaufel Ruß: gekehrt, Glanzruß gekehrt, aus dem Ofen geholt
  const SAUBER = 5, SAUBER_AB = 0.1, STRAFE = 3, NEST = 3, ZEIT = 14, ZIEGEL_TEMPO = 270, ZIEGEL_MASSE = 4;
  const BESEN = {
    borste: { name: 'Strohbesen', r: 21, kern: 9, ruß: 0.018, glanz: 0.0022 },
    stern: { name: 'Stahlstern', r: 15, kern: 8, ruß: 0.0115, glanz: 0.019 },
  };
  const FUNDE = [['ein Ehering', 7], ['ein Sparstrumpf', 9], ['ein Goldzahn', 6], ['ein Silberlöffel', 4], ['ein Nikolausstiefel', 3], ['eine Quietscheente', 2], ['ein Liebesbrief', 3], ['ein Gebiss', 2], ['eine alte Socke', 1], ['ein Glücksschwein', 5]];
  const NAMEN = ['Frau Blaschke', 'Herr Navratil', 'Familie Huber', 'Oma Swoboda', 'Herr Doktor Wondra', 'Bäckerei Krapf', 'Frau Zapletal', 'Gasthaus Zum Aal', 'Familie Yılmaz', 'Hofrat Pospisil', 'Tante Mitzi', 'Herr Kratochwil', 'Musikschule Falsch', 'Frau Direktor Eder', 'Familie Gruber', 'Onkel Poldi'];

  /** Zufall mit Startwert, damit Aufgaben immer gleich aussehen */
  function wuerfel(s) { return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const klemm = (v, a, b) => v < a ? a : v > b ? b : v, weich = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);

  /** Ein Rauchfang: Mitte und Breite je Rasterzeile, Ruß links und rechts, was drinsteckt, und der Ofen darunter. */
  function rauchfang(seed, o = {}) {
    const z = wuerfel(seed), von = (a, b) => a + z() * (b - a), h = Math.round((o.h || von(720, 1180)) / RASTER) * RASTER, n = h / RASTER + 1;
    const mitte = Array(n).fill(0), breite = Array(n).fill(von(70, 88)), zuege = o.zuege ?? 1 + Math.floor(z() * 3);
    let x = von(-25, 25); const start = x, knicke = [];
    for (let i = 0; i < zuege; i++) { const y = 130 + (h - 260) * (i + von(0.1, 0.8)) / zuege, lang = von(110, 190), neu = klemm(x > 0 ? x - von(45, 95) : x + von(45, 95), -58, 58); knicke.push([y, lang, neu - x]); x = neu; }
    for (let i = 0; i < n; i++) { const y = i * RASTER; mitte[i] = start; for (const [a, l, d] of knicke) mitte[i] += d * weich((y - a) / l); }
    const enge = o.eng ?? (z() < 0.45 ? 1 : 0);
    for (let k = 0; k < enge; k++) { const y = von(200, h - 200), b = von(18, 28); for (let i = 0; i < n; i++) breite[i] -= b * weich(1.6 - Math.abs(i * RASTER - y) / 75); }
    for (let i = 0; i < n; i++) breite[i] = Math.max(44, breite[i]);
    const ruß = [[], []], glanz = [[], []];
    for (const s of [0, 1]) {
      const haufen = Array.from({ length: Math.round(h / 210) }, () => [von(90, h - 30), von(30, 95), von(0.45, 1)]), hart = Array.from({ length: o.glanz ?? (z() < 0.75 ? 1 : 0) }, () => { const y = von(140, h - 150); return [y, y + von(70, 150)]; });
      for (let i = 0; i < n; i++) {
        const y = i * RASTER; let a = 0.1 + z() * 0.06; for (const [m, r, g] of haufen) a = Math.max(a, g * weich(1.5 - Math.abs(y - m) / r));
        glanz[s][i] = hart.some(q => y >= q[0] && y <= q[1]); if (glanz[s][i]) a = Math.max(a, 0.5); ruß[s][i] = y < 40 ? 0 : Math.min(1, a);
      }
    }
    // Dinge an der Wand, nie zwei auf gleicher Höhe und nie in einer Enge
    const dinge = [], frei = (y, s) => dinge.every(d => Math.abs(d.y - y) > 95) && breite[Math.round(y / RASTER)] > 64;
    const setz = (art, mehr) => { for (let i = 0; i < 40; i++) { const y = Math.round(von(130, h - 90) / RASTER) * RASTER, s = z() < 0.5 ? 0 : 1; if (frei(y, s)) { const d = { art, y, s, ...mehr }; dinge.push(d); return d; } } };
    for (let i = 0, k = o.funde ?? 1 + (z() < 0.4 ? 1 : 0); i < k; i++) { const f = Math.floor(z() * FUNDE.length), d = setz('fund', { was: FUNDE[f][0], wert: FUNDE[f][1], f }); if (d) for (let j = -3; j <= 3; j++) { const q = d.y / RASTER + j; if (q >= 0 && q < n) { ruß[d.s][q] = 1; glanz[d.s][q] = false; } } }
    for (let i = 0, k = o.nester ?? (z() < 0.55 ? 1 : 0); i < k; i++) { const d = setz('nest', {}); if (d) for (let j = -2; j <= 2; j++) { ruß[d.s][d.y / RASTER + j] = 0; glanz[d.s][d.y / RASTER + j] = false; } }
    for (let i = 0, k = o.ziegel ?? (z() < 0.55 ? 1 : 0); i < k; i++) { const d = setz('ziegel', {}); if (d) for (let j = -1; j <= 1; j++) { ruß[d.s][d.y / RASTER + j] = 0; glanz[d.s][d.y / RASTER + j] = false; } }
    let summe = 0; for (const s of [0, 1]) for (const a of ruß[s]) summe += a;
    const menge = o.menge || h * von(0.03, 0.04), F = { seed, h, mitte, breite, ruß, glanz, dinge, menge, je: menge / summe, ofen: o.ofen ?? Math.round(z() * 7), name: NAMEN[Math.floor(z() * NAMEN.length)], sauber: false };
    band(F, z, o.platz); return F;
  }
  /** Der Ofen verträgt „irgendwo im gelben Bereich“ zu viel. Wo genau, weiß niemand. */
  function band(F, z = Math.random, platz) { const a = platz || 13 + Math.round(z() * 5), b = a + 6 + Math.round(z() * 2); F.band = [a, b]; F.grenze = a + (0.12 + z() * 0.88) * (b - a); }
  const rest = F => { let s = 0; for (const w of F.ruß) for (const a of w) s += a; return s * F.je; };
  const an = (F, liste, y) => { const q = klemm(y / RASTER, 0, liste.length - 1.001), i = Math.floor(q); return liste[i] + (liste[i + 1] - liste[i]) * (q - i); };
  const wand = (F, y, s) => an(F, F.mitte, y) + (s ? 0.5 : -0.5) * an(F, F.breite, y);

  /** Ein Kehrgang. Die Hand gibt nur das Ziel vor (zx, zy), der Besen hängt träge hinterher. */
  class Gang {
    constructor(F, besen, zeit = ZEIT) {
      Object.assign(this, { F, B: BESEN[besen], besen, zeit, t: 0, los: false, zu: false, fertig: false, x: F.mitte[0], y: -6, vx: 0, vy: 0, zx: F.mitte[0], zy: -6, fall: [], puffer: [[0, 0], [0, 0]], lohn: 0, funde: 0, nester: 0, wolke: false, ereignisse: [], voll0: rest(F), reibt: 0, sperre: 0 });
    }
    hand(dx, dy) { this.los = true; this.zx = klemm(this.zx + dx, wand(this.F, this.zy, 0) - 14, wand(this.F, this.zy, 1) + 14); this.zy = klemm(this.zy + dy, -6, this.F.h - 8); }
    get luft() { let s = 0; for (const p of this.fall) s += p.m; return s; }
    leeren() { if (this.zu || this.sperre > 0) return; this.t += 3; this.sperre = 0.5; this.geraeumt = (this.geraeumt || 0) + this.F.ofen; this.F.ofen = 0; this.ereignisse.push({ art: 'leer' }); }
    /** Nur bei den Aufgaben: anderer Besen ans Seil, kostet zwei Sekunden */
    wechseln() { if (this.zu || this.sperre > 0) return; this.besen = this.besen === 'stern' ? 'borste' : 'stern'; this.B = BESEN[this.besen]; this.t += 2; this.sperre = 0.5; this.ereignisse.push({ art: 'wechsel' }); }
    aufhoeren() { this.zu = true; }
    schritt(dt) {
      if (this.fertig) return; const { F, B } = this; this.sperre -= dt; if (this.los && !this.zu) { this.t += dt; if (this.t >= this.zeit) { this.zu = true; this.ereignisse.push({ art: 'zeit' }); } }
      if (this.zu) { this.zy = -6; this.zx = an(F, F.mitte, this.y); }
      const b = an(F, F.breite, this.y), eng = b < B.r * 2 + 8, y0 = this.y; this.vy = klemm((this.zy - this.y) * 15, -760, 680) * (this.zu ? 1.5 : eng ? 0.65 : 1); this.y += this.vy * dt;
      const l = wand(F, this.y, 0) + B.kern, r = wand(F, this.y, 1) - B.kern; this.vx += ((klemm(this.zx, l - 12, r + 12) - this.x) * 190 - this.vx * 19) * dt; this.x += this.vx * dt; if (this.x < l) { this.x = l; this.vx = 0; } if (this.x > r) { this.x = r; this.vx = 0; }
      const weg = Math.abs(this.y - y0) + Math.abs(this.vx * dt) * 0.25; this.reibt = 0;
      if (!this.zu) { this.kratz(weg); this.stoss(); }
      for (const p of this.fall) { p.v = Math.min(p.v + 1100 * dt, 640); p.y += p.v * dt; if (p.y > F.h + 50) { p.weg = true; F.ofen += p.m; if (F.ofen > F.grenze && !this.wolke) { this.wolke = true; this.lohn = 0; this.fertig = true; F.ofen = 0; band(F); this.ereignisse.push({ art: 'wolke' }); return; } } }
      if (this.fall.some(p => p.weg)) this.fall = this.fall.filter(p => !p.weg);
      if (this.zu && !this.fall.length && this.y < 4) this.fertig = true;
    }
    kratz(weg) {
      const { F, B } = this, a = Math.max(0, Math.ceil((this.y - B.r * 0.9) / RASTER)), z = Math.min(F.mitte.length - 1, Math.floor((this.y + B.r * 0.9) / RASTER));
      for (const s of [0, 1]) for (let i = a; i <= z; i++) {
        const d = F.ruß[s][i]; if (d <= 0) continue; const w = F.mitte[i] + (s ? 0.5 : -0.5) * F.breite[i], lücke = s ? w - (this.x + B.r) : this.x - B.r - w; if (lücke > d * DICK) continue;
        const g = F.glanz[s][i], m = Math.min(d, weg * (g ? B.glanz : B.ruß)); F.ruß[s][i] = d - m < 0.02 ? 0 : d - m; const e = (d - F.ruß[s][i]) * F.je, q = g ? 1 : 0; this.puffer[s][q] += e; this.lohn += e * (g ? LOHN_GLANZ : LOHN); this.reibt += e; if (g && weg > 0.5) this.hart = true;
      }
      for (const s of [0, 1]) for (const g of [0, 1]) while (this.puffer[s][g] > (g ? 0.5 : 0.16)) { const m = g ? 0.5 : 0.16; this.puffer[s][g] -= m; this.fall.push({ m, g, x: wand(F, this.y, s) + (s ? -5 : 5), y: this.y + (Math.random() - 0.3) * B.r, v: 30 + Math.random() * 120, s: Math.random() }); }
    }
    stoss() {
      const { F, B } = this;
      for (const d of F.dinge) {
        if (d.weg || Math.abs(d.y - this.y) > (d.art === 'fund' ? 40 : B.r * 0.6 + 11)) continue; const w = wand(F, d.y, d.s), nah = d.s ? w - this.x : this.x - w;
        if (d.art === 'fund') { const i = d.y / RASTER; if (F.ruß[d.s][i] < 0.3 && F.ruß[d.s][i - 1] < 0.45) { d.weg = true; this.funde += d.wert; this.ereignisse.push({ art: 'fund', d }); } }
        else if (d.art === 'nest') { if (nah < 14 + B.r * 0.5) { d.weg = true; this.nester++; this.ereignisse.push({ art: 'nest', d }); } }
        else if (nah < 7 + B.r && Math.abs(this.vy) > ZIEGEL_TEMPO) { d.weg = true; this.fall.push({ m: ZIEGEL_MASSE, x: w + (d.s ? -8 : 8), y: d.y, v: 40, s: 0.5, ziegel: true }); this.ereignisse.push({ art: 'ziegel', d }); }
      }
    }
    /** Abrechnung nach dem Gang */
    ergebnis(gold) {
      const f = gold ? 2 : 1, sauber = !this.F.sauber && rest(this.F) <= this.F.menge * SAUBER_AB; if (sauber) this.F.sauber = true;
      const lohn = this.wolke ? -STRAFE * f : Math.round(this.lohn) * f; return { wolke: this.wolke, lohn, funde: this.funde, nester: -this.nester * NEST, sauber: sauber ? SAUBER : 0, summe: lohn + this.funde - this.nester * NEST + (sauber ? SAUBER : 0) };
    }
  }
  const ofenLohn = F => Math.round(F.ofen * LOHN_OFEN);

  // ---------- Bots ----------
  const STUFEN = { leicht: { tempo: 330, irr: 0.3, mut: 0.45, streu: 0.5, plan: 3 }, mittel: { tempo: 470, irr: 0.12, mut: 0.22, streu: 0.25, plan: 1.2 }, schwer: { tempo: 600, irr: 0.04, mut: 0.12, streu: 0.1, plan: 0.3 } };
  /** Führt den Besen: sucht das schmutzigste Stück und fährt dort hin und her. */
  class Lenker {
    constructor(g, stufe, o = {}) { this.g = g; this.S = STUFEN[stufe]; this.o = o; this.fenster = null; this.ri = 1; const [a, b] = g.F.band; this.halt = a + (b - a) * klemm(this.S.mut + (Math.random() - 0.5) * this.S.streu, 0, 0.8); this.laune = 0; this.falsch = false; this.warte = 0; }
    dreck(s, i) { const F = this.g.F, a = F.ruß[s][i]; return a < 0.06 || this.nest(s, i * RASTER, 42) ? 0 : a * (F.glanz[s][i] ? (this.g.besen === 'stern' ? 2 : 0.12) : 1); }
    nest(s, y, nah) { return this.g.F.dinge.find(d => d.art === 'nest' && !d.weg && d.s === s && Math.abs(d.y - y) < nah); }
    such() {
      const F = this.g.F, n = F.mitte.length, l = 18; let best = null; for (let i = 4; i + l < n + 6; i += 4) for (const s of [0, 1]) { let q = 0; for (let j = i; j < Math.min(n, i + l); j++) q += Math.min(1, this.dreck(s, j) * 1.5); const v = q / (1 + Math.abs((i + l / 2) * RASTER - this.g.y) / 500); if (q > 0.5 && (!best || v > best.v)) best = { v, a: i * RASTER, b: Math.min(n - 2, i + l) * RASTER, s, q, n: 0 }; }
      if (best) for (const d of F.dinge) if (d.art === 'nest' && !d.weg && d.s === best.s) { if (d.y > best.a - 40 && d.y < (best.a + best.b) / 2) best.a = d.y + 40; else if (d.y >= (best.a + best.b) / 2 && d.y < best.b + 40) best.b = d.y - 40; }
      this.fenster = best; if (best) this.ri = this.g.y < (best.a + best.b) / 2 ? 1 : -1;
    }
    schritt(dt) {
      const g = this.g, F = g.F; if (g.zu) return; const voll = F.ofen + g.luft;
      if (voll >= this.halt) { if (this.o.leeren) { if (g.zeit - g.t > 5 && g.luft < 1) g.leeren(); return; } g.aufhoeren(); return; }
      let f = this.fenster; if (!f || f.n > 5) { this.such(); f = this.fenster; } if (!f) { if (this.o.leeren && (this.gew = (this.gew || 0) + 1) < 4 && g.zeit - g.t > 4) g.wechseln(); else g.aufhoeren(); return; }
      this.laune -= dt; if (this.laune < 0) { this.laune = 0.5; this.falsch = Math.random() < this.S.irr; }
      if ((this.ri > 0 && g.zy >= f.b) || (this.ri < 0 && g.zy <= f.a)) { this.ri = -this.ri; f.n++; let q = 0; for (let i = f.a / RASTER; i < f.b / RASTER; i++) q += this.dreck(f.s, i); if (q < 1.2) { this.fenster = null; return; } }
      let s = f.s, tempo = this.S.tempo; if (g.y < f.a - 30 || g.y > f.b + 30) { let q = [0, 0]; const i = Math.round(klemm(g.y, 0, F.h) / RASTER); for (const w of [0, 1]) for (let j = -2; j < 5; j++) q[w] += this.dreck(w, klemm(i + j * this.ri, 0, F.mitte.length - 1)) || 0; s = q[0] > q[1] ? 0 : 1; }
      if (!this.falsch) for (const d of F.dinge) { if (d.weg || d.art === 'fund' || Math.abs(d.y - g.y) > (d.art === 'nest' ? 200 : 80)) continue; const ende = this.ri > 0 ? f.b : f.a; if (d.art === 'nest') { if (Math.abs(d.y - g.y) > 34 && (d.y - g.y) * (d.y - ende) > 0) continue; s = 1 - d.s; tempo = Math.min(tempo, 340); } else if (d.s === s) tempo = Math.min(tempo, 210); }
      const ziel = wand(F, g.y, s) + (s ? -6 : 6); g.hand((ziel - g.zx) * Math.min(1, dt * 16), this.ri * tempo * dt);
    }
  }
  /** Was tun? Vergleicht für jedes Haus Kehren und Ausräumen, auch danach, was der Nächste davon hat. */
  function botZug(haeuser, stufe, o = {}) {
    const S = STUFEN[stufe], liste = [], schafft = S.tempo / 28;
    haeuser.forEach((F, i) => {
      if (F.ofen > 0.5) liste.push({ i, tun: 'raum', wert: ofenLohn(F) }); const r = rest(F); if (F.sauber || r < 1) return;
      let gl = 0; for (const s of [0, 1]) F.ruß[s].forEach((a, k) => { if (F.glanz[s][k]) gl += a * F.je; }); const platz = F.band[0] + S.mut * (F.band[1] - F.band[0]) - F.ofen; if (platz < 2) return;
      for (const besen of ['borste', 'stern']) { const weich = r - gl, m = besen === 'stern' ? Math.min(platz, schafft * 0.65, r) : Math.min(platz, schafft, weich), lohn = besen === 'stern' ? m * (LOHN + (LOHN_GLANZ - LOHN) * Math.min(1, gl * 1.4 / Math.max(m, 1))) : m * LOHN; let w = lohn; if (r - m < F.menge * SAUBER_AB) w += SAUBER * 0.7; if (!o.letzter) w -= (F.ofen + m) * LOHN_OFEN * 0.25; if (F.dinge.some(d => d.art === 'fund' && !d.weg)) w += 1.2; liste.push({ i, tun: 'kehr', besen, wert: w, lohn }); }
    });
    for (const q of liste) q.wert += (Math.random() - 0.5) * S.plan; liste.sort((a, b) => b.wert - a.wert); const q = liste[0]; if (q && q.tun === 'kehr') q.gold = o.gold && (q.lohn > 5.5 || o.rest <= 1); return q;
  }
  /** Ohne Bild bis zum Ende rechnen */
  function rechne(g, stufe, o) { const l = new Lenker(g, stufe, o); let k = 0; while (!g.fertig && k++ < 9000) { l.schritt(1 / 60); g.schritt(1 / 60); } return g; }

  // ---------- Aufgaben ----------
  /** 24 Rauchfänge für einen allein. Die Startwerte sind ausgesucht: Ein guter Bot schafft überall drei Sterne. Nur hinten anhängen, die Sterne hängen an der Nummer. */
  const SEEDS = [7001, 7038, 7075, 7112, 7150, 7187, 7224, 7261, 7300, 7336, 7372, 7408, 7446, 7483, 7520, 7561, 7595, 7632, 7667, 7704, 7742, 7779, 7816, 7852];
  const AUFGABEN = Array.from({ length: SEEDS.length }, (_, i) => { const s = i / 23; return { seed: SEEDS[i], zeit: [22, 26, 28, 30, 33, 35, 37, 38][Math.floor(i / 3)], o: { h: 640 + i * 28, zuege: i < 2 ? 1 : i < 8 ? 2 : 3, eng: i < 4 ? 0 : i % 3 ? 1 : 2, glanz: i < 3 ? 0 : i < 12 ? 1 : 2, nester: i < 4 ? 0 : i < 12 ? 1 : 2, ziegel: i < 6 ? 0 : i < 14 ? 1 : 2, funde: 1, ofen: 0, platz: i < 2 ? 26 : 15, menge: 22 + s * 12 } }; });
  const aufgabe = i => { const a = AUFGABEN[i]; return rauchfang(a.seed, a.o); };
  /** Sterne: 1 ab 60 %, 2 ab 78 %, 3 ab 90 % und kein Nest kaputt. Eine Rußwolke bringt nichts. */
  function sterne(g) { if (g.wolke) return 0; const p = anteil(g.F); return p >= 0.9 && !g.nester ? 3 : p >= 0.78 ? 2 : p >= 0.6 ? 1 : 0; }
  const anteil = F => 1 - rest(F) / F.menge;
  const RUNDEN = { kurz: [0, 5, 5, 4, 3, 3, 2], lang: [0, 9, 9, 7, 6, 5, 4] };

  const X = { RASTER, DICK, BESEN, FUNDE, ZEIT, SAUBER, STRAFE, NEST, STUFEN, RUNDEN, AUFGABEN, wuerfel, klemm, weich, rauchfang, band, rest, anteil, wand, an, Gang, Lenker, botZug, rechne, ofenLohn, aufgabe, sterne };
  if (typeof module !== 'undefined') module.exports = X; else window.Regeln = X;
})();
