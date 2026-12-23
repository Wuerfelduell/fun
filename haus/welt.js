/* Bilder der Baustellen. Welt.bild(S, an) liefert ein SVG, das den Stand der Arbeiten zeigt.
   Jede Gruppe ist mit data-g antippbar. Was noch fehlt, steht gestrichelt da. */
(() => {
  const r = (x, y, w, h, f, z = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${z}/>`;
  const p = (d, f, z = '') => `<path d="${d}" fill="${f}" ${z}/>`;
  const l = (d, s, w = 2, z = '') => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${z}/>`;
  const k = (x, y, q, f, z = '') => `<circle cx="${x}" cy="${y}" r="${q}" fill="${f}" ${z}/>`;
  const geist = (d) => `<path d="${d}" fill="rgba(255,255,255,.14)" stroke="#fff" stroke-width="1.6" stroke-dasharray="5 4"/>`;
  const reihe = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const muster = `<defs>
<pattern id="mzieg" width="24" height="16" patternUnits="userSpaceOnUse"><rect width="24" height="16" fill="#d5c9b8"/><path d="M.6.6h22.800v6.800H.6zM-11.400 8.600h22.800v6.800h-22.800zM12.600 8.600h22.800v6.800H12.600z" fill="#cb6a44"/></pattern>
<pattern id="mdach" width="14" height="11" patternUnits="userSpaceOnUse"><rect width="14" height="11" fill="#b5523a"/><path d="M0 11q3.500-4 7-4t7 4" fill="none" stroke="#8a3725" stroke-width="1.600"/><path d="M0 0v9" stroke="#c9694e" stroke-width="1.500"/></pattern>
<pattern id="maltd" width="14" height="11" patternUnits="userSpaceOnUse"><rect width="14" height="11" fill="#7c5b4e"/><path d="M0 11q3.500-4 7-4t7 4" fill="none" stroke="#584037" stroke-width="1.600"/><path d="M3 2h4" stroke="#6d8054" stroke-width="2"/></pattern>
<pattern id="mflie" width="22" height="13" patternUnits="userSpaceOnUse"><rect width="22" height="13" fill="#f3f7f5"/><path d="M0 0h22M0 0v13" stroke="#b9c7c4" stroke-width="1.200"/></pattern>
<pattern id="mgruen" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#b4cbae"/><path d="M0 0h16M0 0v16" stroke="#8fab8a" stroke-width="1.200"/></pattern>
<pattern id="mtap" width="26" height="26" patternUnits="userSpaceOnUse"><rect width="26" height="26" fill="#dcc99c"/><circle cx="7" cy="7" r="4" fill="#c79a5b"/><circle cx="20" cy="20" r="4" fill="#a9824c"/><circle cx="7" cy="7" r="1.500" fill="#f3e6c4"/></pattern>
<pattern id="mneu" width="24" height="28" patternUnits="userSpaceOnUse"><rect width="24" height="28" fill="#e9efe4"/><path d="M6 4q5 4 0 9q-5-5 0-9M18 18q5 4 0 9q-5-5 0-9" fill="#6fa892"/><circle cx="6" cy="15" r="1.600" fill="#e6b04c"/><circle cx="18" cy="15" r="1.600" fill="#e6b04c"/></pattern>
<pattern id="mdiele" width="60" height="16" patternUnits="userSpaceOnUse"><rect width="60" height="16" fill="#cf9c62"/><path d="M0 0h60M0 8h60M18 0v8M46 8v8" stroke="#a87740" stroke-width="1"/></pattern>
</defs>`;
  const svg = (s) => `<svg viewBox="0 0 360 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${muster}${s}</svg>`;
  const mann = (x, y) => `<g transform="translate(${x} ${y})"><ellipse rx="12" ry="3.500" fill="#000" opacity=".16"/><path d="M-4-1V-18M4-1V-18" stroke="#2d3f63" stroke-width="6.500" stroke-linecap="round"/><path d="M-8.500-15v-17q0-6 8.500-6t8.500 6v17z" fill="#3d8fe0"/><path d="M-4.500-15v-14h9v14z" fill="#2d3f63"/><path d="M8-31l8 9" stroke="#3d8fe0" stroke-width="5" stroke-linecap="round"/><circle cy="-45" r="7" fill="#e5b48f"/><path d="M-7.600-46a7.600 7.600 0 0 1 15.200 0h3v2.400H-7.600z" fill="#f3d36b"/></g>`;

  // ---------- Zimmer in Zentralperspektive ----------
  const HI = [66, 26, 294, 158]; // Rückwand
  function raum(S, an) {
    const a = S.a, typ = S.typ, [x0, y0, x1, y1] = HI, g = (n, s) => `<g data-g="${n}" class="teil${an === n ? ' an' : ''}">${s}</g>`;
    const bad = typ === 'bad', kb = typ === 'kuechebau', dach = typ === 'dachaus', bodenpfad = `M${x0} ${y1}H${x1}L360 240H0Z`;
    // Boden
    const alt = a.raus || a.fliesenraus ? '#9b9890' : bad ? 'url(#mgruen)' : '#7a6353';
    let bo = p(bodenpfad, a.fliesen && bad ? '#8e989c' : a.dielen ? 'url(#mdiele)' : a.estrich ? '#aaa9a3' : dach ? '#c49a62' : typ === 'zimmer' || bad ? alt : '#c08d55');
    if (typ === 'zimmer' && !a.raus) bo += reihe(6, (i) => l(`M${x0 + i * 45.6} ${y1}L${i * 72} 240`, '#5f4c40', 1)) + reihe(3, (i) => l(`M${50 - i * 20} ${172 + i * 22}H${310 + i * 20}`, '#5f4c40', 1));
    if (bad && a.fliesen) bo += reihe(6, (i) => l(`M${x0 + i * 45.6} ${y1}L${i * 72} 240`, '#6f797d', 1.2)) + reihe(3, (i) => l(`M${50 - i * 20} ${172 + i * 22}H${310 + i * 20}`, '#6f797d', 1.2));
    if (bad && a.fliesenraus && !a.estrich) bo += (a.abwasser ? l('M250 176L250 208L330 224', '#79828a', 9) : geistlinie('M250 176L250 208L330 224')) + (a.pressen ? l('M120 160V190H232V160', '#c97f4e', 4) + l('M126 160V184H226V160', '#c97f4e', 4) : geistlinie('M120 160V190H232V160'));
    // Wände
    const frisch = a.streichen ? S.farbe : a.putzen || a.spachteln ? '#dedad0' : null, wf = kb ? (a.tapezieren ? 'url(#mneu)' : a.tapeteab ? '#d9d2c2' : 'url(#mtap)') : frisch || (typ === 'trenn' || dach ? '#e4dcc8' : bad ? (a.fliesen ? '#e7e9e4' : a.fliesenraus ? 'url(#mzieg)' : 'url(#mgruen)') : 'url(#mtap)');
    const seite = (f, d) => p(d, f) + p(d, 'rgba(40,30,60,.09)');
    let wa = r(x0, y0, x1 - x0, y1 - y0, wf) + seite(wf, `M0 0L${x0} ${y0}V${y1}L0 240Z`) + seite(wf, `M360 0L${x1} ${y0}V${y1}L360 240Z`);
    if (!frisch && typ === 'zimmer') wa += p('M96 40l26-6 8 22-14 18-20-8z', '#e6e0d0') + l('M210 60l12 14-5 12 9 16', '#8d7650', 1.6);
    const decke = p(`M0 0H360L${x1} ${y0}H${x0}Z`, '#f3f2ee');
    if (dach) return svg(dachraum(S, an, g, bo));
    let innen = '';
    if (typ === 'zimmer') innen += r(172, 44, 70, 62, '#fbfbfa') + r(177, 49, 60, 52, '#bfdcf0') + r(205, 49, 4, 52, '#fbfbfa') + (a.dielen && a.streichen ? r(84, 122, 74, 26, '#5877a5', 'rx="6"') + r(80, 134, 82, 18, '#6d8cba', 'rx="5"') + r(88, 152, 5, 8, '#463c34') + r(150, 152, 5, 8, '#463c34') + l('M262 158V92', '#46414f', 3) + p('M248 92h28l-7-20h-14z', '#f3d36b') : '');
    if (kb) innen += g('kueche', (a.duebeln ? r(96, 44, 150, 34, '#e9ecef') + l('M133 44v34M171 44v34M208 44v34', '#c5cad1', 1.5) : geist('M96 44H246V78H96Z')) + r(90, 118, 164, 40, '#5f8f8a') + l('M131 119v39M172 119v39M213 119v39', '#4b7470', 1.5) + (a.platteein ? r(86, 112, 172, 7, '#c08d55') + r(180, 109, 34, 4, '#b9c3cb') + l('M197 109v-12h9', '#8995a0', 2.5) : geist('M86 111H258V119H86Z')));
    if (typ === 'kueche') innen += r(100, 56, 44, 102, '#b98d57') + r(104, 60, 36, 98, '#e6cfa4') + k(135, 112, 2.5, '#6a6159') + r(176, 118, 112, 40, '#e9ecef') + r(174, 113, 116, 6, '#5a5662') + l('M212 119v39M250 119v39', '#c5cad1', 1.5) + r(196, 44, 74, 32, '#e9ecef') + l('M233 44v32', '#c5cad1', 1.5);
    if (typ === 'trenn') innen += trennwand(a, g);
    if (typ === 'durchbruch') innen += durchgang(S, g);
    if (bad) innen += badsachen(a, g);
    let st = '';
    if (TYPSTROM[typ]) { const [sx, sy, vx, vy] = TYPSTROM[typ]; if (a.schlitzen !== undefined || typ === 'kueche') st += a.putzen ? '' : a.schlitzen ? l(`M${vx} ${vy}H${sx}V${sy}`, '#8a8070', 6) + l(`M${vx} ${vy}H${sx}V${sy}`, '#f1efe9', 2.4) : geistlinie(`M${vx} ${vy}H${sx}V${sy}`); if (a.orten && !a.putzen) st += l('M196 158V122', '#3d8fe0', 3, 'stroke-dasharray="4 4"'); st += a.klemmen ? r(sx - 7, sy - 7, 14, 14, '#fff', 'rx="2.500" stroke="#b7bcc4"') + k(sx, sy, 4.6, '#dfe2e7') : r(sx - 7, sy - 7, 14, 14, '#3b3a42', 'rx="7"') + l(`M${sx} ${sy}l-4 9M${sx} ${sy}l4 9M${sx} ${sy}v10`, '#e0593a', 1.8); }
    const sockel = a.dielen || typ === 'kueche' || typ === 'trenn' ? l(`M0 238L${x0} ${y1}H${x1}L360 238`, '#fbfaf6', 4) : '';
    return svg(decke + g('wand', wa) + g(typ === 'bad' ? 'boden' : typ === 'zimmer' ? 'boden' : 'pruef', bo) + sockel + innen + (st ? g('strom', st) : '') + mann(typ === 'trenn' ? 120 : 52, 226));
  }
  const geistlinie = (d) => l(d, '#fff', 2.4, 'stroke-dasharray="5 6"');
  const TYPSTROM = { zimmer: [170, 142, 170, 60], kuechebau: [272, 98, 272, 60], kueche: [162, 98, 90, 40], trenn: [246, 170, 246, 60], durchbruch: null, bad: null };

  function trennwand(a, g) {
    const f = [[204, 158, 26], [226, 176, 16], [250, 196, 8], [276, 218, -4]]; // Ständer: x, unten, oben
    let s = '';
    if (a.beplanken) s = p('M200 26V158L300 240V-20Z', a.streichen ? '#ece7dc' : a.spachteln ? '#dcd8ce' : '#e9e7e1') + (a.spachteln ? '' : l('M232 8V184M264-6V210', '#bdb9ae', 1.4) + reihe(5, (i) => k(216, 44 + i * 26, 1.3, '#666') + k(248, 34 + i * 34, 1.5, '#666')));
    else if (a.staender) s = f.map(([x, u, o]) => l(`M${x} ${u}V${o}`, '#97a3ad', 6)).join('') + l('M200 158L300 240M200 26L300-20', '#b9c3cb', 6);
    else s = geist('M200 26V158L300 240V-20Z');
    return g('trocken', s);
  }
  function durchgang(S, g) {
    const a = S.a, o = a.abbrechen; let s = r(66, 26, 228, 132, 'url(#mzieg)', a.putzen ? 'opacity="0"' : o ? '' : 'opacity=".28"');
    if (o) s += r(136, 58, 90, 100, '#cfe0ea') + r(176, 74, 38, 34, '#eef8fd') + p('M136 158H226L238 166H122Z', '#c08d55'); else s += geist('M136 58H226V158H136Z');
    if (a.abfangen) s += r(122, 49, 118, 9, '#8995a0') + r(122, 52, 118, 3, '#5c6771') + (o ? '' : l('M112 166V32M250 166V32', '#e0593a', 5) + (a.abfangen.opt === 'beide' ? l('M96 188V20M268 188V20', '#e0593a', 6) : ''));
    return g('mauer', s);
  }
  function badsachen(a, g) {
    const fertig = a.fliesen;
    let s = '';
    if (!a.fliesenraus) s = p('M78 158q-4-24 10-24h86q12 0 8 24z', '#d5a9a0') + r(84, 132, 94, 6, '#e3bfb7', 'rx="3"') + r(212, 100, 40, 14, '#d5a9a0', 'rx="6"') + r(227, 114, 10, 44, '#c4968d');
    else {
      s += a.fliesen ? r(200, 26, 94, 132, 'url(#mflie)') + p('M294 26V158L346 220V-10Z', 'url(#mflie)') : a.abdichten ? r(200, 40, 94, 118, '#4f92c4') + p('M294 40V158L346 220V20Z', '#4584b4') + l('M200 158H294L346 220M294 40V158', '#dfe5e9', 5) : geist('M200 40H294V158H200Z');
      s += fertig ? l('M256 60v-14h16', '#8995a0', 3) + r(264, 45, 18, 4, '#8995a0', 'rx="2"') + k(256, 96, 4.500, '#8995a0') + r(196, 40, 3, 122, 'rgba(150,200,220,.8)') : a.pressen ? k(240, 96, 4, '#c97f4e') + k(256, 96, 4, '#c97f4e') + l('M240 158V96M256 158V96', '#c97f4e', 3) : '';
      if (a.silikon) s += l('M200 158H294M294 26V158', '#fff', 2.4) + r(88, 96, 56, 8, '#fff', 'rx="3"') + r(92, 104, 48, 34, '#b98d57', 'rx="2"') + r(94, 44, 44, 38, '#d8eaf3', 'rx="19"');
    }
    return g(a.fliesenraus ? 'bad' : 'boden', s) + (a.fliesenraus ? g('rohre', a.pressen || a.abwasser ? k(250, 176, 5, '#3b4148') : '') : '');
  }
  function dachraum(S, an, g, bo) {
    const a = S.a, sp = (f, w) => reihe(5, (i) => l(`M${96 + i * 42} 26L${40 + i * 70} 158`, f, w));
    let s = p('M96 26H264L330 158H30Z', '#8b6b4c') + sp('#d9a866', 9);
    if (a.folie) s = p('M96 26H264L330 158H30Z', '#cfe0a8') + l('M78 66H284M56 112H308', '#3d8fe0', 5);
    if (a.beplanken) s = p('M96 26H264L330 158H30Z', a.streichen ? S.farbe : a.spachteln ? '#dcd8ce' : '#e9e7e1') + (a.spachteln ? '' : l('M152 26L134 158M208 26L226 158M66 84H296', '#bdb9ae', 1.5));
    const f = r(158, 60, 46, 40, '#fbfbfa') + r(163, 65, 36, 30, '#bfdcf0');
    const giebel = p('M96 26L30 158H0V0H60ZM264 26L330 158H360V0H300Z', a.streichen ? S.farbe : '#cb8a66');
    return r(0, 0, 360, 240, '#cb8a66') + p('M0 0H360V30H0Z', '#5d4630') + g('wand', giebel) + g(a.folie ? 'trocken' : 'dach', s + f) + g('boden', p('M30 158H330L360 200V240H0V200Z', a.dielen ? 'url(#mdiele)' : '#a98659') + (a.dielen ? '' : reihe(6, (i) => l(`M${30 + i * 60} 158L${i * 72} 240`, '#8a6b44', 1.4)))) + mann(60, 226);
  }

  // ---------- Haus im Schnitt ----------
  function haus(S, an) {
    const a = S.a, typ = S.typ, nb = typ === 'neubau' || typ === 'stadthaus', eb = typ === 'bungalow', neu = nb || eb || typ === 'garage', ga = typ === 'garage', fall = S.art === 'fall', g = (n, s) => `<g data-g="${n}" class="teil${an === n ? ' an' : ''}">${s}</g>`;
    const x0 = ga ? 116 : 84, x1 = ga ? 244 : 276, bo = 182, eg = ga ? 118 : 128, og = ga ? 118 : eb ? 128 : 74, mi = (x0 + x1) / 2, fi = og - (ga ? 42 : 48), ue = 14;
    const im = (id) => fall || !neu || !!a[id];
    let s = r(0, 0, 360, 240, '#bfdcf0') + k(306, 40, 15, '#ffe08a') + p('M0 158q60-26 130-6t140-8 90 6v40H0z', '#a5c493') + r(0, bo, 360, 60, '#7a5a3e') + r(0, bo - 3, 360, 7, '#7fa65a');
    s += `<g fill="#fff" opacity=".8"><ellipse cx="62" cy="38" rx="24" ry="8"/><ellipse cx="82" cy="32" rx="17" ry="9"/></g>`;
    // Grube, Platte oder Keller
    if (neu) { s += g('grube', a.aushub ? (a.platte ? '' : r(x0 - 12, bo - 4, x1 - x0 + 24, 26, '#5d432d')) : geist(`M${x0 - 12} ${bo - 2}H${x1 + 12}V${bo + 22}H${x0 - 12}Z`)); if (a.aushub) s += g('platte', a.platte ? r(x0 - 8, bo - 2, x1 - x0 + 16, 10, '#b4b6b5') + r(x0 - 8, bo + 6, 12, 18, '#a3a5a4') + r(x1 - 4, bo + 6, 12, 18, '#a3a5a4') : geist(`M${x0 - 8} ${bo + 2}H${x1 + 8}V${bo + 12}H${x0 - 8}Z`)); }
    else s += r(x0, bo, x1 - x0, 44, '#c9c3b6') + r(x0 + 7, bo + 5, x1 - x0 - 14, 34, '#8e8a83') + l(`M${x0 + 20} ${bo + 39}V${bo + 5}`, '#aab0b6', 3);
    // Geschosse
    const wand = (o, u, da) => (da ? r(x0, o, x1 - x0, u - o, 'url(#mzieg)') : geist(`M${x0} ${o}H${x1}V${u}H${x0}Z`)), innenf = a.streichen ? S.farbe : a.putzen ? '#dedad0' : neu ? '#d28a66' : '#dcc99c';
    const zimmer = (x, y, w, h, f) => r(x, y, w, h, f) + r(x, y + h - 4, w, 4, a.dielen ? '#cf9c62' : a.estrich ? '#aaa9a3' : neu ? '#8f918f' : '#7a6353');
    let mw = '', egda = im('mauern'), ogda = ga || eb ? false : im('mauernog');
    if (!ga && !eb && (egda || ogda || a.decke)) mw += wand(og, eg, ogda);
    mw += wand(eg, bo, egda); s += g(fall ? 'bau' : neu ? 'mauer' : 'wand', mw);
    if (!ga) {
      const w2 = (x1 - x0 - 21) / 2, badf = a.fliesen ? 'url(#mflie)' : a.abdichten ? '#4f92c4' : a.fliesenraus ? '#cb8a66' : neu ? '#d28a66' : 'url(#mgruen)';
      if (egda) s += g(fall ? 'luft' : 'wand', zimmer(x0 + 7, eg + 6, w2, bo - eg - 6, innenf) + zimmer(x0 + 14 + w2, eg + 6, w2, bo - eg - 6, innenf));
      if (ogda) s += g(fall ? 'luft' : 'wand', zimmer(x0 + 7, og + 4, w2, eg - og - 4, innenf)) + g(fall ? 'wasser' : nb || typ === 'altbau' ? 'bad' : 'wand', r(x0 + 14 + w2, og + 4, w2, eg - og - 4, nb || typ === 'altbau' || fall ? badf : innenf) + r(x0 + 14 + w2, eg - 4, w2, 4, '#8e989c'));
      if (egda && !eb) s += g(neu ? 'decke' : fall ? 'bau' : 'boden', im('decke') ? r(x0, eg - 1, x1 - x0, 7, '#b4b6b5') : geist(`M${x0} ${eg - 3}H${x1}V${eg + 5}H${x0}Z`));
      // Möbel und Technik im fertigen Haus
      if (ogda && (fall || a.fliesen || (!neu && !a.fliesenraus))) s += r(x1 - 50, eg - 17, 38, 13, '#fff', 'rx="5"') + r(x0 + w2 + 22, eg - 26, 14, 5, '#fff', 'rx="2"');
      if (fall) s += r(x0 + 16, eg - 18, 34, 14, '#6d8cba', 'rx="3"') + r(x1 - 58, bo - 24, 46, 20, '#e9ecef') + r(x1 - 60, bo - 27, 50, 4, '#5a5662') + g('heizung', r(x0 + 60, eg - 20, 20, 14, '#fff', 'stroke="#c0c5cc"') + r(x0 + 58, bo - 22, 22, 15, '#fff', 'stroke="#c0c5cc"') + r(x0 + 26, bo + 14, 20, 25, '#e0593a', 'rx="2"') + l(`M${x0 + 46} ${bo + 22}H${x0 + 90}V${eg - 10}`, '#e0593a', 2)) + g('netz', r(x1 - 36, bo + 12, 16, 22, '#eef0f2', 'stroke="#5a5662"') + l(`M${x1 - 28} ${bo + 12}V${eg + 14}H${x1 - 70}`, '#f3d36b', 2)) + g('wasser', l(`M${mi} ${bo + 38}V${og + 4}V${og - 30}`, '#79828a', 4));
      if (!fall && (a.schlitzen || a.klemmen)) s += g('strom', l(`M${mi - 6} ${eg + 14}H${x0 + 20}V${bo - 14}`, a.putzen ? 'none' : '#e0593a', 2.4) + r(x0 + 15, bo - 18, 9, 9, a.klemmen ? '#fff' : '#3b3a42', 'rx="2"'));
      if (!fall && (a.pressen || a.abwasser) && !a.fliesen) s += g('rohre', (a.pressen ? l(`M${mi + 14} ${bo - 6}V${og + 24}H${x1 - 24}`, '#c97f4e', 2.6) : '') + (a.abwasser ? l(`M${mi + 20} ${bo - 6}V${eg - 7}H${x1 - 20}`, '#79828a', 4) : ''));
      // Fenster
      const fe = (x, y) => (neu || typ === 'fenster' || typ === 'altbau' ? (a.fensterein ? r(x, y, 26, 26, '#fbfbfb', 'rx="1"') + r(x + 3, y + 3, 20, 20, '#d5effb') + r(x + 12, y + 3, 2, 20, '#fbfbfb') : a.fensterraus || neu ? r(x, y, 26, 26, '#e4f2fa', 'stroke="#fff" stroke-width="1.600" stroke-dasharray="4 3"') : r(x, y, 26, 26, '#a98659') + r(x + 3, y + 3, 9, 20, '#a5bcc8') + r(x + 14, y + 3, 9, 20, '#a5bcc8') + l(`M${x + 4} ${y + 20}l7-9`, '#fff', 1)) : r(x, y, 26, 26, '#fbfbfb') + r(x + 3, y + 3, 20, 20, '#d5effb') + r(x + 12, y + 3, 2, 20, '#fbfbfb'));
      const wx = [x0 + 28, x1 - 76]; let fs = ''; if (egda) fs += fe(wx[0], eg + 14); if (ogda) fs += fe(wx[0] - 6, og + 12); s += g(neu || typ === 'fenster' || typ === 'altbau' ? 'fenster' : fall ? 'luft' : 'wand', fs);
      if (typ === 'fassade' || typ === 'altbau' || (nb && ogda)) { const da = a.daemmen, f = a.armieren ? '#f1ead8' : '#eef0f0', w = 9; s += g('fassade', da ? r(x0 - w, og - 2, w, bo - og - 4, f, 'stroke="#c9c5b8"') + r(x1, og - 2, w, bo - og - 4, f, 'stroke="#c9c5b8"') + (a.armieren ? '' : reihe(6, (i) => l(`M${x0 - w} ${og + 14 + i * 17}h${w}M${x1} ${og + 14 + i * 17}h${w}`, '#b9bebf', 1.2))) : geist(`M${x0 - w} ${og - 2}H${x0}V${bo - 6}H${x0 - w}ZM${x1} ${og - 2}H${x1 + w}V${bo - 6}H${x1}Z`)); }
    } else if (egda) s += g('mauer', r(x0 + 24, eg + 18, 80, bo - eg - 18, a.decken ? '#8d99a5' : '#4c4853') + (a.decken ? reihe(4, (i) => l(`M${x0 + 26} ${eg + 30 + i * 12}h76`, '#75818d', 1.6)) : ''));
    // Dach
    const oben = ga || eb ? egda : ogda, dp = `M${x0 - ue - 6} ${og + 5}L${mi} ${fi}L${x1 + ue + 6} ${og + 5}Z`, stuhl = im('sparren'), liegt = neu ? a.decken : typ === 'dach' || typ === 'altbau' ? (a.decken ? 1 : a.abdecken ? 0 : 2) : 2;
    let da = ''; if (!oben || !stuhl) da = geist(dp); else { if (liegt) da = p(dp, liegt === 2 && (typ === 'dach' || typ === 'altbau') ? 'url(#maltd)' : 'url(#mdach)') + l(`M${x0 - ue - 6} ${og + 5}L${mi} ${fi}L${x1 + ue + 6} ${og + 5}`, '#7d3524', 4); else da = p(dp, 'rgba(120,90,60,.25)') + reihe(9, (i) => { const t = i / 8, x = x0 - ue + t * (x1 - x0 + 2 * ue), h = 1 - Math.abs(t - 0.5) * 2; return l(`M${x} ${og + 4}V${og + 4 - h * (og - fi)}`, '#d9a866', 4); }) + l(`M${x0 - ue - 6} ${og + 5}L${mi} ${fi}L${x1 + ue + 6} ${og + 5}`, '#b98448', 5); if (!ga && liegt) da += r(mi + 34, fi + 2, 10, 24, '#b9654a'); }
    s += g(fall ? 'bau' : neu || typ === 'dach' || typ === 'altbau' ? 'dach' : 'pruef', da);
    s += technik(S, g, { x0, x1, bo, eg, og, mi, fi, ue, neu });
    if (fall) { const [ox, oy] = Faelle.FALL[S.fall].ort; s += `<g class="puls"><circle cx="${ox}" cy="${oy}" r="15" fill="none" stroke="#e0593a" stroke-width="3.500"/></g><circle cx="${ox}" cy="${oy}" r="4" fill="#e0593a"/>`; }
    const auf = fall ? [] : Object.values(Daten.TYP[typ].g).flat();
    s += mann(ga ? 60 : auf.includes('wpstellen') ? 62 : 40, 204) + (auf.includes('pflastern') && (!neu || a.decken) ? '' : neu && !a.decken ? r(304, 160, 34, 20, '#cb6a44') + l('M304 170h34M315 160v10M326 170v10', '#d5c9b8', 1.5) : k(322, 154, 15, '#6f9a58') + k(333, 162, 11, '#7fa65a') + r(320, 162, 5, 20, '#7a5a3e'));
    return svg(s);
  }
  // ---------- Technik und Außenanlage im Hausbild ----------
  function technik(S, g, { x0, x1, bo, eg, og, mi, fi, ue, neu }) {
    const a = S.a, T = S.art === 'fall' ? null : Daten.TYP[S.typ], hat = (id) => !!T && Object.values(T.g).flat().includes(id);
    let s = '';
    if (!T) return s;
    if (hat('heizrohr') && a.heizrohr && !a.estrich) s += g('boden', l(`M${x0 + 12} ${bo - 5}${reihe(16, (i) => `h9v${i % 2 ? 3 : -3}`)}`, '#e0593a', 2));
    if (hat('sichern')) { const x = neu ? mi - 20 : x0 + 12, y = neu ? bo - 44 : bo + 10; s += g('strom', a.sichern ? r(x, y, 14, 20, '#eef0f2', 'stroke="#5a5662"') + reihe(3, (i) => r(x + 2, y + 3 + i * 5, 10, 3, '#3d8fe0')) : geist(`M${x} ${y}h14v20h-14Z`)); }
    if (hat('treppe')) { const x = mi + 44, da = a.treppe, n = 7, h = (bo - eg) / n, st = `M${x} ${bo}${reihe(n, (i) => `V${bo - (i + 1) * h}h-7`)}`; s += g('treppe', da ? p(`${st}V${bo - n * h + 5}L${x - 9} ${bo}Z`, '#c08d55') + (a.gelaender ? l(`M${x} ${bo - 18}L${x - n * 7} ${bo - n * h - 16}`, '#5a5662', 2.4) + reihe(n, (i) => l(`M${x - 3 - i * 7} ${bo - (i + 1) * h}v-17`, '#5a5662', 1.2)) : '') : hat('treppealt') && !a.treppealt ? l(`M${x} ${bo}${reihe(5, (i) => `V${bo - (i + 1) * (bo - eg) / 5}h-6`)}`, '#7a5130', 4) : geist(`${st}L${x - 9} ${bo}Z`)); }
    if (hat('wpstellen')) {
      if (hat('kesselraus')) s += g('heizung', a.kesselraus ? geist(`M${mi + 20} ${bo + 9}h24v29h-24Z`) : r(mi + 20, bo + 9, 24, 29, '#b8452e', 'rx="2"') + r(mi + 25, bo + 14, 14, 7, '#7d2c1c') + r(mi + 48, bo + 7, 32, 31, '#8995a0', 'rx="4"'));
      const x = 8; s += g('heizung', a.wpstellen ? r(x, bo - 30, 36, 28, '#eef0f2', 'rx="3" stroke="#a9b2ba"') + k(x + 14, bo - 16, 10, '#5c6771') + k(x + 14, bo - 16, 3, '#c5cdd4') + (a.wprohre ? l(`M${x + 36} ${bo - 10}H${x0 + 6}`, '#e0593a', 3) + l(`M${x + 36} ${bo - 5}H${x0 + 6}`, '#3d7fd0', 3) : '') : geist(`M${x} ${bo - 30}h36v28h-36Z`));
    }
    if (hat('solar') && (!neu || a.decken)) {
      const ax = x0 - ue - 6, ay = og + 5, q = (t, d) => [ax + (mi - ax) * t - d * 0.5, ay + (fi - ay) * t - d], P = (l0) => l0.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('') + 'Z';
      s += g('solar', a.solar ? reihe(4, (i) => p(P([q(0.14 + i * 0.19, 4), q(0.31 + i * 0.19, 4), q(0.31 + i * 0.19, 9), q(0.14 + i * 0.19, 9)]), '#1d3a66')) + (a.stecker ? l(`M${q(0.14, 4).join(' ')}L${x0 + 3} ${og + 6}V${bo - 30}`, '#d8402f', 1.6) : '') : geist(P([q(0.14, 3), q(0.88, 3), q(0.88, 11), q(0.14, 11)])));
    }
    if (hat('pflastern')) s += g('aussen', a.pflastern ? r(x1 + 4, bo - 4, 78, 8, '#c9cbc9') + reihe(7, (i) => l(`M${x1 + 15 + i * 10} ${bo - 3}v7`, '#77746e', 1.4)) + (S.typ === 'garage' ? '' : r(x1 + 28, bo - 20, 34, 4, '#c08d55') + l(`M${x1 + 33} ${bo - 16}v12M${x1 + 57} ${bo - 16}v12`, '#8a6238', 3) + l(`M${x1 + 45} ${bo - 20}V${bo - 62}`, '#5a5662', 2.4) + p(`M${x1 + 16} ${bo - 54}q29-26 58 0Z`, '#e0593a')) : a.auskoffern ? r(x1 + 4, bo - 1, 78, 12, '#8f8d88') + (a.randsteine ? r(x1 + 78, bo - 5, 5, 14, '#c9cbc9') : '') : geist(`M${x1 + 4} ${bo - 3}h78v14h-78Z`));
    if (hat('freilegen')) {
      const x = x1; s += g('keller', !a.freilegen ? geist(`M${x} ${bo - 2}h30l-10 50h-20Z`) + reihe(3, (i) => k(x - 6, bo + 14 + i * 10, 3, '#5f7f96')) : a.verfuellen ? l(`M${x + 1.5} ${bo - 10}V${bo + 46}`, '#33323a', 4) + k(x + 9, bo + 44, 4, '#e0b04a') : p(`M${x} ${bo - 4}h34l-12 54h-22Z`, '#5d432d') + p(`M${x} ${bo - 4}h34l-1 4h-33Z`, '#bfdcf0') + (a.kehle ? p(`M${x} ${bo + 40}v9h9Z`, '#b4b6b5') : '') + (a.dickbesch ? l(`M${x + 1.5} ${bo - 10}V${bo + 46}`, '#33323a', 4) : '') + (a.schutzbahn ? l(`M${x + 6} ${bo - 8}V${bo + 46}`, '#4f8a4a', 2.4, 'stroke-dasharray="2 3"') : '') + (a.drainage ? k(x + 14, bo + 45, 4, '#e0b04a') : ''));
    }
    return s;
  }
  const bild = (S, an) => (S.art === 'fall' || Daten.TYP[S.typ].bild === 'haus' ? haus(S, an) : raum(S, an));
  window.Welt = { bild };
})();
