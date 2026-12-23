// Die Weide: Schafe, Hunde, Wolf und Regeln. Ohne Anzeige, läuft auch in Node.
// Maße in Weide-Einheiten: die Weide ist immer 360 breit, die Höhe hängt vom Handy ab.
(function (root) {
  const W = 360, PFERCH = 104, SCHAF = 9, HUND = 11;
  const ANGST = 60, TEMPO_HUND = 128, TEMPO_FLUCHT = 104, BELL_WEITE = 82, BELL_PAUSE = 2.4;
  // Sitzplatz i: Rot unten links, Blau oben rechts, Gelb unten rechts, Grün oben links.
  const ECKEN = [[0, 1], [1, 0], [1, 1], [0, 0]];
  const RUNDEN = [
    { id: 'wiese', name: 'Wiese', zeit: 75, schafe: 13, gold: 0 },
    { id: 'heide', name: 'Heide', zeit: 75, schafe: 12, gold: 1 },
    { id: 'nacht', name: 'Nacht', zeit: 80, schafe: 13, gold: 1, wolf: [22, 52] },
  ];
  const STECHEN = { id: 'heide', name: 'Stechen', zeit: 60, schafe: 0, gold: 1, stechen: true };

  const klemme = (x, a, b) => (x < a ? a : x > b ? b : x);
  const abstand = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const ecke = (w, i) => ({ x: ECKEN[i][0] * W, y: ECKEN[i][1] * w.H });
  /** Punkt tief im Pferch, auf den zugetrieben wird. */
  const heim = (w, i) => { const e = ecke(w, i); return { x: e.x + (e.x ? -40 : 40), y: e.y + (e.y ? -40 : 40) }; };
  /** In wessen Pferch liegt der Punkt? -1: freie Weide. */
  function pferch(w, p) {
    for (const h of w.hunde) if (abstand(p, ecke(w, h.i)) < PFERCH) return h.i;
    return -1;
  }

  function hindernisse(id, H) {
    const m = H / 2;
    if (id === 'heide') return [{ art: 'teich', x: 180, y: m, r: 40 }];
    if (id === 'nacht') return [{ art: 'heu', x: 128, y: m - 26, r: 19 }, { art: 'heu', x: 232, y: m + 26, r: 19 }];
    return [{ art: 'heu', x: 180, y: m, r: 19 }];
  }

  /** Neue Runde. plaetze: Liste der mitspielenden Sitzplätze. */
  function neueWeide(runde, H, plaetze, zufall) {
    const z = zufall || Math.random;
    const w = { W, H, runde, zufall: z, t: 0, rest: runde.zeit, aus: false, sieger: -1, wolf: null, ereignisse: [], naechsterAusreisser: 9,
      hindernisse: runde.stechen ? [] : hindernisse(runde.id, H), wolfZeiten: (runde.wolf || []).slice(), hunde: [], schafe: [] };
    w.hunde = plaetze.map((i) => ({ i, x: 0, y: 0, vx: 0, vy: 0, a: 0, sx: 0, sy: 0, bell: 0, benommen: 0, lauf: 0 }));
    for (const h of w.hunde) { const p = heim(w, h.i); h.x = p.x; h.y = p.y; h.a = Math.atan2(H / 2 - p.y, 180 - p.x); }
    const n = runde.schafe + runde.gold, goldY = runde.stechen ? 0 : z() < .5 ? 56 : -56; // oben oder unten, sonst wäre eine Seite im Vorteil
    for (let k = 0; k < n; k++) {
      // Punktsymmetrisch um die Mitte verteilt, damit keine Ecke bevorzugt ist.
      const gold = k >= runde.schafe, a = k * 2.4 + z() * .5, r = gold ? 0 : 52 + (k % 4) * 21;
      const x = klemme(180 + Math.cos(a) * r, 60, 300), y = H / 2 + Math.sin(a) * r * Math.min(1.25, H / 420);
      w.schafe.push({ id: k, gold, x, y: gold ? y + goldY : y, vx: 0, vy: 0, a: z() * 6.28, r: gold ? 10 : SCHAF, schreck: 0, treiber: -1, in: -1, inZeit: 0, lauf: 0, ziel: z() * 6.28, zielZeit: z() * 3, stur: 0 });
    }
    return w;
  }

  const wert = (s) => (s.gold ? 3 : 1);
  function stand(w) {
    const p = [0, 0, 0, 0];
    for (const s of w.schafe) if (s.in >= 0) p[s.in] += wert(s);
    return p;
  }

  function raus(o, h, r) {
    const dx = o.x - h.x, dy = o.y - h.y, d = Math.hypot(dx, dy) || .01, m = h.r + r;
    if (d < m) { o.x = h.x + dx / d * m; o.y = h.y + dy / d * m; }
  }

  function belle(w, i) {
    const h = w.hunde.find((q) => q.i === i);
    if (!h || h.bell > 0 || h.benommen > 0 || w.aus) return false;
    h.bell = BELL_PAUSE;
    w.ereignisse.push({ art: 'wuff', i, x: h.x, y: h.y });
    for (const s of w.schafe) if (s.in !== i && abstand(s, h) < BELL_WEITE) erschrecke(w, s, h, i, 1.7);
    for (const q of w.hunde) if (q !== h) {
      const d = abstand(q, h);
      if (d < 64) { q.benommen = .8; q.vx = (q.x - h.x) / (d || 1) * 230; q.vy = (q.y - h.y) / (d || 1) * 230; w.ereignisse.push({ art: 'umgehauen', i: q.i, x: q.x, y: q.y }); }
    }
    if (w.wolf && abstand(w.wolf, h) < BELL_WEITE + 14 && !w.wolf.flucht) { w.wolf.flucht = true; w.ereignisse.push({ art: 'wolfweg', i, x: w.wolf.x, y: w.wolf.y }); }
    return true;
  }

  /** Fluchtrichtung weg von q. Wer treibt, bekommt etwas Hilfe: Passt die Richtung grob, biegt das Schaf zum eigenen Pferch ab. */
  function weg(w, s, q, i) {
    let dx = s.x - q.x, dy = s.y - q.y; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
    if (i >= 0) {
      const z = heim(w, i), hx = z.x - s.x, hy = z.y - s.y, hd = Math.hypot(hx, hy) || 1;
      if ((dx * hx + dy * hy) / hd > .25) { dx += hx / hd * .75; dy += hy / hd * .75; const n = Math.hypot(dx, dy) || 1; dx /= n; dy /= n; }
    }
    return [dx, dy];
  }
  function erschrecke(w, s, q, i, kraft) {
    const [dx, dy] = weg(w, s, q, i);
    s.vx = dx * TEMPO_FLUCHT * kraft; s.vy = dy * TEMPO_FLUCHT * kraft; s.schreck = 1; s.stur = .45; if (i >= 0) s.treiber = i;
  }

  function schritt(w, dt) {
    if (w.aus) return;
    w.t += dt; w.rest -= dt;
    for (const h of w.hunde) hundSchritt(w, h, dt);
    for (let a = 0; a < w.hunde.length; a++) for (let b = a + 1; b < w.hunde.length; b++) {
      const p = w.hunde[a], q = w.hunde[b], d = abstand(p, q) || .01;
      if (d < HUND * 2) { const m = (HUND * 2 - d) / 2, x = (p.x - q.x) / d * m, y = (p.y - q.y) / d * m; p.x += x; p.y += y; q.x -= x; q.y -= y; }
    }
    wolfSchritt(w, dt);
    ausreisser(w);
    for (const s of w.schafe) schafSchritt(w, s, dt);
    for (const s of w.schafe) {
      s.x = klemme(s.x, SCHAF + 5, W - SCHAF - 5); s.y = klemme(s.y, SCHAF + 5, w.H - SCHAF - 5);
      const neu = pferch(w, s);
      if (neu !== s.in) {
        if (neu >= 0) w.ereignisse.push({ art: 'drin', i: neu, x: s.x, y: s.y, gold: s.gold, wert: wert(s) });
        else w.ereignisse.push({ art: 'raus', i: s.in, x: s.x, y: s.y });
        s.in = neu; s.inZeit = 0;
      } else s.inZeit += dt;
      if (w.runde.stechen && s.in >= 0 && s.inZeit > .6) { w.aus = true; w.sieger = s.in; }
    }
    if (w.rest <= 0) {
      if (w.runde.stechen) w.rest = 0; // Beim Stechen geht es weiter, bis das Schaf drin ist.
      else { w.rest = 0; w.aus = true; }
    }
    if (w.aus) w.ereignisse.push({ art: 'schluss' });
  }

  function hundSchritt(w, h, dt) {
    h.bell = Math.max(0, h.bell - dt);
    if (h.benommen > 0) { h.benommen -= dt; h.vx *= Math.exp(-4 * dt); h.vy *= Math.exp(-4 * dt); }
    else {
      const k = 1 - Math.exp(-11 * dt), n = Math.hypot(h.sx, h.sy), f = n > 1 ? 1 / n : 1;
      h.vx += (h.sx * f * TEMPO_HUND - h.vx) * k; h.vy += (h.sy * f * TEMPO_HUND - h.vy) * k;
    }
    h.x += h.vx * dt; h.y += h.vy * dt;
    const v = Math.hypot(h.vx, h.vy);
    if (v > 8 && h.benommen <= 0) { let d = Math.atan2(h.vy, h.vx) - h.a; d = Math.atan2(Math.sin(d), Math.cos(d)); h.a += d * (1 - Math.exp(-14 * dt)); }
    h.lauf += v * dt;
    for (const o of w.hindernisse) raus(h, o, HUND);
    h.x = klemme(h.x, 9, W - 9); h.y = klemme(h.y, 9, w.H - 9);
  }

  function schafSchritt(w, s, dt) {
    let ax = 0, ay = 0, angst = 0;
    const flieh = (q, i, weite) => {
      const d = abstand(s, q); if (d > weite) return;
      const f = 1 - d / weite, [dx, dy] = weg(w, s, q, i);
      ax += dx * f; ay += dy * f;
      if (f > angst) { angst = f; if (i >= 0) s.treiber = i; }
    };
    // Im eigenen Pferch haben Schafe keine Angst vor dem eigenen Hund.
    for (const h of w.hunde) if (s.in !== h.i && h.benommen <= 0) flieh(h, h.i, ANGST);
    if (w.wolf) flieh(w.wolf, -1, ANGST * 1.25);
    s.stur = Math.max(0, s.stur - dt);
    s.schreck = Math.max(angst, s.schreck - dt * 1.6);

    let zx, zy, zieht;
    if (angst > .02) {
      const n = Math.hypot(ax, ay) || 1, v = TEMPO_FLUCHT * Math.min(1, .35 + angst * 1.5);
      zx = ax / n * v; zy = ay / n * v; zieht = 9;
      // Herdentrieb: Wer flieht, richtet sich nach den Nachbarn.
      let mx = 0, my = 0, k = 0;
      for (const o of w.schafe) if (o !== s && o.schreck > .1 && o.in === s.in && abstand(o, s) < 46) { mx += o.x - s.x; my += o.y - s.y; k++; }
      if (k) { zx += mx / k * .9; zy += my / k * .9; }
    } else {
      zieht = 3.2; s.zielZeit -= dt;
      if (s.zielZeit < 0) { s.zielZeit = 1.2 + w.zufall() * 3.4; s.ziel = w.zufall() * 6.283; s.geht = w.zufall() < .5; }
      const v = s.geht ? 15 : 0;
      zx = Math.cos(s.ziel) * v; zy = Math.sin(s.ziel) * v;
      if (s.flieht > 0) { s.flieht -= dt; zx = (180 - s.x) * .35; zy = (w.H / 2 - s.y) * .35; }
      else if (s.in >= 0) { // Im Pferch: drinbleiben.
        const e = ecke(w, s.in);
        if (abstand(s, e) > PFERCH * .74) { const p = heim(w, s.in); zx = (p.x - s.x) * .7; zy = (p.y - s.y) * .7; }
      }
      const rand = 26;
      if (s.in < 0) { if (s.x < rand) zx = 16; if (s.x > W - rand) zx = -16; if (s.y < rand) zy = 16; if (s.y > w.H - rand) zy = -16; }
    }
    if (s.stur <= 0) { const k = 1 - Math.exp(-zieht * dt); s.vx += (zx - s.vx) * k; s.vy += (zy - s.vy) * k; }
    else { s.vx *= Math.exp(-1.2 * dt); s.vy *= Math.exp(-1.2 * dt); }
    s.x += s.vx * dt; s.y += s.vy * dt;

    for (const o of w.schafe) if (o.id > s.id) {
      const d = abstand(o, s) || .01, m = s.r + o.r;
      if (d < m) { const k = (m - d) * .3, x = (s.x - o.x) / d * k, y = (s.y - o.y) / d * k; s.x += x; s.y += y; o.x -= x; o.y -= y; }
    }
    for (const h of w.hunde) { const d = abstand(h, s) || .01, m = HUND + s.r; if (d < m) { s.x += (s.x - h.x) / d * (m - d); s.y += (s.y - h.y) / d * (m - d); } }
    for (const o of w.hindernisse) raus(s, o, s.r);
    const v = Math.hypot(s.vx, s.vy);
    if (v > 5) { let d = Math.atan2(s.vy, s.vx) - s.a; d = Math.atan2(Math.sin(d), Math.cos(d)); s.a += d * (1 - Math.exp(-9 * dt)); }
    s.lauf += v * dt;
  }

  /** Ab und zu büxt dem Führenden ein Schaf aus, damit niemand sich ausruhen kann. */
  function ausreisser(w) {
    if (w.runde.stechen || w.t < w.naechsterAusreisser) return;
    w.naechsterAusreisser = w.t + 7 + w.zufall() * 4;
    const p = stand(w), max = Math.max(...p); if (max < 4) return;
    const i = p.indexOf(max), da = w.schafe.filter((s) => s.in === i && !s.gold && s.schreck <= 0);
    if (!da.length) return;
    const s = da[Math.floor(w.zufall() * da.length)]; s.flieht = 3;
    w.ereignisse.push({ art: 'buexe', i, x: s.x, y: s.y, id: s.id });
  }

  function wolfSchritt(w, dt) {
    if (!w.wolf) {
      if (!w.wolfZeiten.length || w.t < w.wolfZeiten[0]) return;
      w.wolfZeiten.shift();
      const p = stand(w), i = p.indexOf(Math.max(...p)), links = w.hunde.some((h) => h.i === i) ? ECKEN[i][0] === 1 : true;
      // Er kommt von der Seite gegenüber und will zum vollsten Pferch.
      w.wolf = { x: links ? -20 : W + 20, y: w.H / 2, vx: 0, vy: 0, a: links ? 0 : Math.PI, zeit: 11, lauf: 0, ziel: i, flucht: false, seite: links ? -1 : 1 };
      w.ereignisse.push({ art: 'wolf', x: w.wolf.x, y: w.wolf.y });
      return;
    }
    const f = w.wolf; f.zeit -= dt; if (f.zeit < 0) f.flucht = true;
    let z, v = 92;
    if (f.flucht) { z = { x: f.x < 180 ? -40 : W + 40, y: f.y + (w.H / 2 - f.y) * .3 }; v = 170; }
    else {
      let best = null, bd = 1e9;
      for (const s of w.schafe) { const d = abstand(s, f) + (s.in === f.ziel ? 0 : 160); if (d < bd) { bd = d; best = s; } }
      z = best || { x: 180, y: w.H / 2 };
    }
    const dx = z.x - f.x, dy = z.y - f.y, d = Math.hypot(dx, dy) || 1, k = 1 - Math.exp(-4 * dt);
    f.vx += (dx / d * v - f.vx) * k; f.vy += (dy / d * v - f.vy) * k;
    f.x += f.vx * dt; f.y += f.vy * dt; f.lauf += Math.hypot(f.vx, f.vy) * dt;
    if (!f.flucht) for (const o of w.hindernisse) raus(f, o, 13);
    let da = Math.atan2(f.vy, f.vx) - f.a; f.a += Math.atan2(Math.sin(da), Math.cos(da)) * (1 - Math.exp(-9 * dt));
    if (f.flucht && (f.x < -30 || f.x > W + 30)) w.wolf = null;
  }

  root.Herde = { W, PFERCH, RUNDEN, STECHEN, BELL_PAUSE, ECKEN, neueWeide, schritt, belle, stand, wert, heim, ecke, pferch, abstand, klemme };
})(typeof module === 'object' ? module.exports : this);
