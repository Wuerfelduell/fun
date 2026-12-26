/* Handspiele fürs Schaltgetriebe.
   Handgriffe: seeger (Sicherungsring spreizen und abheben, mit rein aufsetzen), waermen (Zahnrad oder Lager anwärmen und aufschieben),
               vorspannen (Spiel messen und Scheiben dazulegen), gaenge (alle Gänge durchschalten), kseil (Leerweg am Kupplungsseil).
   Prüfungen:  gangohr (in jedem Gang hinhören), gaenge mit pruef, spaltmass (Fühlerlehre), zahnbild (Wellen drehen und Zähne anschauen).
   Was kaputt ist, steht beim Fehler unter getr, auch als Funktion (c):
     ohr      ein | aus | vorgelege | diff | rad | zahn | trocken | ausruecker | zms, dazu gang: [Gänge] bei rad und zahn und wort, wenn es anders klingen soll
     kratzt   [Gänge], die beim Schalten kratzen       schwer 1 = alle, weil die Kupplung nicht trennt       hakt 1 = der Hebel findet die Gassen nicht       zaeh 1 = alles geht schwer
     springt  [Gänge], die wieder herausspringen       spalt { Gang: mm }   gabel { 12 | 34: mm }            zahn { Kennung: 'bruch' | 'gruben' | 'klauen' } */
