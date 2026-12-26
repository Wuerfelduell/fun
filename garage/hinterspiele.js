/* Handspiele zur Scheibenbremse hinten (hinterbremse.js) und zur elektrischen Parkbremse (hinterfaelle.js).
   Prüfungen: hebelschnapp (Handbremshebel am Sattel), sattelschub (gleitet der Sattel?), sternzahl (Zähne bis zum Anliegen), radhorch (beide Stellmotoren), stellstrom (ihr Strom), spindelhand (Motor und Spindel einzeln).
   Arbeit:    blechbieg, kerbnase, sechskantstell, sternstell, dienstfahrt, grundstell, spindeldreh. Welches Teil welches Spiel bekommt, steht am Ende. */
(() => {
  const { enge, brumm, takt, finger, halten, kreisen, rahmen, vorbei, sag, tx, taste, reihe, at, balken, fort, grundbild } = Griff, { box, disc, ring, P, L, hose, rays } = Zeichne;
  const { $, O, GELB, GRUEN, ROT, HELL, STAHL, GUSS, LOCH, rnd, f1, zeig, wahl, waehlt, falsch } = Griff.helfer, { B, hebel, topf, werte } = Hbremse;
  const GRUND = '#4d5654', SCHIRM = '#10211c', MATT = '#9fb3a6', KUNST = '#2a3034', BLANK = '#c6ced1', ROSTIG = '#8a4a22', MESSING = '#c9a24a', LEICHT = '#58b368';
  const ende = (f, t) => Griff.schluss(Math.min(3, f), t), wieder = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join(''), RAD = Math.PI / 180;
  /** Am Schluss einer Prüfung steht genau das, was auch im Prüfbericht steht. Die Antworten machen dafür Platz, sonst wird das Fenster am kleinen Handy zu hoch. */
  const fertig = (o, f) => { if ($('#la')) $('#la').innerHTML = ''; ende(f, PROBEN[o.pid].befund(werte(o.j), o.c)); };
  const spalten = (n, l) => wahl(l).replace('gangwahl"', `gangwahl" style="grid-template-columns:repeat(${n},1fr);grid-auto-flow:row"`), PLATZ = '<div id="la" style="display:contents"></div>';
  const SEITEN = [['l', 'Links'], ['r', 'Rechts']], hinten = (a) => `Hinten ${a === 'l' ? 'links' : 'rechts'}`;
  /** Den Knopf der Seite, an der man gerade ist, gelb machen */
  const faerbe = (a) => document.querySelectorAll('.gangwahl [data-r]').forEach((b) => { if (/^[lr]$/.test(b.dataset.r)) b.className = `knopf ${b.dataset.r === a ? 'gelb' : 'hell'}`; });
  /** Punkt auf einem Kreis: Grad im Uhrzeigersinn, 0 = rechts */
  const pol = ([x, y], r, w) => [x + r * Math.cos(w * RAD), y + r * Math.sin(w * RAD)], zwei = (p) => p.map(f1).join(' ');
  /** Kleines Rad, das sich dreht, schleift oder steht */
  const radchen = (x, y, r = 44) => `${disc(x, y, r, '#15191b')}<g id="hr">${disc(x, y, r * .7, '#aab4b8')}${rays(x, y, 5, () => `<path d="M-4 ${-r * .62}h8v${f1(r * .28)}h-8z" fill="#59646a"/>`)}</g>`;

  // ---------- Handbremshebel am Sattel: ziehen, loslassen, hinschauen ----------
  /* Der Hebel dreht sich um M, w ist sein Winkel. Bei RUHE liegt er am Anschlag, bei HAELT liegen die Beläge an der Scheibe. Was auf jeder Seite passiert, sagt Hbremse.werte().hebel. */
  function hebelschnapp(o) {
    const d = werte(o.j), M = [168, 76], LANG = 98, RUHE = 68, STECKT = 97, HAELT = 118, LEER = 158;
    const S = Object.fromEntries(['l', 'r'].map((k, i) => [k, { art: d.hebel[i], w: RUHE + (d.hebel[i] === 'straff' ? 17 : 0), seil: 1, zog: 0, da: 0, ab: 0 }])); let a = 'l', hand = null, frage = false, f = 0;
    const krank = ['l', 'r'].find((k) => S[k].art !== 'gut'), soll = krank ? S[krank].art : 'gut', ruhe = (q) => (q.art === 'straff' && q.seil ? RUHE + 17 : RUHE), halt = (q) => (q.zog && (q.art === 'fest' || (q.art === 'seil' && q.seil)) ? STECKT : ruhe(q));
    const svg = rahmen('hebelschnapp', { neu: 1, ...o, text: 'Zieh den Hebel mit dem Finger ganz nach links und lass ihn los. Er soll von selbst bis an den Anschlag schnappen. Tut er das nicht, häng das Seil aus und probier es noch einmal. Dann die andere Seite.' },
      `${grundbild(GRUND)}${box(264, 14, 14, 118, 2, 'url(#mScheibe)')}${tx(271, 150, 'Scheibe', 14, HELL)}<g id="hp"></g>${box(122, 34, 96, 84, 14, GUSS)}${wieder(3, (i) => L(`M${136 + i * 9} 38V114`, 'rgba(0,0,0,.24)', 1.8))}${L('M204 122L228 164', HELL, 1.6)}${disc(...pol(M, 52, 51), 8, STAHL)}${tx(226, 178, 'Anschlag', 14, HELL, 'start')}${box(24, 142, 15, 34, 4, '#59646a')}${hose('M-14 190Q2 160 26 159', 12, '#20262a')}<g id="hs"></g><g id="hh"></g>${ring(...M, 22, 4.5, '#8d979b')}${disc(...M, 13, STAHL)}${disc(...M, 5, LOCH, 1)}${tx(12, 34, '', 17, HELL, 'start', 'id="hn"')}`,
      `<div id="lt" style="display:contents">${spalten(3, [...SEITEN, ['s', 'Seil aushängen']])}</div>${PLATZ}`, '0 8 300 192');
    const mal = () => {
      const q = S[a], [x, y] = pol(M, LANG, q.w), druck = q.art === 'leer' ? 0 : enge((q.w - RUHE) / (HAELT - RUHE), 0, 1) * 13;
      $('#hp').innerHTML = box(212, 48, f1(16 + druck), 56, 3, BLANK) + box(f1(228 + druck), 26, 7, 100, 1.5, STAHL) + box(f1(235 + druck), 30, 15, 92, 1.5, '#3b3532');
      $('#hs').innerHTML = !q.seil ? L('M39 159Q62 170 84 190', O, 5) + L('M39 159Q62 170 84 190', BLANK, 2.6) + disc(86, 192, 6, MESSING) : q.art === 'lose' ? L(`M39 159Q${f1(x / 2 + 18)} 226 ${zwei([x, y])}`, O, 5) + L(`M39 159Q${f1(x / 2 + 18)} 226 ${zwei([x, y])}`, BLANK, 2.6) : L(`M39 159L${zwei([x, y])}`, O, 5) + L(`M39 159L${zwei([x, y])}`, BLANK, 2.6);
      $('#hh').innerHTML = L(`M${M}L${zwei([x, y])}`, O, 21) + L(`M${M}L${zwei([x, y])}`, q.art === 'fest' ? '#a9764f' : '#aab4b8', 16) + disc(f1(x), f1(y), 13, '#aab4b8') + (q.seil ? disc(f1(x), f1(y), 6, MESSING) : disc(f1(x), f1(y), 5, LOCH, 1)); zeig('hn', hinten(a));
    };
    const knopf = () => { const b = document.querySelector('.gangwahl [data-r="s"]'); if (b) b.textContent = S[a].seil ? 'Seil aushängen' : 'Seil einhängen'; faerbe(a); };
    const waehl = (q) => {
      if (vorbei()) return; if (q === 'l' || q === 'r') { a = q; hand = null; Ton.klick(); mal(); return knopf(); }
      if (q === 's') { const s = S[a]; s.seil = 1 - s.seil; if (s.seil) s.zog = 0; else s.ab = 1; hand = null; Ton.klick(); return knopf(); }
      if (/^(seil|fest)$/.test(soll) && /^(seil|fest)$/.test(q) && !S[krank].ab) return falsch('Seil oder Hebel? Das siehst du erst, wenn du das Seil aushängst.');
      if (q !== soll) { f++; return falsch('Schau noch einmal, was der Hebel auf jeder Seite macht.'); } fertig(o, f);
    };
    mal(); knopf(); waehlt(waehl);
    const fragen = () => { frage = true; sag('Beide Seiten probiert. Was stimmt hier nicht?', 'gut'); $('#la').innerHTML = spalten(3, [['gut', 'Alles gut'], ['seil', 'Seil klemmt'], ['fest', 'Hebel klemmt'], ['leer', 'Zieht ins Leere'], ['straff', 'Seil zu stramm'], ['lose', 'Seil hängt lose']]); waehlt(waehl); knopf(); };
    finger(svg, {
      ab: (p) => { const [x, y] = pol(M, LANG, S[a].w); if (!vorbei() && Math.hypot(p[0] - x, p[1] - y) < 46) hand = 1; },
      zug: (p) => {
        if (!hand) return; const q = S[a], w = enge(Math.atan2(p[1] - M[1], p[0] - M[0]) / RAD, ruhe(q), q.art === 'leer' ? LEER : HAELT), alt = q.w; q.w = w;
        if (w >= HAELT && !q.zog) { q.zog = 1; if (q.art !== 'leer') { Ton.klong(); brumm(25); } } if (Math.abs(w - alt) > 1.5 && /seil|fest/.test(q.art) && Math.random() < .4) Ton.knarz(); mal();
      }, auf: () => { hand = null; },
    });
    takt(svg, (dt) => {
      if (vorbei()) return false; const q = S[a]; if (hand) return true; const z = halt(q); if (Math.abs(q.w - z) < .3) { if (q.zog && !q.da) { q.da = 1; if (S.l.da && S.r.da && !frage) fragen(); else if (!frage) sag(`${hinten(a)} hast du gesehen. Jetzt die andere Seite.`); } return true; }
      const s = Math.sign(z - q.w), v = z === STECKT ? 90 : 620; q.w = s > 0 ? Math.min(z, q.w + dt * 260) : Math.max(z, q.w - dt * v); if (q.w === z) { if (z === STECKT) Ton.knarz(); else { Ton.klack(); brumm(18); } } mal(); return true;
    });
  }

  // ---------- Sattel auf seinen Bolzen schieben, von oben gesehen ----------
  function sattelschub(o) {
    const d = werte(o.j), S = { l: { art: d.gleitet[0], mm: d.links, li: 0, re: 0 }, r: { art: d.gleitet[1], mm: d.rechts, li: 0, re: 0 } }, soll = [S.l.art, S.r.art].find((x) => x !== 'leicht') || 'leicht'; let a = 'l', s = 0, x0 = null, s0 = 0, frage = false, f = 0;
    const svg = rahmen('sattelschub', { neu: 1, ...o, text: 'Du schaust von oben auf die Bremse. Pack den Sattel mit dem Finger und schieb ihn so weit nach links und nach rechts, wie er geht. Gleitet er leicht, und gehen die Beläge mit? Dann die andere Seite.' },
      `${grundbild(GRUND)}${box(138, 6, 16, 208, 2, 'url(#mScheibe)')}<g id="ss"></g>${tx(8, 24, '', 17, HELL, 'start', 'id="sn"')}`, `${spalten(2, SEITEN)}${PLATZ}`);
    const mal = () => {
      const q = S[a], dick = (m) => enge(m, 1, 10) * 1.8, au = dick(q.mm[0]), inn = dick(q.mm[1]), vor = Math.max(0, 12.6 - inn), p = q.art === 'belag' ? 0 : s, bolzen = q.art === 'fest' ? ROSTIG : MESSING, klemmt = q.art === 'belag';
      const traeger = [18, 172].map((y) => box(100, y, 116, 30, 5, '#5f6a6f')).join('') + (klemmt ? [48, 164].map((y) => `<path d="M104 ${y}h28v8h-28zM160 ${y}h28v8h-28z" fill="${ROSTIG}" stroke="${O}" stroke-width="1"/>`).join('') : '');
      const belag = (x, b, li) => box(f1(x), 54, 7, 112, 1.5, STAHL) + box(f1(li ? x - b : x + 7), 58, f1(b), 104, 1.5, '#3b3532');
      const g = (y) => L(`M${f1(150 + s)} ${y}H${f1(250 + s)}`, O, 11) + L(`M${f1(150 + s)} ${y}H${f1(250 + s)}`, bolzen, 7), balg = (y) => { const von = 216, bis = 236 + s; return wieder(4, (i) => disc(f1(von + (bis - von) * (i + .5) / 4), y, 8, '#2f3538', 1.2)); };
      $('#ss').innerHTML = traeger + g(33) + g(187) + balg(33) + balg(187) + belag(105 + p, au, 0) + belag(178 + p - vor, inn, 1) + box(f1(185 + s - vor), 74, f1(26 + vor), 72, 3, BLANK)
        + `<g transform="translate(${f1(s)} 0)">${P('M206 60H262Q274 60 274 72V148Q274 160 262 160H206Z', GUSS)}${box(236, 16, 22, 56, 5, GUSS)}${box(236, 148, 22, 56, 5, GUSS)}${P('M104 66H76Q66 66 66 78V142Q66 154 76 154H104Z', GUSS)}<path d="M84 84H232V136H84Z" fill="#8d979b" fill-opacity=".34" stroke="${O}" stroke-width="2" stroke-dasharray="6 5"/>${disc(247, 33, 7, STAHL)}${disc(247, 187, 7, STAHL)}</g>`;
      zeig('sn', hinten(a));
    }; mal(); faerbe(a);
    const waehl = (q) => { if (vorbei()) return; if (q === 'l' || q === 'r') { a = q; s = 0; x0 = null; Ton.klick(); mal(); return faerbe(a); } if (q !== soll) { f++; return falsch('Schieb noch einmal. Schau auf die Bolzen und auf die Beläge.'); } fertig(o, f); }; waehlt(waehl);
    finger(svg, {
      ab: (p) => { if (vorbei()) return; x0 = p[0]; s0 = s; },
      zug: (p) => {
        if (x0 === null) return; const q = S[a], weg = p[0] - x0, neu = q.art === 'fest' ? enge(s0 + weg * .05, -1.3, 1.3) : enge(s0 + weg * .7, -11, 11);
        if (q.art === 'fest') { if (Math.random() < .25) Ton.knarz(); } else if (Math.abs(neu) >= 11 && Math.abs(s) < 11) { Ton.klack(); brumm(12); } s = neu;
        if (weg < -22 || s <= -11) q.li = 1; if (weg > 22 || s >= 11) q.re = 1; mal();
        if (q.li && q.re && !q.da) { q.da = 1; if (S.l.da && S.r.da) { frage = true; sag('Was ist dir aufgefallen?', 'gut'); $('#la').innerHTML = spalten(3, [['leicht', 'Alles frei'], ['fest', 'Sattel klemmt'], ['belag', 'Beläge klemmen']]); waehlt(waehl); faerbe(a); } else sag(`${hinten(a)} hast du probiert. Jetzt die andere Seite.`); }
      }, auf: () => { x0 = null; },
    });
  }

  // ---------- Stellrad im Topf der Scheibe ----------
  /** Blick durch das Loch einer Radschraube: das Stellrad von der Kante, dahinter die Enden der Backen. zz = Zähne seit dem Anfang, art = was man sonst sieht */
  const topfbild = `${disc(104, 118, 170, GUSS)}${ring(104, 118, 128, 3, 'rgba(0,0,0,.25)')}${[[-104, 14], [104, 14], [-62, 112], [62, 112]].map(([x, y]) => disc(104 + x, 104 + y, 15, LOCH)).join('')}${disc(104, 104, 60, '#5b666b')}<clipPath id="tl"><circle cx="104" cy="104" r="51"/></clipPath>${disc(104, 104, 51, '#1a1f21')}<g clip-path="url(#tl)"><g id="tz"></g></g><g id="ts"></g>`;
  function malStern(zz, art) {
    const zahn = 14.6, rost = art === 'rost', f = rost ? ['#7a4a2a', '#94603a'] : ['#a8813a', '#d9b45a'];
    $('#tz').innerHTML = box(40, 88, 34, 32, 3, rost ? '#6d3a1c' : '#7d888d') + box(134, 88, 34, 32, 3, rost ? '#6d3a1c' : '#7d888d') + box(74, 46, 60, 116, 4, f[0]) + wieder(9, (i) => { const y = 40 + (((i * zahn - zz * zahn) % (9 * zahn)) + 9 * zahn) % (9 * zahn); return box(72, f1(y), 64, 8, 2.5, f[1]); })
      + (art === 'feder' ? L('M58 60q10 6 2 12t4 12t-2 12t6 12t-4 12t4 14', O, 5) + L('M58 60q10 6 2 12t4 12t-2 12t6 12t-4 12t4 14', BLANK, 2.6) : '') + (rost ? wieder(9, (i) => disc(62 + (i * 37) % 88, 62 + (i * 23) % 84, 2.5 + (i % 3), '#5a2e16', 0)) : '');
    $('#ts').innerHTML = `<g transform="rotate(${f1(Math.sin(zz * Math.PI) * 9)} 176 214)">${L('M118 118L176 214', O, 11)}${L('M118 118L176 214', BLANK, 7)}${L('M158 184L182 224', '#c23a2d', 16)}</g>`;
  }
  function sternzahl(o) {
    const d = werte(o.j), N = d.rad; let z = 0, zz = 0, y0 = 0, z0 = 0, w = 0, frage = false, zurueck = false, f = 0, kruemel = [];
    const svg = rahmen('sternzahl', { neu: 1, ...o, text: 'Durch das Loch siehst du das Stellrad. Wisch langsam nach oben: Jedes Klicken ist ein Zahn, und die Backen rücken ein Stück auseinander. Zähl mit, bis das Rad steht.' },
      `${grundbild(GRUND)}${topfbild}<g id="tk"></g>${radchen(244, 74)}${tx(244, 144, 'dreht frei', 18, HELL, 'middle', 'id="tt"')}`, `${reihe(taste('Von vorn zählen', 'gk', 'hell'))}${PLATZ}`);
    const eng = () => z - N, mal = () => { const e = eng(); zeig('tt', e >= 0 ? 'steht' : e > -2 ? 'schleift' : 'dreht frei', e >= 0 ? ROT : e > -2 ? GELB : GRUEN); }; malStern(0, d.topf); mal();
    const fragen = () => {
      if (frage) return; frage = true; const l = [...new Set([N, N > 3 ? N - 2 : N + 5, N + 3])].sort((a, b) => a - b); sag('Das Rad steht. Wie viele Zähne waren das?', 'gut'); $('#la').innerHTML = wahl(l.map((n) => [String(n), String(n)]));
      waehlt((q) => { if (vorbei() || zurueck) return; if (Number(q) !== N) { f++; return falsch('Verzählt. Fang noch einmal von vorn an.'); } zurueck = true; $('#la').innerHTML = ''; sag('Genau. Und jetzt dreht man genauso viele wieder zurück.', 'gut'); });
    };
    finger(svg, { ab: (p) => { y0 = p[1]; z0 = z; }, zug: (p) => { if (vorbei() || zurueck) return; const n = enge(z0 + Math.round((y0 - p[1]) / 17), 0, N); if (n === z) return; const auf = n > z; z = n; if (auf && d.topf === 'brocken') kruemel.push({ x: 78 + Math.random() * 50, y: 150, v: 0, r: 3 + Math.random() * 4 }); if (z === N) { Ton.klong(); brumm(35); mal(); fragen(); } else { Ton.raste(); mal(); } } });
    takt(svg, (dt) => {
      if (vorbei()) return false; const e = eng(); w += dt * 170 * (e >= 0 ? 0 : e > -2 ? .3 : 1); at('#hr', { transform: `rotate(${f1(w % 360)} 244 74)` });
      if (zurueck) { const v = Math.max(0, z - dt * 14); if (Math.floor(v) !== Math.floor(z)) Ton.raste(); z = v; mal(); if (z <= 0) { fertig(o, f); return false; } }
      if (Math.abs(z - zz) > .01) { zz += (z - zz) * Math.min(1, dt * 16); malStern(zz, d.topf); }
      if (kruemel.length) { kruemel.forEach((k) => { k.v += dt * 420; k.y += k.v * dt; }); kruemel = kruemel.filter((k) => k.y < 226); $('#tk').innerHTML = kruemel.map((k) => disc(f1(k.x), f1(k.y), f1(k.r), '#3b3028', 1)).join(''); } return true;
    });
    $('#gk').onclick = () => { if (vorbei() || zurueck) return; z = 0; Ton.klick(); mal(); if (frage) { frage = false; $('#la').innerHTML = ''; sag(''); } };
  }
  /** Einstellen: zudrehen, bis das Rad steht, dann ein paar Zähne zurück, auf beiden Seiten gleich viele */
  function sternstell(o) {
    const S = { l: { k: Math.floor(rnd(7, 13)), z: 0, da: 0 }, r: { k: Math.floor(rnd(7, 13)), z: 0, da: 0 } }; let a = 'l', zz = 0, y0 = 0, z0 = 0, w = 0, f = 0;
    const svg = rahmen('sternstell', { titel: 'Am Stellrad einstellen', text: 'Wisch nach oben, bis das Rad steht. Dann wisch drei bis sechs Zähne zurück, bis es wieder frei dreht. Auf der anderen Seite gleich viele.', ...o },
      `${grundbild(GRUND)}${topfbild}${radchen(244, 74)}${tx(244, 144, 'dreht frei', 18, HELL, 'middle', 'id="tt"')}${tx(244, 172, '', 16, MATT, 'middle', 'id="tn"')}${tx(12, 26, '', 17, HELL, 'start', 'id="ta"')}`, `${spalten(2, SEITEN)}${reihe(taste('Eingestellt'))}`);
    const eng = () => S[a].z - S[a].k, mal = () => { const e = eng(), q = S[a]; zeig('tt', e >= 0 ? 'steht' : e > -3 ? 'schleift' : 'dreht frei', e >= 0 ? ROT : e > -3 ? GELB : GRUEN); zeig('tn', q.da && e < 0 ? `${-e} ${e === -1 ? 'Zahn' : 'Zähne'} zurück` : ''); zeig('ta', hinten(a)); }; malStern(0, ''); mal(); faerbe(a);
    waehlt((q) => { if (vorbei()) return; a = q; zz = S[a].z; Ton.klick(); malStern(zz, ''); mal(); faerbe(a); });
    finger(svg, { ab: (p) => { y0 = p[1]; z0 = S[a].z; }, zug: (p) => { if (vorbei()) return; const q = S[a], n = enge(z0 + Math.round((y0 - p[1]) / 17), 0, q.k); if (n === q.z) return; q.z = n; if (n === q.k) { q.da = 1; Ton.klong(); brumm(35); sag('Es steht. Jetzt wieder zurück.'); } else Ton.raste(); mal(); } });
    takt(svg, (dt) => { if (vorbei()) return false; const e = eng(); w += dt * 170 * (e >= 0 ? 0 : e > -3 ? .3 : 1); at('#hr', { transform: `rotate(${f1(w % 360)} 244 74)` }); if (Math.abs(S[a].z - zz) > .01) { zz += (S[a].z - zz) * Math.min(1, dt * 16); malStern(zz, ''); } return true; });
    $('#gk').onclick = () => {
      if (vorbei()) return; const fehlt = ['l', 'r'].find((k) => !S[k].da); if (fehlt) return falsch(`${hinten(fehlt)} weißt du noch nicht, wo die Backen anliegen. Zudrehen, bis das Rad steht.`);
      const [x, y] = ['l', 'r'].map((k) => S[k].k - S[k].z), [mi, ma] = [Math.min(x, y), Math.max(x, y)];
      if (mi < 3) { f++; return falsch(`${hinten(x < y ? 'l' : 'r')} schleift es noch. Warm wird es dann noch enger.`); } if (ma > 6) { f++; return falsch(`${hinten(x > y ? 'l' : 'r')} sind die Backen wieder zu weit weg. Drei bis sechs Zähne reichen.`); }
      if (ma - mi > 1) { f++; return falsch(`Links ${x} Zähne zurück, rechts ${y}. So zieht am Hang nur eine Seite.`); } ende(f, `Links ${x}, rechts ${y} Zähne zurück. Beide Räder drehen gerade frei.`);
    };
  }

  // ---------- Parkbremse: an beiden Rädern horchen ----------
  /* Tonhöhe eines Stellmotors über drei Sekunden: 0 = aus, 1 = hell */
  const faellt = (bis) => (t) => (t < bis ? .74 : t < bis + .36 ? .74 - (t - bis) * 1.3 : 0);
  const HOEHE = { gut: faellt(1.25), still: () => 0, leer: (t) => (t < 3 ? .92 : 0), schwer: (t) => (t < .42 ? .16 : 0), lang: faellt(2.45), matt: (t) => (t < 1.15 ? .46 - t * .2 : 0) };
  function radhorch(o) {
    const d = werte(o.j), S = { l: { art: d.ton[0] }, r: { art: d.ton[1] } }, X = { l: 58, r: 242 }, FELD = { l: 8, r: 158 }, DAUER = 3.1; let a = 'l', t = -1, schritt = 0, f = 0, spur = '', ton = 0;
    const kurve = (k) => `<g id="hk${k}">${box(FELD[k], 128, 134, 84, 6, SCHIRM)}${tx(FELD[k] + 8, 146, 'hell', 13, MATT, 'start')}${tx(FELD[k] + 8, 206, 'tief', 13, MATT, 'start')}<path id="hw${k}" d="" fill="none" stroke="${LEICHT}" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"/></g>`;
    const svg = rahmen('radhorch', { neu: 1, ...o, text: 'Tipp auf ein Hinterrad und halt dort das Ohr hin. Dann zieht dein Helfer den Schalter. Gesund surrt der Motor kurz, wird tiefer und hört auf. Horch an beiden Rädern.' },
      `${grundbild('#59656a')}${P('M-40 104H340V120H-40Z', '#3b4549', 0)}${box(74, 44, 152, 26, 8, '#454f54')}${['l', 'r'].map((k) => `${box(X[k] - 24, 14, 48, 96, 12, '#1d2224')}${wieder(6, (i) => L(`M${X[k] - 24} ${26 + i * 14}h48`, '#2f373b', 2))}${box(X[k] + (k === 'l' ? 24 : -44), 40, 20, 34, 5, GUSS)}`).join('')}<g id="ho">${P('M-15 -20q20 -14 27 6q3 14 -8 22q-4 4 -5 10q-3 9 -11 5q-7 -4 -6 -14z', '#e8b48e', 2)}${L('M-6 -10q12 -6 13 5q-1 8 -8 11', '#9b6240', 2.4)}</g>${kurve('l')}${kurve('r')}`, `${reihe(taste('Schalter ziehen'))}${PLATZ}`, '0 8 300 206');
    const ohr = () => at('#ho', { transform: `translate(${X[a] + (a === 'l' ? 66 : -66)} 86) scale(${a === 'l' ? -1.1 : 1.1} 1.1)` }), rahmend = () => ['l', 'r'].forEach((k) => at(`#hk${k}`, { opacity: k === a || S[k].da ? 1 : .45 })); ohr(); rahmend();
    finger(svg, { ab: (p) => { if (vorbei() || t >= 0) return; const k = p[0] < 150 ? 'l' : 'r'; if (k === a) return; a = k; Ton.tack(.4); ohr(); rahmend(); }, zug() {} });
    const NAMEN = [['gut', 'Wie es soll'], ['still', 'Ganz still'], ['leer', 'Endlos hell'], ['schwer', 'Brummt kurz'], ['lang', 'Viel zu lang'], ['matt', 'Müde']];
    const fragen = () => {
      const k = 'lr'[schritt]; a = k; ohr(); sag(`Wie klingt es ${hinten(k).toLowerCase()}?`, 'gut'); $('#la').innerHTML = spalten(3, NAMEN);
      waehlt((q) => { if (vorbei() || t >= 0) return; if (q !== S[k].art) { f++; return falsch('Schau dir die Linie auf dieser Seite noch einmal an.'); } Ton.klack(); schritt++; if (schritt > 1) return fertig(o, f); fragen(); });
    };
    takt(svg, (dt) => {
      if (vorbei()) return false; if (t < 0) return true; t += dt; ton += dt; const h = HOEHE[S[a].art](t);
      if (t < DAUER) { const x = FELD[a] + 6 + t / DAUER * 122, y = 200 - h * 58 + (h ? Math.sin(t * 60) * 2.2 : 0); spur += `${spur ? 'L' : 'M'}${f1(x)} ${f1(y)}`; at(`#hw${a}`, { d: spur }); if (h && ton > .055) { ton = 0; Ton.pfeif(110 + h * 260, .07, .02); } at('#ho', { opacity: 1 }); }
      else { t = -1; S[a].da = 1; Ton.klack(); rahmend(); if (S.l.da && S.r.da) { if ($('#gk')) $('#gk').textContent = 'Noch einmal ziehen'; if (!$('#la').innerHTML) fragen(); } else sag('Dein Helfer löst sie wieder. Jetzt das andere Rad antippen.'); } return true;
    });
    $('#gk').onclick = () => { if (vorbei() || t >= 0) return; t = 0; spur = ''; Ton.klick(); };
  }

  // ---------- Strom beider Stellmotoren ----------
  /** Strom in Ampere t Sekunden nach dem Schalten. Beim Anlaufen gibt es immer eine Spitze, am Ende schaltet das Steuergerät ab. */
  function ampere([lauf, end], bis, t) {
    if (!end) return 0; const spitze = Math.max(0, 1 - t / .16) * (lauf < 3 ? 4 : 8);
    if (lauf === end) return lauf > 10 ? (t < .6 ? Math.min(end, t * 400) : 0) : t < 3 ? lauf + spitze : 0;
    return t < bis ? lauf + spitze : t < bis + .4 ? lauf + (end - lauf) * ((t - bis) / .4) ** 1.6 : 0;
  }
  function stellstrom(o) {
    const d = werte(o.j), S = { l: { a: d.strom[0], bis: d.ton[0] === 'lang' ? 2.35 : 1.25 }, r: { a: d.strom[1], bis: d.ton[1] === 'lang' ? 2.35 : 1.25 } }, DAUER = 3.1, x0 = 40, y0 = 196, H = 156; let a = 'l', t = -1, spur = '', schritt = 0, f = 0;
    const X = (s) => x0 + s / DAUER * 250, Y = (n) => y0 - n / 30 * H, FARBE = { l: LEICHT, r: GELB };
    const svg = rahmen('stellstrom', { neu: 1, ...o, text: 'Leg die Stromzange zuerst um das Kabel links, dann um das rechte, und zieh jedes Mal den Schalter. Schau auf den Schluss der Linie: Dort drücken die Beläge an die Scheibe.' },
      `${grundbild(KUNST)}${box(4, 20, 292, 196, 8, SCHIRM)}${[0, 10, 20, 30].map((n) => L(`M${x0} ${f1(Y(n))}H290`, '#24443a', 1.4) + tx(x0 - 6, Y(n) + 5, String(n), 14, MATT, 'end')).join('')}${tx(286, 36, 'Ampere', 13, MATT, 'end')}${['l', 'r'].map((k) => `<path id="sk${k}" d="" fill="none" stroke="${FARBE[k]}" stroke-width="3.2" stroke-linejoin="round"/>`).join('')}${L('M52 32h16', LEICHT, 4)}${tx(74, 37, 'links', 14, HELL, 'start')}${L('M118 32h16', GELB, 4)}${tx(140, 37, 'rechts', 14, HELL, 'start')}`,
      `${spalten(3, [...SEITEN, ['z', 'Schalter ziehen']])}${PLATZ}`);
    faerbe(a); const zieh = () => { if (t >= 0) return; t = 0; spur = ''; Ton.klick(); };
    const ENDE = { l: d.strom[0][1], r: d.strom[1][1] }, werteL = [...new Set([0, 3, 17, 24, ENDE.l, ENDE.r])].sort((x, y) => x - y).filter((n, i, l) => l.length < 5 || n !== 3 || ENDE.l === 3 || ENDE.r === 3);
    const waehl = (q) => {
      if (vorbei()) return; if (q === 'l' || q === 'r') { if (t < 0) { a = q; Ton.tack(.5); faerbe(a); } return; } if (q === 'z') return zieh(); if (t >= 0) return;
      const k = 'lr'[schritt]; if (Number(q.slice(1)) !== ENDE[k]) { f++; return falsch(`Such das Ende der ${k === 'l' ? 'grünen' : 'gelben'} Linie und geh von dort nach links zur Zahl.`); } Ton.klack(); schritt++; if (schritt > 1) return fertig(o, f); fragen();
    }; waehlt(waehl);
    const fragen = () => { const k = 'lr'[schritt]; sag(`${hinten(k)}: Wie viel Strom fließt ganz am Ende, bevor es abschaltet?`, 'gut'); $('#la').innerHTML = spalten(werteL.length, werteL.map((n) => [`a${n}`, `${n} A`])); waehlt(waehl); faerbe(a); };
    takt(svg, (dt) => {
      if (vorbei()) return false; if (t < 0) return true; t += dt; const n = ampere(S[a].a, S[a].bis, t); spur += `${spur ? 'L' : 'M'}${f1(X(Math.min(t, DAUER)))} ${f1(Y(n))}`; at(`#sk${a}`, { d: spur }); if (n && Math.random() < dt * 14) Ton.surr();
      if (t >= DAUER) { t = -1; S[a].da = 1; if (S.l.da && S.r.da) { if (!$('#la').innerHTML) fragen(); } else sag('Aufgezeichnet. Jetzt die Zange auf die andere Seite.'); } return true;
    });
  }

  // ---------- Stellmotor und Spindel einzeln ----------
  const stern = (x, y, r, f, id = '') => `<g ${id && `id="${id}"`} transform="translate(${x} ${y})"><path d="${wieder(12, (i) => `${i ? 'L' : 'M'}${zwei(pol([0, 0], i % 2 ? r * .72 : r, i * 30 - 90))}`)}Z" fill="${f}" stroke="${O}" stroke-width="2" stroke-linejoin="round"/></g>`;
  /** Stellmotor von hinten, dort wo er am Sattel sitzt: Flansch, Dichtring, Stern auf der Welle */
  const motorbild = (x, y, id) => `${box(x - 44, y - 92, 88, 184, 22, KUNST)}${[-74, 74].map((q) => disc(x, y + q, 9, STAHL) + disc(x, y + q, 4, LOCH, 1)).join('')}${disc(x, y, 54, '#3a4246')}${ring(x, y, 40, 5, '#111415')}${disc(x, y, 34, '#59646a')}${stern(x, y, 21, BLANK, id)}`;
  function spindelhand(o) {
    const d = werte(o.j), M = [106, 114]; let teil = 1, lief = 0, w = 0, uhr = 0, frage = false, dreh = 0, weg = 0, f = 0;
    const svg = rahmen('spindelhand', { neu: 1, ...o, text: 'Zuerst der Motor in deiner Hand. Halt den Knopf und schau auf den Stern in der Mitte: Der dreht sonst die Spindel im Sattel.' }, `${grundbild(GRUND)}<g id="sb"></g>`, `<div id="lb" style="display:contents">${reihe(taste('Laufen lassen'))}</div>${PLATZ}`);
    const kolben = () => at('#sp', { x: f1(214 + weg * 34) });
    const zeig1 = () => { $('#sb').innerHTML = motorbild(M[0], M[1], 'sw') + hose('M106 22Q150 -4 210 10T320 6', 7, '#3a4448') + tx(222, 104, 'Motor', 18, HELL) + tx(222, 128, 'in der Hand', 16, MATT); };
    const zeig2 = () => { $('#sb').innerHTML = `${P('M22 34Q22 18 40 18H172Q190 18 190 34V196Q190 212 172 212H40Q22 212 22 196Z', GUSS)}${disc(M[0], M[1], 56, '#7d888d')}${disc(M[0], M[1], 44, '#4a5256')}${stern(M[0], M[1], 26, d.spindel === 'fest' ? ROSTIG : MESSING, 'sw')}<g id="ss" transform="translate(${M})">${box(-5, -5, 78, 10, 3, '#3d5f7d')}${box(58, -9, 34, 18, 7, '#3d5f7d')}</g>${box(208, 60, 88, 108, 6, SCHIRM)}${tx(252, 52, 'Kolben', 15, HELL)}${box(214, 82, 70, 64, 3, '#24443a')}<rect id="sp" x="214" y="86" width="34" height="56" rx="3" fill="${BLANK}" stroke="${O}" stroke-width="2"/>`; };
    zeig1();
    const zweiter = () => {
      teil = 2; frage = false; w = 0; at('#sb', { transform: '' }); zeig2(); sag(''); $('#gt').textContent = 'Und jetzt die Spindel im Sattel. Steck den Schlüssel hinein und dreh ihn mit dem Finger im Kreis, zwei ganze Runden. Schau rechts, ob der Kolben mitgeht.'; $('#la').innerHTML = ''; $('#lb').innerHTML = '';
    };
    const frag = (l, soll, weiter) => { frage = true; $('#la').innerHTML = spalten(l.length === 3 ? 3 : 2, l); waehlt((q) => { if (vorbei()) return; if (q !== soll) { f++; return falsch(teil === 1 ? 'Lass ihn noch einmal laufen und schau auf den Stern.' : 'Dreh noch ein Stück. Wie schwer geht es, und was macht der Kolben?'); } Ton.klack(); weiter(); }); };
    const LAUF = { dreht: 460, steht: 0, schwer: 26, tot: 0 };
    halten($('#gk'), (dt) => {
      if (vorbei() || teil > 1) return; lief += dt; w += LAUF[d.welle] * dt * (d.welle === 'schwer' ? .5 + Math.random() : 1); at('#sw', { transform: `translate(${M}) rotate(${f1(w % 360)})` });
      uhr += dt; if (d.welle !== 'tot' && uhr > .06) { uhr = 0; Ton.pfeif({ dreht: 270, steht: 340, schwer: 95 }[d.welle], .07, .02); at('#sb', { transform: `translate(${f1((Math.random() - .5) * (d.welle === 'schwer' ? 4 : 2) + .1)} 0)` }); } // man sieht am Zittern, dass er läuft
      if (lief > 1.1 && !frage) { sag('Was macht der Stern?', 'gut'); frag([['dreht', 'Dreht sich frei'], ['schwer', 'Quält sich'], ['steht', 'Motor läuft, Stern steht'], ['tot', 'Gar nichts']], d.welle, zweiter); }
    }, () => { if (teil < 2) at('#sb', { transform: '' }); });
    const k = kreisen((g) => {
      if (vorbei() || teil < 2) return; const fest = d.spindel === 'fest', q = fest ? g * (Math.random() < .3 ? .55 : .05) : g; dreh += Math.abs(g); w += q; if (fest ? Math.random() < .3 : Math.random() < .05) Ton.knarz();
      if (d.spindel !== 'durch') weg = enge(weg + q / 900, 0, 1); at('#sw', { transform: `translate(${M}) rotate(${f1(w % 360)})` }); at('#ss', { transform: `translate(${M}) rotate(${f1(w % 360)})` }); kolben();
      if (dreh > 640 && !frage) { sag('Wie dreht sie sich?', 'gut'); frag([['leicht', 'Leicht, Kolben geht mit'], ['fest', 'Nur mit Gewalt'], ['durch', 'Leicht, Kolben steht']], d.spindel, () => fertig(o, f)); }
    });
    finger(svg, { ab: k.ab, zug: k.zug });
  }

  // ---------- Arbeit: Stein heraus, Schutzblech gerade biegen ----------
  /* Schutzblech und Scheibe von der Kante. Das Blech geht durch sechs Punkte, jeder hat seinen Abstand zur Scheibe. Lässt man es los, federt es ein Stück zurück. */
  function blechbieg(o) {
    const SX = 118, stein = !!o.j && Hbremse.sieht(o.j, 'blech') === 'stein', Q = [26, 60, 94, 128, 162, 196].map((y, i) => ({ y, x: i === 1 ? 5 : i === 4 ? 3 : 12 + rnd(0, 9) })), halb = 17; let nr = -1, x0 = 0, q0 = 0, start = 0, f = 0, w = 0, laeuft = 0; const kiesel = { x: SX + 13, y: 72, da: stein };
    const svg = rahmen('blechbieg', { titel: 'Schutzblech gerade biegen', text: `${stein ? 'Zieh zuerst den Stein nach oben aus dem Spalt. ' : ''}Zieh das Blech dort, wo es zu nah ist, von der Scheibe weg. Es federt ein Stück zurück, also bieg ein wenig weiter. Überall soll ein Finger dazwischen passen.`, ...o },
      `${grundbild(GRUND)}${box(SX - 14, -8, 14, 236, 2, 'url(#mScheibe)')}<g id="bn"></g>${box(214, 70, 100, 84, 10, GUSS)}${tx(264, 118, 'Achse', 16, HELL)}<g id="bb"></g><g id="bk"></g>${tx(50, 118, 'Scheibe', 16, HELL)}`, `${reihe(taste('Rad drehen'))}`);
    const kurve = () => { let s = `M${f1(SX + Q[0].x)} -10L${f1(SX + Q[0].x)} ${Q[0].y}`; for (let i = 1; i < Q.length; i++) { const a = Q[i - 1], b = Q[i], m = (a.y + b.y) / 2; s += `C${f1(SX + a.x)} ${m} ${f1(SX + b.x)} ${m} ${f1(SX + b.x)} ${b.y}`; } return `${s}V230`; };
    const mal = () => {
      const k = kurve(); $('#bb').innerHTML = L(k, O, 9) + L(k, '#b9c1c5', 5) + Q.map((q, i) => { const gut = q.x >= 10 && q.x <= 26; return disc(f1(SX + q.x), q.y, nr === i ? 13 : 11, gut ? '#7d888d' : GELB) + L(`M${f1(SX + q.x - 4)} ${q.y}h8M${f1(SX + q.x + 1)} ${q.y - 3}l3.500 3l-3.500 3`, O, 1.8); }).join('');
      $('#bk').innerHTML = kiesel.da ? P(`M${f1(kiesel.x - 9)} ${f1(kiesel.y)}q0 -10 9 -10t9 9t-8 10t-10 -9z`, '#a59a86', 2) : '';
    }; mal();
    finger(svg, {
      ab: (p) => { if (vorbei() || laeuft) return; if (kiesel.da && Math.hypot(p[0] - kiesel.x, p[1] - kiesel.y) < 26) { nr = 9; return; } nr = Q.findIndex((q) => Math.hypot(p[0] - SX - q.x, p[1] - q.y) < halb + 8); if (nr >= 0) { x0 = p[0]; q0 = Q[nr].x; start = q0; } },
      zug: (p) => {
        if (vorbei() || nr < 0) return; if (nr === 9) { kiesel.y = enge(p[1], -30, 90); kiesel.x = SX + 13 + (90 - kiesel.y) * .06; if (kiesel.y < 8) { kiesel.da = false; nr = -1; Ton.plopp(); sag('Da ist er. Jetzt das Blech.', 'gut'); } return mal(); }
        Q[nr].x = enge(q0 + p[0] - x0, 1, 48); if (Math.random() < .08) Ton.knarz(); mal();
      },
      auf: () => { if (nr >= 0 && nr < 9) { Q[nr].x -= (Q[nr].x - start) * .3; Ton.tack(.4); } nr = -1; mal(); },
    });
    takt(svg, (dt) => { if (vorbei()) return false; if (!laeuft) return true; laeuft -= dt; w += dt * 60; $('#bn').innerHTML = wieder(5, (i) => L(`M${SX - 14} ${f1(((i * 48 + w * 4) % 240) - 6)}h14`, 'rgba(255,255,255,.45)', 2)); if (Math.random() < dt * 5) Ton.wisch(); if (laeuft <= 0) { laeuft = 0; ende(f, 'Kein Kratzen mehr. Zwischen Blech und Scheibe ist überall gleich viel Luft.'); return false; } return true; });
    $('#gk').onclick = () => {
      if (vorbei() || laeuft) return; if (kiesel.da) { Ton.brzz(); return falsch('Kchrrr! Der Stein steckt noch dazwischen.'); }
      if (Q.some((q) => q.x < 10)) { f++; Ton.brzz(); return falsch('An einer Stelle streift es noch. Die gelben Punkte sind zu nah.'); } if (Q.some((q) => q.x > 26)) { f++; return falsch('Jetzt steht das Blech an einer Stelle so weit weg, dass es an der Achse anstößt.'); } laeuft = 1.1; sag('Es dreht frei.', 'gut');
    };
  }

  // ---------- Arbeit: Kerbe im Kolben unter die Nase vom Belag drehen ----------
  function kerbnase(o) {
    const M = [104, 112]; let w = rnd(0, 1) < .5 ? rnd(28, 70) : rnd(110, 152), rein = 0, geht = false, f = 0;
    const svg = rahmen('kerbnase', { titel: 'Belag mit der Nase in die Kerbe', text: 'Hinten am Belag sitzt eine kleine Nase. Dreh den Kolben mit dem Finger im Kreis, bis seine Kerbe unten genau davor steht. Dann schieb den Belag hinein.', ...o },
      `${grundbild(GRUND)}${P('M10 30Q10 14 28 14H178Q196 14 196 30V196Q196 212 178 212H28Q10 212 10 196Z', GUSS)}${disc(...M, 78, '#2f3538')}<g id="kk"></g>${P(`M${M[0] - 7} 204h14l-7 -12z`, GELB)}<g id="kb"></g>`, taste('Belag einschieben'));
    const mal = () => { $('#kk').innerHTML = `<g transform="rotate(${f1(w)} ${M})">${disc(...M, 66, BLANK)}${disc(...M, 46, '#8d979b', 1.4)}${box(M[0] - 7, M[1] - 64, 14, 26, 2, LOCH)}${box(M[0] - 7, M[1] + 38, 14, 26, 2, LOCH)}${disc(...M, 14, '#59646a')}</g>`; };
    const platte = () => { at('#kb', { transform: `translate(${f1(rein * -146)} 0)` }); $('#kb').innerHTML = `${P('M212 44Q250 34 288 44V180Q250 190 212 180Z', STAHL)}${disc(250, 166, 8, MESSING)}${tx(250, 116, 'Belag', 16, O)}`; }; mal(); platte();
    const k = kreisen((g) => { if (vorbei() || geht) return; w += g; if (Math.random() < .07) Ton.knarz(); mal(); }); finger(svg, { ab: k.ab, zug: k.zug });
    const schief = () => { const s = ((w % 180) + 180) % 180; return Math.min(s, 180 - s); };
    takt(svg, (dt) => { if (vorbei()) return false; if (!geht) return true; rein = Math.min(1, rein + dt * 2.2); platte(); if (rein < 1) return true; Ton.klack(); ende(f, 'Die Nase sitzt in der Kerbe. Der Belag liegt gerade am Kolben.'); return false; });
    $('#gk').onclick = () => { if (vorbei() || geht) return; if (schief() > 8) { f++; return falsch('Die Nase steht neben der Kerbe. So liegt der Belag schief, und der Kolben dreht sich beim Bremsen mit.'); } geht = true; };
  }

  // ---------- Arbeit: Stellschraube im Sattel (Mazda) ----------
  function sechskantstell(o) {
    const M = [98, 116], AN = Math.floor(rnd(560, 900)); let w = 0, lag = 0, rw = 0, f = 0;
    const svg = rahmen('sechskantstell', { titel: 'Stellschraube im Sattel einstellen', text: 'Dreh den Sechskant mit dem Finger im Uhrzeigersinn, bis das Rad steht. Dann dreh ihn ein Drittel einer Runde zurück. Der gelbe Strich zeigt dir, wo er angelegen ist.', ...o },
      `${grundbild(GRUND)}${P('M8 36Q8 18 28 18H168Q188 18 188 36V194Q188 214 168 214H28Q8 214 8 194Z', GUSS)}${disc(...M, 62, '#7d888d')}<g id="kz"></g>${disc(...M, 30, '#4a5256')}<g id="kd"></g>${radchen(244, 74)}${tx(244, 144, 'dreht frei', 18, HELL, 'middle', 'id="tt"')}`, taste('Eingestellt'));
    const eng = () => (w - AN) / 40, mal = () => {
      $('#kd').innerHTML = `<g transform="translate(${M}) rotate(${f1(w)})">${P(wieder(6, (i) => `${i ? 'L' : 'M'}${zwei(pol([0, 0], 17, i * 60))}`) + 'Z', LOCH)}${L('M0 0V-56', O, 15)}${L('M0 0V-56', '#3d5f7d', 10)}${disc(0, 0, 9, '#3d5f7d')}</g>`;
      $('#kz').innerHTML = lag ? L(`M${zwei(pol(M, 32, AN - 90))}L${zwei(pol(M, 60, AN - 90))}`, GELB, 5) : ''; const e = eng(); zeig('tt', e >= 0 ? 'steht' : e > -2 ? 'schleift' : 'dreht frei', e >= 0 ? ROT : e > -2 ? GELB : GRUEN);
    }; mal();
    const k = kreisen((g) => { if (vorbei()) return; const alt = w; w = enge(w + g, 0, AN); if (Math.floor(alt / 40) !== Math.floor(w / 40)) Ton.tack(.4); if (w === AN && alt < AN) { lag = 1; Ton.klong(); brumm(35); sag('Es steht, die Beläge liegen an. Jetzt ein Drittel zurück.'); } mal(); }); finger(svg, { ab: k.ab, zug: k.zug });
    takt(svg, (dt) => { if (vorbei()) return false; const e = eng(); rw += dt * 170 * (e >= 0 ? 0 : e > -2 ? .3 : 1); at('#hr', { transform: `rotate(${f1(rw % 360)} 244 74)` }); return true; });
    $('#gk').onclick = () => { if (vorbei()) return; const z = AN - w; if (!lag) return falsch('Du weißt noch nicht, wo die Beläge anliegen. Dreh weiter hinein, bis das Rad steht.'); if (z < 90) { f++; return falsch('Zu wenig zurück. Werden die Beläge warm, schleifen sie.'); } if (z > 155) { f++; return falsch('Zu weit zurück. Damit hat der Hebel wieder Leerweg.'); } ende(f, 'Ein Drittel zurück. Das Rad dreht frei, und der Hebel greift sofort.'); };
  }

  // ---------- Arbeit: Servicestellung und Grundeinstellung der Parkbremse ----------
  /** Sattel im Schnitt: Zylinder, Kolben, darin Spindel und Mutter, vor dem Kolben Belag und Scheibe. mutter 0 = am Kolbenboden, 1 = ganz hinten. kolben = wie weit er schon draußen ist, 0 bis 1 */
  function schnitt(x, mutter, kolben) {
    const k = kolben * 12, m = 72 - mutter * 34 + k * (1 - mutter);
    return `<g transform="translate(${x} 0)">${P('M6 44H92V60H22V132H92V148H6Q0 148 0 142V50Q0 44 6 44Z', GUSS)}${box(f1(34 + k), 64, 62, 64, 3, BLANK)}${box(f1(34 + k), 74, 50, 44, 2, '#5f6a6f')}${L('M10 96H78', O, 9)}${L('M10 96H78', MESSING, 5)}${box(f1(m - 12), 80, 14, 32, 2, '#a8813a')}${box(f1(98 + k), 50, 5, 92, 1, STAHL)}${box(f1(103 + k), 54, 10, 84, 1, '#3b3532')}${box(128, 34, 10, 124, 1, 'url(#mScheibe)')}</g>`;
  }
  const TOT = /^(still|leer|schwer|matt)$/;
  function dienstfahrt(o) {
    const d = werte(o.j), schirm = !!B(o.c).schirm, an = { a: 0, b: 0 }, M = { l: 0, r: 0 }; let geht = false, t = 0, f = 0;
    const ERST = schirm ? 'Fuß auf die Bremse' : 'Zündung ein', svg = rahmen('dienstfahrt', { titel: 'Servicestellung anfahren', text: `Hinter dem Kolben steht die Mutter der Spindel. Sie muss ganz zurück, sonst reißt beim Hineindrücken das Gewinde aus. ${schirm ? 'Das machst du am Bildschirm im Auto.' : 'Das macht der Tester.'}`, ...o },
      `${grundbild(GRUND)}<g id="dl"></g><g id="dr"></g>${tx(76, 32, 'links', 15, HELL)}${tx(226, 32, 'rechts', 15, HELL)}${box(8, 170, 284, 40, 7, SCHIRM)}${tx(150, 195, 'Parkbremse ist angezogen', 16, '#c5d3ae', 'middle', 'id="dt"')}`, `${spalten(2, [['a', ERST], ['b', 'Parkbremse lösen']])}${reihe(taste('Servicestellung starten'))}`);
    const mal = () => { $('#dl').innerHTML = schnitt(8, M.l, .8); $('#dr').innerHTML = schnitt(158, M.r, .8); }; mal();
    waehlt((q) => {
      if (vorbei() || geht || an[q]) return; if (q === 'b' && !an.a) return falsch(schirm ? 'Lösen geht nur mit dem Fuß auf der Bremse.' : 'Ohne Zündung lässt sie sich zwar anziehen, aber nicht lösen.'); an[q] = 1; Ton.klack(); document.querySelector(`.gangwahl [data-r="${q}"]`).className = 'knopf gelb'; if (q === 'b') { Ton.surr(); M.l = M.r = .14; mal(); zeig('dt', 'Gelöst. Bereit.'); } else zeig('dt', schirm ? 'Bremse getreten' : 'Verbindung steht'); sag('');
    });
    takt(svg, (dt) => {
      if (vorbei()) return false; if (!geht) return true; t += dt; ['l', 'r'].forEach((k, i) => { if (!TOT.test(d.ton[i])) M[k] = Math.min(1, .14 + t / 2.2); }); if (Math.random() < dt * 9) Ton.surr(); mal(); if (t < 2.4) return true; Ton.klack();
      const tot = ['l', 'r'].filter((k, i) => TOT.test(d.ton[i])); ende(f, !tot.length ? 'Beide Muttern sind ganz hinten. Jetzt darf der Kolben zurück.' : `${tot.length > 1 ? 'Beide Motoren haben' : `${hinten(tot[0])} hat der Motor`} nicht mitgemacht. Dort dreht man die Spindel mit dem Schlüssel zurück, wenn der Motor herunten ist.`); return false;
    });
    $('#gk').onclick = () => { if (vorbei() || geht) return; if (!an.a || !an.b) { f++; Ton.nein(); zeig('dt', !an.a ? (schirm ? 'Bremspedal treten' : 'Keine Verbindung') : 'Abbruch: Bremse angezogen'); return falsch(`${schirm ? 'Der Bildschirm' : 'Der Tester'} macht nicht mit. Lies, was dort steht.`); } geht = true; zeig('dt', 'Spindeln fahren zurück …'); };
  }
  function grundstell(o) {
    const M = { l: 1, r: 1 }; let pumpt = 0, k = 0, geht = false, t = 0, f = 0;
    const svg = rahmen('grundstell', { titel: 'Grundeinstellung starten', text: 'Die Kolben stehen noch weit hinten. Pump zuerst mit dem Bremspedal, bis es hart wird, dann liegen die Beläge an. Erst danach merkt sich die Parkbremse den Weg.', ...o },
      `${grundbild(GRUND)}<g id="dl"></g><g id="dr"></g>${tx(76, 32, 'links', 15, HELL)}${tx(226, 32, 'rechts', 15, HELL)}${box(8, 170, 284, 40, 7, SCHIRM)}${tx(150, 195, 'Pedal: ganz weich', 16, '#c5d3ae', 'middle', 'id="dt"')}`, `${reihe(taste('Bremspedal treten', 'gp', 'hell'))}${reihe(taste('Grundeinstellung starten'))}`);
    const mal = () => { $('#dl').innerHTML = schnitt(8, M.l, k); $('#dr').innerHTML = schnitt(158, M.r, k); }; mal();
    $('#gp').onclick = () => { if (vorbei() || geht) return; pumpt++; k = Math.min(1, pumpt / 5); mal(); brumm(12); if (pumpt < 5) Ton.wisch(); else Ton.klong(); zeig('dt', ['', 'Pedal: ganz weich', 'Pedal: weich', 'Pedal: kommt höher', 'Pedal: fast hart'][pumpt] || 'Pedal: hart'); };
    takt(svg, (dt) => { if (vorbei()) return false; if (!geht) return true; t += dt; const zu = t < 1.6 ? 1 - t / 1.6 : t < 2 ? 0 : Math.min(.3, (t - 2) / 1.4); M.l = M.r = zu; if (Math.random() < dt * 9) Ton.surr(); mal(); if (t > 1.6 && t < 2) zeig('dt', '17 A, liegt an'); if (t < 2.6) return true; Ton.klack(); ende(f, 'Einmal ganz zu und wieder auf. Im Tacho ist die Lampe aus.'); return false; });
    $('#gk').onclick = () => { if (vorbei() || geht) return; if (pumpt < 5) { f++; return falsch('Das Pedal ist noch weich. Dann ist der Weg zu lang, und der Tester bricht ab.'); } geht = true; zeig('dt', 'Spindeln fahren zu …'); };
  }

  // ---------- Arbeit: Stellmotor ansetzen ----------
  function spindeldreh(o) {
    const M = [92, 114], N = [222, 114], soll = rnd(8, 52); let w = 0, ringda = false, zieht = false, R = [152, 194], rein = 0, geht = false, f = 0;
    const svg = rahmen('spindeldreh', { titel: 'Stellmotor ansetzen', text: 'Zieh zuerst den neuen Dichtring auf den Motor. Dann dreh die Spindel mit dem Finger im Kreis, bis ihr Stern genauso steht wie der am Motor. Zum Schluss den Motor mit der Hand andrücken.', ...o },
      `${grundbild(GRUND)}${P('M14 40Q14 24 32 24H152Q170 24 170 40V188Q170 204 152 204H32Q14 204 14 188Z', GUSS)}${disc(...M, 56, '#7d888d')}${disc(...M, 44, '#4a5256')}<g id="mw"></g>${tx(92, 18, 'Sattel', 15, HELL)}<g id="mm">${box(N[0] - 38, N[1] - 88, 76, 176, 20, KUNST)}${disc(...N, 50, '#3a4246')}${ring(...N, 39, 6, '#23292c')}${disc(...N, 33, '#59646a')}<g transform="rotate(${f1(soll)} ${N})">${stern(N[0], N[1], 24, BLANK)}</g><g id="mr"></g></g><g id="mo"></g>`, taste('Motor andrücken'));
    const spindel = () => { $('#mw').innerHTML = `<g transform="rotate(${f1(w)} ${M})">${stern(M[0], M[1], 28, MESSING)}</g>`; }, oring = () => { $('#mo').innerHTML = ringda ? '' : ring(R[0], R[1], 17, 5, O) + ring(R[0], R[1], 17, 2.4, '#c23a2d'); $('#mr').innerHTML = ringda ? ring(...N, 39, 5.5, O) + ring(...N, 39, 2.6, '#c23a2d') : ''; }; spindel(); oring();
    const k = kreisen((g) => { if (vorbei() || geht) return; w += g; if (Math.random() < .06) Ton.knarz(); spindel(); });
    finger(svg, { ab: (p) => { zieht = !ringda && Math.hypot(p[0] - R[0], p[1] - R[1]) < 34; k.ab(p); }, zug: (p) => { if (vorbei() || geht) return; if (zieht) { R = p; if (Math.hypot(p[0] - N[0], p[1] - N[1]) < 26) { ringda = true; zieht = false; Ton.plopp(); sag('Der Ring liegt in seiner Nut.', 'gut'); } return oring(); } if (p[0] < 172) k.zug(p); else k.ab(p); }, auf: () => { zieht = false; } });
    const schief = () => { const s = (((w - soll) % 60) + 60) % 60; return Math.min(s, 60 - s); };
    takt(svg, (dt) => { if (vorbei()) return false; if (!geht) return true; rein = Math.min(1, rein + dt * 2.4); at('#mm', { transform: `translate(${f1(rein * -130)} 0)` }); if (rein < 1) return true; Ton.klack(); ende(f, 'Er liegt rundherum satt an. Jetzt erst kommen die Schrauben.'); return false; });
    $('#gk').onclick = () => { if (vorbei() || geht) return; if (!ringda) { f++; return falsch('Ohne neuen Dichtring rinnt dort Wasser hinein, und das war es dann mit dem Motor.'); } if (schief() > 5) { f++; return falsch('Er steht schief und wackelt, die Sterne passen nicht ineinander. Mit den Schrauben heranziehen? Nie, dabei bricht der Flansch.'); } geht = true; };
  }

  Object.assign(Griff, { hebelschnapp, sattelschub, sternzahl, sternstell, radhorch, stellstrom, spindelhand, blechbieg, kerbnase, sechskantstell, dienstfahrt, grundstell, spindeldreh });

  // ---------- Welches Teil bekommt welches Spiel ----------
  const ROST = ['#8a4b26', '#a5673c', '#6e3b1e'], STAUB = ['#2b2622', '#3d3630', '#1d1a17'], { M, E, TOPF, NABE } = Hbremse, alt = (j) => 2026 - j.jahr;
  /** Ein Führungsbolzen liegt vor seiner Bohrung im Träger */
  const bolzenbild = () => `${grundbild(GRUND)}${box(186, 20, 140, 88, 8, GUSS)}${box(172, 50, 154, 28, 4, LOCH)}${box(6, 46, 18, 36, 4, STAHL)}${L('M22 64H156', O, 20)}${L('M22 64H156', BLANK, 15)}${[72, 98, 126].map((x) => `<path d="M${x} 57l10 3l-4 9l-11 -3z" fill="${ROSTIG}"/>`).join('')}${wieder(4, (i) => disc(33 + i * 9, 64, 17 - (i % 2) * 4, '#2f3538', 1.4))}`;
  /** Sattelträger auf der Werkbank: ein Rahmen, links und rechts die Schächte für die Beläge */
  const traegerbild = () => `${grundbild('#8a6b45')}<path d="M14 26H286V194H14ZM88 58V162H212V58Z" fill="${GUSS}" fill-rule="evenodd" stroke="${O}" stroke-width="2.4"/>${[88, 200].map((x) => box(x - (x > 100 ? 0 : 12), 76, 24, 68, 2, '#7d888d')).join('')}${[[34, 46], [266, 46], [34, 174], [266, 174]].map(([x, y]) => disc(x, y, 10, '#8d979b') + disc(x, y, 5, LOCH, 1)).join('')}`;
  const einstellen = ['sternstell', {}], seil = { tun: ['rasten', {}], nach: ['rasten', {}] };
  Object.assign(GRIFFPLAN, {
    'bremsh.blech': { tun: ['blechbieg', {}] }, 'bremsh.seil': seil, 'bremsh.federn': Griff.helfer.federn,
    'bremsh.backen': { tun: einstellen, vor: (j, c) => ['wisch', { feld: [...M, TOPF(c), 42, 1], n: 34, farbe: STAUB, titel: 'Staub und Rost herauswischen', text: 'Mit Bremsenreiniger und Pinsel, nie mit Druckluft. Auch die Auflagen am Blech müssen blank sein, darauf gleiten die Backen.', gut: 'Sauber. Die neuen Backen liegen überall auf.' }] },
    'bremsh.scheibe': {
      raus: (j, c) => (alt(j) > 7 && !j.neu['bremsh.scheibe'] ? ['hammer', { punkt: [M[0], M[1] - TOPF(c) - 14], schlaege: 4, titel: 'Festgerostete Scheibe lösen', text: `Sie klebt an der Nabe. Kurze Schläge mit dem Kunststoffhammer, rundum. ${topf(c) ? 'Hängt sie an den Backen, dreht man vorher das Stellrad zurück. ' : ''}Halten hebt, loslassen schlägt zu.`, fest: 'Zu fest! So schlägst du ins Radlager.' }] : null),
      nach: (j, c) => (topf(c) && j.neu['bremsh.backen'] ? einstellen : null),
      tun: (j, c) => ['wisch', { feld: [...M, NABE(c) + 1, 17], farbe: ROST, titel: 'Nabe blank bürsten', text: 'Schrubb mit der Drahtbürste, bis überall blankes Metall ist. Schon ein Zehntelmillimeter Rost lässt die Scheibe außen am Rand taumeln.', gut: 'Blank. Die Scheibe liegt rundherum satt an.' }] },
    'bremsh.traeger': { tun: ['wisch', { feld: [150, 110, 128, 62, .56], bild: traegerbild, n: 40, farbe: ROST, titel: 'Schächte entrosten', text: 'Die alten Bleche sind heraus. Bürste den Rost darunter weg, bis der Guss wieder glatt ist. Erst dann kommen die neuen Bleche hinein.', gut: 'Glatt. Die Beläge rutschen in ihren Schächten von selbst.' }] },
    'bremsh.fuehrung': { tun: ['folge', { bild: bolzenbild, vb: '0 0 300 128', titel: 'Führungsbolzen gangbar machen', text: 'Tipp die Schritte in der richtigen Reihenfolge an.', gut: 'Er gleitet mit einem Finger, und die Manschette dichtet.',
      schritte: ['Rost vom Bolzen schleifen', 'Bohrung im Träger ausputzen', 'Neue Manschette überziehen', 'Silikonfett dünn auftragen', 'Bolzen einsetzen, bis die Manschette einrastet'], nein: ['Kupferpaste in die Bohrung'] }] },
    'bremsh.belag': { tun: ['kerbnase', {}], vor: (j, c) => (hebel(c) ? ['kolbendreh', {}] : ['druck', { bild: 'kolben', titel: 'Bremskolben zurückdrücken', text: Hbremse.motor(c) ? 'Hier wird nur gedrückt und nie gedreht, dafür steht die Spindel in der Servicestellung. Drück langsam, bis der Kolben ganz hinten ist.' : 'Die neuen Beläge sind dick und brauchen Platz. Drück den Kolben langsam und gerade zurück.', fest: 'Zu schnell! Der Kolben verkantet sich in seiner Bohrung.', lob: 'Schön langsam. Der Kolben wandert.', gut: 'Ganz hinten, und die Manschette liegt glatt.' }]) },
    'bremsh.sattel': { nach: (j, c, neu) => (neu ? HAND('rad.sattel', 'nach', j, neu) : null),
      tun: (j, c) => (B(c).schraube ? ['sechskantstell', {}] : ['wisch', { feld: [E(c) - 40, 224, 36, 0, .9], n: 26, farbe: ROST, titel: 'Hebel gangbar machen', text: 'Rostlöser drauf, warten, dann den Rost rund um die Welle abbürsten. Dazwischen immer wieder hin und her bewegen.', gut: 'Er schnappt von selbst bis an den Anschlag.' }]) },
    'bremsh.stifte': { raus: ['hammer', { punkt: [E(CARS.xantia) + 22, 184], schlaege: 3, titel: 'Haltestifte austreiben', text: 'Mit dem Durchschlag von außen nach innen. Kurze Schläge, der Stift ist nur ein paar Millimeter dick. Halten hebt, loslassen schlägt zu.', fest: 'Zu fest! Jetzt ist der Stift vorn breit geschlagen.', gut: 'Beide sind heraus, und die Feder ist nicht davongeflogen.' }] },
    'bremsh.motor': { statt: ['spindeldreh', {}] }, 'bremsh.service': { raus: ['dienstfahrt', {}], nach: ['grundstell', {}], tun: ['grundstell', {}] },
    'bremsh.kabel': { tun: ['kabel', { n: 2, titel: 'Drähte zum Stellmotor flicken', gut: 'Beide Drähte sind verbunden und mit Schrumpfschlauch dicht. Die Biegung im Radhaus ist wieder weich.' }] },
    'sich.pschalter': { statt: ['passen', { punkte: [[210, 350], [242, 380]], leicht: 1, titel: 'Schalter einklipsen', text: 'Stecker anstecken, dann den Schalter gerade in die Konsole drücken, bis beide Klammern einrasten.', gut: 'Klick. Er sitzt bündig, und sein Licht brennt.' }] },
    'sich.pgeraet': { nach: (j, c, neu) => (neu ? ['folge', { stelle: [30, 280], vb: '0 0 300 128', titel: 'Neues Steuergerät anlernen', text: 'Es weiß noch nichts von diesem Auto. Tipp die Schritte in der richtigen Reihenfolge an.', gut: 'Es kennt die Neigung und den Weg der Motoren. Kein Fehler mehr.', schritte: ['Auto auf ebenen Boden stellen', 'Zündung ein, Tester anstecken', 'Daten vom alten Gerät übertragen', 'Neigung auf null setzen', 'Grundeinstellung starten'], nein: ['Vorn auf Böcke stellen'] }] : null) },
  });
})();
