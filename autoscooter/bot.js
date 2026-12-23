/* Der Bot drückt denselben einen Knopf wie ein Mensch. Stufe 0 bis 2: lieb, normal, fies. */
(function (root) {
  'use strict';
  const S = root.Scooter || require('./engine.js');
  const LEVEL = [
    { think: 0.20, tol: 0.42, far: 80, nerve: 0.45, slip: 0.22 },
    { think: 0.12, tol: 0.30, far: 110, nerve: 0.7, slip: 0.08 },
    { think: 0.06, tol: 0.22, far: 150, nerve: 0.9, slip: 0.01 },
  ];
  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

  function create(seat, level) {
    const L = LEVEL[level]; let next = 0, down = false, since = 0;
    /** Steht ein Auto an diesem Punkt gut? Prüft auch etwas Rand drum herum. */
    const safe = (w, x, y, m) => {
      for (let i = 0; i < 5; i++) {
        const s = S.segAt(w, x + (i === 1 ? m : i === 2 ? -m : 0), y + (i === 3 ? m : i === 4 ? -m : 0));
        if (!s || s.state === S.GONE || (s.state === S.WARN && s.t < 1)) return false;
      }
      return true;
    };
    /** Wo steht das Auto, wenn es noch t Sekunden Gas gibt und dann ausrollt? Der Weg dahin muss tragen. */
    const drive = (w, c, t) => {
      let { x, y, vx, vy } = c; const K = w.phys, dt = 0.05, ux = Math.cos(c.a), uy = Math.sin(c.a);
      for (let k = 0; k < t + 0.7; k += dt) {
        const on = k < t; if (on) { vx += ux * K.acc * dt; vy += uy * K.acc * dt; }
        const d = Math.exp(-(on ? K.drag : K.roll) * dt); vx *= d; vy *= d; x += vx * dt; y += vy * dt;
        if (!S.solid(w, x, y)) return null;
      }
      return { x, y };
    };
    /** Kommt gleich der Besenarm vorbei? */
    const swept = (w, c) => { if (!w.arm || Math.abs(w.arm.v) < 0.1) return false; const d = wrap(Math.atan2(c.y / w.ay, c.x / w.ax) - w.arm.a) * Math.sign(w.arm.v); return d > -0.1 && d < 0.55 + level * 0.15; };
    return function press(w) {
      if (w.t < next) return down;
      const c = w.cars.find((o) => o.seat === seat); next = w.t + L.think * (0.7 + w.rand() * 0.6);
      const set = (v) => { if (v !== down) { down = v; since = w.t; } return down; };
      if (c.fly) return set(false);
      if (!c.alive) {   // Reifen nur werfen, wenn ein Gegner auf der Linie zur Mitte steht
        if (down || w.mode !== 'oben') return set(false);
        if (c.reload > 0) return false;
        const a = Math.atan2(Math.sin(c.orbit) * w.ay, Math.cos(c.orbit) * w.ax);
        return set(w.cars.some((o) => o.alive && o.team !== c.team && Math.abs(wrap(Math.atan2(o.y, o.x) - a)) < 0.2) && w.rand() < 0.35);
      }
      if (c.stun || c.dead) return set(false);
      if (w.rand() < L.slip) return down;         // kurz nicht aufgepasst
      const bad = !safe(w, c.x, c.y, 13), king = w.crown && w.crown.by === seat;
      // Ziele in Fahrtrichtung, mit Vorhalt; lieber einen am Rand als einen in der Mitte
      let best = null, score = 0;
      const rivals = w.cars.filter((o) => o.alive && !o.fly && o.team !== c.team);
      const aims = rivals.concat(w.items, w.stars); if (w.crown && w.crown.by < 0) aims.push({ x: w.crown.x, y: w.crown.y, r: 6, prize: 1 });
      for (const o of aims) {
        const d0 = Math.hypot(o.x - c.x, o.y - c.y), lead = Math.min(0.6, d0 / 130) * 0.8;
        const dx = o.x + (o.vx || 0) * lead - c.x, dy = o.y + (o.vy || 0) * lead - c.y, d = Math.hypot(dx, dy), off = Math.abs(wrap(Math.atan2(dy, dx) - c.a));
        if (d > L.far || off > L.tol + (o.r + 4) / Math.max(d, 20) * 0.6) continue;
        const ux = dx / d, uy = dy / d, car = o.m != null;
        let v = 1.2 - d / 170 - off;
        if (car) { v += S.solid(w, o.x + ux * 45, o.y + uy * 45) ? 0 : 0.6; if (o.m > c.m * 1.8) v -= 0.6; if (w.crown && w.crown.by === o.seat) v += 0.9; if (king) v -= 0.7; if (w.mode === 'sterne') v += o.stars * 0.08 - 0.2; }
        else v += o.prize ? 0.9 : o.kind ? 0.3 : 0.6;
        if (v > score) { score = v; best = { d, car }; }
      }
      if (down) {
        const p = drive(w, c, 0.08);
        if (!p) return set(false);
        if (bad) return set(true);
        if (best && (best.d < 36 || safe(w, p.x, p.y, 6))) return set(true);
        return set(w.t - since < 0.18 && safe(w, p.x, p.y, 10));
      }
      if (bad) {        // weg vom Rand: Gas, sobald die Nase auf festen Boden zeigt
        const p = drive(w, c, 0.3), q = drive(w, c, 0.12);
        if ((p && safe(w, p.x, p.y, 11)) || (q && safe(w, q.x, q.y, 11))) return set(true);
        const m = Math.atan2(-c.y, -c.x); return set(w.arena !== 'loch' && Math.abs(wrap(m - c.a)) < 0.5);
      }
      if (best) { const p = drive(w, c, Math.min(0.5, best.d / 150)); if (p || (best.car && best.d < 45 && w.rand() < L.nerve * 0.6)) return set(w.rand() < L.nerve); }
      // Vor dem Besen und mit der Krone vor Verfolgern davonfahren
      const hunted = king && rivals.some((o) => Math.hypot(o.x - c.x, o.y - c.y) < 55);
      if ((swept(w, c) || hunted) && w.rand() < L.nerve) {
        const p = drive(w, c, 0.25), gap = (x, y) => Math.min(99, ...rivals.map((o) => Math.hypot(o.x - x, o.y - y)));
        const along = w.arm ? Math.cos(Math.atan2(c.y / w.ay, c.x / w.ax) + Math.sign(w.arm.v) * Math.PI / 2 - c.a) : 0;
        if (p && safe(w, p.x, p.y, 10) && (hunted ? gap(p.x, p.y) > gap(c.x, c.y) + 4 : along > 0.5)) return set(true);
      }
      return false;
    };
  }
  root.ScooterBot = { create };
  if (typeof module !== 'undefined') module.exports = root.ScooterBot;
})(typeof window !== 'undefined' ? window : globalThis);