(() => {
  const { enge, brumm, takt, finger, halten, rahmen, schluss, vorbei, sag, tx, taste, reihe, fort, balken, at, drehe, grundbild, kraft, zeigKraft, PRESSEN, einstellen } = Griff, { box, disc, ring, P, L, gear, vf, rays } = Zeichne;
  const { bau, stueck, eintrag, zaehne, laengs, direkt5, E, A } = Getriebe, $ = (q) => document.querySelector(q), O = '#23282b', GELB = '#f2b632', GRUEN = '#57d076', ROT = '#ff5a47', BLAU = '#3d5f7d', rnd = (a, b) => a + Math.random() * (b - a);
  const mm = (v, n = 1) => `${v.toFixed(n).replace('.', ',')} mm`, gangzahl = (c) => +c.getriebe[0];
  /** Alles, was an diesem Getriebe gerade nicht stimmt, aus allen offenen Fehlern zusammen */
  function zustand(j) {
    const z = { ohr: [], kratzt: [], springt: [], spalt: {}, gabel: {}, zahn: {}, schwer: 0, hakt: 0, zaeh: 0 };
    Spiel.offene(j).forEach((v) => { let g = FEHLER[v.fehler].getr; if (typeof g === 'function') g = g(CARS[j.car], Spiel.stelle(v)); if (!g) return; if (g.ohr) z.ohr.push(g); ['kratzt', 'springt'].forEach((k) => z[k].push(...(g[k] || []))); ['spalt', 'gabel', 'zahn'].forEach((k) => Object.assign(z[k], g[k])); ['schwer', 'hakt', 'zaeh'].forEach((k) => { z[k] = z[k] || g[k] || 0; }); });
    return z;
  }

  // ---------- Prüfung: in jedem Gang hinhören ----------
  const WORT = { ein: 'mahlt', aus: 'brummt', vorgelege: 'mahlt', diff: 'brummt', rad: 'heult', zahn: 'klopft im Takt', trocken: 'heult', ausruecker: 'heult', zms: 'rasselt' };
  /** Wie laut ist der Schaden e? g = Gang (0 = Leerlauf im Stand), art = gas | rollen | pedal. 0 ist still, 1 unüberhörbar. direkt = der Gang, der ohne Vorgelegewelle durchgeht */
  const lautstaerke = (e, g, art, direkt) => ({
    ein: g || art !== 'pedal' ? .78 : 0, aus: g ? .34 + g * .1 : 0, diff: g ? .3 + g * .1 : 0, vorgelege: g === direkt ? .1 : g ? .76 : art === 'pedal' ? 0 : .5,
    rad: (e.gang || []).includes(g) ? { gas: .88, rollen: .6, pedal: .14 }[art] : 0, zahn: (e.gang || []).includes(g) ? .9 : g || art !== 'pedal' ? .16 : 0,
    trocken: g ? .4 + g * .09 : art === 'pedal' ? 0 : .36, ausruecker: art === 'pedal' ? .82 : 0, zms: !g && art !== 'pedal' ? .72 : 0,
  }[e.ohr] || 0);
  function gangohr(o) {
    const c = o.c, Z = zustand(o.j).ohr, n = gangzahl(c), G = Array.from({ length: n + 1 }, (_, i) => i), direkt = direkt5(c) ? 5 : laengs(c) ? 4 : -1, soft = !!c.softip, ART = soft ? { gas: 'Gas', rollen: 'Rollen' } : { gas: 'Gas', rollen: 'Rollen', pedal: 'Kupplung treten' }, m = 230 / c.L, da = {}; let g = 0, art = 'gas', t = 0, weg = 0, tick = 0;
    const svg = rahmen('gangohr', { neu: 1, text: soft ? 'Fahr jeden Gang und horch, dann auch einmal im Leerlauf im Stand.' : 'Fahr jeden Gang und horch. Im Stand trittst du auch einmal die Kupplung, dann bleibt die Getriebewelle stehen.', ...o }, `<rect width="300" height="220" fill="#cfdbd6"/><path d="M0 132Q40 104 84 126T170 118T300 128V220H0Z" fill="#9fb39a"/><rect y="150" width="300" height="70" fill="#5b6461"/><g id="gstr">${Array.from({ length: 6 }, (_, i) => `<rect x="${i * 70}" y="184" width="36" height="5" fill="#e8ece9"/>`).join('')}</g><g id="gwag" transform="translate(${(300 - c.L * m) / 2} 172) scale(${m.toFixed(3)})">${CarArt.draw(c.id, Karo.auto(o.j))}</g><rect x="10" y="8" width="280" height="24" rx="8" fill="#1b2224" opacity=".9"/>${tx(20, 26, 'Geräusch', 17, '#dfe5e7', 'start')}<rect x="92" y="15" width="188" height="10" rx="5" fill="#3a4246"/><rect id="lp" x="92" y="15" width="0" height="10" rx="5" fill="${GELB}"/><rect x="10" y="194" width="280" height="22" rx="8" fill="#1b2224" opacity=".9"/>${tx(150, 211, '', 17, '#fff', 'middle', 'id="ght"')}`,
      `<div class="gangwahl">${G.map((i) => `<button class="knopf hell" data-g="${i}" aria-label="${i ? `${i}. Gang` : 'Leerlauf'}">${i || 'N'}</button>`).join('')}</div><div class="gangwahl">${Object.entries(ART).map(([k, s]) => `<button class="knopf hell" data-r="${k}">${s}</button>`).join('')}</div>${reihe(taste('Notieren'))}`);
    const hoer = () => Z.map((e) => [lautstaerke(e, g, art, direkt), e.wort || WORT[e.ohr]]).sort((a, b) => b[0] - a[0])[0] || [0, ''], alles = () => G.every((i) => da[i]) && (soft || da.p0);
    const mal = () => { document.querySelectorAll('.gangwahl [data-g]').forEach((b) => { const i = +b.dataset.g; b.className = `knopf ${i === g ? 'gelb' : 'hell'}${da[i] ? (da[i] > .3 ? ' laut' : ' leise') : ''}`; }); document.querySelectorAll('.gangwahl [data-r]').forEach((b) => b.classList.toggle('gelb', b.dataset.r === art)); $('#gk').classList.toggle('hell', !alles()); };
    document.querySelectorAll('.gangwahl button').forEach((b) => { b.onclick = () => { if (vorbei()) return; if (b.dataset.g !== undefined) { g = +b.dataset.g; if (art === 'pedal' && g) art = 'gas'; Ton.klack(); } else { art = b.dataset.r; Ton.klick(); } t = 0; mal(); }; });
    const strassen = () => drehe('#gstr', `translate(${-(weg % 70)} 0)`); mal();
    takt(svg, (dt) => {
      if (vorbei()) return false; t += dt; tick += dt; const v = g ? 40 + g * 62 : 0; weg += v * dt; strassen(); drehe('#gwag', `translate(${(300 - c.L * m) / 2} ${172 + (g ? Math.sin(tick * 17) * .5 : 0)}) scale(${m.toFixed(3)})`);
      const [l, w] = hoer(), klopf = w === WORT.zahn, q = Math.max(.07 + (g ? .05 : 0), klopf ? (tick % .5 < .16 ? l : .16) : l + Math.sin(tick * 29) * .04 * l); at('#lp', { width: (enge(q, 0, 1) * 188).toFixed(0), fill: q > .55 ? ROT : q > .3 ? GELB : GRUEN });
      if (l > .3 && tick % (klopf ? .5 : .13) < dt) (klopf ? Ton.tack : /heult|kreischt/.test(w) ? () => Ton.pfeif(500 + g * 130, .13, l * .03) : Ton.knarz)();
      $('#ght').textContent = `${g ? `${g}. Gang` : 'Leerlauf im Stand'}, ${{ gas: g ? 'Gas' : 'Motor läuft', rollen: g ? 'Fuß weg' : 'Motor läuft', pedal: 'Kupplung getreten' }[art]}: ${l > .3 ? w : l > .05 ? `${w} ganz leise` : 'ruhig'}`;
      if (t > .45) { const k = art === 'pedal' && !g ? 'p0' : g; if (!da[k] || da[k] < l) { const neu = !da[k]; da[k] = Math.max(l, .01); if (neu || l > .3) mal(); } } return true;
    });
    $('#gk').onclick = () => { if (vorbei()) return; if (!alles()) { Ton.nein(); const rest = G.filter((i) => !da[i]); return sag(rest.length ? `Noch nicht gehört: ${Spiel.aufzaehlen(rest.map((i) => (i ? `${i}.` : 'Leerlauf')))}${rest.some(Boolean) ? ' Gang' : ''}.` : 'Und wie klingt es im Stand mit getretener Kupplung?', 'rot'); } schluss(0, 'Notiert.'); };
  }

  // ---------- Alle Gänge durchschalten: am Widerstand warten, bis der Synchronring die Drehzahl angeglichen hat ----------
  function gaenge(o) {
    const Z = o.pruef ? zustand(o.j) : { kratzt: [], springt: [], schwer: 0, hakt: 0 }, n = gangzahl(o.c), LX = [88, 150, 212], M = 121, HUB = 54, HALT = 22, versatz = Z.hakt ? 18 : 0, note = {};
    let ziel = 1, x = LX[1], y = M, fx = x, fy = y, zx = x, zy = y, sync = 0, kr = 0, f = 0, gang = 0, spring = 0, an = false, sagt = 0;
    const lage = (g) => [LX[(g - 1) >> 1], g % 2 ? M - HUB : M + HUB], alle = Array.from({ length: n }, (_, i) => i + 1), kratzt = (g) => Z.schwer || Z.kratzt.includes(g);
    const svg = rahmen('gaenge', { text: `Zieh den Hebel der Reihe nach in alle Gänge. In der Mitte des Wegs kommt ein Widerstand: Dort sanft dagegenhalten, bis der Synchronring die Drehzahlen angeglichen hat. Wer reißt, hört es.`, ...o }, `<rect width="300" height="220" fill="#39423f"/>${box(36, 30, 228, 184, 18, '#1f2628')}${L(`M88 ${M}H212${LX.map((q) => `M${q} ${M - HUB}V${M + HUB}`).join('')}`, '#0c1011', 21)}${L(`M88 ${M}H212${LX.map((q) => `M${q} ${M - HUB}V${M + HUB}`).join('')}`, '#4a5552', 2, .6)}${alle.map((g) => `<g id="gz${g}">${tx(lage(g)[0], lage(g)[1] + (g % 2 ? -18 : 32), g, 21, '#dfe5e7')}</g>`).join('')}${n === 5 ? tx(212, M + HUB + 32, 'R', 21, '#8f9a96') : ''}<g id="gkn"><circle r="22" fill="#11181a" stroke="#5b6764" stroke-width="2"/><circle r="26" fill="none" stroke="#2c3533" stroke-width="5"/><circle id="gsy" r="26" fill="none" stroke="${GRUEN}" stroke-width="5" stroke-dasharray="0 164" transform="rotate(-90)"/>${L('M-8 -8V8M0 -8V8M8 -8V8M-8 0H8', '#dfe5e7', 2)}</g><g id="gkr" opacity="0">${tx(150, 23, 'KRRRK!', 23, ROT)}</g>`);
    const farbe = () => alle.forEach((g) => { const e = $(`#gz${g} text`); if (e) e.setAttribute('fill', note[g] ? { gut: GRUEN, krank: ROT, naja: GELB }[note[g]] : g === ziel ? GELB : '#dfe5e7'); }); farbe();
    const ansage = (t, a) => { if (sagt <= 0) { sag(t, a); sagt = .8; } };
    const eingelegt = (g, wie) => {
      gang = g; Ton.klack(); brumm(18); if (g !== ziel) return sag(`Das ist der ${g}. Gesucht ist der ${ziel}. Gang.`); note[g] = wie; if (Z.springt.includes(g)) { spring = .55; note[g] = 'krank'; }
      ziel++; farbe(); if (ziel <= n && !spring) sag(wie === 'krank' ? `Der ${g}. geht nur mit Kratzen hinein. Weiter in den ${ziel}.` : `${g}. drin. Weiter in den ${ziel}.`, wie === 'krank' ? 'rot' : 'gut');
      if (ziel > n && !spring) schluss(o.pruef ? 0 : Math.min(3, f), o.pruef ? 'Notiert.' : f ? '' : o.gut || 'Alle Gänge rasten sauber ein.');
    };
    finger(svg, { ab: () => { an = true; fx = zx = x; fy = zy = y; }, zug: (p, d) => { zx = enge(zx + d[0], LX[0] - 8, LX[2] + 8 + versatz); zy = enge(zy + d[1], M - 130, M + 130); if (!Z.zaeh) { fx = zx; fy = zy; } }, auf: () => { an = false; } });
    takt(svg, (dt) => {
      if (vorbei()) return false; sagt -= dt; if (spring > 0) { spring -= dt; if (spring <= 0) { spring = 0; Ton.plopp(); brumm(50); sag(`Plopp. Der ${gang}. Gang springt von selbst heraus.`, 'rot'); y = M; fy = M; gang = 0; an = false; if (ziel > n) { schluss(0, 'Notiert.'); return false; } } return true; }
      if (!an) { if (!gang) { fy = Z.zaeh ? y : M; if (Z.zaeh) fx = x; sync = 0; } else { fy = y; fx = x; } }
      if (Z.zaeh && an) { const weg = 120 * dt; fx += enge(zx - fx, -weg, weg); fy += enge(zy - fy, -weg, weg); if (Math.abs(zy - fy) > 12 && Math.random() < dt * 6) Ton.knarz(); } // der Finger läuft voraus, der Hebel kommt zäh nach
      const frei = Math.abs(y - M) < 9, i = LX.reduce((a, q, k) => (Math.abs(q + versatz - fx) < Math.abs(LX[a] + versatz - fx) ? k : a), 0), gx = LX[i] + versatz;
      if (frei) x += enge(fx - x, -340 * dt, 340 * dt);
      const s = fy < M ? -1 : 1, tief = Math.abs(fy - M), g = i * 2 + (s < 0 ? 1 : 2), passt = Math.abs(x - gx) < 11;
      if (tief < 9) { if (gang && Math.abs(y - M) > 9) Ton.raste(); y = M + s * tief * .6; if (tief < 5) { gang = 0; sync = 0; } } else if (frei && !passt) { y = M + s * 5; if (tief > 22) { ansage(versatz && Math.abs(x - LX[i]) < 9 ? 'Hier müsste die Gasse sein. Der Hebel hakt.' : 'Erst in die Gasse ziehen, dann schalten.'); if (versatz && g === ziel) note.hakt = 1; } } else {
        if (frei) x = gx; else fx = x;
        if (g > n) { y = M + s * Math.min(tief, HALT); if (tief > HALT + 6) ansage('Dort sitzt der Rückwärtsgang. Der ist nur im Stand erlaubt.'); } else if (gang === g) y = M + s * HUB; else {
          const druck = tief - HALT; if (druck <= 0) y = M + s * tief; else if (sync >= 1) { y = M + s * HUB; fy = y; sync = 0; eingelegt(g, note.hakt ? 'naja' : 'gut'); } else {
            y = M + s * (HALT + Math.sin(performance.now() / 34) * (kratzt(g) ? 2.6 : .8));
            if (kratzt(g)) { kr += dt; at('#gkr', { opacity: 1 }); if (Math.random() < .35) { Ton.knarz(); brumm(14); } if (kr > 1.15) { kr = 0; at('#gkr', { opacity: 0 }); y = M + s * HUB; fy = y; eingelegt(g, 'krank'); } } else if (druck > 46) { f++; Ton.brzz(); brumm(90); at('#gkr', { opacity: 1 }); setTimeout(() => at('#gkr', { opacity: 0 }), 500); sag('Gerissen! Mit Gewalt schrammt die Schiebemuffe über die Zähne.', 'rot'); fy = M; an = false; y = M; } else sync = Math.min(1, sync + dt * 2.3);
          }
        }
      }
      if (sync === 0 && kr && tief < HALT) { kr = 0; at('#gkr', { opacity: 0 }); }
      drehe('#gkn', `translate(${x.toFixed(1)} ${y.toFixed(1)})`); at('#gsy', { 'stroke-dasharray': `${(sync * 163.4).toFixed(0)} 164` }); return true;
    });
  }

  // ---------- Sicherungsring mit der Zange spreizen und abheben ----------
  function seeger(o) {
    const X = 150, NUT = 118, OBEN = 96, WEG = 96, AUF = [.46, .74]; let v = 0, h = o.rein ? 1 : 0, an = false, f = 0, sperr = 0, warn = 0;
    const svg = rahmen('seeger', { titel: o.rein ? 'Sicherungsring aufsetzen' : 'Sicherungsring abnehmen', text: o.rein ? 'Zieh nach rechts, das spreizt den Ring. Halt ihn so und zieh ihn nach unten bis in die Nut.' : 'Zieh nach rechts, das spreizt den Ring. Halt ihn so und zieh ihn nach oben von der Welle.', ...o },
      `${grundbild()}<g id="sr1"></g>${P(`M${X - 46} ${OBEN}V220H${X + 46}V${OBEN}Z`, 'url(#mStahl)')}${L(`M${X - 38} ${OBEN + 16}V220M${X - 26} ${OBEN + 19}V220M${X + 26} ${OBEN + 19}V220M${X + 38} ${OBEN + 16}V220`, O, 1.2, .35)}<path d="M${X - 46} ${NUT}A46 15 0 0 0 ${X + 46} ${NUT}v7A46 15 0 0 1 ${X - 46} ${NUT + 7}Z" fill="#1b2224"/><ellipse cx="${X}" cy="${OBEN}" rx="46" ry="15" fill="#c9d1d4" stroke="${O}" stroke-width="1.600"/><ellipse cx="${X}" cy="${OBEN}" rx="12" ry="4" fill="#59646a"/><g id="sr2"></g>${`<rect x="262" y="24" width="17" height="180" rx="8.500" fill="#24312b"/><rect x="262" y="${204 - AUF[1] * 180}" width="17" height="${(AUF[1] - AUF[0]) * 180}" fill="#57b36a"/><path id="sn" d="M257 0h27" stroke="${GELB}" stroke-width="6" stroke-linecap="round"/>`}${tx(271, 18, 'Öffnung', 14)}`);
    /** Ringstück von Winkel a bis b (90° = vorn) */
    const bogen = (cy, rx, ry, a, b) => { const q = (w) => [X + Math.cos(w / 57.2958) * rx, cy + Math.sin(w / 57.2958) * ry]; const [x1, y1] = q(a), [x2, y2] = q(b); return `M${x1.toFixed(1)} ${y1.toFixed(1)}A${rx} ${ry} 0 ${b - a > 180 ? 1 : 0} 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`; };
    const mal = () => {
      const cy = NUT + 3 - h * WEG, rx = 47 + v * 17, ry = 15 + v * 5, l = 9 + v * 15, strich = (d) => L(d, O, 9) + L(d, '#8f9ba0', 6) + L(d, '#dfe5e7', 2, .7), [ax, ay] = [Math.cos((90 + l) / 57.2958) * rx, Math.sin((90 + l) / 57.2958) * ry];
      const hinten = strich(bogen(cy, rx, ry, 180, 360)), vorn = strich(bogen(cy, rx, ry, 90 + l, 181)) + strich(bogen(cy, rx, ry, -1, 90 - l)), oben = cy < OBEN - 6;
      $('#sr1').innerHTML = oben ? '' : hinten;
      $('#sr2').innerHTML = `${oben ? hinten : ''}${vorn}${[-1, 1].map((s) => `<path d="M${X + s * -ax} ${cy + ay}L${X + s * 10} ${cy + ay + 42}L${X - s * (20 + (1 - v) * 14)} ${cy + ay + 150}" fill="none" stroke="${O}" stroke-width="13" stroke-linejoin="round" stroke-linecap="round"/><path d="M${X + s * -ax} ${cy + ay}L${X + s * 10} ${cy + ay + 42}" fill="none" stroke="#b9c2c5" stroke-width="7" stroke-linecap="round"/><path d="M${X + s * 10} ${cy + ay + 42}L${X - s * (20 + (1 - v) * 14)} ${cy + ay + 150}" fill="none" stroke="${BLAU}" stroke-width="9" stroke-linecap="round"/>${disc(X + s * -ax, cy + ay, 5.5, '#dfe5e7')}${disc(X + s * -ax, cy + ay, 2, O)}`).join('')}${disc(X, cy + ay + 58, 8, 'url(#mStahl)')}`; drehe('#sn', `translate(0 ${204 - v * 180})`);
    };
    finger(svg, { ab: () => { an = true; }, zug: (p, d) => {
      if (vorbei() || sperr > 0) return; v = enge(v + d[0] / 170, 0, 1); const r = o.rein ? d[1] : -d[1]; if (Math.abs(d[1]) < .4) return;
      if (v > AUF[0] - .04 || (o.rein ? h > .98 && r < 0 : h < .02 && r < 0)) h = enge(h + (o.rein ? -r : r) / 118, 0, 1); else if (r > 1.5 && warn <= 0) { warn = .9; f++; Ton.knarz(); brumm(40); sag('Zu wenig offen. So zerkratzt er die Welle, und jeder Kratzer wird ein Anriss.', 'rot'); }
    }, auf: () => { an = false; } });
    mal(); takt(svg, (dt) => {
      if (vorbei()) return false; sperr -= dt; warn -= dt; if (!an) v = Math.max(0, v - dt * 2.4);
      if (v > .88) { f++; sperr = .9; v = 0; h = o.rein ? 1 : 0; an = false; Ton.brzz(); brumm(90); sag('Überdehnt. Er federt nicht mehr zurück und kommt in den Müll. Nimm einen neuen.', 'rot'); }
      const zu = o.rein ? h <= .02 : h >= .98; if (!o.rein && !an && h > .02 && h < .98) h = Math.max(0, h - dt * 3); if (o.rein && !an && h > .02 && h < .98) h = Math.min(1, h + dt * 3); mal();
      if (zu && !o.rein) { Ton.pling(); schluss(Math.min(3, f), f ? '' : o.gut || 'Ab, und er ist heil geblieben.'); return false; }
      if (zu && o.rein && v < .16) { Ton.klick(); brumm(25); schluss(Math.min(3, f), f ? '' : o.gut || 'Klick. Er sitzt rundherum in der Nut.'); return false; } if (zu && o.rein && warn <= 0) { warn = 2; sag('Er liegt über der Nut. Jetzt loslassen.', 'gut'); } return true;
    });
  }

  // ---------- Anwärmen und aufschieben ----------
  function waermen(o) {
    const was = o.was || 'Zahnrad', lager = !!o.lager; let P0 = 20, T = 20, teil2 = false, h = 0, kipp = 0, f = 0, an = false, warn = 0, t = 0;
    const svg = rahmen('waermen', { titel: `${was} anwärmen`, text: 'Warm wird die Bohrung weiter, dann rutscht es ohne Schläge auf die Welle. Halt die Heizplatte ein, bis 90 bis 110 °C erreicht sind. Sie heizt nach!', ...o }, `${grundbild()}<g id="wt"></g>${kraft(271)}${tx(279, 17, '°C', 14)}`, reihe(taste('Halten: heizen', 'gk'), taste('Aufschieben', 'gs2', 'hell')));
    const stueckbild = (x, y, w) => `<g transform="translate(${x} ${y}) rotate(${w})">${lager ? box(-46, -13, 92, 26, 4, '#dfe6e8') + box(-46, -13, 92, 8, 3, '#b9c2c5') + Array.from({ length: 5 }, (_, i) => box(-36 + i * 16, -3, 9, 10, 3, 'url(#mStahl)')).join('') : box(-58, -15, 116, 30, 3, 'url(#gDunk)') + Array.from({ length: 15 }, (_, i) => `<path d="M${-54 + i * 7.7} -14l6 28" stroke="${O}" stroke-width="1.600" opacity=".7"/>`).join('') + box(-40, -24, 80, 10, 2, 'url(#mStahl)')}</g>`;
    const glut = () => `rgb(${Math.round(enge(90 + (P0 - 40) * 1.3, 90, 240))},${Math.round(enge(96 - (P0 - 60) * .3, 60, 100))},${Math.round(enge(100 - (P0 - 40) * .6, 44, 100))})`;
    const mal = () => {
      $('#wt').innerHTML = teil2 ? `${box(118, 84, 40, 140, 2, 'url(#mStahl)', L('M126 88V220M150 88V220', O, 1, .3))}${box(96, 192, 84, 34, 3, 'url(#gDunk)')}${stueckbild(138, 40 + h * 137, kipp)}<rect x="118" y="${84 + 0}" width="40" height="${Math.max(0, h * 137 - 58)}" fill="url(#mStahl)"/>` : `${box(48, 150, 190, 26, 6, glut())}${box(56, 176, 174, 34, 6, '#4b5558')}${disc(82, 193, 9, '#dfe5e7')}${L('M82 193V186', '#c23a2d', 3)}<rect x="146" y="184" width="66" height="19" rx="3" fill="#cfe0b8" stroke="${O}"/>${tx(179, 199, `${Math.round(T)} °C`, 17, '#33493a')}${stueckbild(142, 134, 0)}${P0 > 90 ? [0, 1, 2].map((i) => L(`M${92 + i * 46} 104q8 -12 0 -24t0 -24`, '#fff', 3, .28)).join('') : ''}`; zeigKraft(T / 160, 100 / 160, 10 / 160);
    };
    halten([$('#gk')], () => { an = true; }, () => { an = false; });
    finger(svg, { zug: (p, d) => {
      if (vorbei() || !teil2) return; kipp = enge(kipp + d[0] * .22, -20, 20); if (d[1] <= 0) return;
      if (Math.abs(kipp) > 6.5) { if (warn <= 0) { warn = .8; Ton.knarz(); sag('Es verkantet. Erst gerade richten, dann weiter.', 'rot'); } return; } h = Math.min(1, h + d[1] / 140); if (Math.random() < .12) Ton.wisch();
    } });
    $('#gs2').onclick = () => {
      if (vorbei() || teil2) return; if (T < 88) { Ton.nein(); return sag(`Bei ${Math.round(T)} °C geht es noch nicht auf die Welle.`, 'rot'); } if (T > 112) { f++; sag('Über 110 °C. Gerade noch gut gegangen, aber jetzt schnell.', 'rot'); } else sag('Jetzt schnell und gerade: Zieh es mit dem Finger ganz hinunter.', 'gut'); teil2 = true; h = 0; kipp = rnd(-9, 9); an = false; [$('#gk'), $('#gs2')].forEach((b) => { b.disabled = true; }); Ton.klack(); mal();
    };
    mal(); takt(svg, (dt) => {
      if (vorbei()) return false; t += dt; warn -= dt;
      if (!teil2) { P0 += (an ? (170 - P0) * .9 : (20 - P0) * .45) * dt; T += (P0 - T) * .55 * dt; if (T > 125) { f += 2; Ton.nein(); brumm(90); T = 20; P0 = 20; an = false; sag('Über 125 °C! Es läuft blau an, die Härte ist weg. Neues Teil, neuer Versuch.', 'rot'); } mal(); return true; }
      T -= (T - 20) * .085 * dt; kipp = enge(kipp + Math.sin(t * 2.3) * 7 * dt + Math.sin(t * 5.1) * 4 * dt, -20, 20); mal();
      if (h >= 1) { kipp = 0; mal(); Ton.klong(); brumm(30); schluss(Math.min(3, f), f ? '' : o.gut || 'Sitzt bis zum Anschlag. Beim Abkühlen schrumpft es fest.'); return false; }
      if (T < 68) { f++; teil2 = false; T = 55; P0 = 40; [$('#gk'), $('#gs2')].forEach((b) => { b.disabled = false; }); Ton.nein(); brumm(70); sag('Zu langsam, es ist auf halbem Weg festgeschrumpft. Abziehen und noch einmal wärmen.', 'rot'); } return true;
    });
  }

  // ---------- Fühlerlehre: Welches Blatt passt gerade noch? ----------
  /* stellen = [[Schlüssel, Beschriftung]], art = ring | gabel. Gemessen ist, was der Spieler misst. */
  function spaltmass(o) {
    const Z = zustand(o.j), gabel = o.art === 'gabel', S = gabel ? [['12', '1./2. Gang'], ['34', Getriebe.vorn(o.c)]] : ['1', '2', '3', '4'].map((g) => [g, `${g}. Gang`]).filter(([g]) => !direkt5(o.c) || g < 3).concat(direkt5(o.c) ? (gangzahl(o.c) > 5 ? ['5', '6'] : ['4', '5']).map((g) => [g, `${g}. Gang`]) : []), krank = gabel ? Z.gabel : Z.spalt;
    const wahr = Object.fromEntries(S.map(([k]) => [k, krank[k] || (gabel ? [.4, .5, .6] : [1.1, 1.2, 1.3])[Math.floor(Spiel.hash(`${o.j.id}|${k}|${o.art}`)() * 3)]])), MASS = 26, L0 = 34, da = {}; let i = 0, blatt = gabel ? .5 : .8, y = 0, an = false, warn = 0;
    const svg = rahmen('spaltmass', { neu: 1, text: `Stell mit − und + ein Blatt ein und zieh es mit dem Finger in den Spalt. Richtig ist das dickste, das noch hineingeht${gabel ? '.' : ', ohne zu wackeln.'}`, ...o }, `${grundbild('#b9c3bd')}<g id="fb"></g>`, `<div class="gangwahl">${S.map(([k, t], n) => `<button class="knopf hell" data-n="${n}">${t.replace(' Gang', '')}</button>`).join('')}</div><div class="gangwahl fuehler"><button class="knopf hell" id="fm" aria-label="Dünneres Blatt">−</button><b id="fw"></b><button class="knopf hell" id="fp" aria-label="Dickeres Blatt">+</button></div>${reihe(taste('Notieren'))}`);
    const mal = () => {
      const w = wahr[S[i][0]] * MASS, bx = 150 - w / 2, b = blatt * MASS, tief = 58, wackel = an && y > tief && blatt < wahr[S[i][0]] - .05 ? Math.sin(performance.now() / 60) * (w - b) / 2 : 0, zahnz = (x, r) => Array.from({ length: 9 }, (_, n) => `<rect x="${x}" y="${66 + n * 15}" width="${r}" height="9" fill="#eef3f4" stroke="${O}" stroke-width="1.200"/>`).join('');
      $('#fb').innerHTML = (gabel ? `${box(20, L0 + 28, bx - 20, 160, 3, 'url(#gDunk)')}${box(150 + w / 2, L0 + 28, 96, 160, 6, '#b9884a')}${tx(70, 56, 'Schiebemuffe', 16)}${tx(206, 56, 'Schaltgabel', 16)}` : `${box(16, 72, bx - 42, 146, 3, 'url(#gStahl)')}${box(bx - 26, 60, 26, 146, 2, 'url(#gDunk)')}${zahnz(bx - 24, 22)}${box(150 + w / 2, 60, 34, 146, 3, 'url(#gMess)')}${box(184 + w / 2, 76, 86, 142, 3, 'url(#gDunk)')}${tx(70, 50, 'Losrad', 16)}${tx(214, 50, 'Synchronring', 16)}`)
        + `<g transform="translate(${150 + wackel} ${-96 + y})">${box(-b / 2 - (b < 5 ? .6 : 0), 0, Math.max(b, 2.4), 150, 1, '#dfe5e7')}${box(-26, -34, 52, 40, 6, BLAU)}${tx(0, -8, blatt.toFixed(1).replace('.', ','), 20, '#fff')}</g>${da[S[i][0]] ? `<rect x="92" y="190" width="116" height="26" rx="7" fill="#1b2224" opacity=".9"/>${tx(150, 209, mm(da[S[i][0]]), 19, GRUEN)}` : ''}`;
      $('#fw').textContent = mm(blatt); document.querySelectorAll('.gangwahl [data-n]').forEach((q) => { const k = S[+q.dataset.n][0]; q.className = `knopf ${+q.dataset.n === i ? 'gelb' : 'hell'}${da[k] ? ' leise' : ''}`; });
    };
    document.querySelectorAll('.gangwahl [data-n]').forEach((b) => { b.onclick = () => { i = +b.dataset.n; y = 0; Ton.klack(); mal(); }; });
    const stell = (d) => () => { if (vorbei()) return; blatt = enge(Math.round((blatt + d) * 10) / 10, .1, 1.6); y = 0; Ton.raste(); mal(); }; $('#fm').onclick = stell(-.1); $('#fp').onclick = stell(.1);
    finger(svg, { ab: () => { an = true; }, zug: (p, d) => {
      if (vorbei()) return; const w = wahr[S[i][0]], zu = blatt > w + .02, stop = gabel ? 14 : 12; y = enge(y + d[1], 0, 104); if (zu && y > stop) { y = stop; if (warn <= 0) { warn = .8; Ton.tack(.5); brumm(20); sag(`${mm(blatt)} geht nicht hinein.`); } return; }
      if (y > 96 && warn <= 0) { warn = .8; if (w - blatt > .05) { Ton.wisch(); sag(`${mm(blatt)} fällt hinein und hat noch Luft.`); } else if (!da[S[i][0]]) { da[S[i][0]] = w; Ton.klick(); brumm(15); sag(`${mm(blatt)} geht mit leichtem Zug hinein. Das ist das Maß vom ${S[i][1]}.`, 'gut'); } }
    }, auf: () => { an = false; } });
    mal(); takt(svg, (dt) => { if (vorbei()) return false; warn -= dt; if (!an && y) y = Math.max(0, y - dt * 260); if (an || y) mal(); return true; });
    $('#gk').onclick = () => { if (vorbei()) return; const l = S.filter(([k]) => da[k]), rest = S.filter(([k]) => !da[k]); if (!l.length) { Ton.nein(); return sag('Du hast noch nichts gemessen.', 'rot'); } o.erg = `${l.map(([k, t]) => `${t} ${mm(da[k])}`).join(', ')}.${rest.length ? ` Nicht gemessen: ${Spiel.aufzaehlen(rest.map(([, t]) => t.replace(' Gang', '')))} Gang.` : ''}`; schluss(0, 'Notiert.'); };
  }

  // ---------- Lager vorspannen: Spiel messen, Scheiben dazu ----------
  function vorspannen(o) {
    const S = [.15, .3, .6, .7, .8, 1], soll = [.85, .9, .95, 1, 1.1, 1.15, 1.3][Math.floor(Math.random() * 7)], spiel = Math.round((soll - .4) * 100 + rnd(-2.4, 2.4)) / 100, da = new Set(); let h = 0, max = 0, f = 0, an = false;
    const svg = rahmen('vorspannen', { titel: 'Lager vorspannen', text: 'Zieh das Tellerrad mit dem Finger nach oben und lies die Messuhr ab. Zum Spiel kommen 0,40 mm Vorspannung dazu. So dick müssen die Scheiben zusammen sein.', ...o }, `${grundbild()}${P('M40 150H236V220H40Z', 'url(#mGuss)')}<g id="vd">${box(112, 128, 52, 74, 4, '#59646a')}${P('M58 116H218L206 140H70Z', 'url(#mStahl)', 1.6)}${Array.from({ length: 13 }, (_, i) => `<path d="M${68 + i * 11.6} 117l5 21" stroke="${O}" stroke-width="1.500" opacity=".6"/>`).join('')}${box(120, 100, 36, 18, 3, '#dfe6e8')}</g><g id="vs"></g>${L('M138 98V66', O, 5)}<g transform="translate(138 42)"><circle r="37" fill="#f8f9f4" stroke="${O}" stroke-width="3"/>${rays(0, 0, 20, (i) => `<path d="M0 -34v${i % 2 ? 4 : 8}" stroke="${O}" stroke-width="1.400"/>`)}${[0, 20, 40, 60, 80].map((v) => { const a = v / 100 * 6.283; return tx(Math.sin(a) * 21, -Math.cos(a) * 21 + 4, v, 11); }).join('')}<path id="vn" d="M0 6L0 -29" stroke="#c23a2d" stroke-width="2.400" stroke-linecap="round"/><circle r="3.500" fill="${O}"/></g>${tx(252, 46, '', 21, '#1f2a26', 'middle', 'id="vt"')}${tx(252, 26, 'Spiel', 15)}`,
      `<div class="gangwahl">${S.map((v, i) => `<button class="knopf hell" data-s="${i}">${v.toFixed(2).replace('.', ',')}</button>`).join('')}</div>${reihe(taste('Einlegen und festziehen'))}`);
    const summe = () => [...da].reduce((a, i) => a + S[i], 0), mal = () => { drehe('#vd', `translate(0 ${-h * 14})`); drehe('#vn', `rotate(${h * spiel * 360})`); $('#vs').innerHTML = [...da].map((i, n) => box(112, 214 - n * 6 - S[i] * 5, 52, Math.max(2, S[i] * 5), 1, '#c9a24a')).join(''); $('#vt').textContent = max > .97 ? mm(spiel, 2) : '…'; };
    finger(svg, { ab: () => { an = true; }, zug: (p, d) => { if (vorbei()) return; h = enge(h - d[1] / 60, 0, 1); if (h > max) max = h; if (h >= 1 || h <= 0) { if (Math.random() < .2) Ton.tack(.5); } mal(); }, auf: () => { an = false; } });
    document.querySelectorAll('[data-s]').forEach((b) => { b.onclick = () => { if (vorbei()) return; const i = +b.dataset.s; if (da.has(i)) da.delete(i); else da.add(i); Ton.tack(.5); b.classList.toggle('gelb', da.has(i)); sag(da.size ? `Zusammen ${mm(summe(), 2)}.` : 'Noch keine Scheibe gewählt.'); mal(); }; });
    mal(); takt(svg, (dt) => { if (vorbei()) return false; if (!an && h) { h = Math.max(0, h - dt * 4); mal(); } return true; });
    $('#gk').onclick = () => { if (vorbei()) return; if (max < .97) { Ton.nein(); return sag('Erst das Spiel messen: Zieh das Tellerrad ganz nach oben.', 'rot'); } const d = summe() - (spiel + .4); Ton.ratsche(); if (Math.abs(d) <= .056) return schluss(Math.min(3, f), f ? '' : 'Läuft ohne Spiel und lässt sich gerade noch von Hand drehen.'); f++; Ton.nein(); brumm(60); sag(d < 0 ? `${mm(summe(), 2)} sind zu wenig. Es wackelt noch, und das Tellerrad würde heulen.` : `${mm(summe(), 2)} sind zu viel. So läuft das neue Lager heiß.`, 'rot'); };
  }

  // ---------- Prüfung: Wellen drehen und jeden Zahn anschauen ----------
  function zahnbild(o) {
    const c = o.c, B = bau(c), Z = zustand(o.j).zahn, V = { ein: [1, 0, E], aus: [1, 0, A] }, alleR = ['ein', 'aus'].flatMap((w) => B[w].filter((e) => e[0] === 'rad' || e[0] === 'fest').map((e) => ({ w, e }))), PH = Object.fromEntries(Object.keys(Z).map((k, i) => [k, 6 + i * 5 + Math.random() * 3])), gef = {}; let q = 0, weg = 0, p0 = null, zug = 0;
    const BILD = { bruch: (x, y, w, k) => `<path d="M${x + 2} ${y - 4 * k}h${w - 4}v${7 * k}l-4 ${2 * k}l-5 -${3 * k}l-4 ${3 * k}h-${Math.max(1, w - 17)}z" fill="#14191b"/><path d="M${x + 2} ${y - 4 * k}h${w - 4}" stroke="#fff" stroke-width="1.400"/>`, gruben: (x, y, w, k) => [[.2, -3], [.45, 1], [.7, -2], [.32, 4], [.62, 5], [.82, 2]].map(([a, b]) => `<ellipse cx="${x + w * a}" cy="${y + b * k}" rx="1.900" ry="${1.5 * k + .3}" fill="#14191b"/>`).join(''), klauen: (x, y, w, k) => `<ellipse cx="${x + w / 2}" cy="${y}" rx="${w / 2 + 1}" ry="${5 * k}" fill="#fff8e0" stroke="#7b581b" stroke-width="1.200"/>` };
    /** Zahnweite in Linien: Kämmende Räder schieben ihre Zähne gleich weit, nur in Gegenrichtung */
    const phase = (w) => q * (w === 'ein' ? 1 : -1), kennt = (r) => (Z[r.e[6]] ? r.e[6] : r.w === 'aus' && r.e[1] === B.aus.find((x) => x[0] === 'rad')[1] && Z.antrieb ? 'antrieb' : '');
    const platz = (r, k) => { const n = zaehne(r.e[3]), p = ((PH[k] + phase(r.w)) % (2 * n) + 2 * n) % (2 * n), a = ((p + .5) / n - .5) * 3.05; return p < n ? [V[r.w][2] + Math.sin(a) * r.e[3], Math.cos(a)] : null; };
    const svg = rahmen('zahnbild', { neu: 1, text: 'Zieh nach oben oder unten, das dreht die Wellen. Fällt dir an einem Rad etwas auf, tipp darauf.', ...o }, `<rect x="-40" width="440" height="400" fill="#dbe1d8"/><g id="zb"></g>`, reihe(taste('Notieren')), '84 36 236 262');
    const mal = () => {
      $('#zb').innerHTML = ['ein', 'aus'].map((w) => B[w].map((e) => stueck(e, V[w], phase(w))).join('')).join('') + alleR.map((r) => { const k = kennt(r), s = k && platz(r, k); if (!s || s[1] < .12) return ''; const [, x, w0, , , kl] = r.e, w = r.e[0] === 'fest' ? 20 : w0; return Z[k] === 'klauen' ? BILD.klauen(kl === 'l' ? x - 4.5 : x + w - .5, V[r.w][2] + (s[0] - V[r.w][2]) * .72, 5, s[1]) : BILD[Z[k]](x, s[0], w, s[1]); }).join('') + Object.keys(gef).map((k) => { const r = alleR.find((x) => kennt(x) === k); return `<rect x="${r.e[1] - 5}" y="${V[r.w][2] - r.e[3] - 5}" width="${r.e[2] + 10}" height="${r.e[3] * 2 + 10}" rx="6" fill="none" stroke="#c23a2d" stroke-width="3.500"/>`; }).join('');
    }; mal();
    const NAME = (k) => (k === 'antrieb' ? 'Antriebsrad der Abtriebswelle' : Spiel.teilname(`wellen.${k}`, o.j)), SAGT = { bruch: 'ein Zahn ist ausgebrochen', gruben: 'Grübchen in den Zahnflanken', klauen: 'die Schaltklauen sind rund' };
    finger(svg, { ab: (p) => { p0 = p; zug = 0; }, zug: (p, d) => { zug += Math.abs(d[0]) + Math.abs(d[1]); if (zug < 7 || vorbei()) return; q += d[1] / 9; weg += Math.abs(d[1]) / 9; if (Math.random() < .12) Ton.raste(); mal(); }, auf: () => {
      if (!p0 || zug >= 7 || vorbei()) return; const l = alleR.map((r) => ({ r, d: Math.max(0, r.e[1] - 6 - p0[0], p0[0] - r.e[1] - (r.e[0] === 'fest' ? 82 : r.e[2] + 6)) + Math.max(0, Math.abs(p0[1] - V[r.w][2]) - r.e[3]) })).filter((x) => x.d < 6);
      const t = l.map((x) => ({ ...x, k: kennt(x.r) })).find((x) => { const s = x.k && platz(x.r, x.k); return s && s[1] > .3 && Math.abs(s[0] - p0[1]) < 24; }); if (!t) { Ton.klick(); return sag('An dieser Stelle sind alle Zähne heil.'); }
      gef[t.k] = 1; Ton.klack(); brumm(25); mal(); sag(`${NAME(t.k)}: ${SAGT[Z[t.k]]}.`, 'rot');
    } });
    $('#gk').onclick = () => { if (vorbei()) return; const g = Object.keys(gef); if (!g.length && weg < 14) { Ton.nein(); return sag('Du hast noch kein Rad ganz herumgedreht.', 'rot'); } o.erg = g.length ? `${g.map((k) => `${NAME(k)}: ${SAGT[Z[k]]}`).join('. ')}.` : 'Mir ist an keinem Zahn etwas aufgefallen.'; schluss(0, 'Notiert.'); };
  }

  // ---------- Kupplungsseil: Leerweg am Pedal ----------
  /* o.leer = Leerweg am Pedal in Millimetern */
  const kseil = (o) => einstellen('kseil', { titel: 'Kupplungsseil einstellen', text: `Dreh die Mutter am Seil, indem du Kreise malst. Am Pedal sollen rund ${o.leer || 20} mm Leerweg bleiben, bevor die Kupplung zu trennen beginnt.`, ...o }, {
    bild: `${grundbild()}${L('M20 20L52 30', O, 9)}<g id="ks">${L('M44 26Q84 60 82 120', O, 13)}${L('M44 26Q84 60 82 120', '#5d686c', 9)}<g transform="translate(84 122) rotate(24)">${box(-22, -5, 48, 15, 4, '#2a2f32', vf(-20, -3, 44, 11, 8))}</g></g>${L('M150 70H286', '#8d979b', 5)}<g id="km">${box(-15, -17, 30, 34, 4, '#c9a24a')}${L('M-15 -6H15M-15 6H15', O, 1.4, .6)}</g>${box(262, 40, 14, 62, 3, 'url(#mGuss)')}${tx(214, 150, 'Leerweg', 17)}${tx(214, 180, '', 30, '#1f2a26', 'middle', 'id="kt"')}`,
    mal: (v) => { drehe('#ks', `translate(0 ${(1 - v) * 12})`); drehe('#km', `translate(${172 + v * 66} 70)`); $('#kt').textContent = `${Math.round(42 - v * 44)} mm`; },
    start: .06, ziel: (42 - (o.leer || 20)) / 44, tol: .1, weg: .035, zug: 420, art: 'kreis', lose: 'Viel zu viel Leerweg. So trennt die Kupplung nicht ganz, und jeder Gang kratzt.', fest: 'Kein Leerweg mehr. Das Ausrücklager läuft ständig mit, und die Kupplung rutscht.', gut: `${o.leer < 20 ? 'Ein Fingerbreit' : 'Zwei Finger breit'} Luft, dann trennt sie. Genau richtig.` });

  // ---------- Kugelkopf abdrücken: Schaltseile, Schaltgestänge ----------
  PRESSEN.seilkugel = {
    bild: () => `${grundbild()}${P('M20 150H214V176H20Z', 'url(#mGuss)')}${box(108, 118, 22, 34, 3, 'url(#mStahl)')}${disc(119, 108, 19, 'url(#mStahl)')}<g id="ph">${P('M92 92q27 -30 54 0v32q-4 8 -10 4v-14h-34v14q-6 4 -10 -4z', '#2f373b')}${L('M144 98Q190 84 250 96', O, 13)}${L('M144 98Q190 84 250 96', '#8d979b', 9)}</g><g id="pp">${P('M78 142l96 -4v10l-96 6z', '#59646a')}${P('M172 132l82 -30l8 18l-86 32z', BLAU)}</g>`,
    mal: (p, v) => { drehe('#ph', `translate(0 ${p >= 1 ? -44 : -p * 7 - v * 3})`); drehe('#pp', `rotate(${v * 7 + p * 5} 92 148)`); },
  };

  /* Zwei Prüfungen, die ein anderes Spiel mit benutzen. Das Ergebnis muss auf genau dem Auftrag o landen, den sie bekommen. */
  const schaltprobe = (o) => gaenge({ ...o, neu: 1, pruef: 1 }), gabelmass = (o) => { o.art = 'gabel'; spaltmass(o); };
  Object.assign(Griff, { gangohr, gaenge, schaltprobe, seeger, waermen, spaltmass, gabelmass, vorspannen, zahnbild, kseil, getriebezustand: zustand });
})();
