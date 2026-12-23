/* Die Welt ohne Bild und Ton: Gelände, Figuren, Geschosse, Suppe. Läuft im Browser und in Node.
   Einheiten: Weltpunkte und Sekunden. Ein Schritt dauert immer DT, gleicher Startwert ergibt die gleiche Welt. */
(function (root) {
  'use strict';
  const W = 1600, H = 760, SUPPE = 700, DT = 1 / 60, G = 520, FR = 13, GR = 4;

  /* modus  ziel: ziehen und loslassen, nah: Richtung ziehen, schlägt sofort, tipp: Stelle antippen
     leg: vor die Füße, brett: hinstellen und drehen, beendet den Zug nicht
     R, D   Radius und größter Schaden, v: höchste Wurfgeschwindigkeit, wind: wie stark der Wind mitredet */
  const WAFFEN = [
    { id: 'tomate', name: 'Matschtomate', text: 'Platzt beim Aufprall. Der Wind trägt sie mit.', modus: 'ziel', vorrat: Infinity, v: 820, R: 48, D: 50, wind: 1, sr: 6 },
    { id: 'zwiebel', name: 'Knallzwiebel', text: 'Hüpft und knallt nach drei Sekunden.', modus: 'ziel', vorrat: Infinity, v: 720, R: 50, D: 45, wind: 0, sr: 7, zeit: 3 },
    { id: 'nudelholz', name: 'Nudelholz', text: 'Ein Schwung aus der Nähe, und ab in die Suppe.', modus: 'nah', vorrat: Infinity, R: 58, D: 25, stoss: 560 },
    { id: 'popcorn', name: 'Popcornkolben', text: 'Zerspringt in sieben heiße Körner.', modus: 'ziel', vorrat: 2, v: 780, R: 28, D: 20, wind: 1, sr: 7 },
    { id: 'moehre', name: 'Bohrmöhre', text: 'Gräbt sich durch die Erde und knallt dann.', modus: 'ziel', vorrat: 2, v: 860, R: 48, D: 50, wind: 0.3, sr: 6 },
    { id: 'bohne', name: 'Hüpfbohne', text: 'Wo sie landet, stehst du. Kostet den Zug.', modus: 'ziel', vorrat: 2, v: 860, R: 0, D: 0, wind: 0, sr: 5 },
    { id: 'melone', name: 'Megamelone', text: 'Schwer, fliegt kurz, reißt riesige Löcher.', modus: 'ziel', vorrat: 1, v: 600, R: 88, D: 62, wind: 0.3, sr: 12 },
    { id: 'regen', name: 'Kartoffelregen', text: 'Fünf Kartoffeln von oben. Stelle antippen.', modus: 'tipp', vorrat: 1, R: 34, D: 21, wind: 0, sr: 8 },
    { id: 'erbse', name: 'Erbsenpuste', text: 'Vier Erbsen fast geradeaus. Schubst kaum.', modus: 'ziel', vorrat: 3, v: 900, R: 15, D: 13, wind: 0, sr: 4, schwer: 0.22, salve: 4, schub: 0.35 },
    { id: 'chili', name: 'Flammenchili', text: 'Zerplatzt in Glut, die drei Sekunden brennt.', modus: 'ziel', vorrat: 2, v: 780, R: 24, D: 14, wind: 0.6, sr: 6 },
    { id: 'eieruhr', name: 'Eieruhr', text: 'Hinlegen und fünf Sekunden lang wegrennen.', modus: 'leg', vorrat: 1, R: 80, D: 68, wind: 0, sr: 8, zeit: 5 },
    { id: 'brett', name: 'Schneidebrett', text: 'Tippen stellt es hin, Ziehen dreht. Kostet keinen Wurf.', modus: 'brett', vorrat: 2, R: 0, D: 0, wind: 0, sr: 0 },
  ];
  const WAFFE = Object.fromEntries(WAFFEN.map(w => [w.id, w]));
  const KORN = { id: 'korn', R: 26, D: 15, wind: 0.6, sr: 4 };
  const typ = id => id === 'korn' ? KORN : WAFFE[id];

  function zufall(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function rauschen(r) { // weiches Wertrauschen von -1 bis 1
    const p = new Float32Array(4096); for (let i = 0; i < 4096; i++) p[i] = r() * 2 - 1;
    const at = (x, y) => p[(x * 73 + y * 1031) & 4095], s = t => t * t * (3 - 2 * t);
    return (x, y = 0) => { const X = Math.floor(x), Y = Math.floor(y), u = s(x - X), v = s(y - Y); return (at(X, Y) * (1 - u) + at(X + 1, Y) * u) * (1 - v) + (at(X, Y + 1) * (1 - u) + at(X + 1, Y + 1) * u) * v; };
  }

  const KARTEN = ['beet', 'inseln', 'hoehlen', 'tuerme'], BRETT = { l: 130, d: 13, weit: 270 };
  /* Höhenfeld auf grobem Gitter, größer null ist Erde. Das Bild rechnet daraus weiche Kanten. */
  function feld(karte, r) {
    const n = rauschen(r), n2 = rauschen(r), gw = W / GR + 1, gh = H / GR + 1, f = new Float32Array(gw * gh);
    const luecke = W * (0.4 + r() * 0.2), breit = 55 + r() * 35, klumpen = [];
    const saeulen = Array.from({ length: 8 }, (_, i) => ({ x: 105 + i * 199 + (r() - 0.5) * 36, b: 58 + r() * 22, h: 270 + r() * 270 }));
    const add = (x, y, a, b) => klumpen.push([x, y, a, b]);
    if (karte === 'inseln') {
      const k = 4; for (let i = 0; i < k; i++) add(W * (i + 0.5) / k + (r() - 0.5) * 60, 440 + r() * 130, 165 + r() * 30, 100 + r() * 40);
      for (let i = 0; i < 3; i++) add(W * (i + 1) / k + (r() - 0.5) * 80, 230 + r() * 90, 80 + r() * 35, 30 + r() * 14);
    } else for (let i = 0; i < 2 + (r() * 2 | 0); i++) add(W * (0.2 + 0.28 * i) + r() * 120, 190 + r() * 70, 85 + r() * 50, 26 + r() * 14);
    for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
      const x = i * GR, y = j * GR; let v = -99;
      if (karte === 'tuerme') for (const s of saeulen) v = Math.max(v, Math.min(y - s.h - 6 * n(x / 40), s.b + (y - s.h) * 0.05 + 6 * n2(3, y / 46) - Math.abs(x - s.x)));
      else if (karte !== 'inseln') {
        const rand = Math.max(0, 1 - Math.min(x, W - x) / 170);
        const boden = (karte === 'hoehlen' ? 385 : 445) + 120 * n(x / 290) + 38 * n(x / 95, 9) + rand * rand * 420 + Math.exp(-(((x - luecke) / breit) ** 2)) * 430;
        v = y - boden;
        if (karte === 'hoehlen' && v > 0) v = Math.min(v, (n2(x / 95, y / 62) + 0.32) * 60 + Math.max(0, 34 - v) * 2);
      }
      for (const [cx, cy, a, b] of klumpen) { const d = Math.hypot((x - cx) / a, (y - cy) / (y < cy ? b * 0.62 : b)); v = Math.max(v, (1 - d) * b * 0.8 + 9 * n2(x / 34, y / 34)); }
      f[j * gw + i] = v;
    }
    return { f, gw, gh, an(x, y) { const u = x / GR, w = y / GR, i = Math.min(gw - 2, u | 0), j = Math.min(gh - 2, w | 0), a = u - i, b = w - j, k = j * gw + i; return (f[k] * (1 - a) + f[k + 1] * a) * (1 - b) + (f[k + gw] * (1 - a) + f[k + gw + 1] * a) * b; } };
  }

  class Welt {
    /** teams: [{ i, namen: [...] }], i ist der Sitzplatz 0 bis 3 */
    constructor({ seed = 1, karte = 'beet', teams = [], glaeser = 4 } = {}) {
      this.r = zufall(seed); this.karte = karte; this.feld = feld(karte, this.r); this.suppe = SUPPE; this.wind = 0; this.tick = 0;
      this.mask = new Uint8Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) this.mask[y * W + x] = this.feld.an(x, y) > 0 ? 1 : 0;
      this.figs = []; this.shots = []; this.kisten = []; this.glaeser = []; this.glut = []; this.ereignisse = [];
      this.vorrat = {}; for (const t of teams) this.vorrat[t.i] = Object.fromEntries(WAFFEN.map(w => [w.id, w.vorrat]));
      const zahl = teams.reduce((s, t) => s + t.namen.length, 0), orte = this.plaetze(zahl + glaeser); let k = 0;
      for (let z = 0; z < Math.max(0, ...teams.map(t => t.namen.length)); z++) for (const t of teams) if (z < t.namen.length) {
        const [x, y] = orte[k++]; this.figs.push({ id: k, team: t.i, name: t.namen[z], x, y, vx: 0, vy: 0, luft: false, luftzeit: 0, blick: x < W / 2 ? 1 : -1, hp: t.leben || 100, tot: false, geht: 0, schritt: 0 });
      }
      for (const [x, y] of orte.slice(k)) this.glaeser.push({ glas: true, x, y, vy: 0 });
    }
    melde(art, d) { this.ereignisse.push({ art, ...d }); }
    fest(x, y) { x |= 0; y |= 0; return x >= 0 && x < W && y >= 0 && y < H && this.mask[y * W + x] === 1; }
    frei(x, y, r = FR) { // passt ein Kreis hierhin?
      if (this.fest(x, y)) return false;
      for (let i = 0; i < 16; i++) if (this.fest(x + KREIS[i][0] * r, y + KREIS[i][1] * r)) return false;
      return true;
    }
    normale(x, y, r) {
      let nx = 0, ny = 0; for (let i = 0; i < 16; i++) for (const q of [r + 2, r * 0.6]) if (this.fest(x + KREIS[i][0] * q, y + KREIS[i][1] * q)) { nx -= KREIS[i][0]; ny -= KREIS[i][1]; }
      const l = Math.hypot(nx, ny); return l > 0.01 ? [nx / l, ny / l] : [0, -1];
    }
    plaetze(n) { // weit verteilte Standplätze auf festem Boden
      const c = []; for (let x = 50; x < W - 50; x += 8) for (let y = 40, war = false; y < SUPPE - 60; y++) {
        const s = this.fest(x, y); if (s && !war && this.fest(x - 14, y + 13) && this.fest(x + 14, y + 13)) { let py = y - FR; while (py > y - 30 && !this.frei(x, py)) py--; if (this.frei(x, py) && Math.abs(py + FR - y) < 9 && this.frei(x, py - 24)) { while (this.frei(x, py + 1)) py++; c.push([x, py]); } } war = s;
      }
      const o = [c[this.r() * c.length | 0]];
      while (o.length < n) { let best = null, bd = -1; for (const p of c) { const d = Math.min(...o.map(q => Math.hypot(p[0] - q[0], p[1] - q[1]))) * (0.75 + 0.25 * this.r()); if (d > bd) { bd = d; best = p; } } o.push(best); }
      for (let i = o.length - 1; i > 0; i--) { const j = this.r() * (i + 1) | 0; [o[i], o[j]] = [o[j], o[i]]; }
      return o;
    }
    grabe(x, y, r) {
      const x0 = Math.max(0, Math.ceil(x - r)), x1 = Math.min(W - 1, Math.floor(x + r)), y0 = Math.max(0, Math.ceil(y - r)), y1 = Math.min(H - 1, Math.floor(y + r));
      for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) if ((i - x) ** 2 + (j - y) ** 2 <= r * r) this.mask[j * W + i] = 0;
      this.melde('loch', { x, y, r });
    }
    schade(f, d) { d = Math.min(f.hp, Math.round(d)); if (d <= 0 || f.tot) return; f.hp -= d; f.aua = 1; this.melde('schaden', { f, d }); }
    knall(x, y, R, D, id) {
      this.grabe(x, y, R); this.melde('knall', { x, y, r: R, id });
      for (const f of this.figs) { if (f.tot) continue; const k = kraft(f, x, y, R); if (k <= 0) continue;
        this.schade(f, D * k); let dx = f.x - x, dy = f.y - y - R * 0.45; const l = Math.hypot(dx, dy) || 1, s = (190 + R * 3.6) * (0.35 + 0.65 * k) * ((typ(id) || {}).schub || 1);
        f.vx += dx / l * s; f.vy += dy / l * s; f.luft = true; f.luftzeit = 0; f.geht = 0; }
      for (const q of this.glaeser) if (!q.lunte && Math.hypot(q.x - x, q.y - y) < R + 12) q.lunte = 0.16;
      this.kisten = this.kisten.filter(k => { if (Math.hypot(k.x - x, k.y - y) > R + 8) return true; this.melde('kistekaputt', { x: k.x, y: k.y }); return false; });
    }

    /** Gehen um einen Schritt. Gibt false zurück, wenn es nicht weitergeht. */
    gehe(f, dir) {
      f.blick = dir; if (f.luft || f.tot) return false;
      const nx = f.x + dir * 1.15; for (let h = 0; h <= 4; h++) if (this.frei(nx, f.y - h)) {
        f.x = nx; f.y -= h; f.schritt += 0.2; let t = 0; while (t < 5 && this.frei(f.x, f.y + 1)) { f.y++; t++; }
        if (t === 5) { f.luft = true; f.luftzeit = 0; f.vx = dir * 60; f.vy = 40; } return true;
      }
      return false;
    }
    springe(f) { if (f.luft || f.tot) return; f.vx = f.blick * 125; f.vy = -275; f.luft = true; f.luftzeit = 0; f.y -= 1; this.melde('sprung', { f }); }

    /** Bewegt ein Geschoss um einen Schritt, ohne die Welt zu verändern; auch der Bot rechnet damit.
        Ergebnis: null, 'erde', 'figur', 'zeit' oder 'suppe'. */
    fliege(s) {
      const w = typ(s.id); s.t += DT;
      if (s.bohrt) { s.bohrt += DT; s.x += s.vx * DT; s.y += s.vy * DT; if (s.y > this.suppe) return 'suppe'; return this.trifft(s, w.sr) ? 'figur' : s.bohrt > 0.75 ? 'zeit' : null; }
      s.vy += G * (w.schwer || 1) * DT; s.vx += this.wind * 130 * (w.wind || 0) * DT;
      const n = Math.max(1, Math.ceil(Math.hypot(s.vx, s.vy) * DT / 3));
      for (let i = 0; i < n; i++) {
        const x = s.x + s.vx * DT / n, y = s.y + s.vy * DT / n;
        if (y > this.suppe + 4 || x < -900 || x > W + 900) return 'suppe';
        if (!this.frei(x, y, w.sr)) {
          if (!w.zeit) return 'erde';
          const [nx, ny] = this.normale(x, y, w.sr), vn = s.vx * nx + s.vy * ny;
          if (vn < 0) { const tx = s.vx - vn * nx, ty = s.vy - vn * ny; s.vx = tx * 0.82 - vn * nx * 0.48; s.vy = ty * 0.82 - vn * ny * 0.48; if (vn < -60) s.auf = true; if (Math.hypot(s.vx, s.vy) < 26) { s.vx = s.vy = 0; } }
          else { s.x += nx; s.y += ny; }
          break;
        }
        s.x = x; s.y = y;
        const g = this.trifft(s, w.sr); if (g && !w.zeit) return 'figur';
      }
      return w.zeit && s.t >= w.zeit ? 'zeit' : null;
    }
    trifft(s, r) {
      if (s.eigen) { if (Math.hypot(s.eigen.x - s.x, s.eigen.y - s.y) > FR + r + 4) s.eigen = null; }
      for (const f of this.figs) if (!f.tot && f !== s.eigen && (f.x - s.x) ** 2 + (f.y - s.y) ** 2 < (FR + r) ** 2) return f;
      for (const q of this.glaeser) if ((q.x - s.x) ** 2 + (q.y - s.y) ** 2 < (12 + r) ** 2) return q;
      return null;
    }
    schuss(f, id, winkel, kraft01) { const v = typ(id).v * Math.max(0.04, Math.min(1, kraft01)); return { id, x: f.x, y: f.y, vx: Math.cos(winkel) * v, vy: Math.sin(winkel) * v, t: 0, eigen: f, von: f }; }
    regen(f, x) { return [0, 1, 2, 3, 4].map(i => ({ id: 'regen', x: x + (i - 2) * 36, y: -60 - i * 70, vx: 0, vy: 150, t: 0, eigen: null, von: f })); }

    feuer(f, id, { winkel = 0, kraft = 1, x = 0 }) {
      const w = WAFFE[id], v = this.vorrat[f.team]; if (!(v[id] > 0)) return false; v[id]--; f.geht = 0;
      this.melde('feuer', { f, id, winkel });
      if (w.modus === 'tipp') this.shots.push(...this.regen(f, x));
      else if (w.modus === 'nah') { for (const g of this.getroffen(f, winkel)) { this.schade(g, w.D); g.vx = Math.cos(winkel) * w.stoss; g.vy = Math.sin(winkel) * w.stoss - 130; g.luft = true; g.luftzeit = 0; g.y -= 2; this.melde('klatsch', { x: g.x, y: g.y }); } }
      else if (w.modus === 'leg') this.shots.push({ id, x: f.x, y: f.y + FR - w.sr - 1, vx: 0, vy: 0, t: 0, eigen: f, von: f });
      else for (let i = 0; i < (w.salve || 1); i++) this.shots.push({ ...this.schuss(f, id, winkel + (i ? (this.r() - 0.5) * 0.03 : 0), kraft), warte: i * 8 });
      return true;
    }
    getroffen(f, winkel) { return this.figs.filter(g => { if (g === f || g.tot) return false; const dx = g.x - f.x, dy = g.y - f.y, d = Math.hypot(dx, dy); return d < WAFFE.nudelholz.R && (d < 12 || (dx * Math.cos(winkel) + dy * Math.sin(winkel)) / d > 0.45); }); }

    /** Stellt ein Brett auf. Gibt false zurück, wenn es zu weit weg ist oder jemanden träfe. */
    brettGeht(f, x, y, winkel) {
      if (Math.hypot(x - f.x, y - f.y) > BRETT.weit || y > this.suppe - 10) return false; const c = Math.cos(winkel), s = Math.sin(winkel);
      for (const g of [...this.figs.filter(q => !q.tot), ...this.glaeser]) { const u = (g.x - x) * c + (g.y - y) * s, v = -(g.x - x) * s + (g.y - y) * c, a = Math.max(0, Math.abs(u) - BRETT.l / 2), b = Math.max(0, Math.abs(v) - BRETT.d / 2); if (Math.hypot(a, b) < FR + 1) return false; } return true;
    }
    brett(f, x, y, winkel) {
      if (!(this.vorrat[f.team].brett > 0) || !this.brettGeht(f, x, y, winkel)) return false; this.vorrat[f.team].brett--; const c = Math.cos(winkel), s = Math.sin(winkel), R = BRETT.l / 2 + 8;
      for (let j = Math.max(0, Math.floor(y - R)); j < Math.min(H, y + R); j++) for (let i = Math.max(0, Math.floor(x - R)); i < Math.min(W, x + R); i++) if (Math.abs((i - x) * c + (j - y) * s) <= BRETT.l / 2 && Math.abs(-(i - x) * s + (j - y) * c) <= BRETT.d / 2) this.mask[j * W + i] = 1;
      this.melde('brett', { x, y, winkel }); return true;
    }
    brenne() { // Glut klebt am Boden und verbrennt, wer zu nah steht
      for (const q of this.glut) { q.t += DT; if (!q.klebt) { q.vy += G * DT; for (let i = 0; i < 4 && !q.klebt; i++) { q.x += q.vx * DT / 4; q.y += q.vy * DT / 4; if (this.fest(q.x, q.y + 3)) q.klebt = true; } } else if (!this.fest(q.x, q.y + 4)) { q.klebt = false; q.vx = 0; q.vy = 0; } }
      for (const f of this.figs) { if (f.heiss > 0) { f.heiss -= DT; continue; } if (!f.tot && f.hp > 0 && this.glut.some(q => Math.hypot(q.x - f.x, q.y - f.y) < FR + 7)) { f.heiss = 0.5; this.schade(f, 5); f.vy = -130; f.vx = f.vx * 0.5 + (f.blick * 20); f.luft = true; f.luftzeit = 0; } }
      this.glut = this.glut.filter(q => q.t < 3 && q.y < this.suppe);
    }
    glasSchritt() {
      const los = []; this.glaeser = this.glaeser.filter(q => {
        if (q.lunte && (q.lunte -= DT) <= 0) { los.push(q); return false; }
        if (this.frei(q.x, q.y + 1, 11)) { q.vy += G * DT; q.faellt = true; for (let n = Math.ceil(q.vy * DT); n > 0 && this.frei(q.x, q.y + 1, 11); n--) q.y++; } else { if (q.vy > 330 && !q.lunte) q.lunte = 0.02; q.vy = 0; q.faellt = false; }
        if (q.y > this.suppe) { this.melde('platsch', { x: q.x, y: this.suppe, klein: true }); return false; } return true;
      });
      for (const q of los) this.knall(q.x, q.y, 58, 40, 'glas');
    }

    schritt() {
      this.tick++;
      for (const f of this.figs) { if (f.tot) continue; if (f.aua > 0) f.aua -= DT; if (f.geht && !f.luft) this.gehe(f, f.geht); this.falle(f); }
      this.glasSchritt(); if (this.glut.length) this.brenne();
      const alt = this.shots; this.shots = [];
      for (const s of alt) {
        if (s.warte > 0) { s.warte--; s.x = s.von.x; s.y = s.von.y; this.shots.push(s); continue; }
        const e = this.fliege(s), w = typ(s.id); if (s.auf) { s.auf = false; this.melde('hopp', { x: s.x, y: s.y }); }
        if (s.bohrt) this.grabe(s.x, s.y, 12);
        if (!e) { this.shots.push(s); continue; }
        if (e === 'suppe') { this.melde('platsch', { x: s.x, y: this.suppe, klein: true }); continue; }
        if (s.id === 'bohne') { this.versetze(s.von, s.x, s.y); continue; }
        if (s.id === 'moehre' && e === 'erde') { const l = Math.hypot(s.vx, s.vy) || 1; s.vx *= 270 / l; s.vy *= 270 / l; s.bohrt = DT; this.shots.push(s); this.melde('bohren', { x: s.x, y: s.y }); continue; }
        this.knall(s.x, s.y, w.R, w.D, s.id);
        if (s.id === 'chili') for (let i = 0; i < 9; i++) this.glut.push({ x: s.x, y: s.y - 5, vx: (i - 4) * 34 + (this.r() - 0.5) * 30, vy: -60 - this.r() * 170, t: this.r() * 0.3 });
        if (s.id === 'popcorn') for (let i = 0; i < 7; i++) this.shots.push({ id: 'korn', x: s.x, y: s.y - 4, vx: (i - 3) * 62 + (this.r() - 0.5) * 40, vy: -250 - this.r() * 130, t: 0, eigen: null, von: s.von });
      }
      for (const k of this.kisten) {
        if (k.steht && !this.frei(k.x, k.y + 1, 11)) { /* steht */ } else { k.steht = false; const n = 3; for (let i = 0; i < n; i++) { if (!this.frei(k.x, k.y + 1, 11)) { k.steht = true; this.melde('hopp', { x: k.x, y: k.y }); break; } k.y += 1; } }
        if (k.y > this.suppe) { k.weg = true; this.melde('platsch', { x: k.x, y: this.suppe, klein: true }); continue; }
        for (const f of this.figs) if (!f.tot && Math.hypot(f.x - k.x, f.y - k.y) < FR + 13) { k.weg = true; if (k.was === 'brotzeit') f.hp += 30; else this.vorrat[f.team][k.was]++; this.melde('kiste', { f, was: k.was }); break; }
      }
      this.kisten = this.kisten.filter(k => !k.weg);
    }
    versetze(f, x, y) {
      if (f.tot) return; for (let r = 0; r < 60; r += 2) for (let a = 0; a < 12; a++) { const q = -Math.PI / 2 + (a % 2 ? 1 : -1) * Math.ceil(a / 2) * Math.PI / 6, px = x + Math.cos(q) * r, py = y + Math.sin(q) * r; if (this.frei(px, py)) { this.melde('versetzt', { x0: f.x, y0: f.y, x: px, y: py }); f.x = px; f.y = py; f.vx = f.vy = 0; f.luft = true; f.luftzeit = 0; return; } }
    }
    falle(f) {
      if (!f.luft) { if (this.frei(f.x, f.y + 1)) { f.luft = true; f.luftzeit = 0; f.vx = 0; f.vy = 0; } else if (f.y > this.suppe - 4) this.ertrinke(f); if (!f.luft) return; }
      f.luftzeit += DT; f.vy += G * DT; const n = Math.max(1, Math.ceil(Math.hypot(f.vx, f.vy) * DT / 2));
      if (!this.frei(f.x, f.y)) for (let h = 1; h < 40; h++) if (this.frei(f.x, f.y - h)) { f.y -= h; break; }
      for (let i = 0; i < n; i++) {
        const x = f.x + f.vx * DT / n, y = f.y + f.vy * DT / n;
        if (y > this.suppe - 4) { f.x = x; f.y = y; this.ertrinke(f); return; }
        if (this.frei(x, y)) { f.x = x; f.y = y; continue; }
        const [nx, ny] = this.normale(x, y, FR), vn = f.vx * nx + f.vy * ny;
        if (vn < -430) this.schade(f, (-vn - 430) * 0.13 + 3); if (vn < -200) this.melde('plumps', { x, y, v: -vn });
        if (vn < 0) { const tx = f.vx - vn * nx, ty = f.vy - vn * ny, b = -vn > 170 ? 0.32 : 0; f.vx = tx * 0.72 - vn * nx * b; f.vy = ty * 0.72 - vn * ny * b; }
        else if (this.frei(f.x + nx, f.y + ny)) { f.x += nx; f.y += ny; }
        if ((Math.hypot(f.vx, f.vy) < 55 && ny < -0.35 && !this.frei(f.x, f.y + 2)) || f.luftzeit > 9) { while (this.frei(f.x, f.y + 1) && f.y < this.suppe) f.y++; f.luft = false; f.vx = f.vy = 0; }
        return;
      }
    }
    ertrinke(f) { f.tot = true; f.hp = 0; f.luft = false; f.geht = 0; this.melde('platsch', { x: f.x, y: this.suppe, f }); }
    /** Nimmt ein Gemüse ohne Leben aus dem Spiel (mit Knall). Gibt false zurück, wenn keines mehr ansteht. */
    raeume() { const f = this.figs.find(g => !g.tot && g.hp <= 0); if (!f) return false; f.tot = true; this.melde('ende', { f, x: f.x, y: f.y }); this.knall(f.x, f.y, 30, 16, 'ende'); return true; }
    ruhig() { return !this.shots.length && !this.glut.length && !this.glaeser.some(q => q.lunte || q.faellt) && !this.figs.some(f => !f.tot && f.luft) && !this.kisten.some(k => !k.steht); }
    kisteAb() {
      const c = []; for (let x = 60; x < W - 60; x += 10) { let y = 0; while (y < this.suppe - 40 && !this.fest(x, y)) y++; if (y < this.suppe - 40) c.push(x); } if (!c.length) return null;
      const s = ['popcorn', 'moehre', 'bohne', 'melone', 'regen', 'erbse', 'chili', 'eieruhr', 'brett'], k = { x: c[this.r() * c.length | 0], y: 0, was: this.r() < 0.45 ? 'brotzeit' : s[this.r() * s.length | 0], steht: false };
      this.kisten.push(k); return k;
    }
    leben(t) { return this.figs.reduce((s, f) => s + (f.team === t && !f.tot ? f.hp : 0), 0); }
    lebende() { return [...new Set(this.figs.filter(f => !f.tot).map(f => f.team))]; }
  }
  const KREIS = Array.from({ length: 16 }, (_, i) => [Math.cos(i * Math.PI / 8), Math.sin(i * Math.PI / 8)]);
  function kraft(f, x, y, R) { const d = Math.max(0, Math.hypot(f.x - x, f.y - y) - FR); return d >= R * 1.15 ? 0 : 1 - 0.75 * d / (R * 1.15); }

  const Gemuese = { W, H, SUPPE, DT, FR, WAFFEN, WAFFE, KARTEN, BRETT, Welt, zufall, kraft, typ };
  if (typeof module !== 'undefined') module.exports = Gemuese; else root.Gemuese = Gemuese;
})(typeof window !== 'undefined' ? window : globalThis);
