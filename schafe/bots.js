// Die Bot-Hunde: suchen sich ein Schaf, laufen außen herum und treiben es heim.
(function (root) {
  const { heim, abstand, klemme, pferch, stand, belle, eigen, naechstesHeim } = (typeof require === 'function' ? require('./herde.js') : root).Herde;
  // tempo: Anteil der vollen Geschwindigkeit; denk: Sekunden zwischen zwei Entscheidungen; klau: Lust auf fremde Pferche
  const STUFEN = {
    lahm: { tempo: .58, denk: .7, klau: 170, bell: .25, irrt: 90 },
    flink: { tempo: .8, denk: .35, klau: 90, bell: .6, irrt: 40 },
    gerissen: { tempo: 1, denk: .15, klau: 100, bell: .8, irrt: 0 },
  };

  function denke(w, i, bot, dt) {
    const h = w.hunde.find((q) => q.i === i); if (!h) return;
    const st = STUFEN[bot.stufe], z = w.zufall;
    bot.zeit = (bot.zeit || 0) - dt;
    if (bot.zeit <= 0) {
      bot.zeit = st.denk * (.7 + z() * .6);
      waehle(w, h, bot, st);
      if (h.bell <= 0 && z() < st.bell) bellen(w, h, bot);
    }
    const s = bot.schaf != null ? w.schafe[bot.schaf] : null, zuhause = s ? ziel(w, s, h) : heim(w, i);
    let zx = zuhause.x, zy = zuhause.y;
    if (bot.jagt) { zx = bot.jagt.x; zy = bot.jagt.y; }
    else if (h.futter > 0) { // Erst zu den Schafen, dann mit ihnen heim
      const mit = w.schafe.filter((q) => !q.schwarz && !eigen(w, q.in, h) && abstand(q, h) < 85).length, heimwaerts = mit > 1 || h.futter < 3.4;
      const q = heimwaerts || !s ? naechstesHeim(w, h, i) : s; zx = q.x; zy = q.y;
    } else if (w.sache && bot.holt) { zx = w.sache.x; zy = w.sache.y; }
    else if (s) {
      const ux = s.x - zuhause.x, uy = s.y - zuhause.y, un = Math.hypot(ux, uy) || 1, wx = ux / un, wy = uy / un;
      const dx = h.x - s.x, dy = h.y - s.y, d = Math.hypot(dx, dy) || 1, passt = (dx * wx + dy * wy) / d;
      if (passt > .72) { zx = s.x + wx * 14; zy = s.y + wy * 14; }
      else { // Außen herum, ohne das Schaf in die falsche Richtung zu scheuchen.
        const links = dx * wy - dy * wx > 0 ? 1 : -1, r = klemme(d, 44, 66), winkel = Math.atan2(dy, dx) + links * .8;
        zx = s.x + Math.cos(winkel) * r; zy = s.y + Math.sin(winkel) * r;
        // Am Zaun ist außen kein Platz: dann direkt an den Punkt hinter dem Schaf.
        if (zx < 8 || zx > w.W - 8 || zy < 8 || zy > w.H - 8) { zx = s.x + wx * 30; zy = s.y + wy * 30; }
      }
    }
    zx = klemme(zx, 10, w.W - 10); zy = klemme(zy, 10, w.H - 10);
    let rx = zx - h.x, ry = zy - h.y; const rn = Math.hypot(rx, ry);
    if (rn < 4) { h.sx = h.sy = 0; return; }
    rx /= rn; ry /= rn;
    for (const o of w.hindernisse) { // Hindernissen ausweichen
      const ox = o.x - h.x, oy = o.y - h.y, vor = ox * rx + oy * ry, quer = ox * ry - oy * rx;
      if (vor > 0 && vor < o.r + 40 && Math.abs(quer) < o.r + 14) { const k = quer > 0 ? 1 : -1, m = rx; rx += -ry * k; ry += m * k; const n = Math.hypot(rx, ry); rx /= n; ry /= n; }
    }
    h.sx = rx * st.tempo; h.sy = ry * st.tempo;
  }

  /** Wohin mit dem Schaf? Weiße und goldene heim, schwarze zum stärksten Gegner. */
  function ziel(w, s, h) {
    if (!s.schwarz) return naechstesHeim(w, s, h.i);
    const p = stand(w), andere = w.hunde.filter((q) => !eigen(w, q.i, h));
    return andere.length ? heim(w, andere.reduce((a, b) => (p[b.i] > p[a.i] ? b : a)).i) : { x: w.W / 2, y: w.H / 2 };
  }

  function waehle(w, h, bot, st) {
    const p = stand(w), fuehrt = Math.max(...p.map((v, k) => (k === h.i ? -1 : v)));
    bot.jagt = null; bot.holt = !!w.sache && abstand(h, w.sache) < 60 + 90 * st.bell;
    if (p[h.i] >= 3) { // Einbrecher im eigenen Pferch?
      const dieb = w.hunde.find((q) => !eigen(w, q.i, h) && pferch(w, q) === h.i && q.benommen <= 0) || (w.wolf && !w.wolf.flucht && pferch(w, w.wolf) === h.i ? w.wolf : null);
      if (dieb && h.bell < .5 && abstand(h, dieb) < 60 + 190 * st.bell) { bot.jagt = dieb; return; }
    }
    let best = null, bk = 1e9;
    for (const s of w.schafe) {
      const daheim = eigen(w, s.in, h);
      if (s.schwarz ? !daheim : daheim) continue; // Schwarze Schafe stören nur im eigenen Pferch.
      let k = abstand(h, s) + abstand(s, ziel(w, s, h)) * .9 + w.zufall() * st.irrt;
      if (s.schwarz) k -= 60; else if (s.in >= 0) k += st.klau + (p[s.in] === fuehrt ? -30 : 20);
      for (const q of w.hunde) if (q !== h && abstand(q, s) < 50) k += 45; // da treibt schon jemand
      if (s.id === bot.schaf) k -= 80;
      if (s.gold) k -= 140;
      if (k < bk) { bk = k; best = s.id; }
    }
    bot.schaf = best;
  }

  function bellen(w, h, bot) {
    const nah = (q, d) => q && q !== h && abstand(q, h) < d;
    if (w.wolf && !w.wolf.flucht && nah(w.wolf, 80)) return belle(w, h.i);
    const da = pferch(w, h);
    if (w.hunde.some((q) => nah(q, 52) && !eigen(w, q.i, h) && q.benommen <= 0) && (eigen(w, da, h) || w.zufall() < .35)) return belle(w, h.i);
    // Im fremden Pferch hinter den Schafen: alle auf einmal hinausbellen.
    const s = bot.schaf != null ? w.schafe[bot.schaf] : null;
    if (s && da >= 0 && !eigen(w, da, h) && s.in === da) {
      const z = ziel(w, s, h), a = (s.x - h.x) * (z.x - s.x) + (s.y - h.y) * (z.y - s.y);
      if (a > 0 && abstand(s, h) < 50) belle(w, h.i);
    }
  }

  root.Bots = { STUFEN, denke };
})(typeof module === 'object' ? module.exports : this);
