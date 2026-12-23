/* Kugelphysik von Querschläger. Kein DOM, läuft auch in Node. Zeit in Sekunden.
   Jede Kugel gleitet erst und rollt dann, daraus kommen Nachläufer und Rückläufer von selbst.
   Kein Zufall und keine echte Uhr hier drin: Ziellinie und Bot verlassen sich darauf, dass gleicher Stoß gleiches Ergebnis gibt.
   Drehung w: z zeigt zum Betrachter, der Berührpunkt mit dem Tuch liegt bei (0, 0, -R). */
(function (root) {
  'use strict';
  const DT = 1 / 240, R = 10, LOCH = 17;
  const V_MIN = 60, V_MAX = 980;
  const GLEIT = 430, ROLL = 58, ZAEH = 0.24;       // Tuch
  const EIS_GLEIT = 50, EIS_ROLL = 9, EIS_ZAEH = 0.06;
  const BANDE = 0.8, KUGEL = 0.96, BOGEN = 3;       // BOGEN: so stark krümmt Seiteneffet die Bahn
  const SOG = 36, SOG_NAH = 120, PILZ = 430, GLAS = 11;
  const LOCH_GROSS = 28, BOMBE = 165, WUMMS = 520;  // Joker
  const WEISS = -1, SCHWARZ = 8;

  function abstand(s, x, y) {
    const t = Math.max(0, Math.min(1, ((x - s.ax) * s.dx + (y - s.ay) * s.dy) / s.l2));
    return Math.hypot(x - s.ax - s.dx * t, y - s.ay - s.dy * t);
  }
  function baue(def) {
    if (def.fertig) return def.fertig;
    const segs = [def.umriss, ...(def.inseln || [])].flatMap(u => u.map((a, i) => { const b = u[(i + 1) % u.length], dx = b[0] - a[0], dy = b[1] - a[1]; return { ax: a[0], ay: a[1], dx, dy, l2: dx * dx + dy * dy }; }));
    return (def.fertig = { def, segs });
  }
  function drin(pts, x, y) {
    let in_ = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [xi, yi] = pts[i], [xj, yj] = pts[j];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) in_ = !in_;
    }
    return in_;
  }

  class Welt {
    constructor(def) {
      this.def = def; this.segs = baue(def).segs; this.balls = []; this.events = []; this.leise = false;
      this.zeit = 0; this.satz = 0; this.scheibe = 0; this.balken = def.balken ? def.balken.a0 : 0; this.umzug = 0;
      this.glas = (def.glaeser || []).map(() => true); this.joker = null; this.eigen = 0; // joker gilt für einen Stoß, eigen ist die Farbe des Spielers
      this.stoss = { erste: null, versenkt: [], kunst: [] };
    }
    get loecher() { return this.def.wandern ? this.def.wandern[this.satz] : this.def.loecher; }
    get naechste() { return this.def.wandern ? this.def.wandern[(this.satz + 1) % this.def.wandern.length] : null; }
    get weiss() { return this.balls[0]; }
    get lochR() { return this.joker === 'gross' ? LOCH_GROSS : LOCH; }
    kopie() {
      const w = new Welt(this.def); w.leise = true; w.satz = this.satz; w.scheibe = this.scheibe; w.balken = this.balken; w.glas = this.glas.slice(); w.joker = this.joker; w.eigen = this.eigen;
      w.balls = this.balls.map(b => ({ ...b })); return w;
    }
    lege(wer, x, y) { const b = { id: this.balls.length, wer, x, y, vx: 0, vy: 0, wx: 0, wy: 0, wz: 0, da: true, ruht: true, tor: false, bd: 0, von: null }; this.balls.push(b); return b; }
    melde(typ, x, y, kraft, extra) { if (!this.leise) this.events.push({ typ, x, y, kraft: Math.min(1, kraft || 0), extra }); }

    /** Darf hier eine Kugel hingelegt werden? */
    frei(x, y, selbst) {
      const d = this.def;
      return drin(d.umriss, x, y) && !(d.inseln || []).some(u => drin(u, x, y)) && this.segs.every(s => abstand(s, x, y) >= R + 0.5)
        && !this.balls.some(b => b.da && b !== selbst && Math.hypot(b.x - x, b.y - y) < 2 * R + 0.6)
        && [this.loecher, this.naechste || []].every(l => l.every(p => Math.hypot(p[0] - x, p[1] - y) > LOCH + 5))
        && !(d.pilze || []).some(p => Math.hypot(p.x - x, p.y - y) < p.r + R + 1)
        && !(d.glaeser || []).some((p, i) => this.glas[i] && Math.hypot(p[0] - x, p[1] - y) < GLAS + R + 1)
        && !(d.tore || []).some(t => [t.a, t.b].some(p => Math.hypot(p[0] - x, p[1] - y) < t.r + 4))
        && !(d.balken && abstand(this.balkenSeg(), x, y) < R + d.balken.r + 1)
        && !(d.sog && Math.hypot(d.sog.x - x, d.sog.y - y) < d.sog.nah + 6);
    }
    /** Nächster freier Platz bei (x, y). */
    platz(x, y, selbst) {
      if (this.frei(x, y, selbst)) return [x, y];
      for (let r = 8; r < 500; r += 7) for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8 + r, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r; if (this.frei(px, py, selbst)) return [px, py]; }
      return [x, y];
    }
    zurueck(b) {
      const [x, y] = b.wer === WEISS ? this.platz(...this.def.weiss, b) : this.platz(...(this.def.haufen || [180, 170]), b);
      Object.assign(b, { x, y, vx: 0, vy: 0, wx: 0, wy: 0, wz: 0, da: true, ruht: true, tor: false });
    }

    /** Stoß: Winkel, Kraft 0..1, Treffpunkt auf der Weißen: seite (rechts +), hoch (oben +), je -1..1. */
    spiele(winkel, kraft, seite, hoch) {
      const v = V_MIN + (V_MAX - V_MIN) * Math.pow(Math.max(0, Math.min(1, kraft)), 1.4), b = this.weiss, dreh = v / R * 1.7;
      b.vx = Math.cos(winkel) * v; b.vy = Math.sin(winkel) * v; b.ruht = false;
      b.wx = -Math.sin(winkel) * dreh * (hoch || 0); b.wy = Math.cos(winkel) * dreh * (hoch || 0); b.wz = -dreh * (seite || 0);
      for (const k of this.balls) { k.bd = 0; k.von = null; }
      this.zeit = 0; this.stoss = { erste: null, versenkt: [], kunst: [] }; this.melde('stoss', b.x, b.y, kraft);
    }
    get ruhig() { return !this.umzug && this.balls.every(b => !b.da || b.ruht); }

    step() {
      this.zeit += DT;
      if (this.umzug) this.ziehUm();
      const bk = this.def.balken;
      let seg = null, w = 0;
      if (bk && !this.umzug) { w = bk.w * Math.max(0, Math.min(1, (9 - this.zeit) / 2)); this.balken += w * DT; seg = this.balkenSeg(); }
      for (const b of this.balls) {
        if (!b.da) continue;
        if (seg) this.amBalken(b, seg, w);
        if (!b.ruht) this.bewege(b);
      }
      const n = this.balls.length;
      for (let i = 0; i < n; i++) { const a = this.balls[i]; if (a.da) for (let j = i + 1; j < n; j++) { const b = this.balls[j]; if (b.da && !(a.ruht && b.ruht)) this.paar(a, b); } }
      if (this.zeit > 17) for (const b of this.balls) this.ruhe(b);
    }
    ruhe(b) { b.vx = b.vy = b.wx = b.wy = b.wz = 0; b.ruht = true; }

    bewege(b) {
      const d = this.def, e = d.eis, eis = e && b.x > e.x && b.x < e.x + e.w && b.y > e.y && b.y < e.y + e.h;
      const spaet = 1 + Math.max(0, this.zeit - 8) * 1.2, gleit = eis ? EIS_GLEIT : GLEIT, roll = (eis ? EIS_ROLL : ROLL) * spaet, zaeh = (eis ? EIS_ZAEH : ZAEH) * spaet;
      let zug = 0;
      if (d.sog) {
        const dx = d.sog.x - b.x, dy = d.sog.y - b.y, q = Math.hypot(dx, dy) || 1; zug = q < d.sog.nah ? SOG_NAH : SOG;
        b.vx += dx / q * zug * DT; b.vy += dy / q * zug * DT; b.wx -= dy / q * zug * DT / R; b.wy += dx / q * zug * DT / R; // zieht die rollende Kugel, ohne dass sie gleitet
      }
      if (d.baender) for (const k of d.baender) if (b.x > k.x && b.x < k.x + k.w && b.y > k.y && b.y < k.y + k.h) { b.vy += k.ay * DT; b.wx -= k.ay * DT / R; }
      let v = Math.hypot(b.vx, b.vy);
      if (b.wz) {
        if (v > 1) { const s = -b.wz * BOGEN * Math.min(1, v / 250) * DT / v, vx = b.vx; b.vx -= b.vy * s; b.vy += vx * s; const q = v / Math.hypot(b.vx, b.vy); b.vx *= q; b.vy *= q; }
        const w = Math.abs(b.wz) - (18 + Math.abs(b.wz) * 0.7) * DT; b.wz = w > 0 ? Math.sign(b.wz) * w : 0;
      }
      const ux = b.vx - R * b.wy, uy = b.vy + R * b.wx, u = Math.hypot(ux, uy);
      if (u > gleit * 3.5 * DT) {
        const ax = -ux / u * gleit * DT, ay = -uy / u * gleit * DT;
        b.vx += ax; b.vy += ay; b.wx += ay * 2.5 / R; b.wy -= ax * 2.5 / R;
      } else {
        b.vx -= ux * 2 / 7; b.vy -= uy * 2 / 7; v = Math.hypot(b.vx, b.vy);
        const dv = (roll + zaeh * v) * DT;
        if (v <= dv || (v < 4 && zug < roll)) { this.ruhe(b); return; }
        b.vx -= b.vx / v * dv; b.vy -= b.vy / v * dv; b.wx = -b.vy / R; b.wy = b.vx / R;
      }
      b.x += b.vx * DT; b.y += b.vy * DT;

      if (!this.umzug || !d.wandern) for (const p of this.loecher) { const dx = p[0] - b.x, dy = p[1] - b.y, l = this.lochR; if (dx * dx + dy * dy < l * l) { this.versenke(b, p); return; } }
      if (d.oval && ((b.x - 180) / 140) ** 2 + ((b.y - 300) / 260) ** 2 < 1) return; // weit weg vom runden Rand
      for (const s of this.segs) {
        const t = Math.max(0, Math.min(1, ((b.x - s.ax) * s.dx + (b.y - s.ay) * s.dy) / s.l2)), dx = b.x - s.ax - s.dx * t, dy = b.y - s.ay - s.dy * t, q = dx * dx + dy * dy;
        if (q < R * R) this.pralle(b, dx, dy, Math.sqrt(q), R, BANDE, 0, 0, 'bande');
      }
      if (d.pilze) for (let i = 0; i < d.pilze.length; i++) {
        const p = d.pilze[i], dx = b.x - p.x, dy = b.y - p.y, q = Math.hypot(dx, dy); if (q >= p.r + R) continue;
        const nx = dx / q, ny = dy / q, vor = b.vx * nx + b.vy * ny; b.x = p.x + nx * (p.r + R); b.y = p.y + ny * (p.r + R);
        if (vor < 0) { const schub = vor < -30 ? Math.max(PILZ * spaetWeniger(this.zeit), -vor * 0.9) : -vor * 0.5; b.vx += nx * (schub - vor); b.vy += ny * (schub - vor); this.bandeZahl = (this.bandeZahl || 0) + 1; this.melde('pilz', b.x, b.y, 0.8, i); }
      }
      if (d.glaeser) for (let i = 0; i < d.glaeser.length; i++) {
        if (!this.glas[i]) continue; const [gx, gy] = d.glaeser[i], dx = b.x - gx, dy = b.y - gy, q = Math.hypot(dx, dy); if (q >= GLAS + R || !q) continue;
        const nx = dx / q, ny = dy / q, vor = b.vx * nx + b.vy * ny; if (vor >= 0) continue;
        this.glas[i] = false; b.vx -= 1.4 * vor * nx; b.vy -= 1.4 * vor * ny; b.vx *= 0.75; b.vy *= 0.75; this.bandeZahl = (this.bandeZahl || 0) + 1; this.melde('glas', gx, gy, -vor / 500);
      }
      if (d.tore) {
        let nah = false;
        for (const t of d.tore) for (const [von, nach] of [[t.a, t.b], [t.b, t.a]]) {
          if (Math.hypot(b.x - von[0], b.y - von[1]) >= t.r) continue;
          nah = true; if (b.tor) continue;
          this.melde('tor', b.x, b.y, 0.6, t.farbe); b.x += nach[0] - von[0]; b.y += nach[1] - von[1]; b.tor = true; this.melde('tor', b.x, b.y, 0, t.farbe); return;
        }
        if (!nah) b.tor = false;
      }
    }

    versenke(b, p) {
      this.stoss.versenkt.push(b.wer); if (b.wer !== WEISS) this.stoss.kunst.push({ wer: b.wer, bande: b.bd > 0, vorbande: this.stoss.vorbande > 0, kombi: b.von !== null && b.von !== WEISS }); b.da = false; this.melde('loch', b.x, b.y, Math.hypot(b.vx, b.vy) / 700, { wer: b.wer, id: b.id, loch: p }); this.ruhe(b);
    }

    /** Abprallen an Bande oder Balken. (dx, dy) zeigt vom Hindernis zur Kugel, (ox, oy) ist dessen Geschwindigkeit. */
    pralle(b, dx, dy, q, soll, e, ox, oy, typ) {
      if (q < 0.001) return;
      const nx = dx / q, ny = dy / q; b.x += nx * (soll - q); b.y += ny * (soll - q);
      const vn = (b.vx - ox) * nx + (b.vy - oy) * ny; if (vn >= 0) return;
      const tx = -ny, ty = nx, rutsch = (b.vx - ox) * tx + (b.vy - oy) * ty - b.wz * R, halt = 0.22 * (1 + e) * -vn, dv = Math.max(-halt, Math.min(halt, -rutsch * 2 / 7));
      const zurueck = vn > -8 ? 0 : e; b.vx += -(1 + zurueck) * vn * nx + tx * dv; b.vy += -(1 + zurueck) * vn * ny + ty * dv; b.wz -= dv * 2.5 / R;
      b.wx *= 0.35; b.wy *= 0.35; b.ruht = false;
      b.bd++;
      if (vn < -20) { this.bandeZahl = (this.bandeZahl || 0) + 1; this.melde(typ, b.x - nx * R, b.y - ny * R, -vn / 700); }
    }
    balkenSeg() { const k = this.def.balken, c = Math.cos(this.balken) * k.len, s = Math.sin(this.balken) * k.len; return { ax: k.x - c, ay: k.y - s, dx: 2 * c, dy: 2 * s, l2: 4 * k.len * k.len }; }
    amBalken(b, s, w) {
      const k = this.def.balken, t = Math.max(0, Math.min(1, ((b.x - s.ax) * s.dx + (b.y - s.ay) * s.dy) / s.l2)), px = s.ax + s.dx * t, py = s.ay + s.dy * t, q = Math.hypot(b.x - px, b.y - py);
      if (q < R + k.r) this.pralle(b, b.x - px, b.y - py, q, R + k.r, 0.7, -(py - k.y) * w, (px - k.x) * w, 'balken');
    }

    paar(a, b) {
      if (this.joker === 'geist' && (a.wer === WEISS || b.wer === WEISS)) { const f = a.wer === WEISS ? b.wer : a.wer; if (f !== this.eigen && f !== SCHWARZ) return; }
      let dx = b.x - a.x, dy = b.y - a.y, q2 = dx * dx + dy * dy; if (q2 >= 4 * R * R) return;
      const rx = b.vx - a.vx, ry = b.vy - a.vy, rv2 = rx * rx + ry * ry, p = dx * rx + dy * ry;
      // auf den genauen Berührpunkt zurückgehen, sonst hängt die Richtung vom Tempo ab
      let t = 0;
      if (p < 0 && rv2 > 1) { t = Math.min(DT * 1.5, (p + Math.sqrt(Math.max(0, p * p - rv2 * (q2 - 4 * R * R)))) / rv2); a.x -= a.vx * t; a.y -= a.vy * t; b.x -= b.vx * t; b.y -= b.vy * t; dx = b.x - a.x; dy = b.y - a.y; q2 = dx * dx + dy * dy; }
      const q = Math.sqrt(q2) || 0.001, nx = dx / q, ny = dy / q, vn = rx * nx + ry * ny;
      if (vn < 0) {
        const j = -vn * (1 + KUGEL) / 2; a.vx -= nx * j; a.vy -= ny * j; b.vx += nx * j; b.vy += ny * j; a.ruht = b.ruht = false; if (!this.umzug) { if (b.wer !== WEISS) { b.von = a.wer; b.bd = 0; } if (a.wer !== WEISS) { a.von = b.wer; a.bd = 0; } }
        if (this.stoss.erste === null && (a.wer === WEISS || b.wer === WEISS) && !this.umzug) { const z = a.wer === WEISS ? b : a, s = z === b ? 1 : -1; this.stoss.erste = z.wer; this.stoss.vorbande = this.weiss.bd; if (this.joker === 'bombe') this.zuendung = true; this.treffer = { x: a.wer === WEISS ? a.x : b.x, y: a.wer === WEISS ? a.y : b.y, nx: nx * s, ny: ny * s, ziel: z, weiss: this.weiss, vx: this.weiss.vx, vy: this.weiss.vy }; }
        if (vn < -8) this.melde('klack', a.x + nx * R, a.y + ny * R, -vn / 800);
      }
      a.x += a.vx * t; a.y += a.vy * t; b.x += b.vx * t; b.y += b.vy * t;
      if (this.zuendung) { this.zuendung = false; this.explodiere((a.x + b.x) / 2, (a.y + b.y) / 2); }
      const rest = 2 * R - Math.hypot(b.x - a.x, b.y - a.y);
      if (rest > 0) { a.x -= nx * rest / 2; a.y -= ny * rest / 2; b.x += nx * rest / 2; b.y += ny * rest / 2; if (rest > 0.02) for (const k of [a, b]) if (k.ruht) k.ruht = false; }
    }

    /** Joker Bombe: alles in der Nähe fliegt auseinander, die Weiße bekommt weniger ab. */
    explodiere(x, y) {
      this.melde('bombe', x, y, 1);
      for (const b of this.balls) {
        const dx = b.x - x, dy = b.y - y, q = Math.hypot(dx, dy) || 1; if (!b.da || q > BOMBE) continue;
        const v = WUMMS * (1 - q / BOMBE * 0.75) * (b.wer === WEISS ? 0.4 : 1); b.vx += dx / q * v; b.vy += dy / q * v; b.ruht = false;
      }
    }
    /** Nach jedem Stoß: Joker verfällt. Eine Geisterweiße kann in einer Kugel liegen, dann rückt sie daneben. */
    endeStoss() {
      const g = this.joker === 'geist'; this.joker = null; const w = this.weiss;
      if (g && w.da && this.balls.some(b => b !== w && b.da && Math.hypot(b.x - w.x, b.y - w.y) < 2 * R)) [w.x, w.y] = this.platz(w.x, w.y, w);
    }

    /** Nach dem Stoß: Scheibe drehen oder Löcher versetzen. Danach step(), bis ruhig. */
    beginneUmzug() {
      if (!this.def.scheibe && !this.def.wandern) return false;
      this.umzug = 1e-6; this.zeit = 0; this.stoss = { erste: null, versenkt: [], kunst: [] }; this.melde('umzug', 180, 300, 0.5); return true;
    }
    ziehUm() {
      const s = this.def.scheibe, dauer = s ? 1.2 : 0.9, alt = this.umzug, neu = Math.min(1, alt + DT / dauer), weich = t => t - Math.sin(2 * Math.PI * t) / (2 * Math.PI);
      if (s) {
        const a = (weich(neu) - weich(alt)) * s.winkel, c = Math.cos(a), n = Math.sin(a); this.scheibe += a;
        for (const b of this.balls) { const dx = b.x - s.x, dy = b.y - s.y; if (b.da && dx * dx + dy * dy < s.r * s.r) { b.x = s.x + dx * c - dy * n; b.y = s.y + dx * n + dy * c; } }
        for (let i = 0; i < this.balls.length; i++) for (let j = i + 1; j < this.balls.length; j++) { const p = this.balls[i], q = this.balls[j]; if (p.da && q.da && (p.x - q.x) ** 2 + (p.y - q.y) ** 2 < 4 * R * R - 0.01) this.paar(p, q); }
      } else if (alt < 0.5 && neu >= 0.5) this.satz = (this.satz + 1) % this.def.wandern.length;
      this.umzug = neu < 1 ? neu : 0;
      if (!this.umzug && this.def.wandern) for (const b of this.balls) if (b.da) for (const p of this.loecher) if (b.da && Math.hypot(p[0] - b.x, p[1] - b.y) < LOCH) this.versenke(b, p);
    }
    /** Größe der Löcher beim Umzug, 0..1. */
    get lochGroesse() { return this.def.wandern && this.umzug ? Math.abs(Math.cos(Math.PI * this.umzug)) : 1; }
  }
  const spaetWeniger = t => Math.max(0, Math.min(1, (10 - t) / 4));

  /** Ziellinie: Weg der Weißen bis zum ersten Treffer, höchstens eine Bande weit. */
  function ziel(welt, winkel, kraft, seite, hoch) {
    const w = welt.kopie(), pts = []; w.spiele(winkel, kraft, seite, hoch); w.bandeZahl = 0;
    let x = w.weiss.x, y = w.weiss.y, weg = 0, stufe = 0;
    for (let n = 0; n < 900 && weg < 760; n++) {
      const zahl = w.bandeZahl; w.step(); const b = w.weiss, sprung = Math.hypot(b.x - x, b.y - y) > 30;
      if (w.treffer) { pts.push([w.treffer.x, w.treffer.y]); return { pts, treffer: w.treffer }; }
      if (!b.da) return { pts, loch: [b.x, b.y] };
      if (w.bandeZahl > zahl && ++stufe > 1) break;
      if (!sprung) weg += Math.hypot(b.x - x, b.y - y);
      x = b.x; y = b.y; if (sprung) pts.push(null); if (sprung || n % 2 === 0) pts.push([x, y]);
      if (b.ruht) break;
    }
    return { pts };
  }

  /** Neue Welt mit Kugelhaufen. zahl: Kugeln je Farbe, farben: Zahl der Farben. */
  function aufbau(def, farben, zahl, rnd) {
    const w = new Welt(def), wer = [], z = rnd || Math.random;
    for (let f = 0; f < farben; f++) for (let k = 0; k < zahl; k++) wer.push(f);
    for (let i = wer.length - 1; i > 0; i--) { const j = Math.floor(z() * (i + 1)); [wer[i], wer[j]] = [wer[j], wer[i]]; }
    w.lege(WEISS, ...def.weiss);
    if (def.ring) {
      const alle = [SCHWARZ, ...wer]; alle.forEach((f, i) => { const a = -Math.PI / 2 + i / alle.length * 2 * Math.PI; w.lege(f, 180 + Math.cos(a) * def.ring[0], 300 + Math.sin(a) * def.ring[1]); });
      return w;
    }
    const D = 2 * R + 0.5, netz = [];
    for (let j = -3; j <= 3; j++) for (let i = -4; i <= 4; i++) netz.push([(i + (j & 1 ? 0.5 : 0)) * D, j * D * 0.8661]);
    netz.sort((a, b) => Math.hypot(...a) - Math.hypot(...b) || a[1] - b[1] || a[0] - b[0]);
    [SCHWARZ, ...wer].forEach((f, i) => w.lege(f, def.haufen[0] + netz[i][0] + (z() - 0.5) * 0.3, def.haufen[1] + netz[i][1] + (z() - 0.5) * 0.3));
    return w;
  }

  root.Kugel = { DT, R, LOCH, GLAS, BOMBE, WEISS, SCHWARZ, Welt, ziel, aufbau, abstand, drin };
  if (typeof module !== 'undefined') module.exports = root.Kugel;
})(typeof window !== 'undefined' ? window : globalThis);
