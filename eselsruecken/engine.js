/* Eselsrücken, die Regeln: Gleisplan, Ablauf der Wagen, Berglok, Zugbildung. Ohne Bildschirm lauffähig (Node). */
(() => {
  'use strict';
  const C = {
    L: 29, P: 32,            // Wagenlänge und Abstand von Wagen zu Wagen
    RAMPE: 76, ENDE: 548,    // Weg vom Gipfel zur ersten Weiche, y des Gleisendes
    SCHUB: 17,               // Tempo beim Abdrücken
    KMH: 11.2,               // Bildpunkte je Sekunde für 1 km/h
    STUFEN: [5, 8, 10, 13],  // Auslauf aus der Gleisbremse in km/h
    ROLL: { voll: 0.14, leer: 0.28 }, REIB: 3,
    STOSS: 5, SACHT: 2.5,    // erlaubter Aufstoß in km/h
    MINUTE: 5,               // eine Fahrplanminute dauert so viele Sekunden
    RAKE: 16, PLATZ: 8,
    SPERRE: 218,             // so weit vor dem Gleisende steht die Absperrung einer Baustelle
    EIS: 4,                  // so oft muss man eine vereiste Weiche antippen
    WIND: { voll: 1.1, leer: 1.25 },
  };
  const Y = [150, 204, 250], BLATT = 292, FERN = -640, BEREIT = -6;

  /* ---------- Gleisplan ---------- */
  const mitLaenge = (e) => { let l = 0; e.cum = [0]; for (let i = 1; i < e.pts.length; i++) { l += Math.hypot(e.pts[i][0] - e.pts[i - 1][0], e.pts[i][1] - e.pts[i - 1][1]); e.cum.push(l); } e.len = l; return e; };
  function kurve(x0, y0, x1, y1, bis) {
    const pts = [], m = (y0 + y1) / 2;
    for (let i = 0; i <= 16; i++) { const t = i / 16, u = 1 - t, a = u * u * (1 + 2 * t), b = t * t * (3 - 2 * t); pts.push([a * x0 + b * x1, u * u * u * y0 + 3 * u * t * m + t * t * t * y1]); }
    if (bis) pts.push([x1, bis]); return pts;
  }
  function gleisplan(n) {
    const rand = n > 4 ? 40 : n === 4 ? 48 : 66, xs = Array.from({ length: n }, (_, i) => rand + (i * (360 - 2 * rand)) / (n - 1)), weichen = [], kanten = [];
    const zufahrt = mitLaenge({ pts: (() => { const p = []; for (let x = 460; x > 36; x -= 16) p.push([x, 18]); for (let i = 0; i <= 10; i++) { const a = Math.PI * i / 10; p.push([36 - 16 * Math.sin(a), 34 - 16 * Math.cos(a)]); } p.push([90, 50]); p.push([156, 50]); for (let i = 1; i <= 8; i++) { const a = Math.PI / 2 * i / 8; p.push([156 + 24 * Math.sin(a), 74 - 24 * Math.cos(a)]); } return p; })() });
    const bau = (a, b, tief) => {
      if (a === b) return { blatt: a, x: xs[a], y: BLATT };
      const m = b - a === 1 ? a : (a + b) >> 1, k = b - a === 2 ? (a === 0 ? a : b - 1) : m;
      const w = { x: 0, y: Y[tief], stell: 0, nr: weichen.length }; weichen.push(w);
      const l = bau(a, k, tief + 1), r = bau(k + 1, b, tief + 1); w.x = tief ? (l.x + r.x) / 2 : 180;
      w.kids = [l, r].map((z) => { const e = mitLaenge({ pts: kurve(w.x, w.y, z.x, z.y, z.blatt === undefined ? 0 : C.ENDE), weiche: z.blatt === undefined ? z : null, blatt: z.blatt }); kanten.push(e); return e; });
      return w;
    };
    const wurzel = bau(0, n - 1, 0), rampe = mitLaenge({ pts: [[180, 74], [180, 150]], weiche: wurzel });
    const wege = xs.map((_, i) => { const such = (e) => e.blatt === i ? [e] : e.weiche ? e.weiche.kids.map(such).filter(Boolean).map((r) => [e, ...r])[0] : null; const kn = such(rampe); return { kn, ende: kn.reduce((s, e) => s + e.len, 0) }; });
    return { n, xs, weichen, kanten, zufahrt, rampe, wege };
  }
  /** Ort und Richtung an der Stelle s des Laufwegs; negativ heißt: noch vor dem Gipfel. */
  function ort(yard, weg, s) {
    let e = yard.zufahrt, d = e.len + s;
    if (s >= 0) { d = s; let i = 0; while (i < weg.length - 1 && d > weg[i].len) d -= weg[i++].len; e = weg[i]; }
    let i = 1; while (i < e.cum.length - 1 && e.cum[i] < d) i++;
    const [x0, y0] = e.pts[i - 1], [x1, y1] = e.pts[i], l = e.cum[i] - e.cum[i - 1] || 1, t = (d - e.cum[i - 1]) / l;
    return [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t];
  }

  /* ---------- Zugbildung ---------- */
  const name = (c) => c.linie + c.halt;
  /** Was an einer Wagenreihe (vorn zuerst) gegen die Vorschrift verstößt, oder null. */
  function reihung(r, fertig = true) {
    for (let i = 1; i < r.length; i++) {
      if (r[i].halt > r[i - 1].halt) return `Wagen ${i} (${name(r[i - 1])}) steigt früher aus als Wagen ${i + 1} (${name(r[i])}). Der nächste Halt hängt immer hinten, sonst kommt man unterwegs nicht an die Wagen heran.`;
      const k = [r[i].rid, r[i - 1].rid]; if (k.includes(1) && k.includes(3)) return `Wagen ${i} und ${i + 1}: Sprengstoff (1) und Benzin (3) hängen direkt aneinander. Dazwischen gehört ein Schutzwagen.`;
    }
    const n = r.length; if (fertig && n > 1 && r[n - 1].ohneBremse && r[n - 2].ohneBremse) return 'Die letzten beiden Wagen bremsen beide nicht. Reißt der Zug, hält den hinteren Teil nichts auf.';
    return null;
  }
  function machbar(vorn, rest) {
    if (reihung(vorn, !rest.length)) return false; if (!rest.length) return true;
    const h = Math.max(...rest.map((c) => c.halt)), probiert = new Set();
    return rest.some((c, i) => { if (c.halt !== h) return false; const k = `${c.rid}${c.ohneBremse}`; if (probiert.has(k)) return false; probiert.add(k); return machbar([...vorn, c], rest.filter((_, j) => j !== i)); });
  }
  function pruefe(zug, r) {
    const offen = zug.soll.slice();
    for (let i = 0; i < r.length; i++) { const k = offen.indexOf(name(r[i])); if (k < 0) return zug.soll.includes(name(r[i])) ? `Wagen ${i + 1} von vorn (${name(r[i])}) ist zu viel in diesem Zug.` : `Wagen ${i + 1} von vorn (${name(r[i])}) gehört nicht in diesen Zug.`; offen.splice(k, 1); }
    if (offen.length) return `Es fehlt noch: ${offen.join(', ')}.`;
    return reihung(r);
  }

  /* ---------- Betrieb ---------- */
  function spiel(plan) {
    const yard = gleisplan(plan.gleise);
    const g = {
      yard, plan, t: 0, frei: [], gleis: yard.xs.map(() => []), abfahrt: yard.xs.map(() => null), stufe: 2, auto: !!plan.auto,
      zuege: plan.zuege.map((z) => ({ ...z, weg: 0, strafe: 0 })), ein: plan.ein.map((e) => ({ ...e, cars: e.cars.map((c) => ({ ...c })) })),
      berg: { f: FERN, cars: [], zustand: 'leer', druck: false, weg: [yard.rampe] }, schaden: 0, strafe: 0, aus: null, ereignis: [], folge: 0, n: 0, eis: (plan.eis || []).map((e) => ({ ...e })),
    };
    const melde = (art, o) => g.ereignis.push({ art, ...o });
    const wartend = () => g.ein.filter((e) => !e.drin && e.at <= g.t);
    const spaet = (z) => Math.max(0, Math.floor(((z.weg || g.t) - z.at) / C.MINUTE));
    g.spaet = spaet; g.wartend = wartend;
    g.verspaetung = () => g.strafe + g.zuege.reduce((s, z) => s + spaet(z), 0);
    const laenge = (w) => w.reduce((s, e) => s + e.len, 0);
    const rollt = () => g.frei.some((c) => c.v > 0);
    g.rollt = rollt;
    /** Punkte: je Zug 100, dazu 3 je Minute vor Plan, minus 10 je Minute danach; Bruch und Fehlprüfung kosten extra. */
    g.punkte = () => Math.max(0, g.zuege.filter((z) => z.weg).reduce((s, z) => s + 100 + 3 * Math.max(0, Math.floor((z.at - z.weg) / C.MINUTE)) - 10 * spaet(z), 0) - 10 * g.strafe - 50 * g.schaden);
    g.gesperrt = (i) => !!plan.sperre && plan.sperre.gleis === i && g.t < plan.sperre.bis;
    const endeVon = (i) => yard.wege[i].ende - (g.gesperrt(i) ? C.SPERRE : 0);
    g.windig = () => !!plan.wind && (g.t + plan.wind.ab) % 60 < 34;
    const roll = (c) => { const a = c.leer ? 'leer' : 'voll'; return C.ROLL[a] * (g.windig() ? C.WIND[a] : 1); };
    g.roll = roll; g.endeVon = endeVon;

    /* Hindernis vor einem Wagen: der nächste Wagen auf demselben Laufweg */
    function vor(a) {
      let best = null;
      for (const b of g.frei) {
        if (b === a || b.nr2 >= a.nr2) continue;
        let gem = 0; for (let i = 0; i < a.weg.length && a.weg[i] === b.weg[i]; i++) gem += a.weg[i].len;
        if (b.s - C.L < gem && (!best || b.s < best.s)) best = b;
      }
      return best;
    }
    const blattVon = (c) => c.weg[c.weg.length - 1].blatt;
    function grenze(c) { const b = blattVon(c); if (b === undefined) return Infinity; const ab = g.abfahrt[b]; return Math.min(endeVon(b), ab ? ab.hinten - 3 : Infinity); }

    g.besetzt = (w) => {
      const nah = (weg, s, l) => { let d = 0; for (const e of weg) { d += e.len; if (e.weiche === w) return s > d - 4 && s - l < d + 12; } return false; };
      if (g.frei.some((c) => nah(c.weg, c.s, C.L))) return true;
      return g.berg.zustand !== 'bereit' && nah(g.berg.weg, g.berg.f, g.berg.cars.length * C.P + 36);
    };
    g.stelle = (w) => { if (g.besetzt(w)) { melde('besetzt', { w }); return false; } if (w.eis) { w.eis--; melde('eis', { w }); if (w.eis) return false; } w.stell ^= 1; melde('weiche', { w }); return true; };

    /** Wohin die Weichen gerade führen. */
    g.fuehrt = () => { let e = yard.rampe; const r = [e]; while (e.weiche) { e = e.weiche.kids[e.weiche.stell]; r.push(e); } return r; };
    function zielTempo(c) {
      if (!g.auto) return C.STUFEN[g.stufe] * C.KMH;
      const b = g.fuehrt().at(-1).blatt, d = endeVon(b) - C.P * g.frei.filter((o) => o !== c && blattVon(o) === b).length - C.RAMPE;
      return Math.max(30, roll(c) * d + 8 + (c.sacht ? 12 : 22));
    }
    const inBremse = (c) => c.s > 18 && c.s < C.RAMPE + 16;
    g.inBremse = () => g.frei.find(inBremse) || null;

    function stoss(a, b, v) {
      const kmh = v / C.KMH, grenz = a.sacht || (b && b.sacht) ? C.SACHT : C.STOSS;
      if (kmh > 0.4) { const boese = kmh > grenz + 0.01; if (boese) { g.schaden++; a.kaputt = true; } melde('stoss', { kmh, boese, sacht: grenz === C.SACHT, c: a }); }
    }
    function wagen(c, dt) {
      if (c.s < C.RAMPE) c.v += 160 * dt; else if (c.v > 0) c.v -= (roll(c) * c.v + C.REIB) * dt;
      if (inBremse(c)) { const z = zielTempo(c); if (c.v > z) { c.v = Math.max(z, c.v - 420 * dt); c.bremst = true; } } else c.bremst = false;
      if (g.auto && c.v > 0) c.v = Math.max(c.v, 16); // die Automatik lässt keine Lücken
      if (c.s >= C.RAMPE && c.v < 1.5) c.v = 0;
      if (!c.v) return;
      c.s += c.v * dt;
      for (;;) { const e = c.weg[c.weg.length - 1]; if (e.blatt !== undefined || c.s < laenge(c.weg)) break; const n = e.weiche.kids[e.weiche.stell]; c.weg.push(n); if (n.blatt !== undefined) g.gleis[n.blatt].push(c); melde('klack', {}); }
      const e = grenze(c); if (c.s >= e) { stoss(c, null, c.v); c.s = e; c.v = 0; }
      const b = vor(c);
      if (b && c.s > b.s - C.P) {
        const rel = c.v - b.v; c.s = b.s - C.P;
        if (rel > 0) {
          stoss(c, b, rel); const bb = vor(b), luft = Math.min(grenze(b), bb ? bb.s - C.P : Infinity) - b.s, ma = c.leer ? 1 : 3, mb = b.leer ? 1 : 3;
          if (luft > 0.6) c.v = b.v = (ma * c.v + mb * b.v) / (ma + mb); else c.v = b.v;
        }
      }
    }

    /* Berglok */
    const B = g.berg;
    g.WARTE = { lok: 'Die Berglok ist noch unterwegs.', rollt: 'Es rollen noch Wagen.', zug: 'Auf dem Gleis fährt gerade ein Zug ab.' };
    g.kannHolen = () => !B.cars.length && (B.zustand === 'bereit' || B.zustand === 'leer') && wartend().length > 0;
    g.hole = () => { if (!g.kannHolen()) return false; B.naechster = wartend()[0]; B.naechster.drin = true; B.zustand = 'weg'; return true; };
    g.druecke = (an) => { if (B.zustand !== 'bereit' || !B.cars.length) return false; B.druck = an; if (an) melde('pfiff', {}); return true; };
    /** Von oben bis einschließlich Wagen c (null: nur zusammenschieben) aus Gleis i holen. Liefert einen Grund, falls es nicht geht. */
    g.ziehe = (i, c) => {
      const nein = wegFrei(i); if (nein) return nein;
      const stehn = g.frei.filter((o) => blattVon(o) === undefined).sort((a, b) => b.s - a.s), reihe = [...g.gleis[i], ...stehn]; if (!reihe.length) return 'Das Gleis ist leer.';
      const k = c ? reihe.length - reihe.indexOf(c) : 0;
      if (k + B.cars.length > C.RAKE) return `Mehr als ${C.RAKE} Wagen schafft die Berglok nicht.`;
      fahrweg(i, stehn); B.nimm = k; B.lass = 0; return null;
    };
    /** Die vordersten k Wagen am Berg mit der Berglok ins eingestellte Gleis bringen, ohne sie rollen zu lassen. */
    g.setze = (k) => {
      const i = g.fuehrt().at(-1).blatt, nein = wegFrei(i); if (nein) return nein;
      const stehn = g.frei.filter((o) => blattVon(o) === undefined).sort((a, b) => b.s - a.s);
      if (g.gleis[i].length + stehn.length + k > (g.gesperrt(i) ? 0 : C.PLATZ)) return g.gesperrt(i) ? 'Das Gleis ist gesperrt.' : 'So viele Wagen passen nicht mehr ins Gleis.';
      fahrweg(i, stehn); B.nimm = 0; B.lass = k; return null;
    };
    function wegFrei(i) {
      if (B.zustand !== 'bereit' && B.zustand !== 'leer') return g.WARTE.lok;
      if (g.frei.some((c) => c.v > 0 && (blattVon(c) === undefined || blattVon(c) === i))) return g.WARTE.rollt;
      if (g.abfahrt[i]) return g.WARTE.zug;
      const w = yard.wege[i].kn;
      // Wagen, die vor einer Weiche stehen geblieben sind, gehören dazu, wenn sie auf dem Weg liegen
      const fremd = g.frei.filter((o) => { if (blattVon(o) === i) return false; let gem = 0, k = 0; while (k < o.weg.length && o.weg[k] === w[k]) gem += w[k++].len; return o.s - C.L < gem + 14 && k < o.weg.length; });
      if (fremd.length) return fremd[0].v ? g.WARTE.rollt : `Wagen ${name(fremd[0])} steht auf der Weiche im Weg.`;
      if (yard.weichen.some((x) => x.eis && w.includes(x.kids[x.stell ^ 1]))) return 'Eine Weiche auf dem Weg ist vereist.';
      return null;
    }
    function fahrweg(i, stehn) {
      const w = yard.wege[i].kn; stehn.forEach((o) => { o.weg = w.slice(); g.gleis[i].push(o); });
      yard.weichen.forEach((x) => { const e = x.kids.findIndex((q) => w.includes(q)); if (e >= 0) x.stell = e; });
      B.druck = false; B.weg = w; B.zustand = 'runter'; B.ziel = i; melde('lok', {});
    }
    function lok(dt) {
      const fahr = (z, v) => { const d = z - B.f; B.f = Math.abs(d) <= v * dt ? z : B.f + Math.sign(d) * v * dt; return B.f === z; };
      if (B.zustand === 'leer') { if (B.f > FERN && !B.cars.length) fahr(FERN, 240); } else if (B.zustand === 'weg') {
        if (fahr(FERN, 420)) { B.cars = B.naechster.cars; B.cars.forEach((c) => { c.weg = [yard.rampe]; c.v = 0; }); B.weg = [yard.rampe]; B.f = Math.max(FERN, -470); B.zustand = 'kommt'; melde('einfahrt', {}); }
      } else if (B.zustand === 'kommt') { if (fahr(BEREIT, 230)) B.zustand = 'bereit'; } else if (B.zustand === 'bereit') {
        if (B.druck && B.cars.length) {
          const c = B.cars[0], letzter = g.frei.reduce((m, o) => Math.min(m, o.s), Infinity);
          if (letzter - C.P < B.f + 1) { if (!rollt()) { B.druck = false; melde('stau', {}); } return; }
          B.f += (plan.schub || C.SCHUB) * dt;
          if (B.f >= 10) { B.cars.shift(); c.s = B.f; c.v = 20; c.weg = [yard.rampe]; c.nr2 = ++g.folge; g.frei.push(c); B.f -= C.P; melde('los', { c }); if (c.verbot) { g.schaden++; c.kaputt = true; melde('verboten', { c }); } if (!B.cars.length) B.druck = false; }
        } else if (!B.druck && B.cars.length && B.f > BEREIT) fahr(BEREIT, 30);
      } else if (B.zustand === 'runter') {
        const reihe = g.gleis[B.ziel], z = endeVon(B.ziel) - reihe.length * C.P, da = fahr(z, 190); let p = B.f;
        for (let i = reihe.length - 1; i >= 0; i--) { if (reihe[i].s - C.P < p) { reihe[i].s = p + C.P; p = reihe[i].s; } else break; }
        if (da) {
          reihe.forEach((c, i) => { c.s = endeVon(B.ziel) - i * C.P; c.v = 0; });
          for (const c of B.cars.splice(0, B.lass)) { c.weg = B.weg.slice(); c.s = B.f; c.v = 0; c.nr2 = ++g.folge; g.frei.push(c); reihe.push(c); B.f -= C.P; }
         
          const mit = reihe.splice(reihe.length - B.nimm, B.nimm); g.frei = g.frei.filter((c) => !mit.includes(c)); B.cars = [...mit, ...B.cars]; B.f += mit.length * C.P; B.zustand = 'rauf'; melde('kuppel', {});
        }
      } else if (B.zustand === 'rauf') { if (fahr(BEREIT, 160)) { B.zustand = 'bereit'; B.weg = [yard.rampe]; } }
      B.cars.forEach((c, i) => { c.s = B.f - i * C.P; c.weg = B.weg; });
    }

    /** Zug aus Gleis i abfahren lassen. zug ist freiwillig, sonst gilt der erste Wagen. */
    g.fahre = (i, zug) => {
      const r = g.gleis[i];
      if (g.abfahrt[i]) return { grund: 'Hier fährt gerade ein Zug ab.' };
      if (!r.length) return { grund: 'Das Gleis ist leer.' };
      if (r.some((c) => c.v > 0) || (['runter', 'rauf'].includes(B.zustand) && B.ziel === i)) return { grund: 'Auf dem Gleis wird noch rangiert.' };
      if (g.gesperrt(i)) return { grund: 'Das Gleis ist gesperrt.' };
      if (r.some((c, k) => c.s < yard.wege[i].ende - k * C.P - 1)) return { grund: 'Luft zwischen den Wagen, so kuppelt nichts.' };
      const z = zug || g.zuege.find((q) => !q.weg && q.linie === r[0].linie) || g.zuege.find((q) => !q.weg);
      const fehler = pruefe(z, r);
      if (fehler) { z.strafe += 2; g.strafe += 2; melde('falsch', { i }); return { zug: z, fehler }; }
      z.weg = g.t; g.frei = g.frei.filter((c) => !r.includes(c)); g.gleis[i] = [];
      g.abfahrt[i] = { zug: z, cars: r, t: 0, v: 0, d: 0, hinten: yard.wege[i].ende - r.length * C.P + 3 }; melde('abfahrt', { i, zug: z, spaet: spaet(z) });
      return { zug: z, ok: true };
    };

    g.schritt = (dt) => {
      if (g.aus) return; g.t += dt; g.n++;
      g.eis = g.eis.filter((e) => { const w = yard.weichen[e.w]; if (e.t > g.t || w.eis || g.besetzt(w)) return true; w.eis = C.EIS; melde('frost', { w }); return false; });
      g.ein.forEach((e) => { if (!e.gemeldet && e.at <= g.t) { e.gemeldet = true; if (g.t > 1) melde('wartet', {}); } });
      lok(dt); g.frei.sort((a, b) => a.nr2 - b.nr2); for (const c of g.frei) wagen(c, dt);
      g.abfahrt.forEach((a, i) => { if (!a) return; a.t += dt; if (a.t > 1.1) { a.v = Math.min(230, a.v + 90 * dt); a.d += a.v * dt; a.hinten += a.v * dt; } if (a.d > a.cars.length * C.P + 90) g.abfahrt[i] = null; });
      if (g.verspaetung() >= plan.grenze) { g.aus = 'gekippt'; } else if (g.zuege.every((z) => z.weg) && g.abfahrt.every((a) => !a)) g.aus = 'geschafft';
    };
    g.sterne = () => { const v = g.verspaetung(); return g.aus !== 'geschafft' ? 0 : v <= 2 && !g.schaden ? 3 : v <= 12 && g.schaden <= 2 ? 2 : 1; };
    return g;
  }

  const Esel = { C, spiel, gleisplan, ort, name, reihung, machbar, pruefe };
  if (typeof module !== 'undefined') module.exports = Esel; else window.Esel = Esel;
})();
