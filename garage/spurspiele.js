/* Handspiele rund um Achse und Lenkung.
   Prüfungen:   einmessen (Messköpfe anbauen, Halter ausgleichen, lenken, Lenkrad feststellen), profilmess (Profiltiefe an drei Stellen), hoehenmass (Standhöhe),
                mitte (Lenkung zwischen die Anschläge stellen), lenkkurve (Kraft am Lenkrad), wackelblick (welches Gelenk hinkt nach?), pfuetze (die Spuren der vier Räder).
   Handgriffe:  spurdreh (Spurstangen verdrehen), schubdreh (Schubstange einer Starrachse), stellen (Exzenter, Stützlager, Schrauben am Federbein, Nutschrauben, Achsträger, Lagerbock, Federstrebe),
                keilwahl (Keilscheiben), zahnsetz (Lenkrad auf der Verzahnung), druckstueck (Spiel in der Zahnstange).
   Die Winkel kommen aus vermessung.js. Was man hier einstellt, gilt: Das Spiel schreibt es mit Achse.setz ins Auto und merkt sich in j.hand das Teil, damit Spiel.tun nicht noch einmal eigene Werte setzt.
   Patzer gibt es darum kaum. Ob es stimmt, sagt die Messung. */
(() => {
  const { enge, brumm, takt, finger, kreisen, rahmen, schluss, vorbei, sag, tx, taste, reihe, balken, fort, at, drehe, grundbild } = Griff, { box, disc, ring, P, L } = Zeichne, { mix } = CarArt, A = Achse;
  const $ = (q) => document.querySelector(q), O = '#23282b', GELB = '#f2b632', BLAU = '#3d5f7d', GRUEN = '#57b36a', ROT = '#ff6a55', STAHL = 'url(#mStahl)', f1 = (x) => (+x).toFixed(1), rnd = (a, b) => a + Math.random() * (b - a);
  const satz = (s) => s[0].toUpperCase() + s.slice(1);

  // ---------- Der Bildschirm der Messbühne ----------
  const schirm = (h) => `<rect x="-40" y="-4" width="380" height="${h + 4}" fill="#182628"/><path d="M-40 ${h}H340" stroke="${O}" stroke-width="2"/>`;
  /** Ein Messwert: die Zahl und darunter ein Balken mit grünem Bereich. (x, y) = oben in der Mitte, b = halbe Breite vom Balken */
  const wert = (id, x, y, b = 50, g = 22) => `${tx(x, y + 19, '', g, '#dfe9e4', 'middle', `id="${id}z"`)}<rect x="${x - b}" y="${y + 25}" width="${2 * b}" height="8" rx="4" fill="#0d1618"/><rect x="${f1(x - b / 3)}" y="${y + 25}" width="${f1(b * 2 / 3)}" height="8" fill="${GRUEN}" opacity=".7"/><path id="${id}n" d="M${x} ${y + 22}v14" stroke="${GELB}" stroke-width="4.500" stroke-linecap="round"/>`;
  /** v = gemessen, m = Soll, t = Toleranz */
  function zeige(id, v, m, t, gut, b = 50, vz = 1) { const e = $(`#${id}z`); e.textContent = A.grad(v, vz); e.setAttribute('fill', gut ? '#8fe0a0' : ROT); drehe(`#${id}n`, `translate(${f1(enge((v - m) / (3 * t), -1, 1) * b)} 0)`); }
  const farbe = (id, t, gut) => { const e = $(id); e.textContent = t; e.setAttribute('fill', gut ? '#8fe0a0' : ROT); };
  const NAMEN = { ev: 'Spur', sv: 'Sturz', nl: 'Nachlauf', eh: 'Spur', sh: 'Sturz' };
  /** Eine Zeile für links und rechts */
  const zeile = (k, y, unter = '') => wert(`${k}0`, 62, y) + tx(150, y + (unter ? 15 : 22), NAMEN[k], 15, '#8ba09a') + (unter ? tx(150, y + 33, '', 14, '#dfe9e4', 'middle', `id="${unter}"`) : '') + wert(`${k}1`, 238, y);
  const zeigZeile = (c, k, v) => [0, 1].forEach((i) => zeige(`${k}${i}`, v[i], A.ziel(A.soll(c), k)[i], A.breite(A.soll(c), k), A.passt(c, k, i, v[i]), 50, k === 'nl' ? 0 : 1));

  // ---------- Prüfung: Messköpfe anbauen und Lenkrad feststellen ----------
  function einmessen(o) {
    const { j, c } = o; if (j.messkopf) { o.extra = -15; return o.fertig(0); } // sie sitzen noch
    const k = 228 / c.L, X = (x) => 54 + x * k, w = (Aufsicht.OBEN[c.id].w - 13) * k, l = c.R * k, M = 78, orte = [[X(c.fo), M + w, 1], [X(c.fo), M - w, -1], [X(c.fo + c.wb), M + w, 1], [X(c.fo + c.wb), M - w, -1]];
    let phase = 0, weg = 0, war = 0, a = 0, links = 0, rechts = 0; const an = [0, 0, 0, 0];
    const rad = ([x, y], i) => `<g id="r${i}" transform="translate(${f1(x)} ${f1(y)})"><rect x="${f1(-l)}" y="-6" width="${f1(2 * l)}" height="12" rx="4" fill="#23282b" stroke="#8d9aa3" stroke-width="1.200"/></g>`;
    const halter = ([x, y, s], i) => `<g id="h${i}" transform="translate(${f1(x)} ${f1(y)})" opacity="0"><path d="M${f1(-l * .7)} ${s * 9}H${f1(l * .7)}" stroke="${O}" stroke-width="6" stroke-linecap="round"/><path d="M${f1(-l * .7)} ${s * 9}H${f1(l * .7)}" stroke="${GELB}" stroke-width="3.500" stroke-linecap="round"/><rect x="-9" y="${s > 0 ? 12 : -20}" width="18" height="8" rx="2" fill="#f8f9f4" stroke="${O}" stroke-width="1.400"/><path d="M-6 ${s * 16}h3M-1.500 ${s * 16}h3M3 ${s * 16}h3" stroke="${O}" stroke-width="3"/></g>`;
    const wink = ([x, y], i) => `<circle id="w${i}" class="nz" cx="${f1(x)}" cy="${f1(y)}" r="19" fill="${GELB}" fill-opacity=".4" stroke="${GELB}" stroke-width="2.500"/>`;
    const lenkrad = `<g transform="translate(150 208)"><g id="lr"><circle r="38" fill="none" stroke="${O}" stroke-width="13"/><circle r="38" fill="none" stroke="#454f54" stroke-width="10"/><path d="M-33 2H33M0 6V34" stroke="${O}" stroke-width="13"/><path d="M-33 2H33M0 6V34" stroke="#59656a" stroke-width="10"/><rect x="-16" y="-11" width="32" height="26" rx="7" fill="#3a4448" stroke="${O}" stroke-width="1.600"/></g></g><g id="lw" opacity="0"><rect x="118" y="152" width="64" height="15" rx="7" fill="#e2b33a" stroke="${O}" stroke-width="1.600"/><rect x="128" y="154.500" width="44" height="10" rx="5" fill="#cfe58e" stroke="${O}" stroke-width="1"/><path d="M143 154.500v10M157 154.500v10" stroke="${O}" stroke-width="1.400"/><ellipse id="lb" cx="150" cy="159" rx="6" ry="3.600" fill="#f8f9f4" stroke="#6d7d3a" stroke-width="1"/></g>`;
    const TEXT = ['Tipp auf jedes Rad und spann den Halter mit der Messtafel darauf. Die zwei Kameras vorn schauen sie an.', 'Schieb das Auto ein Stück zurück und wieder vor. So rechnet das Gerät heraus, wie schief die Halter sitzen.', 'Dreh das Lenkrad mit dem Finger nach links und nach rechts, bis beide Punkte grün sind. Aus der Änderung vom Sturz rechnet das Gerät den Nachlauf.', 'Stell das Lenkrad nach der Wasserwaage gerade und klemm es fest. Ein schiefes Lenkrad verfälscht links und rechts.'];
    const svg = rahmen('einmessen', { ...o, titel: o.titel || 'Messköpfe anbauen', text: TEXT[0], fertig: (f) => { j.messkopf = true; o.fertig(f); } },
      `<rect x="-40" y="-4" width="380" height="270" fill="#b4b9b3"/><path d="M-40 ${f1(M - w - 12)}H340v24H-40ZM-40 ${f1(M + w - 12)}H340v24H-40Z" fill="#8d9691"/>${[-1, 1].map((s) => `<rect x="4" y="${M + s * 52 - 9}" width="17" height="18" rx="4" fill="#24312b" stroke="${O}" stroke-width="1.400"/><circle cx="21" cy="${M + s * 52}" r="4.500" fill="#8fa5ac" stroke="${O}" stroke-width="1.200"/>`).join('')}<path d="M12 ${M - 43}V${M + 43}" stroke="#24312b" stroke-width="5"/>
      <g id="au"><g opacity=".5" transform="translate(54 ${M}) scale(${k.toFixed(3)})">${Aufsicht.oben(c, j)}</g>${orte.map(rad).join('')}${orte.map((q, i) => `<path id="s${i}" d="M${21 - 0} ${M + q[2] * 52}L${f1(q[0] - 9)} ${f1(q[1] + q[2] * 16)}" stroke="${GELB}" stroke-width="1.500" stroke-dasharray="5 5" opacity="0"/>`).join('')}${orte.map(halter).join('')}${orte.map(wink).join('')}</g>
      <path id="pf" d="M118 ${M}H182M118 ${M}l9 -7M118 ${M}l9 7M182 ${M}l-9 -7M182 ${M}l-9 7" fill="none" stroke="${GELB}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" class="nz" display="none"/>${lenkrad}${[[-1, 'links'], [1, 'rechts']].map(([s, t]) => `<g id="lp${s}" opacity=".25"><circle cx="${150 + s * 78}" cy="200" r="11" fill="#8d9691" stroke="${O}" stroke-width="1.800"/>${tx(150 + s * 78, 232, `20° ${t}`, 16)}</g>`).join('')}`, reihe(taste('Lenkrad feststellen')), '0 0 300 256');
    $('#gk').disabled = true;
    const weiter = () => { phase++; sag(TEXT[phase]); Ton.klick(); at('#pf', { display: phase === 1 ? 'inline' : 'none' }); if (phase === 2) [-1, 1].forEach((s) => at(`#lp${s}`, { opacity: 1 })); if (phase === 3) { at('#lw', { opacity: 1 }); $('#gk').disabled = false; } }, voll = (s) => { at(`#lp${s} circle`, { fill: GRUEN }); Ton.raste(); brumm(20); };
    let richtung = 0; const zeigt = (p) => Math.atan2(p[0] - 150, 208 - p[1]) * 57.296;
    const lenke = (p) => {
      if (Math.hypot(p[0] - 150, p[1] - 208) < 10) return; const n = zeigt(p), d = ((n - richtung + 540) % 360) - 180; richtung = n;
      a = enge(a + d, -150, 150); drehe('#lr', `rotate(${f1(a)})`); at('#lb', { cx: f1(150 + enge(a * .55, -15, 15)) }); [0, 1].forEach((i) => drehe(`#r${i}`, `translate(${f1(orte[i][0])} ${f1(orte[i][1])}) rotate(${f1(a / 6)})`));
      if (phase !== 2) return; if (a < -120 && !links) { links = 1; voll(-1); } if (a > 120 && !rechts) { rechts = 1; voll(1); } if (links && rechts) weiter();
    };
    finger(svg, {
      ab: (p) => {
        if (vorbei()) return; richtung = zeigt(p); if (phase) return;
        const i = orte.findIndex((q, n) => !an[n] && Math.hypot(q[0] - p[0], q[1] - p[1]) < 27); if (i < 0) return; an[i] = 1; Ton.klong(); brumm(20); at(`#w${i}`, { display: 'none' }); at(`#h${i}`, { opacity: 1 }); at(`#s${i}`, { opacity: .8 }); if (an.every(Boolean)) weiter();
      },
      zug: (p, d) => {
        if (vorbei()) return; if (phase >= 2) return lenke(p); if (phase !== 1) return;
        weg = enge(weg + d[0], 0, 34); if (weg > 31 && !war) { war = 1; Ton.raste(); sag('Und wieder vor bis an die alte Stelle.'); } drehe('#au', `translate(${f1(weg)} 0)`); if (war && weg < 1.5) { weg = 0; drehe('#au', ''); richtung = zeigt(p); weiter(); }
      },
    });
    $('#gk').onclick = () => { if (vorbei() || phase < 3) return; if (Math.abs(a) > 5) { Ton.nein(); return sag('Die Blase steht nicht zwischen den Strichen. So würde das Gerät vorn zwei falsche Werte anzeigen.', 'rot'); } Ton.klong(); schluss(0, 'Alle vier Tafeln sind im Bild, und das Lenkrad steht fest.'); };
  }

  // ---------- Handgriff: Stangen mit Gewinde ----------
  /** Sechskant von der Seite. Die Flächen wandern, wenn er sich dreht, a in Grad. Eine Fläche trägt einen roten Strich, daran zählt man die Umdrehungen. */
  function sechs(x, b, y, r, a, dunkel = '#59656a', hell = '#eef2f3') {
    let h = `<rect x="${x}" y="${f1(y - r)}" width="${b}" height="${f1(2 * r)}" fill="${dunkel}"/>`;
    for (let k = 0; k < 6; k++) { const u = (a + k * 60) / 57.296, n = u + Math.PI / 6; if (Math.cos(n) < .03) continue; const p = y - r * Math.sin(u), q = y - r * Math.sin(u + Math.PI / 3), m = (p + q) / 2, d = Math.abs(p - q); h += `<rect x="${x}" y="${f1(Math.min(p, q))}" width="${b}" height="${f1(d)}" fill="${mix(dunkel, hell, .3 + .6 * Math.max(0, Math.sin(n) * .6 + .4))}" stroke="${O}" stroke-width=".8"/>`; if (!k && d > 2) h += `<rect x="${x + 2}" y="${f1(m - d * .12)}" width="${b - 4}" height="${f1(d * .24)}" fill="#c23a2d"/>`; }
    return `${h}<rect x="${x}" y="${f1(y - r)}" width="${b}" height="${f1(2 * r)}" fill="none" stroke="${O}" stroke-width="1.800"/>`;
  }
  /** Stange mit Kugelkopf, Kontermutter und Sechskant, der Kopf ist links. zu = Mutter sitzt fest, bis = rechtes Ende */
  function stange(y, a, zu, bis) {
    const g = Array.from({ length: 6 }, (_, i) => { const x = 58 + ((i * 6 + a / 60) % 36 + 36) % 36; return `<path d="M${f1(x)} ${y - 9}l-3 18" stroke="${O}" stroke-width="1.200" opacity=".7"/>`; }).join('');
    return box(56, y - 9, 40, 18, 1, '#9aa5a9') + g + box(94, y - 9, bis - 94, 18, 2, STAHL) + box(28, y - 12, 27, 24, 4, '#4a555a') + disc(22, y, 17, '#59656a') + disc(22, y, 7.500, '#8e999d', 1.400) + sechs(zu ? 55 : 63, 14, y, 17, zu ? 0 : 38, '#a07a20', '#ffd97a') + sechs(98, bis > 150 ? 46 : 32, y, 17, a);
  }
  const pfeile = (x, y) => `<path d="M${x} ${y - 30}v-14m-7 7l7 -8l7 8M${x} ${y + 30}v14m-7 -7l7 8l7 -8" fill="none" stroke="${GELB}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" class="nz"/>`;
  /** Ab dem ersten Dreh ist die Einstellung offen, auch wenn man mittendrin aufhört */
  const TEIL = 13; // so viele Bildpunkte dreht sich die Stange beim Kontern mit
  function spurdreh(o) {
    const { j, c } = o, jeep = !!c.starr, q = Achsen.sl(c), s = A.soll(c), v = A.werte(j).ev.slice(), z = A.ziel(s, 'ev'), Y = 208, dreh = [0, 0], zu = [1, 1]; let hand = -1, weg = 0, tipp = false, offen = false, mahn = false;
    const summe = () => A.passtSumme(c, 'ev', v), gut = () => (jeep ? summe() : [0, 1].every((i) => A.passt(c, 'ev', i, v[i])));
    const svg = rahmen('spurdreh', { titel: 'Spur einstellen', text: jeep ? 'Eine Stange verbindet beide Räder. Löse die gelbe Klemme mit einem Tipp und dreh die Stange: hinauf oder hinunter wischen.' : `Löse die gelbe Kontermutter mit einem Tipp und dreh die Spurstange: hinauf oder hinunter wischen. Die Lenkung sitzt bei diesem Auto ${q > 0 ? 'vor' : 'hinter'} der Achse.`, ...o, ab: () => { if (offen) { A.setz(j, 'ev', v); Spiel.save(); } o.ab(); } },
      `${grundbild('#c9cfca')}${schirm(48)}${zeile('ev', 4, 'su')}<g id="vo"></g><path d="M-40 162H340" stroke="${O}" stroke-width="1.400" opacity=".5"/><g id="st0"></g>${jeep ? '' : '<g transform="translate(300 0) scale(-1 1)" id="st1"></g><path d="M150 166V256" stroke="${O}" stroke-width="1.200" opacity=".35"/>'}<g id="pf">${jeep ? pfeile(121, Y) : pfeile(116, Y) + pfeile(184, Y)}</g>`, reihe(taste('Fertig')), '0 0 300 256');
    const mal = () => {
      zeigZeile(c, 'ev', v); farbe('#su', `gesamt ${A.grad(v[0] + v[1])}`, summe());
      const arm = [0, 1].map((i) => { const m = i ? -1 : 1, x = i ? 262 : 38, g = enge(v[i] * .26, -15, 15) * m, r = g / 57.296, ax = 14 * m, ay = -q * 25; return { x, g, m, X: x + ax * Math.cos(r) - ay * Math.sin(r), Y: 110 + ax * Math.sin(r) + ay * Math.cos(r) }; });
      const rohr = (d, b, f) => L(d, O, b + 3) + L(d, f, b), zy = 110 - q * 25;
      $('#vo').innerHTML = `${tx(150, 68, '▲ vorn', 14, '#5b6862')}${jeep ? rohr('M44 110H256', 13, '#69757b') + disc(196, 110, 17, '#69757b') + rohr(`M${f1(arm[0].X)} ${f1(arm[0].Y)}L${f1(arm[1].X)} ${f1(arm[1].Y)}`, 6, '#aab4b8') : arm.map((r) => rohr(`M${r.m > 0 ? 108 : 192} ${zy}L${f1(r.X)} ${f1(r.Y)}`, 5, '#aab4b8')).join('') + (Achsen.umlauf(c) ? rohr(`M108 ${zy}H192`, 6, '#8e999d') + disc(108, zy, 5, '#59656a') + disc(192, zy, 5, '#59656a') : rohr(`M108 ${zy}H192`, 14, '#a4adb2')) + tx(150, zy + (q > 0 ? 24 : -14), Achsen.umlauf(c) ? 'Lenkstange' : 'Lenkgetriebe', 13, '#5b6862')}${arm.map((r) => `<g transform="translate(${r.x} 110) rotate(${f1(r.g)})"><path d="M0 0L${14 * r.m} ${-q * 25}" stroke="${O}" stroke-width="11" stroke-linecap="round"/><path d="M0 0L${14 * r.m} ${-q * 25}" stroke="#737e83" stroke-width="8" stroke-linecap="round"/><rect x="-12" y="-31" width="24" height="62" rx="7" fill="#2a2f32" stroke="${O}" stroke-width="2"/>${[-22, -11, 0, 11, 22].map((y) => `<path d="M-12 ${y}h24" stroke="#15181a" stroke-width="1.800"/>`).join('')}</g><circle cx="${f1(r.X)}" cy="${f1(r.Y)}" r="4.500" fill="#8e999d" stroke="${O}" stroke-width="1.400"/>`).join('')}`;
      $('#st0').innerHTML = stange(Y, dreh[0], zu[0], jeep ? 262 : 142) + (jeep ? disc(276, Y, 17, '#59656a') + disc(276, Y, 7.500, '#8e999d', 1.400) : ''); if (!jeep) $('#st1').innerHTML = stange(Y, dreh[1], zu[1], 142);
    };
    /** px = so weit rollt die Stange nach oben */
    const roll = (i, px) => { const alt = Math.floor(dreh[i] / 60); dreh[i] += px / 17 * 57.3; if (Math.floor(dreh[i] / 60) !== alt) Ton.raste(); const d = -q * px * .29; if (jeep) { v[0] += d / 2; v[1] += d / 2; } else v[i] += d; mal(); };
    const mutter = (i) => {
      mahn = false; if (zu[i]) { zu[i] = 0; Ton.knarz(); mal(); if (!offen) sag(`${q > 0 ? 'Vor' : 'Hinter'} der Achse: Überleg, wohin das Rad schwenkt, wenn die Stange länger wird. Beim Festziehen dreht sie sich ein Stück mit.`); return; }
      let t = 0; zu[i] = 1; Ton.ratsche(); takt(svg, (dt) => { if (vorbei()) return false; const n = Math.min(1, t + dt * 4); roll(i, (n - t) * TEIL); t = n; return t < 1; });
    };
    mal(); finger(svg, {
      ab: (p) => { hand = vorbei() || p[1] < 164 ? -1 : jeep || p[0] < 150 ? 0 : 1; weg = 0; const x = hand > 0 ? 300 - p[0] : p[0]; tipp = hand >= 0 && x > 34 && x < 90; },
      zug: (p, d) => { if (vorbei() || hand < 0) return; weg += Math.hypot(...d); if (weg < 8) return; tipp = false; if (zu[hand]) { if (weg < 400) { weg = 400; Ton.nein(); sag('Die gelbe Mutter hält die Stange fest.', 'rot'); } return; } if (!offen) { offen = true; Spiel.spurOffen(j, 'ev'); at('#pf', { display: 'none' }); } roll(hand, -d[1]); },
      auf: () => { if (tipp && !vorbei()) mutter(hand); hand = -1; },
    });
    $('#gk').onclick = () => {
      if (vorbei()) return; const lose = [0, 1].filter((i) => !zu[i]); if (lose.length) { Ton.nein(); return sag(jeep ? 'Die Klemme ist noch lose.' : `${lose.length > 1 ? 'Beide Kontermuttern sind' : `Die Kontermutter ${lose[0] ? 'rechts' : 'links'} ist`} noch lose. So verstellt sich das beim Fahren von selbst.`, 'rot'); }
      if (!gut() && !mahn) { mahn = true; Ton.nein(); return sag('Da steht noch etwas auf Rot. Noch einmal lösen, oder wirklich so lassen?', 'rot'); }
      A.setz(j, 'ev', v); j.hand = o.key; schluss(0, gut() ? (jeep ? 'Die Summe stimmt. Wohin das Lenkrad zeigt, bestimmt hier die Schubstange.' : 'Beide Räder im Soll, und das Lenkrad steht dabei gerade.') : 'Festgezogen, wie es ist.');
    };
  }
  /** Schubstange einer Starrachse: Sie bestimmt nur, wie das Lenkrad steht */
  function schubdreh(o) {
    const { j, c } = o, n0 = (j.achse || {}).zahn || 0, l0 = A.werte(j).lenk, Y = 208; let l = l0, a = 0, zu = 1, hand = false, weg = 0, tipp = false, offen = false, mahn = false; const merk = () => A.setz(j, 'lenk', n0 + l0 - l);
    const svg = rahmen('schubdreh', { titel: 'Lenkrad gerade stellen', text: 'Die Räder stehen gerade. Löse die gelbe Klemme mit einem Tipp und dreh die Hülse der Schubstange, bis auch das Lenkrad gerade steht.', ...o, ab: () => { if (offen) { merk(); Spiel.save(); } o.ab(); } },
      `${grundbild('#59656a')}<path d="M-40 -4H340V96Q230 116 150 108T-40 122Z" fill="#3f494e"/><g id="lr"></g><g id="lz"></g><rect x="-40" y="162" width="380" height="104" fill="#c9cfca"/><path d="M-40 162H340" stroke="${O}" stroke-width="1.600"/><g id="st0"></g><g id="pf">${pfeile(121, Y)}</g>`, reihe(taste('Fertig')), '0 0 300 256');
    const mal = () => { $('#lr').innerHTML = `<g transform="translate(150 80) rotate(${f1(l)}) translate(-104 -92)">${teil('lenkung.lenkrad').d(c, j)}</g>`; $('#lz').innerHTML = `<rect x="6" y="6" width="76" height="28" rx="7" fill="#182628"/>${tx(44, 26, Math.abs(l) < .5 ? '0°' : `${Math.abs(Math.round(l))}° ${l > 0 ? 're' : 'li'}`, 19, Math.abs(l) < 2.5 ? '#8fe0a0' : ROT)}`; $('#st0').innerHTML = stange(Y, a, zu, 262) + disc(276, Y, 17, '#59656a') + disc(276, Y, 7.500, '#8e999d', 1.400); };
    const roll = (px) => { const alt = Math.floor(a / 60); a += px / 17 * 57.3; if (Math.floor(a / 60) !== alt) Ton.raste(); l += px * .11; mal(); };
    mal(); finger(svg, {
      ab: (p) => { hand = !vorbei() && p[1] > 164; weg = 0; tipp = hand && p[0] > 34 && p[0] < 90; },
      zug: (p, d) => { if (vorbei() || !hand) return; weg += Math.hypot(...d); if (weg < 8) return; tipp = false; if (zu) { if (weg < 400) { weg = 400; Ton.nein(); sag('Die gelbe Klemme hält die Hülse fest.', 'rot'); } return; } offen = true; at('#pf', { display: 'none' }); roll(-d[1]); },
      auf: () => { if (!tipp || vorbei()) return; mahn = false; if (zu) { zu = 0; Ton.knarz(); return mal(); } let t = 0; zu = 1; Ton.ratsche(); takt(svg, (dt) => { if (vorbei()) return false; const n = Math.min(1, t + dt * 4); roll((n - t) * TEIL); t = n; return t < 1; }); },
    });
    $('#gk').onclick = () => {
      if (vorbei()) return; if (!zu) { Ton.nein(); return sag('Die Klemme ist noch lose.', 'rot'); } const gut = Math.abs(l) < 2.5; if (!gut && !mahn) { mahn = true; Ton.nein(); return sag('Es steht noch schief. Noch einmal lösen, oder wirklich so lassen?', 'rot'); }
      merk(); j.hand = o.key; schluss(0, gut ? 'Geradeaus heißt jetzt auch für das Lenkrad geradeaus.' : 'Festgezogen, wie es ist.');
    };
  }

  // ---------- Handgriff: Sturz, Nachlauf und Spur hinten verstellen ----------
  /** Exzenter: Die Scheibe steckt zwischen zwei Rippen. Dreht man sie, wandert die Schraube in ihrem Langloch, und mit ihr der Lenker. */
  function exzenter(x, y, r, a, s) {
    const u = a / 57.296, bx = x + r * .34 * Math.sin(u), by = y - r * .34 * Math.cos(u) * .5, ende = s ? 340 : -40, gx = x + (r + 27) * Math.sin(u), gy = y - (r + 27) * Math.cos(u);
    return `<path d="M${f1(bx)} ${f1(by)}H${ende}" stroke="${O}" stroke-width="${f1(r * .62 + 3)}" stroke-linecap="round"/><path d="M${f1(bx)} ${f1(by)}H${ende}" stroke="#8d989d" stroke-width="${f1(r * .62)}" stroke-linecap="round"/>${box(x - r - 9, y - r - 3, 8, 2 * r + 6, 2, '#59656a') + box(x + r + 1, y - r - 3, 8, 2 * r + 6, 2, '#59656a') + disc(x, y, r, '#dfe5e7')}<g transform="translate(${x} ${y})">${Array.from({ length: 13 }, (_, i) => `<path d="M0 ${-r + 1}v${i % 3 ? 3 : 6}" stroke="${O}" stroke-width="1.200" transform="rotate(${(i - 6) * 15})"/>`).join('')}</g><circle cx="${f1(bx)}" cy="${f1(by)}" r="${f1(r * .5)}" fill="#c9a24a" stroke="${O}" stroke-width="1.400"/><path d="M${f1(bx)} ${f1(by)}L${f1(gx)} ${f1(gy)}" stroke="${O}" stroke-width="13" stroke-linecap="round"/><path d="M${f1(bx)} ${f1(by)}L${f1(gx)} ${f1(gy)}" stroke="${BLAU}" stroke-width="9.500" stroke-linecap="round"/>${disc(+f1(bx), +f1(by), r * .3, STAHL)}<circle cx="${f1(gx)}" cy="${f1(gy)}" r="8" fill="${GELB}" stroke="${O}" stroke-width="1.600"/>`;
  }
  const muttern = (x, y, r = 7) => `<path d="M${Array.from({ length: 6 }, (_, i) => `${f1(x + r * Math.cos(i * 1.0472))} ${f1(y + r * Math.sin(i * 1.0472))}`).join('L')}Z" fill="#d5dbdd" stroke="${O}" stroke-width="1.400"/>`;
  /** Federbeindom von oben: Das Stützlager lässt sich in drei Langlöchern verschieben */
  const dom = (x, y, p) => `${disc(x, y, 58, '#9fb0a6') + disc(x, y, 50, '#8a9c91', 1.200)}${[[0, -34], [-30, 18], [30, 18]].map(([a, b]) => `<rect x="${x + a - 17}" y="${y + b - 6}" width="34" height="12" rx="6" fill="#2b3236" stroke="${O}" stroke-width="1.400"/>`).join('')}<g transform="translate(${f1(p * 11)} 0)">${disc(x, y, 21, '#59656a') + disc(x, y, 12, '#2b3236', 1.200) + disc(x, y, 6, '#d5dbdd', 1.400)}${[[0, -34], [-30, 18], [30, 18]].map(([a, b]) => muttern(x + a, y + b)).join('')}</g>`;
  /** Federbein von vorn: Zwei Schrauben halten es am Achsschenkel, eine davon hat Spiel. g = Neigung vom Rad */
  const bein = (x, y, g, m) => `<path d="M${x + m * 30} ${y - 66}V${y - 10}" stroke="${O}" stroke-width="25" stroke-linecap="butt"/><path d="M${x + m * 30} ${y - 66}V${y - 10}" stroke="#4b575c" stroke-width="22"/><path d="M${x + m * 30 - 13} ${y - 40}h26" stroke="#2b3236" stroke-width="4"/><g transform="rotate(${f1(g)} ${x + m * 26} ${y + 14})"><rect x="${x - m * 22 - 14}" y="${y - 58}" width="28" height="112" rx="8" fill="#2a2f32" stroke="${O}" stroke-width="2"/>${[-8, 0, 8].map((d) => `<path d="M${x - m * 22 + d} ${y - 54}v104" stroke="#15181a" stroke-width="2.200"/>`).join('')}<path d="M${x - m * 8} ${y - 12}h${m * 22}l${m * 6} -6h${m * 14}v46h${-m * 16}l${-m * 6} -12h${-m * 20}Z" fill="#8a959a" stroke="${O}" stroke-width="1.600"/></g>${muttern(x + m * 28, y - 6, 8) + muttern(x + m * 28, y + 16, 8)}`;
  /** Achsträger von unten: Seine vier Schrauben haben Luft in den Löchern */
  const traeger = (p, sv) => `${[[24, sv[0], 1], [276, sv[1], -1]].map(([x, v, m]) => `<g transform="rotate(${f1(enge(-v * .11, -11, 11) * m)} ${x} 236)"><rect x="${x - 13}" y="142" width="26" height="94" rx="7" fill="#2a2f32" stroke="${O}" stroke-width="2"/>${[-7, 0, 7].map((q) => `<path d="M${x + q} 146v86" stroke="#15181a" stroke-width="2"/>`).join('')}</g>`).join('')}<g transform="translate(${f1(p * 13)} 0)">${P('M58 176Q58 164 72 164H124L138 174H162L176 164H228Q242 164 242 176V222Q242 234 228 234H176L162 224H138L124 234H72Q58 234 58 222Z', '#69757b') + P('M136 184H164V214H136Z', '#39434a', 1.200)}${[[76, 180], [224, 180], [76, 218], [224, 218]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="13" fill="#2b3236" stroke="${O}" stroke-width="1.400"/>`).join('')}</g>${[[76, 180], [224, 180], [76, 218], [224, 218]].map(([x, y]) => muttern(x, y, 7.500)).join('')}<path d="M${f1(150 + p * 13)} 194L${f1(150 + p * 30)} 126" stroke="${O}" stroke-width="11" stroke-linecap="round"/><path d="M${f1(150 + p * 13)} 194L${f1(150 + p * 30)} 126" stroke="${BLAU}" stroke-width="8" stroke-linecap="round"/><circle cx="${f1(150 + p * 30)}" cy="126" r="9.500" fill="${GELB}" stroke="${O}" stroke-width="1.600"/>`;
  /** Schraube mit Nut: Je nachdem, wie herum sie steckt, sitzt das Lager weiter innen oder außen. n = -2 bis 2 */
  const nut = (x, y, n, name) => `${tx(x, y - 30, name, 14, '#3f4c46')}<path d="M${x - 47} ${y}l11 -9v18ZM${x + 47} ${y}l-11 -9v18Z" fill="${GELB}" stroke="${O}" stroke-width="1.600" stroke-linejoin="round"/><rect x="${x - 27}" y="${y - 24}" width="54" height="48" rx="7" fill="#69757b" stroke="${O}" stroke-width="1.600"/><g transform="translate(${n * 4.500} 0)">${disc(x, y, 19, '#8d989d') + disc(x, y, 14.500, '#23292c', 1)}</g>${muttern(x, y, 8.500)}<path d="M${x - 3} ${y - 7}h6v5h-6Z" fill="${O}"/>${[-2, -1, 0, 1, 2].map((i) => `<circle cx="${x + i * 8}" cy="${y + 32}" r="2.600" fill="${i === n ? GELB : '#8d9691'}" stroke="${O}" stroke-width="1"/>`).join('')}`;
  /** Lagerbock vom Längslenker, von unten: Drei Schrauben in Langlöchern. m = 1: außen liegt links. p = verschoben, plus = nach außen */
  const bock = (x, y, p, m) => { const q = x - m * p * 12, S = [[-24, -30], [24, -30], [0, 2]]; return `<path d="M${f1(q)} ${y + 24}L${x + m * 4} ${y + 78}" stroke="${O}" stroke-width="27" stroke-linecap="round"/><path d="M${f1(q)} ${y + 24}L${x + m * 4} ${y + 78}" stroke="#47545a" stroke-width="24" stroke-linecap="round"/><g transform="translate(${f1(-m * p * 12)} 0)">${P(`M${x - 45} ${y - 46}H${x + 45}V${y - 14}L${x + 22} ${y + 14}V${y + 36}H${x - 22}V${y + 14}L${x - 45} ${y - 14}Z`, '#8a959a')}${S.map(([a, b]) => `<rect x="${x + a - 20}" y="${y + b - 6}" width="40" height="12" rx="6" fill="#2b3236" stroke="${O}" stroke-width="1.400"/>`).join('')}${disc(x, y + 24, 15, '#59656a') + disc(x, y + 24, 7, '#c3cbce', 1.200)}</g>${S.map(([a, b]) => muttern(x + a, y + b)).join('')}`; };
  /** Federstrebe von außen: Das Achsrohr dahinter hängt mit drei Schrauben in Langlöchern. m = 1: vorn liegt links. p = verschoben, plus = nach hinten */
  const strebe = (x, y, p, m) => { const q = m * p * 12, S = [[-20, -14], [20, -14], [0, 18]]; return `<g transform="translate(${f1(q)} 0)">${disc(x, y, 40, '#47545a') + disc(x, y, 33, '#59656a', 1)}</g>` + P(`M${x - m * 66} ${y - 20}L${x + m * 34} ${y - 27}Q${x + m * 44} ${y - 26} ${x + m * 44} ${y - 14}V${y + 18}Q${x + m * 42} ${y + 32} ${x + m * 30} ${y + 32}L${x - m * 66} ${y + 14}Z`, '#8a959a') + S.map(([a, b]) => `<rect x="${x + a - 20}" y="${y + b - 6}" width="40" height="12" rx="6" fill="#2b3236" stroke="${O}" stroke-width="1.400"/>`).join('') + `<g transform="translate(${f1(q)} 0)">${S.map(([a, b]) => muttern(x + a, y + b)).join('')}</g>`; };
  const KOPPEL = { sturz: .5, hsturz: .35 }, HAUPT = { sturz: 'sv', hsturz: 'sh', hspur: 'eh' };
  const ERKLAERT = {
    exz: 'Dreh den Exzenter am blauen Schlüssel. Er schiebt den Lenker hin und her, in der Mitte schnell, am Rand kaum noch.',
    exz2: 'Vorn und hinten am Lenker sitzt je ein Exzenter. Beide in dieselbe Richtung ändern den Sturz, gegeneinander den Nachlauf.',
    dom: 'Die drei Muttern oben am Dom sind gelöst. Schieb das Stützlager mit dem Finger nach innen oder außen, das kippt das Rad.',
    bein: 'Die Schrauben zwischen Federbein und Achsschenkel sind gelöst. Kipp das Rad mit dem Finger, bis der Sturz passt.',
    beinexz: 'Die obere Schraube zwischen Federbein und Achsschenkel ist ein Exzenter. Beide sind gelöst: Kipp das Rad mit dem Finger, bis der Sturz passt. Ein Strich am Schraubenkopf sind 10 Winkelminuten.',
    nut: 'Die Schrauben haben eine Nut. Je nachdem, wie sie steckt, sitzt das Lager weiter innen oder außen. Tipp auf die Pfeile.',
    bock: 'Die Schrauben vom Lagerbock sind gelöst, ihre Löcher sind lang. Schieb den Bock mit dem Finger nach innen oder außen, dann schwenkt der Längslenker und mit ihm das Rad.',
    buchse: 'Um den Zapfen vom oberen Traggelenk sitzt eine Buchse, deren Loch nicht in der Mitte liegt. Dreh sie am blauen Schlüssel, das kippt das Rad. In der Mitte ändert sich viel, am Rand kaum noch etwas.',
    strebe: 'Du schaust von außen auf die Federstrebe. Die drei Schrauben zum Achsrohr sind gelöst, ihre Löcher sind lang. Schieb das Achsrohr mit dem Finger nach vorn oder hinten, dann schwenkt das Rad mit.',
    traeger: 'Die vier Schrauben haben etwas Luft. Schieb den Träger mit dem Hebel: Was links weggeht, kommt rechts dazu.',
  };
  function stellen(o) {
    const { j, c, arbeit } = o, s = A.soll(c), H = HAUPT[arbeit], ks = A.ARBEIT[arbeit].setzt.filter((k) => A.geht(c, k)), mitk = c.starr ? '' : A.ARBEIT[arbeit].nimmt || '', erst = ks.includes(H) ? H : ks[0], wie = s.wie[erst], art = wie === 'buchse' ? 'exz' : wie === 'exz' && ks.length > 1 ? 'exz2' : wie;
    const w = A.werte(j), v = Object.fromEntries([...ks, ...(mitk ? [mitk] : [])].map((k) => [k, w[k].slice()])), zeilen = Object.keys(v), y0 = zeilen.length * 42 + 6, hoch = Math.max(256, y0 + ({ exz: 184, exz2: 196, nut: 170 }[art] || 162)), r = A.wuerfel(`${j.fin}${arbeit}`), sl = arbeit === 'sturz' ? Achsen.sl(c) : c.id === 'a4' ? -1 : 1; r();
    const fehlt = (k, i) => A.ziel(s, k)[i] - w[k][i], spanne = (k, i, min) => Math.max(min, Math.abs(fehlt(k, i)) * 1.25 + 25);
    /** Womit ein Griff anfängt, von -1 bis 1: zufällig, aber so, dass er das Soll noch erreicht. d = so weit ist es bis dorthin */
    const anfang = (d, q) => enge(q, -.92 - Math.min(0, d), .92 - Math.max(0, d)), winkel = (x) => Math.asin(x) * 57.296;
    /* griffe: x, y Mitte, i Seite, a Stellung (Winkel in Grad, Weg von -1 bis 1 oder Kerbe) */
    let griffe = [], hand = null, offen = false, mahn = false, rechne;
    if (art === 'exz') {
      const k = erst, R = [0, 1].map((i) => spanne(k, i, k === 'eh' ? 34 : 62)); griffe = [0, 1].map((i) => ({ i, x: i ? 225 : 75, y: y0 + 100, r: 40, a: winkel(anfang(fehlt(k, i) / R[i], r() * .7)) })); const M = griffe.map((g, i) => w[k][i] - R[i] * Math.sin(g.a / 57.296)); rechne = () => griffe.forEach((g, i) => { v[k][i] = M[i] + R[i] * Math.sin(g.a / 57.296); });
    } else if (art === 'exz2') {
      const R = [0, 1].map((i) => Math.max(80, (Math.abs(fehlt('sv', i)) + Math.abs(fehlt('nl', i))) * 1.25 + 25));
      griffe = [0, 1].flatMap((i) => [0, 1].map((h) => ({ i, h, x: i ? 226 : 74, y: y0 + 54 + h * 92, r: 23, a: winkel(anfang((fehlt('sv', i) + (h ? -1 : 1) * fehlt('nl', i)) / R[i], r() * .53)) }))); const sn = (g) => Math.sin(g.a / 57.296), teile2 = (i) => { const [a, b] = griffe.filter((g) => g.i === i).map(sn); return [(a + b) / 2, (a - b) / 2]; }, M = [0, 1].map((i) => { const [p, q] = teile2(i); return [w.sv[i] - R[i] * p, w.nl[i] - R[i] * q]; });
      rechne = () => [0, 1].forEach((i) => { const [p, q] = teile2(i); v.sv[i] = M[i][0] + R[i] * p; v.nl[i] = M[i][1] + R[i] * q; });
    } else if (art === 'nut') {
      griffe = [0, 1].flatMap((i) => [0, 1].map((h) => ({ i, h, x: i ? 226 : 74, y: y0 + 46 + h * 80, a: 0 }))); rechne = () => [0, 1].forEach((i) => { const [a, b] = griffe.filter((g) => g.i === i).map((g) => g.a); v.sv[i] = w.sv[i] + 18 * a + 3 * b; if (v.nl) v.nl[i] = w.nl[i] + 20 * b + 3 * a; });
    } else if (art === 'traeger') {
      griffe = [{ i: 0, x: 150, y: 200, a: r() * .3 }]; const R = Math.max(60, Math.abs(w.sv[1] - w.sv[0]) * .8 + 20), M = griffe[0].a; rechne = () => { const d = (griffe[0].a - M) * R; v.sv[0] = w.sv[0] + d; v.sv[1] = w.sv[1] - d; };
    } else {
      // Lagerbock: Rückt das vordere Lager nach außen, zeigt das Rad vorn weiter nach außen. Das ist weniger Vorspur, darum das Minus.
      const k = erst, m = k === 'eh' ? -1 : 1, R = [0, 1].map((i) => spanne(k, i, k === 'eh' ? 34 : 60)); griffe = [0, 1].map((i) => ({ i, x: i ? 225 : 75, y: y0 + (/bock|strebe/.test(art) ? 74 : 82), a: anfang(m * fehlt(k, i) / R[i], r() * .4) })); const M = griffe.map((g, i) => w[k][i] - m * R[i] * g.a); rechne = () => griffe.forEach((g, i) => { v[k][i] = M[i] + m * R[i] * g.a; });
    }
    const gut = (k) => [0, 1].every((i) => A.passt(c, k, i, v[k][i])) && (!/^(sv|nl)$/.test(k) || A.ungleich(c, k, v[k]) <= A.UNGLEICH) && (k !== 'eh' || Math.abs(v.eh[0] - v.eh[1]) / 2 <= s.fahr), alles = () => ks.every(gut);
    const merk = () => { ks.forEach((k) => A.setz(j, k, v[k])); if (mitk) A.setz(j, mitk, v[mitk]); };
    const ab = () => { if (offen) { merk(); ks.concat(mitk || []).filter((k) => /^e/.test(k) && !gut(k)).forEach((k) => Spiel.spurOffen(j, k)); Spiel.achsstand(j); Spiel.save(); } o.ab(); };
    const svg = rahmen('stellen', { titel: { sturz: ks.includes('sv') ? 'Sturz vorn einstellen' : 'Nachlauf einstellen', hsturz: 'Sturz hinten einstellen', hspur: 'Spur hinten einstellen' }[arbeit], text: c.starr ? 'An beiden unteren Längslenkern sitzt ein Exzenter. Er kippt die ganze Achse, darum müssen links und rechts gleich stehen.' : ERKLAERT[wie === 'bein' && c.id === 'forester' ? 'beinexz' : wie === 'buchse' ? wie : art], ...o, ab },
      `<rect x="-40" y="-4" width="380" height="${hoch + 8}" fill="#c9cfca"/>${schirm(y0 - 4)}${zeilen.map((k, n) => zeile(k, n * 42 + 3, k === 'eh' ? 'fa' : '')).join('')}<g id="gz"></g>`, reihe(taste('Festziehen')), `0 0 300 ${hoch}`);
    const mal = () => {
      zeilen.forEach((k) => zeigZeile(c, k, v[k])); if (v.eh) { const f = (v.eh[0] - v.eh[1]) / 2; farbe('#fa', `Fahrachse ${A.grad(f)}`, Math.abs(f) <= s.fahr); }
      const kopf = tx(75, y0 + 14, 'links', 14, '#5b6862') + tx(225, y0 + 14, 'rechts', 14, '#5b6862'), strich = `<path d="M150 ${y0 + 6}V${hoch - 6}" stroke="${O}" stroke-width="1.200" opacity=".35"/>`;
      $('#gz').innerHTML = art === 'traeger' ? kopf + traeger(griffe[0].a, v.sv) : strich + (art === 'nut' || art === 'exz2' ? '' : kopf) + griffe.map((g) => (art === 'exz' ? exzenter(g.x, g.y, g.r, g.a, g.i) : art === 'exz2' ? tx(g.i ? 288 : 12, g.y - 32, g.h ? 'hinten' : 'vorn', 14, '#3f4c46', g.i ? 'end' : 'start') + exzenter(g.x, g.y, g.r, g.a, g.i) : art === 'nut' ? nut(g.x, g.y, g.a, g.h ? 'Zugstrebe' : 'Querlenker') : art === 'dom' ? dom(g.x, g.y + 4, g.a) + tx(g.x + (g.i ? 1 : -1) * 48, g.y + 74, 'außen', 13, '#5b6862') + tx(g.x - (g.i ? 1 : -1) * 48, g.y + 74, 'innen', 13, '#5b6862') : art === 'strebe' ? strebe(g.x, g.y, g.a, g.i ? -1 : 1) + tx(g.x + (g.i ? 1 : -1) * 48, g.y + 74, 'vorn', 13, '#5b6862') + tx(g.x - (g.i ? 1 : -1) * 48, g.y + 74, 'hinten', 13, '#5b6862') : art === 'bock' ? bock(g.x, g.y, g.a, g.i ? -1 : 1) + tx(g.x + (g.i ? 1 : -1) * 48, g.y + 74, 'außen', 13, '#5b6862') + tx(g.x - (g.i ? 1 : -1) * 48, g.y + 74, 'innen', 13, '#5b6862') : bein(g.x, g.y, enge(v.sv[g.i] * .11, -11, 11) * (g.i ? 1 : -1), g.i ? -1 : 1))).join('');
    };
    const neu = () => { if (!offen) offen = true; mahn = false; rechne(); if (mitk) [0, 1].forEach((i) => { v[mitk][i] = w[mitk][i] + KOPPEL[arbeit] * sl * (v[H][i] - w[H][i]); }); mal(); };
    mal(); let last = 0;
    finger(svg, {
      ab: (p) => {
        if (vorbei() || p[1] < y0) { hand = null; return; } hand = griffe.reduce((b, g) => (!b || Math.hypot(g.x - p[0], g.y - p[1]) < Math.hypot(b.x - p[0], b.y - p[1]) ? g : b), null);
        if (art === 'nut') { hand.a = enge(hand.a + (p[0] > hand.x ? 1 : -1), -2, 2); Ton.raste(); neu(); hand = null; } else if (/^exz/.test(art)) last = Math.atan2(p[0] - hand.x, hand.y - p[1]) * 57.296;
      },
      zug: (p, d) => {
        if (vorbei() || !hand) return;
        if (/^exz/.test(art)) { if (Math.hypot(p[0] - hand.x, p[1] - hand.y) < 12) return; const n = Math.atan2(p[0] - hand.x, hand.y - p[1]) * 57.296, q = ((n - last + 540) % 360) - 180; last = n; hand.a += q; if (Math.random() < .07) Ton.knarz(); } else {
          // Nach außen kippt das Rad oben weg, der Sturz wird positiver. Links ist außen links, rechts ist außen rechts.
          const m = art === 'traeger' ? -1 : (hand.i ? 1 : -1) * (art === 'strebe' ? -1 : 1); hand.a = enge(hand.a + d[0] / 74 * m, -1, 1); if (Math.random() < .05) Ton.knarz();
        }
        neu();
      },
      auf: () => { hand = null; },
    });
    $('#gk').onclick = () => {
      if (vorbei()) return; Ton.ratsche(); if (/^exz/.test(art) && !mahn) { griffe.forEach((g) => { g.a += 2.5; }); rechne(); if (mitk) neu(); mal(); } // die Scheibe dreht sich beim Festziehen ein Stück mit
      if (!alles() && !mahn) { mahn = true; Ton.nein(); const l = ks.filter((k) => !gut(k)).map((k) => (k === 'eh' && [0, 1].every((i) => A.passt(c, k, i, v[k][i])) ? 'die Fahrachse' : `der ${NAMEN[k]}`.replace('der Spur', 'die Spur'))); return sag(`Fest. ${satz(l.join(' und '))} ist aber noch nicht im Soll. Noch einmal lösen und weiterdrehen, oder so lassen?`, 'rot'); }
      merk(); j.hand = o.key; schluss(0, alles() ? 'Im Soll und festgezogen.' : 'Festgezogen, wie es ist.');
    };
  }

  // ---------- Handgriff: Keilscheiben hinter dem Achszapfen ----------
  function keilwahl(o) {
    const { j, c } = o, s = A.soll(c), w = A.werte(j), n = [{ sh: 0, eh: 0 }, { sh: 0, eh: 0 }]; let mahn = false;
    /* Dick oben drückt das Rad oben nach außen: Sturz mehr plus. Dick vorn drückt es vorn nach außen: mehr Nachspur. */
    const wertv = (i) => ({ sh: w.sh[i] + A.KEIL * n[i].sh, eh: w.eh[i] + A.KEIL * n[i].eh }), v = () => ({ sh: [wertv(0).sh, wertv(1).sh], eh: [wertv(0).eh, wertv(1).eh] }), X = [72, 228], Y = 178;
    const gut = () => { const q = v(); return ['sh', 'eh'].every((k) => [0, 1].every((i) => A.passt(c, k, i, q[k][i]))) && Math.abs(q.eh[0] - q.eh[1]) / 2 <= s.fahr; };
    const svg = rahmen('keilwahl', { titel: 'Keilscheiben aussuchen', text: 'Du schaust von außen auf die Platte, an der der Achszapfen sitzt. Tipp an den Rand, an dem die Scheibe dicker sein soll. Oben stehen die Werte, die nach dem Einbau herauskommen.', ...o },
      `<rect x="-40" y="-4" width="380" height="290" fill="#c9cfca"/>${schirm(88)}${zeile('eh', 4, 'fa')}${zeile('sh', 46)}<path d="M150 98V256" stroke="${O}" stroke-width="1.200" opacity=".35"/><g id="kp"></g>`, reihe(taste('Einbauen')), '0 0 300 262');
    const mal = () => {
      const q = v(); ['eh', 'sh'].forEach((k) => zeigZeile(c, k, q[k])); const f = (q.eh[0] - q.eh[1]) / 2; farbe('#fa', `Fahrachse ${A.grad(f)}`, Math.abs(f) <= s.fahr);
      const kante = (x, y, qx, qy, an, t) => { const b = 7 + an * 5, l = 62, r = qx ? [x + qx * 38 - (qx < 0 ? b : 0), y - l / 2, b, l] : [x - l / 2, y + qy * 38 - (qy < 0 ? b : 0), l, b]; return `<rect x="${r[0]}" y="${r[1]}" width="${r[2]}" height="${r[3]}" rx="2.500" fill="${an ? GELB : '#dfe5e7'}" stroke="${O}" stroke-width="1.600"/>${qx ? tx(x + qx * 57, y - 38, t, 13, '#3f4c46') : tx(x, y + (qy < 0 ? -57 : 69), t, 13, '#3f4c46')}`; };
      $('#kp').innerHTML = [0, 1].map((i) => { const x = X[i], vq = i ? 1 : -1, m = n[i]; return `${tx(i ? 294 : 6, 108, i ? 'rechts' : 'links', 14, '#5b6862', i ? 'end' : 'start')}${disc(x, Y, 34, '#8a959a') + disc(x, Y, 16, STAHL) + disc(x, Y, 6, O, 0)}${[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => muttern(x + a * 21, Y + b * 21, 4.500)).join('')}${kante(x, Y, 0, -1, Math.max(0, m.sh), 'oben')}${kante(x, Y, 0, 1, Math.max(0, -m.sh), 'unten')}${kante(x, Y, vq, 0, Math.max(0, -m.eh), 'vorn')}${kante(x, Y, -vq, 0, Math.max(0, m.eh), 'hinten')}`; }).join('');
    };
    mal(); finger(svg, { ab: (p) => {
      if (vorbei() || p[1] < 96) return; const i = p[0] < 150 ? 0 : 1, x = p[0] - X[i], y = p[1] - Y; if (Math.hypot(x, y) < 14) return; mahn = false; Ton.raste();
      if (Math.abs(y) > Math.abs(x)) n[i].sh = enge(n[i].sh + (y < 0 ? 1 : -1), -3, 3); else n[i].eh = enge(n[i].eh + ((x > 0) === (i > 0) ? -1 : 1), -3, 3); mal();
    } });
    $('#gk').onclick = () => {
      if (vorbei()) return; if (!gut() && !mahn) { mahn = true; Ton.nein(); return sag('Da bleibt etwas auf Rot. Andere Scheiben, oder wirklich so einbauen?', 'rot'); }
      const q = v(); ['eh', 'sh'].forEach((k) => A.setz(j, k, q[k])); j.hand = o.key; Ton.klong(); schluss(0, gut() ? 'Zwischen Zapfen und Achse steckt jetzt die richtige Scheibe.' : 'Sie stecken drin. Ob das hilft, zeigt die Messung.');
    };
  }

  // ---------- Handgriff: Lenkrad auf der Verzahnung versetzen ----------
  const cockpit = '<rect x="-40" y="-4" width="380" height="280" fill="#59656a"/><path d="M-40 30Q60 8 170 16T340 28V120Q300 136 230 132L200 154H-40Z" fill="#3f494e" stroke="#23282b" stroke-width="1.600"/>';
  /** Lenkrad so groß wie möglich, a = Grad nach rechts */
  const rad = (c, j, a, x = 150, y = 132, g = 1.5) => `<g transform="translate(${x} ${y}) rotate(${f1(a)}) scale(${g}) translate(-104 -92)">${teil('lenkung.lenkrad').d(c, j)}</g>`;
  /** Wasserwaage quer über dem Lenkrad */
  const waage = (a, y = 18) => `<g transform="rotate(${f1(a)} 150 132)"><rect x="108" y="${y}" width="84" height="20" rx="9" fill="#e2b33a" stroke="${O}" stroke-width="1.800"/><rect x="122" y="${y + 4}" width="56" height="12" rx="6" fill="#cfe58e" stroke="${O}" stroke-width="1.200"/><path d="M141 ${y + 4}v12M159 ${y + 4}v12" stroke="${O}" stroke-width="1.600"/><ellipse cx="${f1(150 - enge(a * 1.6, -19, 19))}" cy="${y + 10}" rx="7.500" ry="4.500" fill="#f8f9f4" stroke="#6d7d3a" stroke-width="1.200"/></g>`;
  function zahnsetz(o) {
    const { j, c } = o, n0 = (j.achse || {}).zahn || 0, l0 = A.werte(j).lenk; let n = 0, rest = 0;
    const svg = rahmen('zahnsetz', { titel: 'Lenkrad versetzen', text: `Die Vorderräder zeigen geradeaus. Dreh das Lenkrad auf der Verzahnung mit dem Finger, bis die Wasserwaage passt. Ein Zahn sind ${A.ZAHN} Grad.`, ...o }, `${cockpit}<g id="lr"></g>`, reihe(taste('Aufstecken')), '0 0 300 256');
    const mal = () => { const a = l0 + n * A.ZAHN; $('#lr').innerHTML = `<g transform="rotate(${f1(a)} 150 132)"></g>${rad(c, j, a)}${waage(a)}`; }; mal(); let last = 0;
    const richtung = (p) => Math.atan2(p[0] - 150, 132 - p[1]) * 57.296;
    finger(svg, { ab: (p) => { last = richtung(p); }, zug: (p) => { if (vorbei()) return; const a = richtung(p), d = ((a - last + 540) % 360) - 180; last = a; rest += d; while (Math.abs(rest) >= A.ZAHN * .8) { const s = Math.sign(rest); n = enge(n + s, -9, 9); rest -= s * A.ZAHN; Ton.raste(); brumm(12); } mal(); } });
    $('#gk').onclick = () => { if (vorbei()) return; A.setz(j, 'lenk', n0 - n * A.ZAHN); j.hand = o.key; Ton.klong(); schluss(0, Math.abs(l0 + n * A.ZAHN) < 5 ? 'Es steht gerade. Die neue Mutter kommt mit Drehmoment drauf.' : 'Es steckt. Gerade steht es so nicht.'); };
  }

  // ---------- Prüfung: Lenkung genau zwischen die Anschläge stellen ----------
  function mitte(o) {
    const { j, c } = o, r = A.wuerfel(`${j.fin}l`), voll = 1000 + Math.round(r() * 6) * 20, schief = -A.versatz(j), F = 2; // Lenkrad dreht doppelt so weit wie der Finger
    let a = rnd(-60, 60), phase = 0, zahl = 0, f = 0; const halb = voll / 2, u = (x) => `${(x / 360).toFixed(2).replace('.', ',')} Umdrehungen`;
    const T = ['Dreh das Lenkrad mit Kreisen ganz nach links, bis zum Anschlag.', 'Jetzt ganz nach rechts. Das Zählwerk läuft mit.', 'Und genau die Hälfte zurück. Dann steht die Lenkung in der Mitte, egal wie das Lenkrad aussieht.'];
    const svg = rahmen('mitte', { titel: 'Lenkung in die Mitte stellen', ...o, text: T[0] }, `${cockpit}<g id="lr"></g><rect x="66" y="4" width="168" height="30" rx="8" fill="#182628"/>${tx(150, 25, '', 18, '#dfe9e4', 'middle', 'id="uz"')}`, reihe(taste('Ablesen')), '0 0 300 256'); $('#gk').disabled = true;
    const mal = () => { $('#lr').innerHTML = rad(c, j, a + schief, 150, 142, 1.4); $('#uz').textContent = phase ? u(zahl) : 'noch nicht gezählt'; }; mal();
    const an = () => { Ton.klong(); brumm(50); };
    const kr = kreisen((d) => {
      const alt = a; a = enge(a + d * F, -halb, halb); if (phase === 1) zahl = a + halb; else if (phase === 2) zahl = Math.abs(halb - a); if (Math.floor(a / 90) !== Math.floor(alt / 90)) Ton.raste();
      if (!phase && a <= -halb) { phase = 1; an(); sag(T[1]); } else if (phase === 1 && a >= halb) { phase = 2; an(); zahl = 0; $('#gk').disabled = false; sag(`Von Anschlag zu Anschlag sind es ${u(voll)}. ${T[2]}`); } mal();
    });
    finger(svg, { ab: kr.ab, zug: (p) => { if (!vorbei()) kr.zug(p); } });
    $('#gk').onclick = () => { if (vorbei() || phase < 2) return; if (Math.abs(a) > 22) { f++; Ton.nein(); return sag(`Du bist ${u(zahl)} zurück. Die Hälfte von ${(voll / 360).toFixed(2).replace('.', ',')} ist etwas anderes.`, 'rot'); } o.erg = Math.abs(schief) < 3 ? 'Genau in der Mitte zwischen den Anschlägen steht das Lenkrad gerade.' : `Genau in der Mitte zwischen den Anschlägen steht das Lenkrad ${A.lenkrad(Math.round(schief))}.`; schluss(f > 1 ? 1 : 0, 'Abgelesen.'); };
  }

  // ---------- Handgriff: Druckstück der Zahnstange ----------
  function druckstueck(o) {
    let a = 0, f = 0; const START = rnd(.3, .42), jeep = Achsen.kugellenk(o.c), spiel = () => START - a / 360 * .5; // ein halber Millimeter Weg je Umdrehung
    const svg = rahmen('druckstueck', { titel: jeep ? 'Spiel im Lenkgetriebe einstellen' : 'Druckstück einstellen', text: `${jeep ? 'Die Schraube drückt die Verzahnung zusammen.' : 'Eine Feder drückt ein Gleitstück gegen die Zahnstange.'} Mal Kreise rechts herum, bis nur noch ein Hauch Spiel bleibt. Zu fest, und die Lenkung stellt sich nicht mehr von selbst zurück.`, ...o },
      `${grundbild('#c9cfca')}${P('M20 20H280V176H214V206H86V176H20Z', '#a4adb2')}${box(52, 34, 196, 52, 26, '#8d989d')}<g id="dz">${box(34, 60, 232, 46, 6, STAHL)}${Array.from({ length: 14 }, (_, i) => `<path d="M${42 + i * 16} 60l5 -11h6l5 11Z" fill="#c3cbce" stroke="${O}" stroke-width="1.200"/>`).join('')}</g>${disc(150, 42, 20, '#d9b23c') + disc(150, 42, 7, '#8a6c20', 1.200)}<g id="dt"></g>`, reihe(taste('Kontern')));
    const mal = () => {
      const s = spiel(), p = enge(s * 60, 0, 26), y = 108 + p, u = 178 - a * .05;
      $('#dt').innerHTML = `<rect x="106" y="106" width="88" height="96" fill="#2b3236"/>${box(110, y, 80, 26, 4, '#c9a24a')}${Array.from({ length: 5 }, (_, i) => { const h = (u - y - 26) / 5, q = y + 26 + i * h; return `<path d="M124 ${f1(q)}L176 ${f1(q + h / 2)}L124 ${f1(q + h)}" fill="none" stroke="${O}" stroke-width="6"/><path d="M124 ${f1(q)}L176 ${f1(q + h / 2)}L124 ${f1(q + h)}" fill="none" stroke="#3b8a87" stroke-width="3.600"/>`; }).join('')}<g transform="translate(150 ${f1(u + 12)})">${box(-46, -12, 92, 26, 3, '#69757b')}<g transform="scale(1 .5) rotate(${f1(a)})"><path d="M-20 26L0 38L20 26V2L0 -10L-20 2Z" fill="#d5dbdd" stroke="${O}" stroke-width="2.400" transform="translate(0 12)"/></g></g><rect x="206" y="114" width="78" height="42" rx="7" fill="#182628"/>${tx(245, 130, 'Spiel', 13, '#8ba09a')}${tx(245, 149, s < -.02 ? 'klemmt' : `${enge(s, 0, 9).toFixed(2).replace('.', ',')} mm`, 18, s > .03 && s < .1 ? '#8fe0a0' : ROT)}`;
    }; mal();
    const kr = kreisen((d) => { a = enge(a + d, -40, 340); if (Math.random() < .08) (spiel() < .02 ? Ton.knarz : Ton.raste)(); mal(); }); finger(svg, { ab: kr.ab, zug: (p) => { if (!vorbei()) kr.zug(p); } });
    $('#gk').onclick = () => { if (vorbei()) return; const s = spiel(); if (s > .03 && s < .1) return schluss(f > 1 ? 1 : 0, 'Kein Klappern mehr, und sie läuft trotzdem leicht.'); f++; Ton.nein(); brumm(40); sag(s >= .1 ? 'Beim Rütteln klackert es noch. Weiter hinein.' : `So klemmt ${jeep ? 'das Getriebe' : 'die Zahnstange'}. Der Fahrer müsste die Lenkung nach jeder Kurve von Hand zurückdrehen. Wieder ein Stück heraus.`, 'rot'); };
  }

  // ---------- Prüfung: Profiltiefe ----------
  const SEITE = ['links', 'rechts'], ACHSE = { v: 'vorn', h: 'hinten' }, komma = (x) => x.toFixed(1).replace('.', ',');
  function profilmess(o) {
    const { j } = o, p = A.profil(j), wo = ['v', 'h'].flatMap((a) => [0, 1].map((i) => ({ a, i, t: p[a][i] }))).sort((x, y) => (Math.max(...y.t) - Math.min(...y.t)) - (Math.max(...x.t) - Math.min(...x.t)))[0], aussen = wo.i ? 1 : -1, X = [150 - aussen * 66, 150, 150 + aussen * 66], da = [0, 0, 0], MARKE = [58, 168]; let f = 0, an = false, x = 150, y = 120;
    // Je flacher das Profil, desto weniger bleibt von den Lamellen in den Blöcken
    const rippe = (a, b, t) => `<rect x="${a}" y="-4" width="${b - a}" height="230" fill="#33393c"/>${Array.from({ length: 9 }, (_, n) => `<path d="M${a + 5} ${n * 27 + 4}L${b - 5} ${n * 27 + 14}" stroke="#14181a" stroke-width="${f1(1 + enge(t, 0, 7) * .55)}" opacity="${f1(.25 + enge(t, 0, 7) / 9)}"/>`).join('')}`;
    const tief = (i) => wo.t[aussen < 0 ? 2 - i : i], svg = rahmen('profilmess', { titel: `Profil messen, ${ACHSE[wo.a]} ${SEITE[wo.i]}`, text: 'Miss innen, in der Mitte und außen. Schieb den Taster in eine Rille und lass los. Auf den kleinen Stegen in der Rille misst man falsch, das sind die Verschleißmarken.', ...o },
      `${grundbild('#8d9691')}<rect x="18" y="-4" width="264" height="230" rx="20" fill="#1d2224"/>${rippe(26, 74, tief(0)) + rippe(94, 140, (tief(0) + tief(1)) / 2) + rippe(160, 206, (tief(1) + tief(2)) / 2) + rippe(226, 274, tief(2))}${[84, 150, 216].map((q) => MARKE.map((m) => `<rect x="${q - 9}" y="${m - 8}" width="18" height="16" fill="#3f474b" stroke="#14181a" stroke-width="1"/>`).join('')).join('')}${X.map((q, i) => `<g id="pm${i}" opacity="0">${box(q - 24, 186, 48, 26, 6, '#182628')}${tx(q, 205, '', 18, '#dfe9e4', 'middle', `id="pt${i}"`)}</g>`).join('')}${tx(X[0], 18, 'innen', 16, '#dfe9e4') + tx(X[2], 18, 'außen', 16, '#dfe9e4')}<g id="ta"><rect x="-30" y="-9" width="60" height="18" rx="4" fill="${BLAU}" stroke="${O}" stroke-width="1.800"/><circle r="4.500" fill="${GELB}" stroke="${O}" stroke-width="1.400"/><path d="M0 9V34" stroke="${O}" stroke-width="7" stroke-linecap="round"/><path d="M0 9V34" stroke="#8d989d" stroke-width="4" stroke-linecap="round"/><circle cy="44" r="13" fill="${GELB}" opacity=".5"/></g>`);
    const mal = () => drehe('#ta', `translate(${f1(x)} ${f1(y)})`); mal();
    finger(svg, { ab: (q) => { an = !vorbei(); x = enge(q[0], 20, 280); y = enge(q[1] - 44, 14, 176); mal(); }, zug: (q) => { if (!an) return; x = enge(q[0], 20, 280); y = enge(q[1] - 44, 14, 176); mal(); }, auf: () => {
      if (!an || vorbei()) return; an = false; const i = X.findIndex((q) => Math.abs(q - x) < 10); if (i < 0) { f++; Ton.nein(); return sag('Der Stift steht auf dem Gummi und nicht in der Rille.', 'rot'); }
      if (MARKE.some((m) => Math.abs(m - y) < 11)) { f++; Ton.nein(); return sag(`${komma(Math.max(0, wo.t[i] - 1.6))} mm? Du stehst auf einer Verschleißmarke, die ist selbst 1,6 mm hoch. Miss daneben.`, 'rot'); }
      x = X[i]; mal(); da[i] = 1; Ton.klick(); brumm(15); at(`#pm${i}`, { opacity: 1 }); $(`#pt${i}`).textContent = `${komma(wo.t[i])}`; $(`#pt${i}`).setAttribute('fill', wo.t[i] < 1.6 ? ROT : wo.t[i] < 3 ? GELB : '#8fe0a0'); if (da.every(Boolean)) schluss(f > 2 ? 1 : 0, 'Die anderen drei Reifen misst du genauso.');
    } });
  }

  // ---------- Prüfung: Standhöhe ----------
  function hoehenmass(o) {
    const { j, c } = o, h = A.hoehen(j).ist[0], k = 2.1, X = 150, Y = 158, kante = Y - (c.R + 4.5) * k; let y = Y, x = X, an = false, f = 0;
    const svg = rahmen('hoehenmass', { titel: 'Standhöhe messen', text: 'Gemessen wird von der Mitte der Nabe senkrecht hinauf bis zur Kante vom Kotflügel. Zieh das Maßband mit dem Finger hoch und lass dort los.', ...o },
      `${grundbild('#dfe5dd')}<rect x="-40" y="${f1(Y + c.R * k)}" width="380" height="120" fill="#8d9691"/><g transform="translate(${f1(X - c.fo * k)} ${f1(Y + c.R * k)}) scale(${k})">${CarArt.draw(j.car, Karo.auto(j))}</g><path id="hb" stroke="${O}" stroke-width="13" stroke-linecap="round"/><path id="hc" stroke="${GELB}" stroke-width="10" stroke-linecap="round"/><path id="hd" stroke="${O}" stroke-width="10" stroke-dasharray="1.200 8"/><circle cx="${X}" cy="${Y}" r="9" fill="#c23a2d" stroke="${O}" stroke-width="1.800"/><circle id="he" r="15" fill="${GELB}" opacity=".6" class="nz"/><rect x="196" y="10" width="94" height="34" rx="8" fill="#182628"/>${tx(243, 34, '', 20, '#dfe9e4', 'middle', 'id="hz"')}`);
    const mal = () => { const d = `M${X} ${Y}L${f1(x)} ${f1(y)}`; ['#hb', '#hc', '#hd'].forEach((q) => at(q, { d })); at('#he', { cx: f1(x), cy: f1(y) }); $('#hz').textContent = `${Math.round(Math.hypot(x - X, y - Y) / (Y - kante) * h)} mm`; }; y = Y - 22; mal();
    finger(svg, { ab: (q) => { an = !vorbei() && q[1] < Y + 40; }, zug: (q, d) => { if (!an) return; x = enge(x + d[0], 60, 240); y = enge(y + d[1], 12, Y - 10); mal(); }, auf: () => {
      if (!an || vorbei() || Y - y < 40) return; an = false; if (Math.abs(x - X) > 9) { f++; Ton.nein(); return sag('Das Band hängt schief, so wird jedes Auto höher. Senkrecht über der Nabe messen.', 'rot'); }
      if (Math.abs(y - kante) > 6) { f++; Ton.nein(); return sag(y > kante ? 'Das ist noch der Reifen. Bis zur Blechkante hinauf.' : 'Zu weit. Die Kante vom Kotflügel liegt tiefer.', 'rot'); }
      x = X; y = kante; mal(); $('#hz').textContent = `${h} mm`; Ton.klick(); schluss(f > 2 ? 1 : 0, 'Abgelesen. Die anderen drei Räder misst du genauso.');
    } });
  }

  // ---------- Prüfung: Kraft am Lenkrad ----------
  /** Kurve der Lenkkraft. bis = nur Stellungen, die man schon durchgelenkt hat */
  function kurve(d, da = () => true, y0 = 0, h = 96) {
    const X = (i) => 30 + i * 5.4, Y = (n) => y0 + h - 16 - enge(n, 0, 70) / 70 * (h - 24); let w = '', an = false; d.k.forEach((n, i) => { if (!da(i)) { an = false; return; } w += `${an ? 'L' : 'M'}${f1(X(i))} ${f1(Y(n))}`; an = true; });
    return `<rect x="${X(0)}" y="${f1(Y(d.soll[1]))}" width="${X(48) - X(0)}" height="${f1(Y(d.soll[0]) - Y(d.soll[1]))}" fill="${GRUEN}" opacity=".32"/>${[0, 20, 40, 60].map((n) => `<path d="M${X(0)} ${f1(Y(n))}H${X(48)}" stroke="#8ba09a" stroke-width=".8" opacity=".5"/>${tx(26, f1(Y(n) + 4), n, 12, '#8ba09a', 'end')}`).join('')}${[[0, '1 Umdr. links'], [24, 'gerade'], [48, '1 Umdr. rechts']].map(([i, t]) => tx(X(i), y0 + h - 3, t, 12, '#8ba09a', i ? (i > 24 ? 'end' : 'middle') : 'start')).join('')}${w ? `<path d="${w}" fill="none" stroke="${GELB}" stroke-width="2.600" stroke-linejoin="round" stroke-linecap="round"/>` : ''}`;
  }
  function lenkkurvenspiel(o) {
    const { j, c } = o, d = A.lenkkurve(j), da = new Set([24]); let a = 0, phase = 0, n = 0;
    const svg = rahmen('lenkkurve', { titel: 'Lenkkraft messen', ...o, text: 'Die Federwaage hängt am Kranz. Zieh das Lenkrad mit Kreisen langsam eine Umdrehung nach links und dann eine nach rechts. Der Schreiber zeichnet die Kraft in Newton auf.' }, `${cockpit}<rect x="-40" y="-4" width="380" height="106" fill="#182628"/><g id="kk"></g><g id="lr"></g><rect x="224" y="108" width="72" height="30" rx="8" fill="#182628"/>${tx(260, 129, '', 19, '#dfe9e4', 'middle', 'id="kz"')}`, '', '0 0 300 256');
    const mal = () => { const i = Math.round(a / 15) + 24; $('#kk').innerHTML = kurve(d, (q) => da.has(q)); $('#lr').innerHTML = `${rad(c, j, a, 150, 184, 1.02)}<g transform="translate(150 184) rotate(${f1(a)})"><path d="M0 -63L42 -76" stroke="${O}" stroke-width="13" stroke-linecap="round"/><path d="M0 -63L42 -76" stroke="${BLAU}" stroke-width="10" stroke-linecap="round"/></g>`; if (phase < 2) $('#kz').textContent = `${Math.round(d.k[enge(i, 0, 48)])} N`; }; mal();
    const kr = kreisen((g) => {
      if (phase > 1) return; const alt = Math.round(a / 15) + 24; a = enge(a + g * 1.6, -360, 360); const i = Math.round(a / 15) + 24; for (let q = Math.min(alt, i); q <= Math.max(alt, i); q++) da.add(q); if (i !== alt) { if (d.k[i] < d.k[alt] - 6) { Ton.klong(); brumm(40); } else if (Math.random() < .3) Ton.raste(); }
      if (!phase && a <= -358) { phase = 1; Ton.klick(); sag('Und jetzt nach rechts, über die Mitte hinaus.'); } if (phase === 1 && a >= 358) { phase = 2; sag('Loslassen und schauen, wie weit es von selbst zurückdreht.'); Ton.klick(); $('#kz').textContent = 'los'; } mal();
    });
    finger(svg, { ab: kr.ab, zug: (p) => { if (!vorbei()) kr.zug(p); } });
    takt(svg, (dt) => { if (vorbei()) return false; if (phase < 2) return true; n += dt; if (n < .5) return true; a += (d.bleibt - a) * Math.min(1, dt * 3.2); mal(); if (Math.abs(a - d.bleibt) > 3 && n < 3) return true; a = d.bleibt; mal(); schluss(0, `Es bleibt ${d.bleibt}° vor der Mitte stehen.`); return false; });
  }

  // ---------- Prüfung: Welches Gelenk hinkt nach? ----------
  /** Spiel: Der zweite Teil bewegt sich erst, wenn der erste das Spiel aufgebraucht hat */
  const totgang = (g) => { let x = 0; return (e) => { if (e - x > g) x = e - g; else if (e - x < -g) x = e + g; return x; }; };
  const ORTE = { kreuz: [126, 62], druck: [126, 104], axial: [82, 124], kopf: [42, 130], axialr: [206, 124], kopfr: [258, 130] }, JORTE = { kreuz: [92, 40], druck: [70, 74], schub: [70, 104], schubr: [244, 128], kopf: [46, 156], kopfr: [254, 156], panhard: [104, 62], panhardr: [222, 104] }, UORTE = { kreuz: [78, 58], druck: [78, 92], stange: [98, 128], zwischen: [216, 106], kopf: [42, 130], kopfr: [258, 130] },
    KORTE = { kreuz: [104, 58], druck: [104, 96], axial: [88, 142], kopf: [42, 134], axialr: [120, 142], kopfr: [258, 134] };
  function wackelblick(o) {
    const { j, c } = o, jeep = !!c.starr, umlauf = Achsen.umlauf(c), rolle = !!c.luftkuehl, orte = jeep ? JORTE : umlauf ? UORTE : rolle ? KORTE : ORTE, wo = A.spielt(j), G = { kreuz: 0, druck: 0, schub: 0, axial: 0, zwischen: 0, kopf: 0, panhard: 0 }; if (wo) G[wo] = 5.500; const glied = Object.fromEntries(Object.entries(G).map(([k, g]) => [k, totgang(g)])), welle = totgang(G.panhard); let f = 0;
    const gelenk = ([x, y], r = 7) => disc(x, y, r, '#59656a') + disc(x, y, r * .45, '#c3cbce', 1), rohr = (d, b, q) => L(d, O, b + 3) + L(d, q, b), reifen = (x, y, g) => `<g transform="translate(${x} ${y}) rotate(${f1(g)})"><rect x="-13" y="-34" width="26" height="68" rx="7" fill="#2a2f32" stroke="${O}" stroke-width="2"/>${[-24, -12, 0, 12, 24].map((q) => `<path d="M-13 ${q}h26" stroke="#15181a" stroke-width="2"/>`).join('')}</g>`;
    const lenkrad = (x, w) => `<g transform="translate(${x} 26) rotate(${f1(w * 1.6)})"><circle r="20" fill="none" stroke="${O}" stroke-width="8"/><circle r="20" fill="none" stroke="#454f54" stroke-width="5.500"/><path d="M-18 0H18M0 0V18" stroke="#454f54" stroke-width="6"/></g>`;
    const svg = rahmen('wackelblick', { titel: 'Spiel in der Lenkung suchen', text: `Dein Helfer dreht das Lenkrad ein kleines Stück hin und her. Schau auf jedes Gelenk: Bewegt sich danach alles im selben Moment? Tipp auf die Stelle, an der es ${jeep ? 'nachhinkt oder die Achse seitlich wandert' : 'nachhinkt'}.`, ...o }, `${grundbild('#c9cfca')}<g id="wb"></g>`, reihe(taste('Nichts hinkt nach', 'gk', 'hell')));
    takt(svg, (dt, t) => {
      if (vorbei()) return false; const w = Math.sin(t * 2.6) * 15, r = glied.druck(glied.kreuz(w)) * .8, s = $('#wb');
      if (jeep) {
        // Hat der Panhardstab Spiel, schiebt die Schubstange zuerst die ganze Achse zur Seite, und erst dann lenken die Räder
        const z = glied.schub(r), a = G.panhard ? (z - welle(z)) * .9 : 0, l = (z - a) * 1.1, k = glied.kopf(l), kn = [214, 104], q = (x, y) => `${f1(x)} ${f1(y)}`;
        s.innerHTML = `${box(30, 18, 240, 16, 3, '#7d898e')}${rohr(`M${q(46 + a, 156)}L${q(254 + a, 156)}`, 15, '#8d9691')}${disc(178 + a, 156, 22, '#8d9691')}${rohr(`M92 22L70 60`, 8, '#9aa5a9')}${box(50, 56, 40, 34, 6, '#a4adb2')}<g transform="rotate(${f1(r * 1.6)} 70 74)">${rohr('M70 74V104', 10, '#69757b')}</g><path d="M92 40m${f1(-w * .5)} -6l${f1(w)} 12" stroke="${GELB}" stroke-width="3"/>${rohr(`M${q(70 - r * .85, 104)}L${q(244 + a - z * .9, 128)}`, 7, '#aab4b8')}${rohr(`M104 62L${q(222 + a, 104)}`, 9, '#5b676c')}${reifen(22 + a, 156, k)}${reifen(278 + a, 156, l)}${rohr(`M${q(46 + a - l * .5, 134)}L${q(254 + a - l * .5, 134)}`, 6, '#aab4b8')}${Object.entries(orte).map(([n, p]) => gelenk(n === 'schub' ? [70 - r * .85, 104] : n === 'schubr' ? [244 + a - z * .9, 128] : /^kopf/.test(n) ? [p[0] + a - l * .5, 134] : n === 'panhardr' ? [222 + a, 104] : p)).join('')}`;
      } else if (umlauf) {
        // Links das Lenkgetriebe, quer die Lenkstange, rechts führt der Zwischenhebel. Die Spurstangen hängen an den beiden Hebeln.
        const x = r * .7, z = glied.zwischen(x), k = glied.kopf(x), st = (x1, y1, x2, y2, b = 6, q = '#aab4b8') => rohr(`M${f1(x1)} ${y1}L${f1(x2)} ${y2}`, b, q);
        s.innerHTML = `${lenkrad(98, w)}${rohr('M94 40L80 54', 7, '#9aa5a9')}<g transform="rotate(${f1(glied.kreuz(w) * 2)} 78 58)">${rohr('M78 58V82', 7, '#9aa5a9')}<path d="M73 70h10" stroke="${GELB}" stroke-width="3"/></g>${st(18, 146, 42 + k, 130, 8, '#737e83') + st(282, 146, 258 + z, 130, 8, '#737e83')}${st(96 + x, 134, 42 + k, 130) + st(204 + z, 134, 258 + z, 130)}${st(98 + x, 126, 202 + x, 126, 8)}${st(78, 98, 97 + x, 130, 10, '#69757b') + st(222, 96, 203 + z, 130, 10, '#69757b')}${box(56, 80, 44, 25, 6, '#a4adb2')}${box(207, 80, 32, 21, 4, '#7d898e')}${reifen(18, 146, k * 1.5) + reifen(282, 146, z * 1.5)}${gelenk([78, 58]) + gelenk([78, 92]) + gelenk([97 + x, 128]) + gelenk([203 + x, 126], 5) + gelenk([222, 92]) + gelenk([42 + x, 130]) + gelenk([258 + z, 130])}`;
      } else if (rolle) {
        // Käfer: Das Lenkgetriebe klemmt auf dem oberen Achsrohr. An seinem Hebel hängen links die kurze und rechts die lange Spurstange.
        const x = r * .7, ax = glied.axial(x), k = glied.kopf(ax), st = (x1, y1, x2, y2, b = 6, q = '#aab4b8') => rohr(`M${f1(x1)} ${y1}L${f1(x2)} ${y2}`, b, q);
        s.innerHTML = `${lenkrad(124, w)}${rohr('M120 40L106 54', 7, '#9aa5a9')}<g transform="rotate(${f1(glied.kreuz(w) * 2)} 104 58)">${rohr('M104 58V86', 7, '#9aa5a9')}<path d="M99 73h10" stroke="${GELB}" stroke-width="3"/></g>${rohr('M34 108H266', 18, '#7d898e')}${st(18, 150, 42 + k, 134, 8, '#737e83') + st(282, 150, 258 + x, 134, 8, '#737e83')}${st(88 + ax, 142, 42 + ax, 134) + st(120 + x, 142, 258 + x, 134)}${box(80, 82, 48, 34, 8, '#a4adb2')}${st(104, 98, 104 + x, 140, 11, '#69757b') + st(90 + x, 142, 118 + x, 142, 9, '#69757b')}${reifen(18, 150, k * 1.5) + reifen(282, 150, x * 1.5)}${gelenk([104, 58], 9) + gelenk([104, 97]) + gelenk([88 + ax, 142]) + gelenk([120 + x, 142]) + gelenk([42 + ax, 134]) + gelenk([258 + x, 134])}`;
      } else {
        const x = r * .7, ax = glied.axial(x), k = glied.kopf(ax), y = 112, st = (x1, y1, x2, y2) => rohr(`M${f1(x1)} ${y1}L${f1(x2)} ${y2}`, 6, '#aab4b8');
        s.innerHTML = `${lenkrad(150, w)}${rohr('M144 40L128 58', 7, '#9aa5a9')}<g transform="rotate(${f1(glied.kreuz(w) * 2)} 126 62)">${rohr('M126 62V96', 7, '#9aa5a9')}<path d="M121 80h10" stroke="${GELB}" stroke-width="3"/></g>${box(96, 104, 96, 26, 12, '#a4adb2')}<rect x="${f1(88 + x)}" y="111" width="112" height="12" rx="3" fill="#dfe5e7" stroke="${O}" stroke-width="1.600"/>${Array.from({ length: 9 }, (_, i) => `<path d="M${f1(100 + i * 11 + x)} 111v5" stroke="${O}" stroke-width="1.400"/>`).join('')}${box(112, 92, 28, 22, 5, '#b9c2c7')}${st(82 + ax, 117, 42 + ax, 124) + st(206 + x, 117, 258 + x, 124)}${reifen(18, y + 34, k * 1.5) + reifen(282, y + 34, x * 1.5)}${rohr(`M18 146L${f1(42 + k)} 124`, 8, '#737e83') + rohr(`M282 146L${f1(258 + x)} 124`, 8, '#737e83')}${gelenk([126, 62]) + gelenk([126, 104]) + gelenk([82 + ax, 117]) + gelenk([206 + x, 117]) + gelenk([42 + ax, 124]) + gelenk([258 + x, 124])}`;
      } return true;
    });
    const NAME = { kreuz: 'Kreuzgelenk', druck: 'Lenkgetriebe', axial: 'Axialgelenk', kopf: 'Spurstangenkopf', schub: 'Schubstange', panhard: 'Panhardstab', stange: 'Lenkstange', zwischen: 'Zwischenhebel', ...(rolle && { kreuz: 'Gelenkscheibe', axial: 'Spurstange innen' }), ...(c.zweitakt && { kreuz: 'Gewebescheibe' }) };
    finger(svg, { ab: (p) => {
      if (vorbei()) return; const n = Object.entries(orte).map(([k, q]) => [k, Math.hypot(q[0] - p[0], (jeep && /^kopf/.test(k) ? 134 : q[1]) - p[1])]).sort((a, b) => a[1] - b[1])[0]; if (n[1] > 30) return;
      if (n[0] === wo) { Ton.klong(); brumm(40); return schluss(f > 1 ? 1 : 0, `${NAME[wo]}: Die eine Seite geht schon, die andere wartet noch.`); } f++; Ton.nein(); sag(`${NAME[n[0].replace(/r$/, '')] || NAME[n[0]]}: Beide Seiten gehen im selben Moment mit.`, 'rot');
    } });
    $('#gk').onclick = () => { if (vorbei()) return; if (wo) o.erg = 'Du hast nichts gefunden, das nachhinkt.'; schluss(wo ? 1 : 0, wo ? 'Gut, dann schau anderswo weiter.' : 'Alles geht im selben Moment mit.'); };
  }

  // ---------- Prüfung: Spuren nach der Pfütze ----------
  /** Die nassen Spuren, v = Abstand der Hinterräder von den Vorderrädern in Millimetern, stark vergrößert */
  function spuren(v, h = 150) {
    const X = [96, 204], q = enge(v, -40, 40) * .55, streif = (x, f, o2) => `<path d="M${f1(x - 11)} ${h + 6}V-6H${f1(x + 11)}V${h + 6}Z" fill="${f}" opacity="${o2}"/>${Array.from({ length: Math.ceil(h / 12) + 1 }, (_, i) => `<path d="M${f1(x - 9)} ${i * 12}l9 -5l9 5" fill="none" stroke="#1d2224" stroke-width="2" opacity="${o2 * .6}"/>`).join('')}`;
    return `<rect x="-40" y="-6" width="440" height="${h + 12}" fill="#a3aaa5"/>${X.map((x) => streif(x, '#5d6a6e', .75) + streif(x + q, '#33424a', .8)).join('')}`;
  }
  function pfuetze(o) {
    const { j, c } = o, w = A.messung(j), k = 80 / c.L, zug = enge(w.fahr / 9 + w.lenk / 30, -1.6, 1.6); let x = 0, y = 0, r = 0, ziel = 0, start = false, aus = 0;
    const svg = rahmen('pfuetze', { titel: 'Durch die Pfütze fahren', text: 'Fahr langsam und schnurgerade durch die Pfütze. Halt den Finger auf dem Auto und lenk es nach links oder rechts, damit es auf der weißen Linie bleibt.', ...o }, `<rect x="-40" y="-4" width="380" height="270" fill="#8d9691"/><g id="wg"></g><g id="wa"></g>${balken}`, '', '0 0 300 256');
    const mal = () => { $('#wg').innerHTML = `<g transform="translate(0 ${f1(y)})"><path d="M150 -700V300" stroke="#fff" stroke-width="3" stroke-dasharray="22 16" opacity=".7"/><path d="M70 -150Q150 -182 232 -146Q250 -84 214 -40Q140 -18 84 -48Q48 -96 70 -150Z" fill="#6f8f98" stroke="#5d7a82" stroke-width="2"/><path d="M96 -120q40 -18 90 -6M110 -78q50 12 84 -4" stroke="#fff" stroke-width="3" fill="none" opacity=".4"/></g>`; drehe('#wa', `translate(${f1(150 + x)} 168) rotate(${f1(90 + r)}) scale(${k.toFixed(3)}) translate(${f1(-c.L / 2)} 0)`); };
    $('#wa').innerHTML = Aufsicht.oben(c, j); mal(); finger(svg, { ab: () => { start = true; }, zug: (p, d) => { ziel = enge(ziel + d[0] * .06, -3, 3); }, auf: () => {} });
    takt(svg, (dt) => {
      if (vorbei()) return false; if (!start) return true; y += dt * 74; const v = zug + ziel; r += (enge(v * 3, -9, 9) - r) * Math.min(1, dt * 5); x = enge(x + v * dt * 24, -90, 90); if (y > 60 && y < 300) aus = Math.max(aus, Math.abs(x)); fort(y / 340); mal(); if (y < 340) return true;
      if (aus > 26) { Ton.nein(); sag('Das waren Schlangenlinien, da sieht man an den Spuren nichts. Noch einmal.', 'rot'); x = y = r = ziel = aus = 0; start = false; mal(); return true; } schluss(0, 'Durch. Jetzt aussteigen und die Spuren anschauen.'); return false;
    });
  }

  Object.assign(Griff, { profilmess, hoehenmass, lenkkurve: lenkkurvenspiel, wackelblick, pfuetze, einmessen, spurdreh, schubdreh, stellen, keilwahl, zahnsetz, mitte, druckstueck });
  window.Spurbild = { kurve, spuren, rad, cockpit };
})();
