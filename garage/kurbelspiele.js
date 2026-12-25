/* Handspiele rund um Kolben und Kurbelwelle.
   Prüfungen:  zylstill (Zylinder abstellen und zuhören), rauchblick (wann raucht es?), zylblick (Endoskop), handdreh (Motor am Schlüssel drehen), axial (Längsspiel an der Messuhr),
               quetschfaden (Lagerspiel), buegel (Bügelmessschraube ablesen), innenmass (Innenmessgerät pendeln), stossspiel (Fühlerlehre am Kolbenring), kolbenuhr (oberer Totpunkt an der Messuhr).
   Handgriffe: entlasten (Motor abstützen), kran (Motor heraus- oder hineinschweben lassen), ringspreiz, versatz und spannband (Kolbenringe), kreuzschliff (honen), drehprobe (Lagerdeckel), keile (Ventilkeile).
   Alles Kranke kommt aus Kurbel (klang, rauch, dreht, schaden, werte). Die Zahlen auf dem Messblatt sind dieselben, die man hier abliest. */
(() => {
  const { enge, brumm, takt, finger, halten, kreisen, rahmen, schluss, vorbei, sag, tx, taste, reihe, fort, balken, at, drehe, grundbild, kraft, zeigKraft, wahl, beiWahl, zeigWahl } = Griff, { box, disc, ring, P, L, fins, vf } = Zeichne, K = Kurbel;
  const $ = (q) => document.querySelector(q), rnd = (a, b) => a + Math.random() * (b - a), aus = (l) => l[Math.floor(Math.random() * l.length)], zyl = (c) => Zylinder.bis(c.zyl), reihum = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
  const O = '#23282b', GELB = '#f2b632', GRUEN = '#57d076', ROT = '#ff5a47', BLAU = '#3d5f7d', STAHL = 'url(#mStahl)', ALU = 'url(#mAlu)', NACHT = '#1b2224', KOLBEN = '#b3bdc1', OEL = '#c9962c';
  const komma = (v, n = 2) => v.toFixed(n).replace('.', ','), liste = (l) => Spiel.aufzaehlen(l.map(String)), block = (c) => (Motorbau.B(c).guss ? 'url(#mGuss)' : ALU);
  const zettel = (x, y, t, w = 84, f = '#fff', id = '') => `<g ${id ? `id="${id}"` : ''}><rect x="${x - w / 2}" y="${y - 13}" width="${w}" height="26" rx="7" fill="${NACHT}" opacity=".93"/>${tx(x, y + 6, t, 18, f)}</g>`;
  const bereit = (ja) => { const e = $('#gk'); if (e) e.classList.toggle('hell', !ja); };
  /** Zündfolge als Liste, und bei wie viel Grad jeder Zylinder zündet. Zwei Umdrehungen sind ein ganzer Durchgang. */
  const folge = (c) => [...Motorbau.B(c).folge].map(Number), zuendet = (c, n) => 720 * folge(c).indexOf(n) / c.zyl;
  /** Messuhr: ein Strich ist ein Hundertstel, eine Runde ein Millimeter */
  const uhr = (x, y, r, id) => `${disc(x, y, r, '#c6ced1')}${disc(x, y, r - 5, '#fdfcf4', 1)}${reihum(50, (i) => { const w = i * 7.2 / 57.296, a = r - 8, b = i % 5 ? r - 13 : r - 18; return `<path d="M${(x + Math.sin(w) * a).toFixed(1)} ${(y - Math.cos(w) * a).toFixed(1)}L${(x + Math.sin(w) * b).toFixed(1)} ${(y - Math.cos(w) * b).toFixed(1)}" stroke="${O}" stroke-width="${i % 5 ? .9 : 1.7}"/>`; })}${[0, 20, 40, 60, 80].map((v) => { const w = v * 3.6 / 57.296; return tx((x + Math.sin(w) * (r - 26)).toFixed(1), (y - Math.cos(w) * (r - 26) + 5).toFixed(1), v, 14); }).join('')}<g id="${id}"><path d="M${x} ${y + 9}V${y - r + 11}" stroke="#c23a2d" stroke-width="2.600" stroke-linecap="round"/></g>${disc(x, y, 5, O, 0)}`;
  const zeiger = (id, x, y, mm) => drehe(`#${id}`, `rotate(${(mm * 360).toFixed(1)} ${x} ${y})`);
  /** Der Zylinder, an dem man am meisten sieht: Dort wird im Spiel gemessen, die anderen stehen danach auf dem Messblatt */
  const schlimmster = (l, wert) => l.reduce((a, b) => (wert(b) > wert(a) + .001 ? b : a));

  // ---------- Prüfung: einen Zylinder nach dem anderen abstellen ----------
  /* Klopft der Motor, zeigt die Kurve die Lautstärke. Klopft nichts, zeigt sie die Drehzahl: Fehlt ein gesunder Zylinder, fällt sie, beim schwachen kaum.
     Je nach Motor zieht man den Stecker ab, das Zündkabel oder lockert die Einspritzleitung. */
  function zylstill(o) {
    const c = o.c, Z = zyl(c), n = Z.length, still = K.klang(o.j), matt = Messwerte.zustand(o.j).matt || {}, anteil = (k) => (matt[k] === undefined ? 1 : matt[k]), leitung = Motorbau.B(c).sprit === 'pumpe', kabel = Motorbau.B(c).sprit === 'vergaser', quelle = Z.find((k) => still[k] !== undefined), laut = Spiel.offene(o.j).some((v) => v.klage === 'klopft') ? .66 : 0, b = 264 / n, x = (i) => 18 + b * (i + .5), w = Math.min(36, b - 5), N = 100;
    let ab = 0, q = 0, pegel = 0, t = 0, u = 1, wackel = 0, tick = 0; const da = {};
    const fehlt = Z.reduce((s, k) => s + 1 - anteil(k), 0), hoch = (v) => enge((v - .8) * 4.4, .02, 1), spur = Array(N).fill(laut ? 0 : hoch(1)), hin = laut ? 'hör ein paar Schläge lang zu' : 'schau, wie weit die Drehzahl fällt';
    const art = (k) => (k && k === quelle ? still[k] : 1), schlag = (quelle ? [[zuendet(c, quelle), 1], ...(still[quelle] > 1 ? [[zuendet(c, quelle) + 74, .8]] : [])] : folge(c).map((k, i) => [i * 720 / n, i % 2 ? .8 : 1])).map(([g, s]) => [(g + 14) % 720, s]);
    const svg = rahmen('zylstill', { neu: 1, text: leitung ? `Lockere an einer Einspritzdüse die Leitung, ${hin}, und zieh sie wieder fest. Dann die nächste.` : `Zieh einem Zylinder ${kabel ? 'das Zündkabel ab' : 'den Stecker'}, ${hin}, und steck ${kabel ? 'es' : 'ihn'} wieder an. Dann der nächste.`, ...o },
      `${grundbild('#aebbb4')}<g id="ym">${P('M8 30H292V124H8Z', block(c))}${Z.map((k, i) => `<rect x="${(x(i) - w / 2).toFixed(1)}" y="30" width="${w.toFixed(1)}" height="94" fill="#e9efe9" stroke="${O}" stroke-width="1.500"/><rect id="yf${k}" x="${(x(i) - w / 2 + 1).toFixed(1)}" y="31" width="${(w - 2).toFixed(1)}" height="20" fill="#f2992e" opacity="0"/><g id="yk${k}">${box(x(i) - w / 2 + 1, 0, w - 2, 30, 3, KOLBEN)}${L(`M${x(i) - w / 2 + 1} 7h${w - 2}M${x(i) - w / 2 + 1} 13h${w - 2}`, '#59646a', 2.4)}</g><g id="ys${k}">${leitung ? L(`M${x(i)} -14V12`, O, 7) + L(`M${x(i)} -14V12`, '#9aa5a9', 4) + box(x(i) - 8, 10, 16, 20, 2, '#c9a24a') + L(`M${x(i) - 3} 11v18M${x(i) + 3} 11v18`, O, 1.2, .5) : box(x(i) - 7, 8, 14, 23, 4, '#262c2f')}</g>${tx(x(i), 119, k, 17)}`).join('')}</g>
      <rect x="8" y="136" width="284" height="76" rx="9" fill="#0f1a16"/><path d="M14 202H286" stroke="#2f5a44" stroke-width="1.200"/><path id="yt" fill="none" stroke="${GRUEN}" stroke-width="2.200" stroke-linejoin="round"/>${tx(16, 153, laut ? 'Lautstärke' : 'Drehzahl', 14, '#8fc9a6', 'start')}${tx(284, 153, '', 15, '#fff', 'end', 'id="yu"')}<g id="yb"></g>`,
      wahl('z', Z.map((k) => [k, k])) + reihe(taste('Notieren', 'gk', 'hell')));
    const anders = () => Z.some((k) => da[k] && (laut ? Math.abs(art(k) - 1) > .1 : anteil(k) < .7)), fertig = () => anders() || Z.every((k) => da[k]);
    const mal = () => { zeigWahl('z', String(ab), Object.fromEntries(Z.map((k) => [k, da[k] ? 1 : 0]))); Z.forEach((k) => drehe(`#ys${k}`, k === ab ? 'translate(0 -11) rotate(9)' : '')); $('#yu').textContent = ab ? `Zylinder ${ab} ist ab` : 'alle laufen'; bereit(fertig()); $('#yb').innerHTML = Z.map((k, i) => (da[k] ? `<rect x="${(x(i) - w / 2).toFixed(1)}" y="${(202 - da[k] * 34).toFixed(1)}" width="${w.toFixed(1)}" height="${(da[k] * 34 + 1).toFixed(1)}" rx="2" fill="${GELB}" opacity=".45"/>` : '')).join(''); };
    beiWahl('z', (k) => { ab = ab === +k ? 0 : +k; t = 0; Ton.klick(); mal(); }); mal();
    takt(svg, (dt) => {
      if (vorbei()) return false; u += ((ab ? 1 - .13 * anteil(ab) : 1) - u) * Math.min(1, dt * 6); const alt = q; q = (q + dt * 760 * u) % 720; wackel += dt * (ab ? 34 : 50); t += dt;
      const war = (g) => (alt <= q ? g > alt && g <= q : g > alt || g <= q); pegel *= Math.exp(-dt * 9);
      if (laut) schlag.forEach(([g, s]) => { if (war(g)) { const v = laut * s * art(ab); pegel = Math.max(pegel, Math.min(1.05, v)); if (v > .04) { Ton.tack(v * 1.5); if (v > .5) brumm(8); } } });
      Z.forEach((k, i) => { const a = (q - zuendet(c, k)) / 57.296; drehe(`#yk${k}`, `translate(0 ${(42 + 21 * (1 - Math.cos(a))).toFixed(1)})`); const seit = ((q - zuendet(c, k)) % 720 + 720) % 720; at(`#yf${k}`, { opacity: k !== ab && seit < 70 ? (.95 - seit / 75).toFixed(2) : 0 }); });
      drehe('#ym', `translate(${(Math.sin(wackel) * (.3 + 1.2 * ((ab ? anteil(ab) : 0) + fehlt * .7))).toFixed(2)} 0)`); if (!laut) pegel = hoch(u + Math.sin(wackel) * fehlt * .012); tick += dt; if (tick > 1 / 45) { tick = 0; spur.push(pegel + rnd(.015, .05)); spur.shift(); at('#yt', { d: `M${spur.map((v, i) => `${(14 + i * 272 / (N - 1)).toFixed(1)} ${(202 - v * 44).toFixed(1)}`).join('L')}` }); }
      if (ab && !da[ab] && t > 1.7) { da[ab] = laut ? Math.max(.02, laut * art(ab) * 1.35) : hoch(u) * 44 / 34; Ton.raste(); mal(); } return true;
    });
    $('#gk').onclick = () => { if (vorbei()) return; if (fertig()) return schluss(0, 'Notiert.'); Ton.nein(); sag(`Noch nicht gehört: Zylinder ${liste(Z.filter((k) => !da[k]))}.`, 'rot'); };
  }

  // ---------- Prüfung: wann raucht es hinten? ----------
  function rauchblick(o) {
    const c = o.c, R = K.rauch(o.j), zwei = /^(p911|c300|mustang|w204|ram|rx8)$/.test(c.id), rohre = zwei ? [64, 236] : [214], farbe = o.j.farbe || c.farben[0], da = {}, LISTE = [['start', 'Start'], ['leer', 'Leerlauf'], ['stoss', 'Gasstoß'], ['gas', 'Vollgas']];
    let lauf = 0, zeit = 0, ruhig = 0, gas = false, gast = 0, stoss = 0, u = 0, warte = 0, puls = 0; const W = [], RAUCH = { klar: '#e3e9ea', blau: '#7f97cf', weiss: '#fbfdfd' };
    const svg = rahmen('rauchblick', { neu: 1, text: 'Starte ihn, lass ihn zwei Minuten im Leerlauf stehen und gib dann Gas. Schau dabei hinten zu.', ...o },
      `${grundbild('#8fa0a0')}<rect x="-40" y="168" width="440" height="240" fill="#6d7773"/>${P('M-20 -20H320V120Q312 146 286 148H14Q-12 146 -20 120Z', farbe)}<path d="M-20 74H320" stroke="#000" stroke-width="2" opacity=".25"/>${box(98, 34, 104, 25, 3, '#fdfcf4')}${tx(150, 53, 'W · 4711 K', 18)}${box(8, 14, 60, 30, 7, '#a8261c')}${box(232, 14, 60, 30, 7, '#a8261c')}${P('M4 124H296L284 150H16Z', '#2a3033')}${rohre.map((x) => `${disc(x, 146, 17, STAHL)}${disc(x, 146, 12, '#15181a')}`).join('')}<g id="rw"></g>
      <rect x="70" y="180" width="160" height="30" rx="8" fill="${NACHT}" opacity=".95"/>${tx(82, 201, '0:00', 19, '#fff', 'start', 'id="rz"')}${tx(218, 201, 'aus', 19, GELB, 'end', 'id="ru"')}`,
      `<div class="gangwahl">${LISTE.map(([k, t]) => `<span class="knopf hell" data-r="${k}" style="pointer-events:none;padding:8px 2px;font-size:14px;min-height:0">${t}</span>`).join('')}</div>` + reihe(taste('Starten', 'rs'), taste('Gas<small>halten</small>', 'rg', 'hell'), taste('Notieren', 'gk', 'hell')));
    const alles = () => LISTE.every(([k]) => da[k]), hak = (k) => { if (da[k]) return; da[k] = 1; Ton.klick(); const e = $(`[data-r="${k}"]`); if (e) e.classList.add('leise'); bereit(alles()); if (alles()) sag('Alles gesehen.', 'gut'); };
    $('#rs').onclick = () => { if (vorbei()) return; if (lauf) { lauf = 0; $('#rs').textContent = 'Starten'; Ton.klack(); return; } lauf = 1; zeit = 0; ruhig = 0; stoss = 0; $('#rs').textContent = 'Abstellen'; $('#rg').classList.remove('hell'); Ton.knarz(); setTimeout(() => Ton.knarz(), 120); setTimeout(() => Ton.surr(), 260); };
    halten($('#rg'), () => { gas = true; }, () => { gas = false; });
    /** So viel raucht es gerade, von 0 bis 1, und ob es weißer Dampf ist statt blauem Öl */
    const wann = () => (zeit < 14 ? 'start' : stoss > 0 ? (R.gas > (R.stoss || 0) ? 'gas' : 'stoss') : gas ? 'gas' : 'leer');
    takt(svg, (dt) => {
      if (vorbei()) return false; warte -= dt; puls -= dt; stoss -= dt; const g = lauf && gas; u += ((lauf ? (g ? 4200 : 820) : 0) - u) * Math.min(1, dt * (g ? 4 : 3));
      if (lauf) { zeit += dt * (g ? 3 : 26); if (g) { if (ruhig > 110) { stoss = 1.1; ruhig = 0; } gast += dt; ruhig = 0; } else { ruhig += dt * 26; gast = 0; } if (zeit > 14) hak('start'); if (ruhig > 118) hak('leer'); if (stoss > 0 && stoss < .3) hak('stoss'); if (g && stoss <= 0 && gast > 1.6) hak('gas'); }
      const s = Math.floor(zeit); $('#rz').textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; $('#ru').textContent = lauf ? `${Math.round(u / 50) * 50} U/min` : 'aus';
      if (lauf && puls <= 0) { puls = 50 / Math.max(500, u); Ton.surr(); }
      const f = lauf ? R[wann()] || 0 : 0, art = f <= .02 ? 'klar' : R.weiss[wann()] ? 'weiss' : 'blau'; if (lauf && warte <= 0) { warte = g ? .035 : .075; rohre.forEach((x, i) => { const v = R.seite === 'rechts' && zwei && !i ? 0 : f; if (v > .02 || Math.random() < .12) W.push({ x: x + rnd(-6, 6), y: 146, vx: rnd(-12, 12), vy: g ? rnd(10, 34) : rnd(2, 14), r: rnd(5, 8), a: v <= .02 ? .05 : art === 'weiss' ? .3 + v * .6 : .16 + v * .5, art: v > .02 ? art : 'klar', t: 0 }); }); }
      for (let i = W.length - 1; i >= 0; i--) { const p = W[i]; p.t += dt; p.x += p.vx * dt; p.y += (p.vy - p.t * 34) * dt; p.r += dt * (g ? 30 : 20); if (p.t > 2.1) W.splice(i, 1); } if (W.length > 130) W.splice(0, W.length - 130);
      $('#rw').innerHTML = W.map((p) => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${p.r.toFixed(1)}" fill="${RAUCH[p.art]}" opacity="${(p.a * (1 - p.t / 2.1)).toFixed(2)}"/>`).join(''); return true;
    });
    $('#gk').onclick = () => { if (vorbei()) return; if (alles()) return schluss(0, 'Notiert.'); Ton.nein(); sag(`Noch nicht gesehen: ${liste(LISTE.filter(([k]) => !da[k]).map(([, t]) => t))}.`, 'rot'); };
  }

  // ---------- Prüfung: Endoskop im Zylinder ----------
  /** Drei Bilder übereinander: oben die Ventile, in der Mitte die Wand, unten der Kolben. Mitte jeweils (150, 104) */
  const LAGE = ['Ventile', 'Wand', 'Kolbenboden'];
  function zylinderbild(c, w) {
    const X = 150, Y = 104, nass = w.ventiloel, H = 208, vier = !/^(golf2|fiat500|twingo|voyager|wrangler|c300|octavia|t4|golf4|ram|w124|duster)$/.test(c.id), teller = (x, y, r, f) => `${disc(x, y, r, f, 1.6)}${ring(x, y, r - 6, 1.6, '#5d5348')}${disc(x, y, r * .3, '#6d6257', .8)}${nass ? `<path d="M${x - r * .6} ${y - r * .2}q${r * .5} ${-r * .6} ${r * 1.1} ${-r * .1}" stroke="#fff3c4" stroke-width="5" stroke-linecap="round" opacity=".85" fill="none"/><ellipse cx="${x + r * .2}" cy="${y + r * .5}" rx="${r * .36}" ry="${r * .2}" fill="${OEL}" opacity=".8"/>` : ''}`;
    const oben = `<g transform="translate(0 ${-H})"><rect x="-40" width="380" height="${H}" fill="#8b8f8d"/>${vier ? teller(112, 74, 31, '#a59b8d') + teller(188, 74, 31, '#a59b8d') + teller(114, 142, 27, '#b3a58f') + teller(186, 142, 27, '#b3a58f') : teller(102, 104, 40, '#a59b8d') + teller(196, 104, 35, '#b3a58f')}${disc(X, vier ? 107 : 48, 11, '#2b2f31')}${disc(X, vier ? 107 : 48, 5, '#c9b27a')}${nass ? [[84, 176], [150, 186], [216, 172]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="7" ry="10" fill="${OEL}" opacity=".9"/>`).join('') : ''}</g>`;
    const schraffur = reihum(26, (i) => `M${-60 + i * 18} -4L${40 + i * 18} ${H + 4}M${-60 + i * 18} ${H + 4}L${40 + i * 18} -4`), glanz = w.poliert;
    const wand = `<rect x="-40" width="380" height="${H}" fill="${glanz ? '#dfe5e4' : '#aab1ae'}"/>${glanz ? '<path d="M96 -4V212M118 -4V212M206 -4V212" stroke="#fff" stroke-width="13" opacity=".75"/><path d="M140 -4V212M232 -4V212" stroke="#8d9794" stroke-width="4" opacity=".5"/>' : `<path d="${schraffur}" stroke="#7d8683" stroke-width="1.300" opacity=".85"/><path d="M104 -4V212" stroke="#fff" stroke-width="16" opacity=".22"/>`}
      ${w.riefen ? [[118, 9], [133, 4], [147, 13], [166, 6], [181, 3]].map(([x, b], i) => `<path d="M${x} ${10 + i % 2 * 18}Q${x + 2} 110 ${x - 1} ${206 - i % 3 * 16}" stroke="#4a4e4b" stroke-width="${b}" stroke-linecap="round" fill="none"/><path d="M${x + b / 2} ${20 + i % 2 * 18}V${190 - i % 3 * 16}" stroke="#d6dcd9" stroke-width="1.500" opacity=".8"/>`).join('') : ''}${w.rost ? `<path d="M-40 92Q60 104 150 98T340 96V122Q240 130 150 122T-40 120Z" fill="#9a5a2c"/>${reihum(26, (i) => disc(-20 + i * 14, 98 + (i * 7) % 20, 3 + i % 3, i % 2 ? '#7c4320' : '#b9733a', 0))}` : ''}${w.steg ? '<path d="M158 -4Q161 90 156 212" stroke="#4a4e4b" stroke-width="3" fill="none"/>' : ''}`;
    const boden = `<g transform="translate(0 ${H})"><rect x="-40" width="380" height="${H}" fill="${glanz ? '#d3dad8' : '#9ea5a2'}"/>${disc(X, Y, 84, '#8d8a83', 2.4)}${[[116, 78, 20], [184, 78, 20], [118, 134, 17], [182, 134, 17]].slice(0, vier ? 4 : 2).map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#7c7972" stroke="#5f5c56" stroke-width="1.500"/>`).join('')}
      ${w.verkokt ? `<path d="M66 104q6 -62 60 -80t96 34q28 48 -4 92t-92 32q-54 -16 -60 -78Z" fill="#241c17"/>${reihum(34, (i) => disc(80 + (i * 37) % 140, 40 + (i * 53) % 126, 3 + i % 5, i % 3 ? '#3a2d24' : '#15100d', 0))}<circle cx="150" cy="104" r="80" fill="none" stroke="${OEL}" stroke-width="7" opacity=".55"/>` : ''}${w.bodenoel || nass || w.steg || glanz ? `<circle cx="150" cy="104" r="78" fill="none" stroke="${OEL}" stroke-width="${w.bodenoel ? 17 : 9}" opacity=".6"/>${w.bodenoel ? `<path d="M112 92q34 -30 74 -6q18 30 -20 44q-44 6 -54 -38Z" fill="${OEL}" opacity=".62"/><path d="M126 90q20 -16 42 -6" stroke="#fff3c4" stroke-width="4" stroke-linecap="round" fill="none"/>` : ''}` : ''}
      ${w.wasser ? `<rect x="-40" y="-26" width="380" height="${H + 40}" fill="#4f8ea3" opacity=".88"/><path d="M60 40q30 -10 60 0t60 0t60 0M50 92q34 -11 68 0t68 0t68 0M64 148q30 -9 60 0t60 0t60 0" stroke="#d9f0f5" stroke-width="4" stroke-linecap="round" fill="none" opacity=".9"/>` : ''}</g>`;
    return oben + wand + boden;
  }
  function zylblick(o) {
    const c = o.c, Z = zyl(c), da = {}; let n = Z[0], y = 0, x = 0, ziel = 0, t = 0, zone = 1, fund = 0;
    const schau = (k) => K.schaden(o.j, k), krank = (k, z) => { const w = schau(k); return z === 0 ? w.ventiloel : z === 1 ? w.poliert || w.riefen || w.rost || w.steg : w.verkokt || w.wasser || w.bodenoel; };
    const svg = rahmen('zylblick', { neu: 1, text: `Die Kamera steckt im Loch der ${K.diesel(c) ? 'Glühkerze' : 'Zündkerze'}. Zieh das Bild hinauf und hinunter: Wand, Kolbenboden und oben die Ventile.`, ...o },
      `<rect x="-60" width="480" height="400" fill="#101415"/><clipPath id="ec"><circle cx="150" cy="104" r="96"/></clipPath><radialGradient id="eg" cx=".5" cy=".46" r=".56"><stop offset=".35" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".82"/></radialGradient><g clip-path="url(#ec)"><g id="eb"></g><circle cx="150" cy="104" r="97" fill="url(#eg)"/></g><circle cx="150" cy="104" r="97" fill="none" stroke="#3a4145" stroke-width="5"/>${zettel(150, 204, '', 190, '#fff', 'et')}`,
      wahl('z', Z.map((k) => [k, k])) + reihe(taste('Notieren', 'gk', 'hell')));
    const voll = (k) => [0, 1, 2].every((z) => da[`${k}${z}`]), fertig = () => fund || Z.every(voll), lade = () => { $('#eb').innerHTML = zylinderbild(c, schau(n)); }, mal = () => { zeigWahl('z', String(n), Object.fromEntries(Z.map((k) => [k, voll(k) ? 1 : 0]))); bereit(fertig()); }; lade(); mal();
    beiWahl('z', (k) => { n = +k; y = ziel = 0; x = 0; t = 0; Ton.klack(); lade(); mal(); });
    finger(svg, { zug: (p, d) => { ziel = enge(ziel + d[1] * 1.6, -208, 208); x = enge(x + d[0], -36, 36); }, auf: () => { ziel = Math.round(ziel / 208) * 208; } });
    takt(svg, (dt, s) => {
      if (vorbei()) return false; y += (ziel - y) * Math.min(1, dt * 9); drehe('#eb', `translate(${(x + Math.sin(s * 1.7) * 1.2).toFixed(1)} ${(y + Math.sin(s * 2.3)).toFixed(1)})`); const z = 1 - Math.round(y / 208); if (z !== zone) { zone = z; t = 0; } t += dt;
      const e = $('#et text'), wort = `Zylinder ${n}: ${LAGE[zone]}`; if (e.textContent !== wort) e.textContent = wort; if (t > .55 && Math.abs(y - (1 - zone) * 208) < 30 && !da[`${n}${zone}`]) { da[`${n}${zone}`] = 1; if (krank(n, zone)) fund = 1; Ton.raste(); mal(); } return true;
    });
    $('#gk').onclick = () => { if (vorbei()) return; if (fertig()) return schluss(0, 'Notiert.'); Ton.nein(); const r = Z.filter((k) => !voll(k)); sag(`Noch nicht ganz angesehen: Zylinder ${liste(r)}.`, 'rot'); };
  }

  // ---------- Prüfung: Motor von Hand durchdrehen ----------
  function handdreh(o) {
    const D = K.dreht(o.j), X = 126, Y = 116, n = o.c.wankel ? 4 : o.c.zyl, GEHT = { frei: [-1e4, 1e4], schwall: [-1e4, 1e4], zu: [-1.5, 1.5], stoss: [-88, 34], zaeh: [-8, 8] }[D.was], leicht = D.was === 'schwall' || /leicht|frei/.test(D.t); let a = 0, z = 0, F = 0, vor = 0, rueck = 0, f = 0, sperr = 0, zeigt = false, tick = 0, an = false, spritz = 0; const T = [];
    const svg = rahmen('handdreh', { neu: 1, text: `Der Schlüssel steckt an der ${o.c.wankel ? 'Exzenterwelle' : 'Kurbelwelle'}. Dreh mit dem Finger im Kreis, im Uhrzeigersinn. Schau auf die Kraft.`, ...o },
      `${grundbild('#aebbb4')}${P('M4 -20H250V240H4Z', block(o.c))}<g id="hr">${disc(X, Y, 74, '#2f373b')}${ring(X, Y, 64, 3, '#59646a')}${ring(X, Y, 54, 3, '#59646a')}${disc(X, Y, 42, STAHL)}${[0, 120, 240].map((w) => `<g transform="rotate(${w} ${X} ${Y})">${disc(X, Y - 30, 6, '#59646a')}</g>`).join('')}<path d="M${X} ${Y - 74}V${Y - 58}" stroke="${GELB}" stroke-width="6"/></g><path d="M${X - 8} ${Y - 88}h16l-8 13z" fill="${ROT}" stroke="${O}" stroke-width="1.200"/><g id="hs">${P(`M${X - 9} ${Y + 6}L${X - 7} ${Y - 128}H${X + 7}L${X + 9} ${Y + 6}Z`, BLAU)}${disc(X, Y, 17, '#c6ced1')}${disc(X, Y, 8, '#59646a')}</g><g id="hw"></g>${kraft(268)}${tx(276, 16, 'Kraft', 14)}`, reihe(taste('Notieren', 'gk', 'hell')));
    const fertig = () => zeigt, merke = (t) => { if (zeigt) return; zeigt = true; Ton.klick(); brumm(20); sag(t, 'gut'); bereit(true); };
    const kr = kreisen((d) => { if (vorbei() || sperr > 0) return; z += d * .8; }); finger(svg, { ab: (p) => { an = true; kr.ab(p); }, zug: kr.zug, auf: () => { an = false; } });
    /** Vor jedem oberen Totpunkt wird es schwerer, dahinter hilft die Luft beim Drehen */
    const berg = (w) => { const T0 = 720 / n, q = ((w % T0) + T0) % T0 / T0; return leicht ? .1 : .16 + .3 * Math.max(0, Math.sin((q - .35) / .65 * Math.PI)); };
    takt(svg, (dt) => {
      if (vorbei()) return false; sperr -= dt; tick -= dt; if (!an) z += (a - z) * Math.min(1, dt * 7);
      const war = a, ziel = enge(z, ...GEHT), last = D.was === 'zaeh' ? .5 : berg(a); a += (ziel - a) * Math.min(1, dt * (D.was === 'zaeh' ? 1.6 : 9)); const ueber = z - ziel, soll = Math.abs(ueber) > .5 ? .18 + Math.abs(ueber) * .021 : an && Math.abs(z - a) > .4 ? last : 0; F += (soll - F) * Math.min(1, dt * 11);
      if (Math.abs(a - war) > .25 && tick <= 0) { tick = .11; if (D.was === 'zaeh') Ton.knarz(); else Ton.wisch(); }
      if (F > .8) { f++; sperr = .8; z = a; Ton.nein(); brumm(90); sag('Mit Gewalt bricht hier nur noch mehr. Fühlen, nicht zerren.', 'rot'); }
      if (ueber > 3 && F > .36) vor += dt; if (ueber < -3 && F > .36) rueck += dt;
      if (D.was === 'schwall') { if (a > 70 && a < 250 && Math.random() < dt * 40) { if (!spritz) { spritz = 1; sag('Da kommt es!', 'gut'); } T.push({ x: 40, y: 34, vx: rnd(-26, 70), vy: rnd(-150, -70), t: 0 }); if (Math.random() < .3) Ton.blubb(); } if (a > 330) merke('Leer. Jetzt dreht er rundherum.'); }
      else if (D.was === 'frei') { if (Math.abs(a) > 340) merke('Einmal ganz herum.'); }
      else if (vor > .7 && rueck > .5) merke('Beide Richtungen probiert.'); else if (vor > .7 && vor < .75) { vor = .76; sag('Nach vorn ist hier Schluss. Und zurück?'); }
      for (let i = T.length - 1; i >= 0; i--) { const p = T[i]; p.t += dt; p.vy += 330 * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.t > 1.2) T.splice(i, 1); } $('#hw').innerHTML = D.was === 'schwall' ? `${disc(40, 38, 11, '#23282b')}${tx(40, 64, `Zyl. ${D.n}`, 15)}${T.map((p) => disc(+p.x.toFixed(1), +p.y.toFixed(1), 4, '#6fb3cb', 0)).join('')}` : '';
      drehe('#hr', `rotate(${a.toFixed(1)} ${X} ${Y})`); drehe('#hs', `rotate(${(a + enge(ueber, -40, 40) * .16).toFixed(1)} ${X} ${Y})`); zeigKraft(F, .3, .22); return true;
    });
    $('#gk').onclick = () => { if (vorbei()) return; if (fertig()) { o.extra = Math.min(15, f * 5); return schluss(0, 'Notiert.'); } Ton.nein(); sag(/frei|schwall/.test(D.was) ? 'Dreh ihn erst einmal ganz herum.' : 'Fühl erst nach vorn und dann zurück.', 'rot'); };
  }

  // ---------- Prüfung: Längsspiel der Kurbelwelle ----------
  function axial(o) {
    const v = K.werte(o.j).axial, UX = 74, UY = 82; let p = rnd(.2, .8) * v, null_ = rnd(-.3, .3), schieb = 0, genullt = false, knack = false;
    const svg = rahmen('axial', { neu: 1, text: 'Hebel die Kurbelwelle ganz nach hinten, stell die Uhr auf null, hebel sie nach vorn und lies ab.', ...o },
      `${grundbild('#aebbb4')}${P('M170 24H330V230H170Z', block(o.c))}${P('M188 70H330V170H188Z', '#1c2123')}<g id="aw">${box(120, 104, 210, 34, 3, STAHL)}${box(104, 58, 26, 126, 5, '#2f373b')}${vf(104, 62, 26, 118, 13)}${box(214, 82, 16, 78, 4, '#8b969b')}${box(272, 74, 16, 94, 4, '#8b969b')}</g>${box(196, 76, 15, 90, 2, '#c9a227')}${box(233, 76, 15, 90, 2, '#c9a227')}${L('M20 214V150H66', O, 9)}${L('M20 214V150H66', '#8d979b', 5)}${box(6, 206, 40, 16, 3, '#59646a')}${L(`M${UX} ${UY + 40}V150H104`, O, 0)}${box(UX + 20, 144, 12, 8, 1, '#c6ced1')}<g id="at">${box(UX - 6, 145, 30, 6, 1, '#dfe5e7')}${disc(104, 148, 3.6, '#dfe5e7', 1)}</g>${uhr(UX, UY, 52, 'au')}`,
      reihe(taste('Nach hinten<small>halten</small>', 'ah'), taste('Nach vorn<small>halten</small>', 'av')) + reihe(taste('Uhr auf null', 'an', 'hell'), taste('Ablesen', 'gk', 'hell')));
    halten($('#ah'), () => { schieb = -1; }, () => { schieb = 0; }); halten($('#av'), () => { schieb = 1; }, () => { schieb = 0; });
    $('#an').onclick = () => { if (vorbei()) return; null_ = p; genullt = true; Ton.klick(); sag('Die Uhr steht auf null.'); };
    takt(svg, (dt) => {
      if (vorbei()) return false; const war = p; p = enge(p + schieb * dt * .34, 0, v); if (schieb && p === war) { if (!knack) { knack = true; Ton.klack(); brumm(25); } } else if (p !== war) knack = false;
      drehe('#aw', `translate(${(-(p - v / 2) * 34).toFixed(1)} 0)`); drehe('#at', `translate(${(-(p - v / 2) * 34).toFixed(1)} 0)`); zeiger('au', UX, UY, p - null_); bereit(genullt && p - null_ > v - .008); return true;
    });
    $('#gk').onclick = () => { if (vorbei()) return; const m = p - null_; if (!genullt) { Ton.nein(); return sag('Die Uhr steht irgendwo. Ohne Null sagt sie nichts.', 'rot'); } if (Math.abs(m - v) > .008) { Ton.nein(); return sag(null_ > .008 ? 'Beim Nullstellen lag die Welle nicht ganz hinten an.' : 'Die Welle liegt noch nicht ganz vorn an.', 'rot'); } schluss(0, `${komma(v)} mm.`); };
  }

  // ---------- Prüfung: Lagerspiel mit dem Quetschfaden ----------
  function quetschfaden(o) {
    const d = PROBEN.lagerspiel.mess(o.j), l = [...d.p.map(([n, v]) => [`${n}`, v]), ...d.h.map(([n, v]) => [`H${n}`, v])], n = l.length, b = 284 / n, x = (i) => 8 + b * i, w = (v) => enge(1.05 / v, 4.5, 40), SK = [.03, .04, .06, .08, .12, .18], eng = Math.max(...l.map(([, v]) => v)), nah = SK.reduce((a, s) => (Math.abs(Math.log(s / eng)) < Math.abs(Math.log(a / eng)) ? s : a)); let s = 0, k = 0, p = 0;
    const svg = rahmen('quetschfaden', { neu: 1, text: 'Auf jedem Zapfen liegt ein Stück weicher Faden. Zieh die Deckel an und nimm sie wieder ab. Die Welle darf sich dabei nicht drehen.', ...o },
      `${grundbild()}${l.map(([t], i) => `${box(x(i) + 1.5, 34, b - 3, 76, 4, STAHL)}<g id="qf${i}">${L(`M${x(i) + 5} 72h${b - 10}`, '#4fae5f', 4)}</g>${tx(x(i) + b / 2, 128, t, n > 9 ? 13 : 17)}`).join('')}<g id="qd" transform="translate(0 -110)">${l.map((_, i) => `${P(`M${x(i) + 1} 104V44Q${x(i) + 1} 34 ${x(i) + 9} 34H${x(i) + b - 9}Q${x(i) + b - 1} 34 ${x(i) + b - 1} 44V104Z`, 'url(#mGuss)')}${disc(x(i) + b / 2, 52, Math.min(8, b * .24), STAHL)}`).join('')}</g><g id="qs"></g>`, '<div id="qt"></div>');
    const unten = (h) => { $('#qt').innerHTML = h; }; unten(reihe(taste('Halten: Deckel anziehen')));
    const skala = () => { $('#qs').innerHTML = `<rect x="8" y="142" width="284" height="72" rx="5" fill="#fdfcf4" stroke="${O}" stroke-width="1.600"/>${SK.map((v, i) => { const X = 34 + i * 46.5, h = w(v); return `<rect x="${X - 18}" y="${(174 - h / 2).toFixed(1)}" width="36" height="${h.toFixed(1)}" fill="#4fae5f"/>${tx(X, 210, komma(v), 15)}`; }).join('')}`; };
    const vergleich = () => { s = 3; skala(); sag('Vergleich diesen Faden mit der Skala auf der Packung. Welcher Streifen ist gleich breit?'); unten(`<div class="reihe">${SK.map((v) => `<button class="knopf hell" data-q="${v}">${komma(v)}</button>`).join('')}</div>`); document.querySelectorAll('[data-q]').forEach((e) => { e.onclick = () => { if (vorbei()) return; const q = +e.dataset.q; if (Math.abs(Math.log(q / eng)) < Math.abs(Math.log(nah / eng)) + .1) return schluss(0, `Etwa ${komma(q)} mm. Die anderen misst du genauso.`); Ton.nein(); sag(q < nah ? 'So breit ist er nicht.' : 'Er ist breiter als dieser Streifen.', 'rot'); }; }); }; // Liegt der Faden genau zwischen zwei Streifen, gilt jeder der beiden
    const gequetscht = () => { s = 2; l.forEach(([, v], i) => { $(`#qf${i}`).innerHTML = `<rect x="${(x(i) + 3).toFixed(1)}" y="${(72 - w(v) / 2).toFixed(1)}" width="${(b - 6).toFixed(1)}" height="${w(v).toFixed(1)}" rx="2" fill="#4fae5f"/>`; }); sag('Breit gequetscht heißt wenig Luft. Tipp auf den Faden, der am schmalsten geblieben ist.'); unten(''); };
    finger(svg, { ab: ([X, Y]) => { if (vorbei() || s !== 2 || Y > 134) return; const i = enge(Math.floor((X - 8) / b), 0, n - 1); if (l[i][1] < eng - .012) { Ton.nein(); return sag('Da ist einer noch schmaler.', 'rot'); } k = i; Ton.klick(); $('#qs').insertAdjacentHTML('beforebegin', `<rect x="${x(k) + .5}" y="32" width="${b - 1}" height="80" rx="5" fill="none" stroke="${GELB}" stroke-width="4"/>`); vergleich(); } });
    let zieh = false; halten($('#gk'), () => { zieh = true; }, () => { zieh = false; });
    takt(svg, (dt) => {
      if (vorbei() || s > 1) return false; if (s === 0) { p = enge(p + (zieh ? dt / 1.5 : -dt), 0, 1); drehe('#qd', `translate(0 ${(-110 + Math.min(1, p * 2) * 110).toFixed(1)})`); if (zieh && p > .5 && Math.random() < dt * 14) Ton.ratsche(); if (p >= 1) { s = 1; p = 0; Ton.klack(); brumm(30); sag('Klack, Drehmoment erreicht. Deckel wieder ab.'); $('#gk').disabled = true; } return true; }
      p += dt / .8; drehe('#qd', `translate(0 ${(-enge(p, 0, 1) * 110).toFixed(1)})`); if (p < 1) return true; gequetscht(); return false;
    });
  }

  // ---------- Prüfung: Bügelmessschraube ----------
  /** Skala wie am Gerät: oben ganze, unten halbe Millimeter, auf der Trommel die Hundertstel */
  function schraube(v) {
    const E = 168, PX = 25, Y = 112, h = Math.round(v * 100) % 50, m0 = Math.floor(v + 1e-6), l = Array.from({ length: 7 }, (_, i) => m0 - i);
    return `${box(-30, Y - 42, E + 34, 84, 0, '#dfe5e7')}${L(`M-30 ${Y}H${E}`, O, 1.8)}${l.map((m) => { const x = E - (v - m) * PX; return `<path d="M${x.toFixed(1)} ${Y}v${m % 5 ? -13 : -20}" stroke="${O}" stroke-width="1.700"/>${m % 5 ? '' : tx(x.toFixed(1), Y - 24, m, 17)}`; }).join('')}${l.map((m) => { const x = E - (v - m - .5) * PX; return x < E - .5 ? `<path d="M${x.toFixed(1)} ${Y}v12" stroke="${O}" stroke-width="1.700"/>` : ''; }).join('')}
      <clipPath id="btr"><rect x="${E}" y="${Y - 70}" width="140" height="140"/></clipPath>${P(`M${E} ${Y - 54}L${E + 34} ${Y - 70}H310V${Y + 70}H${E + 34}L${E} ${Y + 54}Z`, '#b9c2c5')}<g clip-path="url(#btr)">${reihum(9, (i) => { const q = h + i - 4, y = Y - (i - 4) * 11.5, z = ((q % 50) + 50) % 50; return `<path d="M${E + 1} ${y}h${z % 5 ? 15 : 25}" stroke="${O}" stroke-width="${z % 5 ? 1.3 : 2}"/>${z % 5 ? '' : tx(E + 44, y + 6, z, 18)}`; })}</g>`;
  }
  function buegel(o) {
    const kolben = o.pid === 'kolbenmass', q = kolben ? schlimmster(K.werte(o.j).zyl, (z) => -z.kolben) : schlimmster(K.werte(o.j).zyl, (z) => z.zapfen[0] - z.zapfen[1]), M = kolben ? [['Hemd', q.kolben]] : [['quer', q.zapfen[0]], ['längs', q.zapfen[1]]]; let i = 0, s = 0, a = 0, klicks = 0, f = 0;
    const svg = rahmen('buegel', { neu: 1, text: `${kolben ? `Kolben ${q.n}, einen Zentimeter über der Unterkante` : `Kurbelzapfen von Zylinder ${q.n}`}. Dreh an der Trommel, bis die Ratsche dreimal klickt.`, ...o }, '<g id="bb"></g>', '<div id="bt"></div>');
    const bild = () => {
      const z = 1 - enge(a / 700, 0, 1), sp = 128 + z * 46; $('#bb').innerHTML = s ? `${grundbild('#aebbb4')}${zettel(150, 24, M[i][0], 90)}${schraube(Math.round(M[i][1] * 100) / 100)}` : `${grundbild('#aebbb4')}${kolben ? `<g transform="translate(88 114) scale(.62)">${K.satz({ kolben: 1 })}</g>` : `${disc(88, 114, 40, STAHL)}${disc(88, 114, 6, '#59646a')}<g transform="rotate(${i ? 90 : 0} 88 114)"><path d="M88 80V96" stroke="${GELB}" stroke-width="5" stroke-linecap="round"/></g>`}<path d="M40 114H28Q18 60 62 34Q120 8 176 46L196 92V136H176V108Q160 66 110 62Q66 62 56 96V136H40Z" fill="${BLAU}" stroke="${O}" stroke-width="2"/>${box(38, 106, 11, 16, 1, '#dfe5e7')}${box(sp, 107, 196 - sp + 4, 14, 1, '#dfe5e7')}${box(196, 101, 40, 26, 2, '#c6ced1')}${box(222 + z * 24, 96, 44, 36, 4, '#8b969b')}${vf(224 + z * 24, 98, 40, 32, 9)}${box(266 + z * 24, 104, 14, 20, 3, '#59646a')}${zettel(150, 196, `${M[i][0]}, ${klicks} von 3 Klicks`, 190)}`;
    };
    const lies = () => {
      const v = Math.round(M[i][1] * 100) / 100, h = Math.round(v * 100) % 50, falsch = [v + (Math.round(v * 100) % 100 >= 50 ? -.5 : .5), v - h / 100 + (50 - h) / 100, v + 1, v - .1].map((x) => Math.round(x * 100) / 100).filter((x, k, l) => Math.abs(x - v) > .005 && l.indexOf(x) === k).slice(0, 3);
      sag('Ganze Millimeter oben, halbe unten, die Hundertstel auf der Trommel. Wie viel ist das?'); $('#bt').innerHTML = `<div class="reihe">${[v, ...falsch].sort((x, y) => x - y).map((x) => `<button class="knopf hell breit" data-b="${x}">${komma(x)}</button>`).join('')}</div>`;
      document.querySelectorAll('[data-b]').forEach((e) => { e.onclick = () => {
        if (vorbei()) return; const x = +e.dataset.b; if (Math.abs(x - v) > .005) { f++; Ton.nein(); return sag(Math.abs(Math.abs(x - v) - .5) < .02 ? 'Einen halben Millimeter daneben. Schau, ob unter der Linie noch ein Strich frei liegt.' : 'Nein. Die Zahl steht dort, wo die lange Linie die Trommel trifft.', 'rot'); }
        Ton.klick(); if (++i < M.length) { s = 0; a = 0; klicks = 0; $('#bt').innerHTML = ''; sag(`${komma(v)}. Jetzt um 90 Grad versetzt.`, 'gut'); return bild(); } o.extra = Math.min(10, f * 3); const u = M.length > 1 ? Math.round((M[0][1] - M[1][1]) * 100) / 100 : 0; schluss(0, M.length > 1 ? `Unterschied ${komma(Math.abs(u))} mm.` : `${komma(v)} mm.`);
      }; });
    };
    bild(); const kr = kreisen((d) => { if (vorbei() || s || d < 0) return; const war = a; a += d; if (a < 700) { if (Math.floor(a / 40) !== Math.floor(war / 40)) Ton.raste(); } else if (Math.floor((a - 700) / 60) > klicks) { klicks++; Ton.ratsche(); brumm(10); if (klicks >= 3) { s = 1; bild(); return lies(); } } bild(); }); finger(svg, { ab: kr.ab, zug: kr.zug });
  }

  // ---------- Prüfung: Innenmessgerät pendeln ----------
  function innenmass(o) {
    const q = schlimmster(K.werte(o.j).zyl, (z) => z.bohrung[0][0] - z.soll), H = ['oben', 'Mitte', 'unten'], YH = [62, 116, 172], UX = 232, UY = 72; let i = 0, w = 16, ziel = 16, still = 0, f = 0; const da = [];
    const svg = rahmen('innenmass', { neu: 1, text: `Zylinder ${q.n}, quer zur Kurbelwelle. Kipp das Messgerät langsam hin und her: Wo der Zeiger umkehrt, steht es gerade. Halt es dort und lies ab.`, ...o },
      `${grundbild('#aebbb4')}${P('M8 26H158V240H8Z', block(o.c))}<rect x="34" y="26" width="98" height="220" fill="#e9efe9" stroke="${O}" stroke-width="1.600"/>${YH.map((y) => L(`M34 ${y}H132`, '#24312b', 1, .3)).join('')}<g id="ig">${box(77, -60, 12, 250, 3, '#59646a')}${box(36, 180, 94, 13, 5, '#c6ced1')}${disc(38, 186.500, 5, '#8b969b', 1)}${disc(128, 186.500, 5, '#8b969b', 1)}</g>${uhr(UX, UY, 56, 'iu')}<g id="iz"></g>`, reihe(taste('Ablesen')));
    const mal = () => { $('#iz').innerHTML = H.map((t, k) => `${tx(180, 160 + k * 24, t, 17, k === i ? '#a5342a' : O, 'start')}${tx(290, 160 + k * 24, da[k] === undefined ? '–' : `+${da[k]}`, 19, O, 'end')}`).join(''); }; mal();
    finger(svg, { zug: (p, d) => { ziel = enge(ziel + d[0] * .3, -24, 24); } });
    takt(svg, (dt) => { if (vorbei()) return false; const war = w; w += (ziel - w) * Math.min(1, dt * 8); still = Math.abs(w - war) < .06 ? still + dt : 0; const y = YH[Math.min(i, 2)]; drehe('#ig', `translate(0 ${y - 186.500}) rotate(${w.toFixed(2)} 83 186.500)`); zeiger('iu', UX, UY, (q.bohrung[Math.min(i, 2)][0] - q.soll) + w * w * .0016); return true; });
    $('#gk').onclick = () => {
      if (vorbei()) return; if (Math.abs(w) > 3.2) { f++; Ton.nein(); return sag('Schief gehalten, so misst du zu viel. Such den kleinsten Ausschlag.', 'rot'); }
      da[i] = Math.round((q.bohrung[i][0] - q.soll) * 100); Ton.klick(); i++; w = ziel = (Math.random() < .5 ? -1 : 1) * rnd(11, 18); mal(); if (i > 2) { o.extra = Math.min(10, f * 3); return schluss(0, 'Die anderen misst du genauso.'); } sag(`${da[i - 1]} Hundertstel über dem Sollmaß. Jetzt ${H[i] === 'Mitte' ? 'in der Mitte' : H[i]}.`, 'gut');
    };
  }

  // ---------- Prüfung: Stoßspiel ----------
  function stossspiel(o) {
    const q = schlimmster(K.werte(o.j).zyl, (z) => z.stoss), X = 118, Y = 112, R = 84, BL = Array.from({ length: 27 }, (_, i) => Math.round((.2 + i * .05) * 100) / 100), geht = (v) => v <= q.stoss + .004, da = {}, PX = 30; let i = 8, gerade = 0, sch = 13, t = 9;
    const spalt = () => q.stoss * PX, svg = rahmen('stossspiel', { neu: 1, text: `Zylinder ${q.n}, von oben. Schieb den Ring mit dem Kolben gerade, dann such das dickste Blatt, das noch in den Spalt passt.`, ...o }, '<g id="sb"></g>',
      '<div class="gangwahl fuehler" id="sf"><button class="knopf hell" id="sm" aria-label="Dünneres Blatt">−</button><b id="sw"></b><button class="knopf hell" id="sp" aria-label="Dickeres Blatt">+</button></div>' + reihe(taste('Hineinschieben', 'sh'), taste('Notieren', 'gk', 'hell')));
    const fest = () => BL.find((v, k) => da[v] === 1 && (da[BL[k + 1]] === 2 || k === BL.length - 1)), mal = () => {
      const g = spalt(), b = BL[i] * PX, r = gerade ? 0 : sch, rein = t < .5 && gerade, tief = rein ? Math.min(1, t / .3) * (geht(BL[i]) ? 34 : 9) : 0;
      $('#sb').innerHTML = `${grundbild('#8b9591')}${disc(X, Y, R + 9, block(o.c))}${disc(X, Y, R, '#e9efe9')}<g transform="rotate(${r} ${X} ${Y}) scale(1 ${gerade ? 1 : .94})"><path d="M${X + Math.sin(g / 2 / R) * (R - 6)} ${Y - Math.cos(g / 2 / R) * (R - 6)}A${R - 6} ${R - 6} 0 1 1 ${X - Math.sin(g / 2 / R) * (R - 6)} ${Y - Math.cos(g / 2 / R) * (R - 6)}" fill="none" stroke="${O}" stroke-width="13"/><path d="M${X + Math.sin((g / 2 + 1.300) / R) * (R - 6)} ${Y - Math.cos((g / 2 + 1.300) / R) * (R - 6)}A${R - 6} ${R - 6} 0 1 1 ${X - Math.sin((g / 2 + 1.300) / R) * (R - 6)} ${Y - Math.cos((g / 2 + 1.300) / R) * (R - 6)}" fill="none" stroke="#c6ced1" stroke-width="9.500"/></g>
        ${gerade ? `<g transform="translate(0 ${tief - 44})"><rect x="${X - b / 2}" y="${Y - R - 26}" width="${b}" height="44" fill="#eef3f4" stroke="${O}" stroke-width="1"/>${box(X - 21, Y - R - 52, 42, 28, 6, BLAU)}</g>` : `${disc(X, Y, 58, KOLBEN)}${ring(X, Y, 44, 2, '#8b969b')}${tx(X, Y + 6, 'Kolben', 18)}`}
        ${BL.map((v, k) => (da[v] ? `<g>${box(222, 20 + k * 7, 60, 6, 1, da[v] === 1 ? GRUEN : ROT)}</g>` : `<rect x="222" y="${20 + k * 7}" width="60" height="6" rx="1" fill="#24312b" opacity="${k === i ? .8 : .22}"/>`)).join('')}${tx(252, 15, 'dünn', 14)}${tx(252, 219, 'dick', 14)}`;
      $('#sw').textContent = `${komma(BL[i])} mm`; bereit(fest() !== undefined);
    }; mal();
    finger(svg, { zug: (p, d) => { if (gerade || vorbei()) return; sch = Math.max(0, sch - Math.abs(d[0]) * .05 - Math.abs(d[1]) * .1); if (sch <= .3) { gerade = 1; Ton.klack(); brumm(18); sag('Der Ring liegt gerade.', 'gut'); } mal(); } });
    const stell = (d) => () => { if (vorbei()) return; i = enge(i + d, 0, BL.length - 1); t = 9; Ton.raste(); mal(); }; $('#sm').onclick = stell(-1); $('#sp').onclick = stell(1);
    $('#sh').onclick = () => { if (vorbei() || t < .5) return; if (!gerade) { Ton.nein(); return sag('Der Ring liegt schief. Zieh den Kolben über das Bild, der drückt ihn gerade.', 'rot'); } t = 0; const v = BL[i]; takt(svg, (dt) => { if (vorbei()) return false; t += dt; mal(); if (t < .5) return true; da[v] = geht(v) ? 1 : 2; Ton[geht(v) ? 'wisch' : 'klack'](); sag(geht(v) ? (v > q.stoss - .05 ? `${komma(v)} geht mit leichtem Zug hinein.` : `${komma(v)} fällt fast durch.`) : `${komma(v)} geht nicht hinein.`); mal(); return false; }); };
    $('#gk').onclick = () => { if (vorbei()) return; const v = fest(); if (v !== undefined) return schluss(0, `Der Spalt misst etwa ${komma(v)} mm.`); Ton.nein(); sag('Du brauchst das dickste Blatt, das gerade noch hineingeht. Das nächste darf nicht mehr passen.', 'rot'); };
  }

  // ---------- Prüfung: Kolbenhöhe im oberen Totpunkt ----------
  function kolbenuhr(o) {
    const c = o.c, W = PROBEN.kolbenhoehe.mess(o.j), wert = Object.fromEntries(W.z), F = folge(c), OT = {}, UX = 226, UY = 78, KX = 92, KY = 132; F.forEach((n, i) => { const g = Math.round(i * 720 / c.zyl) % 360; (OT[g] = OT[g] || []).push(n); }); const ST = Object.keys(OT).map(Number).sort((a, b) => a - b), da = {}; let a = 318, dreh = 0;
    const svg = rahmen('kolbenuhr', { neu: 1, text: `Dreh die Kurbelwelle mit dem Finger. Steigt der Kolben, wandert der Zeiger, und ganz oben kehrt er um. Bleib genau dort stehen und lies ab.`, ...o },
      `${grundbild('#aebbb4')}${P('M8 26H176V230H8Z', block(c))}<rect x="58" y="26" width="68" height="112" fill="#e9efe9" stroke="${O}" stroke-width="1.500"/><g id="ks"></g><g id="kk">${disc(KX, 188, 30, '#59646a')}<path d="M${KX} 188V166" stroke="#c6ced1" stroke-width="11" stroke-linecap="round"/>${disc(KX, 166, 7, STAHL)}</g>${box(KX - 3, -20, 6, 60, 1, '#dfe5e7', '')}${uhr(UX, UY, 58, 'ku')}<g id="kz"></g>`, reihe(taste('Ablesen')));
    /** Nächster Totpunkt und wie weit er weg ist */
    const nah = () => ST.map((g) => [g, ((a - g + 540) % 360) - 180]).reduce((x, y) => (Math.abs(y[1]) < Math.abs(x[1]) ? y : x)), hoehe = (w) => 44 * (1 - Math.cos(w / 57.296));
    const mal = () => { const [g, w] = nah(), y = 34 + Math.min(58, hoehe(w) * 2.6), h = wert[OT[g][0]]; $('#ks').innerHTML = `${box(60, y, 64, 44, 3, KOLBEN)}${L(`M60 ${y + 9}h64M60 ${y + 17}h64`, '#59646a', 3)}${L(`M92 ${y + 34}L${KX + Math.sin(w / 57.296) * 22} ${188 - Math.cos(w / 57.296) * 22}`, '#8b969b', 10)}`; drehe('#kk', `rotate(${w.toFixed(1)} ${KX} 188)`); zeiger('ku', UX, UY, h - hoehe(w)); $('#kz').innerHTML = `${zettel(92, 203, `Zylinder ${OT[g].join(' und ')}`, 138)}${c.zyl > 5 ? '' : ''}${ST.map((s, i) => { const v = da[s]; return tx(182, 158 + i * (ST.length > 3 ? 15 : 20), `Zyl. ${OT[s].join(', ')}:`, ST.length > 3 ? 14 : 16, O, 'start') + tx(294, 158 + i * (ST.length > 3 ? 15 : 20), v === undefined ? '–' : v, ST.length > 3 ? 14 : 16, O, 'end'); }).join('')}`; }; mal();
    const zeig = (v) => (v <= -.005 ? `−${komma(-v)}` : komma(Math.abs(v))), kr = kreisen((d) => { if (vorbei()) return; const [, w] = nah(), fein = Math.abs(w) < 16 ? .28 : .75, war = a; a = (a + d * fein + 360) % 360; dreh += Math.abs(d); if (dreh > 30) { dreh = 0; Ton.wisch(); } if (war !== a) mal(); }); finger(svg, { ab: kr.ab, zug: kr.zug });
    $('#gk').onclick = () => { if (vorbei()) return; const [g, w] = nah(); if (Math.abs(w) > 3) { Ton.nein(); return sag(Math.abs(w) > 30 ? 'Hier ist kein Kolben oben.' : 'Noch nicht ganz oben. Dreh, bis der Zeiger umkehrt.', 'rot'); } da[g] = OT[g].map((n) => zeig(wert[n])).join(' / '); Ton.klick(); brumm(12); mal(); const rest = ST.filter((s) => da[s] === undefined); if (!rest.length) return schluss(0, 'Alle gemessen.'); sag(`${da[g]} mm. Noch: Zylinder ${rest.map((s) => OT[s].join(' und ')).join(', ')}.`, 'gut'); };
  }

  // ---------- Motor abstützen, bevor die Lager gelöst werden ----------
  function entlasten(o) {
    let h = -15, v = 0, auf = false, zu = false, ruhig = 0, f = 0, warn = 0;
    const svg = rahmen('entlasten', { titel: 'Motor abstützen', text: 'Die Muttern sind lose, aber der Motor hängt noch in den Gummis. Heb ihn an, bis der Bolzen genau in der Mitte vom Loch sitzt. Dann gehen sie heraus.', ...o },
      `${grundbild('#4d5654')}${P('M-20 -20H78V120Q74 150 44 160H-20Z', '#69747a')}${P('M-20 96H92V128H-20Z', '#59646a')}<g id="nm">${P('M150 -30H330V150H168L150 132Z', block(o.c))}${P('M156 156H330V186Q330 196 318 196H190Q172 196 166 180Z', '#2f373b')}${P('M168 60H104V96H168Z', '#8b969b')}${disc(118, 78, 14, '#1c2123')}</g><g id="ng"></g>${disc(118, 78, 7, STAHL)}${disc(118, 78, 2.600, O, 0)}<g id="nh">${box(196, 196, 92, 20, 3, '#b98a52')}${box(228, 216, 28, 150, 2, STAHL)}${box(206, 214, 72, 10, 3, BLAU)}</g><g transform="translate(20 176)">${zettel(48, 14, '', 104, '#fff', 'nt')}</g>`,
      reihe(taste('Heben<small>halten</small>', 'na'), taste('Senken<small>halten</small>', 'nz', 'hell')) + reihe(taste('Fertig', 'gk', 'hell')));
    halten($('#na'), () => { auf = true; }, () => { auf = false; }); halten($('#nz'), () => { zu = true; }, () => { zu = false; });
    takt(svg, (dt) => {
      if (vorbei()) return false; warn -= dt; v += ((auf ? 13 : zu ? -13 : 0) - v) * Math.min(1, dt * (auf || zu ? 5 : 3.2)); h = enge(h + v * dt, -17, 17); if (auf && Math.random() < dt * 9) Ton.knarz(); ruhig = Math.abs(h) < 2.200 && Math.abs(v) < 1 ? ruhig + dt : 0;
      drehe('#nm', `translate(0 ${(-h).toFixed(1)})`); drehe('#nh', `translate(0 ${(-h).toFixed(1)})`); $('#ng').innerHTML = `${P(`M60 100Q84 ${(108 - h * .3).toFixed(1)} 108 ${(96 - h).toFixed(1)}H128V${(78 - h).toFixed(1)}H60Z`, '#15181a')}`; const s = Math.abs(h) < 2.200 ? 'in der Mitte' : h < 0 ? 'hängt zu tief' : 'zu hoch'; if ($('#nt text').textContent !== s) $('#nt text').textContent = s; bereit(ruhig > .3);
      if (h > 11 && warn <= 0) { warn = 1.600; f++; Ton.nein(); brumm(60); sag('Zu hoch! Jetzt hebst du das ganze Auto, und der Gummi reißt.', 'rot'); } return true;
    });
    $('#gk').onclick = () => { if (vorbei()) return; if (Math.abs(h) < 2.600) { Ton.klong(); return schluss(Math.min(2, f), f ? '' : o.gut || 'Der Motor steht am Heber, und die Schrauben gehen leicht heraus.'); } Ton.nein(); f++; sag(h < 0 ? 'Er hängt noch in den Lagern. Die Schrauben verkanten sich.' : 'Zu hoch. Senk ihn ein Stück.', 'rot'); };
  }

  // ---------- Motor heraus- und hineinschweben lassen ----------
  /** Sitzt der Motor im Heck, geht es auf dem Hubtisch nach unten, sonst am Kran nach oben */
  function kran(o) {
    const c = o.c, unten = K.unten(c), S = unten ? 1 : -1, WEG = 262, [w] = K.flanke(c), LUFT = 128 - w - 26; let hx = o.rein ? rnd(-24, 24) : rnd(-3, 3), hy = o.rein ? 192 : 0, zx = hx, zy = hy, th = 0, om = 0, f = 0, warn = 0, ruhig = 0, vx = 0;
    const svg = rahmen('kran', { titel: o.rein ? 'Motor einsetzen' : 'Motor herausheben', text: `${unten ? 'Der Motor steht auf dem Hubtisch und geht nach unten.' : 'Der Motor hängt an der Kette und schwingt nach.'} Zieh ihn mit dem Finger ${o.rein ? 'langsam an seinen Platz' : 'langsam hinaus'}. Er darf nirgends anstoßen.`, ...o },
      `<g transform="translate(0 0)">${K.schacht(c, o.j)}</g><g id="ck"></g><g id="cm">${K.stirn(c)}</g>${unten ? '' : ''}${zettel(180, 376, '', 210, '#fff', 'ct')}`, '', '0 0 360 400');
    const drin = () => hy < 196;
    finger(svg, { zug: (p, d) => { zx = enge(zx + d[0] * .8, -96, 96); zy = enge(zy + d[1] * S * .8, 0, WEG); } });
    takt(svg, (dt) => {
      if (vorbei()) return false; warn -= dt; const war = hx; hx += enge(zx - hx, -90 * dt, 90 * dt); hy += enge(zy - hy, -105 * dt, 105 * dt); const nv = (hx - war) / Math.max(dt, .004), be = nv - vx; vx = nv; om += (-th * 15 - enge(be, -26, 26) * (unten ? .04 : .11)) * dt * 3; om *= Math.exp(-dt * 1.700); th = enge(th + om * dt, -.11, .11);
      const x = hx + th * 130 * (unten ? .3 : 1); if (drin() && Math.abs(x) > LUFT && warn <= 0) { warn = 1.100; f++; Ton.klong(); brumm(80); zx = hx = Math.sign(x) * (LUFT - 14); om = -om * .4; th *= .3; sag('Angestoßen! Das gibt einen Kratzer am Längsträger.', 'rot'); }
      drehe('#cm', `translate(${x.toFixed(1)} ${(S * hy).toFixed(1)}) rotate(${(th * 20).toFixed(2)} 180 60)`); $('#ck').innerHTML = unten ? `<g transform="translate(${hx.toFixed(1)} ${hy.toFixed(1)})">${box(70, 306, 220, 13, 3, BLAU)}${L('M96 320L264 392M264 320L96 392', '#4f7596', 6)}</g>` : `<g transform="translate(${hx.toFixed(1)} ${(-hy).toFixed(1)})">${L('M180 -320V22', O, 20)}${L('M180 -320V20', GELB, 16)}${box(112, 56, 136, 11, 4, GELB)}</g><path d="M${(hx + 128).toFixed(1)} ${(62 - hy).toFixed(1)}L${(x + 128).toFixed(1)} ${(100 - hy).toFixed(1)}M${(hx + 232).toFixed(1)} ${(62 - hy).toFixed(1)}L${(x + 232).toFixed(1)} ${(100 - hy).toFixed(1)}" stroke="#c6ced1" stroke-width="5" stroke-dasharray="6 3"/>`;
      const e = $('#ct text'), t = o.rein ? (hy > 4 ? `noch ${Math.ceil(hy / 2.600)} cm` : Math.abs(x) > 5 ? `${Math.round(Math.abs(x) / 2.600)} cm zu weit ${x > 0 ? 'rechts' : 'links'}` : 'über den Lagern') : hy > WEG - 6 ? 'draußen' : `${Math.round(hy / 2.600)} von ${Math.round(WEG / 2.600)} cm`; if (e.textContent !== t) e.textContent = t;
      if (o.rein ? hy < 4 && Math.abs(x) <= 5 && Math.abs(om) < .05 : hy > WEG - 6) ruhig += dt; else ruhig = 0; if (ruhig > .45) { Ton.klong(); schluss(Math.min(3, f), f ? '' : o.gut || (o.rein ? 'Er sitzt genau auf seinen Lagern.' : 'Draußen, ohne einen Kratzer.')); return false; } return true;
    });
  }

  // ---------- Kolbenringe mit der Zange ----------
  /* Reihenfolge: ab von oben nach unten, auf von unten nach oben. Die beiden Verdichtungsringe tragen eine Marke, die nach oben gehört. */
  const NUT = [-41, -32, -21], RNAME = ['oberster Ring', 'zweiter Ring', 'Ölring'], RFARBE = ['#dfe5e7', '#dfe5e7', '#c9a24a'];
  function ringspreiz(o) {
    const L3 = o.rein ? [2, 1, 0] : [0, 1, 2], AUF = [.42, .66], kopfueber = NUT.map((_, i) => i < 2 && !!o.rein && Math.random() < .5); let i = 0, v = 0, p = 0, an = false, f = 0, sperr = 0, laut = 0; const fertig = [];
    const svg = rahmen('ringspreiz', { titel: o.rein ? 'Kolbenringe aufziehen' : 'Kolbenringe abnehmen', text: o.rein ? 'Zuerst der Ölring, dann der zweite, dann der oberste. Schau vor jedem auf die Marke, dann halt die Zange im grünen Bereich.' : 'Von oben nach unten. Halt die Zange im grünen Bereich, dann gleitet der Ring über den Kolben. Zu weit gespreizt bricht er.', ...o },
      `${grundbild('#aebbb4')}<g transform="translate(132 142) scale(1.150)">${K.satz({ kolben: 1 })}<g id="rr"></g></g>${kraft(268)}${tx(276, 16, 'Öffnung', 14)}${zettel(132, 204, '', 200, '#fff', 'rt')}`, reihe(taste('Zange drücken<small>halten</small>'), o.rein ? taste('Ring umdrehen', 'gu', 'hell') : ''));
    const ring3 = (k, y, sp, dreh, marke) => { const b = 64 + sp * 15, g = 3 + sp * 34, h = k === 2 ? 6 : 4.500; return `<g transform="translate(0 ${y.toFixed(1)}) rotate(${dreh ? 180 : 0})">${P(`M${-b} ${-h / 2}H${-g / 2}V${h / 2}H${-b}Z`, RFARBE[k], 1.200)}${P(`M${g / 2} ${-h / 2}H${b}V${h / 2}H${g / 2}Z`, RFARBE[k], 1.200)}${marke && k < 2 ? `<g transform="translate(34 ${-h / 2 - 5})"><rect x="-15" y="-9" width="30" height="13" rx="2" fill="#fdfcf4" stroke="${O}"/>${tx(0, 2, 'TOP', 12)}</g>` : ''}</g>`; };
    const mal = () => { const k = L3[i], ziel = NUT[k], y = o.rein ? -72 + (ziel + 72) * p : ziel + (-78 - ziel) * p, sp = an || v > .02 ? v : 0; $('#rr').innerHTML = [0, 1, 2].map((q) => (q === k ? '' : (o.rein ? fertig.includes(q) : !fertig.includes(q)) ? ring3(q, NUT[q], 0, 0, 0) : '')).join('') + (k === undefined ? '' : ring3(k, y, sp, kopfueber[k], !!o.rein) + `<path d="M${-(2 + sp * 17)} ${y}L-10 ${y - 34}M${2 + sp * 17} ${y}L10 ${y - 34}" stroke="${BLAU}" stroke-width="6" stroke-linecap="round"/>`); zeigKraft(v, (AUF[0] + AUF[1]) / 2, (AUF[1] - AUF[0]) / 2); const e = $('#rt text'); if (e && k !== undefined) e.textContent = `${i + 1} von 3: ${RNAME[k]}`; }; mal();
    if (o.rein) $('#gu').onclick = () => { const k = L3[i]; if (vorbei() || k === undefined) return; if (k === 2) return sag('Der Ölring hat keine Marke. Er passt in beide Richtungen.'); if (p > .02) { Ton.nein(); return sag('Er steckt schon halb auf dem Kolben.', 'rot'); } kopfueber[k] = !kopfueber[k]; Ton.wisch(); mal(); };
    halten([$('#gk'), svg], () => { an = true; }, () => { an = false; });
    takt(svg, (dt) => {
      if (vorbei()) return false; sperr -= dt; laut -= dt; v = enge(v + (an && sperr <= 0 ? .62 : -1.300) * dt, 0, 1); const k = L3[i], gut = v >= AUF[0] && v <= AUF[1];
      if (v > .84) { f++; sperr = .9; v = 0; p = 0; Ton.pling(); brumm(90); sag('Knack. Gebrochen. Ringe sind hart wie Glas, nimm einen neuen.', 'rot'); }
      else if (gut) { if (o.rein && kopfueber[k] && p > .05) { f++; sperr = .9; v = 0; p = 0; Ton.nein(); sag('Halt, die Marke zeigt nach unten! So pumpt er das Öl nach oben statt nach unten.', 'rot'); } else { p = Math.min(1, p + dt / .95); if (laut <= 0) { laut = .16; Ton.wisch(); } } }
      else if (v > .12 && p > .02 && p < .98 && !an) { p = Math.max(0, p - dt * 1.500); }
      mal(); if (p >= 1) { fertig.push(k); i++; p = 0; v = 0; sperr = .5; Ton.klick(); brumm(15); if (i > 2) { mal(); schluss(Math.min(3, f), f ? '' : o.gut || (o.rein ? 'Alle drei sitzen, die Marken zeigen nach oben.' : 'Alle drei sind ab und noch ganz.')); return false; } sag(`Gut. Jetzt der ${RNAME[L3[i]].replace('oberster', 'oberste').replace('zweiter', 'zweite')}.`, 'gut'); mal(); } return true;
    });
  }

  // ---------- Ringstöße verteilen ----------
  function versatz(o) {
    const X = 136, Y = 112, R = [86, 71, 56], w = [rnd(-14, 14), rnd(-14, 14), rnd(-14, 14)].map((v, i, l) => v + l[0] * 0); let akt = -1, f = 0;
    const svg = rahmen('versatz', { titel: 'Ringstöße versetzen', text: 'Von oben auf den Kolben. Liegen die Spalte übereinander, bläst der Druck gerade durch. Dreh die drei Ringe so, dass sie gleich weit auseinander sind.', ...o }, `${grundbild('#aebbb4')}<g id="vv"></g>`, reihe(taste('Fertig')));
    const ab = (a, b) => Math.abs(((a - b + 540) % 360) - 180), eng = () => Math.min(ab(w[0], w[1]), ab(w[1], w[2]), ab(w[0], w[2])), mal = () => { $('#vv').innerHTML = `${disc(X, Y, 98, '#8b969b')}${R.map((r, i) => { const g = 11 / r * 57.3; const q = (a) => [(X + Math.sin(a / 57.296) * r).toFixed(1), (Y - Math.cos(a / 57.296) * r).toFixed(1)]; const [x1, y1] = q(w[i] + g / 2), [x2, y2] = q(w[i] - g / 2), d = `M${x1} ${y1}A${r} ${r} 0 1 1 ${x2} ${y2}`; return `${ring(X, Y, r, 13, '#59646a')}${L(d, O, 12)}${L(d, i === akt ? GELB : RFARBE[i], 8.500)}`; }).join('')}${disc(X, Y, 44, KOLBEN)}${disc(X, Y, 3, O, 0)}${R.map((r, i) => tx(262, 54 + i * 44, ['Oben', 'Mitte', 'Öl'][i], 17, i === akt ? '#a5342a' : O) + tx(262, 72 + i * 44, `${Math.round((w[i] % 360 + 360) % 360)}°`, 17)).join('')}`; }; mal();
    const winkel = ([x, y]) => Math.atan2(x - X, Y - y) * 57.296; let alt = 0, raste = 0; finger(svg, { ab: (p) => { const r = Math.hypot(p[0] - X, p[1] - Y); akt = R.reduce((a, q, i) => (Math.abs(q - r) < Math.abs(R[a] - r) ? i : a), 0); if (r > 112 || r < 34) akt = -1; alt = winkel(p); mal(); }, zug: (p) => { if (akt < 0 || vorbei()) return; const n = winkel(p); let d = n - alt; d = ((d + 540) % 360) - 180; alt = n; w[akt] += d; raste += Math.abs(d); if (raste > 14) { raste = 0; Ton.raste(); } mal(); }, auf: () => { akt = -1; mal(); } });
    $('#gk').onclick = () => { if (vorbei()) return; if (eng() >= 98) { Ton.klick(); return schluss(Math.min(2, f), f ? '' : o.gut || 'Ein Drittel Umdrehung auseinander. So muss der Druck dreimal um die Ecke.'); } f++; Ton.nein(); sag(eng() < 40 ? 'Zwei Spalte liegen fast übereinander.' : 'Noch nicht gleichmäßig. Ein Kreis hat 360 Grad, und es sind drei Ringe.', 'rot'); };
  }

  // ---------- Kolben mit dem Spannband einsetzen ----------
  function spannband(o) {
    const c = o.c, steuer = c.steuer === 'Riemen' ? 'Riemen' : 'Kette'; let s = 0, dreh = aus([90, 180, 270]), v = 0, an = false, f = 0, h = 0, k = 0, schlag = 0, m = .4, sperr = 0;
    const svg = rahmen('spannband', { titel: 'Kolben einsetzen', text: 'Der Pfeil auf dem Kolben gehört nach vorn. Dreh ihn richtig hin, dann kommt das Spannband darum.', ...o }, '<g id="sb"></g>', '<div id="sk"></div>'), unten = (t) => { $('#sk').innerHTML = t; };
    const oben = () => `${grundbild('#8b9591')}${P('M-10 20H310V240H-10Z', block(c))}${disc(160, 122, 84, '#e9efe9')}<g transform="rotate(${dreh} 160 122)">${disc(160, 122, 80, KOLBEN)}${ring(160, 122, 70, 2, '#8b969b')}${disc(160, 78, 15, '#8d979b')}${disc(160, 166, 15, '#8d979b')}<path d="M118 122H198M136 104L118 122L136 140" fill="none" stroke="${O}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></g><path d="M52 122H14M28 108L12 122L28 136" fill="none" stroke="${GELB}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>${tx(12, 160, 'vorn', 18, '#fff', 'start')}${tx(12, 178, steuer, 16, '#fff', 'start')}`;
    const seite = () => { const y = 26 + h * 88, r = enge((v - .12) / .5, 0, 1), z = s > 1 || v > .62 ? 1 : r; return `${grundbild('#aebbb4')}<g transform="translate(150 ${(y + 26).toFixed(1)})">${K.satz({ kolben: 1 })}${NUT.map((q, i) => { const e = 74 - 11 * (q + 52 + y > 102 ? 1 : z); return box(-e, q - 2.500, 2 * e, 5, 1, RFARBE[i]); }).join('')}</g>${P('M-10 112H84V240H-10ZM216 112H310V240H216Z', block(c))}${L('M84 112V240M216 112V240', O, 2)}<g opacity=".9">${P(`M${82 - (1 - z) * 9} 30H${218 + (1 - z) * 9}V111H${82 - (1 - z) * 9}Z`, '#6f8fa8', 1.800)}${L(`M${82 - (1 - z) * 9} 50H${218 + (1 - z) * 9}M${82 - (1 - z) * 9} 92H${218 + (1 - z) * 9}`, O, 5)}${L(`M${82 - (1 - z) * 9} 50H${218 + (1 - z) * 9}M${82 - (1 - z) * 9} 92H${218 + (1 - z) * 9}`, '#c6ced1', 3)}</g>${s > 1 ? `<g transform="translate(150 ${(y - 28 - schlag * 40).toFixed(1)})">${box(-13, -90, 26, 88, 8, '#b98a52')}</g>` : ''}${kraft(266)}`; };
    const stufe1 = () => { $('#sb').innerHTML = oben(); unten(reihe(taste('Kolben drehen', 'sd', 'hell'), taste('Band anlegen', 'gk'))); $('#sd').onclick = () => { if (vorbei()) return; dreh = (dreh + 90) % 360; Ton.wisch(); $('#sb').innerHTML = oben(); }; $('#gk').onclick = () => { if (vorbei()) return; if (dreh) { f++; Ton.nein(); return sag('So herum schlagen die Ventile auf den Kolben. Der Pfeil muss nach vorn zeigen.', 'rot'); } Ton.klack(); s = 1; sag('Halt fest, bis die Ringe ganz in ihren Nuten verschwunden sind. Nicht fester.'); unten(reihe(taste('Band spannen<small>halten</small>'))); halten([$('#gk')], () => { an = true; }, () => { an = false; if (s === 1 && v > .62 && v <= .84) weiter(); }); }; };
    const weiter = () => { s = 2; v = 0; m = .42; Ton.klick(); sag('Klopf den Kolben mit dem Holzstiel hinein. Halten hebt ihn, loslassen schlägt. Leicht!'); unten(reihe(taste('Halten, dann loslassen'))); halten([$('#gk')], (dt) => { if (sperr > 0 || vorbei()) return; schlag = Math.min(1, schlag + dt * 1.050); zeigKraft(schlag, m, .13); }, () => { if (vorbei() || sperr > 0 || schlag < .08) { schlag = 0; return; } const x = schlag; schlag = 0; sperr = .3; Ton.tack(.4 + x); brumm(x * 40); if (x > m + .13) { f++; Ton.nein(); h = Math.max(0, h - .15); sag('Zu fest! Ein Ring ist unter dem Band herausgesprungen. Noch einmal ansetzen.', 'rot'); } else if (x < m - .13) sag('Zu zaghaft, er rührt sich nicht.'); else { k++; h = Math.min(1, k / 4); sag(k < 4 ? `Er rutscht hinein. Noch ${4 - k}.` : 'Drin!', 'gut'); m = rnd(.3, .55); } }); };
    stufe1(); let hz = 0;
    takt(svg, (dt) => {
      if (vorbei()) return false; sperr -= dt; if (!s) return true; if (s === 1) { const war = v; v = enge(v + (an ? .42 : -.5) * dt, 0, 1); if (an && Math.floor(v * 16) !== Math.floor(war * 16)) Ton.ratsche(); if (v > .92) { f++; v = .3; an = false; Ton.nein(); brumm(60); sag('Zu fest gespannt. So steckt der Kolben im Band und nicht im Zylinder.', 'rot'); } }
      hz += (h - hz) * Math.min(1, dt * 14); const merk = h; h = hz; $('#sb').innerHTML = seite(); h = merk; if (s === 1) zeigKraft(v, .73, .11); else zeigKraft(schlag, m, .13); if (k >= 4 && Math.abs(hz - 1) < .03) { Ton.klong(); schluss(Math.min(3, f), f ? '' : o.gut || 'Er ist drin, und alle Ringe sind heil.'); return false; } return true;
    });
  }

  // ---------- Honen: Kreuzschliff ----------
  function kreuzschliff(o) {
    const X = 116, OB = 40, UN = 188; let y = 114, ziel = 114, p = 0, w = 0, f = 0, v = 0, spin = 0, warn = 0, rand = 0; const S = []; let strich = null, rauf = 1;
    const svg = rahmen('kreuzschliff', { titel: 'Zylinder honen', text: 'Die Maschine dreht sich von selbst. Zieh sie gleichmäßig auf und ab: Dein Tempo bestimmt den Winkel der Spuren. Gut sind 25 bis 45 Grad.', ...o },
      `${grundbild('#8b9591')}${P(`M10 24H222V230H10Z`, block(o.c))}<clipPath id="hc"><rect x="46" y="24" width="140" height="190"/></clipPath><rect x="46" y="24" width="140" height="190" fill="#dfe5e2" stroke="${O}" stroke-width="1.600"/><g clip-path="url(#hc)" id="hs"></g><g id="hw"></g>${balken}<g transform="translate(262 78)">${disc(0, 0, 30, '#1b2224')}<path id="hg" fill="none" stroke="${GELB}" stroke-width="3.500" stroke-linecap="round"/></g>${tx(262, 128, '0°', 24, O, 'middle', 'id="ht"')}${tx(262, 148, 'Winkel', 15)}`);
    finger(svg, { zug: (q, d) => { ziel = enge(ziel + d[1] * 1.150, OB, UN); } });
    takt(svg, (dt) => {
      if (vorbei()) return false; warn -= dt; const war = y; y += (ziel - y) * Math.min(1, dt * 22); const nv = Math.abs(y - war) / Math.max(dt, .004); v += (nv - v) * Math.min(1, dt * 4.500); spin += dt * 620; const q = 2 * Math.atan(v / 330) * 57.296; w += (q - w) * Math.min(1, dt * 5);
      const r = y > war ? 1 : -1; if (!strich || r !== rauf || strich.length > 9) { rauf = r; if (S.length > 130) S.shift(); strich = []; } const sx = 46 + ((spin * .9) % 140); if (nv > 25 && Math.random() < dt * 34) S.push([sx, y, Math.max(8, w / 2), r]);
      $('#hs').innerHTML = S.map(([a, b, g, d]) => { const l = 62, dx = Math.cos(g / 57.296) * l, dy = Math.sin(g / 57.296) * l * d; return `<path d="M${(a - dx).toFixed(1)} ${(b - dy).toFixed(1)}L${(a + dx).toFixed(1)} ${(b + dy).toFixed(1)}" stroke="#7d8784" stroke-width="1.200" opacity=".8"/>`; }).join('');
      $('#hw').innerHTML = `${box(X - 7, -20, 14, y - 20, 2, STAHL)}${box(X - 30, y - 26, 60, 16, 4, BLAU)}${[-1, 0, 1].map((i) => { const a = Math.sin((spin + i * 120) / 57.296); return `<rect x="${(X + a * 56 - 7).toFixed(1)}" y="${(y - 14).toFixed(1)}" width="14" height="44" rx="2" fill="${Math.cos((spin + i * 120) / 57.296) > 0 ? '#7a6f5a' : '#4f4839'}" stroke="${O}" stroke-width="1.300"/>`; }).join('')}`;
      $('#ht').textContent = `${Math.round(w)}°`; const a = w / 2 / 57.296; at('#hg', { d: `M${(-Math.cos(a) * 24).toFixed(1)} ${(-Math.sin(a) * 24).toFixed(1)}L${(Math.cos(a) * 24).toFixed(1)} ${(Math.sin(a) * 24).toFixed(1)}M${(-Math.cos(a) * 24).toFixed(1)} ${(Math.sin(a) * 24).toFixed(1)}L${(Math.cos(a) * 24).toFixed(1)} ${(-Math.sin(a) * 24).toFixed(1)}`, stroke: w >= 25 && w <= 46 ? GRUEN : GELB });
      if (w >= 25 && w <= 46) { p = Math.min(1, p + dt / 4.200); if (Math.random() < dt * 12) Ton.wisch(); } else if (warn <= 0 && p > 0) { warn = 1.500; sag(w < 25 ? 'Zu langsam: Die Spuren liegen flach, das Öl bleibt nicht stehen.' : 'Zu schnell: Die Spuren sind steil, das Öl rinnt einfach hinunter.'); }
      rand = nv < 14 && p > 0 ? rand + dt : 0; if (rand > 1.600) { rand = 0; f++; Ton.nein(); sag('Nicht stehen bleiben! An einer Stelle schleift sie sonst eine Rille.', 'rot'); }
      fort(p); if (p >= 1) { schluss(Math.min(2, f), f ? '' : o.gut || 'Ein feines Kreuz auf der ganzen Wand. Jetzt mit Seifenwasser auswaschen.'); return false; } return true;
    });
  }

  // ---------- Lagerdeckel: Nummer, Pfeil und Drehprobe ----------
  function drehprobe(o) {
    const n = Math.min(7, K.plan(o.c).n + 1), b = 252 / n, l = Array.from({ length: n }, (_, i) => ({ n: i + 1, um: false })), x = (i) => 8 + b * (i + .5); let wahl_ = -1, f = 0, a = 0, F = 0, war = 0, geprueft = false, kurbelt = false;
    /** Beim Boxer und bei Motoren mit Leiterrahmen stecken alle Deckel in einem Stück, da lässt sich nichts vertauschen */
    const eins = K.boxer(o.c) || !!Motorbau.B(o.c).leiter;
    if (eins) { /* alles richtig */ } else if (Math.random() < .5) { const i = Math.floor(rnd(0, n - 1)); [l[i], l[i + 1]] = [l[i + 1], l[i]]; } else l[Math.floor(rnd(0, n))].um = true;
    const falsch = () => l.filter((d, i) => d.n !== i + 1 || d.um).length;
    const svg = rahmen('drehprobe', { titel: eins ? 'Durchdrehen' : 'Deckel prüfen und durchdrehen', text: eins ? 'Alle Lager stecken in einem Rahmen, da kann man nichts vertauschen. Dreh die Kurbelwelle einmal ganz herum. Sie muss überall gleich leicht gehen.' : 'Jeder Deckel ist mit seinem Lager gebohrt. Nummer und Pfeil müssen stimmen, 1 ist vorn. Zwei antippen tauscht, denselben zweimal antippen dreht ihn um.', ...o },
      `${grundbild('#5a6a62')}${tx(10, 26, '◀ vorn', 18, '#fff', 'start')}<g id="dd"></g><g id="dw">${disc(150, 168, 38, '#2f373b')}${disc(150, 168, 22, STAHL)}<path d="M150 168V134" stroke="${GELB}" stroke-width="5" stroke-linecap="round"/></g><path d="M196 144A52 52 0 0 1 196 192l10 -2M196 192l-1 -11" fill="none" stroke="#fff" stroke-width="3" opacity=".7"/>${tx(60, 174, 'hier drehen', 16, '#fff')}${kraft(270)}`, reihe(taste('Fertig', 'gk', 'hell')));
    const mal = () => { $('#dd').innerHTML = (eins ? box(8, 48, 252, 56, 6, '#69747a') : '') + l.map((d, i) => `<g transform="translate(${x(i).toFixed(1)} 76)">${box(-b / 2 + 2, -36, b - 4, 72, 5, i === wahl_ ? '#c9a227' : '#8b969b')}${disc(0, -25, Math.min(7, b * .2), '#59646a')}${disc(0, 25, Math.min(7, b * .2), '#59646a')}<g transform="rotate(${d.um ? 180 : 0})">${tx(0, 0, d.n, 22, '#fff')}<path d="M${Math.min(12, b * .3)} 9H${-Math.min(12, b * .3)}M${-Math.min(5, b * .1)} 4L${-Math.min(12, b * .3)} 9L${-Math.min(5, b * .1)} 14" fill="none" stroke="#fff" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/></g></g>`).join(''); }; mal();
    const kr = kreisen((d) => { const k = falsch(), geht = k ? .12 : 1; a += d * geht; F = Math.min(1, F + Math.abs(d) * (k ? .02 : .004)); if (!k && Math.abs(a - war) > 330) { if (!geprueft) { geprueft = true; Ton.klick(); sag('Rundherum leicht. So soll es sein.', 'gut'); bereit(true); } } if (k && F > .8) { sag('Sie klemmt. An einem Deckel stimmt etwas nicht.', 'rot'); Ton.knarz(); } });
    finger(svg, { ab: (p) => { if (vorbei()) return; kurbelt = p[1] > 118; if (p[1] < 118 && p[1] > 34 && !eins) { const i = enge(Math.floor((p[0] - 8) / b), 0, n - 1); if (wahl_ < 0) wahl_ = i; else { if (wahl_ === i) l[i].um = !l[i].um; else [l[i], l[wahl_]] = [l[wahl_], l[i]]; wahl_ = -1; geprueft = false; war = a; bereit(false); Ton.klack(); } Ton.klick(); return mal(); } kr.ab(p); }, zug: (p) => { if (kurbelt) kr.zug(p); } });
    takt(svg, (dt) => { if (vorbei()) return false; F = Math.max(0, F - dt * 1.100); drehe('#dw', `rotate(${a.toFixed(1)} 150 168)`); zeigKraft(F, .18, .18); return true; });
    $('#gk').onclick = () => { if (vorbei()) return; if (geprueft) { Ton.klong(); return schluss(Math.min(2, f), f ? '' : o.gut || 'Sie dreht sich mit zwei Fingern.'); } f++; Ton.nein(); sag(falsch() ? 'So würde sie klemmen und im ersten Kilometer fressen.' : 'Dreh die Welle erst einmal ganz herum.', 'rot'); };
  }

  // ---------- Ventilkeile einsetzen ----------
  function keile(o) {
    const X = 150, SOLL = [.56, .74]; let v = 0, an = false, s = 0, f = 0, sperr = 0, akt = -1; const PL = [[36, 194], [232, 194]], K2 = PL.map(([x, y], i) => ({ x, y, da: false, i })), ZIEL = [[X - 11, 98], [X + 11, 98]];
    const svg = rahmen('keile', { titel: 'Ventilkeile einsetzen', text: 'Druckluft hält das Ventil oben. Drück die Feder zusammen, bis die Nut am Schaft frei steht, und setz beide Keile mit etwas Fett hinein.', ...o }, '<g id="kb"></g>', reihe(taste('Feder drücken<small>halten</small>', 'gk'), taste('Entspannen', 'ke', 'hell')));
    const mal = () => {
      const t = 74 + v * 62, u = 200; let d = ''; for (let i = 0; i < 6; i++) d += `M${X - 34} ${t + 14 + (u - t - 14) * i / 6}L${X + 34} ${t + 14 + (u - t - 14) * (i + .5) / 6}L${X - 34} ${t + 14 + (u - t - 14) * (i + 1) / 6}`;
      $('#kb').innerHTML = `${grundbild('#aebbb4')}${P('M-10 200H310V250H-10Z', block(o.c))}${L(d, O, 9)}${L(d, '#4b929a', 6)}${box(X - 8, 66, 16, 140, 2, '#dfe5e7')}${box(X - 8, 60, 16, 10, 3, '#c6ced1')}<rect x="${X - 5.500}" y="90" width="11" height="15" fill="#59646a" stroke="${O}"/>${P(`M${X - 40} ${t}H${X - 15}L${X - 12} ${t + 14}H${X + 12}L${X + 15} ${t}H${X + 40}V${t + 12}H${X - 40}Z`, '#8b969b')}<path d="M${X - 30} ${t}V${t - 34}H${X - 78}M${X + 30} ${t}V${t - 34}H${X + 78}" fill="none" stroke="${O}" stroke-width="12"/><path d="M${X - 30} ${t}V${t - 34}H${X - 78}M${X + 30} ${t}V${t - 34}H${X + 78}" fill="none" stroke="${BLAU}" stroke-width="8"/>
        ${K2.map((k, i) => `<g transform="translate(${k.x.toFixed(1)} ${k.y.toFixed(1)}) scale(${i ? -1 : 1} 1)">${k.da ? '' : `<circle r="24" fill="${GELB}" opacity=".28"/>`}<path d="M-6 -9H5V9H-1Z" fill="#c9a227" stroke="${O}" stroke-width="1.500"/></g>`).join('')}${kraft(268)}`; zeigKraft(v, (SOLL[0] + SOLL[1]) / 2, (SOLL[1] - SOLL[0]) / 2);
    };
    halten($('#gk'), () => { an = true; }, () => { an = false; if (!s && v >= SOLL[0] && v <= SOLL[1]) { s = 1; Ton.klack(); sag('Der Spanner rastet ein. Zieh jetzt beide Keile an den Schaft.'); $('#gk').disabled = true; } });
    finger(svg, { ab: ([x, y]) => { if (vorbei()) return; akt = K2.findIndex((k) => !k.da && Math.hypot(k.x - x, k.y - y) < 40); }, zug: (p, d) => { if (akt < 0) return; const k = K2[akt]; k.x = enge(k.x + d[0], 10, 290); k.y = enge(k.y + d[1], 20, 206); mal(); }, auf: () => { if (akt < 0) return; const k = K2[akt], [zx, zy] = ZIEL[akt]; akt = -1; if (Math.hypot(k.x - zx, k.y - zy) < 22) { if (!s) { Ton.nein(); [k.x, k.y] = PL[k.i]; sag('Der Teller ist noch im Weg. Erst die Feder zusammendrücken.', 'rot'); } else { [k.x, k.y] = [zx, zy]; k.da = true; Ton.klick(); brumm(12); if (K2.every((q) => q.da)) { sag('Beide sitzen in der Nut. Jetzt entspannen.', 'gut'); $('#ke').classList.remove('hell'); } } } mal(); } });
    $('#ke').onclick = () => { if (vorbei() || !s) return; if (!K2.every((k) => k.da)) { f++; Ton.pling(); brumm(80); s = 0; v = 0; $('#gk').disabled = false; K2.forEach((k) => { k.da = false; [k.x, k.y] = PL[k.i]; }); mal(); return sag('Pling! Ohne Keile springt der Teller weg, und du kriechst am Boden herum.', 'rot'); } s = 2; };
    mal(); takt(svg, (dt) => {
      if (vorbei()) return false; sperr -= dt; if (!s) { v = enge(v + (an && sperr <= 0 ? .55 : -.8) * dt, 0, 1); if (v > .9) { f++; sperr = .8; v = .3; Ton.nein(); sag('Zu weit! Der Teller drückt auf die neue Dichtung.', 'rot'); } mal(); } else if (s === 2) { v = Math.max(0, v - dt * .9); const y = 98 - (0) * 1; K2.forEach((k) => { k.y = y; }); mal(); if (v <= .24) { Ton.klong(); schluss(Math.min(3, f), f ? '' : o.gut || 'Der Teller klemmt beide Keile fest. Ein Schlag mit dem Gummihammer, und sie sitzen.'); return false; } } return true;
    });
  }

  Object.assign(Griff, { messuhr: uhr, uhrzeiger: zeiger, zylstill, rauchblick, zylblick, handdreh, axial, quetschfaden, buegel, innenmass, stossspiel, kolbenuhr, entlasten, kran, ringspreiz, versatz, spannband, kreuzschliff, drehprobe, keile });
  window.Kurbelspiel = { zylinderbild, uhr, zeiger, zettel, folge, schlimmster };
})();
