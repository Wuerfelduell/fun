/* Die eigenen vier Wände: Arbeitsplätze und Hof als Bilder. Bildfeld 560 x 470, Boden bei y = 330. */
(() => {
  const O = '#24312b', S = () => Spiel;
  const r = (x, y, w, h, f, rx = 0, e = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${e}/>`;
  const p = (d, f, e = '') => `<path d="${d}" fill="${f}" ${e}/>`;
  const l = (d, s, w = 2, e = '') => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${e}/>`;

  // Werkzeugwand: jedes gekaufte Werkzeug hängt da, fehlende sind als Umriss aufgemalt
  const WZ = {
    dreh: (c) => l('M0 0V44', c, 4) + r(-6, -4, 12, 9, c, 2), hebel: (c) => l('M0 0V40q0 6 6 6', c, 4), stetho: (c) => l('M0 0V24M0 24q-8 4 -8 16M0 24q8 4 8 16', c, 2.6),
    kerzen: (c) => r(-4, 0, 8, 22, c, 2), gelenk: (c) => p('M-8 0h16v7h-8v12h8v7h-16z', c), abzieher: (c) => l('M0 0V34M-13 34V16L0 8L13 16V34', c, 4), feder: (c) => l('M-6 0V40M6 0V40M-9 8h18M-9 32h18', c, 4),
    akku: (c) => p('M-14 0h24v10h-14v16h-10z', c), schlag: (c) => p('M-18 0h30v13h-14v22h-13v-22h-3z', c), kompri: (c) => `<circle r="10" cy="10" fill="${c}"/>` + l('M0 20V36', c, 3), druck: (c) => `<circle r="9" cy="9" fill="${c}"/>` + l('M0 18q0 14 10 18', c, 3),
    multi: (c) => r(-9, 0, 18, 28, c, 3), messuhr: (c) => `<circle r="9" cy="10" fill="${c}"/>` + r(-2, 19, 4, 13, c), arret: (c) => l('M-8 0V26M8 0V26M-8 13H8', c, 4), lampe: (c) => r(-4, 0, 8, 30, c, 4), kolben: (c) => l('M-10 4H10M-10 26H10M0 4V26', c, 4), winkel: (c) => `<circle r="11" cy="12" fill="none" stroke="${c}" stroke-width="4"/>`, sondennuss: (c) => r(-5, 0, 10, 18, c, 2), eintreiber: (c) => `<circle r="9" cy="9" fill="none" stroke="${c}" stroke-width="5"/>`, infra: (c) => p('M-10 0h20v9h-8v15h-8v-15h-4z', c), endo: (c) => l('M0 0q14 10 0 20t0 20', c, 3), lineal: (c) => r(-3, 0, 6, 42, c), induktion: (c) => r(-10, 0, 20, 14, c, 3) + l('M0 14V34', c, 5), akkudreh: (c) => p('M-6 0h12v9H4v24h4v9H-8v-9h4V9h-2z', c) + r(-3, 14, 6, 8, '#cfe0b8', 1), lamelle: (c) => `<circle r="10" cy="11" fill="none" stroke="${c}" stroke-width="3"/><circle r="5" cy="11" fill="${c}"/>`, seeger: (c) => l('M-5 0L0 15L5 0M0 15L-7 42M0 15L7 42', c, 4), platte: (c) => r(-11, 6, 22, 18, c, 2) + l('M-8 11H8M-8 16H8', '#e0702f', 2) + l('M0 24V42', c, 2),
  };
  const FARBE = { dreh: '#9aa5a8', akku: '#c23a2d', schlag: '#c23a2d', akkudreh: '#2f6f8f', multi: '#e2a11d', lampe: '#6a4fa3', infra: '#e2a11d', abzieher: '#3d5f7d', feder: '#3d5f7d', gelenk: '#3d5f7d', induktion: '#d9702a' };
  function wand() {
    const ids = Object.keys(WZ); let s = r(26, 44, 188, 132, '#cbb48a', 3) + r(26, 44, 188, 132, 'url(#lochw)', 3);
    ids.forEach((id, i) => { const da = S().G.tools.includes(id); s += `<g transform="translate(${40 + (i % 9) * 20.2} ${54 + Math.floor(i / 9) * 41}) scale(.6)" ${da ? '' : 'opacity=".22"'}>${WZ[id](da ? FARBE[id] || '#4f5b5f' : '#5a4a2c')}</g>`; });
    return s;
  }
  const fenster = (h) => { // Licht nach Tageszeit
    const t = Math.max(0, Math.min(1, (h - 420) / 120)), a = Math.max(0, Math.min(1, (h - 930) / 150)), col = a > 0 ? CarArt.mix('#b9d3da', '#2b3a4e', a) : CarArt.mix('#e8b98c', '#b9d3da', t);
    return r(372, 40, 152, 104, O, 3) + r(378, 46, 140, 92, col) + p('M378 116q30 -16 62 -6t78 -10v38H378z', CarArt.mix('#8fa98f', '#1f2b30', a)) + l('M424 46V138M471 46V138M378 92H518', O, 4);
  };
  const lampe = (an) => l('M290 -900V10', '#3a4742', 3) + p('M258 32Q262 8 290 8T322 32z', '#c23a2d') + (an ? p('M262 32H318L420 330H160z', '#fff3c4', 'opacity=".13"') + `<ellipse cx="290" cy="33" rx="24" ry="4" fill="#fff3c4"/>` : '');

  /** Der Platz ist 560 breit. Ein langer Pick-up wird etwas kleiner gezeichnet, sonst stünde er in der Wand */
  const mass = (c) => Math.min(1, 540 / c.L);
  function autoAn(j, y, extra = '') {
    const c = CARS[j.car], k = mass(c), platt = Spiel.offene(j).some((v) => v.klage === 'platten') ? 'v' : null;
    return `<g class="auto" data-a="auftrag" data-id="${j.id}" role="button" tabindex="0" aria-label="${c.marke} ${c.name}" transform="translate(${280 - c.L * k / 2} ${y})${k < 1 ? ` scale(${k.toFixed(3)})` : ''}">${CarArt.draw(j.car, Karo.auto(j, { platt }))}${extra}</g>`;
  }
  const schatten = (w, y, o = .25) => `<ellipse cx="280" cy="${y}" rx="${w / 2 + 8}" ry="9" fill="#1a2420" opacity="${o}"/>`;
  function schild(j, y) { // Zettel an der Scheibe
    const G = S().G, wart = G.bestell.some((b) => b.job === j.id && !b.da), da = G.bestell.some((b) => b.job === j.id && b.da), t = j.helfer ? LEUTE[j.helfer.id].name + ' schraubt' : j.probe ? 'fertig' : da ? 'Teile da' : wart ? 'wartet auf Teile' : S().steht(j) ? 'zerlegt' : 'in Arbeit';
    return `<g transform="translate(280 ${y})"><rect x="-66" y="-15" width="132" height="27" rx="4" fill="${da || j.probe ? '#2f7a4a' : wart ? '#f2b632' : '#24312b'}"/><text text-anchor="middle" y="5" font-family="Barlow Condensed" font-weight="600" font-size="18" fill="${wart && !da && !j.probe ? '#24312b' : '#fff'}">${t}</text></g>`;
  }

  function bucht(i) {
    const G = S().G, pl = G.plaetze[i], b = BUEHNEN[pl.buehne], j = pl.job && G.jobs[pl.job], G2 = G.deko, hell = G2.includes('boden');
    const Y = 380, hub = j && b.hub ? b.hub : 0, y = Y - hub;
    let s = `<svg viewBox="0 0 560 470" preserveAspectRatio="xMidYMax meet"><defs><pattern id="lochw" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r="1" fill="#8a744b"/></pattern></defs>`;
    s += r(-600, -900, 1760, 1240, '#e3e7dc') + r(-600, 196, 1760, 144, '#5f7a5c') + r(-600, 190, 1760, 7, O);
    s += r(-600, 330, 1760, 400, hell ? '#c9d0cd' : '#b4b9b3') + r(-600, 330, 1760, 5, '#46604a');
    if (hell) s += p('M-600 350H1160V356H-600z', '#fff', 'opacity=".35"'); else s += l('M40 352l60 14l40 -6M420 446l70 -10', '#9da39c', 2) + `<ellipse cx="150" cy="430" rx="38" ry="8" fill="#8f958e" opacity=".5"/>`;
    s += l(`M20 ${Y + 58}H540M20 ${Y + 58}L52 344M540 ${Y + 58}L508 344`, '#f2b632', 5, 'opacity=".75"');
    // Einrichtung je Platz
    if (i === 0) s += wand() + fenster(G.zeit) + r(22, 262, 196, 12, '#7a5a38', 2) + r(32, 274, 12, 58, '#5b432a') + r(196, 274, 12, 58, '#5b432a') + r(60, 284, 126, 46, '#c23a2d', 3) + l('M66 298h114M66 312h114', '#8f281f', 2) + r(150, 244, 34, 18, '#3d5f7d', 3);
    else if (i === 1) s += fenster(G.zeit) + r(40, 60, 130, 110, '#5b432a') + [0, 1, 2].map((q) => r(44, 90 + q * 34, 122, 4, '#7a5a38') + [0, 1, 2, 3].map((k) => r(50 + k * 29, 68 + q * 34, 22, 21, ['#c9a464', '#a3b3a0', '#c98a5a', '#7d97a8'][(q + k) % 4], 2)).join('')).join('') + `<circle cx="66" cy="296" r="34" fill="#1c2321"/><circle cx="66" cy="296" r="17" fill="#5f7a5c"/><circle cx="66" cy="262" r="0"/>` ;
    else s += r(60, 50, 150, 100, '#24312b', 4) + `<text x="135" y="96" text-anchor="middle" font-family="Barlow Condensed" font-weight="600" font-size="30" fill="#f2b632">PLATZ ${i + 1}</text><text x="135" y="124" text-anchor="middle" font-family="Barlow Condensed" font-weight="600" font-size="19" fill="#dfe6da">Helm auf, Kopf an</text>` + fenster(G.zeit) + r(24, 250, 40, 80, '#3d5f7d', 6) + r(72, 250, 40, 80, '#c23a2d', 6);
    if (i === 0) {
      if (G2.includes('radio')) s += r(66, 236, 52, 27, '#a9793f', 4) + `<circle cx="82" cy="250" r="8" fill="#4d3416"/>` + r(95, 242, 18, 6, '#f0e2c0');
      if (G2.includes('kaffee')) s += r(238, 226, 48, 14, '#d5dcdb', 3) + r(242, 240, 40, 26, '#9aa5a8', 3) + r(236, 266, 52, 64, '#46604a');
      if (G2.includes('pflanze')) s += p('M492 330l5 -34h30l5 34z', '#b5623a') + l('M512 298V214', '#4a5a34', 4) + p('M512 226q-34 -20 -40 6q26 12 40 6zM512 250q32 -22 42 4q-24 14 -42 6zM512 272q-30 -14 -38 8q22 10 38 2zM512 216q8 -28 26 -20q0 20 -26 26z', '#3f7a48');
      if (S().hat('presse') && G.tools.includes('presse')) s += r(446, 222, 8, 110, '#3d5f7d') + r(402, 222, 8, 110, '#3d5f7d') + r(400, 222, 56, 10, '#3d5f7d') + r(400, 290, 56, 8, '#3d5f7d') + r(422, 232, 12, 34, '#9aa5a8');
      if (G.tools.includes('montier')) s += r(318, 270, 60, 60, '#c23a2d', 4) + r(362, 196, 8, 76, '#24312b') + r(328, 196, 42, 8, '#24312b') + r(330, 204, 6, 34, '#9aa5a8');
    }
    if (i === 1 && G.tools.includes('klima')) s += r(120, 250, 48, 80, '#e9edea', 4) + r(128, 258, 32, 18, '#24312b', 2) + `<circle cx="136" cy="290" r="7" fill="#3b78b5"/><circle cx="154" cy="290" r="7" fill="#c23a2d"/>`;
    if (i === 0 && G.tools.includes('pistole')) s += r(470, 288, 66, 30, '#c23a2d', 15) + r(484, 268, 34, 22, '#24312b', 4) + `<circle cx="484" cy="322" r="9" fill="#24312b"/><circle cx="524" cy="322" r="9" fill="#24312b"/><circle cx="503" cy="303" r="6" fill="#f8f9f4" stroke="#24312b" stroke-width="2"/>` + l('M518 276q26 -8 20 -60t10 -44', '#24312b', 3.5);
    s += G2.includes('licht') ? r(150, 14, 260, 8, '#fdfdf0', 4) + p('M150 22H410L500 330H60z', '#fff', 'opacity=".16"') : lampe(G.zeit < 510 || G.zeit > 930);
    // Bühne hinter dem Auto
    if (pl.buehne >= 2) s += r(262, 78, 36, 304, '#f2b632', 3) + r(262, 78, 8, 304, '#d99a1c') + r(272, 96, 16, 262, '#c98a12') + r(246, 376, 68, 10, '#24312b', 2) + (pl.buehne === 3 ? r(256, 66, 48, 14, '#24312b', 3) + r(300, 200, 16, 44, '#24312b', 3) + `<circle cx="308" cy="212" r="4" fill="#5fd08a"/>` : '');
    if (j) {
      const c = CARS[j.car], k = mass(c), arm = c.wb * .3 * k;
      s += schatten(c.L * k, Y + 2, hub ? .13 : .3);
      if (pl.buehne >= 2) s += r(262, y - 26, 36, 20, '#24312b', 3) + l(`M280 ${y - 12}L${280 - arm} ${y - 12}M280 ${y - 12}L${280 + arm} ${y - 12}`, '#d99a1c', 9);
      s += autoAn(j, y);
      if (pl.buehne >= 2) s += [-1, 1].map((q) => r(280 + q * arm - 11, y - 19, 22, 8, '#24312b', 2)).join('');
      if (pl.buehne === 1) s += l(`M180 ${Y}L372 ${y - 14}M372 ${Y}L180 ${y - 14}`, '#d99a1c', 9) + r(150, y - 20, 256, 8, '#f2b632', 2) + r(140, Y - 4, 280, 8, '#24312b', 2) + `<circle cx="276" cy="${(Y + y - 14) / 2}" r="6" fill="#24312b"/>`;
      const ab = ['rad.rad', 'hachse.rad'].filter((k) => j.raus.includes(k)), vorn = 280 - c.L * k / 2 + c.fo * k;
      if (!b.hub) s += ab.map((q) => p(`M${q === 'rad.rad' ? vorn + 46 : vorn + c.wb * k - 78} ${Y}l8 -26h16l8 26z`, '#c23a2d')).join('');
      s += ab.map((_, i) => `<g transform="translate(${60 + i * 30} ${Y + 14 - c.R * .5 + i * 8}) scale(.95)">${CarArt.wheel(c.R, c.rim, false, c.bolzen)}</g>`).join('');
      s += schild(j, y - c.H * k - 24);
    } else if (pl.buehne === 1) s += r(150, Y - 10, 256, 8, '#f2b632', 2) + r(140, Y - 2, 280, 8, '#24312b', 2);
    else if (pl.buehne >= 2) s += l('M280 352L190 366M280 352L370 366', '#d99a1c', 9) + r(262, 336, 36, 20, '#24312b', 3);
    if (i === 0 && G2.includes('hund')) s += `<g transform="translate(476 ${Y + 38})"><ellipse rx="42" ry="13" fill="#8a5b34"/><ellipse cx="-36" cy="-6" rx="14" ry="11" fill="#8a5b34"/><path d="M-44 -12q-8 6 -4 14l9 -4zM38 -4q14 -4 16 -14" fill="#6a4222" stroke="#8a5b34" stroke-width="5" stroke-linecap="round"/><circle cx="-49" cy="-4" r="2.6" fill="#1c1410"/></g>`;
    if (!j) s += `<text x="280" y="${Y + 34}" text-anchor="middle" font-family="Barlow Condensed" font-weight="600" font-size="24" fill="#5b6862">Platz ${i + 1} ist frei</text>`;
    return s + '</svg>';
  }

  /** Offener Motor am Hof: Da kommt eine Plane drüber. Sie folgt dem Umriss des Autos, mit Heckmotor liegt sie hinten. */
  const offen = (j) => j.raus.some((k) => /^(motor\.(?!abdeckung|kwsensor|luftfilter)|kopf|zahn|kette|raeder|lade|kuehl|riemen|abgas\.(turbo|kruemmer|oelleitung|ladeschlauch))/.test(k));
  function plane(c) {
    const heck = !!c.heckmotor, a = heck ? c.fo + c.wb - 34 : -14, b = heck ? c.L + 14 : c.doors[0] + 2, w = (b - a) / 5, id = `plane-${c.id}`, d = CarArt.path(c.body);
    const saum = `M${a} ${-c.belt * .62}` + [14, 8, 16, 9, 13].map((t) => `q${w / 2} ${t} ${w} 0`).join('');
    return `<clipPath id="${id}"><path d="${saum}V-230H${a}Z"/></clipPath><clipPath id="${id}-auto"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${p(d, '#41759f', `stroke="${O}" stroke-width="9"`) + p(d, '#41759f', 'stroke="#41759f" stroke-width="6"')}<g clip-path="url(#${id}-auto)">${[1, 2, 3, 4].map((i) => l(`M${a + w * i} -230L${a + w * i - 5} 0`, '#315c80', 2.2)).join('')}</g>${l(saum, '#dfe9ef', 4)}</g>`;
  }

  function hof() {
    const G = S().G, neon = G.deko.includes('neon'), a = Math.max(0, Math.min(1, (G.zeit - 930) / 150)), him = CarArt.mix('#a9c4cd', '#2a3548', a);
    let s = `<svg viewBox="0 0 560 470" preserveAspectRatio="xMidYMax meet">` + r(-600, -900, 1760, 1300, him) + p('M-600 200Q-200 130 40 190T420 160T1160 190V300H-600z', CarArt.mix('#7f9a86', '#1f2a30', a));
    s += r(40, 74, 480, 186, '#d8d2c2') + p('M26 78L52 50H508L534 78z', '#8a3d30') + r(40, 214, 480, 46, '#5f7a5c');
    s += r(196, 126, 168, 134, '#24312b', 2) + [0, 1, 2, 3, 4].map((q) => r(202, 132 + q * 25, 156, 21, '#9fb0a4', 1)).join('') + r(76, 140, 76, 54, O, 2) + r(81, 145, 66, 44, a > .3 ? '#ffe9a6' : '#b9d3da') + r(410, 134, 54, 126, '#7a3a2c', 2) + `<circle cx="454" cy="200" r="3" fill="#f2b632"/>`;
    s += r(150, 88, 260, 30, neon ? '#24312b' : '#f8f9f4', 3, `stroke="${O}" stroke-width="2"`) + `<text x="280" y="110" text-anchor="middle" font-family="Barlow Condensed" font-weight="600" font-size="23" fill="${neon ? '#ffcf5a' : '#24312b'}" ${neon ? 'style="filter:drop-shadow(0 0 5px #f2b632)"' : ''}>${esc(G.name)}</text>`;
    s += r(-600, 260, 1760, 500, '#7f8782') + r(-600, 260, 1760, 6, '#6a716d');
    for (let q = 0; q < G.hof; q++) {
      const x = 30 + (q % 2) * 262, y = 330 + Math.floor(q / 2) * 56, j = G.jobs[G.hofJobs[q]];
      s += l(`M${x} ${y + 6}h240`, '#dfe4dc', 2.5, 'opacity=".7"');
      if (j) { const c = CARS[j.car], k = Math.min(.46, 250 / c.L); s += `<ellipse cx="${x + 120}" cy="${y + 2}" rx="${c.L * k * .52}" ry="5" fill="#1a2420" opacity=".35"/><g class="auto" data-a="auftrag" data-id="${j.id}" role="button" tabindex="0" aria-label="${c.marke} ${c.name}" transform="translate(${x + 120 - c.L * k / 2} ${y}) scale(${k.toFixed(3)})">${CarArt.draw(j.car, Karo.auto(j))}${offen(j) ? plane(c) : ''}</g>`; }
    }
    return s + '</svg>';
  }
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  window.Halle = { bucht, hof, esc };
})();
