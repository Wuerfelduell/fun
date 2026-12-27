/* Handspiele für Kardanwelle, Differential und Allrad.
   Prüfungen:  wackelwelle (an jedem Gelenk drehen und schauen), kardanuhr (Rundlauf an der Messuhr), schelle (Probegewicht suchen), kreuzkipp (Gelenke kippen),
               lastohr (Zug, Rollen, Schub), umfang (Maßband um jeden Reifen), engkreis (mit vollem Einschlag rollen), radprobe (angehobenes Vorderrad drehen), sperrmoment (Drehmomentschlüssel am Rad).
   Handgriffe: flanschpaar (Farbstrich ziehen, mit rein zur Deckung bringen), pfeilscheibe (Gelenkscheibe einsetzen), lagerzug (Mittellager vorspannen), ritzelmutter (genau zurück auf die Marke),
               tragbild (Kegel- und Tellerrad einstellen).
   Was krank ist, steht beim Fehler unter strang, siehe strangfaelle.js. */
(() => {
  const { enge, brumm, takt, finger, halten, kreisen, rahmen, schluss, vorbei, sag, tx, taste, reihe, fort, balken, at, drehe, grundbild, einstellen } = Griff, { box, disc, ring, P, L, rays } = Zeichne, { W, stange, mittel, zahnrad, lamellen, visko } = Strang;
  const $ = (q) => document.querySelector(q), O = '#23282b', GELB = '#f2b632', GRUEN = '#57d076', ROT = '#ff5a47', STAHL = 'url(#mStahl)', LACK = 'url(#gDunk)', NACHT = '#1b2224', rnd = (a, b) => a + Math.random() * (b - a), f1 = (x) => x.toFixed(1), komma = (v, n = 1) => v.toFixed(n).replace('.', ',');
  /** Alles, was am Antrieb gerade nicht stimmt, aus allen offenen Fehlern zusammen */
  function zustand(j) {
    const z = { ohr: [], hand: [], schlag: [.2, .3, .2], schelle: null, kipp: [], kreis: [.05, .05], umfang: {}, rad: '', moment: 72, rupft: 0 };
    Spiel.offene(j).forEach((v) => { let s = FEHLER[v.fehler].strang; if (typeof s === 'function') s = s(CARS[j.car]); if (!s) return; if (s.ohr) z.ohr.push(s.ohr); if (s.hand) z.hand.push(s.hand); if (s.kipp) z.kipp.push(s.kipp); if (s.kreis) z.kreis = z.kreis.map((q, i) => Math.max(q, s.kreis[i])); Object.assign(z.umfang, s.umfang); ['schlag', 'schelle', 'rad', 'moment', 'rupft'].forEach((k) => { if (s[k] !== undefined) z[k] = s[k]; }); });
    return z;
  }
  /** Totgang: Wer das eine Ende dreht, bewegt das andere erst, wenn das Spiel durchlaufen ist */
  const totgang = (g) => { let z = 0; return (x) => { z = enge(z, x - g, x + g); return z; }; };
  const ORTE = { davor: 'Welle nach vorn', vorn: 'Vorn', mitte: 'Mitte', hinten: 'Hinten', rohr: 'Rohr' };
  /** Punkte rund um eine liegende Walze: wie hoch ein Winkel im Bild steht und ob er vorn liegt */
  const rund = (w, r) => ({ y: -Math.sin(w / 57.296) * r, da: Math.cos(w / 57.296) > .05, q: Math.abs(Math.cos(w / 57.296)) });

  // ---------- Prüfung: an jedem Gelenk drehen und schauen, ob beide Seiten mitgehen ----------
  function wackelwelle(o) {
    const c = o.c, w = W(c), Z = zustand(o.j).hand, orte = [...(w.vtg ? ['davor'] : []), 'vorn', ...(w.mitte ? ['mitte'] : []), 'hinten', 'rohr'], n = orte.length, da = {}, art = {}, sicht = Object.fromEntries(Z.filter(([a]) => !a).map(([, x]) => [x, 1])); Z.forEach(([a, x]) => { if (a) art[a] = x; });
    const SPIEL = { klackt: 11, locker: 7, reisst: 9, gebrochen: 999, schwebt: 0, rau: 0 }, gummi = (ort) => (ort === 'vorn' && w.vorn === 'scheibe') || (ort === 'hinten' && w.hinten === 'scheibe'), muede = w.mitte ? 'mitte' : 'hinten', Y = 134;
    let i = 0, dreh = 20, folgt = totgang(0), links = 20, hoch = 0, weg = 0, lo = 0, hi = 0, ri = 0, an = false;
    const svg = rahmen('wackelwelle', { neu: 1, text: 'Tipp auf eine Stelle und dreh die Welle dort auf und ab. Gehen beide Seiten im selben Moment mit? Schau dabei auch rundherum.', ...o },
      `${grundbild('#4d5654')}<g id="wl">${orte.map((k, q) => `<g data-o="${q}">${box(8 + q * 284 / n, 8, 284 / n - 5, 30, 8, '#2c3533')}${tx(8 + (q + .5) * 284 / n - 2.5, 29, { davor: 'Vorderwelle' }[k] || ORTE[k], k === 'davor' ? 13 : n > 4 ? 15 : 17, '#dfe5e7', 'middle', `id="wo${q}"`)}</g>`).join('')}</g><g id="wb"></g><rect x="-40" y="196" width="380" height="40" fill="${NACHT}"/>${tx(150, 212, '', 16, '#fff', 'middle', 'id="wt"')}`, reihe(taste('Notieren', 'gk', 'hell')));
    const walze = (x, b, r, f, wi, innen = '') => `<rect x="${x}" y="${Y - r}" width="${b}" height="${2 * r}" rx="3" fill="${f}" stroke="${O}" stroke-width="1.600"/>${innen}`, punkt = (x, r, wi, fn) => { const p = rund(wi, r); return p.da ? fn(x, Y + p.y, p.q) : ''; };
    const mutter = (x, r, wi) => [0, 120, 240].map((a) => punkt(x, r, wi + a, (X0, y, q) => `<rect x="${X0 - 5}" y="${f1(y - 7 * q)}" width="10" height="${f1(14 * q)}" rx="1.500" fill="#dfe5e7" stroke="${O}" stroke-width="1.400"/>`)).join('');
    /** Kreuzgelenk um die Mitte: zwei Gabeln und dazwischen das Kreuz */
    const gelenk = (x, gebrochen) => `<g transform="translate(${x} ${Y})">${gebrochen ? `${P('M-34 -20H-16L-8 -8L-16 2L-34 6Z', LACK)}${P('M34 22H18L10 8L16 -4L34 -6Z', LACK)}${disc(4, 40, 4, '#c5ccd0', 1)}${disc(-14, 46, 3, '#c5ccd0', 1)}` : `${P('M-34 -22H-14L-4 -12V12L-14 22H-34Z', LACK)}${P('M34 -22H14L4 -12V12L14 22H34Z', LACK)}<g transform="rotate(${f1(links * .4)})">${box(-7, -30, 14, 60, 4, '#c5ccd0')}${disc(0, 0, 10, '#dfe5e7')}</g>`}</g>`;
    const mehl = (x) => [[-34, 38], [-18, 46], [20, 42], [32, 34], [0, 50], [-24, 32]].map(([a, b]) => `<ellipse cx="${x + a}" cy="${Y + b}" rx="8" ry="3.500" fill="#a5532a" opacity=".85"/>`).join('');
    const strich = (x, b, r, wi) => punkt(x, r, wi, (X0, y, q) => `<rect x="${X0}" y="${f1(y - 3.6 * q)}" width="${b}" height="${f1(7.2 * q)}" fill="${GELB}"/>`);
    const mal = () => {
      const ort = orte[i], k = art[ort], r = 44, dy = hoch, wl = links + 60, wr = dreh + 60; let s = '';
      if (ort === 'rohr') {
        s = walze(-10, 320, 38, w.rohr === 'Alu' ? 'url(#mAlu)' : LACK) + [0, 90, 180, 270].map((a) => punkt(20, 38, dreh + a, (x, y, q) => L(`M${x} ${f1(y)}H${x + 260}`, '#fff', 1.4 * q, .12))).join('');
        // Rundherum: Wuchtgewicht oder zwei leere Schweißpunkte, und die Delle
        s += sicht.gewicht ? punkt(214, 38, dreh + 150, (x, y, q) => [0, 22].map((d) => `<ellipse cx="${x + d}" cy="${f1(y)}" rx="4.500" ry="${f1(4.5 * q)}" fill="#e9eeef" stroke="#8a4b26" stroke-width="1.600"/>`).join('')) : punkt(204, 38, dreh + 150, (x, y, q) => `<rect x="${x}" y="${f1(y - 11 * q)}" width="42" height="${f1(22 * q)}" rx="2" fill="#c5ccd0" stroke="${O}" stroke-width="1.600"/>`);
        if (sicht.delle) s += punkt(110, 38, dreh + 215, (x, y, q) => `<ellipse cx="${x}" cy="${f1(y)}" rx="30" ry="${f1(15 * q)}" fill="#12181a" opacity=".75"/><path d="M${x - 24} ${f1(y + 9 * q)}Q${x} ${f1(y + 17 * q)} ${x + 24} ${f1(y + 9 * q)}" fill="none" stroke="#fff" stroke-width="2" opacity=".5"/>`);
      } else if (ort === 'mitte') {
        s = `${box(58, 64, 80, 128, 6, '#8d979b')}${box(68, 76, 60, 106, 5, k === 'schwebt' ? '#0f1416' : '#2a2f32')}${k === 'schwebt' ? L('M72 88l10 10l-6 12l12 8M124 84l-12 10l8 12l-12 8M74 172l10 -8l-4 -12M122 170l-12 -10l6 -10', '#d9c79a', 2.4) : L('M72 86H124M72 97H124M72 162H124M72 173H124', '#56636a', 1.6)}<g transform="translate(0 ${f1(dy)})">${walze(-10, 78, 26, LACK) + walze(130, 44, 24, LACK) + walze(76, 44, 30, STAHL)}${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => punkt(98, 24, dreh * .5 + a, (x, y, q) => `<ellipse cx="${x}" cy="${f1(y)}" rx="6" ry="${f1(6 * q)}" fill="#f1f5f6" stroke="${O}" stroke-width="1"/>`)).join('')}${walze(236, 90, 26, LACK)}${gelenk(206)}${strich(14, 40, 26, wr)}${strich(250, 44, 26, wr)}</g>`;
      } else {
        const g = gummi(ort), weit = k === 'gebrochen' ? 14 : 0, rk = ort === 'davor' ? 34 : r, versatz = sicht.versetzt && ort === 'hinten' ? 72 : 0, L0 = g ? 118 : 104, R0 = g ? 164 : 172 + weit;
        s = walze(-10, L0 - 8, 25, ort === 'vorn' || ort === 'davor' ? 'url(#mAlu)' : LACK) + walze(R0 + 24, 160, 25, ort === 'hinten' ? 'url(#mGuss)' : LACK) + walze(L0 - 20, 20, rk, STAHL) + walze(R0, 20, rk, STAHL)
          + (g ? walze(L0, R0 - L0, rk + 3, '#1d2326') + [18, 138, 258].map((a) => punkt(L0 + 9, rk + 3, wl + a, (x, y, q) => `<rect x="${x}" y="${f1(y - 8 * q)}" width="28" height="${f1(16 * q)}" rx="2" fill="#aab4b8" stroke="${O}" stroke-width="1.200"/>`)).join('') + (k === 'reisst' ? L(`M${L0 + 6} ${Y - 38}l9 12l-7 12l10 9M${L0 + 36} ${Y + 4}l-8 11l9 9l-9 10M${L0 + 14} ${Y + 22}l8 8`, '#d9c79a', 2.4) : '')
            : gelenk(L0 + (R0 - L0) / 2, k === 'gebrochen'))
          + mutter(L0 - 10, rk, wl + 40) + mutter(R0 + 10, rk, wr + 40 + (k === 'locker' ? Math.sin(weg * .3) * 16 : 0)) + strich(L0 - 46, 46, rk, ort === 'hinten' ? wr : wl) + strich(R0, 46, rk, (ort === 'hinten' ? wl : wr) + versatz);
      }
      // Rostmehl sitzt dort, wo das Gelenk trocken läuft
      if (k === 'klackt' || (sicht.rost && ort === muede)) s += mehl(ort === 'mitte' ? 206 : 146);
      $('#wb').innerHTML = s;
      orte.forEach((q, e) => at(`#wo${e}`, { fill: e === i ? GELB : da[q] ? GRUEN : '#dfe5e7' }));
    };
    const WORT = { klackt: 'Klack! Eine Seite dreht, die andere wartet.', locker: 'Da klopft es, und zwei Schrauben drehen mit.', reisst: 'Der Gummi klafft auf wie ein Maul.', gebrochen: 'Die eine Seite dreht, die andere steht still.', schwebt: 'Die Welle schwimmt im Gummi auf und ab.', rau: 'Man spürt jede einzelne Kugel.' };
    const genug = () => (orte[i] === 'rohr' ? hi - lo > 330 : weg > 90);
    const sage = () => { const ort = orte[i]; $('#wt').textContent = !genug() ? (ort === 'rohr' ? 'Einmal ganz herum drehen' : 'Auf und ab ziehen') : art[ort] ? WORT[art[ort]] : ort === 'rohr' ? (sicht.delle ? 'Da ist eine Delle im Rohr.' : sicht.gewicht ? 'Zwei blanke Schweißpunkte, kein Blättchen.' : 'Rundherum glatt, das Gewicht sitzt.') : sicht.versetzt && ort === 'hinten' ? 'Beide Seiten gehen mit. Und die Striche?' : sicht.rost && ort === muede ? 'Kein Spiel. Aber rostrotes Mehl.' : 'Beide Seiten gehen gleich mit.'; };
    const waehle = (q) => { i = q; dreh = lo = hi = links = 20; hoch = weg = 0; folgt = totgang(SPIEL[art[orte[i]]] || 0); mal(); sage(); };
    finger(svg, { ab: ([x, y]) => { if (vorbei()) return; if (y < 44) { const q = enge(Math.floor((x - 8) / (284 / n)), 0, n - 1); if (q !== i) { Ton.klick(); waehle(q); } return; } an = true; }, auf: () => { an = false; },
      zug: (p, d) => { if (vorbei() || !an) return; const k = art[orte[i]], v = -d[1] * 1.15; dreh += v; lo = Math.min(lo, dreh); hi = Math.max(hi, dreh); weg += Math.abs(v); links = k === 'gebrochen' ? links : folgt(dreh); if (k === 'schwebt') hoch = enge(hoch + d[1], -26, 26);
        if (Math.sign(v) !== ri && Math.abs(v) > .4) { ri = Math.sign(v); if (k === 'klackt' || k === 'locker') { Ton.tack(.7); brumm(12); } } if (k === 'rau' && Math.random() < .35) { Ton.knarz(); dreh += rnd(-1.5, 1.5); brumm(4); }
        if (genug() && !da[orte[i]]) { da[orte[i]] = 1; Ton.klack(); $('#gk').classList.toggle('hell', !orte.every((q) => da[q])); if (k) brumm(30); } mal(); sage(); } });
    waehle(0);
    $('#gk').onclick = () => { if (vorbei()) return; const rest = orte.filter((q) => !da[q]); if (rest.length) { Ton.nein(); return sag(`Noch nicht gedreht: ${Spiel.aufzaehlen(rest.map((q) => ORTE[q]))}.`, 'rot'); } schluss(0, 'Notiert.'); };
  }

  // ---------- Prüfung: Rundlauf an drei Stellen ----------
  function kardanuhr(o) {
    const S = zustand(o.j).schlag, X = [62, 150, 238], N = ['Vorn', 'Mitte', 'Hinten'], mess = [0, 0, 0], um = [0, 0, 0], UX = 246, UY = 62; let i = 0, w = 0;
    const svg = rahmen('kardanuhr', { neu: 1, text: 'Tipp auf eine Stelle, dort sitzt dann die Messuhr. Mal Kreise, das dreht die Welle. Nach einer ganzen Umdrehung kennst du den größten Ausschlag.', ...o },
      `${grundbild('#aebbb4')}<g id="ku">${box(-20, 128, 340, 44, 6, W(o.c).rohr === 'Alu' ? 'url(#mAlu)' : STAHL)}<g id="kl"></g></g>${X.map((x, q) => `<g data-q="${q}">${disc(x, 192, 13, '#fdfcf4')}${tx(x, 198, q + 1, 17)}</g>`).join('')}<g id="kt">${box(-3, 100, 6, 30, 1, '#dfe5e7')}${disc(0, 128, 4, '#dfe5e7', 1)}</g>${L(`M${UX} ${UY + 46}V104`, O, 7)}${Griff.messuhr(UX, UY, 46, 'kz')}${N.map((t, q) => tx(14, 34 + q * 24, '', 18, '#1f2a26', 'start', `id="km${q}"`)).join('')}`, reihe(taste('Notieren', 'gk', 'hell')));
    const liste = () => N.forEach((t, q) => { $(`#km${q}`).textContent = `${q + 1}  ${t}: ${um[q] >= 360 ? `${komma(mess[q])} mm` : um[q] ? 'noch drehen' : '…'}`; at(`#km${q}`, { fill: q === i ? '#8a5a00' : '#1f2a26' }); });
    const mal = () => { const a = S[i] * (1 - Math.cos(w / 57.296)) / 2; if (um[i]) mess[i] = Math.max(mess[i], a); Griff.uhrzeiger('kz', UX, UY, a); at('#ku', { transform: `translate(0 ${f1(-a * 7)})` }); at('#kt', { transform: `translate(${X[i]} ${f1(-a * 7)})` }); $('#kl').innerHTML = [0, 120, 240].map((q) => { const p = rund(w + q, 20); return p.da ? L(`M-20 ${f1(150 + p.y)}H320`, '#fff', 1.6 * p.q, .4) : ''; }).join(''); };
    const dr = kreisen((d) => { if (vorbei()) return; w += d; um[i] += Math.abs(d); if (Math.random() < .1) Ton.raste(); mal(); if (um[i] >= 360 && um[i] - Math.abs(d) < 360) { mess[i] = S[i]; Ton.klack(); $('#gk').classList.toggle('hell', um.some((q) => q < 360)); } liste(); });
    finger(svg, { ab: (p) => { if (vorbei()) return; const q = X.findIndex((x) => Math.hypot(x - p[0], 180 - p[1]) < 34); if (p[1] > 126 && q >= 0 && q !== i) { i = q; w = 0; Ton.klick(); liste(); mal(); } dr.ab(p); }, zug: dr.zug });
    liste(); mal();
    $('#gk').onclick = () => { if (vorbei()) return; const r = N.filter((_, q) => um[q] < 360); if (r.length) { Ton.nein(); return sag(`Noch keine ganze Umdrehung: ${Spiel.aufzaehlen(r)}.`, 'rot'); } schluss(0, `Größter Ausschlag ${komma(Math.max(...S))} mm.`); };
  }

  // ---------- Prüfung: eine Schlauchschelle als Probegewicht ----------
  function schelle(o) {
    const Z = zustand(o.j), fehlt = Z.schelle, rau = Z.ohr.length ? .55 : .04, CX = 98, CY = 122, R = 58, note = []; let a = 0, faehrt = 0, best = 9;
    /** Unwucht und Probegewicht als Zeiger addiert. Ohne Unwucht bringt die Schelle selbst eine hinein. */
    const stark = (w) => (fehlt === null ? Math.hypot(rau, .22) : 1.1 * Math.abs(Math.sin((w - fehlt) / 114.592)) + .05);
    const svg = rahmen('schelle', { neu: 1, text: 'Zieh die Schelle rund um das Rohr und fahr damit. Wird das Zittern kleiner, such daneben weiter. Mindestens vier Stellen.', ...o },
      `${grundbild('#4d5654')}${disc(CX, CY, R, W(o.c).rohr === 'Alu' ? 'url(#mAlu)' : LACK)}${disc(CX, CY, R - 8, NACHT)}<g id="sn"></g><g id="ss">${ring(CX, CY, R + 4, 5, '#c5ccd0')}${box(CX - 13, CY - R - 20, 26, 18, 3, '#dfe5e7')}${L(`M${CX - 6} ${CY - R - 11}H${CX + 6}`, O, 3)}</g>${box(196, 24, 92, 172, 10, NACHT)}${tx(242, 46, 'Zittern', 16, '#dfe5e7')}<rect x="226" y="58" width="32" height="126" rx="6" fill="#3a4246"/><rect id="sb" x="226" y="184" width="32" height="0" rx="6" fill="${GELB}"/>`, reihe(taste('Probefahrt'), taste('Notieren', 'gn', 'hell')));
    const mal = () => { drehe('#ss', `rotate(${f1(a)} ${CX} ${CY})`); $('#sn').innerHTML = note.map(([w, s]) => { const x = CX + Math.sin(w / 57.296) * (R - 22), y = CY - Math.cos(w / 57.296) * (R - 22); return `<circle cx="${f1(x)}" cy="${f1(y)}" r="7" fill="${s < .25 ? GRUEN : s < .55 ? GELB : ROT}" stroke="${O}" stroke-width="1.400"/>`; }).join(''); };
    const dazu = (p, d) => { const w = (q) => Math.atan2(q[0] - CX, CY - q[1]) * 57.296, e = w(p) - w([p[0] - d[0], p[1] - d[1]]); a = (a + ((e + 540) % 360) - 180 + 360) % 360; if (Math.random() < .1) Ton.raste(); };
    finger(svg, { ab: () => {}, zug: (p, d) => { if (vorbei() || faehrt > 0) return; dazu(p, d); mal(); } }); mal();
    takt(svg, (dt, t) => { if (vorbei()) return false; if (faehrt <= 0) return true; faehrt -= dt; const s = stark(a), h = enge(s, 0, 1.15) * 108 * (1 + Math.sin(t * 40) * .05); at('#sb', { y: f1(184 - h), height: f1(h), fill: s < .25 ? GRUEN : s < .55 ? GELB : ROT }); drehe('#ss', `translate(${f1(Math.sin(t * 60) * s * 3)} 0) rotate(${f1(a)} ${CX} ${CY})`); if (Math.random() < s * .3) Ton.knarz();
      if (faehrt <= 0) { const vorher = best; note.push([a, s]); best = Math.min(best, s); mal(); const weg = fehlt !== null && s < .25; sag(weg ? 'Fast weg! Genau hier fehlt ein Gewicht.' : note.length > 1 && s < vorher - .02 ? 'Besser als alle davor.' : note.length > 1 ? 'Nicht besser.' : 'Gemerkt. Jetzt an einer anderen Stelle.', weg ? 'gut' : ''); $('#gn').classList.toggle('hell', note.length < 4); } return true; });
    $('#gk').onclick = () => { if (vorbei() || faehrt > 0) return; if (note.some(([w]) => Math.abs(((w - a + 540) % 360) - 180) < 8)) { Ton.nein(); return sag('Dort bist du schon gefahren. Schieb die Schelle weiter.'); } faehrt = 1.1; Ton.surr(); };
    $('#gn').onclick = () => { if (vorbei()) return; if (note.length < 4) { Ton.nein(); return sag(`Vier Stellen rundherum brauchst du, sonst sagt es nichts. Bisher: ${note.length}.`, 'rot'); } if (fehlt !== null && best >= .25) o.erg = 'Auf einer Seite wird das Zittern kleiner, gegenüber größer. Die genaue Stelle hast du nicht getroffen.'; schluss(0, 'Notiert.'); };
  }

  // ---------- Prüfung: Kreuzgelenke der ausgebauten Welle kippen ----------
  function kreuzkipp(o) {
    const w = W(o.c), Z = zustand(o.j).kipp, orte = w.mitte ? [...(w.vorn === 'scheibe' ? [] : ['vorn']), 'mitte', ...(/flansch|joch/.test(w.hinten) ? ['hinten'] : [])] : ['vorn', 'hinten'], schritte = orte.flatMap((k) => [[k, 0], [k, 1]]), X = 142, Y = 118; let s = 0, f = 0, v = 0, lo = 0, hi = 0, hakt = 0;
    const svg = rahmen('kreuzkipp', { neu: 1, text: 'Die Welle liegt auf der Werkbank. Zieh das rechte Ende auf und ab und spür, ob es weich geht. Danach dasselbe um 90° gedreht.', ...o }, `${grundbild('#8a6a45')}${L('M-10 40H320M-10 96H320M-10 158H320M-10 204H320', '#6b4a22', 2, .5)}<g id="kk"></g>${tx(150, 34, '', 18, '#fff', 'middle', 'id="kn"')}${balken}`);
    const krank = () => Z.includes(schritte[s][0]);
    const mal = () => {
      const q = schritte[s][1], f0 = w.rohr === 'Alu' ? 'url(#mAlu)' : LACK, auge = (r) => `<g transform="scale(${r} 1)">${P('M22 -24H46V24H22L8 16H-8Q-16 0 -8 -16H8Z', f0)}${disc(0, 0, 15, '#c5ccd0')}${disc(0, 0, 9, '#8d979b', 1.2)}</g>`, gabel = (r) => `<g transform="scale(${r} 1)">${P('M22 -24H46V24H22L10 30H-9V18H4V-18H-9V-30H10Z', f0)}${box(-10, -38, 18, 10, 2, '#c5ccd0')}${box(-10, 28, 18, 10, 2, '#c5ccd0')}</g>`;
      $('#kk').innerHTML = `${box(-20, Y - 22, X - 26, 44, 4, f0)}<g transform="translate(${X} ${Y})">${q ? gabel(-1) : auge(-1)}<g transform="rotate(${f1(v)})">${box(42, -22, 130, 44, 4, f0)}${q ? auge(1) : gabel(1)}</g>${q ? '' : disc(0, 0, 15, '#c5ccd0') + disc(0, 0, 9, '#8d979b', 1.2)}</g>${krank() ? [[-16, 34], [12, 40], [26, 32]].map(([x, y]) => `<ellipse cx="${X + x}" cy="${Y + y}" rx="7" ry="3" fill="#a5532a" opacity=".9"/>`).join('') : ''}`;
      $('#kn').textContent = `Gelenk ${ORTE[schritte[s][0]].toLowerCase()}, ${q ? 'um 90° gedreht' : 'erste Richtung'}`;
    };
    const weiter = () => { s++; f = v = lo = hi = 0; fort(s / schritte.length); if (s >= schritte.length) { s = schritte.length - 1; return schluss(0, Z.length ? 'Gemerkt, welches hakt.' : 'Alle weich.'); } Ton.klack(); mal(); };
    finger(svg, { ab: () => {}, zug: (p, d) => {
      if (vorbei()) return; f = enge(f + d[1] * .42, -30, 30); const k = krank(), q = schritte[s][1], alt = v;
      // Krank: In der einen Richtung hält es eine Kerbe in der Mitte fest, in der anderen geht es nur schwer
      v = !k ? f : q ? f * .45 : Math.abs(f) < 11 ? f * .06 : f; if (k && !q && Math.abs(v - alt) > 8) { hakt++; Ton.klack(); brumm(35); sag(hakt > 1 ? 'Wieder. In der Mitte rastet es ein wie in einer Kerbe.' : 'Da war ein Ruck!', 'rot'); } else if (k && q) { if (Math.random() < .2) { Ton.knarz(); brumm(8); } sag('Das geht nur mit Gewalt.', 'rot'); } else if (!k) sag('Weich, ohne jeden Widerstand.', 'gut');
      lo = Math.min(lo, f); hi = Math.max(hi, f); mal(); if (lo < -20 && hi > 20) weiter(); } });
    mal();
  }

  // ---------- Prüfung: unter Zug, im Rollen und im Schub hinhören ----------
  function lastohr(o) {
    const c = o.c, Z = zustand(o.j).ohr, ART = { zug: 'Gas geben', rollen: 'Rollen lassen', schub: 'Motor\u00adbremse' }, SATZ = { zug: 'Bergauf, Gas', rollen: 'Leerlauf, Fuß weg', schub: 'Bergab, Fuß weg' }, da = {}, m = 210 / c.L; let art = 'zug', t = 0, weg = 0, tick = 0, neig = 0;
    const svg = rahmen('lastohr', { neu: 1, text: 'Immer Tempo 80, nur die Kraft ändert sich: Einmal zieht der Motor, einmal rollt er mit, einmal bremst er. Wann ist es laut?', ...o }, `<rect x="-40" width="380" height="400" fill="#cfdbd6"/><g id="lh"><path d="M-80 150H380V420H-80Z" fill="#5b6461"/><g id="ls">${Array.from({ length: 8 }, (_, i) => `<rect x="${-70 + i * 70}" y="184" width="36" height="5" fill="#e8ece9"/>`).join('')}</g><g id="lw" transform="translate(${(300 - c.L * m) / 2} 170) scale(${m.toFixed(3)})">${CarArt.draw(c.id, Karo.auto(o.j))}</g></g><rect x="10" y="8" width="280" height="24" rx="8" fill="${NACHT}" opacity=".9"/>${tx(20, 26, 'Geräusch', 17, '#dfe5e7', 'start')}<rect x="92" y="15" width="188" height="10" rx="5" fill="#3a4246"/><rect id="lp" x="92" y="15" width="0" height="10" rx="5" fill="${GELB}"/><rect x="10" y="194" width="280" height="22" rx="8" fill="${NACHT}" opacity=".9"/>${tx(150, 211, '', 17, '#fff', 'middle', 'id="lt"')}`,
      `<div class="gangwahl">${Object.entries(ART).map(([k, s]) => `<button class="knopf hell" data-r="${k}">${s}</button>`).join('')}</div>${reihe(taste('Notieren', 'gk', 'hell'))}`);
    const hoer = () => Z.map((e) => [e[art] || 0, e.wort]).sort((a, b) => b[0] - a[0])[0] || [0, ''], mal = () => { document.querySelectorAll('.gangwahl [data-r]').forEach((b) => { const k = b.dataset.r; b.className = `knopf ${k === art ? 'gelb' : 'hell'}${da[k] ? (da[k] > .5 ? ' laut' : ' leise') : ''}`; }); $('#gk').classList.toggle('hell', Object.keys(ART).some((k) => !da[k])); };
    document.querySelectorAll('.gangwahl button').forEach((b) => { b.onclick = () => { if (vorbei()) return; art = b.dataset.r; t = 0; Ton.klick(); mal(); }; }); mal();
    takt(svg, (dt) => {
      if (vorbei()) return false; t += dt; tick += dt; weg += dt * 260; const ziel = { zug: -6, rollen: 0, schub: 6 }[art]; neig += (ziel - neig) * Math.min(1, dt * 6); drehe('#lh', `rotate(${f1(neig)} 150 170)`); drehe('#ls', `translate(${f1(-(weg % 70))} 0)`);
      const [l, w] = hoer(), q = Math.max(.12, l + Math.sin(tick * 29) * .04 * l); at('#lp', { width: (enge(q, 0, 1) * 188).toFixed(0), fill: q > .55 ? ROT : q > .3 ? GELB : GRUEN });
      if (l > .3 && tick % .13 < dt) { if (/heult|singt/.test(w)) Ton.pfeif(w === 'singt' ? 760 : 560, .13, l * .03); else Ton.knarz(); }
      $('#lt').textContent = `${SATZ[art]}: ${l > .3 ? w : l > .06 ? `${w} ganz leise` : 'ruhig'}`; if (t > .5 && !da[art]) { da[art] = Math.max(l, .01); mal(); } return true;
    });
    $('#gk').onclick = () => { if (vorbei()) return; const r = Object.keys(ART).filter((k) => !da[k]); if (r.length) { Ton.nein(); return sag(`Noch nicht gehört: ${Spiel.aufzaehlen(r.map((k) => ART[k]))}.`, 'rot'); } schluss(0, 'Notiert.'); };
  }

  // ---------- Prüfung: Maßband um jeden Reifen ----------
  function umfang(o) {
    const c = o.c, Z = zustand(o.j).umfang, U = Math.round(2 * Math.PI * c.R * 10), R4 = [['vl', 'Vorn links'], ['vr', 'Vorn rechts'], ['hl', 'Hinten links'], ['hr', 'Hinten rechts']], mm = Object.keys(Z).length ? { vl: 0, vr: 0, hl: 0, hr: 0, ...Z } : { vl: 0, vr: 1, hl: -2, hr: -1 }, wert = {}, CX = 104, CY = 116, R = 76; let i = 0, w = 0;
    const svg = rahmen('umfang', { neu: 1, text: 'Leg das Maßband einmal rund um den Reifen, immer in der Mitte der Lauffläche. Beginn oben am gelben Punkt.', ...o },
      `${grundbild('#aebbb4')}${disc(CX, CY, R, '#2a2f32')}${rays(CX, CY, 36, () => `<path d="M0 ${-R}v8" stroke="#15181a" stroke-width="3"/>`)}${disc(CX, CY, R - 24, '#aab4b8')}${rays(CX, CY, 5, () => `<path d="M0 -10V${-(R - 28)}" stroke="#6d787d" stroke-width="12"/>`)}${disc(CX, CY, 13, '#dfe5e7')}<path id="ub" fill="none" stroke="${GELB}" stroke-width="6"/><circle id="up" r="10" fill="${GELB}" stroke="${O}" stroke-width="2"/>${R4.map(([k, t], q) => `${box(196, 14 + q * 50, 96, 44, 6, '#fdfcf4')}${tx(204, 31 + q * 50, t, 14, '#5b6461', 'start')}${tx(204, 51 + q * 50, '…', 18, '#1f2a26', 'start', `id="uw${k}"`)}`).join('')}`);
    const p = (g) => [CX + Math.sin(g / 57.296) * (R + 2), CY - Math.cos(g / 57.296) * (R + 2)];
    const mal = () => { const [x, y] = p(w), [a, b] = p(0); at('#up', { cx: f1(x), cy: f1(y) }); at('#ub', { d: w < 1 ? '' : `M${f1(a)} ${f1(b)}A${R + 2} ${R + 2} 0 ${w > 180 ? 1 : 0} 1 ${f1(x)} ${f1(y)}` }); R4.forEach(([k], q) => at(`#uw${k}`, { fill: q === i ? '#8a5a00' : '#1f2a26' })); };
    let an = false; finger(svg, { ab: ([x, y]) => { if (vorbei()) return; const [a, b] = p(w); an = Math.hypot(x - a, y - b) < 44; }, auf: () => { an = false; }, zug: ([x, y]) => {
      if (vorbei() || !an) return; const g = (Math.atan2(x - CX, CY - y) * 57.296 + 360) % 360, d = ((g - w + 540) % 360) - 180; if (Math.abs(d) > 60) return; const alt = w; w = enge(w + d, 0, 359.9); if (Math.floor(w / 12) !== Math.floor(alt / 12)) Ton.raste();
      if (w > 354) { const k = R4[i][0]; wert[k] = U + mm[k]; $(`#uw${k}`).textContent = `${wert[k]} mm`; Ton.klack(); brumm(15); i++; w = 0; an = false; if (i >= 4) { i = 3; const v = Object.values(wert), diff = Math.max(...v) - Math.min(...v); w = 359.9; mal(); return schluss(0, `Größter Unterschied: ${diff} mm.`); } sag(`${R4[i][1]}: wieder oben beginnen.`); } mal(); } });
    mal();
  }

  // ---------- Prüfung: mit vollem Einschlag im Kreis, kalt und warm ----------
  function engkreis(o) {
    const c = o.c, [kalt, warm] = zustand(o.j).kreis, m = 74 / c.L, CX = 104, CY = 116, R = 62; let l = 0, w = 0, t = 0, ph = 0, an = false, ein = 0;
    const svg = rahmen('engkreis', { neu: 1, text: 'Dreh das Lenkrad ganz nach rechts bis zum Anschlag und halt es dort. Er rollt dann im Schritttempo im Kreis.', ...o },
      `${grundbild('#6b7472')}<circle cx="${CX}" cy="${CY}" r="${R}" fill="none" stroke="#e8ece9" stroke-width="2" stroke-dasharray="9 9" opacity=".6"/><g id="kc"><g transform="scale(${m.toFixed(3)}) translate(${-c.L / 2} 0)">${Aufsicht.oben(c, o.j)}</g></g>${box(188, 12, 102, 30, 8, NACHT)}${tx(239, 33, 'Kalt', 18, '#fff', 'middle', 'id="kp"')}<g id="kr">${ring(238, 120, 42, 13, O)}${ring(238, 120, 42, 9, '#454f54')}${L('M198 120H278M238 120V160', '#454f54', 9)}${disc(238, 120, 13, '#59656a')}${disc(238, 78, 4, GELB, 0)}</g>${tx(150, 212, '', 17, '#fff', 'middle', 'id="kt"')}`, reihe(taste('20 Minuten fahren'), taste('Notieren', 'gn', 'hell')));
    const LOCK = 430, note = [0, 0], dr = kreisen((d) => { const alt = ein; ein = enge(ein + d * 1.5, 0, LOCK); if (Math.floor(ein / 60) !== Math.floor(alt / 60)) Ton.raste(); if (ein === LOCK && alt < LOCK) { Ton.klack(); brumm(20); } });
    finger(svg, { ab: (p) => { an = true; dr.ab(p); }, zug: (p) => { if (!vorbei()) dr.zug(p); }, auf: () => { an = false; } });
    takt(svg, (dt, T) => {
      if (vorbei()) return false; if (!an) ein = Math.max(0, ein - dt * 260); const roll = ein >= LOCK - 2 && an, s = ph ? warm : kalt; t += dt; let r = 0;
      if (roll) { l += dt; r = s > .3 ? s * (Math.sin(T * 21) > .2 ? 1 : 0) : 0; w += dt * (s > .3 ? 34 + r * 60 : 62); if (s > .3 && T % .3 < dt) { Ton.knarz(); brumm(18); } if (l > 1.6 && !note[ph]) { note[ph] = 1; Ton.klack(); mal(); } }
      drehe('#kr', `rotate(${f1(ein)} 238 120)`); const a = w / 57.296, q = R + r * 3; drehe('#kc', `translate(${f1(CX + Math.sin(a) * q)} ${f1(CY - Math.cos(a) * q)}) rotate(${f1(w + 180 + r * 5)})`); $('#kt').textContent = !roll ? (ein ? 'Weiter bis zum Anschlag' : 'Lenkrad im Kreis drehen') : s > .3 ? 'Er rubbelt und ruckt!' : s > .15 ? 'Ein leises Zerren' : 'Rollt ruhig herum'; return true;
    });
    const mal = () => { $('#kp').textContent = ph ? 'Warm' : 'Kalt'; $('#gk').classList.toggle('hell', !note[0] || ph > 0); $('#gn').classList.toggle('hell', !note[1]); };
    $('#gk').onclick = () => { if (vorbei()) return; if (!note[0]) { Ton.nein(); return sag('Zuerst kalt im Kreis rollen, sonst fehlt der Vergleich.', 'rot'); } if (ph) return; ph = 1; l = 0; ein = 0; Ton.surr(); sag('20 Minuten Landstraße. Jetzt ist der Antrieb warm. Noch einmal bis zum Anschlag!'); mal(); };
    $('#gn').onclick = () => { if (vorbei()) return; if (!note[1]) { Ton.nein(); return sag(note[0] ? 'Und warm? Manches zeigt sich erst nach 20 Minuten.' : 'Du bist noch gar nicht gefahren.', 'rot'); } schluss(0, 'Notiert.'); }; mal();
  }

  // ---------- Prüfung: angehobenes Vorderrad drehen ----------
  function radprobe(o) {
    const c = o.c, v4 = !visko(c), sp = mittel(c), lam = lamellen(c), AUS = lam ? '4 ALL' : sp ? 'frei' : zahnrad(c) ? 'S' : '2WD', EIN = lam ? '4 LO' : sp ? 'zu' : zahnrad(c) ? 'SA' : '4WD', rad = zustand(o.j).rad, schon = Strang.an(o.j) === 1, CX = v4 ? 112 : 150, CY = 112, R = 78; let an4 = false, zeit = 0, w = 0, v = 0, zieh = 0, muh = 0, los = 0; const note = { zwei: 0, vier: 0 };
    /** frei, zaeh, fest oder ruck: so fühlt es sich gerade an */
    const wie = () => (lam ? (!an4 ? { frei: 'frei', lasch: 'frei', fest: 'fest' }[rad] || 'zaeh' : zeit < .3 ? 'frei' : { frei: 'frei', ruck: 'ruck' }[rad] || 'fest') : !v4 ? rad || 'zaeh' : rad === 'fest' ? 'fest' : !an4 || zeit < (stange(c) || sp ? .3 : 1.6) ? 'frei' : rad || 'fest');
    const svg = rahmen('radprobe', { neu: 1, text: lam ? 'Leerlauf, Handbremse fest. Dreh das Rad im Kreis, zuerst in 4 ALL TIME, dann in 4 LO.' : sp ? 'Leerlauf, Handbremse fest. Dreh das Rad im Kreis, zuerst mit freier Sperre, dann mit eingelegter.' : v4 ? 'Dreh das Rad im Kreis, zuerst im Hinterradantrieb, dann mit Allrad.' : 'Leerlauf, Handbremse fest. Dreh das Rad im Kreis und spür, wie schwer es geht.', ...o },
      `${grundbild('#4d5654')}${box(-20, 198, 340, 40, 3, '#39423f')}<g id="rr">${disc(CX, CY, R, '#2a2f32')}${rays(CX, CY, 30, () => `<path d="M0 ${-R}v9" stroke="#15181a" stroke-width="3.500"/>`)}${disc(CX, CY, R - 24, '#aab4b8')}${rays(CX, CY, 5, () => `<path d="M0 -12V${-(R - 29)}" stroke="#6d787d" stroke-width="13"/>`)}${disc(CX, CY - R + 14, 6, GELB, 1.4)}${disc(CX, CY, 14, '#dfe5e7')}</g>${v4 ? `${box(206, 20, 86, 60, 8, NACHT)}${tx(249, 42, lam ? 'Hebel' : sp ? 'Sperre' : 'Antrieb', 15, '#9fb0b5')}${tx(249, 66, schon ? EIN : AUS, 22, '#fff', 'middle', 'id="ra"')}<circle id="rl" cx="249" cy="104" r="10" fill="#3a4246" stroke="${O}" stroke-width="2"/>` : ''}${tx(150, 215, '', 17, '#fff', 'middle', 'id="rt"')}`, reihe(...(v4 ? [taste(lam ? 'Auf 4 LO' : sp ? 'Sperre ein' : 'Allrad ein', 'ga4')] : []), taste('Notieren', 'gk', 'hell')));
    const dr = kreisen((d) => { zieh = d; muh += Math.abs(d); });
    finger(svg, { ab: dr.ab, zug: (p) => { if (!vorbei()) dr.zug(p); }, auf: () => { zieh = 0; } });
    if (v4) $('#ga4').onclick = () => { if (vorbei()) return; if (!note.zwei) { Ton.nein(); return sag(`Zuerst ${lam ? 'in 4 ALL TIME' : sp ? 'mit freier Sperre' : 'ohne Allrad'} drehen, sonst fehlt der Vergleich.`, 'rot'); } if (an4) return; an4 = true; zeit = 0; muh = 0; los = w; Ton.klack(); $('#ra').textContent = EIN; sag(schon ? `${sp ? 'Sie' : 'Er'} war schon eingelegt. Dreh noch einmal.` : `${lam ? '4 LO' : sp ? 'Die Sperre' : 'Allrad'} ist eingelegt. Dreh weiter.`); $('#ga4').classList.add('hell'); };
    takt(svg, (dt, T) => {
      if (vorbei()) return false; if (an4) zeit += dt; const k = wie(), soll = dt > 0 ? zieh / dt : 0; zieh = 0;
      if (k === 'frei') { v = soll ? v + (enge(soll, -700, 700) - v) * .35 : v * (1 - dt * .5); } else if (k === 'zaeh') v = soll ? Math.sign(soll) * Math.min(72, Math.abs(soll)) : v * (1 - dt * 9); else if (k === 'ruck') { v = soll && Math.abs(w + soll * dt - los) < 90 ? enge(soll, -220, 220) : 0; if (soll && !v && T % .4 < dt) { Ton.klong(); brumm(30); } } else { v = 0; if (soll && T % .35 < dt) { Ton.knarz(); brumm(15); } }
      w += v * dt; drehe('#rr', `rotate(${f1(w + (k === 'fest' && soll ? Math.sign(soll) * 1.2 : 0))} ${CX} ${CY})`); if (v4) at('#rl', { fill: lam ? (an4 ? GRUEN : '#3a4246') : !an4 && rad !== 'fest' ? '#3a4246' : an4 && rad === 'frei' && !stange(c) && !sp ? (T % .8 < .4 ? GRUEN : '#3a4246') : GRUEN });
      const satz = { frei: 'Dreht sich ganz leicht', zaeh: 'Langsam und zäh, wie in Honig', fest: 'Rührt sich nicht', ruck: 'Eine Vierteldrehung leer, dann steht es an' }[k]; $('#rt').textContent = muh < 60 ? 'Mal Kreise auf dem Rad' : satz;
      if (muh > 420 && (!an4 || zeit > 1.8)) { const n = an4 ? 'vier' : 'zwei'; if (!note[n]) { note[n] = 1; Ton.klack(); $('#gk').classList.toggle('hell', v4 ? !note.vier : false); if (v4 && !an4) sag(lam ? (k !== 'fest' ? 'So fühlt es sich in 4 ALL TIME an. Jetzt den Hebel auf 4 LO.' : 'Es sperrt schon in 4 ALL TIME! Probier trotzdem noch 4 LO.') : k !== 'fest' ? `So fühlt es sich ${sp ? 'mit freier Sperre an. Jetzt einlegen.' : 'ohne Allrad an. Jetzt einschalten.'}` : schon ? 'Es sperrt, und du hast noch gar nichts eingeschaltet. Schau, was oben eingelegt ist.' : sp ? 'Es sperrt schon, und der Hebel steht auf frei! Probier trotzdem noch mit eingelegter Sperre.' : 'Es sperrt schon im Hinterradantrieb! Probier trotzdem noch mit Allrad.'); } } return true;
    });
    $('#gk').onclick = () => { if (vorbei()) return; if (!note.zwei || (v4 && !note.vier)) { Ton.nein(); return sag(v4 && note.zwei ? (lam ? 'Und in 4 LO?' : sp ? 'Und mit eingelegter Sperre?' : 'Und mit Allrad?') : 'Dreh zuerst eine Weile am Rad.', 'rot'); } schluss(0, 'Notiert.'); };
  }

  // ---------- Prüfung: ab wie viel Newtonmeter rutscht die Sperre? ----------
  function sperrmoment(o) {
    const { moment: M, rupft } = zustand(o.j), CX = 96, CY = 122, skala = Math.max(120, M * 1.25), mitte = [226, 78]; let m = 0, w = 0, zieh = false, max = 0, rutsch = 0, t = 0;
    const svg = rahmen('sperrmoment', { neu: 1, text: 'Ein Hinterrad hängt in der Luft, das andere steht am Boden. Zieh gleichmäßig am Schlüssel, bis sich das Rad bewegt, und zieh noch ein Stück weiter.', ...o },
      `${grundbild('#4d5654')}<g id="sr">${disc(CX, CY, 74, '#2a2f32')}${rays(CX, CY, 28, () => '<path d="M0 -74v8" stroke="#15181a" stroke-width="3.500"/>')}${disc(CX, CY, 51, '#aab4b8')}${rays(CX, CY, 5, () => '<path d="M0 -12V-46" stroke="#6d787d" stroke-width="12"/>')}</g><g id="sk"><path d="M${CX - 9} ${CY}L${CX - 7} ${CY - 96}H${CX + 7}L${CX + 9} ${CY}Z" fill="${STAHL}" stroke="${O}" stroke-width="1.600"/>${box(CX - 10, CY - 124, 20, 48, 6, '#c23a2d')}${disc(CX, CY, 16, STAHL)}</g>${disc(...mitte, 54, '#c6ced1')}${disc(...mitte, 49, '#fdfcf4', 1)}${[0, .25, .5, .75, 1].map((q) => { const a = (-120 + q * 240) / 57.296; return tx(f1(mitte[0] + Math.sin(a) * 35), f1(mitte[1] - Math.cos(a) * 35 + 5), Math.round(skala * q / 5) * 5, 13); }).join('')}<path id="sz" d="M${mitte[0]} ${mitte[1] + 8}V${mitte[1] - 40}" stroke="#c23a2d" stroke-width="3" stroke-linecap="round"/>${disc(...mitte, 5, O, 0)}${tx(226, 162, '0 Nm', 24, '#fff', 'middle', 'id="sm"')}${tx(226, 186, '', 16, '#dfe5e7', 'middle', 'id="sw"')}`, reihe(taste('Ziehen<small>halten</small>'), taste('Notieren', 'gn', 'hell')));
    halten($('#gk'), () => { zieh = true; }, () => { zieh = false; });
    takt(svg, (dt) => {
      if (vorbei()) return false; t += dt; let dreht = false;
      if (zieh) { m = Math.min(M, m + dt * Math.max(38, M * .55)); if (m >= M - .01) { dreht = true; if (rupft && t % .7 < .35) { m = M * .72; dreht = true; } } } else m = Math.max(0, m - dt * 260);
      if (dreht) { rutsch += dt; w += dt * (rupft ? 70 : 34); max = M; if (rupft && t % .7 < dt) { Ton.klong(); brumm(45); } else if (Math.random() < .1) Ton.raste(); if (rutsch > 1) $('#gn').classList.remove('hell'); }
      drehe('#sr', `rotate(${f1(w)} ${CX} ${CY})`); drehe('#sk', `rotate(${f1((w % 60) - 20 + m / skala * 14)} ${CX} ${CY})`); drehe('#sz', `rotate(${f1(-120 + m / skala * 240)} ${mitte[0]} ${mitte[1]})`); $('#sm').textContent = `${Math.round(m)} Nm`; $('#sw').textContent = !max ? (m > 4 ? 'Das Rad hält noch' : '') : rupft ? 'Hängt und reißt los' : 'Rutscht gleichmäßig'; return true;
    });
    $('#gn').onclick = () => { if (vorbei()) return; if (rutsch <= 1) { Ton.nein(); return sag('Zieh weiter, bis sich das Rad eine Weile bewegt.', 'rot'); } schluss(0, `${M} Nm.`); };
  }

  // ---------- Handgriff: Farbstrich ziehen und später wieder zur Deckung bringen ----------
  /** Zwei Flansche von der Seite. w = Drehung der rechten Hälfte, strich = Farbstriche zeigen */
  const paar = (w, strich, alt) => {
    const Y = 118, r = 58, p = (x, wi, fn) => { const q = rund(wi, r); return q.da ? fn(x, Y + q.y, q.q) : ''; }, m = (x, wi) => [30, 150, 270].map((a) => p(x, wi + a, (X, y, q) => `<rect x="${X - 6}" y="${f1(y - 8 * q)}" width="12" height="${f1(16 * q)}" rx="2" fill="#dfe5e7" stroke="${O}" stroke-width="1.500"/>`)).join('');
    return `<rect x="-20" y="${Y - 26}" width="140" height="52" fill="url(#mAlu)" stroke="${O}" stroke-width="1.600"/><rect x="180" y="${Y - 30}" width="160" height="60" fill="${LACK}" stroke="${O}" stroke-width="1.600"/>${[0, 60, 120, 180, 240, 300].map((a) => { const q = rund(w + a, 30); return q.da ? L(`M184 ${f1(Y + q.y)}H330`, '#fff', 1.4 * q.q, .25) : ''; }).join('')}<rect x="112" y="${Y - r}" width="37" height="${2 * r}" rx="3" fill="${STAHL}" stroke="${O}" stroke-width="1.600"/><rect x="151" y="${Y - r}" width="37" height="${2 * r}" rx="3" fill="${STAHL}" stroke="${O}" stroke-width="1.600"/>${m(131, 0)}${m(169, w)}${strich ? p(112, 0, (X, y, q) => `<rect x="${X}" y="${f1(y - 4.5 * q)}" width="37" height="${f1(9 * q)}" fill="${GELB}"/>`) + p(151, w, (X, y, q) => `<rect x="${X}" y="${f1(y - 4.5 * q)}" width="37" height="${f1(9 * q)}" fill="${GELB}"/>`) : ''}${alt || ''}`;
  };
  function flanschpaar(o) {
    if (!o.rein) {
      let x0 = 0, ab = 0, weg = 0, schief = 0, an = false; const spur = [];
      const svg = rahmen('flanschpaar', { titel: 'Stellung markieren', text: 'Die Schrauben sind lose, aber noch sitzt die Welle in ihrer alten Stellung. Zieh einen geraden Strich über beide Flansche, von links nach rechts.', ...o }, `${grundbild('#4d5654')}<g>${paar(0, 0)}</g><path id="fs" fill="none" stroke="${GELB}" stroke-width="9" stroke-linecap="butt"/><circle cx="106" cy="118" r="10" fill="none" stroke="${GELB}" stroke-width="3" class="puls"/>`);
      return finger(svg, { ab: ([x, y]) => { if (vorbei()) return; an = x < 128 && Math.abs(y - 118) < 42; x0 = x; ab = y; weg = schief = 0; spur.length = 0; if (!an) sag('Beginn links, am gelben Kreis.'); }, auf: () => { if (an && !vorbei()) { an = false; at('#fs', { d: '' }); sag('Der Strich muss über beide Flansche gehen. Noch einmal.'); } },
        zug: ([x, y]) => { if (!an || vorbei()) return; spur.push([enge(x, 112, 188), y]); schief = Math.max(schief, Math.abs(y - ab)); weg = x; if (Math.random() < .3) Ton.wisch(); at('#fs', { d: `M${spur.map((p) => `${f1(p[0])} ${f1(p[1])}`).join('L')}` }); if (weg > 190) { an = false; schluss(schief > 16 ? 1 : 0, schief > 16 ? 'Krumm, aber man erkennt ihn.' : 'Ein Strich, zwei Hälften. So findest du die Stellung wieder.'); } } });
    }
    const loch = 60; let w = loch * (2 + Math.floor(Math.random() * 2)) + rnd(-18, 18), an = false, f = 0;
    const svg = rahmen('flanschpaar', { titel: 'Nach den Marken ansetzen', text: 'Dreh die Welle, bis der Strich auf beiden Flanschen eine Linie ist. Die Schrauben gehen in jedes Loch. Gewuchtet ist sie nur in einem.', ...o }, `${grundbild('#4d5654')}<g id="fp"></g>`, reihe(taste('Schrauben ansetzen')));
    const mal = () => { $('#fp').innerHTML = paar(w, 1); }; mal();
    finger(svg, { ab: () => { an = true; }, auf: () => { an = false; const z = Math.round(w / loch) * loch; if (!vorbei() && Math.abs(z - w) < 14) { w = z; Ton.raste(); mal(); } }, zug: (p, d) => { if (!an || vorbei()) return; w -= d[1] * 1.1; if (Math.random() < .06) Ton.raste(); mal(); } });
    $('#gk').onclick = () => { if (vorbei()) return; const r = ((w % 360) + 540) % 360 - 180, z = Math.abs(((w % loch) + loch) % loch); if (Math.min(z, loch - z) > 6) { Ton.nein(); return sag('So treffen die Löcher einander nicht. Dreh noch ein Stück.'); } if (Math.abs(r) < 8) { Ton.klack(); return schluss(Math.min(2, f), f ? 'Jetzt stehen die Striche beisammen.' : o.gut || 'Strich auf Strich.'); } f++; Ton.nein(); brumm(50); sag('Die Schrauben gingen hinein, aber die Striche passen nicht zusammen. Genau so dröhnt er ab 80.', 'rot'); };
  }

  // ---------- Handgriff: Gelenkscheibe, jeder Pfeil am Rand zeigt zu dem Arm, der dort anliegt ----------
  /** Von der Kante gesehen: links die drei Arme vom vorderen Flansch, rechts, um ein Loch versetzt, die drei vom hinteren */
  function pfeilscheibe(o) {
    const Y = 116, r = 74; let w = 60 + rnd(-20, 20), an = false, f = 0;
    const svg = rahmen('pfeilscheibe', { titel: 'Gelenkscheibe einsetzen', text: 'Links und rechts liegen die Arme der beiden Flansche an, immer abwechselnd. Auf dem Rand der Scheibe sind Pfeile: Jeder muss zu dem Arm zeigen, der an seinem Loch sitzt. Zieh auf und ab.', ...o }, `${grundbild('#4d5654')}<g id="ps"></g>`, reihe(taste('Einsetzen')));
    const am = (g, fn) => { const p = rund(g, r); return p.da ? fn(Y + p.y, p.q) : ''; }, arm = (g, links) => am(g, (y, q) => { const x = links ? 60 : 184; return `<rect x="${x}" y="${f1(y - 15 * q)}" width="56" height="${f1(30 * q)}" rx="4" fill="${STAHL}" stroke="${O}" stroke-width="1.800"/>${L(links ? `M${x + 4} ${f1(y)}h40` : `M${x + 52} ${f1(y)}h-40`, '#fff', 2, .4)}`; });
    const pfeil = (g, links) => am(g, (y, q) => `<g transform="translate(150 ${f1(y)}) scale(${links ? 1 : -1} ${q.toFixed(2)})"><path d="M-24 0L-8 -11V-4H22V4H-8V11Z" fill="#e3e7dc" stroke="${O}" stroke-width="1.200"/></g>`);
    const mal = () => { $('#ps').innerHTML = `<rect x="-20" y="${Y - 26}" width="86" height="52" fill="url(#mAlu)" stroke="${O}" stroke-width="1.600"/><rect x="234" y="${Y - 26}" width="86" height="52" fill="${LACK}" stroke="${O}" stroke-width="1.600"/><rect x="46" y="${Y - r + 6}" width="16" height="${2 * r - 12}" rx="3" fill="${STAHL}" stroke="${O}" stroke-width="1.800"/><rect x="238" y="${Y - r + 6}" width="16" height="${2 * r - 12}" rx="3" fill="${STAHL}" stroke="${O}" stroke-width="1.800"/><rect x="118" y="${Y - r - 3}" width="64" height="${2 * r + 6}" rx="8" fill="#1d2326" stroke="${O}" stroke-width="2"/>${L(`M126 ${Y - r + 4}V${Y + r - 4}M174 ${Y - r + 4}V${Y + r - 4}`, '#56636a', 2, .7)}${[0, 120, 240].map((g) => arm(g, 1) + arm(g + 60, 0)).join('')}${[0, 1, 2, 3, 4, 5].map((i) => pfeil(w + i * 60, i % 2 === 0)).join('')}`; };
    mal(); finger(svg, { ab: () => { an = true; }, auf: () => { an = false; const z = Math.round(w / 60) * 60; if (!vorbei() && Math.abs(z - w) < 16) { w = z; Ton.raste(); mal(); } }, zug: (p, d) => { if (!an || vorbei()) return; w -= d[1]; if (Math.random() < .06) Ton.raste(); mal(); } });
    $('#gk').onclick = () => { if (vorbei()) return; const loch = Math.round(w / 60); if (Math.abs(w - loch * 60) > 6) { Ton.nein(); return sag('So treffen die Löcher die Arme nicht. Dreh noch ein Stück.'); } if (loch % 2 === 0) { Ton.klack(); return schluss(Math.min(2, f), f ? 'Jetzt zeigt jeder Pfeil auf seinen Arm.' : o.gut || 'Jeder Pfeil zeigt auf seinen Arm. So ziehen die Fäden, und der Gummi hat Ruhe.'); } f++; Ton.nein(); brumm(40); sag('Die Schrauben passen, aber die Pfeile zeigen vom Arm weg. So drückt die Kraft auf den Gummi, statt an den Fäden zu ziehen, und er reißt bald.', 'rot'); };
  }

  // ---------- Handgriff: Kegel- und Tellerrad einstellen, bis Tragbild und Zahnspiel passen ----------
  /** tief: das Ritzel sitzt zu weit im Tellerrad (+) oder zu weit draußen (-), nah: das Tellerrad steht zu nah am Ritzel (+) oder zu weit weg (-) */
  function tragbild(o) {
    const wahl = [-2, -1, 1, 2], los = () => wahl[Math.floor(Math.random() * 4)], X = [44, 97, 150], UX = 250, UY = 92, [lo, hi] = W(o.c).luft || [.12, .2]; let tief = los(), nah = los(), n = 0, f = 0; const kurz = Math.abs(tief) + Math.abs(nah);
    const svg = rahmen('tragbild', { titel: 'Tragbild einstellen', text: `Wo das Ritzel die gelbe Farbe berührt, wird der Zahn blank. Diese Stelle gehört in die Mitte. Erlaubtes Zahnspiel: ${komma(lo, 2)} bis ${komma(hi, 2)} mm.`, ...o },
      `${grundbild('#3d4744')}${X.map((x) => `<path d="M${x - 24} 178Q${x - 30} 110 ${x - 17} 44H${x + 17}Q${x + 30} 110 ${x + 24} 178Z" fill="${STAHL}" stroke="${O}" stroke-width="1.800"/><path d="M${x - 18} 172Q${x - 23} 110 ${x - 12} 50H${x + 12}Q${x + 23} 110 ${x + 18} 172Z" fill="#d9a521" opacity=".8"/>`).join('')}<g id="tb"></g>${tx(97, 34, 'innen', 14, '#dfe5e7')}${tx(97, 196, 'außen', 14, '#dfe5e7')}${tx(10, 114, 'Kopf', 14, '#dfe5e7', 'middle', 'transform="rotate(-90 10 114)"')}${tx(184, 114, 'Fuß', 14, '#dfe5e7', 'middle', 'transform="rotate(90 184 114)"')}${Griff.messuhr(UX, UY, 42, 'tz')}${tx(UX, 160, '', 19, '#fff', 'middle', 'id="tm"')}${tx(UX, 178, 'Zahnspiel', 14, '#dfe5e7')}`,
      `${reihe(taste('Ritzelscheibe dünner', 'gr0', 'hell'), taste('Ritzelscheibe dicker', 'gr1', 'hell'))}${reihe(taste('Tellerrad weiter weg', 'gt0', 'hell'), taste('Tellerrad näher', 'gt1', 'hell'))}${reihe(taste('Passt so'))}`);
    const spiel = () => Math.max(0, (lo + hi) / 2 - (hi - lo) * .75 * nah - .003 * tief);
    // Die Tiefe vom Ritzel schiebt die Stelle zwischen Zahnkopf und Zahnfuß, der Abstand vom Tellerrad ein wenig nach innen oder außen
    const mal = () => { $('#tb').innerHTML = X.map((x) => `<ellipse cx="${f1(x + tief * 6)}" cy="${f1(111 - nah * 13)}" rx="${10 - Math.abs(tief)}" ry="26" fill="#eef3f4" stroke="#8d979b" stroke-width="1.200"/>`).join(''); Griff.uhrzeiger('tz', UX, UY, spiel()); $('#tm').textContent = `${komma(spiel(), 2)} mm`; }; mal();
    const dreh = (id, fn) => { $(id).onclick = () => { if (vorbei()) return; fn(); tief = enge(tief, -3, 3); nah = enge(nah, -3, 3); n++; Ton.raste(); mal(); sag('Neu zusammengesetzt und einmal rundherum gedreht.'); }; };
    dreh('#gr0', () => { tief--; }); dreh('#gr1', () => { tief++; }); dreh('#gt0', () => { nah--; }); dreh('#gt1', () => { nah++; });
    $('#gk').onclick = () => { if (vorbei()) return; if (!tief && !nah) { Ton.klack(); return schluss(Math.min(3, f + (n > kurz + 5 ? 1 : 0)), f || n > kurz + 5 ? 'Es passt. Das war viel Schrauberei.' : 'Mitten auf dem Zahn, und das Spiel stimmt. So läuft es leise und lang.'); }
      f++; Ton.nein(); brumm(40); sag(`${tief ? `Die blanke Stelle sitzt am ${tief > 0 ? 'Zahnfuß' : 'Zahnkopf'}. ` : ''}${nah ? `Das Zahnspiel ist zu ${nah > 0 ? 'klein' : 'groß'}, das Tellerrad steht falsch. ` : ''}So heult es vom ersten Kilometer an.`, 'rot'); };
  }

  // ---------- Handgriffe zum Einstellen ----------
  function lagerzug(o) {
    const y = 118;
    einstellen('lagerzug', { titel: 'Mittellager vorspannen', text: 'Die Welle ist verschraubt, nur das Mittellager ist noch lose. Schieb es nach vorn, in Fahrtrichtung: 2 bis 4 mm. Lässt du los, zieht der Gummi es zurück. Dann festziehen.', ...o }, {
      bild: `${grundbild('#4d5654')}${box(-20, y - 21, 340, 42, 4, LACK)}<g id="lz">${box(112, y - 58, 76, 116, 8, '#8d979b')}${box(121, y - 48, 58, 96, 6, NACHT)}${L(`M126 ${y - 38}H174M126 ${y - 28}H174M126 ${y + 28}H174M126 ${y + 38}H174`, '#56636a', 2)}${disc(121, y - 53, 4, '#dfe5e7')}${disc(121, y + 53, 4, '#dfe5e7')}${L(`M150 ${y - 58}V${y - 74}`, GELB, 4)}</g>${box(136, y - 24, 28, 48, 3, STAHL)}<g>${[0, 1, 2, 3, 4, 5, 6].map((q) => `${L(`M${150 - q * 14} 34v${q % 2 ? 7 : 12}`, '#fff', 2)}${q % 2 ? '' : tx(150 - q * 14, 28, q, 15, '#fff')}`).join('')}${L('M94 47H122', GRUEN, 6)}</g>${L('M44 202H16M25 195l-9 7l9 7', '#dfe5e7', 3)}${tx(54, 208, 'vorn', 17, '#dfe5e7', 'start')}`,
      mal: (v) => drehe('#lz', `translate(${f1(-v * 84)} 0)`), start: .02, ziel: .5, tol: .15, weg: .22, zug: -170, lose: 'Unter 2 mm. Sobald die Kraft kommt, wird der Gummi nach hinten gezogen und hängt schief.', fest: 'Zu weit. So ist der Gummi schon im Stand gespannt und reißt bald.', gut: '3 mm. Im Betrieb steht der Gummi jetzt gerade.' });
  }
  function ritzelmutter(o) {
    const cx = 150, cy = 118;
    einstellen('ritzelmutter', { titel: 'Mutter zurück auf die Marke', text: 'Die Mutter gibt den Lagern ihre Vorspannung. Dreh sie rechts herum, bis die gelben Striche fluchten, und noch eine Spur weiter. Die Spannhülse federt ein wenig zurück.', ...o }, {
      bild: `${grundbild('#4d5654')}${disc(cx, cy, 88, STAHL)}${[0, 60, 120, 180, 240, 300].map((a) => disc(cx + Math.cos((a + 30) / 57.296) * 68, cy + Math.sin((a + 30) / 57.296) * 68, 8, NACHT)).join('')}${disc(cx, cy, 50, '#8d979b')}${L(`M${cx} ${cy - 88}V${cy - 52}`, GELB, 7)}<g id="rm">${P(`M${cx - 23} ${cy - 40}H${cx + 23}L${cx + 46} ${cy}L${cx + 23} ${cy + 40}H${cx - 23}L${cx - 46} ${cy}Z`, '#dfe5e7')}${L(`M${cx} ${cy - 39}V${cy - 22}`, GELB, 7)}</g>${disc(cx, cy, 20, STAHL)}${L(`M${cx - 12} ${cy - 6}Q${cx} ${cy - 13} ${cx + 12} ${cy - 6}M${cx - 13} ${cy + 2}Q${cx} ${cy - 5} ${cx + 13} ${cy + 2}`, O, 1.4, .6)}`,
      mal: (v) => drehe('#rm', `rotate(${f1((v - .56) * 170)} ${cx} ${cy})`), start: .02, ziel: .6, tol: .05, weg: .05, zug: 300, art: 'kreis', lose: 'Zu locker. Ohne Vorspannung wandert das Ritzel, und im Schub heult es.', fest: 'Zu weit! Die Spannhülse ist überdrückt, und die Lager laufen heiß. Eine neue Hülse, und noch einmal.', gut: 'Genau dort, wo sie war, und eine Spur weiter. Der Flansch dreht sich weich.' });
  }

  Object.assign(Griff, { wackelwelle, kardanuhr, schelle, kreuzkipp, lastohr, umfang, engkreis, radprobe, sperrmoment, flanschpaar, pfeilscheibe, tragbild, lagerzug, ritzelmutter });
})();
