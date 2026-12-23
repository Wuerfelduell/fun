// Die Weide: Schafe, Hunde, Wolf und Regeln. Ohne Anzeige, läuft auch in Node.
// Maße in Weide-Einheiten: Bis zu viert ist die Weide 360 breit und die Höhe hängt vom Handy ab.
// Zu fünft und zu sechst liegt sie quer: 250 hoch, die Breite hängt vom Handy ab.
(function (root) {
  const BREITE = 360, QUER_HOCH = 250, SCHAF = 9, HUND = 11;
  const ANGST = 60, TEMPO_HUND = 128, TEMPO_FLUCHT = 104, BELL_WEITE = 82, BELL_PAUSE = 2.4;
  // Sitzplatz i: Rot unten links, Blau oben rechts, Gelb unten rechts, Grün oben links.
  const ECKEN = [[0, 1], [1, 0], [1, 1], [0, 0]];
  // id ist zugleich die Landschaft. schwarz: Zahl der schwarzen Schafe, sachen: Knochen und Futtereimer tauchen auf.
  const RUNDEN = [
    { id: 'wiese', name: 'Wiese', zeit: 75, schafe: 13, gold: 0 },
    { id: 'heide', name: 'Heide', zeit: 75, schafe: 12, gold: 1, sachen: true },
    { id: 'winter', name: 'Winter', zeit: 75, schafe: 13, gold: 0, sachen: true },
    { id: 'herbst', name: 'Schwarze Schafe', zeit: 75, schafe: 11, gold: 0, schwarz: 3, sachen: true },
    { id: 'alm', name: 'Alm', zeit: 75, schafe: 12, gold: 1, bock: true, sachen: true },
    { id: 'nacht', name: 'Nacht', zeit: 80, schafe: 13, gold: 1, wolf: [22, 52], sachen: true },
  ];
  /** Eine Partie beginnt auf der Wiese, dann kommen andere Weiden in zufälliger Reihenfolge. */
  function partie(n, zufall) {
    const z = zufall || Math.random, rest = RUNDEN.slice(1);
    for (let i = rest.length - 1; i > 0; i--) { const k = Math.floor(z() * (i + 1)); [rest[i], rest[k]] = [rest[k], rest[i]]; }
    return [RUNDEN[0], ...rest.slice(0, n - 1)];
  }
  const STECHEN = { id: 'heide', name: 'Stechen', zeit: 60, schafe: 0, gold: 1, stechen: true };

  const klemme = (x, a, b) => (x < a ? a : x > b ? b : x);
  const abstand = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  /** Mitte des Pferchs von Platz i. Quer sitzen 0, 1, 2 unten von links nach rechts, die übrigen oben von rechts nach links. */
  function ecke(w, i) {
    if (!w.quer) return { x: ECKEN[i][0] * w.W, y: ECKEN[i][1] * w.H };
    if (i < 3) return { x: w.W * (2 * i + 1) / 6, y: w.H };
    const n = w.quer - 3; return { x: w.W * (1 - (2 * (i - 3) + 1) / (2 * n)), y: 0 };
  }
  /** Radius des Pferchs. Quer haben die mittleren Plätze zwei Nachbarn und dafür etwas mehr Platz. */
  const radius = (w, i) => (!w.quer ? 104 : i === 1 || (w.quer === 6 && i === 4) ? 84 : 78);
  const oben = (w, i) => (w.quer ? i > 2 : ECKEN[i][1] === 0);
  /** Punkt tief im Pferch, auf den zugetrieben wird. */
  const heim = (w, i) => { const e = ecke(w, i); if (w.quer) return { x: e.x, y: e.y + (e.y ? -34 : 34) }; return { x: e.x + (e.x ? -40 : 40), y: e.y + (e.y ? -40 : 40) }; };
  /** In wessen Pferch liegt der Punkt? -1: freie Weide. */
  function pferch(w, p) {
    // Wer drin ist, zählt erst ein Stück hinter der Grenze als draußen. Sonst flackert der Stand.
    for (const h of w.hunde) if (abstand(p, ecke(w, h.i)) < radius(w, h.i) + (p.in === h.i ? 9 : 0)) return h.i;
    return -1;
  }
  /** Gehört Pferch p dem Hund h oder seinem Partner? */
  const eigen = (w, p, h) => p >= 0 && (p === h.i || (w.teams && team(p, w.quer) === team(h.i, w.quer)));
  /** Im Teamspiel gehören die Ecken gegenüber zusammen: Rot mit Blau, Gelb mit Grün. Quer spielt Kante gegen Kante. */
  const team = (i, quer) => (i < (quer ? 3 : 2) ? 0 : 1);
  /** Eigener Pferch oder der des Partners, je nachdem, welcher näher liegt. */
  function naechstesHeim(w, p, i) {
    let best = heim(w, i); if (!w.teams) return best;
    for (const h of w.hunde) if (team(h.i, w.quer) === team(i, w.quer)) { const z = heim(w, h.i); if (abstand(p, z) < abstand(p, best)) best = z; }
    return best;
  }

  function hindernisse(id, H, quer) {
    const m = H / 2;
    if (quer) { // Auf den Dritteln, also gleich weit weg von den Pferchen links und rechts davon
      const art = { heide: 'teich', herbst: 'busch', alm: 'fels', nacht: 'heu', wiese: 'heu' }[id];
      return art ? [1, 2].map((k) => ({ art, x: quer.W * k / 3, y: m, r: art === 'teich' ? 27 : 18 })) : [];
    }
    if (id === 'winter') return [];
    if (id === 'herbst') return [{ art: 'busch', x: 180, y: m - 50, r: 17 }, { art: 'busch', x: 180, y: m + 50, r: 17 }];
    if (id === 'alm') return [{ art: 'fels', x: 120, y: m + 34, r: 20 }, { art: 'fels', x: 240, y: m - 34, r: 20 }];
    if (id === 'heide') return [{ art: 'teich', x: 180, y: m, r: 40 }];
    if (id === 'nacht') return [{ art: 'heu', x: 128, y: m - 26, r: 19 }, { art: 'heu', x: 232, y: m + 26, r: 19 }];
    return [{ art: 'heu', x: 180, y: m, r: 19 }];
  }

  /** Neue Runde. plaetze: Liste der mitspielenden Sitzplätze. quer: { W, n } bei fünf und sechs Plätzen, sonst weglassen. */
  function neueWeide(runde, H, plaetze, zufall, teams, quer) {
    const z = zufall || Math.random;
    const w = { W: quer ? quer.W : BREITE, quer: quer ? quer.n : 0, H, runde, zufall: z, t: 0, rest: runde.zeit, aus: false, sieger: -1, wolf: null, ereignisse: [], naechsterAusreisser: 9, teams: !!teams,
      geklaut: [0, 0, 0, 0, 0, 0], gebellt: [0, 0, 0, 0, 0, 0], bock: null, sache: null, naechsteSache: 13, geschafft: false,
      eis: runde.id !== 'winter' ? [] : quer ? [1, 2].map((k) => ({ x: quer.W * k / 3, y: H / 2, r: 62 })) : [{ x: 180, y: H / 2, r: 96 }],
      hindernisse: runde.stechen ? [] : runde.stellen ? runde.stellen.map(([art, x, y, r]) => ({ art, x, y: y * H, r })) : hindernisse(runde.id, H, quer), wolfZeiten: (runde.wolf || []).slice(), hunde: [], schafe: [] };
    w.hunde = plaetze.map((i) => ({ i, x: 0, y: 0, vx: 0, vy: 0, a: 0, sx: 0, sy: 0, bell: 0, benommen: 0, lauf: 0, turbo: 0, futter: 0 }));
    for (const h of w.hunde) { const p = heim(w, h.i); h.x = p.x; h.y = p.y; h.a = Math.atan2(H / 2 - p.y, quer ? 0 : 180 - p.x); }
    const mehr = quer && !runde.stechen ? 6 : 0, weisse = runde.schafe + mehr, schwarz = (runde.schwarz || 0) + (runde.schwarz && quer ? 1 : 0), n = weisse + runde.gold + schwarz, versatz = z(), goldY = runde.stechen ? 0 : z() < .5 ? 56 : -56; // oben oder unten, sonst wäre eine Seite im Vorteil
    for (let k = 0; k < n; k++) {
      // Punktsymmetrisch um die Mitte verteilt, damit keine Ecke bevorzugt ist.
      const gold = k >= weisse && k < weisse + runde.gold, istSchwarz = k >= weisse + runde.gold, a = k * 2.4 + z() * .5, r = gold ? 0 : 52 + (k % 4) * 21;
      let x = klemme(180 + Math.cos(a) * r, 60, 300), y = H / 2 + Math.sin(a) * r * Math.min(1.25, H / 420);
      if (quer) { // In der Gasse zwischen den Pferchen aufgereiht, die besonderen Schafe irgendwo dazwischen
        const u = gold || istSchwarz ? z() : (k + versatz) / weisse;
        x = w.W * (.08 + .84 * u); y = H / 2 + (gold ? 0 : (k % 2 ? 1 : -1) * (6 + z() * 18));
        if (runde.stechen) { const xs = plaetze.map((i) => ecke(w, i).x); x = (Math.min(...xs) + Math.max(...xs)) / 2 + (z() - .5) * 90; y += (z() - .5) * 40; } // Stechen: ungefähr gleich weit für alle
      }
      w.schafe.push({ id: k, gold, schwarz: istSchwarz, letzter: -1, x, y: gold && !quer ? y + goldY : y, vx: 0, vy: 0, a: z() * 6.28, r: gold ? 10 : SCHAF, schreck: 0, treiber: -1, in: -1, inZeit: 0, lauf: 0, ziel: z() * 6.28, zielZeit: z() * 3, stur: 0 });
    }
    if (runde.orte) runde.orte.forEach(([x, y], k) => { w.schafe[k].x = x; w.schafe[k].y = y * H; });
    if (runde.bock) w.bock = { x: w.W / 2, y: H / 2, vx: 0, vy: 0, a: z() * 6.28, lauf: 0, warte: 5, zielt: 0, rennt: 0, ziel: -1, rx: 0, ry: 0, wohin: 0 };
    return w;
  }

  const wert = (s) => (s.gold ? 3 : s.schwarz ? -2 : 1);
  function stand(w) {
    const p = [0, 0, 0, 0, 0, 0];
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
    h.bell = BELL_PAUSE; w.gebellt[i]++;
    w.ereignisse.push({ art: 'wuff', i, x: h.x, y: h.y });
    for (const s of w.schafe) if ((s.schwarz || !eigen(w, s.in, h)) && abstand(s, h) < (s.in >= 0 && !s.schwarz ? 60 : BELL_WEITE)) erschrecke(w, s, h, i, s.in >= 0 && !s.schwarz ? 1.25 : 1.7); // ein voller Pferch soll nicht mit einem Wuff leer sein
    for (const q of w.hunde) if (q !== h && !(w.teams && team(q.i, w.quer) === team(i, w.quer))) {
      const d = abstand(q, h);
      if (d < 64) { q.benommen = .8; q.vx = (q.x - h.x) / (d || 1) * 230; q.vy = (q.y - h.y) / (d || 1) * 230; w.ereignisse.push({ art: 'umgehauen', i: q.i, x: q.x, y: q.y }); }
    }
    // Der Bock lässt sich auf andere hetzen.
    if (w.bock && abstand(w.bock, h) < BELL_WEITE && w.bock.rennt <= 0) {
      let best = null; for (const q of w.hunde) if (!eigen(w, q.i, h) && (!best || abstand(q, w.bock) < abstand(best, w.bock))) best = q;
      w.bock.zielt = best ? .4 : 0; w.bock.ziel = best ? best.i : -1; if (!best) w.bock.warte = 4;
    }
    if (w.wolf && abstand(w.wolf, h) < BELL_WEITE + 14 && !w.wolf.flucht) { w.wolf.flucht = true; w.ereignisse.push({ art: 'wolfweg', i, x: w.wolf.x, y: w.wolf.y }); }
    return true;
  }

  /** Fluchtrichtung weg von q. Wer treibt, bekommt etwas Hilfe: Passt die Richtung grob, biegt das Schaf zum eigenen Pferch ab. */
  function weg(w, s, q, i) {
    let dx = s.x - q.x, dy = s.y - q.y; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
    if (i >= 0 && !s.schwarz) {
      const z = naechstesHeim(w, s, i), hx = z.x - s.x, hy = z.y - s.y, hd = Math.hypot(hx, hy) || 1;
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
    ausreisser(w); bockSchritt(w, dt); sachen(w);
    for (const s of w.schafe) schafSchritt(w, s, dt);
    for (const s of w.schafe) {
      s.x = klemme(s.x, SCHAF + 5, w.W - SCHAF - 5); s.y = klemme(s.y, SCHAF + 5, w.H - SCHAF - 5);
      const neu = pferch(w, s);
      if (neu !== s.in) {
        if (neu >= 0) {
          const beute = s.letzter >= 0 && !s.schwarz && s.letzter !== neu && !(w.teams && team(s.letzter, w.quer) === team(neu, w.quer));
          if (beute) w.geklaut[neu]++;
          w.ereignisse.push({ art: 'drin', i: neu, x: s.x, y: s.y, gold: s.gold, schwarz: s.schwarz, wert: wert(s), geklaut: beute }); s.letzter = neu;
        } else w.ereignisse.push({ art: 'raus', i: s.in, x: s.x, y: s.y });
        s.in = neu; s.inZeit = 0;
      } else s.inZeit += dt;
      if (w.runde.stechen && s.in >= 0 && s.inZeit > .6) { w.aus = true; w.sieger = s.in; }
    }
    if (w.runde.pruefung) {
      const da = w.schafe.filter((s) => s.in === 0 && s.inZeit > .4);
      if (!da.some((s) => s.schwarz) && da.length >= (w.runde.ziel || w.schafe.filter((s) => !s.schwarz).length)) { w.aus = true; w.geschafft = true; }
    }
    if (w.rest <= 0 && !w.aus) {
      if (w.runde.stechen) w.rest = 0; // Beim Stechen geht es weiter, bis das Schaf drin ist.
      else { w.rest = 0; w.aus = true; }
    }
    if (w.aus) w.ereignisse.push({ art: 'schluss' });
  }

  const aufEis = (w, p) => w.eis.some((e) => abstand(p, e) < e.r);

  function hundSchritt(w, h, dt) {
    h.bell = Math.max(0, h.bell - dt); h.turbo = Math.max(0, h.turbo - dt); h.futter = Math.max(0, h.futter - dt);
    if (h.benommen > 0) { h.benommen -= dt; h.vx *= Math.exp(-4 * dt); h.vy *= Math.exp(-4 * dt); }
    else {
      const glatt = aufEis(w, h), k = 1 - Math.exp((glatt ? -1.9 : -11) * dt), n = Math.hypot(h.sx, h.sy), f = (n > 1 ? 1 / n : 1) * (h.turbo > 0 ? 1.4 : 1);
      h.vx += (h.sx * f * TEMPO_HUND - h.vx) * k; h.vy += (h.sy * f * TEMPO_HUND - h.vy) * k;
    }
    h.x += h.vx * dt; h.y += h.vy * dt;
    const v = Math.hypot(h.vx, h.vy);
    if (v > 8 && h.benommen <= 0) { let d = Math.atan2(h.vy, h.vx) - h.a; d = Math.atan2(Math.sin(d), Math.cos(d)); h.a += d * (1 - Math.exp(-14 * dt)); }
    h.lauf += v * dt;
    for (const o of w.hindernisse) raus(h, o, HUND);
    h.x = klemme(h.x, 9, w.W - 9); h.y = klemme(h.y, 9, w.H - 9);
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
    // In einem fremden Pferch fühlen sie sich sicherer als draußen: Wer klauen will, muss näher heran oder bellen.
    let lockt = null;
    for (const h of w.hunde) {
      if ((!s.schwarz && eigen(w, s.in, h)) || h.benommen > 0) continue;
      if (h.futter > 0 && !s.schwarz) { if (abstand(s, h) < 105 && (!lockt || abstand(s, h) < abstand(s, lockt))) lockt = h; continue; }
      flieh(h, h.i, s.in >= 0 && !s.schwarz ? ANGST * .6 : ANGST);
    }
    if (w.wolf) flieh(w.wolf, -1, ANGST * 1.25);
    s.stur = Math.max(0, s.stur - dt);
    s.schreck = Math.max(angst, s.schreck - dt * 1.6);

    let zx, zy, zieht;
    if (angst > .02) {
      const n = Math.hypot(ax, ay) || 1, v = TEMPO_FLUCHT * (s.gold ? w.runde.goldTempo || 1 : 1) * Math.min(1, .35 + angst * 1.5);
      zx = ax / n * v; zy = ay / n * v; zieht = 9;
      // Herdentrieb: Wer flieht, richtet sich nach den Nachbarn.
      let mx = 0, my = 0, k = 0;
      for (const o of w.schafe) if (o !== s && o.schreck > .1 && o.in === s.in && abstand(o, s) < 46) { mx += o.x - s.x; my += o.y - s.y; k++; }
      if (k) { zx += mx / k * .9; zy += my / k * .9; }
    } else if (lockt) { // dem Futtereimer nach
      const d = abstand(s, lockt) || 1, v = d > 26 ? 100 : 0; zx = (lockt.x - s.x) / d * v; zy = (lockt.y - s.y) / d * v; zieht = 6; s.treiber = lockt.i;
    } else {
      zieht = 3.2; s.zielZeit -= dt;
      if (s.zielZeit < 0) { s.zielZeit = 1.2 + w.zufall() * 3.4; s.ziel = w.zufall() * 6.283; s.geht = w.zufall() < .5; }
      const v = s.geht ? 15 : 0;
      zx = Math.cos(s.ziel) * v; zy = Math.sin(s.ziel) * v;
      if (s.flieht > 0) { s.flieht -= dt; zx = w.quer ? 0 : (180 - s.x) * .35; zy = (w.H / 2 - s.y) * (w.quer ? .6 : .35); }
      else if (s.in >= 0) { // Im Pferch: drinbleiben.
        const e = ecke(w, s.in);
        if (abstand(s, e) > radius(w, s.in) * .74) { const p = heim(w, s.in); zx = (p.x - s.x) * .7; zy = (p.y - s.y) * .7; }
      }
      const rand = 26;
      if (s.in < 0) { if (s.x < rand) zx = 16; if (s.x > w.W - rand) zx = -16; if (s.y < rand) zy = 16; if (s.y > w.H - rand) zy = -16; }
    }
    if (aufEis(w, s)) zieht *= .28;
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
    if (w.runde.stechen || (w.runde.pruefung && !w.runde.buexen) || w.t < w.naechsterAusreisser) return;
    w.naechsterAusreisser = w.t + (w.runde.buexen || 7) + w.zufall() * 4;
    const p = stand(w), max = Math.max(...p); if (max < (w.runde.pruefung ? 2 : 4)) return;
    const i = p.indexOf(max), da = w.schafe.filter((s) => s.in === i && !s.gold && !s.schwarz && s.schreck <= 0);
    if (!da.length) return;
    const s = da[Math.floor(w.zufall() * da.length)]; s.flieht = 3;
    w.ereignisse.push({ art: 'buexe', i, x: s.x, y: s.y, id: s.id });
  }

  /** Der Ziegenbock scharrt, dann rennt er geradeaus und wirft um, wer im Weg steht. */
  function bockSchritt(w, dt) {
    const b = w.bock; if (!b) return;
    const dreh = (z, k) => { b.a += Math.atan2(Math.sin(z - b.a), Math.cos(z - b.a)) * (1 - Math.exp(-k * dt)); };
    if (b.rennt > 0) {
      b.rennt -= dt; b.vx = b.rx * 235; b.vy = b.ry * 235;
      for (const h of w.hunde) if (h.benommen <= 0 && abstand(h, b) < 27) {
        h.benommen = 1.3; h.vx = b.rx * 300; h.vy = b.ry * 300; h.futter = 0; w.ereignisse.push({ art: 'bums', i: h.i, x: h.x, y: h.y }); b.rennt = Math.min(b.rennt, .12);
      }
      if (b.rennt <= 0) { b.warte = 3 + w.zufall() * 2.5; b.ziel = -1; }
    } else if (b.zielt > 0) {
      b.zielt -= dt; b.vx = b.vy = 0;
      const h = w.hunde.find((q) => q.i === b.ziel);
      if (h && b.zielt > .15) { const d = abstand(h, b) || 1; b.rx = (h.x - b.x) / d; b.ry = (h.y - b.y) / d; }
      dreh(Math.atan2(b.ry, b.rx), 14);
      if (b.zielt <= 0) { b.rennt = .95; w.ereignisse.push({ art: 'bock', x: b.x, y: b.y }); }
    } else {
      b.warte -= dt;
      if ((b.wohin -= dt) < 0) { b.wohin = 1.5 + w.zufall() * 2; b.dx = (w.W / 2 + (w.zufall() - .5) * (w.W - 210) - b.x); b.dy = (w.H / 2 + (w.zufall() - .5) * (w.quer ? 60 : 150) - b.y); }
      const d = Math.hypot(b.dx, b.dy) || 1; b.vx = b.dx / d * 24; b.vy = b.dy / d * 24; dreh(Math.atan2(b.vy, b.vx), 5);
      if (b.warte <= 0) {
        let best = null; for (const h of w.hunde) if (h.benommen <= 0 && (!best || abstand(h, b) < abstand(best, b))) best = h;
        if (best) { b.ziel = best.i; b.zielt = .95; b.rx = Math.cos(b.a); b.ry = Math.sin(b.a); w.ereignisse.push({ art: 'scharrt', x: b.x, y: b.y }); }
      }
    }
    b.x = klemme(b.x + b.vx * dt, 16, w.W - 16); b.y = klemme(b.y + b.vy * dt, 16, w.H - 16); b.lauf += Math.hypot(b.vx, b.vy) * dt;
    for (const o of w.hindernisse) raus(b, o, 14);
    for (const s of w.schafe) raus(s, { x: b.x, y: b.y, r: 14 }, s.r);
  }

  /** Knochen (schnell laufen) und Futtereimer (Schafe laufen hinterher), abwechselnd in der Mitte. */
  function sachen(w) {
    if (!w.runde.sachen) return;
    if (!w.sache) {
      if (w.t < w.naechsteSache) return;
      const a = w.zufall() * 6.283, r = 30 + w.zufall() * 60;
      w.sache = { art: w.zufall() < .5 ? 'knochen' : 'eimer', x: 180 + Math.cos(a) * r, y: w.H / 2 + Math.sin(a) * r, r: 12, bis: w.t + 11, seit: w.t };
      if (w.quer) { w.sache.x = w.W * (.1 + .8 * w.zufall()); w.sache.y = w.H / 2; }
      for (const o of w.hindernisse) raus(w.sache, o, 16);
      w.ereignisse.push({ art: 'sache', x: w.sache.x, y: w.sache.y });
      return;
    }
    const h = w.hunde.find((q) => q.benommen <= 0 && abstand(q, w.sache) < 25);
    if (h) { h[w.sache.art === 'knochen' ? 'turbo' : 'futter'] = w.sache.art === 'knochen' ? 6 : 5.5; w.ereignisse.push({ art: 'genommen', was: w.sache.art, i: h.i, x: h.x, y: h.y }); }
    if (h || w.t > w.sache.bis) { w.sache = null; w.naechsteSache = w.t + 9 + w.zufall() * 5; }
  }

  function wolfSchritt(w, dt) {
    if (!w.wolf) {
      if (!w.wolfZeiten.length || w.t < w.wolfZeiten[0]) return;
      w.wolfZeiten.shift();
      const p = stand(w), i = p.indexOf(Math.max(...p)), links = w.hunde.some((h) => h.i === i) ? ecke(w, i).x > w.W / 2 || (w.quer && i === 1 && w.zufall() < .5) : true;
      // Er kommt von der Seite gegenüber und will zum vollsten Pferch.
      w.wolf = { x: links ? -20 : w.W + 20, y: w.H / 2, vx: 0, vy: 0, a: links ? 0 : Math.PI, zeit: 11, lauf: 0, ziel: i, flucht: false, seite: links ? -1 : 1 };
      w.ereignisse.push({ art: 'wolf', x: w.wolf.x, y: w.wolf.y });
      return;
    }
    const f = w.wolf; f.zeit -= dt; if (f.zeit < 0) f.flucht = true;
    let z, v = 92;
    if (f.flucht) { z = { x: f.x < w.W / 2 ? -40 : w.W + 40, y: f.y + (w.H / 2 - f.y) * .3 }; v = 170; }
    else {
      let best = null, bd = 1e9;
      for (const s of w.schafe) { if (s.schwarz) continue; const d = abstand(s, f) + (s.in === f.ziel ? 0 : 160); if (d < bd) { bd = d; best = s; } }
      z = best || { x: w.W / 2, y: w.H / 2 };
    }
    const dx = z.x - f.x, dy = z.y - f.y, d = Math.hypot(dx, dy) || 1, k = 1 - Math.exp(-4 * dt);
    f.vx += (dx / d * v - f.vx) * k; f.vy += (dy / d * v - f.vy) * k;
    f.x += f.vx * dt; f.y += f.vy * dt; f.lauf += Math.hypot(f.vx, f.vy) * dt;
    if (!f.flucht) for (const o of w.hindernisse) raus(f, o, 13);
    let da = Math.atan2(f.vy, f.vx) - f.a; f.a += Math.atan2(Math.sin(da), Math.cos(da)) * (1 - Math.exp(-9 * dt));
    if (f.flucht && (f.x < -30 || f.x > w.W + 30)) w.wolf = null;
  }

  root.Herde = { BREITE, QUER_HOCH, RUNDEN, partie, eigen, team, naechstesHeim, STECHEN, BELL_PAUSE, oben, radius, neueWeide, schritt, belle, stand, wert, heim, ecke, pferch, abstand, klemme };
})(typeof module === 'object' ? module.exports : this);
