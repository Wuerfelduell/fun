/* Handspiele zum Ladedruck am Turbodiesel (turbo.js, turbofaelle.js).
   Prüfungen: ladekurve (Vollgas mitschreiben, kalt und warm), dreidruecke (Fühler vergleichen, Motor steht), unterdruckuhr (an drei Stellen messen), abklemmen (Abzweig für Abzweig), dosenpumpe (Dose mit der Handpumpe),
   hebelprobe (Hebel von Hand), stellwahl (Stellgliedtest), schlauchsuche (mit der Lampe nachfahren), ladeleck (abdrücken und suchen), filterprobe (Druck vor dem Partikelfilter), drallweg (Klappen fahren), rohrblick (Endoskop), ventiltausch.
   Arbeiten: schlauchplan (jeden Schlauch an seinen Anschluss), stangenanschlag (Stange der neuen Dose einstellen).
   Alle Prüfungen lesen ihre Werte aus Turbo.werte(j). Welches Teil welches Spiel bekommt, steht am Ende. */
(() => {
  const { enge, brumm, takt, halten, finger, kreisen, rahmen, vorbei, schluss, sag, tx, taste, reihe, at, grundbild, balken, fort } = Griff, { box, disc, ring, P, L, vf } = Zeichne, T = Turbo;
  const { $, O, GELB, GRUEN, ROT, NACHT, HELL, STAHL, LOCH, rnd, f1, komma, zeig, wahl, waehlt, falsch } = Griff.helfer, ALU = 'url(#mAlu)', GUSS = '#8d7a68', KUNST = '#30373a', GRUND = '#4d5654', SCHIRM = '#14251f', MATT = '#aebab2', SAUG = '#c23a2d', ZUG = '#7cc08a', LUFT = '#8fb7cf';
  const ende = (f, t) => schluss(Math.min(3, f), t), nah = (p, x, y, r) => Math.hypot(p[0] - x, p[1] - y) < r, wieder = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join(''), rampe = (n, a, b) => { const x = enge((n - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  /** Messuhr mit Zeiger: Mitte x, y, Radius r, Skala bis max, Striche alle schritt, Zahlen bei jedem zweiten */
  const uhr = (id, x, y, r, max, schritt, einheit) => { const grad = (p) => -130 + enge(p / max, 0, 1.03) * 260, n = Math.round(max / schritt);
    return { bild: `${disc(x, y, r + 5, '#30383c')}${disc(x, y, r, '#f1f2ee')}${wieder(n + 1, (i) => `<g transform="rotate(${f1(grad(i * schritt))} ${x} ${y})">${L(`M${x} ${y - r + 3}v${i % 2 ? 6 : 10}`, O, i % 2 ? 1.4 : 2.2)}</g>`)}${wieder(n + 1, (i) => { if (i % 2) return ''; const a = grad(i * schritt) / 57.3; return tx(f1(x + Math.sin(a) * (r - 20)), f1(y - Math.cos(a) * (r - 20) + 4), String(+(i * schritt).toFixed(1)).replace('.', ','), 12); })}${tx(x, y + r * .66, einheit, 12, '#59646a')}<path id="${id}" d="M${x - 2.4} ${y + 10}L${x - 1} ${y - r + 12}h2L${x + 2.4} ${y + 10}Z" fill="${ROT}" stroke="${O}" stroke-width=".8"/>${disc(x, y, 5.500, '#30383c')}`,
      stell: (p) => at(`#${id}`, { transform: `rotate(${f1(grad(p))} ${x} ${y})` }) }; };
  const schlauch = (d, farbe) => L(d, O, 8) + L(d, KUNST, 5.600) + L(d, farbe, 1.600, .95), stutzen = (x, y) => box(x - 5, y - 5, 10, 10, 2, '#8d979b');
  /** Turboseite von vorn: Dose, Stange, Hebel. s = Weg der Stange von 0 bis 1 */
  const zugbild = (x, y, s, druck) => `${L(`M${x + 34} ${y}H${f1(x + 78 - s * 20)}`, O, 8)}${L(`M${x + 34} ${y}H${f1(x + 78 - s * 20)}`, '#aab4b8', 5)}${T.kapsel(x, y, 34, druck ? '#aab4b8' : '#c9a24a')}<g transform="translate(${x + 92} ${y + 34}) rotate(${f1(-22 + -s * 34)})">${P('M-7 6L-5 -36H7L8 6Z', STAHL, 1.600)}</g>${disc(x + 92, y + 34, 8, '#59646a', 1.600)}`;

  // ---------- Prüfung: Vollgas, Soll und Ist mitschreiben ----------
  function ladekurve(o) {
    const d = T.werte(o.j), S = T.B(o.c).soll, art = d.kurve || 'gut', X = (n) => 42 + (n - 1500) / 2100 * 242, Y = (p) => 176 - (p - 900) / 2000 * 146; let lauf = 0, n = 1500, an = false, f = 0, bahn = '', fertig = false, zuviel = false;
    const soll = (u) => 1000 + (S - 1000) * (.28 + .72 * rampe(u, 1500, 2350));
    const teil = (u) => ({ gut: 1, flach: d.teil, ueber: 1 + (d.teil - 1) * rampe(u, 1900, 2900), bricht: 1 + (d.teil - 1) * rampe(u, 2250, 2700), spaet: .42 + (d.teil - .42) * rampe(u, 2400, 2950), warm: lauf ? d.teil : 1 }[art]) * (art === 'ueber' ? 1 - .92 * rampe(u, 3060, 3160) : 1);
    const ist = (u) => 1000 + (soll(u - 80) - 1000) * teil(u) + Math.sin(u / 31) * 9, bei3000 = () => (art === 'warm' && !lauf ? S - 10 : T.istdruck(d, o.c));
    const svg = rahmen('ladekurve', { neu: 1, ...o, text: 'Dritter Gang, Motor kalt. Halt „Vollgas“, bis die Kurve im grünen Streifen ist, dann lass los. Danach dasselbe mit warmem Motor.' },
      `${grundbild('#24312b')}<rect x="${f1(X(3250))}" y="30" width="${f1(X(3550) - X(3250))}" height="146" fill="${GRUEN}" opacity=".3"/>${[1000, 1500, 2000, 2500].map((p) => L(`M42 ${f1(Y(p))}H284`, '#46534c', 1) + tx(38, f1(Y(p) + 5), p, 13, MATT, 'end')).join('')}${[1500, 2000, 2500, 3000, 3500].map((u) => L(`M${f1(X(u))} 176V181`, '#8d9a92', 1.500) + tx(f1(X(u)), 194, u, 13, MATT)).join('')}${L(`M${f1(X(3000))} 30V176`, '#6f7d75', 1.200).replace('/>', ' stroke-dasharray="3 4"/>')}${L('M42 30V176H288', '#8d9a92', 2)}
        <path d="M${Array.from({ length: 43 }, (_, i) => 1500 + i * 50).map((u) => `${f1(X(u))} ${f1(Y(soll(u)))}`).join('L')}" fill="none" stroke="${LUFT}" stroke-width="3" stroke-dasharray="7 5"/><path id="lv" fill="none" stroke="${HELL}" stroke-width="2" opacity=".45"/><path id="lk" fill="none" stroke="${GELB}" stroke-width="3.600" stroke-linejoin="round"/>
        ${tx(46, 24, 'mbar', 13, MATT, 'start')}${tx(100, 24, '– – Soll', 14, LUFT, 'start')}${tx(158, 24, '— Ist', 14, GELB, 'start')}${tx(284, 24, 'kalt', 14, HELL, 'end', 'id="lm"')}${tx(150, 213, 'bei 3000: noch nichts', 15, HELL, 'middle', 'id="lz"')}`,
      `${reihe(taste('Vollgas<small>halten</small>'))}${wahl([['gut', 'Passt'], ['flach', 'Zu wenig'], ['ueber', 'Zu viel']])}${wahl([['bricht', 'Bricht ein'], ['spaet', 'Zu spät'], ['warm', 'Nur kalt']])}`);
    const neu = () => { n = 1500; bahn = `M${f1(X(n))} ${f1(Y(ist(n)))}`; zuviel = false; at('#lk', { d: bahn }); }; neu();
    halten($('#gk'), (dt) => {
      if (vorbei() || fertig) return; an = true; const vorher = n; n = Math.min(3600, n + dt * 620); bahn += `L${f1(X(n))} ${f1(Y(ist(n)))}`; at('#lk', { d: bahn }); if (Math.floor(n / 90) !== Math.floor(vorher / 90)) Ton.surr();
      if (vorher < 3000 && n >= 3000) zeig('lz', `bei 3000: Soll ${S}, Ist ${bei3000()} mbar`); if (n >= 3600 && !zuviel) { zuviel = true; f++; Ton.nein(); sag('Zu hoch gedreht! Vom Gas, sobald der grüne Streifen erreicht ist.', 'rot'); }
    }, () => {
      if (!an || vorbei() || fertig) return; an = false; if (n < 3250) { neu(); zeig('lz', 'bei 3000: noch nichts'); return sag('Zu früh vom Gas. Noch einmal, bis in den grünen Streifen.'); }
      Ton.klick(); if (lauf) { fertig = true; return sag('Beide Fahrten sind aufgezeichnet. Vergleich Soll und Ist.', 'gut'); } lauf = 1; at('#lv', { d: bahn }); neu(); zeig('lm', 'warm'); sag('Das war kalt. Eine Viertelstunde später: noch einmal Vollgas.', 'gut');
    });
    waehlt((r) => {
      if (!fertig) return falsch(lauf ? 'Es fehlt noch die Fahrt mit warmem Motor.' : 'Zuerst fahren, dann urteilen.'); if (r !== art) { f++; return falsch({ gut: 'Schau, wie weit die gelbe Linie von der blauen weg ist.', flach: 'Vergleich noch einmal beide Fahrten und den ganzen Verlauf.', ueber: 'Liegt die gelbe Linie wirklich darüber?', bricht: 'Fällt sie wirklich zusammen, oder fehlt von Anfang an etwas?', spaet: 'Holt sie wirklich auf?', warm: 'War die erste Fahrt wirklich besser als die zweite?' }[r]); }
      ende(f, { gut: 'Das Ist folgt dem Soll.', flach: `Es fehlt der Druck, und zwar von unten bis oben: ${T.istdruck(d, o.c)} statt ${S} mbar.`, ueber: 'Viel zu viel Druck, und dann zieht das Steuergerät die Notbremse.', bricht: 'Zuerst gut, dann bricht der Druck weg.', spaet: 'Unten kommt fast nichts, erst weit oben holt er auf.', warm: 'Kalt passt alles. Warm fehlt der Druck.' }[art]);
    });
  }

  // ---------- Prüfung: Zündung an, Motor aus, drei Fühler ----------
  function dreidruecke(o) {
    const { druck: D } = T.werte(o.j), art = Math.abs(D[1] - D[0]) > 20 ? 'lade' : Math.abs(D[0] - D[2]) > 20 ? 'aussen' : 'gut', X = [62, 150, 238], Y = (p) => 176 - (p - 800) / 260 * 130, WAS = ['Außenluft', 'Ladedruck', 'Saugrohr'], hoch = [0, 0, 0], da = [0, 0, 0]; let ein = false, motor = 0, y = 60, t = 0, f = 0;
    const svg = rahmen('dreidruecke', { neu: 1, ...o, text: 'Alle drei müssen dieselbe Außenluft messen. Mach die Fühler wach, dann zieh das gelbe Lineal auf die Oberkante jeder Säule.' },
      `${grundbild(GRUND)}${box(8, 14, 284, 176, 8, SCHIRM)}${X.map((x, i) => `${box(x - 26, 34, 52, 143, 3, '#0d1a16')}<rect id="ds${i}" x="${x - 24}" width="48" y="176" height="0" fill="#5f9fc4"/>${tx(x, 208, WAS[i], 14, HELL)}${tx(x, 170, '', 15, '#fff', 'middle', `id="dw${i}"`)}`).join('')}<g id="dl">${L('M10 0H290', GELB, 2.600)}${box(256, -10, 34, 20, 4, GELB)}<text id="dz" x="273" y="5" text-anchor="middle" font-size="14" font-weight="700" font-family="Barlow Condensed" fill="${NACHT}"></text></g>`,
      `${reihe(taste('Zündung ein'), taste('Motor starten', 'dm', 'hell'))}${wahl([['gut', 'Alle gleich'], ['aussen', 'Außenluft falsch']])}${wahl([['lade', 'Ladedruck falsch'], ['saug', 'Saugrohr falsch']])}`);
    const lineal = () => { at('#dl', { transform: `translate(0 ${f1(y)})` }); zeig('dz', Math.round(800 + (176 - y) / 130 * 260)); }; lineal();
    $('#gk').onclick = () => { if (vorbei() || motor > 0) return; ein = true; Ton.klick(); sag('Zündung an, Motor steht. Jetzt gibt es nur Außenluft.', 'gut'); };
    $('#dm').onclick = () => { if (vorbei() || motor > 0) return; ein = true; motor = 2.6; f++; Ton.surr(); sag('Läuft der Motor, misst jeder Fühler etwas anderes. Zum Vergleichen muss er stehen.', 'rot'); };
    finger(svg, { ab: (p) => { y = enge(p[1], 30, 176); lineal(); }, zug: (p) => { y = enge(p[1], 30, 176); lineal(); } });
    takt(svg, (dt) => {
      if (vorbei()) return false; t += dt; if (motor > 0) { motor -= dt; if (motor <= 0) sag('Motor wieder aus. Jetzt stehen die Werte still.'); }
      D.forEach((p, i) => { const ziel = !ein ? 800 : motor > 0 ? [p, p + 34 + Math.sin(t * 9) * 16, p - 60 + Math.sin(t * 7 + 2) * 24][i] : p + Math.sin(t * 3 + i) * .8; hoch[i] += ((hoch[i] || 800) > 0 ? ziel - (hoch[i] || 800) : 0) * Math.min(1, dt * 7) + (hoch[i] ? 0 : 800); at(`#ds${i}`, { y: f1(Y(hoch[i])), height: f1(176 - Y(hoch[i])) });
        if (ein && motor <= 0 && da[i] < 1 && Math.abs(y - Y(p)) < 4.5) { da[i] += dt * 2.6; if (da[i] >= 1) { zeig(`dw${i}`, `${p}`); Ton.raste(); } } });
      return true;
    });
    waehlt((r) => {
      if (!ein) return falsch('Die Fühler schlafen noch.'); if (da.some((q) => q < 1)) return falsch(`Noch nicht abgelesen: ${WAS.filter((_, i) => da[i] < 1).join(', ')}.`); if (r !== art) { f++; return falsch('Zwei Fühler sind sich einig. Welcher ist es nicht?'); }
      ende(f, { gut: 'Alle drei messen dieselbe Luft.', lade: `Der Ladedruckfühler meldet ${Math.abs(D[0] - D[1])} mbar zu wenig, dabei gibt es gerade gar keinen Ladedruck.`, aussen: 'Der Fühler für die Außenluft liegt daneben.' }[art]);
    });
  }

  // ---------- Prüfung: Unterdruck an drei Stellen ----------
  function unterdruckuhr(o) {
    const { uv: U } = T.werte(o.j), sprung = [U[0] - U[1], U[1] - U[2]], art = U[0] < 700 ? 'pumpe' : Math.max(...sprung) < 100 ? 'gut' : sprung[0] > sprung[1] ? 'vor' : 'nach', ORT = [[70, 56], [137, 98], [252, 104]], M = uhr('uz', 62, 158, 44, 1000, 100, 'mbar'), da = [0, 0, 0]; let q = [176, 182], hand = false, steck = -1, v = 0, t = 0, f = 0;
    const svg = rahmen('unterdruckuhr', { neu: 1, ...o, text: 'Der Motor läuft im Leerlauf. Zieh den Schlauch der Messuhr auf jeden der drei gelben Punkte. Wo geht das meiste verloren?' },
      `${grundbild(GRUND)}${schlauch('M46 56H86Q98 56 98 68V94Q98 104 108 104H128Q137 104 137 95V80', SAUG)}${schlauch('M150 80V112Q150 122 160 122H242Q252 122 252 112V90', ZUG)}${disc(26, 56, 21, '#59646a')}${disc(26, 56, 13, STAHL)}${T.ventil(128)}${T.kapsel(252, 66, 24)}${tx(26, 24, 'Pumpe', 14, HELL)}${tx(196, 40, 'Ventil', 14, HELL)}${tx(252, 32, 'Dose', 14, HELL)}${ORT.map(([x, y], i) => `<g id="up${i}">${ring(x, y, 11, 3, GELB)}</g>${stutzen(x, y)}`).join('')}${M.bild}
        ${tx(74, 84, '', 16, '#fff', 'middle', 'id="uw0"')}${tx(176, 108, '', 16, '#fff', 'middle', 'id="uw1"')}${tx(236, 142, '', 16, '#fff', 'middle', 'id="uw2"')}<g id="uk"></g>`,
      `${wahl([['gut', 'Überall genug'], ['pumpe', 'Pumpe schwach']])}${wahl([['vor', 'Vor dem Ventil'], ['nach', 'Nach dem Ventil']])}`);
    const mal = () => { $('#uk').innerHTML = `${L(`M106 170Q${f1((106 + q[0]) / 2)} ${f1(Math.max(204, q[1] + 16))} ${f1(q[0])} ${f1(q[1] + 8)}`, O, 7)}${L(`M106 170Q${f1((106 + q[0]) / 2)} ${f1(Math.max(204, q[1] + 16))} ${f1(q[0])} ${f1(q[1] + 8)}`, '#5d3f8f', 4)}${disc(q[0], q[1], 9, '#5d3f8f', 1.800)}${disc(q[0], q[1], 3.500, LOCH)}`; }; mal();
    finger(svg, { ab: (p) => { hand = !vorbei() && nah(p, q[0], q[1], 40); }, zug: (p, w) => { if (!hand) return; q = [enge(q[0] + w[0], 10, 290), enge(q[1] + w[1], 20, 196)]; steck = -1; mal(); }, auf: () => { if (!hand) return; hand = false; const i = ORT.findIndex(([x, y]) => nah(q, x, y, 21)); if (i >= 0) { steck = i; q = [...ORT[i]]; Ton.klack(); mal(); } } });
    takt(svg, (dt) => {
      if (vorbei()) return false; t += dt; const ziel = steck < 0 ? 0 : U[steck]; v += (ziel - v) * Math.min(1, dt * 5); M.stell(v + (steck < 0 ? 0 : Math.sin(t * 17) * 6));
      if (steck >= 0 && da[steck] < 1 && Math.abs(v - ziel) < 14) { da[steck] += dt * 1.8; if (da[steck] >= 1) { zeig(`uw${steck}`, U[steck]); at(`#up${steck}`, { opacity: 0 }); Ton.raste(); } } return true;
    });
    waehlt((r) => {
      if (da.some((x) => x < 1)) return falsch('Miss zuerst an allen drei Stellen und wart, bis der Zeiger steht.'); if (r !== art) { f++; return falsch('Vergleich die drei Zahlen. Zwischen welchen beiden ist der Sprung am größten?'); }
      ende(f, { gut: 'Überall genug Unterdruck.', pumpe: 'Schon direkt an der Pumpe ist es zu wenig.', vor: 'Zwischen Pumpe und Ventil geht das meiste verloren.', nach: 'Vor dem Ventil ist noch genug da. An der Dose kommt fast nichts an.' }[art]);
    });
  }

  // ---------- Prüfung: einen Abzweig nach dem anderen abklemmen ----------
  function abklemmen(o) {
    const d = T.werte(o.j), b = T.B(o.c), Z = [['turbo', 'Turbo'], ...(b.agr === 'unter' ? [['agr', 'Abgasrückführung']] : []), ...(b.klappe ? [['klappe', 'Abgaskühler']] : []), ['bremse', 'Bremse']], n = Z.length, s = 176 / n, Y = Z.map((_, i) => 20 + s * (i + .5)), art = d.zweig || 'keiner', M = uhr('az', 54, 108, 44, 1000, 100, 'mbar'), da = Z.map(() => 0); let zu = -1, v = d.uv[1], t = 0, f = 0;
    const svg = rahmen('abklemmen', { neu: 1, ...o, text: 'Alles hängt an einer Pumpe. Leg den Finger auf einen Schlauch, dann klemmt die Zange ihn ab. Schau dabei auf den Zeiger.' },
      `${grundbild(GRUND)}${schlauch(`M102 108H118V${f1(Y[0])}M118 108V${f1(Y[n - 1])}`, SAUG)}${Z.map(([k, name], i) => `<g id="ah${i}">${schlauch(`M118 ${f1(Y[i])}H168`, SAUG)}</g>${T.kapsel(178, f1(Y[i]), 11, k === 'turbo' ? '#c9a24a' : '#aab4b8')}<text x="193" y="${f1(Y[i] + 5)}" font-size="14" font-weight="600" font-family="Barlow Condensed" fill="${HELL}">${name}</text>`).join('')}${M.bild}<g id="aq"></g>`,
      Array.from({ length: Math.ceil((n + 1) / 2) }, (_, i) => wahl([...Z, ['keiner', 'Keiner davon']].slice(i * 2, i * 2 + 2))).join(''));
    const zange = () => { $('#aq').innerHTML = zu < 0 ? '' : `<g transform="translate(144 ${f1(Y[zu])})">${box(-6, -17, 12, 14, 3, '#c98a2b')}${box(-6, 3, 12, 14, 3, '#c98a2b')}${L('M0 -17V-26M0 17V26', O, 4)}</g>`; }, griff = (p) => { const i = p[0] < 108 ? -1 : Y.findIndex((y) => Math.abs(p[1] - y) < s / 2); if (i !== zu) { zu = vorbei() ? -1 : i; if (zu >= 0) { Ton.klack(); brumm(12); } zange(); } };
    finger(svg, { ab: griff, zug: griff, auf: () => { zu = -1; zange(); } });
    takt(svg, (dt) => {
      if (vorbei()) return false; t += dt; const frei = zu >= 0 && Z[zu][0] === d.zweig; v += ((frei ? d.uv[0] : d.uv[1]) - v) * Math.min(1, dt * 6); M.stell(v + Math.sin(t * 17) * 6);
      if (zu >= 0 && da[zu] < 1) { da[zu] += dt * 1.5; if (da[zu] >= 1) { Ton.raste(); $(`#ah${zu}`).insertAdjacentHTML('beforeend', ring(130, f1(Y[zu]), 7, 3, GELB)); } } return true;
    });
    waehlt((r) => {
      const offen = Z.filter((_, i) => da[i] < 1); if (offen.length && (r === 'keiner' || r !== art)) return falsch(`Noch nicht abgeklemmt: ${offen.map(([, q]) => q).join(', ')}.`); if (r !== art) { f++; return falsch('Bei welchem Schlauch springt der Zeiger hinauf?'); }
      ende(f, art === 'keiner' ? 'Der Zeiger rührt sich bei keinem. Undicht ist hier nichts.' : `Ohne diesen Abzweig sind es sofort ${d.uv[0]} mbar. Dahinter ist das Leck.`);
    });
  }

  // ---------- Prüfung: Dose mit der Handpumpe ----------
  function dosenpumpe(o) {
    const { stange } = T.werte(o.j), druck = T.B(o.c).dose === 'druck', art = stange || 'gut', [A, E] = druck ? [320, 700] : [30, 530], M = uhr('dz', 66, 60, 44, 1000, 100, 'mbar'); let p = 0, h = 0, s = 0, still = 0, voll = false, hand = null, f = 0, warn = 0, sprung = false;
    const svg = rahmen('dosenpumpe', { neu: 1, ...o, text: `Zieh den Hebel der Handpumpe immer wieder zu dir, bis die Stange am Anschlag steht. Dann wart kurz, ob der Zeiger hält.` },
      `${grundbild(GRUND)}${schlauch('M108 74Q176 70 176 106V114', druck ? GELB : ZUG)}<g id="dt"></g>${M.bild}${box(50, 104, 30, 20, 4, '#8d979b')}${P('M44 122H92L88 214H52Z', '#c98a2b', 2)}<g id="dh"></g>${L('M284 126V206', '#1f2628', 7)}${tx(264, 118, 'Anschlag', 13, HELL)}`,
      `${wahl([['gut', 'Läuft glatt'], ['hakt', 'Stange hakt']])}${wahl([['riss', 'Druck hält nicht']])}`);
    const mal = () => { $('#dh').innerHTML = `<g transform="translate(88 128) rotate(${f1(-30 + h * 30)})">${P('M-4 -4H12L20 78Q18 88 8 86Z', '#3d5f7d', 2)}</g>`; $('#dt').innerHTML = `<g transform="translate(0 0)">${L(`M208 150H${f1(236 + s * 20)}`, O, 8)}${L(`M208 150H${f1(236 + s * 20)}`, '#aab4b8', 5)}${T.kapsel(176, 150, 34, druck ? '#aab4b8' : '#c9a24a')}<g transform="translate(252 198) rotate(${f1(-20 + s * 48)})">${P('M-8 8L-6 -48H6L8 8Z', STAHL, 1.800)}</g>${disc(252, 198, 9, '#59646a', 1.800)}</g>`; M.stell(p); }; mal();
    finger(svg, { ab: (q) => { hand = q[0]; }, zug: (q) => { if (hand === null || vorbei()) return; const alt = h; h = enge((hand - q[0]) / 44, 0, 1); if (h > alt) { p += (h - alt) * (art === 'riss' ? 260 : 92); still = 0; if (h === 1 && alt < 1) Ton.klick(); if (p > 860 && !warn) { warn = 1; f++; p = 760; Ton.nein(); sag('Halt! Weiter als bis zum Anschlag geht sie nicht. Das zerreißt nur die Membran.', 'rot'); } } }, auf: () => { hand = null; } });
    takt(svg, (dt) => {
      if (vorbei()) return false; if (hand === null) h = Math.max(0, h - dt * 6); if (art === 'riss') p = Math.max(0, p - dt * (240 + p * 3)); still += dt;
      const ziel = art === 'riss' ? 0 : enge((p - A) / (E - A), 0, 1), z = art === 'hakt' && !sprung ? Math.min(ziel, .46) : ziel; if (art === 'hakt' && !sprung && ziel > .86) { sprung = true; Ton.klong(); brumm(40); sag('Klack! Sie ist gesprungen.'); } if (art === 'hakt' && !sprung && ziel > .5 && Math.random() < dt * 8) Ton.knarz();
      s += (z - s) * Math.min(1, dt * (sprung ? 16 : 9)); if (ziel >= 1 && !voll) { voll = true; Ton.klack(); } mal(); return true;
    });
    let hub = 0; const zaehl = () => { hub++; }; svg.addEventListener('pointerup', zaehl);
    waehlt((r) => {
      if (art === 'riss' ? hub < 3 : !voll) return falsch(art === 'riss' && hub < 3 ? 'Pump noch ein paar Mal, bevor du urteilst.' : 'Die Stange ist noch nicht am Anschlag.'); if (still < .9) return falsch('Wart kurz und schau, ob der Zeiger stehen bleibt.'); if (r !== art) { f++; return falsch({ gut: 'Ist die Stange wirklich ohne Ruck gelaufen, und hat der Zeiger gehalten?', hakt: 'Ist sie irgendwo hängen geblieben?', riss: 'Fällt der Zeiger wirklich zurück?' }[r]); }
      ende(f, { gut: 'Die Dose ist dicht, und die Stange läuft glatt.', hakt: 'Die Dose zieht und hält. Aber was sie bewegt, klemmt.', riss: 'Der Zeiger fällt sofort zurück. Die Membran ist gerissen.' }[art]);
    });
  }

  // ---------- Prüfung: Hebel am Turbo mit dem Finger ----------
  function hebelprobe(o) {
    const { stange } = T.werte(o.j), art = stange ? 'hakt' : 'gut'; let w = -38, ziel = -38, hand = false, lo = 0, hi = 0, f = 0, ton = 0;
    const svg = rahmen('hebelprobe', { neu: 1, ...o, text: 'Der Steller ist ab. Nimm den Hebel mit dem Finger und führ ihn ganz nach links und ganz nach rechts.' },
      `${grundbild(GRUND)}${disc(96, 150, 78, GUSS)}${disc(96, 150, 28, '#4a4038')}${ring(96, 150, 54, 3, 'rgba(0,0,0,.35)')}${wieder(12, (i) => `<path d="M-4 -60L6 -46" stroke="#cfc6ba" stroke-width="5" stroke-linecap="round" transform="translate(96 150) rotate(${i * 30})"/>`)}${box(200, 128, 100, 84, 10, ALU)}${disc(186, 172, 22, '#7c6b5b')}${box(110, 60, 14, 18, 3, STAHL)}${box(250, 60, 14, 18, 3, STAHL)}<g id="hb"></g>`,
      wahl([['gut', 'Geht leicht'], ['hakt', 'Steckt fest']]));
    const mal = () => { $('#hb').innerHTML = `<g transform="translate(186 172) rotate(${f1(w)})">${P('M-10 8L-8 -92Q0 -104 8 -92L10 8Z', STAHL, 2)}${disc(0, -88, 8, '#59646a', 1.500)}</g>${disc(186, 172, 12, '#59646a', 1.800)}`; }; mal();
    const winkel = (p) => enge(Math.atan2(p[0] - 186, 172 - p[1]) * 57.3, -38, 38);
    finger(svg, { ab: (p) => { hand = !vorbei() && p[1] < 190; if (hand) ziel = winkel(p); }, zug: (p) => { if (hand) ziel = winkel(p); }, auf: () => { hand = false; } });
    takt(svg, (dt) => {
      if (vorbei()) return false; if (!hand) return true; const alt = w; if (art === 'gut') w += (ziel - w) * Math.min(1, dt * 16); else { const z = Math.min(ziel, -4); w += enge(z - w, -30 * dt, 22 * dt); ton += dt; if (Math.abs(ziel - w) > 5 && ton > .16) { ton = 0; Ton.knarz(); brumm(12); } }
      if (ziel < -34) lo = 1; if (ziel > 34) hi += dt; if (Math.abs(w) > 37.5 && Math.abs(alt) <= 37.5) Ton.klick(); mal(); return true;
    });
    waehlt((r) => { if (!lo || hi < .4) return falsch('Führ ihn einmal ganz nach links und ganz nach rechts.'); if (r !== art) { f++; return falsch('Folgt der Hebel deinem Finger bis zum rechten Anschlag?'); } ende(f, art === 'gut' ? 'Mit einem Finger von Anschlag zu Anschlag.' : 'Auf halbem Weg ist Schluss. Die Schaufeln dahinter sind fest.'); });
  }

  // ---------- Prüfung: Stellgliedtest ----------
  function stellwahl(o) {
    const { stell } = T.werte(o.j), b = T.B(o.c), druck = b.dose === 'druck', strom = b.dose === 'strom', art = druck && stell === 'still' ? 'gut' : stell || 'gut', NAME = ['Ladedruck', 'Abgasrückführung'], da = [0, 0]; let wo = 0, zeit = 0, f = 0, takte = 0, s = 0, a = art === 'agr' ? .5 : 0;
    const ANTWORT = druck ? [['gut', 'Alles richtig'], ['stumm', 'Am Turbo still'], ['tausch', 'Teller steht'], ['agr', 'Teller bleibt offen']] : strom ? [['gut', 'Alles richtig'], ['stumm', 'Hebel steht'], ['zittert', 'Hebel hakt'], ['agr', 'Teller bleibt offen']]
      : [['gut', 'Alles richtig'], ['stumm', 'Am Turbo still'], ['still', 'Klickt, steht aber'], ...(b.agr === 'unter' ? [['tausch', 'Falsches fährt']] : []), ['zittert', 'Stange hakt'], ['agr', 'Teller bleibt offen']];
    const svg = rahmen('stellwahl', { neu: 1, ...o, text: `Wähl am Tester ein Stellglied und tipp auf „Ansteuern“. Schau, was klickt und was sich bewegt.${druck ? ' Die Stange am Turbo braucht Ladedruck, im Stand zählt dort nur das Klicken.' : ''}` },
      `${grundbild(GRUND)}${box(8, 8, 284, 62, 7, SCHIRM)}${NAME.map((n, i) => `<g id="sr${i}"><rect x="14" y="${14 + i * 26}" width="272" height="24" rx="4" fill="#2f5a46" opacity="0"/>${tx(24, 31 + i * 26, n, 15, HELL, 'start')}${tx(278, 31 + i * 26, '', 15, GELB, 'end', `id="sw${i}"`)}</g>`).join('')}<g id="sb"></g>`,
      `${reihe(taste('Ansteuern'))}${Array.from({ length: Math.ceil(ANTWORT.length / 2) }, (_, i) => wahl(ANTWORT.slice(i * 2, i * 2 + 2))).join('')}`);
    const zeile = () => NAME.forEach((_, i) => $(`#sr${i} rect`).setAttribute('opacity', i === wo ? 1 : 0)); zeile();
    const mal = () => {
      const blitz = zeit > 0 && takte % 2 && !(wo === 0 && art === 'stumm');
      $('#sb').innerHTML = `${tx(82, 92, 'Turbo', 14, HELL)}${tx(226, 92, 'Abgasrückführung', 14, HELL)}${strom ? `${L(`M98 146H${f1(118 - s * 20)}`, O, 8)}${L(`M98 146H${f1(118 - s * 20)}`, '#aab4b8', 5)}${box(24, 118, 74, 56, 8, KUNST)}${disc(60, 146, 14, STAHL)}<g transform="translate(132 180) rotate(${f1(-22 - s * 34)})">${P('M-7 6L-5 -36H7L8 6Z', STAHL, 1.600)}</g>${disc(132, 180, 8, '#59646a', 1.600)}` : zugbild(48, 146, s, druck)}
        ${box(180, 118, 92, 64, 8, ALU)}${disc(226, 150, 24, LOCH)}<ellipse cx="226" cy="150" rx="${f1(Math.max(3, 22 * (1 - a)))}" ry="22" fill="#a9927c" stroke="${O}" stroke-width="1.600"/>${tx(226, 204, a > .3 ? 'offen' : 'zu', 14, MATT)}${blitz ? `<g transform="translate(${wo ? 270 : 26} ${wo ? 112 : 108})">${wieder(6, (i) => `<path d="M0 -9V-16" stroke="${GELB}" stroke-width="2.600" transform="rotate(${i * 60 + 30})"/>`)}${disc(0, 0, 6, GELB, 1.200)}</g>` : ''}`;
    }; mal();
    finger(svg, { ab: (p) => { if (zeit > 0 || vorbei() || p[1] > 72) return; wo = p[1] < 40 ? 0 : 1; Ton.raste(); zeile(); } });
    $('#gk').onclick = () => { if (zeit > 0 || vorbei()) return; zeit = 3; takte = 0; zeig(`sw${wo}`, 'läuft …'); };
    takt(svg, (dt) => {
      if (vorbei()) return false; const ruhe = art === 'agr' ? .5 : 0;
      if (zeit > 0) {
        zeit -= dt; const t = Math.floor((3 - zeit) / .5); if (t !== takte) { takte = t; if (!(wo === 0 && art === 'stumm')) (strom || (wo && b.agr === 'strom') ? Ton.surr : Ton.klick)(); }
        const an = takte % 2 === 1 ? 1 : 0, trifft = art === 'tausch' ? 1 - wo : wo, turbo = trifft === 0 && !druck ? { gut: an, agr: an, tausch: an, stumm: 0, still: an * .07, zittert: an * .45 }[art] : 0, rueck = trifft === 1 && !(druck && art === 'tausch') ? (art === 'agr' ? .5 : an) : ruhe;
        s += (turbo - s) * Math.min(1, dt * (art === 'zittert' ? 5 : 11)) + (art === 'zittert' && an && wo === 0 ? (Math.random() - .5) * .09 : 0); a += (rueck - a) * Math.min(1, dt * 11);
        if (zeit <= 0) { da[wo] = 1; zeig(`sw${wo}`, 'getestet'); }
      } else { s += (0 - s) * Math.min(1, dt * 11); a += (ruhe - a) * Math.min(1, dt * 11); }
      s = enge(s, 0, 1); mal(); return true;
    });
    waehlt((r) => {
      if (zeit > 0) return falsch('Lass ihn erst fertig werden.'); if (!da[0] || !da[1]) return falsch(`Noch nicht angesteuert: ${NAME.filter((_, i) => !da[i]).join(', ')}.`); if (r !== art) { f++; return falsch('Steuer beide noch einmal an. Klickt es, und bewegt sich das richtige Teil?'); }
      ende(f, { gut: 'Beides klickt, und jedes Mal bewegt sich das Richtige.', stumm: strom ? 'Der Steller bekommt seinen Befehl und rührt sich nicht.' : 'Am Turbo klickt nichts. Das Ventil oder sein Kabel ist hin.', still: 'Das Ventil klickt, aber an der Stange kommt keine Kraft an.', tausch: druck ? 'Das Ventil klickt, aber der Teller rührt sich nicht. An ihm hängt der falsche Schlauch.' : 'Der Befehl geht an den Turbo, und es bewegt sich die Abgasrückführung.', zittert: 'Die Kraft ist da, aber auf halbem Weg klemmt es.', agr: 'Am Turbo passt alles. Aber der Teller der Abgasrückführung geht nicht mehr zu.' }[art]);
    });
  }

  // ---------- Prüfung: dem Schlauch mit der Lampe nachfahren ----------
  function schlauchsuche(o) {
    const { schlauch: art0 } = T.werte(o.j), b = T.B(o.c), zwei = b.agr === 'unter', art = art0 || 'gut', tausch = art === 'tausch';
    const A = 'M62 70V84Q62 96 74 96H138Q150 96 150 108V132Q150 144 162 144H226Q238 144 238 156V166', Z = 'M158 70V78Q158 86 168 86H254Q266 86 266 98V104', A2 = 'M62 70V84Q62 96 74 96H112Q124 96 124 86Q124 78 136 78H176Q190 78 200 86H254Q266 86 266 98V104', Z2 = 'M158 70V120Q158 144 172 144H226Q238 144 238 156V166', AB = 'M62 70V84Q62 96 74 96H138Q150 96 150 108V132Q150 144 162 144H186Q200 144 200 160V186';
    const weg = tausch ? A2 : art === 'ab' ? AB : A; let p = [62, 100], an = false, f = 0, seh = 0;
    const biss = `${wieder(4, (i) => L(`M${143 + i * 4} ${119 + (i % 2) * 4}l3 3`, '#dfe5e7', 1.800))}${disc(150, 117, 2.200, '#0b0d0e', .800)}${disc(150, 125, 2.200, '#0b0d0e', .800)}`, stecker = `${box(172, 126, 34, 36, 5, '#2a3034')}${L('M178 134H200M178 142H200', '#59646a', 2)}`;
    const bild = `<rect x="-40" width="440" height="400" fill="#5d686c"/>${P('M-40 150H60Q92 150 98 176L108 230H-40Z', '#7c878b')}${box(176, 22, 104, 30, 8, '#7c878b')}<g transform="translate(-18 -9)">${T.ventil(58)}</g>${zwei ? `<g transform="translate(78 -9)">${T.ventil(58)}</g>` : ''}${zwei ? L(tausch ? Z2 : Z, O, 11) + L(tausch ? Z2 : Z, KUNST, 8) + L(tausch ? Z2 : Z, LUFT, 2) : ''}${L(weg, O, 11)}${L(weg, KUNST, 8)}${L(weg, ZUG, 2)}${art === 'marder' ? biss : ''}${art === 'klemm' ? `${L('M168 144H210', O, 15)}${L('M168 144H210', '#4d575b', 11)}${L('M170 144H208', '#dfe5e7', 1.600)}` : ''}${stecker}${T.kapsel(238, 188, 22)}${zwei ? T.kapsel(266, 120, 16, '#aab4b8') : ''}${art === 'ab' ? stutzen(238, 164) : ''}`;
    const svg = rahmen('schlauchsuche', { neu: 1, ...o, text: `Leuchte dem ${zwei ? 'grünen ' : ''}Schlauch nach, vom Ventil für den Turbo bis zur goldenen Dose. Schau dir jede Stelle an.` },
      `<defs><radialGradient id="hlg"><stop offset="0" stop-color="#fff"/><stop offset=".62" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient><mask id="hlm"><rect x="-40" y="-40" width="440" height="440" fill="#242424"/><circle id="hlk" r="46" fill="url(#hlg)"/></mask></defs><rect x="-40" width="440" height="400" fill="#0d1112"/><g mask="url(#hlm)">${bild}</g>${tx(19, 42, 'Turbo', 14, HELL)}${zwei ? tx(222, 42, 'Abgasrückf.', 14, HELL) : ''}<path id="hw" d="${weg}" fill="none" stroke="none"/><g id="hp"></g>${balken}`,
      `${wahl([['gut', 'Alles heil'], ['marder', 'Angebissen']])}${wahl([['klemm', 'Eingeklemmt'], ['ab', 'Abgerutscht']])}${zwei ? wahl([['tausch', 'Vertauscht']]) : ''}`);
    const w = $('#hw'), lang = w.getTotalLength(), N = 24, ORT = Array.from({ length: N + 1 }, (_, i) => { const q = w.getPointAtLength(lang * i / N); return [q.x, q.y]; }), da = ORT.map(() => false), lampe = () => at('#hlk', { cx: f1(p[0]), cy: f1(p[1] - 22), opacity: an ? 1 : .3 }); lampe();
    finger(svg, { ab: (q) => { an = !vorbei(); p = q; lampe(); }, zug: (q) => { p = q; lampe(); }, auf: () => { an = false; lampe(); } });
    takt(svg, (dt) => { if (vorbei()) return false; if (!an) return true; ORT.forEach(([x, y], i) => { if (!da[i] && nah([p[0], p[1] - 22], x, y, 25)) { da[i] = true; seh++; if (seh % 4 === 0) Ton.raste(); } }); fort(seh / (N + 1)); return dt >= 0; });
    waehlt((r) => {
      if (seh < N * .94) return falsch('Du hast noch nicht den ganzen Schlauch gesehen.'); if (r !== art) { f++; return falsch({ gut: 'Fahr noch einmal nach. Irgendwo stimmt etwas nicht.', marder: 'Siehst du wirklich Bissspuren?', klemm: 'Ist er irgendwo wirklich platt?', ab: 'Steckt das Ende auf der Dose oder nicht?', tausch: 'Endet der Schlauch wirklich bei der falschen Dose?' }[r]); }
      ende(f, { gut: 'Vom Ventil bis zur Dose ist alles heil.', marder: 'Zwei kleine Löcher, und daneben der Abdruck von Zähnen.', klemm: 'Unter dem dicken Stecker ist er platt wie ein Strohhalm.', ab: 'Das Ende hängt neben der Dose in der Luft.', tausch: 'Er endet bei der falschen Dose. Die beiden sind vertauscht.' }[art]);
    });
  }

  // ---------- Prüfung: Ladestrecke abdrücken und das Leck suchen ----------
  function ladeleck(o) {
    const { leck, bar } = T.werte(o.j), diesel = T.ist(o.c), smart = Smart.sm(o.c), topf = Werktag.topf(o.c), art = leck || 'gut', M = uhr('yz', 150, 54, 40, 1.6, .2, 'bar'), LECK = { [smart ? 'rohr' : topf ? 'topf' : 'schlauch']: [48, 130], kuehler: [196, 186], ...(topf ? { schlauch: [262, 128] } : diesel ? { ring: [262, 128] } : smart ? { steuer: [88, 82] } : { suv: [96, 104] }) }; let p = 0, fest = false, q = [150, 134], hand = false, f = 0, t = 0; const da = {};
    const svg = rahmen('ladeleck', { neu: 1, ...o, text: 'Pump auf 1 bar, dann bleibt der Druck stehen. Führ danach den Papierstreifen an allen Verbindungen vorbei und schau, wo er flattert.' },
      `${grundbild(GRUND)}${L('M48 70V170Q48 188 66 188H96', O, 27)}${L('M48 70V170Q48 188 66 188H96', '#2b3235', 22)}${L('M48 70V170Q48 188 66 188H96', '#59646a', 2.500, .5)}${L('M196 188H246Q262 188 262 172V70', O, 25)}${L('M196 188H246Q262 188 262 172V70', '#aab4b8', 20)}${disc(48, 50, 30, ALU)}${disc(48, 50, 11, '#3a4145')}${box(92, 168, 108, 40, 5, '#8f9a9e', vf(96, 172, 100, 32, 12))}${box(86, 166, 14, 44, 4, '#2a3033')}${box(192, 166, 14, 44, 4, '#2a3033')}${topf ? `${box(24, 106, 48, 50, 8, KUNST)}${L('M24 131H72', '#59646a', 2.400)}` : diesel ? `${box(247, 119, 30, 18, 3, STAHL)}${L('M249 128H275', '#15181a', 3.400)}` : smart ? `${L('M70 66Q88 70 90 104', O, 8)}${L('M70 66Q88 70 90 104', '#a5342a', 5)}${box(74, 102, 34, 26, 5, KUNST)}${tx(91, 144, 'Taktventil', 14, HELL)}` : `${L('M60 104H88', O, 13)}${L('M60 104H88', '#2b3235', 9)}${box(82, 90, 30, 28, 6, KUNST)}`}${box(230, 26, 64, 46, 7, ALU)}${tx(262, 54, 'Motor', 14, NACHT)}${tx(48, 14, 'Turbo', 14, HELL)}${tx(146, 194, 'Kühler', 14, NACHT)}${M.bild}<g id="yl"></g><g id="yp"></g>`,
      `${reihe(taste('Druckluft<small>halten</small>'))}${wahl([['gut', 'Alles dicht'], smart ? ['rohr', 'Am Druckrohr'] : topf ? ['topf', 'Am Resonator'] : ['schlauch', 'Am Schlauch']])}${wahl([['kuehler', 'Am Kühler'], topf ? ['schlauch', 'Am Schlauch'] : diesel ? ['ring', 'Am Dichtring'] : smart ? ['steuer', 'Dünner Schlauch'] : ['suv', 'Am Umluftventil']])}`);
    halten($('#gk'), (dt) => { if (fest || vorbei()) return; p += dt * .42; if (Math.random() < dt * 14) Ton.pfff(); if (p > 1.25) { p = .3; f++; Ton.nein(); brumm(60); sag('Zu viel! Der Stopfen fliegt heraus. Bei 1 bar ist Schluss.', 'rot'); } }, () => { if (fest || vorbei()) return; if (p > .93) { fest = true; p = Math.min(p, 1.1); Ton.klack(); sag('1 bar, Hahn zu. Jetzt kommt der Papierstreifen.', 'gut'); } });
    finger(svg, { ab: (r) => { hand = !vorbei(); q = r; }, zug: (r) => { if (hand) q = [enge(r[0], 8, 292), enge(r[1], 20, 214)]; }, auf: () => { hand = false; } });
    takt(svg, (dt) => {
      if (vorbei()) { Ton.rausch(0); return false; } t += dt; if (!fest) p = Math.max(0, p - dt * (leck && p > bar ? .1 : .03)); const offen = leck && p >= bar - .02, [lx, ly] = leck ? LECK[leck] : [0, 0], weit = Math.hypot(q[0] - lx, q[1] - 26 - ly), stark = offen ? enge(1 - (weit - 14) / 40, 0, 1) : 0; M.stell(p);
      if (fest && hand) Object.entries(LECK).forEach(([k, [x, y]]) => { if (nah([q[0], q[1] - 26], x, y, 30)) da[k] = 1; }); Ton.rausch(offen ? 3200 : 0, .012 + stark * .05);
      const wind = [0, 1, 2, 3, 4].map((i) => [q[0] + stark * i * 5 + Math.sin(t * 34 - i * 1.3) * stark * 7 + Math.sin(t * 2 - i) * .8, q[1] - 26 + i * 8 - stark * i * 3]);
      $('#yp').innerHTML = `<path d="M${wind.map((a) => a.map(f1).join(' ')).join('L')}" fill="none" stroke="${O}" stroke-width="11" stroke-linejoin="round"/><path d="M${wind.map((a) => a.map(f1).join(' ')).join('L')}" fill="none" stroke="#fff7e4" stroke-width="8" stroke-linejoin="round"/>${disc(q[0], q[1] - 28, 4.500, GELB, 1.200)}`; return true;
    });
    waehlt((r) => {
      if (!fest) return falsch('Zuerst 1 bar aufpumpen. Ohne Druck bleibt jeder Riss zu.'); const fehlt = Object.keys(LECK).length - Object.keys(da).length; if (fehlt && (r === 'gut' || !da[r])) return falsch('Du warst mit dem Streifen noch nicht überall.'); if (r !== art) { f++; return falsch('Wo flattert der Streifen am stärksten?'); }
      Ton.rausch(0); ende(f, { gut: 'Nirgends rührt sich der Streifen.', schlauch: 'Unten am Schlauch flattert er. Dort ist der Riss.', kuehler: 'Seitlich am Kühler bläst es heraus.', ring: 'An der Steckverbindung bläst es heraus.', topf: 'An der Naht vom Resonator flattert er. Dort ist der Riss.', suv: 'Das Umluftventil lässt die Luft zurück.', rohr: 'Am Druckrohr flattert er. Dort ist der Riss.', steuer: 'Am dünnen Schlauch zum Taktventil zischt es heraus.' }[art]);
    });
  }

  // ---------- Prüfung: Druck vor dem Partikelfilter ----------
  function filterprobe(o) {
    const { dp: D } = T.werte(o.j), art = D[2] > 250 ? 'voll' : D[2] < 30 ? 'spinnt' : 'gut', M = uhr('fz', 68, 92, 52, 4, .5, '× 1000'), WAS = ['Zündung ein', 'Leerlauf', '2500 Umdrehungen'], da = [0, 0, 0]; let st = 0, n = 0, gas = false, halt = 0, v = 0, f = 0, warn = false, t = 0;
    const svg = rahmen('filterprobe', { neu: 1, ...o, text: 'Lies den Druck vor dem Filter dreimal ab: Motor aus, im Leerlauf und bei 2500 Umdrehungen. Halt das Gas dafür im grünen Bereich.' },
      `${grundbild(GRUND)}${M.bild}<path d="M${f1(68 + 46 * Math.sin((-130 + 2.25 * 65) / 57.3))} ${f1(92 - 46 * Math.cos((-130 + 2.25 * 65) / 57.3))}A46 46 0 0 1 ${f1(68 + 46 * Math.sin((-130 + 2.75 * 65) / 57.3))} ${f1(92 - 46 * Math.cos((-130 + 2.75 * 65) / 57.3))}" fill="none" stroke="${GRUEN}" stroke-width="7"/>${box(136, 16, 156, 160, 8, SCHIRM)}${tx(214, 40, 'Druck vor dem Filter', 14, MATT)}${tx(214, 74, '– mbar', 26, GELB, 'middle', 'id="fv"')}${WAS.map((w, i) => tx(146, 106 + i * 26, w, 14, HELL, 'start') + tx(284, 106 + i * 26, '', 15, GELB, 'end', `id="fw${i}"`)).join('')}${tx(68, 176, '', 14, HELL, 'middle', 'id="fn"')}`,
      `${reihe(taste('Zündung ein'))}${wahl([['gut', 'Filter frei'], ['voll', 'Filter voll']])}${wahl([['spinnt', 'Die Messung stimmt nicht']])}`);
    const nimm = (i) => { da[i] = 1; zeig(`fw${i}`, D[i]); Ton.raste(); }, knopf = $('#gk');
    knopf.onclick = () => { if (vorbei()) return; if (st === 0) { st = 1; Ton.klick(); nimm(0); knopf.textContent = 'Motor starten'; } else if (st === 1) { st = 2; Ton.surr(); knopf.innerHTML = 'Gas<small>halten</small>'; } };
    halten(knopf, () => { gas = st === 2 && !vorbei() && da[1] === 1; }, () => { gas = false; });
    takt(svg, (dt) => {
      if (vorbei()) return false; t += dt; const ziel = st < 2 ? 0 : gas ? 4200 : 820; n += (ziel - n) * Math.min(1, dt * (gas ? .55 : st === 2 && n > 900 ? .75 : 2.4)); M.stell(n / 1000 + (st === 2 ? Math.sin(t * 13) * .012 : 0));
      const q = st === 0 ? 0 : n < 820 ? D[0] + (D[1] - D[0]) * n / 820 : D[1] + (D[2] - D[1]) * Math.min(1.3, (n - 820) / 1680); v += (q - v) * Math.min(1, dt * 6); zeig('fv', st ? `${Math.max(0, Math.round(v))} mbar` : '– mbar'); zeig('fn', st === 2 ? `${Math.round(n / 10) * 10} U/min` : '');
      if (st === 2 && !da[1] && n > 780) nimm(1); if (da[1] && !da[2]) { if (n > 2250 && n < 2750) { halt += dt; if (halt > 1.1) { nimm(2); sag('Alle drei Werte sind da.', 'gut'); } } else halt = Math.max(0, halt - dt); }
      if (n > 3300 && !warn) { warn = true; f++; Ton.nein(); sag('Zu viel Gas! Bleib im grünen Bereich.', 'rot'); } return true;
    });
    waehlt((r) => { if (da.some((x) => !x)) return falsch(`Es fehlt noch: ${WAS.filter((_, i) => !da[i]).join(', ')}.`); if (r !== art) { f++; return falsch('Bei 2500 Umdrehungen sind 80 bis 250 mbar gesund. Darüber staut es sich, und fast null kann nicht sein.'); } ende(f, { gut: 'Der Filter lässt das Abgas gut durch.', voll: 'Vor dem Filter staut sich das Abgas.', spinnt: 'Mit Gas muss der Druck steigen. Hier rührt er sich nicht, also stimmt die Messung nicht.' }[art]); });
  }

  // ---------- Prüfung: Drallklappen vom Anfang bis zum Ende fahren ----------
  function drallweg(o) {
    const { drall } = T.werte(o.j), art = drall || 'gut', X = (s) => 44 + s / 95 * 238, Y = (a) => 118 - a / 30 * 88, fehler = (s) => ({ gut: 1.2 + Math.sin(s / 7) * .7, steller: 18 + Math.sin(s / 6) * .6, koks: s < 48 ? 1.5 + s * .05 : s < 60 ? 4 + (s - 48) * .55 : 24 + Math.sin(s / 5) * .8 }[art]), da = Array(20).fill(false), punkt = Array(20).fill(null); let s = 0, ist = 0, hand = false, f = 0;
    const svg = rahmen('drallweg', { neu: 1, ...o, text: 'Zieh den Regler langsam von 0 bis 95 %. Die Kurve zeigt, wie weit die Klappen vom Befehl entfernt sind.' },
      `${grundbild(GRUND)}${box(6, 8, 288, 126, 8, SCHIRM)}${[0, 10, 20].map((a) => L(`M44 ${f1(Y(a))}H284`, '#2c4438', 1) + tx(38, f1(Y(a) + 5), `${a} %`, 13, MATT, 'end')).join('')}${L(`M44 ${f1(Y(15))}H284`, ROT, 1.800).replace('/>', ' stroke-dasharray="6 4"/>')}${tx(282, f1(Y(15) - 5), 'ab hier Fehlercode', 13, '#ff9a8a', 'end')}${tx(50, 26, 'Abweichung', 13, GELB, 'start')}<path id="qk" fill="none" stroke="${GELB}" stroke-width="3.400" stroke-linejoin="round" stroke-linecap="round"/><g id="qf"></g><g id="qr"></g>`,
      `${wahl([['gut', 'Läuft sauber mit'], ['koks', 'Hängt und springt']])}${wahl([['steller', 'Überall gleich daneben']])}`);
    const mal = () => {
      $('#qf').innerHTML = [0, 1, 2, 3].map((i) => `${box(50 + i * 54, 144, 40, 30, 5, '#8f9a9e')}<g transform="translate(${70 + i * 54} 159) rotate(${f1(-ist * .85)})">${box(-16, -2.500, 32, 5, 2, art === 'koks' ? '#2b2622' : '#c9a24a')}</g>`).join('');
      $('#qr').innerHTML = `${L('M44 200H282', '#1f2628', 7)}${L(`M44 200H${f1(X(s))}`, GELB, 4)}${disc(f1(X(s)), 200, 13, '#f1f2ee', 2)}${tx(f1(X(s)), 205, Math.round(s), 13, NACHT)}`; let d = '', zu = true; punkt.forEach((y, i) => { if (y === null) { zu = true; return; } d += `${zu ? 'M' : 'L'}${f1(X(i * 5))} ${f1(Y(y))}`; zu = false; }); at('#qk', { d: d || 'M0 0' });
    }; mal();
    const zieh = (p) => { if (vorbei() || !hand) return; s = enge((p[0] - 44) / 238 * 95, 0, 95); };
    finger(svg, { ab: (p) => { hand = p[1] > 140; zieh(p); }, zug: zieh, auf: () => { hand = false; } });
    takt(svg, (dt) => {
      if (vorbei()) return false; const ziel = Math.max(0, s - fehler(s)), alt = ist; ist += enge(ziel - ist, -90 * dt, 90 * dt); if (Math.abs(ist - alt) > .3 && Math.random() < dt * 12) Ton.surr();
      const i = Math.round(s / 5); if (Math.abs(ist - ziel) < 1.5 && Math.abs(s - i * 5) < 2.6 && !da[i]) { da[i] = true; punkt[i] = fehler(i * 5); if (art === 'koks' && i === 12) { Ton.klong(); brumm(25); } } mal(); return true;
    });
    waehlt((r) => { const n = da.filter(Boolean).length; if (n < 17) return falsch(n < 4 ? 'Zieh zuerst den Regler.' : 'Die Kurve hat noch Lücken. Zieh langsamer und bis ganz nach rechts.'); if (r !== art) { f++; return falsch('Schau auf die Form der Kurve. Ist sie flach, liegt sie hoch, oder macht sie einen Sprung?'); } ende(f, { gut: 'Die Klappen folgen dem Befehl.', koks: 'Zuerst geht es, dann bleiben die Klappen hängen und springen. So klemmt etwas.', steller: 'Überall gleich weit daneben. So misst etwas falsch.' }[art]); });
  }

  // ---------- Prüfung: Endoskop im Abgaskühler ----------
  function rohrblick(o) {
    const nass = !!T.werte(o.j).nass, art = nass ? 'nass' : 'gut', R = Array.from({ length: 34 }, () => [rnd(0, 360), rnd(.5, .96), rnd(3, 8), Math.random()]); let z = 0, p = [150, 110], hand = false, f = 0, t = 0, an = 0, sperr = 0;
    const svg = rahmen('rohrblick', { neu: 1, ...o, text: 'Leg den Finger auf die Mitte vom Rohr und folg ihr. Solang du in der Mitte bleibst, schiebt sich das Endoskop hinein.' },
      `<rect x="-40" width="440" height="400" fill="#0d1112"/><clipPath id="rc"><circle cx="150" cy="110" r="100"/></clipPath><g id="rb" clip-path="url(#rc)"></g>${ring(150, 110, 100, 5, '#30383c')}<g id="rf"></g>${balken}`, wahl([['gut', 'Trocken und matt'], ['nass', 'Nass, es glänzt']]));
    const mitte = () => [150 + Math.sin(t * .9) * 34 * Math.min(1, z * 4), 110 + Math.sin(t * 1.3 + 1) * 24 * Math.min(1, z * 4)];
    finger(svg, { ab: (q) => { hand = !vorbei(); p = q; }, zug: (q) => { p = q; }, auf: () => { hand = false; } });
    takt(svg, (dt) => {
      if (vorbei()) return false; t += dt; const [mx, my] = mitte(), weit = Math.hypot(p[0] - mx, p[1] - my); sperr = Math.max(0, sperr - dt);
      if (hand && z < 1) { if (weit < 30) { z = Math.min(1, z + dt * .19); an += dt; if (an > .5) { an = 0; Ton.raste(); } } else if (weit > 58 && !sperr) { sperr = 1.6; f = Math.min(2, f + 1); Ton.knarz(); brumm(25); sag('Die Linse streift an der Wand. Zurück in die Mitte.', 'rot'); } if (z === 1) sag('Tiefer geht es nicht. Schau dir die Wand an.', 'gut'); } fort(z);
      const lauf = z * 7, feucht = nass ? enge((z - .3) * 3, 0, 1) : 0;
      $('#rb').innerHTML = `<rect x="40" width="220" height="220" fill="${nass ? '#3a332c' : '#57504a'}"/>${[0, 1, 2, 3, 4, 5].map((i) => { const k = ((i + 1 - lauf % 1) / 6) ** 1.8, x = 150 + (mx - 150) * (1 - k), y = 110 + (my - 110) * (1 - k), r = 8 + k * 112; return [k, `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${nass ? '#241f1a' : '#3b3530'}" fill-opacity="${f1(.55 - k * .3)}" stroke="#1a1613" stroke-width="${f1(1.5 + k * 4)}"/>`]; }).sort((a, b) => b[0] - a[0]).map((a) => a[1]).join('')}
        ${R.map(([w, r, g, h], i) => { const k = (((r + i * .13 - lauf * .16) % 1) + 1) % 1, x = mx + (150 - mx) * k + Math.sin(w / 57.3) * (12 + k * 86), y = my + (110 - my) * k - Math.cos(w / 57.3) * (12 + k * 86), q = g * (.35 + k); return nass ? `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(q * 1.500)}" ry="${f1(q)}" fill="#14100d"/>${feucht ? `<ellipse cx="${f1(x - q * .3)}" cy="${f1(y - q * .35)}" rx="${f1(q * .7)}" ry="${f1(q * .24)}" fill="#fff" opacity="${f1(feucht * .85)}"/>${h > .62 ? `<path d="M${f1(x + q)} ${f1(y - 3)}l3 -4l3 4l-3 4z" fill="#f0a6c4" opacity="${f1(feucht)}"/>` : ''}` : ''}` : `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(q * .8)}" fill="${h > .5 ? '#6b635b' : '#2c2723'}" opacity=".7"/>`; }).join('')}<circle cx="${f1(mx)}" cy="${f1(my)}" r="9" fill="#050606"/>`;
      $('#rf').innerHTML = z < 1 ? ring(f1(mx), f1(my), 26, 2.500, weit < 30 && hand ? GRUEN : GELB) : ''; return true;
    });
    waehlt((r) => { if (z < 1) return falsch('Du bist noch nicht weit genug drin.'); if (r !== art) { f++; return falsch('Schau, ob die Wand Licht zurückwirft.'); } ende(f, nass ? 'Nasser Schlamm mit rosa Kristallen. Hier kommt Kühlwasser herein.' : 'Trockener Ruß, wie es sein soll.'); });
  }

  // ---------- Prüfung: die zwei gleichen Ventile tauschen ----------
  function ventiltausch(o) {
    const d = T.werte(o.j), S = T.B(o.c).soll, art = d.ventil ? 'wandert' : 'gleich', X = [86, 214], M = uhr('vz', 86, 172, 40, 3, .5, '× 1000'); let platz = [0, 1], hand = -1, q = [0, 0], zeit = 0, v = 1000, a = 0, f = 0, vorher = false, nachher = false;
    const svg = rahmen('ventiltausch', { neu: 1, ...o, text: 'Fahr zuerst eine kurze Probe. Dann zieh ein Ventil auf den Platz vom anderen und fahr noch einmal.' },
      `${grundbild(GRUND)}${X.map((x, i) => `${box(x - 34, 26, 68, 68, 8, '#3f4946')}${tx(x, 18, ['Turbo', 'Abgasrückführung'][i], 14, HELL)}`).join('')}${schlauch('M86 94V128', ZUG)}${schlauch('M214 94V134', ZUG)}${M.bild}${box(174, 138, 80, 52, 8, ALU)}<g id="va"></g><g id="vv"></g>`,
      `${reihe(taste('Kurze Probefahrt'))}${wahl([['wandert', 'Wandert mit'], ['gleich', 'Kein Unterschied']])}`);
    const tot = (i) => d.ventil === 'turbo' && platz[i] === 0;
    const mal = () => { $('#vv').innerHTML = [0, 1].map((i) => { const k = platz[i], [x, y] = hand === i ? q : [X[i], 58]; return `<g transform="translate(${f1(x - 22)} ${f1(y - 47)})">${T.ventil(0)}${box(12, 34, 20, 15, 3, k ? LUFT : GELB)}${tx(22, 46, k ? 'B' : 'A', 13, NACHT)}</g>`; }).join(''); $('#va').innerHTML = `${disc(214, 164, 20, LOCH)}<ellipse cx="214" cy="164" rx="${f1(Math.max(3, 18 * (1 - a)))}" ry="18" fill="#a9927c" stroke="${O}" stroke-width="1.600"/>${tx(214, 208, zeit > 0 ? (a > .3 ? 'öffnet' : 'rührt sich nicht') : '', 14, HELL)}`; }; mal();
    finger(svg, { ab: (p) => { if (vorbei() || zeit > 0) return; hand = [0, 1].findIndex((i) => nah(p, X[i], 60, 44)); if (hand >= 0) { q = p; Ton.klick(); mal(); } }, zug: (p) => { if (hand >= 0) { q = p; mal(); } }, auf: () => { if (hand < 0) return; const i = hand; hand = -1; if (nah(q, X[1 - i], 60, 50)) { platz = [platz[1], platz[0]]; Ton.klack(); brumm(20); sag('Getauscht. Noch eine Probe.', 'gut'); if (!vorher) { f++; sag('Getauscht, aber du weißt nicht, wie es vorher war.', 'rot'); } } mal(); } });
    $('#gk').onclick = () => { if (zeit > 0 || vorbei()) return; zeit = 2.6; Ton.surr(); };
    takt(svg, (dt) => {
      if (vorbei()) return false; if (zeit > 0) { zeit -= dt; if (zeit <= 0) { if (platz[0] === 0) vorher = true; else nachher = true; } }
      const lade = zeit > .4 ? (tot(0) ? T.istdruck(d, o.c) : d.ventil ? S : d.kurve ? T.istdruck(d, o.c) : S) : 1000, auf = zeit > .4 && !tot(1) ? 1 : 0; v += (lade - v) * Math.min(1, dt * 3.5); a += ((d.stell === 'agr' ? .5 : auf) - a) * Math.min(1, dt * 6); M.stell(v / 1000); mal(); return true;
    });
    waehlt((r) => { if (zeit > 0) return falsch('Fahr die Probe zu Ende.'); if (!vorher || !nachher) return falsch(!vorher ? 'Zuerst eine Probe mit den Ventilen, wie sie waren.' : 'Tausch die beiden, und dann noch eine Probe.'); if (r !== art) { f++; return falsch('Vergleich beide Proben: Ist der Ladedruck jetzt anders, und was macht die Abgasrückführung?'); } ende(f, art === 'wandert' ? 'Der Fehler ist mit dem Ventil A umgezogen. Es ist kaputt.' : 'Alles wie vorher. An den Ventilen liegt es nicht.'); });
  }

  // ---------- Arbeit: jeden Schlauch an seinen Anschluss ----------
  function schlauchplan(o) {
    const b = T.B(o.c), druck = b.dose === 'druck', PORT = [[druck ? '' : 'U', 48, 78], ['T', 82, 78], ['E', 116, 78], ...(b.agr === 'unter' ? [['T', 226, 78]] : [])], ZIEL = [druck ? 'Ladedruck' : 'Speicher', druck ? 'Druckdose' : 'Dose Turbo', 'Luftfilter', ...(b.agr === 'unter' ? ['Abgasventil'] : [])], n = PORT.length, ORD = ZIEL.map((_, i) => i).sort(() => Math.random() - .5), XZ = (k) => 150 + (ORD.indexOf(k) - (n - 1) / 2) * (n > 3 ? 72 : 92), F = [druck ? GELB : SAUG, ZUG, LUFT, '#c9a9e0'], fest = {}; let von = -1, q = [0, 0], f = 0;
    if (ORD.every((x, i) => x === i)) ORD.reverse();
    const svg = rahmen('schlauchplan', { titel: 'Schläuche nach Plan aufstecken', ...o, text: `Zieh von jedem Anschluss einen Schlauch dorthin, wo er hingehört.${druck ? ' Der Anschluss ohne Buchstaben bekommt den Ladedruck,' : ' U wie Unterdruck,'} T führt zur Dose, E entlüftet.` },
      `${grundbild(GRUND)}${box(28, 12, 108, 56, 8, KUNST)}${tx(82, 32, 'Turbo', 14, HELL)}${b.agr === 'unter' ? `${box(176, 12, 100, 56, 8, KUNST)}${tx(226, 32, 'Abgasrückf.', 14, HELL)}` : ''}${PORT.map(([t, x, y]) => box(x - 9, y - 12, 18, 18, 3, '#8d979b') + tx(x, 58, t, 16, HELL)).join('')}${ZIEL.map((t, k) => `${box(XZ(k) - 33, 176, 66, 34, 6, '#ffe9a6')}${tx(XZ(k), 198, t, 14, NACHT)}${disc(XZ(k), 174, 7, '#8d979b', 1.600)}`).join('')}<g id="wl"></g>`, '');
    const bogen = (x, y, u, v) => `M${f1(x)} ${f1(y)}C${f1(x)} ${f1(y + 44)} ${f1(u)} ${f1(v - 44)} ${f1(u)} ${f1(v)}`, mal = () => { $('#wl').innerHTML = Object.keys(fest).map((i) => schlauch(bogen(PORT[i][1], 84, XZ(+i), 170), F[i])).join('') + (von < 0 ? '' : schlauch(bogen(PORT[von][1], 84, q[0], q[1]), F[von])) + PORT.map(([, x], i) => (fest[i] || von === i ? '' : `<g class="nz">${ring(x, 78, 13, 3, GELB)}</g>`)).join(''); }; mal();
    finger(svg, { ab: (p) => { if (vorbei()) return; const l = PORT.map(([, x], i) => [Math.hypot(p[0] - x, (p[1] - 72) * .6), i]).filter(([w, i]) => w < 26 && !fest[i]).sort((a, c) => a[0] - c[0]); von = l.length ? l[0][1] : -1; if (von >= 0) { q = p; Ton.klick(); mal(); } }, zug: (p) => { if (von >= 0) { q = p; mal(); } }, auf: () => {
      if (von < 0) return; const i = von, k = ZIEL.findIndex((_, z) => Math.abs(q[0] - XZ(z)) < 36 && q[1] > 146); von = -1;
      if (k === i) { fest[i] = 1; Ton.klack(); brumm(14); if (Object.keys(fest).length === n) { mal(); return ende(f, 'Jeder Schlauch sitzt dort, wo er hingehört.'); } } else if (k >= 0) { f++; falsch({ 0: druck ? 'Hier muss der Ladedruck hinein, sonst weiß das Ventil nichts von ihm.' : 'U wie Unterdruck: Hier wird gesaugt. Also gehört hier hin, woher der Unterdruck kommt.', 1: 'T führt zu dem, was das Ventil bewegen soll.', 2: 'E ist die Entlüftung. Dort muss saubere Luft hinein.', 3: 'Dieses Ventil bewegt etwas anderes als den Turbo.' }[i]); } mal();
    } });
  }

  // ---------- Arbeit: Stange der neuen Dose einstellen ----------
  function stangenanschlag(o) {
    const druck = T.B(o.c).dose === 'druck', M = uhr('jz', 60, 56, 40, 1000, 100, 'mbar'), VOLL = druck ? 700 : 530; let p = 0, g = rnd(2.4, 3.6), f = 0, st = 0, gedreht = 0, warn = 0;
    const svg = rahmen('stangenanschlag', { titel: 'Stange der neuen Dose einstellen', ...o, text: `Pump, bis die Dose mit voller Kraft zieht. Dann dreh die Mutter im Kreis, bis der Hebel den Anschlag gerade berührt.` },
      `${grundbild(GRUND)}${M.bild}<g id="jb"></g>${box(182, 14, 106, 44, 6, SCHIRM)}${tx(235, 30, 'Luft am Anschlag', 13, MATT)}${tx(235, 50, '', 17, GELB, 'middle', 'id="jg"')}`, reihe(taste('Pumpen<small>halten</small>')));
    const mal = () => { const zu = p > VOLL * .9, s = enge(p / VOLL, 0, 1), w = -26 + s * 38 - Math.max(0, g) * 5.4 * s; M.stell(p); zeig('jg', zu ? `${komma(Math.max(0, g), 1)} mm` : '–');
      $('#jb').innerHTML = `${L(`M96 150H${f1(196 + s * 10)}`, O, 10)}${L(`M96 150H${f1(196 + s * 10)}`, '#aab4b8', 7)}<g transform="translate(140 150)">${wieder(6, (i) => L(`M${-14 + i * 5.600} -4V4`, '#59646a', 1))}</g><g transform="translate(152 150)">${box(-10, -15, 20, 30, 3, STAHL)}${L(`M-10 ${f1(-9 + (gedreht / 24) % 9)}H10M-10 ${f1(0 + (gedreht / 24) % 9)}H10`, '#59646a', 1.600)}</g>${T.kapsel(62, 150, 36, druck ? '#aab4b8' : '#c9a24a')}<g transform="translate(212 196) rotate(${f1(w)})">${P('M-9 8L-7 -58H7L9 8Z', STAHL, 1.800)}</g>${disc(212, 196, 10, '#59646a', 1.800)}${box(236, 132, 44, 16, 3, '#8d979b')}${box(228, 134, 12, 12, 2, STAHL)}`; }; mal();
    halten($('#gk'), (dt) => { if (st || vorbei()) return; p += dt * 330; if (Math.random() < dt * 9) Ton.pfff(); if (p >= VOLL) { p = VOLL; st = 1; Ton.klack(); sag('Sie zieht mit voller Kraft und hält. Jetzt die Mutter.', 'gut'); $('#gk').innerHTML = 'Kontern'; $('#gk').onclick = kontern; } mal(); }, () => {});
    const kreis = kreisen((w) => { if (!st || vorbei()) return; gedreht += w; g -= w / 360 * 1.3; if (Math.floor(gedreht / 40) !== Math.floor((gedreht - w) / 40)) Ton.raste(); if (g < -.35 && !warn) { warn = 1; f++; Ton.knarz(); brumm(40); sag('Zu kurz! Der Hebel drückt schon gegen den Anschlag, die Stange biegt sich. Ein Stück zurück.', 'rot'); } if (g > -.1) warn = 0; g = Math.max(-.7, g); mal(); });
    finger(svg, { ab: (q) => kreis.ab(q), zug: (q) => kreis.zug(q) });
    const kontern = () => { if (vorbei() || st !== 1) return; if (g > .22) { f++; return falsch('Da ist noch Luft. So kommt der Hebel nie ganz an den Anschlag.'); } if (g < -.2) { f++; return falsch('Zu kurz. Die Stange steht unter Spannung.'); } Ton.klack(); ende(f, 'Der Hebel liegt gerade an, und die Kontermutter ist fest.'); };
  }

  // ---------- Welches Teil bekommt welches Spiel? ----------
  const RUSS = ['#17120f', '#2b2622', '#3a322b'], ringe = (r, n, dreh) => wieder(n, (i) => `<path d="M-6 ${-r - 14}L8 ${-r + 6}" stroke="#cfc6ba" stroke-width="7" stroke-linecap="round" transform="translate(150 112) rotate(${i * 360 / n + dreh})"/>`);
  const ventilbild = () => `${grundbild(GRUND)}${box(46, 20, 208, 184, 18, ALU)}${disc(150, 112, 76, '#7c878b')}${disc(150, 112, 62, LOCH)}<ellipse cx="150" cy="112" rx="46" ry="56" fill="#a9927c" stroke="${O}" stroke-width="2"/>${L('M150 50V174', '#aab4b8', 7)}`;
  const schaufelbild = () => `${grundbild(GRUND)}${disc(150, 112, 106, GUSS)}${ring(150, 112, 88, 4, 'rgba(0,0,0,.35)')}${ringe(62, 12, 0)}${disc(150, 112, 34, '#4a4038')}${wieder(9, (i) => `<path d="M0 -32Q8 -20 3 -8" stroke="#cfc6ba" stroke-width="4" fill="none" transform="translate(150 112) rotate(${i * 40})"/>`)}${disc(150, 112, 8, STAHL)}`;
  const klappenbild = () => `${grundbild(GRUND)}${box(6, 40, 288, 140, 12, ALU)}${[0, 1, 2, 3].map((i) => `${box(20 + i * 68, 58, 54, 104, 24, LOCH)}${box(22 + i * 68, 96, 50, 28, 8, '#c9a24a')}`).join('')}${L('M8 110H292', O, 9)}${L('M8 110H292', '#aab4b8', 6)}`;
  const kupplungsbild = () => `${grundbild(GRUND)}${box(18, 66, 116, 92, 8, ALU)}${box(166, 58, 120, 108, 8, STAHL)}${disc(150, 112, 88, '#aab4b8')}${disc(150, 112, 74, '#7c878b')}${ring(150, 112, 74, 11, '#15181a')}${disc(150, 112, 58, LOCH)}`;
  Object.assign(GRIFFPLAN, {
    'lade.schlaeuche': { nach: ['schlauchplan', {}], tun: ['schlauchplan', { neu: 1 }] },
    'lade.dose': { tun: ['stangenanschlag', { neu: 1 }] },
    'lade.steller': { tun: ['endlagen', { titel: 'Anschläge vom Steller anlernen', text: 'Lass den Steller ganz auf fahren. Steht er am Anschlag, springt der Strom hoch. Genau dann tippst du auf „Merken“.', enden: ['auf', 'zu'], gut: 'Beide Anschläge sind gemerkt. Von jetzt an weiß er, wo der Hebel steht.',
      teil: (w) => `${disc(94, 132, 58, GUSS)}${disc(94, 132, 20, '#4a4038')}${wieder(10, (i) => `<path d="M-4 -44L5 -32" stroke="#cfc6ba" stroke-width="4" stroke-linecap="round" transform="translate(94 132) rotate(${f1(i * 36 + w * 24)})"/>`)}${box(24, 34, 62, 44, 6, KUNST)}${disc(56, 56, 11, STAHL)}${L(`M56 56L${f1(120 + w * 26)} ${f1(62 + w * 6)}`, '#aab4b8', 5)}<g transform="translate(140 106) rotate(${f1(-26 + w * 48)})">${P('M-6 6L-5 -44H5L6 6Z', STAHL, 1.600)}</g>${disc(140, 106, 8, '#59646a', 1.600)}` }] },
    'lade.agr': { tun: ['wisch', { bild: ventilbild, feld: [150, 112, 64], n: 46, farbe: RUSS, titel: 'Ruß herauskratzen', text: 'Einweichen, warten, dann alles herauswischen, bis der Teller rundherum frei ist.', gut: 'Der Teller geht leicht auf und schließt rundherum.' }] },
    'abgas.turbo': { ...GRIFFPLAN['abgas.turbo'], tun: ['wisch', { bild: schaufelbild, feld: [150, 112, 84, 40], n: 58, farbe: RUSS, titel: 'Leitschaufeln freibekommen', text: 'Reiniger einwirken lassen und den Ruß rundherum aus den Schaufeln wischen. Mit Gewalt verbiegt man sie nur.', gut: 'Der Ring geht mit zwei Fingern von Anschlag zu Anschlag.' }] },
    'lade.drall': { tun: ['wisch', { bild: klappenbild, feld: [150, 110, 128, 0, .36], n: 60, farbe: RUSS, titel: 'Klappen und Welle entkoken', text: 'Der Belag ist zäh wie Teer. Wisch jede Klappe und die ganze Welle frei.', gut: 'Die Welle dreht sich mit einem Finger.' }] },
    'lade.fuehler': { tun: ['wisch', { bild: Motorbau.BILD.drucksensor, tropfen: 1, feld: [150, 112, 30], n: 26, farbe: RUSS, titel: 'Fühler sauber machen', text: 'Sprüh Reiniger hinein und tupf den schwarzen Schlamm heraus. Nie mit einem Draht hineinstochern.', gut: 'Die Öffnung ist frei und trocken.' }] },
    'lade.rohr': { tun: ['naht', { stil: 'oel', pfad: 'M150 38A74 74 0 1 1 149.900 38Z', vb: '0 0 300 220', bild: kupplungsbild, titel: 'Dichtring dünn einölen', text: 'Der neue Ring liegt in der Nut. Zieh einmal rundherum, dann rutscht er beim Zusammenstecken und schneidet sich nicht auf.', gut: 'Rundherum ein dünner Film. Der Ring rutscht ohne Falte hinein.' }] },
  });
  Object.assign(Griff, { ladekurve, dreidruecke, unterdruckuhr, abklemmen, dosenpumpe, hebelprobe, stellwahl, schlauchsuche, ladeleck, filterprobe, drallweg, rohrblick, ventiltausch, schlauchplan, stangenanschlag });
})();
