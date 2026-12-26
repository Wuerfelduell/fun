/* Handspiele für Trommelbremsen und eingestellte Kegelrollenlager.
   haltefeder (Teller hineindrücken und eine Vierteldrehung), federhaken (Rückholfedern mit der Federzange aus- und einhängen), rasten (Handbremse: Zähne zählen, Seile spannen; mit o.pid zugleich eine Prüfung),
   sternrad (Stellräder durch das Loch drehen, nur beim Käfer), druckscheibe (Lagerspiel einstellen, bis sich die Druckscheibe gerade noch schieben lässt).
   Welches Teil welches Spiel bekommt, steht am Ende dieser Datei. */
(() => {
  const { enge, brumm, takt, finger, kreisen, rahmen, schluss, vorbei, sag, tx, taste, reihe, at, grundbild } = Griff, { box, disc, ring, P, L, rays } = Zeichne, { zugfeder, nach, sitz } = Trommel;
  const $ = (q) => document.querySelector(q), O = '#23282b', GELB = '#f2b632', GRUEN = '#57d076', ROT = '#ff5a47', NACHT = '#1b2224', HELL = '#dfe5e7', STAHL = 'url(#mStahl)', GUSS = 'url(#mGuss)', LOCH = '#14181a', BLECH = '#7d888d', BELAG = '#8a6a4a';
  const rnd = (a, b) => a + Math.random() * (b - a), f1 = (x) => x.toFixed(1), komma = (v, n = 2) => v.toFixed(n).replace('.', ','), WINKEL = 57.2958;
  const zeig = (id, t, f) => { const e = $(`#${id}`); if (!e) return; if (e.textContent !== t) e.textContent = t; if (f) e.setAttribute('fill', f); };
  /** Reihe von Tasten unter dem Bild: [[id, Text], …] */
  const wahl = (l) => `<div class="gangwahl">${l.map(([k, t]) => `<button class="knopf hell" data-r="${k}">${t}</button>`).join('')}</div>`;
  const waehlt = (fn) => document.querySelectorAll('.gangwahl [data-r]').forEach((b) => { b.onclick = () => { if (!vorbei()) fn(b.dataset.r); }; });
  const falsch = (t) => { Ton.nein(); brumm(45); sag(t, 'rot'); };

  // ---------- Haltefeder: Teller drücken, eine Vierteldrehung ----------
  function haltefeder(o) {
    let w = o.rein ? 0 : 90, weg = 0, an = false, f = 0; const X = 150, Y = 122;
    const svg = rahmen('haltefeder', { titel: o.rein ? 'Haltefedern einsetzen' : 'Haltefedern lösen', ...o,
      text: o.rein ? 'Ein Stift kommt von hinten durch die Backe. Drück den Teller mit dem Finger über seinen Kopf und mal dabei einen Viertelkreis. Erst quer zum Schlitz hält der Stift.' : 'Ein Stift hält den Teller, sein Kopf liegt quer über dem Schlitz. Drück mit dem Finger auf den Teller und mal dabei einen Viertelkreis, bis der Kopf durch den Schlitz passt. Dann loslassen.' },
      `${grundbild('#59625f')}${P('M-20 40Q150 -8 320 40V206Q150 158 -20 206Z', BLECH)}${P('M-20 40Q150 -8 320 40V64Q150 16 -20 64Z', BELAG)}${L('M-20 74Q150 26 320 74', '#fff', 2, .25)}<g id="hs"></g><g id="ht"></g>`);
    const mal = () => {
      const k = an ? .93 : 1; $('#hs').innerHTML = `<ellipse cx="${X + (an ? 2 : 8)}" cy="${Y + (an ? 4 : 13)}" rx="60" ry="58" fill="#000" opacity=".28"/>`;
      $('#ht').innerHTML = `<g transform="translate(${X} ${Y}) scale(${k})">${disc(0, 0, 58, '#aab4b8')}${[50, 42, 34].map((r) => ring(0, 0, r, 3, r === 42 ? '#dfe5e7' : '#7d888d')).join('')}<g transform="rotate(${f1(w)})">${box(-31, -8, 62, 16, 7, LOCH)}</g>${box(-25, -6, 50, 12, 4, STAHL)}${disc(0, 0, 4, '#8b969b', 1)}</g>`;
    }; mal();
    const lage = () => { const m = ((w % 180) + 180) % 180; return Math.min(m, 180 - m); }; // 0 = Schlitz und Kopf liegen gleich
    const k = kreisen((d) => { w += d * .7; weg += Math.abs(d); if (Math.random() < .07) Ton.knarz(); mal(); });
    finger(svg, { ab: (p) => { if (vorbei()) return; an = true; k.ab(p); Ton.tack(.4); mal(); }, zug: (p) => { if (an && !vorbei()) k.zug(p); }, auf: () => {
      if (!an || vorbei()) return; an = false; mal(); if (weg < 25) return sag('Finger auf den Teller, drücken und dabei im Bogen drehen.');
      const q = lage();
      if (o.rein) { if (q > 72) { Ton.klack(); brumm(30); return schluss(Math.min(3, f), f ? '' : 'Der Kopf liegt quer in seiner Mulde. Er hält.'); } f++; w = 0; weg = 0; mal(); return falsch('Peng! Der Kopf ist wieder durch den Schlitz gerutscht, und der Teller springt davon. Weiter drehen, bis er quer liegt.'); }
      if (q < 16) { at('#ht', { transform: 'translate(0 -14)' }); Ton.plopp(); return schluss(Math.min(3, f), f ? '' : 'Teller, Feder und Stift sind heraus.'); }
      f += .5; falsch('Der Kopf liegt noch schräg über dem Schlitz. Die Feder drückt den Teller wieder hoch.');
    } });
  }

  // ---------- Rückholfeder mit der Zange aus- und einhängen ----------
  function federhaken(o) {
    const LX = 58, RX = 236, REIHE = [96, 166], LOS = 112; let nr = 0, h = null, p0 = null, frei = !!o.rein, f = 0;
    const heim = () => (o.rein ? [LX + LOS, REIHE[nr] + 14] : [RX, REIHE[nr]]);
    const svg = rahmen('federhaken', { titel: o.rein ? 'Rückholfedern einhängen' : 'Rückholfedern aushängen', ...o,
      text: o.rein ? 'Zieh die Feder am gelben Haken nach rechts, bis er genau über dem Loch steht. Dann loslassen. Sie zieht kräftig zurück.' : 'Zieh den gelben Haken ein Stück nach rechts, bis er aus dem Loch springt. Dann führ ihn langsam nach links zurück, bis die Feder schlaff ist.' },
      `${grundbild('#59625f')}${P('M-40 24H66Q90 110 66 214H-40Z', BLECH)}${P('M-40 24H12Q34 110 12 214H-40Z', BELAG)}${P('M340 24H228Q204 110 228 214H340Z', BLECH)}${P('M340 24H288Q266 110 288 214H340Z', BELAG)}${REIHE.map((y) => disc(LX, y, 7, LOCH) + disc(RX, y, 7, LOCH)).join('')}<g id="ff"></g>`);
    const mal = () => {
      const fest = REIHE.map((y, i) => (i === nr && !vorbei() ? '' : (i < nr) === !!o.rein ? zugfeder([LX, y], [RX, y], 16, 8) : '')).join(''), a = h || heim();
      $('#ff').innerHTML = `${fest}${vorbei() ? '' : zugfeder([LX, REIHE[nr]], a, 16, 8 * enge(150 / Math.hypot(a[0] - LX, a[1] - REIHE[nr]), .7, 1.5)) + (h ? L(`M${a}L${f1(a[0] + 46)} ${f1(a[1] + 40)}`, O, 11) + L(`M${a}L${f1(a[0] + 46)} ${f1(a[1] + 40)}`, '#c23a2d', 7) : '') + `<circle cx="${f1(a[0])}" cy="${f1(a[1])}" r="${h ? 8 : 11}" fill="${GELB}" stroke="${O}" stroke-width="2" ${h ? '' : 'class="nz"'}/>`}`;
    }; mal();
    /** Der Haken bleibt hinter dem Finger zurück, je stärker die Feder gespannt ist */
    const lage = (p) => { const x = p[0] - LX, y = p[1] - REIHE[nr], l = Math.hypot(x, y) || 1, q = l < LOS ? l : LOS + (l - LOS) * .78; return [enge(LX + x / l * q, 40, 268), enge(REIHE[nr] + y / l * q, 30, 206)]; };
    const spannung = () => Math.hypot(h[0] - LX, h[1] - REIHE[nr]) - LOS;
    const weiter = (t) => { h = null; nr++; Ton.klick(); brumm(25); if (nr === REIHE.length) { schluss(Math.min(3, f), f ? '' : o.rein ? 'Beide sitzen. Die Backen liegen wieder eng zusammen.' : 'Beide sind herunten, und keine ist davongeflogen.'); return mal(); } frei = !!o.rein; mal(); sag(t, 'gut'); };
    finger(svg, { ab: (p) => { if (vorbei()) return; const a = heim(); if (Math.hypot(p[0] - a[0], p[1] - a[1]) > 38) return sag('Pack den gelben Haken an.'); h = a; p0 = p; mal(); },
      zug: (p) => { if (!h || vorbei()) return; if (!frei) { if (p[0] - p0[0] > 13) { frei = true; Ton.klick(); brumm(20); sag('Heraus. Jetzt langsam zurück, nicht loslassen.'); } else { mal(); return; } } h = lage(p); if (Math.random() < .06 && spannung() > 10) Ton.knarz(); mal(); },
      auf: () => { if (!h || vorbei()) return; if (!frei) { h = null; return mal(); } const s = spannung();
        if (o.rein) { if (Math.hypot(h[0] - RX, h[1] - REIHE[nr]) < 13) return weiter('Eingehängt. Jetzt die zweite.'); if (s > 12) { f++; h = null; mal(); return falsch('Peng! Losgelassen, und sie schnalzt zurück. Der Haken muss genau über dem Loch stehen.'); } h = null; return mal(); }
        if (s > 26) { f++; Ton.klong(); brumm(60); h = null; weiter('Peng! Die Feder ist durch die Werkstatt geflogen. Bei der nächsten langsam zurück.'); return; } weiter('Schlaff. Jetzt die zweite.'); } });
  }

  // ---------- Handbremse: Zähne zählen, Seile spannen ----------
  /* Mit o.pid ist es die Prüfung: Die Werte kommen dann aus Trommel.werte(j), und zu verstellen gibt es nichts.
     Manche Autos haben statt des Hebels ein viertes Pedal. Es rastet genauso, nur geht es nach unten. */
  function rasten(o) {
    const pr = !!o.pid, W = pr ? Trommel.werte(o.j) : null, fuss = Hbremse.fuss(o.c), MAX = pr ? W.zaehne : 10, X = { l: 188, r: 258 }, w = { l: 0, r: 0 };
    const s = pr ? { l: MAX - 1.25, r: MAX - 1.25 } : { l: rnd(6.4, 8.4), r: rnd(6.4, 8.4) }; if (!pr && Math.abs(s.l - s.r) < .9) s.r = s.l - 1.4; let n = 0, p0 = [0, 0], n0 = 0, zog = false, f = 0;
    const lahm = (k) => pr && W.fest[k === 'l' ? 0 : 1] < .75, haengt = (k) => pr && W.schleift === `h${k}`, DU = fuss ? 'Tritt das Pedal mit dem Finger hinunter' : 'Zieh den Hebel mit dem Finger hoch';
    const svg = rahmen('rasten', { titel: `${fuss ? 'Feststellbremse' : 'Handbremse'} einstellen`, ...o,
      text: pr ? `${DU} und zähl die Zähne, bis es nicht mehr weitergeht. Schau dabei auf beide Hinterräder. Dann ${fuss ? 'löse es' : 'lass ihn'} wieder ganz.` : `${DU} und zähl die Zähne. Beide Hinterräder sollen nach vier bis sechs Zähnen stehen, und zwar zugleich. Spann oder lockere dafür jedes Seil einzeln.` },
      `${grundbild('#4d5654')}${fuss ? P('M-30 226V24H14V184Q18 198 34 198H166V226Z', '#33393c') : box(6, 170, 158, 44, 8, '#33393c') + P('M34 172V128Q36 118 48 118H70Q84 120 88 134V172Z', '#59646a')}<g id="rh"></g>${fuss ? disc(66, 46, 9, STAHL) : disc(60, 146, 9, STAHL)}${['l', 'r'].map((k) => tx(X[k], 26, k === 'l' ? 'links' : 'rechts', 17, HELL) + disc(X[k], 72, 33, '#15191b') + `<g id="rr${k}">${disc(X[k], 72, 22, '#aab4b8')}${rays(X[k], 72, 5, () => '<path d="M-3 -20h6v9h-6z" fill="#59646a"/>')}</g>` + tx(X[k], 128, '', 18, '#fff', 'middle', `id="rt${k}"`)).join('')}${box(180, 146, 86, 56, 8, NACHT)}${tx(223, 164, 'Zähne', 14, '#8ba09a')}${tx(223, 194, '0', 28, '#cfe0b8', 'middle', 'id="rn"')}`,
      pr ? reihe(taste('Gesehen')) : `${wahl([['l-', 'Links lockern'], ['l+', 'Links spannen']])}${wahl([['r-', 'Rechts lockern'], ['r+', 'Rechts spannen']])}${reihe(taste('Kontern'))}`);
    const zug = (k) => Math.max(haengt(k) ? .45 : -1, Math.min(lahm(k) ? .6 : 9, enge((n - s[k]) / 1.2, -.1, 1.4))), stand = (k) => (zug(k) >= 1 ? 'steht' : zug(k) > 0 ? 'schleift' : 'frei'), zahn = (k) => Math.ceil(s[k] + 1.2);
    const mal = () => {
      $('#rh').innerHTML = fuss ? `<g transform="rotate(${f1(n * 3.1)} 66 46)">${L('M66 46Q82 104 112 146', O, 17)}${L('M66 46Q82 104 112 146', '#59646a', 12)}<g transform="translate(116 150) rotate(-38)">${box(-27, -9, 54, 20, 5, '#1d2123')}${L('M-18 -3H18M-18 4H18', '#59646a', 2.4)}</g></g>`
        : `<g transform="rotate(${f1(-6 - n * 5.2)} 60 146)">${box(56, 137, 96, 18, 8, '#23282b')}${box(98, 134, 58, 24, 11, '#3a4246')}${box(150, 140, 12, 12, 5, '#c23a2d')}</g>`; zeig('rn', String(n));
      ['l', 'r'].forEach((k) => zeig(`rt${k}`, stand(k), { frei: HELL, schleift: GELB, steht: ROT }[stand(k)]));
    }; mal();
    takt(svg, (dt) => { if (vorbei()) return false; ['l', 'r'].forEach((k) => { w[k] += dt * 150 * enge(1 - zug(k), 0, 1); at(`#rr${k}`, { transform: `rotate(${f1(w[k] % 360)} ${X[k]} 72)` }); }); return true; });
    /** Weg des Fingers: am Hebel nach oben, am Pedal nach unten oder nach vorn */
    const weg = (p) => (fuss ? p[1] - p0[1] + p0[0] - p[0] : p0[1] - p[1]);
    finger(svg, { ab: (p) => { p0 = p; n0 = n; }, zug: (p) => { if (vorbei()) return; const m = enge(Math.round(n0 + weg(p) / 11), 0, MAX); if (m !== n) { if (m > n) { Ton.raste(); zog = !pr || zog || m === MAX; if (pr && m === MAX) { Ton.klack(); brumm(30); } } n = m; mal(); } } });
    waehlt((q) => { const k = q[0]; s[k] = enge(s[k] + (q[1] === '+' ? -.5 : .5), -1, 10); zog = false; Ton.ratsche(); mal(); });
    $('#gk').onclick = () => {
      if (vorbei()) return; if (n) return falsch(fuss ? 'Löse das Pedal zuerst ganz.' : 'Lass den Hebel zuerst ganz herunter.');
      if (!zog) return falsch(pr ? `${fuss ? 'Tritt' : 'Zieh'} zuerst, bis es nicht mehr weitergeht.` : `${fuss ? 'Tritt' : 'Zieh'} noch einmal und schau, bei welchem Zahn die Räder stehen.`); if (pr) return schluss(0, '');
      if (stand('l') !== 'frei' || stand('r') !== 'frei') { f++; return falsch('So schleift es auch bei gelöster Handbremse. Die Trommel wird heiß, und das Seil muss lockerer.'); }
      const a = zahn('l'), b = zahn('r'); if (Math.abs(s.l - s.r) > .8) { f++; return falsch(`Links steht das Rad nach ${Zylinder.wort(a)} Zähnen, rechts nach ${Zylinder.wort(b)}. Am Berg hält dann nur ein Rad.`); }
      if (Math.min(a, b) < 4) { f++; return falsch('Schon nach so wenigen Zähnen fest: Werden die Backen warm, schleifen sie. Beide ein wenig lockern.'); } if (Math.max(a, b) > 6) { f++; return falsch(fuss ? 'Das Pedal steht schon fast am Boden, bis die Räder stehen. Beide weiter spannen.' : 'Du ziehst dir den Arm lang, bis er steht. Beide weiter spannen.'); }
      schluss(Math.min(3, f), `Links und rechts stehen nach ${Zylinder.wort(Math.max(a, b))} Zähnen.`);
    };
  }

  // ---------- Stellräder: anlegen, dann zurück, bis das Rad frei dreht ----------
  function sternrad(o) {
    const NAME = { v: 'Vordere Backe', h: 'Hintere Backe' }, s = { v: { z: 0, k: Math.floor(rnd(6, 11)), da: 0 }, h: { z: 0, k: Math.floor(rnd(6, 11)), da: 0 } }; let a = 'v', y0 = 0, z0 = 0, w = 0, f = 0, zz = 0;
    const svg = rahmen('sternrad', { titel: `${o.vorn ? 'Vorder' : 'Hinter'}radbremse nachstellen`, text: 'Durch das Loch siehst du das Stellrad. Wisch nach oben, das schiebt die Backe Zahn für Zahn zur Trommel. Steht das Rad, wisch zurück, bis es gerade frei dreht. Dann die zweite Backe.', ...o },
      `${grundbild('#4d5654')}${disc(84, 118, 112, GUSS)}${ring(84, 118, 100, 3, 'rgba(0,0,0,.28)')}${box(36, 72, 96, 92, 34, LOCH)}<g id="sg"></g><g id="ss"></g>${disc(236, 82, 52, '#15191b')}<g id="sr">${disc(236, 82, 36, '#aab4b8')}${rays(236, 82, 5, () => '<path d="M-5 -32h10v14h-10z" fill="#59646a"/>')}</g>${tx(236, 162, '', 22, '#fff', 'middle', 'id="st"')}${tx(236, 190, '', 17, '#aebbb4', 'middle', 'id="sz"')}`,
      `${wahl([['v', NAME.v], ['h', NAME.h]])}${reihe(taste('Fertig'))}`);
    const eng = () => Math.max(...['v', 'h'].map((k) => s[k].z - s[k].k)), lauf = () => { const e = eng(); return e >= 0 ? 'steht' : e === -1 ? 'schleift stark' : e === -2 ? 'schleift leicht' : 'dreht frei'; };
    /** Das Rad von der Kante gesehen: Seine Zähne wandern durch das Loch, der Schraubendreher hebelt mit */
    const zahnrad = () => {
      $('#sg').innerHTML = box(52, 78, 64, 80, 5, '#a8813a') + Array.from({ length: 6 }, (_, i) => { const y = 78 + (((i * 13.4 - zz * 13.4) % 80.4) + 80.4) % 80.4; return y > 151 ? '' : box(50, y, 68, 7, 2.5, '#d9b45a'); }).join('');
      $('#ss').innerHTML = `<g transform="rotate(${f1(Math.sin(zz * 3.1416) * 9)} 168 214)">${L('M112 124L168 214', O, 11)}${L('M112 124L168 214', '#c6ced1', 7)}${L('M150 185L172 220', '#c23a2d', 15)}</g>`;
    };
    const mal = () => {
      const q = s[a]; zahnrad(); zeig('st', lauf(), { steht: ROT, 'schleift stark': GELB, 'schleift leicht': GELB, 'dreht frei': GRUEN }[lauf()]); zeig('sz', `${q.z} ${q.z === 1 ? 'Zahn' : 'Zähne'}`);
      document.querySelectorAll('.gangwahl [data-r]').forEach((b) => { b.className = `knopf ${b.dataset.r === a ? 'gelb' : 'hell'}`; });
    }; mal();
    takt(svg, (dt) => { if (vorbei()) return false; const e = eng(); w += dt * 170 * (e >= 0 ? 0 : e === -1 ? .2 : e === -2 ? .6 : 1); at('#sr', { transform: `rotate(${f1(w % 360)} 236 82)` }); if (Math.abs(s[a].z - zz) > .01) { zz += (s[a].z - zz) * Math.min(1, dt * 16); zahnrad(); } return true; });
    waehlt((k) => { a = k; zz = s[a].z; Ton.klick(); mal(); });
    finger(svg, { ab: (p) => { y0 = p[1]; z0 = s[a].z; }, zug: (p) => { if (vorbei()) return; const q = s[a], z = enge(z0 + Math.round((y0 - p[1]) / 13), 0, q.k); if (z === q.z) return; q.z = z; if (z === q.k) { q.da = 1; Ton.klong(); brumm(35); sag(`${NAME[a]} liegt an, das Rad steht. Jetzt zurück, bis es frei dreht.`); } else Ton.raste(); mal(); } });
    $('#gk').onclick = () => {
      if (vorbei()) return; const fehlt = ['v', 'h'].find((k) => !s[k].da); if (fehlt) return falsch(`${NAME[fehlt]}: Du weißt noch nicht, wo sie anliegt. Stell sie an, bis das Rad steht.`);
      if (eng() > -3) { f++; return falsch('Es schleift noch. Nach fünf Kilometern ist die Trommel glühend heiß. Einen Zahn zurück.'); }
      if (['v', 'h'].some((k) => s[k].k - s[k].z > 4)) { f++; return falsch('So weit weg tritt das Pedal ins Leere. Nur so weit zurück, bis das Rad gerade frei dreht.'); }
      schluss(Math.min(3, f), 'Beide Backen stehen eng an der Trommel. Am anderen Rad machst du es genauso.');
    };
  }

  // ---------- Lagerspiel: anziehen, drehen, zurück, Druckscheibe prüfen ----------
  function druckscheibe(o) {
    const links = !!o.linksgewinde && Math.random() < .5, X = 104, Y = 116, UX = 232, UY = 92; let s = rnd(.26, .38), a = 0, gesetzt = false, dreht = 0, w = 0, f = 0;
    const svg = rahmen('druckscheibe', { titel: 'Lagerspiel einstellen', text: `${links ? 'Vorn links hat die Mutter ein Linksgewinde: Links herum zieht sie an. ' : ''}Mal Kreise, bis die Mutter anliegt, und dreh dabei die Trommel, damit sich die Rollen setzen. Dann zurück: Erlaubt sind 0,03 bis 0,12 mm.`, ...o },
      `${grundbild('#4d5654')}${disc(X, Y, 100, GUSS)}<g id="dr">${ring(X, Y, 90, 3, 'rgba(0,0,0,.3)')}${[0, 90, 180, 270].map((q) => { const x = X + 72 * Math.cos(q / WINKEL), y = Y + 72 * Math.sin(q / WINKEL); return disc(x, y, 8, LOCH); }).join('')}</g>${disc(X, Y, 50, LOCH)}<g id="ds"></g><g id="dm"></g>${Griff.messuhr(UX, UY, 50, 'dz')}${tx(UX, 172, '', 22, '#fff', 'middle', 'id="dt"')}`,
      `${reihe(taste('Trommel drehen', 'gt2', 'hell'), taste('Scheibe schieben', 'gs2', 'hell'))}${reihe(taste('Sichern'))}`);
    const spiel = () => Math.max(0, s);
    const mal = (q = 0) => {
      $('#ds').innerHTML = `<g transform="translate(${f1(X + q)} ${Y})">${disc(0, 0, 40, '#c6ced1')}${ring(0, 0, 34, 2, '#8b969b')}${box(-5, -42, 10, 12, 2, '#8b969b')}</g>`;
      $('#dm').innerHTML = `<g transform="translate(${X} ${Y}) rotate(${f1(a)})">${P(Array.from({ length: 6 }, (_, i) => `${i ? 'L' : 'M'}${f1(28 * Math.cos(i * 60 / WINKEL))} ${f1(28 * Math.sin(i * 60 / WINKEL))}`).join('') + 'Z', STAHL)}${L('M12 -20L18 -10', '#c23a2d', 4)}</g>${disc(X, Y, 14, '#aab4b8')}${disc(X, Y, 3, LOCH, 1)}`;
      Griff.uhrzeiger('dz', UX, UY, spiel()); zeig('dt', s < -.015 ? 'klemmt' : `${komma(spiel())} mm`, s > .03 && s < .12 ? GRUEN : '#fff');
    }; mal();
    const k = kreisen((d) => { a += d; s = enge(s - (links ? -d : d) * .00095, -.12, .5); if (Math.random() < .08) (s < 0 ? Ton.knarz : Ton.raste)(); mal(); });
    finger(svg, { ab: k.ab, zug: (p) => { if (!vorbei()) k.zug(p); } });
    takt(svg, (dt) => { if (vorbei()) return false; if (dreht > 0) { dreht -= dt; w += dt * 320 * (s < -.05 ? .3 : 1); at('#dr', { transform: `rotate(${f1(w % 360)} ${X} ${Y})` }); if (!gesetzt && s < 0) { gesetzt = true; s += .025; Ton.knarz(); sag('Die Rollen haben sich gesetzt. Jetzt die Mutter ein Stück zurück.', 'gut'); mal(); } } return true; });
    $('#gt2').onclick = () => { if (vorbei()) return; dreht = 1.2; Ton.raste(); if (s >= 0 && !gesetzt) sag('Sie dreht leicht. Die Mutter liegt aber noch nicht an.'); else if (s < -.05) sag('Sie dreht zäh. Jetzt liegt die Mutter fest an.'); };
    $('#gs2').onclick = () => { if (vorbei()) return; const t = s < .015 ? 'Die Scheibe rührt sich nicht.' : s <= .125 ? 'Sie lässt sich mit dem Schraubendreher gerade noch schieben. So soll es sein.' : 'Sie klappert hin und her.'; mal(s < .015 ? 0 : s > .125 ? 7 : 3); setTimeout(() => { if (!vorbei()) mal(); }, 260); Ton.tack(.6); sag(t, s >= .015 && s <= .125 ? 'gut' : ''); };
    $('#gk').onclick = () => {
      if (vorbei()) return; if (!gesetzt) { f++; return falsch('Die Rollen sitzen noch nicht. Zieh die Mutter an, bis sie anliegt, und dreh dabei die Trommel.'); }
      if (s < .028) { f++; return falsch('Kein Spiel mehr. Kegellager wachsen beim Warmwerden, dann glühen sie aus. Ein Stück zurück.'); } if (s > .125) { f++; return falsch('Zu viel. Das Rad wackelt, und die Rollen schlagen sich kaputt. Weiter anziehen.'); }
      schluss(Math.min(3, f), `Gesichert bei ${komma(s)} mm. Das Rad dreht leicht und wackelt nicht.`);
    };
  }

  Object.assign(Griff, { haltefeder, federhaken, rasten, sternrad, druckscheibe });
  /** Kleinigkeiten, die auch kaeferspiele.js braucht */
  Griff.helfer = { $, O, GELB, GRUEN, ROT, NACHT, HELL, STAHL, GUSS, LOCH, rnd, f1, komma, zeig, wahl, waehlt, falsch };

  // ---------- Welches Teil welches Spiel bekommt ----------
  const ROST = ['#8a4b26', '#a5673c', '#6e3b1e'], STAUB = ['#2b2622', '#3d3630', '#1d1a17'], oben = '60 70 240 240';
  const waschen = ['wisch', { feld: [180, 206, 104, 58, 1], n: 40, farbe: STAUB, titel: 'Bremsstaub auswaschen', text: 'Nass abwaschen, mit Bremsenreiniger und Pinsel. Nie mit Druckluft: In alten Belägen steckt Asbest, und der darf nicht in die Lunge.', gut: 'Sauber, und der Staub ist im Lappen statt in der Luft.' }];
  const lagerung = ['druckscheibe', {}], federnRaus = [['haltefeder', {}], ['federhaken', {}]], federnRein = [['haltefeder', { rein: 1 }], ['federhaken', { rein: 1 }]];
  const kanten = [['wisch', { feld: [180, 206, 112, 100, 1], n: 30, farbe: ['#4a4038', '#5a4c40', '#3a332d'], titel: 'Beläge anschleifen', text: 'Die Oberfläche ist glatt und glänzt wie Glas. Schleif rundherum, bis der Belag matt ist.', gut: 'Matt und griffig.' }],
    ['naht', { stil: 'oel', pfad: 'M92 124Q74 160 74 206Q74 252 92 288', vb: oben, titel: 'Auflagen fetten', text: 'An sechs blanken Stellen gleitet die Backe auf dem Ankerblech. Fahr langsam darüber, nur ein Hauch Fett. Am Belag hat es nichts verloren.', gut: 'Dünn und nur dort, wo Blech auf Blech reibt.' }]];
  const gaengig = (zeile) => [['wisch', { feld: [180, zeile, 60, 0, .4], n: 26, farbe: ROST, titel: 'Nachsteller entrosten', text: 'Das Gewinde ist fest. Bürste den Rost ab, bis es blank ist.', gut: 'Blank, und es dreht sich wieder.' }], ['naht', { stil: 'oel', pfad: `M108 ${zeile}H252`, vb: `40 ${zeile - 140} 280 200`, titel: 'Gewinde fetten', text: 'Zieh das Fett über das ganze Gewinde. Es darf nicht zu Boden tropfen.', gut: 'Es dreht sich mit zwei Fingern.' }]];
  const zylinder = { nach: GRIFFTEILE.entlueften('Im neuen Zylinder steht noch Luft. Druck aufbauen, Nippel öffnen, Nippel schließen, erst dann das Pedal loslassen.') };
  const eintreiben = ['gleich', { bild: 'ring', titel: 'Simmerring eintreiben', text: 'Der Ring muss gerade in den Sitz, die Lippe zum Öl. Schlag abwechselnd links und rechts und schau auf die Schräglage.', gut: 'Bündig und gerade. Der bleibt dicht.' }];
  /** Zwei Kegelrollenlager in der Trommel, y = Höhe der Radmitte im Bild */
  const ringe = (y) => ({ raus: ['hammer', { punkt: [180, y], schlaege: 4, titel: 'Lagerringe austreiben', text: 'Die äußeren Ringe sitzen fest in der Nabe. Treib sie mit dem Dorn heraus, abwechselnd auf beiden Seiten. Halten hebt, loslassen schlägt zu.', fest: 'Zu fest! Der Ring verkantet und reibt die Nabe aus.', gut: 'Beide Ringe sind heraus.' }],
    vor: [['gleich', { bild: 'ring', titel: 'Neue Lagerringe eintreiben', text: 'Der Ring muss gerade hinein, bis er hell klingt. Schlag abwechselnd links und rechts.', gut: 'Der Klang ist hell: Er liegt unten an.' }], ['naht', { stil: 'oel', pfad: `M180 ${y - 34}A34 34 0 1 1 179.9 ${y - 34}Z`, vb: `80 ${y - 100} 200 200`, titel: 'Lager fetten', text: 'Drück frisches Fett zwischen die Rollen, einmal rundherum. Am Rand soll es oben herausquellen.', gut: 'Jede Rolle steckt im Fett.' }]] });
  Object.assign(Griff.helfer, { waschen, gaengig, zylinder, ringe, federn: { raus: federnRaus, statt: federnRein } });
  Object.assign(GRIFFPLAN, {
    'bremst.trommel': { ...GRIFFPLAN['bremst.trommel'], tun: ['sternrad', {}] },
    'bremst.federn': Griff.helfer.federn, 'bremst.backen': { vor: waschen, tun: kanten },
    'bremst.seil': { tun: ['rasten', {}], nach: ['rasten', {}] }, 'bremst.steller': { tun: (j, c) => gaengig(nach('hand')(c) ? 304 : nach('exz')(c) ? 206 : 148) },
    'bremst.zylinder': zylinder, 'bremst.simmer': { statt: eintreiben },
    'bremst.lager2': { ...ringe(206), nach: lagerung, tun: lagerung },
    'bremst.lager': { raus: (j, c) => (sitz('welle')(c) ? ['druck', { bild: 'abzieher', titel: 'Radlager abziehen', text: 'Das Lager steckt außen am Achsrohr. Setz die Arme dahinter an und dreh die Spindel mit Gefühl.', gut: 'Es gleitet von der Welle.' }] : null), statt: (j, c) => (sitz('welle')(c) ? ['gleich', { bild: 'ring', titel: 'Radlager eintreiben', text: 'Gerade ansetzen und nur auf den Außenring schlagen, abwechselnd links und rechts.', gut: 'Es sitzt bis zum Anschlag.' }] : null) },
  });
})();
