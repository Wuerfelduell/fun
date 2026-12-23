/* Handgriffe Oberfläche und Einbau: schleifen, ölen, lackieren, Türen einstellen, Zarge setzen, ausrichten, furnieren, verklotzen, Schublade einpassen, Treppe rechnen. */
(() => {
  const { SPIELE, Ton, ruck, enge, rnd, ri, misch, zahl } = Hand;
  const { F, text, kasten, linie, kreis, flaeche, anzeige, libelle, staub } = Hand.zeichen;
  const { brett } = Holz;
  const bank = Hand.bank;
  let ort = [0, 0];

  // ---------- Schleifen ----------
  /** p: { art, ziel: letzte Körnung, furnier: true, maschine } */
  SPIELE.schleif = (p, api) => {
    const NX = 9, NY = 11, KORN = { 80: [0.6, 1.2], 120: [0.4, 0.72], 180: [0.22, 0.46], 240: [0.12, 0.27] };
    const rau = Array(NX * NY).fill(0).map(() => (p.furnier ? rnd(0.5, 0.64) : rnd(0.85, 1.05))), ab = Array(NX * NY).fill(0);
    let korn = 0, quer = 0, laengs = 0, licht = false, da = null, laut = 0, st = staub();
    const X0 = 26, Y0 = 20, B = 308 / NX, hh = () => (api.H - 40) / NY, R = p.maschine ? 60 : 46;
    const knoepfe = () => api.knoepfe([...[80, 120, 180, 240].map((k) => [String(k), () => { korn = k; Ton.raste(); knoepfe(); }, korn === k ? 'an' : 'hell']), ['Streiflicht', () => { licht = !licht; knoepfe(); }, licht ? 'an' : 'hell'], ['Fertig', schluss, 'haupt']]);
    const schluss = () => {
      const m = [], soll = KORN[p.ziel][0] + 0.09, r = rau.filter((v) => v > soll + 0.06).length / rau.length, q = quer / Math.max(1, quer + laengs), max = Math.max(...ab);
      if (r > 0.16) m.push({ id: 'rau', wert: `${Math.round(r * 100)} % der Fläche mit Riefen` });
      if (!p.maschine && q > 0.42) m.push({ id: 'querschliff', wert: `${Math.round(q * 100)} % quer geschliffen` });
      if (p.furnier && max > 0.62) m.push({ id: 'durchschliff', wert: 'Trägerplatte schaut durch' });
      api.fertig({ werte: [['Geschliffen', r < 0.16 ? `glatt bis Körnung ${p.ziel}` : 'noch nicht gleichmäßig']], m, g: enge(1 - r * 0.8 - (!p.maschine && q > 0.42 ? 0.25 : 0) - (p.furnier && max > 0.62 ? 0.5 : 0), 0, 1) });
    };
    api.info(`${p.was || ''} Körnung wählen und reiben. Die Fasern laufen von oben nach unten.${p.furnier ? ' Das Furnier ist 0,6 mm dick.' : ''}`); knoepfe();
    return {
      stand: () => ({ rau, korn, X0, Y0, B, hh: hh(), NX, NY, ab }), schluss,
      ab(q) { da = q; if (!korn) { api.info('Es ist noch kein Papier eingespannt.'); Ton.nein(); } }, auf() { da = null; },
      zug(q, d) {
        da = q; if (!korn) return;
        const w = Math.min(45, Math.hypot(...d)), [bod, greift] = KORN[korn]; quer += Math.abs(d[0]); laengs += Math.abs(d[1]); laut = 0.08; Ton.rausch(1200 + korn * 9, 0.045);
        if (Math.random() < 0.3) st.neu(q[0], q[1], 1, 'rgba(240,214,166,.8)', 0.6);
        for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
          const n = j * NX + i, e = Math.hypot(X0 + (i + 0.5) * B - q[0], Y0 + (j + 0.5) * hh() - q[1]); if (e > R) continue;
          const k = w * 0.0055 * (1 - e / R * 0.5) * (p.maschine ? 1.7 : 1);
          // Feines Papier schleift tiefe Riefen kaum weg, es glättet nur die Spitzen
          const kraft = rau[n] > greift ? 0.1 : 1;
          if (rau[n] > bod) rau[n] = Math.max(bod, rau[n] - k * kraft * (rau[n] - bod + 0.12) * 1.5);
          ab[n] += k * (korn === 80 ? 0.16 : korn === 120 ? 0.09 : 0.045);
        }
      },
      zeichne(c, dt, t, H) {
        if (laut > 0) { laut -= dt; if (laut <= 0) Ton.rausch(0); }
        bank(c, H);
        brett(c, X0, Y0, 308, H - 40, p.art || 'buche', 5, true);
        for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
          const n = j * NX + i, x = X0 + i * B, y = Y0 + j * hh(), v = rau[n];
          if (p.furnier && ab[n] > 0.62) kasten(c, x, y, B + 0.5, hh() + 0.5, '#c9b48e');
          const l = licht ? 5 : 2; for (let k = 0; k < l; k++) { const s = Holz.streu(n * 7 + k); linie(c, [[x + s * B, y + 2], [x + s * B + (licht ? 5 : 2), y + hh() - 2]], `rgba(${licht ? '40,18,4' : '90,54,24'},${Math.max(0, v - 0.12) * (licht ? 0.75 : 0.28)})`, licht ? 2.4 : 1.4); }
          if (licht) kasten(c, x, y, B + 0.5, hh() + 0.5, `rgba(255,240,190,${0.05 + (1 - Math.min(1, v)) * 0.22})`);
        }
        if (licht) { const g = c.createLinearGradient(X0, 0, X0 + 308, 0); g.addColorStop(0, 'rgba(255,238,170,.35)'); g.addColorStop(1, 'rgba(30,16,4,.42)'); c.fillStyle = g; c.fillRect(X0, Y0, 308, H - 40); }
        st.mal(c, dt);
        if (da) { if (p.maschine) { kreis(c, da[0], da[1], 52, '#2d3437'); kreis(c, da[0], da[1], 34, F.griff); } else { kasten(c, da[0] - 40, da[1] - 24, 80, 48, '#b98a55', 5); kasten(c, da[0] - 40, da[1] + 16, 80, 8, '#8d2f1c', 2); text(c, String(korn || ''), da[0], da[1] - 2, 18, '#4a2f1c', 'center', 1); } }
      },
    };
  };

  // ---------- Öl und Lack ----------
  /** p: { art, gut: [Mittel], ess: Text, spritze } */
  SPIELE.oberfl = (p, api) => {
    const NX = 11, NY = 13, m0 = new Float32Array(NX * NY), MITTEL = [['hartoel', 'Hartöl', 'zieht ein, lässt sich flicken'], ['speise', 'Lebensmittelechtes Öl', 'für Bretter und Schüsseln'], ['lack', 'Klarlack', 'dichte, harte Schicht'], ['lasur', 'Wetterschutzlasur', 'für draußen']];
    let mittel = null, phase = 0, warte = 0, da = null, nass = 0; const X0 = 24, Y0 = 18, B = 312 / NX, hh = () => (api.H - 36) / NY, oel = () => mittel === 'hartoel' || mittel === 'speise';
    const messen = () => ({ leer: [...m0].filter((v) => v < 0.35).length / m0.length, voll: [...m0].filter((v) => v > (oel() ? 0.75 : 2.3)).length / m0.length });
    let luecke = 0;
    const schluss = (lappen) => {
      mittel = mittel || p.gut[0];
      const m = [], e = messen(), leer = oel() && phase ? luecke : e.leer;
      if (!p.gut.includes(mittel)) m.push({ id: 'mittel', wert: MITTEL.find((x) => x[0] === mittel)[1] });
      if (leer > 0.08) m.push({ id: 'flecken', wert: `${Math.round(leer * 100)} % der Fläche ausgelassen` });
      if (oel() && e.voll > 0.12) m.push({ id: 'klebrig', wert: `${Math.round(e.voll * 100)} % der Fläche mit stehendem Öl` });
      if (!oel() && e.voll > 0.07) m.push({ id: 'laeufer', wert: `an ${Math.max(1, Math.round(e.voll * 20))} Stellen` });
      if (lappen === 'eimer') m.push({ id: 'lappen', wert: 'zusammengeknüllt im Eimer' });
      api.fertig({ werte: [['Oberfläche', MITTEL.find((x) => x[0] === mittel)[1]]], m, mittel, g: enge(1 - leer - e.voll - (p.gut.includes(mittel) ? 0 : 0.4), 0, 1) });
    };
    const lappen = () => api.frage('Die Lappen sind nass vom Öl.', [{ id: 'l', name: 'Wohin damit?', opt: [['eimer', 'Zusammenknüllen, in den Müll'], ['flach', 'Einzeln ausgebreitet draußen trocknen lassen'], ['dose', 'In eine Blechdose mit Wasser und Deckel']] }], (a) => schluss(a.l), 'Feierabend');
    const knoepfe = () => {
      if (!oel()) return api.knoepfe([['Fertig, trocknen lassen', schluss, 'haupt']]);
      if (!phase) return api.knoepfe([['Eine Viertelstunde warten', () => { luecke = messen().leer; phase = 1; warte = 1; Ton.raste(); knoepfe(); api.info('Das Holz hat genommen, was es braucht. Jetzt hast du einen trockenen Lappen in der Hand.'); }, 'haupt'], ['Fertig', lappen, 'hell']]);
      api.knoepfe([['Fertig', lappen, 'haupt']]);
    };
    api.frage(p.ess || '', [{ id: 'm', name: 'Womit?', opt: MITTEL }], (a) => { mittel = a.m; api.info(oel() ? 'Satt auftragen, mit dem Lappen über die ganze Fläche.' : p.spritze ? 'Gleichmäßige Bahnen ziehen, die sich etwas überlappen. Wer stehen bleibt, bekommt Läufer.' : 'Mit dem Pinsel gleichmäßig verteilen, nicht zu dick.'); knoepfe(); });
    return {
      stand: () => ({ m0, phase, X0, Y0, B, hh: hh(), NX, NY, mittel }), schluss: () => schluss('flach'),
      ab(q) { da = q; }, auf() { da = null; },
      zug(q, d) { da = q; if (!mittel) return; nass = Math.hypot(...d); if (oel()) wisch(q, Math.min(0.4, nass * 0.012) * (phase ? -1 : 1), 40); else if (!p.spritze) wisch(q, Math.min(0.35, nass * 0.0085), 32); if (Math.random() < 0.15) Ton.ton(phase ? 500 : 260, 0.05, 'sine', 0.025); },
      zeichne(c, dt, t, H) {
        if (da && mittel && !oel() && p.spritze) { wisch(da, dt * 3.1, 44); Ton.rausch(4200, 0.04); } else if (p.spritze) Ton.rausch(0);
        bank(c, H); brett(c, X0, Y0, 312, H - 36, p.art || 'buche', 5, true);
        for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
          const v = m0[j * NX + i]; if (v < 0.03 && !phase) continue; const x = X0 + i * B, y = Y0 + j * hh();
          const zieh = phase ? 0.3 : 0; if (oel()) { kasten(c, x, y, B + 0.6, hh() + 0.6, `rgba(150,82,20,${Math.min(0.34, v * 0.3 + zieh)})`); if (v > 0.75) kasten(c, x + 3, y + 3, B - 7, 4, `rgba(255,250,220,${Math.min(0.55, v * 0.3)})`, 2); } else { kasten(c, x, y, B + 0.6, hh() + 0.6, `rgba(255,252,236,${Math.min(0.26, v * 0.13)})`); if (v > 2.3) { kasten(c, x + 8, y, 7, hh() * 1.8, 'rgba(255,255,245,.7)', 4); } }
        }
        if (da) { if (p.spritze && mittel && !oel()) { c.globalAlpha = 0.25; kreis(c, da[0], da[1], 40, '#fff'); c.globalAlpha = 1; kasten(c, da[0] - 12, da[1] + 40, 24, 50, F.stahlD, 5); kasten(c, da[0] - 5, da[1] + 28, 10, 14, F.stahl); } else if (oel()) { c.beginPath(); for (let k = 0; k < 9; k++) { const w = k / 9 * 6.283, r = 27 + 7 * Math.sin(k * 2.4); c.lineTo(da[0] + Math.cos(w) * r, da[1] + Math.sin(w) * r); } c.closePath(); c.fillStyle = phase ? '#f4f1e6' : '#d9a65e'; c.fill(); } else { kasten(c, da[0] - 21, da[1] - 14, 42, 26, '#e9dcc0', 3); kasten(c, da[0] - 21, da[1] + 8, 42, 14, F.stahl); kasten(c, da[0] - 9, da[1] + 22, 18, 72, F.griff, 7); } }
        text(c, 'Fasern laufen von oben nach unten', 180, H - 9, 13, F.hell, 'center');
      },
    };
    function wisch(q, k, R) { for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const e = Math.hypot(X0 + (i + 0.5) * B - q[0], Y0 + (j + 0.5) * hh() - q[1]); if (e < R) { const n = j * NX + i; m0[n] = enge(m0[n] + k * (1 - e / R * 0.6), 0, 3.2); } } }
  };

  // ---------- Schranktür einstellen ----------
  /** Zwei Topfbänder mit je drei Schrauben. Fugen in mm. p: { art, farbe } */
  SPIELE.einstellen = (p, api) => {
    const S = [['seite', 'Seite'], ['tiefe', 'Tiefe'], ['hoehe', 'Höhe']], W = [0, 1].map(() => ({ seite: rnd(-2.6, 2.6), tiefe: rnd(-1.6, 1.8) })); let hoehe = rnd(-2.5, 2.5), wahl = [0, 'seite'], wink = null, dreh = 0, mess = false;
    if (Math.abs(W[0].seite - W[1].seite) < 1) W[0].seite = -W[1].seite;
    const fugen = () => ({ lo: 3 + W[0].seite, lu: 3 + W[1].seite, ro: 3 - W[0].seite, ru: 3 - W[1].seite, o: 3 - hoehe, u: 3 + hoehe, to: W[0].tiefe, tu: W[1].tiefe });
    const M = () => [282, api.H - 82];
    const schluss = () => {
      const f = fugen(), m = [], sp = Math.max(...[f.lo, f.lu, f.ro, f.ru, f.o, f.u].map((v) => Math.abs(v - 3))), ti = Math.max(Math.abs(f.to), Math.abs(f.tu));
      if (sp > 0.8) m.push({ id: 'fugenbild', wert: `Fugen zwischen ${zahl(Math.min(f.lo, f.lu, f.ro, f.ru, f.o, f.u))} und ${zahl(Math.max(f.lo, f.lu, f.ro, f.ru, f.o, f.u))} mm` });
      if (ti > 0.7) m.push({ id: 'tuertiefe', wert: `steht ${zahl(ti)} mm vor oder zurück` });
      api.fertig({ werte: [['Fugen', `${zahl(3 - sp)} bis ${zahl(3 + sp)} mm`]], m, g: enge(1 - Math.max(0, sp - 0.4) * 0.2 - Math.max(0, ti - 0.3) * 0.2, 0, 1) });
    };
    const knoepfe = () => api.knoepfe([[mess ? 'Messkeil weg' : 'Mit Messkeil messen', () => { mess = !mess; knoepfe(); }, mess ? 'an' : 'hell'], ['Fertig', schluss, 'haupt']]);
    api.info('Schraube am Band antippen und unten rechts am Schraubenkopf im Kreis drehen. Alle Fugen sollen 3 mm haben. Sie sind stark vergrößert.'); knoepfe();
    const orte = () => [0, 1].flatMap((b) => S.slice(0, 3).map(([id], i) => [b, id, 30 + i * 50, api.H - (b ? 62 : 146)]));
    return {
      stand: () => ({ W, hoehe, wahl, M: M(), orte: orte(), fugen: fugen() }), schluss,
      ab(q) { const o = orte().find((e) => Math.hypot(q[0] - e[2], q[1] - e[3]) < 25); if (o) { wahl = [o[0], o[1]]; Ton.raste(); wink = null; return; } const m = M(); wink = Math.hypot(q[0] - m[0], q[1] - m[1]) < 95 ? Math.atan2(q[1] - m[1], q[0] - m[0]) : null; },
      zug(q) { if (wink === null) return; const m = M(), w = Math.atan2(q[1] - m[1], q[0] - m[0]); let d = w - wink; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; wink = w; const v = Math.floor(dreh / 0.4); dreh += d; if (Math.floor(dreh / 0.4) !== v) Ton.raste(); const k = d * 0.3; if (wahl[1] === 'hoehe') hoehe = enge(hoehe + k, -4, 4); else W[wahl[0]][wahl[1]] = enge(W[wahl[0]][wahl[1]] + k, -4, 4); },
      auf() { wink = null; },
      zeichne(c, dt, t, H) {
        kasten(c, -900, 0, 2200, H, '#dfe5dc');
        const f = fugen(), k = 3.6, x0 = 64, x1 = 236, y0 = 22, y1 = H - 216;
        kasten(c, x0 - 34, y0 - 14, x1 - x0 + 68, y1 - y0 + 28, '#1b2a26', 3);
        brett(c, x0 - 70, y0, 70, y1 - y0, p.art || 'buche', 6, true); brett(c, x1, y0, 70, y1 - y0, p.art || 'buche', 7, true); brett(c, x0 - 70, y0 - 22, 306, 22, p.art || 'buche', 2); brett(c, x0 - 70, y1, 306, 22, p.art || 'buche', 3);
        const e = [[x0 + f.lo * k, y0 + f.o * k], [x1 - f.ro * k, y0 + f.o * k], [x1 - f.ru * k, y1 - f.u * k], [x0 + f.lu * k, y1 - f.u * k]];
        c.save(); c.beginPath(); e.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.clip(); brett(c, x0, y0, x1 - x0, y1 - y0, p.art || 'buche', 4, true); kasten(c, x0, y0, x1 - x0, y1 - y0, 'rgba(120,60,20,.12)'); c.restore();
        kreis(c, e[1][0] - 14, (y0 + y1) / 2, 7, F.nacht);
        // Seitenblick auf die Tiefe
        kasten(c, 318, y0, 16, y1 - y0, '#b9a27e'); flaeche(c, [[334 + 3 + f.to * 4, y0], [345 + 3 + f.to * 4, y0], [345 + 3 + f.tu * 4, y1], [334 + 3 + f.tu * 4, y1]], '#8e5b2f'); linie(c, [[348, y0 - 8], [348, y1 + 8]], '#b8321a', 1.3, [5, 4]); text(c, 'seitlich', 332, 10, 12.5, '#17332c', 'center', 1);
        if (mess) [[x0 + 16, y0 + 44, f.lo], [x0 + 16, y1 - 44, f.lu], [x1 - 20, y0 + 44, f.ro], [x1 - 20, y1 - 44, f.ru], [(x0 + x1) / 2, y0 + 18, f.o], [(x0 + x1) / 2, y1 - 18, f.u]].forEach(([x, y, v]) => { kasten(c, x - 17, y - 11, 38, 22, F.nacht, 5); text(c, zahl(v), x + 2, y + 1, 15, F.gelb, 'center', 1); });
        kasten(c, -900, H - 188, 2200, 190, F.tafel);
        orte().forEach(([b, id, x, y], i) => { const an = wahl[0] === b && wahl[1] === id; kreis(c, x, y, 20, an ? F.gelb : F.stahlD); kreis(c, x, y, 15, F.stahl); const w = an ? dreh : b + i; linie(c, [[x - Math.cos(w) * 9, y - Math.sin(w) * 9], [x + Math.cos(w) * 9, y + Math.sin(w) * 9]], '#333', 3); linie(c, [[x + Math.sin(w) * 9, y - Math.cos(w) * 9], [x - Math.sin(w) * 9, y + Math.cos(w) * 9]], '#333', 3); text(c, S[i % 3][1], x, y + 29, 12.5, F.hell, 'center'); });
        text(c, 'oberes Band', 10, H - 176, 12.5, F.leise); text(c, 'unteres Band', 10, H - 93, 12.5, F.leise);
        const m = M(); kreis(c, m[0], m[1], 62, F.stahlD); kreis(c, m[0], m[1], 54, F.stahl); for (let q = 0; q < 2; q++) { const w = dreh + q * Math.PI / 2; linie(c, [[m[0] - Math.cos(w) * 34, m[1] - Math.sin(w) * 34], [m[0] + Math.cos(w) * 34, m[1] + Math.sin(w) * 34]], '#33393c', 10); }
        text(c, `${wahl[0] ? 'unten' : 'oben'}, ${S.find((s) => s[0] === wahl[1])[1]}`, m[0], m[1] + 73, 13, F.hell, 'center', 1);
      },
    };
  };

  // ---------- Zarge setzen und ausschäumen ----------
  /** p: { art, breite: lichte Breite mm } vier Keilpaare, danach Schaum */
  SPIELE.zarge = (p, api) => {
    const k = [rnd(3, 13), rnd(3, 13), rnd(3, 13), rnd(3, 13)]; let wer = null, phase = 0, spreiz = false, mess = null, halt = false, laut = 0; const NF = 14, schaum = [Array(NF).fill(0), Array(NF).fill(0)];
    if (Math.abs(k[0] - k[1]) < 3) k[0] = k[1] > 8 ? 3 : 13;
    // k: Fuge zwischen Mauer und Zarge in mm, links oben, links unten, rechts oben, rechts unten
    const breite = (u) => p.breite + 16 - (u ? k[1] + k[3] : k[0] + k[2]);
    const x0 = 44, x1 = 316, PXK = 2.6, Y0 = 56, Y1 = () => api.H - 34;
    const orte = () => [[x0, Y0 + 40], [x0, Y1() - 40], [x1, Y0 + 40], [x1, Y1() - 40]];
    const zeige = () => {
      if (!phase) { api.info('Keile antippen und ziehen: zur Mauer hin wird die Fuge enger, zur Tür hin weiter.'); api.knoepfe([['Lichte Breite messen', () => { mess = [breite(0), breite(1)]; Ton.raste(); }], ['Zarge steht', () => { phase = 1; mess = null; Ton.klong(); zeige(); }, 'haupt']]); } else { api.info('Finger auf die Fuge halten und langsam entlangfahren. Schaum geht noch kräftig auf.'); api.knoepfe([[spreiz ? 'Türspreizen sitzen' : 'Türspreizen einsetzen', () => { spreiz = !spreiz; Ton.klopf(); zeige(); }, spreiz ? 'an' : 'hell'], ['Aushärten lassen', schluss, 'haupt']]); }
    };
    const schluss = () => {
      const m = [], ll = Math.abs(k[0] - k[1]), lr = Math.abs(k[2] - k[3]), w = [breite(0), breite(1)], al = schaum.flat(), leer = al.filter((v) => v < 0.25).length / al.length, voll = al.filter((v) => v > 0.85).length / al.length;
      if (Math.max(ll, lr) > 1.5) m.push({ id: 'zargelot', wert: `${zahl(Math.max(ll, lr))} mm aus dem Lot` });
      if (Math.max(...w.map((v) => Math.abs(v - p.breite))) > 1.6) m.push({ id: 'zargeweit', wert: `${zahl(w[0], 0)} und ${zahl(w[1], 0)} mm statt ${p.breite} mm` });
      if (!spreiz || voll > 0.5) m.push({ id: 'bauch', wert: spreiz ? 'Fuge ganz vollgeschäumt' : 'ohne Türspreizen geschäumt' });
      if (leer > 0.25) m.push({ id: 'schaumleer', wert: `${Math.round(leer * 100)} % der Fuge hohl` });
      api.fertig({ werte: [['Zarge', `Lot ${zahl(ll)} und ${zahl(lr)} mm, lichte Breite ${zahl(w[0], 0)} mm`]], m, g: enge(1 - m.length * 0.25, 0, 1) });
    };
    zeige();
    return {
      stand: () => ({ k, orte: orte(), phase, spreiz, schaum, Y0, Y1: Y1(), x0, x1, NF }), schluss,
      ab(q) { if (!phase) wer = orte().findIndex(([x, y]) => Math.hypot(q[0] - x, (q[1] - y) * 0.8) < 46); else { halt = true; ort = q; } },
      zug(q, d) { if (!phase) { if (wer === null || wer < 0) return; k[wer] = enge(k[wer] + d[0] * (wer < 2 ? 1 : -1) * 0.09, 0.5, 15); Ton.raste(); mess = null; } else ort = q; }, auf() { wer = null; halt = false; Ton.rausch(0); },
      zeichne(c, dt, t, H) {
        if (halt && phase) { const s = ort[0] < 180 ? 0 : 1, i = Math.floor((ort[1] - Y0) / (Y1() - Y0) * NF); if (i >= 0 && i < NF && Math.abs(ort[0] - (s ? x1 : x0)) < 46) { schaum[s][i] = Math.min(1.2, schaum[s][i] + dt * 2.1); Ton.rausch(3000, 0.05); } }
        kasten(c, -900, 0, 2200, H, '#e4e0d4'); for (let y = 0; y < H; y += 26) for (let i = -12; i < 22; i++) { c.strokeStyle = 'rgba(150,140,120,.28)'; c.lineWidth = 1; c.strokeRect(i * 60 + (y / 26 % 2) * 30, y, 60, 26); }
        const a = (w) => x0 - 6 + k[w] * PXK, b = (w) => x1 + 6 - k[w] * PXK, y0 = Y0, y1 = Y1();
        kasten(c, x0 - 8, 26, x1 - x0 + 16, H, '#8fb7b0'); kasten(c, x0 - 8, H - 34, x1 - x0 + 16, 40, '#a37a4a');
        if (phase) schaum.forEach((l, s) => l.forEach((v, i) => { if (v > 0.03) for (let q = 0; q < 2; q++) kreis(c, (s ? x1 + 2 : x0 - 2) + (q ? 3 : -3), y0 + (i + 0.25 + q * 0.5) * (y1 - y0) / NF, 4 + Math.min(1, v) * 8, '#efe0a0'); }));
        const T = 17; flaeche(c, [[a(0), y0], [a(0) + T, y0], [a(1) + T, y1], [a(1), y1]], '#c98f55'); flaeche(c, [[b(2) - T, y0], [b(2), y0], [b(3), y1], [b(3) - T, y1]], '#c98f55'); flaeche(c, [[a(0), y0 - 17], [b(2), y0 - 17], [b(2), y0], [a(0), y0]], '#b67d45');
        orte().forEach(([x, y], i) => { const l = i < 2; flaeche(c, l ? [[x - 8, y - 11], [a(i) + 2, y - 5], [a(i) + 2, y + 9], [x - 8, y + 4]] : [[x + 8, y - 11], [b(i) - 2, y - 5], [b(i) - 2, y + 9], [x + 8, y + 4]], i === wer ? F.gelb : '#e7c07e'); kasten(c, l ? x - 32 : x + 8, y - 11, 24, 16, i === wer ? F.gelb : '#e7c07e', 2); });
        if (spreiz) [0.2, 0.55, 0.88].forEach((u) => { const y = y0 + (y1 - y0) * u; kasten(c, a(0) + T, y, b(2) - a(0) - 2 * T, 9, F.griff, 2); });
        libelle(c, a(0) + T + 24, (y0 + y1) / 2, 104, (k[0] - k[1]) / 3, 1, true); libelle(c, b(2) - T - 24, (y0 + y1) / 2, 104, -(k[2] - k[3]) / 3, 1, true);
        kasten(c, 128, y0 + 18, 104, 30, F.nacht, 6); text(c, `soll ${p.breite} mm`, 180, y0 + 34, 14.5, F.hell, 'center', 1);
        if (mess) [[y0 + 66, 0], [y1 - 46, 1]].forEach(([y, i]) => { linie(c, [[a(i) + T, y], [b(2 + i) - T, y]], '#b8321a', 2); kasten(c, 146, y - 13, 68, 26, '#b8321a', 5); text(c, `${zahl(mess[i], 1)}`, 180, y + 1, 16, '#fff', 'center', 1); });
      },
    };
  };


  // ---------- Unterschränke ausrichten ----------
  SPIELE.waage = (p, api) => {
    const N = p.n || 3, f = Array(N * 2).fill(0).map(() => rnd(-7, 5)); let wer = null, zeile = 0, mess = false; const B = 332 / N, Y = () => api.H * 0.24;
    const knoepfe = () => api.knoepfe([['Wasserwaage weiter', () => { zeile = (zeile + 1) % (N + 1); Ton.raste(); knoepfe(); }], ['Schnur', () => { mess = !mess; knoepfe(); }, mess ? 'an' : 'hell'], ['Schränke verschrauben', schluss, 'haupt']]);
    const lage = () => (zeile < N ? [f[zeile * 2], f[zeile * 2 + 1], zeile * B, B] : [f[0], f[N * 2 - 1], 0, 332]);
    const schluss = () => { const m = [], ma = Math.max(...f), mi = Math.min(...f); if (ma - mi > 2) m.push({ id: 'unwaage', wert: `${zahl(ma - mi)} mm Höhenunterschied` }); api.fertig({ werte: [['Oberkanten', `${zahl(ma - mi)} mm Unterschied`]], m, g: enge(1 - (ma - mi - 0.8) * 0.15, 0, 1) }); };
    api.info('Füße antippen und hoch oder runter ziehen. Die Wasserwaage liegt immer nur auf einem Stück, am Ende auf allen.'); knoepfe();
    const orte = () => f.map((_, i) => [14 + Math.floor(i / 2) * B + (i % 2 ? B - 20 : 20), api.H - 50]);
    return {
      stand: () => ({ f, orte: orte(), zeile }), schluss,
      ab(q) { wer = orte().findIndex(([x, y]) => Math.abs(q[0] - x) < 26 && q[1] > y - 130); }, zug(q, d) { if (wer === null || wer < 0) return; f[wer] = enge(f[wer] - d[1] * 0.06, -10, 10); Ton.raste(); }, auf() { wer = null; },
      zeichne(c, dt, t, H) {
        kasten(c, -900, 0, 2200, H, '#dfe4dc'); kasten(c, -900, H - 34, 2200, 40, '#9a7650'); const y = Y(), k = 3;
        for (let i = 0; i < N; i++) { const x = 14 + i * B, l = y - f[i * 2] * k, r = y - f[i * 2 + 1] * k, h = H - 90 - y; c.save(); c.transform(1, (r - l) / B, 0, 1, x, l); brett(c, 1, 0, B - 2, h, p.art || 'buche', i + 2, true); kasten(c, 6, 12, B - 12, h - 20, 'rgba(255,255,255,.12)', 2); c.strokeStyle = 'rgba(50,28,10,.5)'; c.strokeRect(7, 12, B - 14, h - 20); kasten(c, B / 2 - 18, 24, 36, 5, F.nacht, 3); c.restore(); }
        orte().forEach(([x], i) => { const o = H - 92 - f[i] * k; kasten(c, x - 6, o, 12, H - 34 - o, '#30363a'); kasten(c, x - 13, H - 42, 26, 8, '#30363a', 3); kreis(c, x, H - 58, 13, i === wer ? F.gelb : F.griff); });
        const [a, b, x, w] = lage(); c.save(); c.translate(14 + x + w / 2, y - (a + b) / 2 * k - 15); c.rotate(-(b - a) * k / w); const lw = Math.min(w - 12, 250); kasten(c, -lw / 2, -13, lw, 26, F.griff, 3); libelle(c, 0, 0, 90, (b - a) / (w > B ? 5 : 3), 1); c.restore();
        if (mess) { linie(c, [[-20, y], [380, y]], '#b8321a', 1.6); f.forEach((v, i) => { const [ox] = orte()[i]; text(c, zahl(v), ox, y + 46, 13.5, '#7d2411', 'center', 1); }); text(c, 'Abstand zur Schnur in mm', 180, y - 58, 13, '#7d2411', 'center', 1); }
      },
    };
  };

  // ---------- Furnier ----------
  SPIELE.furnier = (p, api) => {
    const N = 4, l = misch([1, 2, 3, 4]).map((n) => ({ n, um: Math.random() < 0.5, z: 0 })); if (l.every((q, i) => q.um === (i % 2 === 1))) l[0].um = !l[0].um;
    let phase = 0, wahl = null, bl = [], da = null, bild = null, war = false; const B = 326 / N, X0 = 17, Y0 = 22, hh = () => api.H - 60;
    const guete = () => { const v = l.map((q) => q.n), auf = v.every((n, i) => n === i + 1), ab = v.every((n, i) => n === N - i), um = l.every((q, i) => q.um === (i % 2 === 1)) || l.every((q, i) => q.um === (i % 2 === 0)); return { folge: auf || ab, um }; };
    const schluss = () => { const g = bild || guete(), m = [], rest = phase ? bl.filter((b) => b[2] > 2).length : 9; if (!g.folge || !g.um) m.push({ id: 'furnierbild', wert: !g.folge ? 'Blätter nicht in der Reihenfolge vom Stapel' : 'nicht jedes zweite Blatt gestürzt' }); if (rest > 1) m.push({ id: 'blase', wert: `${rest} Stellen ohne Kontakt` }); api.fertig({ werte: [['Furnierbild', g.folge && g.um ? 'gestürzt, Muster spiegelt sich' : 'ohne durchgehendes Muster']], m, g: enge(1 - (g.folge && g.um ? 0 : 0.35) - rest * 0.08, 0, 1) }); };
    const zeige = () => { if (!phase) { api.info('Vier Blätter vom selben Stapel. Zwei nacheinander antippen tauscht sie, zwei Mal dasselbe Blatt antippen stürzt es wie eine Buchseite.'); api.knoepfe([['So fügen und auflegen', () => { bild = guete(); phase = 1; bl = Array(11).fill(0).map(() => [rnd(60, 300), rnd(70, hh() - 30), rnd(14, 24)]); war = true; Ton.klong(); zeige(); }, 'haupt']]); } else { api.info('Unter dem Furnier ist Luft. Mit dem Furnierhammer von der Mitte nach außen ausstreichen.'); api.knoepfe([['Mit den Knöcheln abklopfen', () => { const n = bl.filter((b) => b[2] > 2).length; api.info(n ? `Es klingt an ${n} Stellen hohl.` : 'Klingt überall satt.'); if (n) Ton.hell(); else Ton.dumpf(); }], ['Fertig', schluss, 'haupt']]); } };
    zeige();
    const blatt = (c, q, x, y, w, h) => { c.save(); c.translate(x + w / 2, y); c.scale(q.um ? -1 : 1, 1); brett(c, -w / 2, 0, w, h, p.art || 'nuss', 11, true, { fest: true, mass: 0.98 }); for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-w / 2, h * (0.14 + i * 0.19)); c.quadraticCurveTo(0, h * (0.1 + i * 0.19) - 30 - q.n * 2, w / 2, h * (0.02 + i * 0.19)); c.strokeStyle = 'rgba(40,18,8,.5)'; c.lineWidth = 3 + i % 2 * 2; c.stroke(); } kreis(c, w * 0.22, h * 0.63 + q.n * 5, 6 + q.n, 'rgba(40,18,8,.6)'); c.restore(); };
    return {
      stand: () => ({ l, X0, B, Y: Y0 + hh() / 2, phase, bl }), schluss,
      ab(q) { da = q; if (phase) return; const i = Math.floor((q[0] - X0) / B); if (!l[i]) return; if (wahl === null) { wahl = i; Ton.raste(); } else { if (wahl === i) l[i].um = !l[i].um; else [l[i], l[wahl]] = [l[wahl], l[i]]; wahl = null; Ton.klopf(); } },
      zug(q, d) { da = q; if (!phase) return; bl.forEach((b) => { if (b[2] > 2 && Math.hypot(b[0] - q[0], b[1] - q[1]) < 40) { b[0] += d[0] * 0.95; b[1] += d[1] * 0.95; b[2] -= Math.hypot(...d) * 0.008; if (b[0] < X0 + 6 || b[0] > X0 + 320 || b[1] < Y0 + 4 || b[1] > Y0 + hh() - 4) { b[2] = 0; Ton.ton(700, 0.1, 'sine', 0.06, 0, 300); } } }); }, auf() { da = null; },
      zeichne(c, dt, t, H) {
        bank(c, H); l.forEach((q, i) => { blatt(c, q, X0 + i * B + (phase ? 0 : 2), Y0 - (wahl === i ? 10 : 0), B - (phase ? 0 : 4), hh()); if (!phase) { kasten(c, X0 + i * B + B / 2 - 14, Y0 + hh() - 34, 28, 26, F.nacht, 5); text(c, String(q.n), X0 + i * B + B / 2, Y0 + hh() - 20, 16, F.hell, 'center', 1); if (wahl === i) { c.strokeStyle = F.gelb; c.lineWidth = 4; c.strokeRect(X0 + i * B + 2, Y0 - 10, B - 4, hh()); } } });
        if (phase) { bl.forEach((b) => { if (b[2] > 2) { const g = c.createRadialGradient(b[0] - 5, b[1] - 6, 1, b[0], b[1], b[2]); g.addColorStop(0, 'rgba(255,236,200,.75)'); g.addColorStop(0.7, 'rgba(255,220,170,.12)'); g.addColorStop(1, 'rgba(20,8,2,.4)'); c.fillStyle = g; c.beginPath(); c.ellipse(b[0], b[1], b[2], b[2] * 0.8, 0, 0, 7); c.fill(); } }); if (da) { kasten(c, da[0] - 42, da[1] - 9, 84, 18, F.stahl, 4); kasten(c, da[0] - 8, da[1], 16, 96, F.dunkel, 7); } }
      },
    };
  };

  // ---------- Glas verklotzen ----------
  /** p: { band: 'links'|'rechts' } Trag- und Distanzklötze an den Kanten der Scheibe. */
  SPIELE.klotz = (p, api) => {
    const l = []; let art = 'trag', zieh = null; const X0 = 58, X1 = 302, Y0 = 64, Y1 = () => api.H - 60, MM = 1000 / 244;
    const knoepfe = () => api.knoepfe([['Tragklotz', () => { art = 'trag'; knoepfe(); }, art === 'trag' ? 'an' : 'hell'], ['Distanzklotz', () => { art = 'dist'; knoepfe(); }, art === 'dist' ? 'an' : 'hell'], ['Glasleisten einsetzen', schluss, 'haupt']]);
    const kante = (q) => { const d = [['u', Math.abs(q[1] - Y1())], ['o', Math.abs(q[1] - Y0)], ['l', Math.abs(q[0] - X0)], ['r', Math.abs(q[0] - X1)]].sort((a, b) => a[1] - b[1])[0]; return d[1] < 50 ? d[0] : null; };
    const setz = (q) => { const k = kante(q); if (!k) return null; const wa = k === 'u' || k === 'o', pos = wa ? enge(q[0], X0 + 12, X1 - 12) : enge(q[1], Y0 + 12, Y1() - 12); return { k, pos }; };
    const ecke = (b) => { const wa = b.k === 'u' || b.k === 'o', a = wa ? b.pos - X0 : b.pos - Y0, e = wa ? X1 - b.pos : Y1() - b.pos, n = Math.min(a, e); return { mm: Math.max(0, n * MM - 50), links: wa && a < e, oben: !wa && a < e }; };
    const schluss = () => {
      const m = [], T = l.filter((b) => b.art === 'trag'), bl = p.band === 'links', gut = (b, k, links) => b.k === k && ecke(b).links === links && ecke(b).mm < 260;
      const unten = T.some((b) => gut(b, 'u', bl)), oben = T.some((b) => gut(b, 'o', !bl));
      if (!unten || !oben) m.push({ id: 'haengt', wert: !unten ? 'unten auf der Bandseite trägt nichts' : 'oben auf der Griffseite trägt nichts' });
      if (l.some((b) => ecke(b).mm < 60)) m.push({ id: 'glasecke', wert: `${zahl(Math.min(...l.map((b) => ecke(b).mm)), 0)} mm von der Ecke` });
      if (l.filter((b) => b.art === 'dist').length < 2) m.push({ id: 'glaslose', wert: 'zu wenige Distanzklötze' });
      api.fertig({ werte: [['Verklotzt', `${T.length} Tragklötze, ${l.length - T.length} Distanzklötze`]], m, g: enge(1 - m.length * 0.33, 0, 1) });
    };
    api.info('Dreh-Kipp-Flügel. An den Rand der Scheibe tippen setzt einen Klotz, antippen nimmt ihn wieder weg, ziehen verschiebt ihn.'); knoepfe();
    let w = 0, neu = false;
    const xy = (b) => (b.k === 'u' ? [b.pos, Y1() + 7] : b.k === 'o' ? [b.pos, Y0 - 7] : b.k === 'l' ? [X0 - 7, b.pos] : [X1 + 7, b.pos]);
    return {
      stand: () => ({ l, X0, X1, Y0, Y1: Y1(), MM }), schluss,
      ab(q) { w = 0; neu = false; zieh = l.find((b) => Math.hypot(xy(b)[0] - q[0], xy(b)[1] - q[1]) < 26) || null; if (!zieh && l.length < 9) { const s = setz(q); if (s) { zieh = { ...s, art }; l.push(zieh); neu = true; Ton.klopf(); } } },
      zug(q, d) { w += Math.hypot(...d); if (zieh && w > 6) { const s = setz(q); if (s) Object.assign(zieh, s); } },
      auf() { if (zieh && !neu && w < 7) { l.splice(l.indexOf(zieh), 1); Ton.dumpf(); } zieh = null; },
      zeichne(c, dt, t, H) {
        kasten(c, -900, 0, 2200, H, '#cfd9d2'); const y1 = Y1(), R = 40;
        [[X0 - R, Y0 - R, X1 - X0 + 2 * R, R - 14, 0], [X0 - R, y1 + 14, X1 - X0 + 2 * R, R - 14, 0], [X0 - R, Y0 - 14, R - 14, y1 - Y0 + 28, 1], [X1 + 14, Y0 - 14, R - 14, y1 - Y0 + 28, 1]].forEach((q, i) => brett(c, q[0], q[1], q[2], q[3], 'kiefer', i + 2, !!q[4]));
        kasten(c, X0 - 14, Y0 - 14, X1 - X0 + 28, y1 - Y0 + 28, '#53422c'); c.fillStyle = Hand.zeichen.verlauf(c, X0, Y0, X1, y1, '#cfeaf0', '#a5d3df', '#d9f1f3'); c.fillRect(X0, Y0, X1 - X0, y1 - Y0); linie(c, [[X0 + 30, y1 - 60], [X1 - 70, Y0 + 30]], 'rgba(255,255,255,.7)', 9);
        const bx = p.band === 'links' ? X0 - R - 5 : X1 + R - 7; [Y0 + 8, y1 - 52].forEach((y) => { kasten(c, bx, y, 12, 44, F.stahlD, 4); kasten(c, bx + 2, y + 14, 8, 16, F.stahl, 2); }); const gx = p.band === 'links' ? X1 + 27 : X0 - 27; kasten(c, gx - 5, (Y0 + y1) / 2 - 12, 10, 24, '#e8ecec', 4); kasten(c, gx - 4, (Y0 + y1) / 2, 8, 46, '#e8ecec', 4);
        text(c, 'Bänder', p.band === 'links' ? X0 - R + 2 : X1 + R - 2, y1 + 50, 13, '#2c3a34', p.band === 'links' ? 'left' : 'right', 1); text(c, 'Griff', p.band === 'links' ? X1 + R - 2 : X0 - R + 2, y1 + 50, 13, '#2c3a34', p.band === 'links' ? 'right' : 'left', 1);
        l.forEach((b) => { const [x, y] = xy(b), wa = b.k === 'u' || b.k === 'o'; kasten(c, x - (wa ? 13 : 6), y - (wa ? 6 : 13), wa ? 26 : 12, wa ? 12 : 26, b.art === 'trag' ? '#c9452c' : '#2d6fb0', 2); const e = ecke(b); text(c, `${zahl(e.mm, 0)}`, x + (b.k === 'l' ? 26 : b.k === 'r' ? -26 : 0), y + (b.k === 'u' ? -20 : b.k === 'o' ? 20 : 0), 13.5, '#17332c', 'center', 1); });
        kasten(c, 112, (Y0 + y1) / 2 - 27, 136, 54, 'rgba(23,51,44,.82)', 7); kasten(c, 122, (Y0 + y1) / 2 - 16, 18, 11, '#c9452c'); text(c, 'Tragklotz', 148, (Y0 + y1) / 2 - 10, 14, F.hell); kasten(c, 122, (Y0 + y1) / 2 + 6, 18, 11, '#2d6fb0'); text(c, 'Distanzklotz', 148, (Y0 + y1) / 2 + 12, 14, F.hell);
      },
    };
  };

  // ---------- Schublade einpassen ----------
  SPIELE.passen = (p, api) => {
    const N = 7, ue = [0, 1].map(() => Array(N).fill(0).map(() => (Math.random() < 0.45 ? rnd(0.2, 0.65) : rnd(-0.18, 0.05)))); ue[0][ri(1, 5)] = 0.6; let tief = 0, drin = false, glanz = [0, 1].map(() => Array(N).fill(0)), hx = null, raus = 1, laut = 0, wachs = false;
    const Y0 = () => api.H * 0.4, Lg = () => api.H * 0.5, spiel = () => -ue.flat().reduce((a, b) => a + b, 0) / N / 2 * 2;
    const klemm = () => { let k = 1; ue.forEach((s) => s.forEach((v, i) => { if (v > 0.12) k = Math.min(k, 1 - (i + 0.5) / N); })); return k; };
    const knoepfe = () => api.knoepfe([[drin ? 'Schublade herausnehmen' : 'Schublade einschieben', () => { drin = !drin; if (drin) { const g = klemm(); ue.forEach((s, a) => s.forEach((v, i) => { glanz[a][i] = v > 0.02 && (1 - (i + 0.5) / N) <= g + 0.16 ? Math.min(1, 0.4 + v) : 0; })); if (g > 0.98) { Ton.klong(); api.info('Sie läuft ganz hinein.'); } else { Ton.dumpf(); api.info('Sie klemmt.'); } } else api.info('Wo es gerieben hat, glänzt das Holz. Mit dem Finger über die Seiten hobeln.'); knoepfe(); }], [wachs ? 'Kerzenwachs ist drauf' : 'Laufflächen wachsen', () => { wachs = true; Ton.raste(); knoepfe(); }, wachs ? 'an' : 'hell'], ['Fertig', schluss, 'haupt']]);
    const schluss = () => { const m = [], k = klemm(), lo = ue.flat().filter((v) => v < -0.62).length; if (k < 0.98) m.push({ id: 'klemmt', wert: `bleibt bei ${Math.round(k * 100)} % stecken` }); if (lo > 2) m.push({ id: 'spiel', wert: `an ${lo} Stellen über 0,6 mm Luft` }); if (!wachs) m.push({ id: 'trocken', wert: 'Holz läuft roh auf Holz' }); api.fertig({ werte: [['Schublade', k < 0.98 ? 'klemmt' : lo > 2 ? 'läuft, wackelt' : 'läuft satt']], m, g: enge(1 - (k < 0.98 ? 0.6 : 0) - lo * 0.07 - (wachs ? 0 : 0.1), 0, 1) }); };
    api.info('Schieb die Schublade erst einmal ein und schau, wo sie reibt.'); knoepfe();
    return {
      stand: () => ({ ue, drin, Y0: Y0(), L: Lg(), N, klemm: klemm() }), schluss,
      ab(q) { hx = q; }, auf() { hx = null; },
      zug(q, d) { if (drin || !hx) return; hx = q; const s = q[0] < 180 ? 0 : 1; if (Math.abs(q[0] - (s ? 278 : 82)) > 44) return; const i = Math.floor((q[1] - Y0()) / Lg() * N); if (i < 0 || i >= N) return; ue[s][i] -= Math.min(30, Math.abs(d[1])) * 0.0021 * (0.4 + 0.6 * api.scharf); glanz[s][i] = Math.max(0, glanz[s][i] - Math.abs(d[1]) * 0.008); laut = 0.08; Ton.rausch(2500, 0.04); },
      zeichne(c, dt, t, H) {
        if (laut > 0) { laut -= dt; if (laut <= 0) Ton.rausch(0); } raus += ((drin ? 1 - klemm() : 1) - raus) * Math.min(1, dt * 7);
        bank(c, H); const y0 = Y0(), l = Lg(), y = y0 - (1 - raus) * l * 0.62;
        brett(c, 76, y, 26 / 2, l, 'eiche', 2, true); brett(c, 271, y, 13, l, 'eiche', 3, true); kasten(c, 89, y, 182, l, '#d9bd8b'); brett(c, 89, y + 8, 182, l - 30, 'fichte', 4); brett(c, 64, y + l - 18, 232, 24, p.art || 'nuss', 5); kreis(c, 180, y + l + 12, 9, F.stahl);
        [0, 1].forEach((s) => glanz[s].forEach((g, i) => { if (g > 0.05) kasten(c, s ? 271 : 76, y + i * l / N + 2, 13, l / N - 4, `rgba(255,253,235,${g})`, 3); }));
        kasten(c, 40, 0, 280, y0 - 6, 'rgba(20,10,4,.0)'); brett(c, 40, -20, 34, y0 + 14, p.art || 'nuss', 6, true); brett(c, 286, -20, 34, y0 + 14, p.art || 'nuss', 7, true); brett(c, 40, -20, 280, 46, p.art || 'nuss', 8); if (raus > 0.9) kasten(c, 74, 26, 212, y0 - 32, 'rgba(26,12,4,.6)');
        if (hx && !drin) { kasten(c, hx[0] - 17, hx[1] - 34, 34, 68, F.stahlD, 4); kasten(c, hx[0] - 14, hx[1] - 26, 28, 52, F.griff, 6); }
      },
    };
  };

  // ---------- Treppe rechnen ----------
  /** p: { hoehe, platz } in cm */
  SPIELE.treppe = (p, api) => {
    let n = ri(9, 11), a = 22; const s = () => p.hoehe / n, lauf = () => (n - 1) * a;
    const schluss = () => { const m = [], sm = 2 * s() + a; if (sm < 59 || sm > 65) m.push({ id: 'schrittmass', wert: `2 × ${zahl(s())} + ${zahl(a, 1)} = ${zahl(sm)} cm` }); if (s() > 20 || s() < 14) m.push({ id: 'steigung', wert: `${zahl(s())} cm je Stufe` }); if (a < 23) m.push({ id: 'auftritt', wert: `${zahl(a, 1)} cm` }); if (lauf() > p.platz) m.push({ id: 'treppelang', wert: `${zahl(lauf(), 0)} cm bei ${p.platz} cm Platz` }); api.fertig({ werte: [['Treppe', `${n} Steigungen, ${zahl(s())} auf ${zahl(a, 1)} cm`]], m, g: enge(1 - m.length * 0.3, 0, 1), n, a }); };
    const knoepfe = () => api.knoepfe([['Stufe weg', () => { n = Math.max(8, n - 1); Ton.raste(); }], ['Stufe dazu', () => { n = Math.min(24, n + 1); Ton.raste(); }], ['Auftritt −', () => { a = Math.max(18, a - 0.5); Ton.raste(); }], ['Auftritt +', () => { a = Math.min(36, a + 0.5); Ton.raste(); }], ['So bauen', schluss, 'haupt']]);
    api.info(`Von Boden zu Boden sind es ${p.hoehe} cm. Die Treppe darf höchstens ${p.platz} cm lang werden.`); knoepfe();
    return {
      stand: () => ({ n, a, s: s() }), schluss,
      zeichne(c, dt, t, H) {
        kasten(c, -900, 0, 2200, H, '#e2e7de'); const k = Math.min(330 / (p.platz + 40), (H - 190) / p.hoehe), y0 = H - 30, x0 = 16, st = s() * k, au = a * k;
        kasten(c, -900, y0, 2200, 40, '#a67c4f'); kasten(c, x0 + p.platz * k, y0 - p.hoehe * k, 900, 16, '#a67c4f'); linie(c, [[x0 + p.platz * k, y0], [x0 + p.platz * k, y0 - p.hoehe * k]], '#b8321a', 1.5, [6, 5]);
        for (let i = 1; i < n; i++) { brett(c, x0 + (i - 1) * au - 3, y0 - i * st, au + 6, Math.max(4, 4.5 * k), 'buche', i % 5 + 1); }
        linie(c, [[x0, y0], [x0 + lauf() * k, y0 - (p.hoehe - s()) * k]], 'rgba(90,50,20,.75)', 7);
        // Mensch auf der Treppe, die Knie zeigen, wie hoch es geht
        const i = Math.floor(n / 2), mx = x0 + (i - 0.5) * au, my = y0 - i * st, kn = 45 * k; linie(c, [[mx, my], [mx + 4 * k, my - kn], [mx + 6 * k, my - kn * 1.9]], '#2d6fb0', 9 * k + 2); linie(c, [[mx + au, my - st], [mx + au - 2 * k, my - st - kn * 0.9], [mx + 6 * k, my - kn * 1.9]], '#24598e', 9 * k + 2); linie(c, [[mx + 6 * k, my - kn * 1.9], [mx + 9 * k, my - kn * 3.05]], '#c9452c', 20 * k + 2); kreis(c, mx + 10 * k, my - kn * 3.6, 12 * k + 1, F.haut);
        anzeige(c, 10, [['Steigungen', String(n)], ['Steigung', `${zahl(s())} cm`]]); anzeige(c, 62, [['Auftritt', `${zahl(a, 1)} cm`], ['Lauflänge', `${zahl(lauf(), 0)} cm`]]);
      },
    };
  };
})();
