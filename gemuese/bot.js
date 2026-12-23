/* Der Bot: probiert Standorte und Würfe in Gedanken durch und nimmt den besten.
   denke() arbeitet in kleinen Happen, damit das Bild nicht stockt. */
(function (root) {
  'use strict';
  const G = typeof module !== 'undefined' ? require('./welt.js') : root.Gemuese;
  const { FR, DT, WAFFE, kraft } = G;
  // Streuung von Winkel und Kraft, Standorte zum Ausprobieren
  const STUFEN = [{ w: 0.13, k: 0.1, orte: [0] }, { w: 0.05, k: 0.045, orte: [0, 70, -70] }, { w: 0.014, k: 0.012, orte: [0, 60, -60, 140, -140] }];

  class Bot {
    constructor(welt, f, stufe = 1) {
      this.w = welt; this.f = f; this.s = STUFEN[stufe]; this.best = { wert: -Infinity }; this.liste = [];
      for (const n of this.s.orte) { const p = this.laufe(n); if (!p) continue; for (const id of Object.keys(WAFFE)) if (!['bohne', 'eieruhr', 'brett'].includes(id) && welt.vorrat[f.team][id] > 0) this.liste.push({ p, id }); }
    }
    laufe(n) { // Wo stünde ich nach n Schritten? null, wenn es unterwegs abwärts oder nicht weiter geht
      const g = { ...this.f, schritt: 0 }; for (let i = 0; i < Math.abs(n); i++) if (!this.w.gehe(g, Math.sign(n)) || g.luft) return null;
      if (this.w.kisten.some(k => Math.hypot(k.x - g.x, k.y - g.y) < FR + 13)) g.kiste = true;
      return { x: g.x, y: g.y, n, kiste: g.kiste };
    }
    abgrund(f, dir) { for (let d = 20; d < 190; d += 14) { let y = f.y - 30; const x = f.x + dir * d; while (y < this.w.suppe && !this.w.fest(x, y)) y += 5; if (y >= this.w.suppe) return true; } return false; }
    werte(x, y, R, D, p, kette) {
      let v = 0; for (const f of this.w.figs) {
        if (f.tot) continue; const ich = f === this.f, k = kraft(ich ? p : f, x, y, R); if (k <= 0) continue; const d = D * k, freund = f.team === this.f.team;
        let q = Math.min(d, f.hp) + (d >= f.hp ? 35 : 0); if (this.abgrund(ich ? p : f, Math.sign((ich ? p.x : f.x) - x) || 1)) q += 32 * k; v += freund ? -q * (ich ? 1.5 : 1.3) : q;
      }
      if (!kette) for (const q of this.w.glaeser) if (Math.hypot(q.x - x, q.y - y) < R + 12) v += this.werte(q.x, q.y, 58, 40, p, true) * 0.9;
      return v;
    }
    flug(s, p) { // Bahn bis zum Ende, Figur ich steht gedacht bei p
      for (let i = 0; i < 420; i++) { const e = this.w.fliege(s); if (e === 'erde' && s.id === 'moehre') { const l = Math.hypot(s.vx, s.vy) || 1; s.vx *= 270 / l; s.vy *= 270 / l; s.bohrt = DT; continue; } if (e) return e; } return 'suppe';
    }
    wurf(p, id, winkel, k) {
      const ich = this.f, x0 = ich.x, y0 = ich.y; ich.x = p.x; ich.y = p.y; const s = this.w.schuss(ich, id, winkel, k), e = this.flug(s, p); ich.x = x0; ich.y = y0;
      if (e === 'suppe') return -1; const w = WAFFE[id], [R, D] = { popcorn: [70, 40], chili: [58, 36], erbse: [18, 40] }[id] || [w.R, w.D]; let v = this.werte(s.x, s.y, R, D, p);
      if (v <= 0) { let d = 1e9; for (const f of this.w.figs) if (!f.tot && f.team !== ich.team) d = Math.min(d, Math.hypot(f.x - s.x, f.y - s.y)); v += Math.max(0, 1 - d / 900); } // knapp daneben ist besser als weit weg
      return v;
    }
    merke(wert, d) { if (wert > this.best.wert) this.best = { wert, ...d }; }
    /** Einen Happen rechnen. true, wenn der Plan fertig ist (dann steht er in this.best). */
    denke() {
      const a = this.liste.shift(); if (!a) return this.fertig(); const { p, id } = a, w = WAFFE[id], teuer = w.vorrat === Infinity ? (id === 'zwiebel' ? 9 : 0) : 7, extra = (p.kiste ? 18 : 0) - teuer - Math.abs(p.n) * 0.01;
      const feinde = this.w.figs.filter(f => !f.tot && f.team !== this.f.team);
      if (w.modus === 'nah') { for (const f of feinde) { const d = Math.hypot(f.x - p.x, f.y - p.y); if (d < w.R - 4) { const dir = Math.sign(f.x - p.x) || 1; this.merke(Math.min(25, f.hp) + (f.hp <= 25 ? 35 : 0) + (this.abgrund(f, dir) ? 60 : 0) + extra, { p, id, winkel: dir > 0 ? -0.45 : Math.PI + 0.45, kraft: 1 }); } } return false; }
      if (w.modus === 'tipp') { for (const f of feinde) { let v = 0; for (const s of this.w.regen(this.f, f.x)) if (this.flug(s, p) !== 'suppe') v += this.werte(s.x, s.y, w.R, w.D, p) * 0.6; this.merke(v + extra, { p, id, x: f.x }); } return false; }
      let top = { v: -Infinity }; for (let g = -200; g <= 20; g += 5) for (let k = 0.2; k <= 1.001; k += 0.08) { const v = this.wurf(p, id, g * Math.PI / 180, k); if (v > top.v) top = { v, w: g * Math.PI / 180, k }; }
      for (let i = 0, f = 1; i < 60; i++, f *= 0.97) { const q = top.w + (Math.random() - 0.5) * 0.09 * f, k = Math.min(1, Math.max(0.05, top.k + (Math.random() - 0.5) * 0.09 * f)), v = this.wurf(p, id, q, k); if (v > top.v) top = { v, w: q, k }; }
      this.merke(top.v + extra, { p, id, winkel: top.w, kraft: top.k }); return false;
    }
    fertig() {
      const b = this.best, z = () => (Math.random() + Math.random() + Math.random() - 1.5) / 0.75; if (b.fertig) return true; b.fertig = true;
      if (b.wert < 3 && this.w.vorrat[this.f.team].bohne > 0 && Math.random() < 0.5) { const f = this.w.figs.filter(g => !g.tot && g.team !== this.f.team)[0]; if (f) { b.id = 'bohne'; b.p = { n: 0 }; b.winkel = f.x > this.f.x ? -0.9 : Math.PI + 0.9; b.kraft = 0.55 + Math.random() * 0.4; } }
      if (b.x !== undefined) b.x += z() * this.s.w * 300; else if (WAFFE[b.id].modus === 'ziel') { b.winkel += z() * this.s.w; b.kraft = Math.min(1, b.kraft * (1 + z() * this.s.k)); }
      return true;
    }
  }
  if (typeof module !== 'undefined') module.exports = Bot; else root.Bot = Bot;
})(typeof window !== 'undefined' ? window : globalThis);
