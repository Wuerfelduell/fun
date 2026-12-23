/* Handgriffe mit Feuer: Schmieden, Härten, Anlassen, Feuerschweißen. Temperaturen und Formen rechnet eisen.js. */
(() => {
  const { SPIELE, Ton, ruck, enge, rnd, zahl } = Hand;
  const { F, text, kasten, linie, kreis, flaeche, staub } = Hand.zeichen;
  const { STAHL, glut, anlass, glutname, anlassname, weich, hrc } = Stahl;
  const { HAMMER } = Eisen;

  // ---------- Bilder für alle Feuerspiele ----------
  const KOHLE = Array.from({ length: 190 }, (_, i) => [(i % 15) * 26 - 8 + (i * 7.7) % 13, (Math.floor(i / 15) + (i * 3.7) % 0.8) / 13, 13 + (i * 13) % 10, (i * 1.7) % 6.3]);
  /** Glutbett von y0 bis y1. Tf: Temperatur des Feuers, mx und wx: Mitte und halbe Breite der heißen Zone. */
  function esse(c, y0, y1, Tf, t, mx = 180, wx = 100) {
    kasten(c, -900, y0 - 34, 2200, y1 - y0 + 90, '#2a2233');
    for (let i = -6; i < 14; i++) kasten(c, i * 46 + 4, y0 - 32, 42, 26, i % 2 ? '#4a3c50' : '#54445a', 2);
    const g = c.createRadialGradient(mx, (y0 + y1) / 2, 10, mx, (y0 + y1) / 2, wx * 1.7);
    g.addColorStop(0, glut(Tf)); g.addColorStop(0.55, glut(Tf * 0.72)); g.addColorStop(1, 'rgba(42,34,51,0)');
    c.fillStyle = g; c.fillRect(-900, y0 - 6, 2200, y1 - y0 + 12);
    for (const [x, v, r, ph] of KOHLE) {
      const y = y0 + 6 + v * (y1 - y0 - 6), d = Math.abs(x - mx) / wx, T = 380 + (Tf - 420) * Math.exp(-(d ** 3)) * (0.86 + 0.1 * Math.sin(t * 2 + ph));
      c.beginPath(); for (let k = 0; k < 6; k++) { const a = ph + k * 1.047, q = r * (0.8 + 0.25 * Math.sin(k * 2.3 + ph)); c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q * 0.8); }
      c.closePath(); c.fillStyle = glut(T); c.fill(); c.strokeStyle = 'rgba(20,10,25,.55)'; c.lineWidth = 1.6; c.stroke();
    }
  }
  function flammen(c, y, Tf, t, mx = 180, wx = 100) {
    const k = enge((Tf - 850) / 600, 0, 1); if (!k) return;
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 9; i++) { const x = mx + (i - 4) * wx / 4.6, h = (22 + 58 * k) * (0.6 + 0.4 * Math.sin(t * 7 + i * 2.1)) * (1 - Math.abs(i - 4) / 7), q = Math.sin(t * 5 + i) * 7; c.beginPath(); c.moveTo(x - 11, y); c.quadraticCurveTo(x - 8, y - h * 0.5, x + q, y - h); c.quadraticCurveTo(x + 9, y - h * 0.5, x + 11, y); c.closePath(); c.fillStyle = `rgba(255,${120 + 60 * k},50,.2)`; c.fill(); }
    c.restore();
  }
  /** Eisen als Streifen. o: { x, y Unterkante oder Mitte, s Maßstab längs, sv Maßstab quer, v Maß, mitte, farbe(scheibe) } */
  function eisen(c, P, o) {
    const v = o.v || 'h', n = P.s.length, X = [o.x], hh = P.s.map((q) => q[v] * o.sv);
    P.s.forEach((q, i) => X.push(X[i] + q.l * o.s));
    const hi = (i) => (i <= 0 ? hh[0] : i >= n ? hh[n - 1] : (hh[i - 1] + hh[i]) / 2);
    const oben = (i) => (o.mitte ? o.y - hi(i) / 2 : o.y - hi(i)), unten = (i) => (o.mitte ? o.y + hi(i) / 2 : o.y);
    const Tm = Math.max(...P.s.map((q) => q.T));
    if (Tm > 620 && !o.farbe) {
      c.save();
      for (let i = 0; i < n; i += 4) { const T = P.s[i].T; if (T < 640) continue; const r = 26 + hh[i] * 0.6, a = enge((T - 600) / 1500, 0, 0.3); const g = c.createRadialGradient(X[i], (oben(i) + unten(i)) / 2, 2, X[i], (oben(i) + unten(i)) / 2, r); g.addColorStop(0, `rgba(255,120,40,${a})`); g.addColorStop(1, 'rgba(255,90,20,0)'); c.fillStyle = g; c.fillRect(X[i] - r, oben(i) - r, r * 2, unten(i) - oben(i) + r * 2); }
      c.restore();
    }
    for (let i = 0; i < n; i++) {
      c.beginPath(); c.moveTo(X[i] - 0.3, oben(i)); c.lineTo(X[i + 1] + 0.3, oben(i + 1)); c.lineTo(X[i + 1] + 0.3, unten(i + 1)); c.lineTo(X[i] - 0.3, unten(i)); c.closePath();
      c.fillStyle = o.farbe ? o.farbe(P.s[i], i) : glut(P.s[i].T); c.fill();
    }
    c.beginPath(); for (let i = 0; i <= n; i++) c.lineTo(X[i], oben(i) + 2); c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 2.5; c.stroke();
    c.beginPath(); for (let i = 0; i <= n; i++) c.lineTo(X[i], unten(i) - 1.5); c.strokeStyle = 'rgba(30,10,30,.3)'; c.lineWidth = 3; c.stroke();
    return X[n];
  }
  /** Zielform als Kreidelinie. */
  function kreide(c, Z, o) {
    const v = o.v === 'b' ? 1 : 0, L = Z[Z.length - 1][0], a = [], b = [];
    for (let i = 0; i <= 60; i++) { const x = i * L / 60, h = Eisen.zielbei(Z, x)[v] * o.sv; a.push([o.x + x * o.s, o.mitte ? o.y - h / 2 : o.y - h]); b.push([o.x + x * o.s, o.mitte ? o.y + h / 2 : o.y]); }
    linie(c, [...a, ...b.reverse(), a[0]], 'rgba(16,18,40,.75)', 4); linie(c, [...a, ...b, a[0]], F.kreide, 1.8, [6, 5]);
  }
  function zange(c, x, y, h) { linie(c, [[x - 60, y - 4 - h * 0.2], [x - 16, y - h / 2 - 5], [x + 9, y - h / 2 - 4]], '#3c4256', 9); linie(c, [[x - 60, y + 6 + h * 0.2], [x - 16, y + h / 2 + 5], [x + 9, y + h / 2 + 4]], '#4b526a', 9); }
  function amboss(c, y, H) {
    flaeche(c, [[-60, y], [420, y], [420, y + 40], [330, y + 58], [268, y + 90], [268, H + 10], [92, H + 10], [92, y + 90], [30, y + 58], [-60, y + 44]], '#454c69');
    kasten(c, -60, y, 480, 7, '#7d86a6'); kasten(c, -60, y + 7, 480, 5, '#565e7e');
    kasten(c, 64, y + 122, 232, H, '#6d4a37'); kasten(c, 64, y + 122, 232, 8, '#8a6046');
  }
  function hammerbild(c, x, y, art, hoch) {
    c.save(); c.translate(x, y - hoch);
    if (art === 'stauch') { kasten(c, -7, -34, 62, 68, '#98a2c4', 5); kasten(c, -7, -34, 8, 68, '#ced5ea', 3); kasten(c, 14, 30, 16, 200, F.holz, 6); c.restore(); return; }
    kasten(c, -9, -128, 18, 90, F.holz, 7); kasten(c, -9, -128, 6, 90, '#bd8659', 5);
    if (art === 'bahn') { kasten(c, -23, -52, 46, 45, '#98a2c4', 4); kasten(c, -25, -12, 50, 12, '#ced5ea', 3); }
    if (art === 'quer') { flaeche(c, [[-22, -54], [22, -54], [22, -30], [7, 0], [-7, 0], [-22, -30]], '#98a2c4'); kreis(c, 0, -5, 6.5, '#ced5ea'); }
    if (art === 'laengs') { kasten(c, -29, -54, 58, 30, '#98a2c4', 4); flaeche(c, [[-29, -26], [29, -26], [27, 0], [-27, 0]], '#7f89ad'); kasten(c, -28, -5, 56, 6, '#ced5ea', 3); }
    c.restore();
  }
  const funkenflug = () => staub();
  Hand.feuer = { esse, flammen, eisen, kreide, zange, amboss, hammerbild };

  /** Das Feuer mit Blasebalg. gas: hält von selbst die Temperatur soll. */
  function feuerstelle(gas, soll) {
    const f = { T: gas ? soll : 1020, blas: false, breit: gas ? 135 : 92 };
    f.lauf = (dt) => { if (gas) f.T += (soll - f.T) * dt; else f.T += ((f.blas ? 1560 : 880) - f.T) * dt * (f.blas ? 0.42 : 0.2); };
    /** Feuertemperatur bei x Bildpunkten. */
    f.bei = (x) => 420 + (f.T - 420) * Math.exp(-(Math.abs((x - 180) / f.breit) ** 5));
    return f;
  }
  const balgknopf = (f) => ['Blasen', null, 'hell', (an) => { f.blas = an; Ton.rausch(an ? 420 : 0, 0.09); }];
  function thermo(c, T, pyro, x, y) {
    kasten(c, x, y, pyro ? 150 : 112, 27, 'rgba(18,22,42,.86)', 4); kasten(c, x + 6, y + 6, 15, 15, glut(T), 3);
    text(c, `${pyro ? `${Math.round(T / 10) * 10} °C, ` : ''}${glutname(T)}`, x + 28, y + 14.5, 14, F.hell);
  }

  // ---------- Schmieden ----------
  /** p: { form, st, roh, P: angefangenes Eisen, hammer: erlaubte Hämmer, schlaege: höchstens so viele, auto: Federhammer, gas, pyro, kohle: { n } für die Runde } */
  SPIELE.schmieden = (p, api) => {
    const X = FORMEN[p.form], Z = X.ziel, L = Z[Z.length - 1][0], st = p.st || X.st, S = STAHL[st], P = p.P || Eisen.neu(st, Eisen.zielvolumen(Z) * (p.zugabe || 1.05) / X.roh[0] / X.roh[1], X.roh[0], X.roh[1], p.warm || 20);
    const f = feuerstelle(p.gas, S.schm[1] + 10), ham = p.hammer || Object.keys(HAMMER), fl = funkenflug();
    let ort = p.ort || 'feuer', art = ham[0], dreh = !!P.dreh, sch = 10, laden = -1, hx = 200, hub = 34, takt = 0, rest = p.schlaege || 0, heiz = false, aus = false;
    const s = 296 / Math.max(L * 1.13, Eisen.laenge(P) * 1.02), x0 = 38;
    const max = (v) => Math.max(X.roh[v], ...Z.map((q) => q[v + 1])), sv = (v, platz) => Math.min(5, platz / max(v));
    const knoepfe = () => {
      if (ort === 'feuer') api.knoepfe([...(p.gas ? [] : [balgknopf(f)]), ['Zum Amboss', () => { ort = 'amboss'; f.blas = false; Ton.rausch(0); Ton.klong(); knoepfe(); }, 'haupt'], ...(p.abgeben ? [] : [['Fertig', schluss]])]);
      else api.knoepfe([...ham.map((h) => [HAMMER[h].n, () => { art = h; Ton.raste(); knoepfe(); }, art === h ? 'an' : 'hell']), ['Wenden', () => { dreh = !dreh; P.dreh = dreh; Ton.klong(); }], ['Ins Feuer', insFeuer], [p.abgeben ? 'Weitergeben' : 'Fertig', () => schluss('weiter'), 'haupt'], ...(p.abgeben ? [['Abliefern', () => schluss('liefern')]] : [])]);
      api.info(ort === 'feuer' ? `Schieb das Eisen in die Glut.${p.gas ? '' : ' Der Blasebalg macht das Feuer heißer.'} Wird es weiß und sprüht, verbrennt es.` : art === 'stauch' ? 'Der Schlag geht auf das Ende. Dick wird es dort, wo es am heißesten ist.' : `${p.auto ? 'Halten: Der Federhammer schlägt weiter.' : 'Tippen schlägt leicht, länger halten schlägt fest.'} ${{ bahn: 'Die Bahn macht glatt.', quer: 'Die Finne quer streckt in die Länge.', laengs: 'Die Finne längs treibt in die Breite.' }[art]}`);
    };
    const insFeuer = () => { if (p.kohle) { if (p.kohle.n < 1) { api.info('<b>Die Kohle ist aus.</b> Ihr müsst mit dem auskommen, was noch glüht.'); Ton.nein(); return; } p.kohle.n--; } ort = 'feuer'; heiz = true; sch = 10; Ton.klong(); knoepfe(); };
    const hau = (kraft) => {
      if (aus) return;
      const xm = (hx - x0) / s, T = Math.max(20, ...P.s.filter((q, i) => Math.abs(i - xm / Eisen.laenge(P) * P.s.length) < 5).map((q) => q.T));
      const tief = Eisen.schlag(P, xm, kraft, art, dreh, (X.energie || 620) * (p.auto ? 1.35 : 1));
      hub = 0; Ton.schlag(T, 0.5 + kraft / 2); ruck(tief > 0.2 ? 14 + kraft * 16 : 6);
      if (T > 700) fl.neu(art === 'stauch' ? x0 + Eisen.laenge(P) * s : hx, yb() - 12, 4 + Math.round(kraft * 10), T > 1000 ? '#ffd27a' : '#e0653a', 1.5);
      if (rest) { rest--; if (!rest) { aus = true; setTimeout(() => schluss('weiter'), 450); } }
    };
    const yb = () => 118 + (api.H - 118) * 0.6;
    const schluss = (wie) => {
      if (P.fertig) return; if (!p.abgeben) P.fertig = true;
      const v = Eisen.vergleich(P, Z, X.fokus), m = [];
      if (v.kurz > Math.max(4, L * 0.06)) m.push({ id: 'kurz', wert: `${zahl(v.kurz, 0)} mm fehlen` });
      if (v.g < 0.6) { const di = Math.abs(v.dh) / max(0) > Math.abs(v.db) / max(1), w = di ? v.dh : v.db; m.push({ id: v.g < 0.3 ? 'form_arg' : 'form', wert: Math.abs(w) < 0.4 ? 'wellig, an manchen Stellen stark daneben' : `im Mittel ${zahl(Math.abs(w))} mm ${di ? (w > 0 ? 'zu dick' : 'zu dünn') : (w > 0 ? 'zu breit' : 'zu schmal')}` }); }
      if (P.riss > 0.7) m.push({ id: 'kaltriss', wert: `unter ${S.schm[0]} °C geschlagen` });
      if (P.burn > 0.9) m.push({ id: 'verbrannt', wert: `über ${S.brenn} °C gewesen` });
      api.fertig({ werte: [['Form', `${Math.round(v.g * 100)} % getroffen`], ['Schläge', P.schlag], ['Hitzen', P.hitzen]], m, g: enge(v.g - Math.min(0.3, P.riss * 0.2) - Math.min(0.4, P.burn * 0.2), 0, 1), P, form: Eisen.form(P, L), wie });
    };
    knoepfe();
    return {
      stand: () => ({ ort, art, dreh, hx, x0, s, L, rest, l: Eisen.laenge(P), T: P.s.map((q) => q.T), Tf: f.T, g: Eisen.vergleich(P, Z, X.fokus).g, riss: P.riss, burn: P.burn, yb: yb(), sch }),
      schluss, P: () => P, fest: (o) => { ort = o; knoepfe(); }, art: (a, d) => { art = a; dreh = d; P.dreh = d; knoepfe(); },
      ab(q) { if (q[1] < 112) return; if (ort === 'feuer') return; hx = q[0]; laden = 0; takt = 0.05; },
      zug(q, d) { if (ort === 'feuer') sch = enge(sch + d[0], -240, 90); else if (laden >= 0) hx = enge(q[0], x0, x0 + Eisen.laenge(P) * s + 10); },
      auf() { if (laden >= 0 && !p.auto) hau(0.25 + 0.75 * enge(laden / 0.42, 0, 1)); laden = -1; },
      zeichne(c, dt, t, H) {
        f.lauf(dt);
        if (ort === 'feuer') {
          const n = Eisen.heizen(P, dt, (x) => f.bei(x0 + sch + x * s)); if (n && Math.random() < 0.5) { fl.neu(rnd(140, 220), yb() - 16, 5, '#ffffff', 2.2); if (Math.random() < 0.2) Ton.ton(rnd(2500, 4000), 0.04, 'square', 0.02); }
          if (!heiz && Eisen.mittelT(P) > 500) heiz = true;
        } else { Eisen.kuehlen(P, dt); if (heiz) { P.hitzen++; heiz = false; } if (laden >= 0) { laden += dt; if (p.auto && (takt -= dt) <= 0) { takt = 0.24; hau(0.95); } } }
        const zeig = dreh ? 'b' : 'h', andere = dreh ? 'h' : 'b', vi = dreh ? 1 : 0;
        kasten(c, -900, 0, 2200, 112, '#232a48');
        text(c, dreh ? 'Seite: Dicke' : 'Draufsicht: Breite', 10, 14, 13, F.leise);
        const so = sv(1 - vi, 74); eisen(c, P, { x: x0, y: 62, s, sv: so, v: andere, mitte: true }); kreide(c, Z, { x: x0, y: 62, s, sv: so, v: andere, mitte: true });
        kasten(c, -900, 112, 2200, H, '#343c62');
        const sm = sv(vi, 76), y = yb();
        if (ort === 'feuer') {
          esse(c, 176, H, f.T, t, 180, f.breit);
          const hh = P.s[0][zeig] * sm; zange(c, x0 + sch, y - hh / 2, hh); eisen(c, P, { x: x0 + sch, y, s, sv: sm, v: zeig }); flammen(c, y + 20, f.T, t, 180, f.breit); fl.mal(c, dt);
          c.save(); c.globalAlpha = 0.5; for (const [x, v, r] of KOHLE.slice(0, 40)) if (y + 6 + v * 30 < H) kreis(c, x, y + 10 + v * 90, r * 0.6, glut(f.bei(x) * 0.9)); c.restore();
        } else {
          kasten(c, -900, 112, 2200, y - 112, '#3b446e'); for (let i = 0; i < 5; i++) kasten(c, i * 82 - 20, 112, 3, y - 112, '#343c62');
          amboss(c, y, H); const hh = P.s[0][zeig] * sm; zange(c, x0, y - hh / 2, hh); const xe = eisen(c, P, { x: x0, y, s, sv: sm, v: zeig }); kreide(c, Z, { x: x0, y, s, sv: sm, v: zeig });
          hub += ((laden >= 0 ? 44 + 50 * enge(laden / 0.42, 0, 1) : 40) - hub) * Math.min(1, dt * 11);
          const q = Eisen.bei(P, (hx - x0) / s), yo = y - (q ? q[vi] * sm : 0);
          if (art === 'stauch') { c.save(); c.translate(xe + hub, y - hh / 2); hammerbild(c, 7, 0, 'stauch', 0); c.restore(); } else { hammerbild(c, hx, yo, art, hub); if (laden >= 0) { c.beginPath(); c.arc(hx, yo - hub - 30, 34, -1.57, -1.57 + 6.28 * enge(laden / 0.42, 0, 1)); c.strokeStyle = F.lime; c.lineWidth = 4; c.stroke(); } }
          fl.mal(c, dt);
        }
        thermo(c, Math.max(...P.s.map((q) => q.T)), p.pyro, 10, 119);
        if (p.schlaege) text(c, `${rest} Schläge`, 350, 133, 16, F.lime, 'right', 1);
        if (p.kohle) text(c, `Kohle ${p.kohle.n}`, 350, p.schlaege ? 153 : 133, 15, F.hell, 'right', 1);
      },
    };
  };

  // ---------- Härten ----------
  /** p: { st, form, art: klinge | spitze, gas, pyro } */
  SPIELE.haerten = (p, api) => {
    const X = FORMEN[p.form], Z = X.ziel, L = Z[Z.length - 1][0], S = STAHL[p.st], P = Eisen.neu(p.st, L, 10, 10, 20);
    P.s.forEach((q, i) => { [q.h, q.b] = Eisen.zielbei(Z, (i + 0.5) * L / P.s.length); });
    const f = feuerstelle(p.gas, S.haert ? (S.haert[0] + S.haert[1]) / 2 : 850), s = 296 / (L * 1.05), x0 = 38, sv = Math.min(3, 70 / Math.max(...P.s.map((q) => q.b))), von = p.art === 'klinge' ? 0.28 : 0.68;
    let phase = 'feuer', magnet = false, sch = 10, mx = -1, mt = 0, mw = '', mittel = null, ty = 0, tx = 0, sr = 0, zt = 0, Tab = null, aus = 0, heissmax = 0; const fl = staub();
    const zone = () => P.s.filter((_, i) => (i + 0.5) / P.s.length > von);
    const knoepfe = () => api.knoepfe(phase === 'feuer' ? [...(p.gas ? [] : [balgknopf(f)]), ['Magnet', () => { magnet = !magnet; knoepfe(); }, magnet ? 'an' : 'hell'], ['Ins Wasser', () => tauch('wasser'), 'haupt'], ['Ins Öl', () => tauch('oel'), 'haupt']] : []);
    const info = () => api.info(phase === 'feuer' ? (magnet ? 'Halt den Magneten ans Eisen: Tipp auf die Stelle.' : `Erhitz ${p.art === 'klinge' ? 'die ganze Klinge' : 'die Schneide und das vordere Drittel'} gleichmäßig. Schieb das Eisen, damit keine Stelle zu heiß wird.`) : 'Zieh das Eisen gerade und zügig nach unten ins Bad.');
    const tauch = (m) => { mittel = m; phase = 'bad'; f.blas = false; Ton.rausch(0); knoepfe(); info(); };
    const schluss = () => {
      if (aus) return; aus = 1; Ton.rausch(0);
      if (!mittel) mittel = S.mittel[0] || 'oel';
      const T = Tab || zone().map((q) => q.T), mi = T.reduce((a, b) => a + b, 0) / T.length, hs = T.map((x) => Stahl.abgeschreckt(p.st, x, mittel)), h = hs.reduce((a, b) => a + b, 0) / hs.length, voll = hrc(p.st, 20), m = [];
      let g = S.haert ? enge(1.1 - (voll - h) / 25, 0, 1) : 0.2;
      if (S.haert && voll - h > 6) m.push({ id: 'weich', wert: mittel === 'oel' && !S.mittel.includes('oel') ? `${Math.round(h)} HRC, Öl kühlt ${S.n} zu langsam` : `${Math.round(h)} HRC, beim Eintauchen im Mittel ${Math.round(mi)} °C` });
      const hei = S.haert ? T.filter((x) => x > S.haert[1] + 75).length / T.length : 0;
      if (hei > 0.3) { m.push({ id: 'grobkorn', wert: `stellenweise ${Math.round(Math.max(...T))} °C, erlaubt ${S.haert[1]} °C` }); g -= 0.35; }
      if (S.haert && mittel === 'wasser' && !S.mittel.includes('wasser')) { m.push({ id: 'haertriss', wert: `${S.n} in Wasser` }); g -= 0.5; }
      if (sr > 34) { m.push({ id: 'verzug', wert: `${zahl(sr / 18)} mm krumm` }); g -= 0.2; }
      api.fertig({ werte: [['Beim Eintauchen', `${Math.round(mi)} °C, ${glutname(mi)}`], ['Bad', mittel === 'oel' ? 'Öl' : 'Wasser'], ['Härte', S.haert ? `${Math.round(h)} HRC, glashart` : 'nimmt keine Härte an']], m, g: enge(g, 0, 1), hart: h, voll });
    };
    knoepfe(); info();
    return {
      stand: () => ({ phase, T: P.s.map((q) => q.T), zone: zone().map((q) => q.T), Tf: f.T, x0, s, sch, S: S.haert, mittel: S.mittel }), schluss,
      ab(q) { if (phase === 'feuer' && magnet) { mx = q[0]; const i = Math.floor((q[0] - x0 - sch) / s / L * P.s.length), k = P.s[i]; if (!k) { mw = ''; return; } mw = k.T < Stahl.CURIE ? 'haftet' : 'haftet nicht'; mt = 1.4; if (k.T < Stahl.CURIE) Ton.klick(); else Ton.raste(); } },
      zug(q, d) { if (phase === 'feuer') { if (!magnet) sch = enge(sch + d[0], -240, 90); return; } if (aus) return; ty = enge(ty + d[1], -20, 400); tx += d[0]; if (ty > 60 && !Tab) { Tab = zone().map((k) => k.T); Ton.zisch(); ruck([40, 30, 60]); } if (Tab) sr += Math.abs(d[0]) * 0.7; else sr += Math.abs(d[0]) * 0.25; if (ty > 230 && Tab) { phase = 'aus'; setTimeout(schluss, 650); } },
      zeichne(c, dt, t, H) {
        kasten(c, -900, 0, 2200, H, '#343c62');
        if (phase === 'feuer') {
          f.lauf(dt); const n = Eisen.heizen(P, dt, (x) => f.bei(x0 + sch + x * s)), y = H * 0.55; heissmax = Math.max(heissmax, ...P.s.map((q) => q.T)); if (n) fl.neu(rnd(140, 220), y, 3, '#fff', 2);
          esse(c, 90, H, f.T, t, 180, f.breit); const hh = P.s[0].b * sv; zange(c, x0 + sch, y, hh); eisen(c, P, { x: x0 + sch, y, s, sv, v: 'b', mitte: true }); flammen(c, y + 40, f.T, t, 180, f.breit); fl.mal(c, dt);
          linie(c, [[x0 + sch + von * L * s, y - 52], [x0 + sch + L * s, y - 52]], F.kreide, 2); text(c, 'hier soll es hart werden', x0 + sch + (von + 1) / 2 * L * s, y - 64, 13.5, F.kreide, 'center');
          if (mt > 0) { mt -= dt; const my = y - 30 - (mw === 'haftet' ? 0 : 20 * (1.4 - mt)); c.beginPath(); c.arc(mx, my - 16, 14, 0, Math.PI, true); c.strokeStyle = '#e04d5b'; c.lineWidth = 10; c.stroke(); kasten(c, mx - 19, my - 16, 10, 14, '#d8dce8'); kasten(c, mx + 9, my - 16, 10, 14, '#d8dce8'); kasten(c, mx - 52, my - 66, 104, 24, F.dunkel, 4); text(c, mw, mx, my - 53, 15, F.lime, 'center', 1); }
          thermo(c, zone().reduce((a, q) => a + q.T, 0) / zone().length, p.pyro, 10, 10);
        } else {
          if (!Tab) Eisen.kuehlen(P, dt); else P.s.forEach((q, i) => { if (ty > 60) q.T += (90 - q.T) * dt * (mittel === 'wasser' ? 5 : 3); });
          const bad = mittel === 'wasser' ? '#3f7fa8' : '#6b5522', yB = Math.max(250, H * 0.5);
          kasten(c, 70, yB, 220, H - yB - 6, '#4a5272', 6); kasten(c, 82, yB + 14, 196, H - yB - 30, bad, 4);
          c.save(); c.translate(enge(180 + tx * 0.6, 110, 250), 24 + ty); c.rotate(Math.PI / 2 + enge(tx, -80, 80) / 400); const k = Math.min(1, 190 / (L * s)); eisen(c, P, { x: 0, y: 0, s: s * k, sv: sv * k, v: 'b', mitte: true }); c.restore();
          c.globalAlpha = 0.62; kasten(c, 82, yB + 14, 196, H - yB - 30, bad, 4); c.globalAlpha = 1; kasten(c, 70, yB, 220, 9, '#6c7699', 3); text(c, mittel === 'wasser' ? 'Wasser' : 'Öl', 180, H - 32, 18, F.hell, 'center', 1);
          if (Tab) { for (let i = 0; i < 3; i++) if (Math.random() < 0.7) fl.neu(rnd(120, 240), yB + 6, 1, mittel === 'wasser' ? '#dfe9f2' : '#ffb14a', 1.2); } fl.mal(c, dt);
        }
      },
    };
  };

  // ---------- Anlassen ----------
  /** p: { st, soll: [von, bis] in HRC, art, hart: Härte nach dem Abschrecken } Hitze kommt von unten, die Farben laufen zur Schneide. */
  SPIELE.anlassen = (p, api) => {
    const nx = 44, ny = p.art === 'klinge' ? 9 : 5, T = new Float32Array(nx * ny).fill(20), M = new Float32Array(nx * ny).fill(20), bw = 320 / nx, x0 = 20;
    const ziel = [Stahl.anlassFuer(p.st, p.soll[1]), Stahl.anlassFuer(p.st, p.soll[0])];
    let bx = 180, an = false, aus = false, tZ = 0; const fl = staub();
    const drin = (i, j) => (p.art === 'klinge' ? j >= Math.max(0, (i - 33) / 11) ** 2 * ny * 0.7 : true);
    const kante = () => { const l = []; if (p.art === 'klinge') for (let i = 2; i < nx - 2; i++) { for (let j = 0; j < ny; j++) if (drin(i, j)) { l.push(i + j * nx); break; } } else for (let i = nx - 5; i < nx; i++) for (let j = 0; j < ny; j++) l.push(i + j * nx); return l; };
    const K = kante();
    const schluss = () => {
      if (aus) return; aus = true; Ton.zisch();
      const l = K.map((k) => M[k]), mi = l.reduce((a, b) => a + b, 0) / l.length, sp = [...l].sort((a, b) => a - b), breit = sp[Math.floor(sp.length * 0.92)] - sp[Math.floor(sp.length * 0.08)], ab = (p.voll || hrc(p.st, 20)) - (p.hart || hrc(p.st, 20)), h = Math.max(12, hrc(p.st, mi) - ab), m = [];
      let g = 1; const mitte = (ziel[0] + ziel[1]) / 2, halb = Math.max(9, (ziel[1] - ziel[0]) / 2), d = Math.max(0, Math.abs(mi - mitte) - halb); g -= d / 55; g -= Math.max(0, breit - 28) / 130;
      if (Stahl.STAHL[p.st].haert && breit > 48) m.push({ id: 'fleckig', wert: `Schneide zwischen ${Math.round(sp[2])} und ${Math.round(sp[sp.length - 3])} °C` });
      setTimeout(() => api.fertig({ werte: [['Farbe an der Schneide', `${anlassname(mi)}, ${Math.round(mi)} °C`], ['Härte', `${Math.round(h)} HRC`]], m, g: enge(g, 0, 1), Tan: mi, hrc: h }), 500);
    };
    api.info(`Halt das Eisen auf den heißen Block, die Farben wandern ${p.art === 'klinge' ? 'vom Rücken zur Schneide' : 'zur Schneide rechts'}. Verlangt sind ${p.soll[0]} bis ${p.soll[1]} HRC, der Stahl ist ${STAHL[p.st].n}.`);
    api.knoepfe([['Ins Wasser', schluss, 'haupt']]);
    return {
      stand: () => ({ ziel, an, bx, K: K.map((k) => T[k]), M: K.map((k) => M[k]), x0, y: api.H * 0.62 }), schluss,
      ab(q) { an = true; bx = q[0]; }, zug(q) { bx = q[0]; }, auf() { an = false; },
      zeichne(c, dt, t, H) {
        const rauf = Math.min(16, H * 0.3 / ny), hh = rauf * ny, y1 = H * 0.6, y0 = y1 - hh; tZ += dt;
        if (!aus) for (let k = 0; k < 3; k++) {
          const d = dt / 3, A = T.slice();
          for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { if (!drin(i, j)) continue; const o = i + j * nx, v = A[o]; let q = 0; if (i && drin(i - 1, j)) q += A[o - 1] - v; if (i < nx - 1 && drin(i + 1, j)) q += A[o + 1] - v; if (j && drin(i, j - 1)) q += A[o - nx] - v; if (j < ny - 1) q += A[o + nx] - v; let n = v + q * d * (p.art === 'klinge' ? 7 : 13) - (v - 20) * d * 0.012; if (an && j === ny - 1 && Math.abs((i + 0.5) * bw + x0 - bx) < 40) n += (470 - v) * d * 1.5; T[o] = n; if (n > M[o]) M[o] = n; }
        }
        kasten(c, -900, 0, 2200, H, '#39426a'); kasten(c, -900, y1 + 74, 2200, H, '#7a4e33'); kasten(c, -900, y1 + 74, 2200, 7, '#a5714a');
        for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) if (drin(i, j)) { c.fillStyle = anlass(M[i + j * nx]); c.fillRect(x0 + i * bw - 0.3, y0 + j * rauf - 0.3, bw + 0.7, rauf + 0.7); }
        if (p.art === 'klinge') { kasten(c, -80, y1 - hh * 0.52, 100, hh * 0.42, '#8d94a6'); c.beginPath(); for (let i = 0; i <= 40; i++) { const k = i / 40 * nx; c.lineTo(x0 + k * bw, y0 + Math.max(0, (k - 33) / 11) ** 2 * ny * 0.7 * rauf); } c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke(); text(c, 'Schneide', 24, y0 - 13, 14, F.kreide); } else { kasten(c, -80, y0, 100, hh, '#7a8194'); kasten(c, x0 + 320 - 3, y0, 3, hh, '#fff'); text(c, 'Schneide', 340, y0 - 13, 14, F.kreide, 'right'); }
        const by = y1 + (an ? 0 : 16); kasten(c, bx - 42, by, 84, 54, glut(760), 4); kasten(c, bx - 42, by, 84, 9, glut(850), 3); c.save(); const g = c.createRadialGradient(bx, by + 24, 6, bx, by + 24, 84); g.addColorStop(0, 'rgba(255,110,40,.3)'); g.addColorStop(1, 'rgba(255,90,30,0)'); c.fillStyle = g; c.fillRect(bx - 90, by - 60, 180, 170); c.restore();
        // Farbtafel ohne Zahlen: welche Farbe welche Härte gibt, steht im Handbuch
        const F0 = [205, 216, 232, 254, 264, 277, 293, 332, 371]; F0.forEach((x, i) => kasten(c, 20 + i * 35.5, 16, 34, 20, anlass(x))); text(c, 'kälter', 20, 48, 13, F.leise); text(c, 'heißer', 340, 48, 13, F.leise, 'right'); fl.mal(c, dt);
      },
    };
  };

  // ---------- Feuerschweißen ----------
  /** p: { st, was, dick: [oben, unten], gas, pyro } */
  SPIELE.schweissen = (p, api) => {
    const S = STAHL[p.st], von = S.brenn - 135, N = 11, f = feuerstelle(p.gas, S.brenn - 45), D = p.dick || [8, 12], fl = staub();
    let T = [20, 20], phase = 'feuer', oben = true, borax = 0, zunder = 0, burn = 0, aus = false, hub = 40, hx = 180, Z = Array.from({ length: N }, () => ({ fest: 0, dreck: 0 })), n = 0, tA = 0, sag = '';
    const X = (i) => 70 + i * 22;
    const knoepfe = () => api.knoepfe(phase === 'feuer' ? [...(p.gas ? [] : [balgknopf(f)]), ['Wenden', () => { oben = !oben; Ton.klong(); }], ['Borax streuen', () => { const a = Math.min(...T); if (a < 650) { sag = 'Das Borax rieselt herunter, noch haftet nichts.'; Ton.dumpf(); } else { borax = Math.min(1, borax + (a < 1150 ? 1 : 0.45)); sag = 'Das Borax schmilzt zu Glas und deckt die Fuge ab.'; Ton.zisch(); fl.neu(180, api.H * 0.5, 14, '#f3f6ff', 0.6); } info(); }], ['Zum Amboss', () => { phase = 'amboss'; f.blas = false; Ton.rausch(0); knoepfe(); info(); }, 'haupt']] : [['Fertig', () => schluss(), 'haupt']]);
    const info = () => api.info(phase === 'feuer' ? `${sag || `${p.was || 'Zwei Enden sollen eins werden.'} Beide Teile müssen fast weiß sein und nass glänzen.`} Was unten in der Glut liegt, wird schneller heiß.` : 'Schnell: Schlag die Fuge zu. Was zwischen den Teilen sitzt, muss hinaus können.');
    const schluss = () => {
      if (aus) return; aus = true; Ton.rausch(0);
      const fest = Z.filter((z) => z.fest).length / N, dreck = Z.filter((z) => z.fest && z.dreck).length / N, m = [];
      if (fest < 0.85) m.push({ id: 'naht_offen', wert: `${Math.round(fest * 100)} % der Fuge sind verschweißt` });
      if (dreck > 0.15) m.push({ id: 'schlacke', wert: `auf ${Math.round(dreck * 100)} % der Fuge` });
      if (burn > 0.8) m.push({ id: 'verbrannt', wert: `über ${S.brenn} °C gewesen` });
      api.fertig({ werte: [['Verschweißt', `${Math.round(fest * 100)} %`], ['Schläge', n]], m, g: enge(fest - dreck * 0.7 - Math.min(0.5, burn * 0.3), 0, 1) });
    };
    knoepfe(); info();
    return {
      stand: () => ({ phase, T: [...T], von, brenn: S.brenn, borax, oben, N, x: Z.map((_, i) => X(i)), fest: Z.map((z) => z.fest) }), schluss,
      ab(q) {
        if (phase !== 'amboss' || aus) return; hx = q[0]; hub = 0; n++; const a = Math.min(...T), k = Math.round((hx - 70) / 22); Ton.schlag(a); ruck(24); fl.neu(hx, api.H * 0.5, 14, a > 1100 ? '#fff0b8' : '#ff8a3c', 1.8);
        const vor = Z.map((z) => z.fest);
        for (let i = k - 1; i <= k + 1; i++) { const z = Z[i]; if (!z || z.fest || a < von - 70) continue; const li = vor.slice(0, i).some((x) => x), re = vor.slice(i + 1).some((x) => x); z.fest = 1; z.dreck = (li && re) || (!borax && zunder > 0.3) ? 1 : 0; }
        if (Z.every((z) => z.fest)) setTimeout(schluss, 500);
      },
      zeichne(c, dt, t, H) {
        kasten(c, -900, 0, 2200, H, '#343c62'); const y = H * 0.52;
        if (phase === 'feuer') {
          f.lauf(dt); T = T.map((x, i) => { const unten = (i === 0) !== oben, F2 = f.T * (unten ? 1.02 : 0.93); return F2 > x ? x + (F2 - x) * dt * (unten ? 3.4 : 2.1) / D[i] * enge((F2 / 900) ** 2, 0.5, 3) * 0.42 : x + (F2 - x) * dt * 0.1; });
          if (Math.min(...T) > 900 && borax < 0.5) zunder += dt * 0.12; if (Math.max(...T) > S.brenn) { burn += dt; fl.neu(rnd(120, 240), y - 20, 3, '#fff', 2.4); }
          esse(c, 90, H, f.T, t); 
        } else { tA += dt; T = T.map((x, i) => x - dt * (24 + 160 / D[i])); kasten(c, -900, 60, 2200, y, '#3b446e'); amboss(c, y + 22, H); }
        const teil = (i, oberes) => { const hh = D[i] * 2.2, yy = oberes ? y - hh : y, l = i ? [[-60, yy], [312, yy], [298, yy + hh], [-60, yy + hh]] : [[420, yy], [60, yy], [48, yy + hh], [420, yy + hh]]; flaeche(c, l, glut(T[i])); linie(c, [l[0], l[1]], 'rgba(255,255,255,.3)', 2); if (borax && T[i] > 750) { c.save(); c.globalAlpha = 0.45 + 0.2 * Math.sin(t * 9 + i); linie(c, [[70, oberes ? yy + hh - 2 : yy + 2], [290, oberes ? yy + hh - 2 : yy + 2]], '#fff7d8', 4); c.restore(); } };
        teil(1, !oben); teil(0, oben);
        if (phase === 'amboss') { Z.forEach((z, i) => { if (!z.fest) kasten(c, X(i) - 10, y - 1.5, 20, 3, '#2b1b2b'); }); hub += (46 - hub) * Math.min(1, dt * 11); hammerbild(c, hx, y - D[oben ? 0 : 1] * 2.2, 'bahn', hub); } else flammen(c, y + 44, f.T, t);
        fl.mal(c, dt); thermo(c, T[oben ? 0 : 1], p.pyro, 10, 10); text(c, 'oben', p.pyro ? 168 : 130, 24, 14, F.leise); thermo(c, T[oben ? 1 : 0], p.pyro, 10, 42); text(c, 'unten', p.pyro ? 168 : 130, 56, 14, F.leise);
      },
    };
  };
})();
