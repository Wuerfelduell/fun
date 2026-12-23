// Die Bot-Hunde: suchen sich ein Schaf, laufen außen herum und treiben es heim.
(function (root) {
  const { heim, abstand, klemme, pferch, stand, belle, wert, W } = (typeof require === 'function' ? require('./herde.js') : root).Herde;
  // tempo: Anteil der vollen Geschwindigkeit; denk: Sekunden zwischen zwei Entscheidungen; klau: Lust auf fremde Pferche
  const STUFEN = {
    lahm: { tempo: .58, denk: .7, klau: 170, bell: .25, irrt: 90 },
    flink: { tempo: .8, denk: .35, klau: 90, bell: .6, irrt: 40 },
    gerissen: { tempo: 1, denk: .15, klau: 100, bell: .8, irrt: 0 },
  };

  function denke(w, i, bot, dt) {
    const h = w.hunde.find((q) => q.i === i); if (!h) return;
    const st = STUFEN[bot.stufe], zuhause = heim(w, i), z = w.zufall;
    bot.zeit = (bot.zeit || 0) - dt;
    if (bot.zeit <= 0) {
      bot.zeit = st.denk * (.7 + z() * .6);
      waehle(w, h, bot, st, zuhause);
      if (h.bell <= 0 && z() < st.bell) bellen(w, h, bot);
    }
    let zx = zuhause.x, zy = zuhause.y;
    const s = bot.schaf != null ? w.schafe[bot.schaf] : null;
    if (bot.jagt) { zx = bot.jagt.x; zy = bot.jagt.y; }
    else if (s) {
      const ux = s.x - zuhause.x, uy = s.y - zuhause.y, un = Math.hypot(ux, uy) || 1, wx = ux / un, wy = uy / un;
      const dx = h.x - s.x, dy = h.y - s.y, d = Math.hypot(dx, dy) || 1, passt = (dx * wx + dy * wy) / d;
      if (passt > .72) { zx = s.x + wx * 14; zy = s.y + wy * 14; }
      else { // Außen herum, ohne das Schaf in die falsche Richtung zu scheuchen.
        const links = dx * wy - dy * wx > 0 ? 1 : -1, r = klemme(d, 44, 66), winkel = Math.atan2(dy, dx) + links * .8;
        zx = s.x + Math.cos(winkel) * r; zy = s.y + Math.sin(winkel) * r;
        // Am Zaun ist außen kein Platz: dann direkt an den Punkt hinter dem Schaf.
        if (zx < 8 || zx > W - 8 || zy < 8 || zy > w.H - 8) { zx = s.x + wx * 30; zy = s.y + wy * 30; }
      }
    }
    zx = klemme(zx, 10, W - 10); zy = klemme(zy, 10, w.H - 10);
    let rx = zx - h.x, ry = zy - h.y; const rn = Math.hypot(rx, ry);
    if (rn < 4) { h.sx = h.sy = 0; return; }
    rx /= rn; ry /= rn;
    for (const o of w.hindernisse) { // Hindernissen ausweichen
      const ox = o.x - h.x, oy = o.y - h.y, vor = ox * rx + oy * ry, quer = ox * ry - oy * rx;
      if (vor > 0 && vor < o.r + 40 && Math.abs(quer) < o.r + 14) { const k = quer > 0 ? 1 : -1, m = rx; rx += -ry * k; ry += m * k; const n = Math.hypot(rx, ry); rx /= n; ry /= n; }
    }
    h.sx = rx * st.tempo; h.sy = ry * st.tempo;
  }

  function waehle(w, h, bot, st, zuhause) {
    const p = stand(w), fuehrt = Math.max(...p.map((v, k) => (k === h.i ? -1 : v)));
    bot.jagt = null;
    if (p[h.i] >= 3) { // Einbrecher im eigenen Pferch?
      const dieb = w.hunde.find((q) => q !== h && pferch(w, q) === h.i && q.benommen <= 0) || (w.wolf && !w.wolf.flucht && pferch(w, w.wolf) === h.i ? w.wolf : null);
      if (dieb && h.bell < .5 && abstand(h, dieb) < 60 + 190 * st.bell) { bot.jagt = dieb; return; }
    }
    let best = null, bk = 1e9;
    for (const s of w.schafe) {
      if (s.in === h.i) continue;
      let k = abstand(h, s) + abstand(s, zuhause) * .9 + w.zufall() * st.irrt;
      if (s.in >= 0) k += st.klau + (p[s.in] === fuehrt ? -30 : 20);
      for (const q of w.hunde) if (q !== h && abstand(q, s) < 50) k += 45; // da treibt schon jemand
      if (s.id === bot.schaf) k -= 80;
      k -= (wert(s) - 1) * 70;
      if (k < bk) { bk = k; best = s.id; }
    }
    bot.schaf = best;
  }

  function bellen(w, h, bot) {
    const nah = (q, d) => q && q !== h && abstand(q, h) < d;
    if (w.wolf && !w.wolf.flucht && nah(w.wolf, 80)) return belle(w, h.i);
    const da = pferch(w, h);
    if (w.hunde.some((q) => nah(q, 52) && q.benommen <= 0) && (da === h.i || w.zufall() < .35)) return belle(w, h.i);
    // Im fremden Pferch hinter den Schafen: alle auf einmal hinausbellen.
    const s = bot.schaf != null ? w.schafe[bot.schaf] : null;
    if (s && da >= 0 && da !== h.i && s.in === da) {
      const z = heim(w, h.i), a = (s.x - h.x) * (z.x - s.x) + (s.y - h.y) * (z.y - s.y);
      if (a > 0 && abstand(s, h) < 50) belle(w, h.i);
    }
  }

  root.Bots = { STUFEN, denke };
})(typeof module === 'object' ? module.exports : this);
