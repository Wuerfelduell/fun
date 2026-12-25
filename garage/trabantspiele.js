/* Handspiele für den Trabant 601.
   Prüfungen: zsteckerhand, zkerzen, zkontakte, znocken, zblitz, zdurchlauf, zschwimmer, zriemen, zabdruecken, zkolbendruck, zklang, zschlitz. Ihre Werte kommen aus Trabant.werte(j) in trabantpruef.js.
   zkontakte, znocken, zschwimmer und zriemen sind zugleich Arbeiten: Ohne o.pid wird eingestellt statt gemessen.
   Arbeiten: totpunkt (Zündzeitpunkt mit Messuhr und Prüflampe), gemisch (Öl ins Benzin), ausbrennen (Vorschalldämpfer), duesentausch, abschmieren, heizknopf, pedalspiel.
   Welches Teil am Trabant welches Spiel bekommt, steht am Ende in ZWEITAKTPLAN. */
(() => {
  const { enge, brumm, takt, finger, halten, kreisen, rahmen, schluss, vorbei, sag, tx, taste, reihe, at, grundbild, balken, fort } = Griff, { box, disc, ring, P, L, hose, rays } = Zeichne;
  const { $, O, GELB, GRUEN, ROT, NACHT, HELL, STAHL, GUSS, LOCH, rnd, f1, komma, zeig, wahl, waehlt, falsch } = Griff.helfer, ALU = 'url(#mAlu)', MESSING = '#c9a24a', BENZIN = '#d9b45a', GUMMI = '#22282b', GRUND = '#4d5654', BLECH = '#2b3235';
  const T = Trabant, vz = () => (Math.random() < .5 ? -1 : 1), ende = (f, t) => schluss(Math.min(3, f), t), wieder = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
  /** Unterschied zweier Winkel, -180 bis 180 */
  const diff = (a, b) => ((((a - b + 180) % 360) + 360) % 360) - 180;
  const minuten = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  /** Runde Lupe, ihr Inhalt steht in der Gruppe id */
  const lupe = (id, x, y, r, f = '#e3e7dc') => `<clipPath id="${id}k"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath>${disc(x, y, r + 5, '#2a2f32')}<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/><g clip-path="url(#${id}k)" id="${id}"></g>${ring(x, y, r - 2, 2, 'rgba(255,255,255,.5)')}`;
  /** Ein Finger, seine Kuppe liegt bei (0, 0), er kommt von unten */
  const fingerbild = P('M-12 9Q-12 -5 0 -5Q12 -5 12 9V84H-12Z', '#d9a06a') + P('M-6 8Q-6 0 0 0Q6 0 6 8V14Q0 17 -6 14Z', '#f3d3b2', 1);
  /** Messuhr mit hundert Teilstrichen, der Zeiger hat die Kennung id. Ein ganzer Umlauf ist ein Millimeter. */
  const uhrbild = (id, x, y, r) => `${disc(x, y, r + 5, '#30383c')}${disc(x, y, r, '#f1f2ee')}${wieder(50, (i) => `<g transform="rotate(${f1(i * 7.2)} ${x} ${y})">${L(`M${x} ${y - r + 2}v${i % 5 ? 4 : 8}`, O, i % 5 ? 1 : 2)}</g>`)}${wieder(10, (i) => { const a = i * 36 / 57.3; return tx(x + Math.sin(a) * (r - 18), y - Math.cos(a) * (r - 18) + 5, i * 10, 13, O); })}<path id="${id}" d="M${x - 2} ${y + 10}L${x - 1} ${y - r + 9}h2L${x + 2} ${y + 10}Z" fill="${ROT}" stroke="${O}" stroke-width=".8"/>${disc(x, y, 5, '#30383c')}`;
  const uhrsteht = (id, x, y, mm) => at(`#${id}`, { transform: `rotate(${f1(mm * 360)} ${x} ${y})` });
  /** Der Unterbrecher (360 x 400) verkleinert, seine Mitte liegt bei (x, y) */
  const brett = (inhalt, s, x, y) => `<g transform="translate(${f1(x - T.UB[0] * s)} ${f1(y - T.UB[1] * s)}) scale(${s})">${inhalt}</g>`;

  // ---------- Kerzenstecker anfassen: Welcher Zylinder hat gearbeitet? ----------
  function zsteckerhand(o) {
    const { warm } = T.werte(o.j), X = { 1: 212, 2: 88 }, Y = 104, da = {}; let an = false, zeit = 0, f = 0, beim = 0, halt = 0, stich = false;
    const svg = rahmen('zsteckerhand', { neu: 1, ...o, text: 'Lass den Motor zwei Minuten laufen und stell ihn ab. Leg dann den Finger der Reihe nach auf beide Kerzenstecker.' },
      `${grundbild(GRUND)}<g id="zm">${box(16, 146, 268, 90, 10, BLECH)}${L('M30 158H270', '#fff', 2, .16)}${[1, 2].map((n) => `${hose(`M${X[n]} ${Y - 30}Q${X[n]} 34 ${X[n] + (n === 1 ? 46 : -46)} -14`, 9, GUMMI)}${disc(X[n], 150, 24, LOCH)}${P(`M${X[n] - 13} ${Y - 32}H${X[n] + 13}L${X[n] + 18} ${Y + 14}V${Y + 48}H${X[n] - 18}V${Y + 14}Z`, '#1f2426')}${L(`M${X[n] - 7} ${Y - 26}V${Y + 40}`, '#fff', 2.6, .22)}${L(`M${X[n] - 18} ${Y + 22}H${X[n] + 18}M${X[n] - 18} ${Y + 32}H${X[n] + 18}`, '#4a5458', 2)}${tx(X[n], 204, `Zylinder ${n}`, 17, HELL)}`).join('')}</g><g id="zw"></g><g id="zf" opacity="0">${fingerbild}</g>${tx(150, 30, '0:00', 22, HELL, 'middle', 'id="zu"')}`,
      `${reihe(taste('Motor starten', 'ga'))}${wahl([['0', 'Gleich'], ['1', '1 kühl'], ['2', '2 kühl']])}`);
    const wellen = () => { $('#zw').innerHTML = [1, 2].filter((n) => da[n]).map((n) => wieder(warm[n - 1] ? 3 : 1, (i) => L(`M${X[n] + 30 + i * 13} ${Y + 26}q7 -9 0 -18q-7 -9 0 -18`, warm[n - 1] ? '#ff9a5a' : '#8fb8c9', 4))).join(''); };
    takt(svg, (dt) => {
      if (vorbei()) return false; if (an) { zeit = Math.min(300, zeit + dt * 26); zeig('zu', minuten(zeit)); at('#zm', { transform: `translate(${f1(rnd(-1, 1))} ${f1(rnd(-1, 1))})` }); if (Math.random() < dt * 9) Ton.surr(); }
      if (beim && !an && zeit >= 100) { halt += dt; if (halt > .5 && !da[beim]) { da[beim] = 1; brumm(15); Ton.plopp(); wellen(); } } return true;
    });
    const fass = (p) => {
      if (vorbei()) return; const n = [1, 2].find((k) => Math.abs(p[0] - X[k]) < 34 && p[1] > Y - 40 && p[1] < Y + 60) || 0; at('#zf', { opacity: n ? 1 : 0, transform: n ? `translate(${X[n]} ${Y + 8})` : '' }); if (n !== beim) { beim = n; halt = 0; } if (!n || stich) return;
      if (an) { stich = true; f++; Ton.brzz(); brumm(220); return falsch('Autsch! Im Stecker sind über zehntausend Volt. Zuerst abstellen, dann anfassen.'); } if (zeit < 100) sag('Noch kalt. In zwei Minuten sind sie warm genug für einen Vergleich.');
    };
    finger(svg, { ab: fass, zug: fass, auf: () => { stich = false; beim = 0; at('#zf', { opacity: 0 }); } });
    $('#ga').onclick = () => { if (vorbei()) return; an = !an; (an ? Ton.surr : Ton.klack)(); $('#ga').textContent = an ? 'Motor abstellen' : 'Motor starten'; if (!an) at('#zm', { transform: '' }); };
    waehlt((q) => { if (!da[1] || !da[2]) return falsch('Du hast noch nicht beide angefasst.'); if (+q !== (warm[0] ? warm[1] ? 0 : 2 : 1)) { f++; return falsch('Das passt nicht zu dem, was du gespürt hast.'); } ende(f, +q ? 'Der kühle hat nicht mitgearbeitet.' : 'Beide haben gearbeitet.'); });
  }

  // ---------- Beide Kerzen nebeneinander ----------
  /* Farbe vom Isolator, Farbe vom Rest, Name für die Auswahl, Satz nach der richtigen Antwort, Tipp nach der falschen */
  const KERZEN = {
    gut: ['#b98a5a', '#8b8078', 'Rehbraun', 'Trocken und hellbraun, so gehört sie.', 'Schau auf die Farbe rund um die Mitte: hell, braun oder schwarz?'],
    nass: ['#9a8f7c', '#6f6a62', 'Nass von Benzin', 'Hier kam Benzin an, aber es hat nicht gebrannt.', 'Schau, ob sie glänzt und ob etwas an ihr hängt.'],
    weiss: ['#f6f4ee', '#b9c0c3', 'Weiß', 'So heiß war es im Zylinder. Er bekommt zu wenig Benzin oder zu viel Luft.', 'Schau auf die Farbe rund um die Mitte: hell, braun oder schwarz?'],
    russ: ['#24211f', '#2e2b29', 'Schwarz, trocken', 'Ruß wie im Kamin, matt und trocken. Zu viel Benzin, oder der Funke ist schwach.', 'Schwarz gibt es in zwei Arten. Glänzt es, oder ist es matt?'],
    oel: ['#17120e', '#231d18', 'Schwarz, ölig', 'Sie glänzt, und unten hängt ein Tropfen Öl.', 'Schwarz gibt es in zwei Arten. Glänzt es, oder ist es matt?'],
    bruecke: ['#5a4638', '#3a332e', 'Faden dazwischen', 'Ein Faden aus Kohle verbindet die Elektroden. Der Strom fließt durch ihn, und der Funke bleibt aus.', 'Schau genau auf den Spalt zwischen den Elektroden.'],
    asche: ['#a9a49a', '#8f8a80', 'Graue Kruste', 'Harte Asche von einem Öl, das hier nicht hineingehört.', 'Schau, ob etwas auf dem Isolator klebt.'],
    perlen: ['#f1efe8', '#aab4b8', 'Metallperlen', 'Das sind Spritzer vom Kolben. Er ist schon einmal angeschmolzen.', 'Schau, ob etwas auf dem Isolator klebt.'],
  };
  function kerzenbild(x, y, art) {
    const [iso, rest] = KERZEN[art];
    return `${T.sechseck(x, y, 66, STAHL)}${disc(x, y, 56, '#aab4b8')}${ring(x, y, 50, 3, '#6b767a')}${disc(x, y, 45, LOCH)}${disc(x, y, 30, iso)}${disc(x, y, 10, rest)}${P(`M${x - 8} ${y - 55}H${x + 8}V${y + 5}Q${x} ${y + 12} ${x - 8} ${y + 5}Z`, rest)}`
      + ({ nass: wieder(6, (i) => `<ellipse cx="${f1(x + Math.cos(i * 1.05 + .5) * 23)}" cy="${f1(y + Math.sin(i * 1.05 + .5) * 23)}" rx="5" ry="6.500" fill="#e9e2b8" stroke="${O}" stroke-width=".8" opacity=".92"/>`) + L(`M${x - 22} ${y - 12}A25 25 0 0 1 ${x - 10} ${y - 23}`, '#fff', 3, .8),
        oel: L(`M${x - 23} ${y - 8}A24 24 0 0 1 ${x - 10} ${y - 22}M${x + 12} ${y + 22}A25 25 0 0 0 ${x + 23} ${y + 8}`, '#fff', 4, .75) + P(`M${x - 6} ${y + 30}q-9 15 0 20q12 2 11 -7q-1 -8 -11 -13z`, '#120d08') + L(`M${x - 5} ${y + 40}v5`, '#fff', 2.4, .8),
        russ: wieder(14, (i) => `<circle cx="${f1(x + Math.cos(i * 2.4) * (12 + i * 1.2))}" cy="${f1(y + Math.sin(i * 2.4) * (12 + i * 1.2))}" r="1.700" fill="#4a4541"/>`),
        bruecke: L(`M${x + 3} ${y - 2}Q${x + 14} ${y + 6} ${x + 11} ${y - 12}T${x + 20} ${y - 26}`, '#0b0a09', 6) + L(`M${x + 5} ${y}Q${x + 14} ${y + 5} ${x + 12} ${y - 11}`, '#7a6a5e', 1.4),
        asche: wieder(9, (i) => `<ellipse cx="${f1(x + Math.cos(i * 2.1) * (14 + i))}" cy="${f1(y + Math.sin(i * 2.1) * (14 + i))}" rx="6" ry="4" fill="${i % 2 ? '#dcd7cc' : '#c4beb2'}" stroke="${O}" stroke-width=".7"/>`),
        perlen: wieder(9, (i) => `<circle cx="${f1(x + Math.cos(i * 2.2 + .4) * (15 + i * 1.2))}" cy="${f1(y + Math.sin(i * 2.2 + .4) * (15 + i * 1.2))}" r="3" fill="#8b969b" stroke="${O}" stroke-width="1"/>`) }[art] || '');
  }
  function zkerzen(o) {
    const { kerze } = T.werte(o.j), X = [150 + 68, 150 - 68], Y = 98; let n = 0, f = 0; const ORT = (i) => X[i];
    rahmen('zkerzen', { neu: 1, ...o, text: 'Du schaust von unten auf beide Kerzen. Was siehst du an der Kerze im gelben Ring?' }, `${grundbild('#aebbb4')}${kerze.map((k, i) => `${kerzenbild(ORT(i), Y, k)}${tx(ORT(i), 190, `Zylinder ${i + 1}`, 17, '#24312b')}${tx(ORT(i), 210, '', 15, '#24312b', 'middle', `id="ze${i}"`)}`).join('')}<circle id="zg" cx="${ORT(0)}" cy="${Y}" r="69" fill="none" stroke="${GELB}" stroke-width="6"/>`, '<div id="za" style="display:contents"></div>');
    const frage = () => {
      const alle = Object.keys(KERZEN), andere = alle.filter((k) => k !== kerze[n]).sort(() => Math.random() - .5).slice(0, 3), zeigt = alle.filter((k) => k === kerze[n] || andere.includes(k)); at('#zg', { cx: ORT(n) });
      $('#za').innerHTML = wahl(zeigt.map((k) => [k, KERZEN[k][2]])).replace('gangwahl"', 'gangwahl" style="grid-template-columns:repeat(2,1fr);grid-auto-flow:row"');
      waehlt((q) => { const k = KERZEN[kerze[n]]; if (q !== kerze[n]) { f++; return falsch(k[4]); } zeig(`ze${n}`, k[2]); if (n) return ende(f, k[3]); n = 1; Ton.klack(); sag(k[3], 'gut'); frage(); });
    };
    frage();
  }

  // ---------- Unterbrecherkontakte: Abstand messen (Prüfung) oder einstellen (Arbeit) ----------
  const KONTAKT = { blau: '#44608f', schmier: '#a08a52' }, SPITZE = { 1: 90, 2: 270 };
  /** Wie weit der Nocken den Kontakt n gerade aufdrückt, 0 bis 1 */
  const hub = (w, n) => enge(1 - (diff(w, SPITZE[n]) / 52) ** 2, 0, 1);
  function zkontakte(o) {
    const pr = !!o.pid, d = pr ? T.werte(o.j) : { kontakt: ['', ''] }, X = 238, Y = 84; let n = o.nur || 1, f = 0, tief = 0, zieht = 0, letzt = null, w = SPITZE[n] - rnd(80, 130), blatt = pr ? .25 : .4;
    const g = pr ? d.spalt.slice() : [.4, .4]; if (!pr) g[n - 1] = Math.random() < .5 ? rnd(.12, .27) : rnd(.54, .7);
    const svg = rahmen('zkontakte', { titel: 'Kontaktabstand einstellen', ...(pr && { neu: 1 }), ...o,
      text: pr ? 'Mal Kreise, das dreht den Motor. Drückt die Nase vom Nocken auf Kontakt 1, steht er am weitesten offen. Zieh dann Blätter durch, bis eines leicht saugt.' : `Mal Kreise, bis die Nase vom Nocken auf Kontakt ${n} drückt. Stell den Spalt ein und zieh das Blatt mit 0,40 mm durch. Es soll leicht saugen.` },
      `${grundbild(GRUND)}${brett(`${T.platte()}<g id="zb"></g>`, .76, 98, 112)}${lupe('zl', X, Y, 50)}${tx(X, 158, '', 18, HELL, 'middle', 'id="zt"')}${tx(X, 184, '', 18, GELB, 'middle', 'id="zn"')}`,
      `${wahl(pr ? [['-', 'Dünneres Blatt'], ['+', 'Dickeres Blatt']] : [['-', 'Spalt enger'], ['+', 'Spalt weiter']])}${reihe(taste('Blatt durchziehen', 'gz', 'hell'), taste(pr ? 'Ablesen' : 'Festschrauben'))}`);
    const auf = (k = n) => g[k - 1] * hub(w, k), oben = () => Math.abs(diff(w, SPITZE[n])) < 11;
    const mal = () => {
      const h = auf() * 34, b = blatt * 34, art = d.kontakt[n - 1], farbe = KONTAKT[art] || '#c6ced1', bx = X + 74 - tief * 132;
      $('#zb').innerHTML = `${T.schienen()}${[1, 2].map((k) => (d.kontakt[k - 1] === 'bruch' ? `<g transform="translate(${T.UB[0]} ${T.UB[1]}) scale(${k === 1 ? 1 : -1} 1)">${L('M104 -40L124 -26', '#8b969b', 9)}${L('M103 -44L125 -30M101 -32L122 -19', O, 1.6)}</g>` : '')).join('')}${[1, 2].map((k) => T.kontakt(k === 1 ? 1 : -1, auf(k) * 12, KONTAKT[d.kontakt[k - 1]])).join('')}${T.nockenbild(w)}`;
      $('#zl').innerHTML = `${box(X - 30, Y - 70, 26, 70 - 18 - h, 0, '#8b969b')}${box(X - 30, Y + 18 + h, 26, 60, 0, MESSING)}${box(X - 38, f1(Y - 20 - h), 42, 20, 2, farbe)}${box(X - 38, f1(Y + h), 42, 20, 2, farbe)}${art === 'schmier' ? wieder(4, (i) => `<ellipse cx="${X - 32 + i * 10}" cy="${f1(Y + h * (i % 2 ? 1 : -1))}" rx="5" ry="2.600" fill="#c9a94f"/>`) : ''}${art === 'nass' ? `<ellipse cx="${X - 17}" cy="${Y}" rx="10" ry="${f1(Math.max(3, h))}" fill="#7fb6cc" stroke="${O}" stroke-width="1" opacity=".85"/>` : ''}${tief > 0 ? `<rect x="${f1(bx)}" y="${f1(Y - b)}" width="140" height="${f1(b * 2)}" fill="#7fa3b5" stroke="${O}" stroke-width="1.200"/>` : ''}`;
      zeig('zt', `Blatt ${komma(blatt)} mm`); zeig('zn', `Kontakt ${n}`);
    }; mal();
    takt(svg, (dt) => {
      if (vorbei()) return false; if (!zieht) return true; const s = auf(), eng = blatt > s + .035; tief += dt * 2.4 * zieht;
      if (zieht > 0 && tief >= (eng ? .52 : 1)) { zieht = -1; letzt = { passt: eng ? 'eng' : s > blatt + .035 ? 'weit' : 'ja', oben: oben() }; (eng ? Ton.tack : Ton.wisch)(); sag({ eng: 'Es geht nicht hinein.', weit: 'Es fällt ohne Widerstand durch.', ja: 'Es saugt leicht. So fühlt es sich an, wenn der Spalt genau so breit ist wie das Blatt.' }[letzt.passt], letzt.passt === 'ja' ? 'gut' : ''); }
      if (zieht < 0 && tief <= 0) { zieht = 0; tief = 0; } mal(); return true;
    });
    const k = kreisen((x) => { w += x * .4; letzt = null; if (Math.random() < .06) Ton.raste(); mal(); });
    finger(svg, { ab: k.ab, zug: (p) => { if (!vorbei() && !zieht) k.zug(p); } });
    waehlt((q) => { const r = q === '+' ? 1 : -1; if (pr) blatt = enge(Math.round(blatt * 20 + r) / 20, .05, .85); else { g[n - 1] = enge(g[n - 1] + r * rnd(.028, .045), .03, .8); Ton.ratsche(); } letzt = null; mal(); });
    $('#gz').onclick = () => { if (!vorbei() && !zieht) zieht = 1; };
    $('#gk').onclick = () => {
      if (vorbei()) return; if (!letzt) return falsch('Du hast an dieser Stelle noch nichts durchgezogen.'); const wert = g[n - 1];
      if (!pr) { if (letzt.passt === 'ja' && (letzt.oben || Math.abs(wert - .4) <= .036)) return ende(f, 'Mit 0,40 mm saugt das Blatt, genau auf der Spitze. Ein anderer Abstand verschiebt auch den Zündzeitpunkt.'); f++; return falsch(`Auf der Spitze sind es ${komma(wert)} mm.${letzt.oben ? '' : ' Beim Messen drückte der Nocken noch nicht ganz.'}`); }
      if (!letzt.oben) { f++; return falsch('Die Nase drückt noch nicht voll auf den Kontakt. Hier ist der Spalt kleiner als in Wahrheit.'); }
      if (letzt.passt !== 'ja' && !(wert < .03 && blatt < .06)) return falsch('Dieses Blatt passt noch nicht.');
      if (n === 2) return ende(f, 'Beide gemessen, jeder genau auf der Spitze.'); n = 2; blatt = .25; letzt = null; Ton.klack(); sag('Kontakt 1 ist notiert. Kontakt 2 sitzt genau gegenüber, also eine halbe Umdrehung weiter.', 'gut'); mal();
    };
  }

  // ---------- Nocken: Schlag messen und schauen, ob er richtig herum sitzt (Prüfung), oder ihn gerade richten (Arbeit) ----------
  function znocken(o) {
    const pr = !!o.pid, d = T.werte(o.j), CX = 88, CY = 118, UX = 224, UY = 78, UR = 52, HOCH = 62; let w = rnd(0, 360), weg = 0, f = 0, stufe = 0, min = 9, max = -9, kraft = 0;
    let schlag = pr ? d.schlag : d.schlag > .1 ? d.schlag : rnd(.14, .3), falsch180 = !!d.verdreht;
    const svg = rahmen('znocken', { titel: 'Nocken gerade richten', ...(pr && { neu: 1 }), ...o, text: pr ? 'Der Taster liegt am runden Bund unter dem Nocken. Mal Kreise, das dreht den Motor. Die Uhr merkt sich den kleinsten und den größten Wert. Wie weit eiert er?' : '' }, `${grundbild(GRUND)}<g id="zb"></g><g id="zr"></g>`, '<div id="za" style="display:contents"></div>');
    /** Nocken mit Bund in der Mitte (CX, CY), beide Kontakte sind nur angedeutet */
    const kopf = () => `${disc(CX, CY, 78, '#8b969b')}${disc(CX, CY, 78, 'none')}${[1, 2].map((n) => `<g transform="translate(${CX} ${CY}) scale(${n === 1 ? 1 : -1} 1)">${P('M42 -8L58 -3V12L44 9Q38 0 42 -8Z', '#5f4632')}${box(56, -6, 18, 20, 3, '#c9853f')}</g>${tx(CX + (n === 1 ? 57 : -57), CY + 36, n, 18, O)}`).join('')}<g transform="rotate(${f1(w)} ${CX} ${CY})"><g transform="translate(${CX} ${f1(CY - schlag * 9)})">${disc(0, 0, 34, STAHL)}<path d="M-24 0A24 24 0 1 0 24 0Q23 -12 10 -30Q0 -40 -10 -30Q-23 -12 -24 0Z" fill="#c6ced1" stroke="${O}" stroke-width="1.800"/>${T.sechseck(0, 0, 11)}</g></g>`;
    /** Ausschlag am Taster in mm: Er kommt von oben, also steht die Uhr am höchsten, wenn die ausgelenkte Seite oben ist */
    const wert = () => .3 + schlag / 2 * Math.cos(diff(w, HOCH) / 57.3);
    const mal = () => {
      const u = stufe === 1 && pr ? 0 : 1, scheibe = -diff(w, SPITZE[1]) * -1;
      $('#zb').innerHTML = kopf() + (u ? `${L(`M${CX} ${CY - 34 - schlag * 9 * Math.cos(diff(w, HOCH) / 57.3)}V26Q${CX} 14 ${CX + 14} 14H176`, '#c6ced1', 5)}` : '');
      $('#zr').innerHTML = u ? uhrbild('zq', UX, UY, UR) + [min, max].filter(() => max > min).map((v) => `<g transform="rotate(${f1(v * 360)} ${UX} ${UY})">${P(`M${UX - 5} ${UY - UR - 4}h10l-5 9z`, GELB, 1)}</g>`).join('') + (pr ? '' : tx(UX, 168, `Schlag ${max > min && weg > 200 ? komma(max - min) : '?'} mm`, 18, HELL))
        : `<g transform="rotate(${f1(scheibe + (falsch180 ? 180 : 0))} 226 118)">${disc(226, 118, 58, '#3a4246')}${ring(226, 118, 50, 3, '#59646a')}${disc(226, 118, 30, STAHL)}${L('M226 61V74', GELB, 5)}${L('M221 174V162M231 174V162', '#8fb8c9', 4)}${T.sechseck(226, 118, 13)}</g>${P('M218 44h16l-8 14z', ROT)}${tx(226, 204, 'Kerbe 1 an die Marke', 14, HELL)}`;
      if (u) uhrsteht('zq', UX, UY, wert());
    };
    const dreh = kreisen((x) => { w = (w + x * .55 + 360) % 360; weg += Math.abs(x) * .55; if (stufe === 0 || !pr) { min = Math.min(min, wert()); max = Math.max(max, wert()); } if (Math.random() < .06) Ton.raste(); mal(); });
    finger(svg, { ab: dreh.ab, zug: (p) => { if (!vorbei()) dreh.zug(p); } });
    if (pr) {
      const MOEGLICH = [.02, .2, .5], soll = MOEGLICH.reduce((a, b) => (Math.abs(b - schlag) < Math.abs(a - schlag) ? b : a)); $('#za').innerHTML = wahl(MOEGLICH.map((v) => [v, `${komma(v)} mm`])); mal();
      waehlt((q) => {
        if (weg < 380) return falsch('Dreh ihn einmal ganz herum.'); if (+q !== soll) { f++; return falsch('Zähl die Striche zwischen den beiden gelben Pfeilen. Ein Strich ist zwei Hundertstel.'); }
        stufe = 1; Ton.klack(); sag('Notiert. Jetzt dreh, bis die einzelne Kerbe an der roten Marke steht, das ist der obere Totpunkt von Zylinder 1. Zu welchem Kontakt zeigt dann die Nase?', 'gut'); $('#za').innerHTML = wahl([['1', 'Zu Kontakt 1'], ['2', 'Zu Kontakt 2']]); mal();
        waehlt((k) => { if (Math.abs(diff(w, falsch180 ? SPITZE[2] : SPITZE[1])) > 16) return falsch('Die Kerbe steht noch nicht an der Marke.'); if (+k !== (falsch180 ? 2 : 1)) { f++; return falsch('Schau noch einmal hin, wohin die Nase zeigt.'); } ende(f, falsch180 ? 'Er sitzt um eine halbe Umdrehung verkehrt.' : 'Er sitzt richtig herum.'); });
      });
      return;
    }
    const richten = () => {
      stufe = 1; min = 9; max = -9; weg = 0; const [a, b] = ['Schubs geben<small>halten, dann loslassen</small>', 'Fertig'];
      $('#za').innerHTML = `${reihe(taste(a, 'gz'), taste(b, 'gk', 'hell'))}`; $('#gt').textContent = 'Steck das dünne Rohr über die Schraube. Dreh, bis die Uhr am höchsten steht, und drück dort mit einem kleinen Schubs von oben. Erlaubt sind 0,05 mm Schlag.'; mal();
      halten($('#gz'), (dt) => { if (vorbei()) return; kraft = Math.min(1, kraft + dt * .9); at('#gz', { style: `box-shadow:inset ${Math.round(kraft * 160)}px 0 0 rgba(0,0,0,.16)` }); }, () => {
        if (vorbei() || kraft < .05) { kraft = 0; return; } const k = kraft; kraft = 0; at('#gz', { style: '' }); const c = Math.cos(diff(w, HOCH) / 57.3), hin = k * .3; Ton.hieb(.3 + k * .5); brumm(20);
        if (c < .55) { f++; schlag = enge(schlag + hin * .6 * (c < 0 ? 1 : .3), 0, .7); falsch(c < 0 ? 'Hier hast du ihn noch schiefer gedrückt. Die Uhr stand auf der falschen Seite.' : 'Daneben gedrückt. Such zuerst die Stelle, an der die Uhr am höchsten steht.'); }
        else if (hin > schlag + .05) { f++; schlag = hin - schlag; w = (w + 180) % 360; falsch('Zu fest! Jetzt steht er zur anderen Seite hinaus.'); } else { schlag = Math.abs(schlag - hin); sag(schlag <= .05 ? 'Er läuft fast rund. Miss noch einmal nach.' : 'Besser. Dreh ihn einmal herum und schau auf die Uhr.', 'gut'); }
        min = 9; max = -9; weg = 0; mal();
      });
      $('#gk').onclick = () => { if (vorbei()) return; if (weg < 340) return falsch('Dreh ihn zuerst einmal ganz herum, sonst weißt du nicht, wie weit er noch eiert.'); if (schlag > .05) { f++; return falsch(`Er eiert noch ${komma(schlag)} mm. Dann öffnet ein Kontakt weiter als der andere.`); } ende(f, `${komma(schlag)} mm. Beide Kontakte öffnen jetzt gleich weit.`); };
    };
    // Zuerst die Lage: Der Nocken passt auf zwei Arten auf die Welle
    w = falsch180 ? SPITZE[2] : SPITZE[1]; $('#gt').textContent = 'Die Welle steht am oberen Totpunkt von Zylinder 1. Dann muss die Nase auf Kontakt 1 drücken. Der Nocken passt aber auch um eine halbe Umdrehung verkehrt auf die Welle.'; $('#za').innerHTML = wahl([['um', 'Umdrehen'], ['ja', 'Passt so']]); mal();
    waehlt((q) => { if (q === 'um') { falsch180 = !falsch180; w = (w + 180) % 360; Ton.klack(); mal(); return; } if (falsch180) { f++; return falsch('So bekommt Zylinder 1 den Funken, wenn der Kolben ganz unten steht.'); } Ton.klick(); sag(''); richten(); });
  }

  // ---------- Beide Zylinder abblitzen ----------
  function zblitz(o) {
    const { zuend } = T.werte(o.j), CX = 150, CY = 356, R = 268, grad = (a) => 17.5 - a, ort = (a, r) => { const q = grad(a) / 57.3; return [f1(CX + Math.sin(q) * r), f1(CY - Math.cos(q) * r)]; }; let n = 0, f = 0, u = 700, gas = false, gut = 0, blitz = 0;
    const svg = rahmen('zblitz', { neu: 1, ...o, text: 'Halt das Gas, bis er 1500 dreht: Erst dann haben die Fliehgewichte den Nocken ganz nach früh gestellt. Lies ab, wo die Kerbe im Blitz stehen bleibt.' },
      `${grundbild('#20272a')}<path d="M-20 0H320V96Q150 60 -20 96Z" fill="#59646a"/>${wieder(36, (a) => { const [x1, y1] = ort(a, R + 3), [x2, y2] = ort(a, R + (a % 5 ? 11 : 19)); return L(`M${x1} ${y1}L${x2} ${y2}`, '#f1f2ee', a % 5 ? 1.4 : 2.6); })}${[0, 5, 10, 15, 20, 25, 30, 35].map((a) => { const [x, y] = ort(a, R + 27); return tx(x, +y + 4, a ? a : 'OT', 15, '#f1f2ee'); }).join('')}<circle cx="${CX}" cy="${CY}" r="${R}" fill="#3a4246" stroke="${O}" stroke-width="2"/><circle cx="${CX}" cy="${CY}" r="${R - 34}" fill="none" stroke="#59646a" stroke-width="4"/><g id="zb"></g>${tx(150, 196, '700', 34, GELB, 'middle', 'id="zu"')}${tx(150, 214, 'Umdrehungen', 14, HELL)}${tx(16, 26, 'Zylinder 1', 17, '#fff', 'start', 'id="zn"')}`,
      `${reihe(taste('Gas geben<small>halten</small>', 'ga'))}<div id="za" style="display:contents"></div>`);
    halten($('#ga'), () => { gas = true; }, () => { gas = false; });
    takt(svg, (dt) => {
      if (vorbei()) return false; u = enge(u + (gas ? 620 : -420) * dt, 700, 1900); const voll = enge((u - 700) / 750, 0, 1); if (u > 1420) gut += dt; blitz -= dt; if (blitz > 0) return true; blitz = 60 / u * 1.6; if (Math.random() < .3) Ton.tack(.15);
      const a = zuend[n] - 12 * (1 - voll) + rnd(-.35, .35), kerbe = (q) => { const [x1, y1] = ort(q, R - 2), [x2, y2] = ort(q, R - 30); return L(`M${x1} ${y1}L${x2} ${y2}`, '#ffe27a', n ? 4 : 7); }; $('#zb').innerHTML = n ? kerbe(a - 1.1) + kerbe(a + 1.1) : kerbe(a); zeig('zu', Math.round(u / 10) * 10); return true;
    });
    const frage = () => {
      const v = Math.round(zuend[n]), werte = [14, 21, 28].map((x, i, l) => (l.every((y) => Math.abs(y - v) >= Math.abs(x - v)) ? v : x)).filter((x, i, l) => l.indexOf(x) === i).sort((a, b) => a - b); $('#za').innerHTML = wahl(werte.map((x) => [x, `${x}°`]));
      waehlt((q) => { if (gut < .5) return falsch('Er dreht noch zu langsam. Im Leerlauf steht die Kerbe woanders.'); if (+q !== v) { f++; return falsch('Schau noch einmal auf die Kerbe, wenn er 1500 dreht.'); } if (n) return ende(f, 'Beide notiert.'); n = 1; gut = 0; Ton.klack(); zeig('zn', 'Zylinder 2'); sag('Notiert. Die Klemme sitzt jetzt am Kabel von Zylinder 2. Er hat zwei enge Kerben, gelesen wird in ihrer Mitte.', 'gut'); frage(); });
    };
    frage();
  }

  // ---------- Benzinhahn: eine Minute in den Messbecher ----------
  function zdurchlauf(o) {
    const { fluss } = T.werte(o.j), STELLUNG = ['A', 'R'], BX = 158, BU = 204, BH = 148, ml = (v) => BU - v / 400 * BH; let n = 0, zeit = 0, f = 0, auf = false, fertig = false, tropf = 0;
    const svg = rahmen('zdurchlauf', { neu: 1, ...o, text: 'Der Schlauch hängt im Messbecher. Halt den Hahn genau eine Minute lang offen, dann lies ab. Die Uhr läuft hier schneller als in echt.' },
      `${grundbild(GRUND)}${box(20, -20, 120, 44, 10, '#59646a')}${box(70, 24, 20, 20, 3, MESSING)}${box(66, 42, 28, 32, 9, '#b9c4bd')}<rect x="69" y="54" width="22" height="16" rx="5" fill="${BENZIN}"/><g id="zh">${L('M80 34H46', O, 9)}${L('M80 34H46', '#c6ced1', 6)}${disc(44, 34, 7, ROT)}</g>${tx(30, 62, 'A', 18, HELL, 'middle', 'id="zp"')}${hose(`M92 52Q${BX + 38} 40 ${BX + 38} 64`, 8, '#c9a765')}
      <path d="M${BX} 48V${BU}H${BX + 76}V48" fill="rgba(255,255,255,.14)" stroke="#dfe8ea" stroke-width="3"/><path id="zb" d="" fill="${BENZIN}" fill-opacity=".85"/><path id="zs" d="" stroke="${BENZIN}" stroke-width="5" opacity="0"/>${[100, 200, 300, 400].map((v) => `${L(`M${BX + 76} ${f1(ml(v))}h-${v === 200 ? 26 : 16}`, v === 200 ? GELB : '#fff', v === 200 ? 3 : 2)}${tx(BX + 84, ml(v) + 5, v, 15, v === 200 ? GELB : '#fff', 'start')}`).join('')}${tx(76, 150, '0:00', 32, HELL, 'middle', 'id="zu"')}${tx(76, 170, 'Minuten', 14, '#aebbb4')}`,
      `${reihe(taste('Hahn auf A öffnen<small>halten</small>', 'ga'))}${wahl([['2', 'Über 200'], ['1', 'Unter 200'], ['0', 'Fast nichts']])}`);
    const mal = () => { const v = fluss[n] * zeit / 60, y = ml(Math.max(v, zeit ? 3 : 0)); at('#zb', { d: zeit ? `M${BX + 2} ${f1(y)}H${BX + 74}V${BU - 2}H${BX + 2}Z` : '' }); zeig('zu', minuten(zeit)); }, dreh = (an) => at('#zh', { transform: an ? `rotate(${n ? -90 : 90} 80 34)` : '' });
    halten($('#ga'), () => { if (vorbei() || fertig) return; if (!auf) { auf = true; dreh(1); Ton.klick(); } }, () => {
      if (!auf) return; auf = false; dreh(0); at('#zs', { opacity: 0 }); Ton.klack(); if (zeit >= 57 && zeit <= 63) { fertig = true; return sag('Zu, genau nach einer Minute. Wie viel steht im Becher?', 'gut'); }
      if (zeit > 63) f++; falsch(zeit < 57 ? 'Zu früh zugemacht. Der Becher ist wieder leer, noch einmal.' : 'Mehr als eine Minute. Der Becher ist wieder leer, noch einmal.'); zeit = 0; mal();
    });
    takt(svg, (dt) => {
      if (vorbei()) return false; if (!auf) return true; zeit += dt * 11; tropf -= dt; const v = ml(fluss[n] * zeit / 60); if (fluss[n] > 20) { at('#zs', { opacity: 1, 'stroke-width': f1(1.5 + fluss[n] / 90), d: `M${BX + 38} 66V${f1(v)}` }); if (tropf <= 0) { tropf = .25; Ton.blubb(); } } else at('#zs', { opacity: 1, 'stroke-width': 5, d: `M${BX + 38} ${f1(70 + (zeit * 9) % 120)}v5` }); mal(); return true;
    });
    waehlt((q) => {
      if (!fertig) return falsch('Lass es zuerst genau eine Minute lang laufen.'); if (+q !== (fluss[n] >= 200 ? 2 : fluss[n] > 20 ? 1 : 0)) { f++; return falsch('Schau auf den gelben Strich, dort sind 200 Milliliter.'); } if (n) return ende(f, 'Beide Stellungen sind gemessen.');
      n = 1; zeit = 0; fertig = false; Ton.klack(); mal(); zeig('zp', 'R'); $('#ga').innerHTML = 'Hahn auf R öffnen<small>halten</small>'; sag('Notiert. Jetzt dasselbe auf Reserve, da kommt es durch das Loch ganz unten im Tank.', 'gut');
    });
  }

  // ---------- Schwimmerstand: messen (Prüfung) oder an der Zunge einstellen (Arbeit) ----------
  function zschwimmer(o) {
    const pr = !!o.pid, d = T.werte(o.j), leck = pr && d.duese === 'leck', PX = 3.6, RAND = 60; let stand = pr ? leck ? 6 : d.stand : Math.abs(d.stand - 26) > 1.6 ? d.stand : 26 + rnd(5, 8) * vz(), will = stand, stab = 2, wert = null, f = 0;
    const svg = rahmen('zschwimmer', { titel: 'Schwimmerstand einstellen', ...(pr && { neu: 1 }), ...o, text: pr ? 'Zieh den Stab vom Tiefenmaß nach unten, bis er das Benzin gerade berührt. Gemessen wird vom oberen Rand der Kammer.' : 'Zieh den Stab nach unten, bis er das Benzin berührt. 26 mm unter dem Rand sind richtig. Die kleine Zunge am Schwimmer entscheidet, wie früh das Ventil zumacht.' },
      `${grundbild('#b9bfba')}${P(`M28 ${RAND}H44V194H196V${RAND}H212V210H28Z`, '#a9b3b7')}<g id="zb"></g>${tx(252, 44, '', 26, '#1f2a26', 'middle', 'id="zw"')}${wieder(9, (i) => `${L(`M212 ${f1(RAND + i * 5 * PX)}h${i % 2 ? 7 : 12}`, O, 1.6)}${i % 2 ? '' : tx(229, RAND + i * 5 * PX + 5, i * 5, 14, '#24312b', 'start')}`)}`,
      pr ? '<div id="za" style="display:contents"></div>' : `${wahl([['-', 'Zunge hinauf'], ['+', 'Zunge hinunter']])}${reihe(taste('Wanne anschrauben'))}`);
    const mal = () => {
      const y = RAND + stand * PX, da = Math.min(stab, stand), k = leck ? RAND + 96 : y;
      $('#zb').innerHTML = `<path d="M45 ${f1(y)}H195V193H45Z" fill="${BENZIN}" fill-opacity=".62"/>${L(`M45 ${f1(y)}H195`, '#a8813a', 2)}${box(120, f1(k - 14), 62, 28, 11, '#efe6cc')}${leck ? `<path d="M124 ${f1(k)}h54v6q0 5 -9 5h-36q-9 0 -9 -5z" fill="${BENZIN}"/>` : ''}${L(`M150 ${f1(k - 14)}Q148 ${RAND - 4} 176 ${RAND - 6}`, '#8b7a3a', 4)}${box(172, RAND - 24, 14, 20, 2, MESSING)}${P(`M176 ${RAND - 5}h6l-3 8z`, STAHL, 1)}${box(54, RAND - 22, 54, 14, 4, STAHL)}${box(40, RAND - 8, 82, 8, 2, STAHL)}${L(`M82 ${RAND - 40}V${f1(RAND + da * PX)}`, O, 6)}${L(`M82 ${RAND - 40}V${f1(RAND + da * PX)}`, '#dfe5e7', 3.4)}${disc(82, RAND - 40, 7, GELB)}`;
      zeig('zw', wert === null ? '? mm' : `${komma(wert, 0)} mm`);
    }; mal();
    takt(svg, (dt) => { if (vorbei()) return false; if (Math.abs(will - stand) > .02) { stand += enge(will - stand, -dt * 14, dt * 14); mal(); } return true; });
    finger(svg, { zug: (p, q) => { if (vorbei()) return; stab = enge(stab + q[1] / PX, 0, 36); if (stab >= stand) { stab = stand; if (wert === null) { wert = stand; Ton.plopp(); brumm(15); if (pr) sag(leck ? 'Der Schwimmer liegt unten, und das Benzin steht fast bis zum Rand.' : 'Das Benzin springt an den Stab. Lies ab.'); } } mal(); } });
    if (pr) {
      $('#za').innerHTML = wahl([['hoch', 'Zu hoch'], ['gut', 'Passt'], ['tief', 'Zu tief']]);
      waehlt((q) => { if (wert === null) return falsch('Der Stab hängt noch in der Luft.'); if (q !== (stand < 24.4 ? 'hoch' : stand > 27.6 ? 'tief' : 'gut')) { f++; return falsch('26 mm sollen es sein, vom Rand hinunter. Weniger Millimeter heißt, das Benzin steht höher.'); } ende(f, leck ? 'Der Schwimmer schwimmt nicht mehr.' : `${komma(stand, 0)} mm, notiert.`); });
      return;
    }
    waehlt((q) => { will = enge(will + (q === '+' ? 1 : -1) * rnd(1.2, 1.9), 14, 38); wert = null; stab = Math.min(stab, 2); Ton.klick(); mal(); });
    $('#gk').onclick = () => { if (vorbei()) return; if (wert === null) return falsch('Miss zuerst nach, wie hoch es jetzt steht.'); if (Math.abs(stand - 26) > 1.6) { f++; return falsch(stand < 26 ? 'Es steht zu hoch. So läuft der Motor über.' : 'Es steht zu tief. Am Berg geht ihm das Benzin aus.'); } ende(f, `${komma(stand, 0)} mm. Die Nadel macht genau rechtzeitig zu.`); };
  }

  // ---------- Keilriemen: mit dem Daumen prüfen oder an der Lichtmaschine spannen ----------
  function zriemen(o) {
    const pr = !!o.pid, S = .56, DX = 8, DY = -6, p = ([x, y]) => [x * S + DX, y * S + DY], [fx, fy] = p(T.FAN), [lx, ly] = p(T.LIMA), [kx, ky] = p(T.KURBEL), mm = pr ? T.werte(o.j).riemen : null; let hebel = pr ? 0 : .15, t = 0, daumen = false, wert = null, f = 0, zieht = false;
    const gibt = () => (pr ? mm : enge(34 - hebel * 32, 2, 34));
    const svg = rahmen('zriemen', { titel: 'Keilriemen spannen', ...(pr && { neu: 1 }), ...o, text: pr ? 'Drück in der Mitte zwischen Lüfter und Lichtmaschine auf den Riemen und halt, bis er nicht mehr nachgibt.' : 'Zieh den Hebel nach rechts, er drückt die Lichtmaschine nach außen. Drück zwischendurch mit dem Daumen auf den Riemen: 10 bis 15 mm soll er nachgeben.' },
      `${grundbild(GRUND)}${disc(fx, fy, 42, '#59646a')}${rays(fx, fy, 9, () => '<path d="M-5 -15L-2 -39Q9 -40 14 -34L6 -14Z" fill="#8b969b" stroke="#23282b" stroke-width="1"/>')}${disc(fx, fy, T.RF * S, STAHL)}${disc(kx, ky, T.RK * S, STAHL)}${disc(kx, ky, 8, '#59646a')}<g id="zb"></g>${tx(246, pr ? 60 : 38, '? mm', 28, HELL, 'middle', 'id="zw"')}${pr ? '' : `${L('M196 196H290', '#1f2a26', 7)}<circle id="zh" cx="${f1(196 + hebel * 94)}" cy="196" r="12" fill="${GELB}" stroke="${O}" stroke-width="2"/>${tx(243, 178, 'Hebel', 14, HELL)}`}`,
      `${reihe(taste('Mit dem Daumen drücken<small>halten</small>', 'gz', pr ? 'gelb' : 'hell'))}${pr ? wahl([['fest', 'Zu straff'], ['gut', 'Passt'], ['lose', 'Zu locker'], ['weg', 'Keiner da']]).replace('gangwahl"', 'gangwahl" style="grid-template-columns:repeat(2,1fr);grid-auto-flow:row"') : reihe(taste('Lichtmaschine festschrauben'))}`);
    const mal = () => {
      const LX = lx + (pr ? 0 : (hebel - .5) * 14), da = gibt(), mx = (fx + LX) / 2 + 6, my = (fy + ly) / 2 - 12, tief = t * (da || 40) * 1.15, n = [-.55, .83], qx = mx + n[0] * tief, qy = my + n[1] * tief, a = Math.atan2(ly - fy, LX - fx), r1 = T.RF * S - 1, r2 = T.RS * S - 1, r3 = T.RK * S - 2, o1 = [fx + Math.sin(a) * r1, fy - Math.cos(a) * r1], o2 = [LX + Math.sin(a) * r2, ly - Math.cos(a) * r2];
      const zug = `M${f1(o1[0])} ${f1(o1[1])}L${f1(qx)} ${f1(qy)}L${f1(o2[0])} ${f1(o2[1])}A${f1(r2)} ${f1(r2)} 0 0 1 ${f1(LX + r2 * .75)} ${f1(ly + r2 * .66)}L${f1(kx + r3 * .7)} ${f1(ky + r3 * .7)}A${f1(r3)} ${f1(r3)} 0 0 1 ${f1(kx - r3)} ${f1(ky)}L${f1(fx - r1)} ${f1(fy)}A${f1(r1)} ${f1(r1)} 0 0 1 ${f1(o1[0])} ${f1(o1[1])}`;
      $('#zb').innerHTML = `${disc(LX, ly, 26, '#8b969b')}${rays(LX, ly, 8, () => '<path d="M-3 -23a23 23 0 0 1 6 0l-1 6h-4z" fill="#1b1f21"/>')}${disc(LX, ly, T.RS * S, STAHL)}${disc(LX, ly, 4, '#59646a')}${da ? L(zug, '#14181a', 8) + L(zug, '#3a4246', 4) : wieder(3, (i) => L(`M${40 + i * 34} ${206 - i * 3}q10 -12 22 -3`, '#1b1f21', 7))}<g transform="translate(${f1(qx - n[0] * 4)} ${f1(qy - n[1] * 7)}) rotate(212)" opacity="${daumen ? 1 : .35}">${fingerbild}</g>`;
      zeig('zw', wert === null ? '? mm' : wert ? `${Math.round(wert)} mm` : 'nichts');
    }; mal();
    halten($('#gz'), () => { daumen = !vorbei(); }, () => { daumen = false; });
    takt(svg, (dt) => { if (vorbei()) return false; const war = t; t = enge(t + dt * (daumen ? 1.6 : -4), 0, 1); if (t >= 1 && wert === null) { wert = gibt(); (wert ? Ton.tack : Ton.nein)(); brumm(15); sag(wert ? '' : 'Da ist nichts, worauf man drücken könnte.'); } if (t !== war || wert !== null) mal(); return true; });
    if (pr) { waehlt((q) => { if (wert === null) return falsch('Halt den Daumen drauf, bis der Riemen nicht mehr nachgibt.'); if (q !== (!mm ? 'weg' : mm < 9 ? 'fest' : mm > 16 ? 'lose' : 'gut')) { f++; return falsch('10 bis 15 mm sind richtig.'); } ende(f, mm ? `${mm} mm, notiert.` : 'Der Riemen ist weg.'); }); return; }
    finger(svg, { ab: (q) => { zieht = q[1] > 170 && q[0] > 180; }, zug: (q, d) => { if (vorbei() || !zieht) return; hebel = enge(hebel + d[0] / 94, 0, 1); wert = null; at('#zh', { cx: f1(196 + hebel * 94) }); if (Math.random() < .1) Ton.knarz(); mal(); } });
    $('#gk').onclick = () => { if (vorbei()) return; if (wert === null) return falsch('Drück zuerst mit dem Daumen nach.'); if (wert < 9.5) { f++; return falsch('Viel zu straff. Das drückt die Lager von Lüfter und Lichtmaschine kaputt.'); } if (wert > 15.5) { f++; return falsch('Noch zu locker. Er rutscht, und der Lüfter dreht zu langsam.'); } ende(f, `${Math.round(wert)} mm. Der Lüfter dreht wieder so schnell, wie er soll.`); };
  }

  // ---------- Kurbelgehäuse abdrücken ----------
  const LECK = { riemen: [24, 150, 'Riemenseite'], kupplung: [236, 150, 'Kupplungsseite'], flansch: [130, 128, 'Ansaugstutzen'], fuss: [78, 112, 'Zylinderfuß'] };
  function zabdruecken(o) {
    const { dicht } = T.werte(o.j), GX = 261, GY = 46, GR = 33, grad = (p) => -130 + p / .6 * 260; let p = 0, f = 0, stufe = 0, zeit = 0, tick = 0, pinsel = null, blasen = 0; const nass = {};
    const svg = rahmen('zabdruecken', { neu: 1, ...o, text: 'Ansaugung und Auspuff sind mit Gummistopfen zu. Pump auf 0,4 bar, nicht mehr. Dann wart eine Minute.' },
      `${grundbild(GRUND)}${[78, 182].map((x, i) => `${box(x - 26, 42, 52, 72, 3, '#8b969b')}${wieder(6, (k) => L(`M${x - 31} ${48 + k * 11}h62`, k % 2 ? '#59646a' : '#c6ced1', 3))}${tx(x, 90, 2 - i, 17, O)}`).join('')}${box(46, 114, 168, 74, 12, ALU)}${L('M46 151H214', O, 1.6, .5)}${box(6, 124, 42, 54, 5, '#59646a')}${disc(24, 150, 20, STAHL)}${P('M214 118H242Q266 122 266 150T242 182H214Z', '#8b969b')}${box(116, 116, 28, 24, 4, GUMMI)}${hose(`M170 188Q170 212 218 206Q292 196 ${GX} ${GY + GR}`, 6, GUMMI)}${disc(GX, GY, GR + 4, '#30383c')}${disc(GX, GY, GR, '#f1f2ee')}${wieder(13, (i) => `<g transform="rotate(${f1(grad(i * .05))} ${GX} ${GY})">${L(`M${GX} ${GY - GR + 2}v${i % 2 ? 5 : 8}`, i === 8 ? ROT : O, i % 2 ? 1.2 : 2)}</g>`)}${[0, .2, .4, .6].map((v) => { const a = grad(v) / 57.3; return tx(GX + Math.sin(a) * (GR - 15), GY - Math.cos(a) * (GR - 15) + 4, v ? komma(v, 1) : '0', 11, O); }).join('')}<path id="zq" d="M${GX - 1.6} ${GY + 7}L${GX} ${GY - GR + 7}L${GX + 1.6} ${GY + 7}Z" fill="${ROT}" stroke="${O}" stroke-width=".7"/>${disc(GX, GY, 4, '#30383c')}<g id="zb"></g>${tx(20, 26, '', 22, HELL, 'start', 'id="zu"')}`,
      '<div id="za" style="display:contents"></div>');
    const nadel = () => at('#zq', { transform: `rotate(${f1(grad(p))} ${GX} ${GY})` }), unten = (h) => { $('#za').innerHTML = h; };
    const pumpen = () => { unten(`${reihe(taste('Pumpen', 'gp'), taste('Uhr starten', 'gk', 'hell'))}`); $('#gp').onclick = () => { if (vorbei()) return; p = Math.min(.6, p + rnd(.045, .06)); Ton.pfff(); if (p > .5) { f++; falsch('Zu viel! Damit drückst du die Dichtringe aus ihrem Sitz.'); p = .38; } nadel(); }; $('#gk').onclick = () => { if (vorbei()) return; if (p < .34) return falsch(dicht ? 'Es bleibt nicht einmal so lange oben, bis du die Uhr in der Hand hast. Pump noch einmal zügig auf 0,4 bar.' : 'Noch zu wenig Druck. 0,4 bar sollen es sein.'); stufe = 1; zeit = 0; Ton.klick(); unten(''); sag('Die Uhr läuft.'); }; };
    const suchen = () => { stufe = 2; unten(wahl(Object.entries(LECK).map(([k, v]) => [k, v[2]])).replace('gangwahl"', 'gangwahl" style="grid-template-columns:repeat(2,1fr);grid-auto-flow:row"')); $('#gt').textContent = 'Ein Helfer pumpt nach. Fahr mit dem Pinsel voll Seifenwasser über die Stellen, an denen etwas dichten muss. Wo es Blasen wirft, geht die Luft hinaus.'; waehlt((q) => { if (Object.keys(nass).length < 2 && !nass[dicht]) return falsch('Streich zuerst mit dem Pinsel darüber.'); if (q !== dicht) { f++; return falsch(nass[q] ? 'Dort bleibt der Schaum ruhig.' : 'Dort warst du mit dem Pinsel noch nicht.'); } ende(f, 'Hier geht die Luft hinaus.'); }); };
    takt(svg, (dt) => {
      if (vorbei()) return false; if (stufe < 2 && p > 0) { p = Math.max(0, p - dt * (dicht ? .055 : .0012) * (stufe ? 1.4 : 1)); nadel(); }
      if (stufe === 1) { zeit += dt * 12; zeig('zu', minuten(zeit)); if (zeit >= 60) { stufe = 1.5; unten(wahl([['ja', 'Dicht'], ['nein', 'Undicht']])); sag('Die Minute ist um. Bis 0,07 bar darf er verlieren.'); waehlt((q) => { if ((q === 'ja') !== !dicht) { f++; return falsch('Schau auf die Uhr: Wo stand sie vorher, wo steht sie jetzt?'); } if (!dicht) return ende(f, 'Er hält. Alle Ringe und Dichtungen sind gut.'); Ton.klack(); sag(''); suchen(); }); } }
      if (stufe === 2) { p = .3 + Math.sin(performance.now() / 300) * .04; nadel(); tick += dt; blasen = tick * 3 % 1; const s = LECK[dicht]; $('#zb').innerHTML = `${Object.keys(nass).map((k) => { const [x, y] = LECK[k]; return k === dicht ? wieder(6, (i) => disc(f1(x + Math.cos(i * 1.1 + tick * 2) * (6 + i * 2.6)), f1(y + Math.sin(i * 1.7 + tick * 3) * 9), f1(3 + ((i * .17 + blasen) % 1) * 6), 'rgba(255,255,255,.85)', 1)) : wieder(5, (i) => `<circle cx="${x - 12 + i * 6}" cy="${y + (i % 2 ? 4 : -3)}" r="3" fill="#fff" opacity=".6"/>`); }).join('')}${pinsel ? `<g transform="translate(${f1(pinsel[0])} ${f1(pinsel[1])}) rotate(24)">${box(-6, 14, 12, 60, 4, '#c23a2d')}${box(-8, 6, 16, 10, 2, STAHL)}${P('M-8 6H8L5 -10H-5Z', '#d9c27a')}</g>` : ''}`; if (s && nass[dicht] && Math.random() < dt * 5) Ton.blubb(); }
      return true;
    });
    const streich = (q) => { if (vorbei() || stufe !== 2) return; pinsel = q; Object.entries(LECK).forEach(([k, [x, y]]) => { if (!nass[k] && Math.hypot(q[0] - x, q[1] - y) < 24) { nass[k] = 1; Ton.wisch(); if (k === dicht) { Ton.pfff(); brumm(25); } } }); }; finger(svg, { ab: streich, zug: streich });
    pumpen(); nadel();
  }

  // ---------- Mit dem Holzstab auf den Kolben drücken ----------
  function zkolbendruck(o) {
    const { gibt } = T.werte(o.j), CX = 118, KY = 176, R = 30, STANGE = 74; let n = 0, w = rnd(60, 130) * vz(), f = 0, kraft = 0, an = false, da = false, war = 0;
    const svg = rahmen('zkolbendruck', { neu: 1, ...o, text: 'Der Holzstab steckt im Kerzenloch und liegt auf dem Kolben. Mal Kreise, bis der Kolben ganz oben steht. Dann drück fest auf den Stab.' },
      `${grundbild(GRUND)}${box(CX - 48, 36, 14, 106, 2, GUSS)}${box(CX + 34, 36, 14, 106, 2, GUSS)}${P(`M${CX - 48} 36V26H${CX - 12}V36ZM${CX + 12} 36V26H${CX + 48}V36Z`, ALU)}${disc(CX, KY, 52, '#59646a')}<g id="zb"></g>${Griff.kraft(268)}${tx(276, 16, 'Kraft', 14)}${tx(206, 60, 'Zylinder 1', 18, HELL, 'middle', 'id="zn"')}`,
      `${reihe(taste('Fest drücken<small>halten</small>', 'gz'))}${wahl([['0', 'Steht fest'], ['1', 'Gibt nach']])}`);
    const oben = () => Math.abs(diff(w, 0)) < 9, mal = () => {
      const a = w / 57.3, zx = CX + Math.sin(a) * R, zy = KY - Math.cos(a) * R, ky = zy - Math.sqrt(STANGE ** 2 - (zx - CX) ** 2), luft = kraft > .55 && oben() ? gibt[n] * 14 : 0, k = ky + luft;
      $('#zb').innerHTML = `${disc(CX, KY, 13, STAHL)}${P(`M${f1(zx - 13)} ${f1(zy)}L${f1(CX - 11)} ${f1(KY + 18)}H${f1(CX + 11)}L${f1(zx + 13)} ${f1(zy)}Z`, '#8b969b')}${L(`M${CX} ${f1(k + 6)}L${f1(zx)} ${f1(zy)}`, O, 14)}${L(`M${CX} ${f1(k + 6)}L${f1(zx)} ${f1(zy)}`, '#c6ced1', 10)}${disc(f1(zx), f1(zy), 14, STAHL)}${disc(f1(zx), f1(zy), 8, '#59646a')}${box(CX - 33, f1(k - 14), 66, 34, 4, ALU)}${[0, 7, 14].map((q) => L(`M${CX - 33} ${f1(k - 9 + q * .8)}h66`, '#59646a', 2)).join('')}${disc(CX, f1(k + 9), 6, '#59646a')}${box(CX - 6, f1(k - 120), 12, 106, 2, '#c9a26a')}${L(`M${CX - 2} ${f1(k - 116)}v98`, '#a07c48', 1.4)}${kraft > .1 ? `<g transform="translate(${CX} ${f1(k - 122)}) rotate(180)">${fingerbild}</g>` : ''}`; Griff.zeigKraft(kraft, .72, .12);
    }; mal();
    const k = kreisen((x) => { if (an) return; w += x * .5; da = false; if (Math.random() < .06) Ton.raste(); mal(); }); finger(svg, { ab: k.ab, zug: (q) => { if (!vorbei()) k.zug(q); } });
    halten($('#gz'), () => { an = !vorbei(); }, () => { an = false; });
    takt(svg, (dt) => {
      if (vorbei()) return false; war = kraft; kraft = enge(kraft + dt * (an ? 1.1 : -3), 0, .8); if (kraft === war) return true;
      if (an && kraft > .3 && !oben()) { w += (diff(w, 0) > 0 ? 1 : -1) * dt * 160; kraft = Math.min(kraft, .34); if (Math.random() < .1) sag('Er weicht nach unten aus, die Welle dreht sich mit. Der Kolben war nicht ganz oben.'); }
      if (war <= .55 && kraft > .55) { da = true; if (gibt[n]) { Ton.klack(); brumm(40); } else Ton.tack(.4); } mal(); return true;
    });
    waehlt((q) => { if (!da) return falsch('Stell den Kolben ganz nach oben und drück fest auf den Stab.'); if (+q !== (gibt[n] ? 1 : 0)) { f++; return falsch('Drück noch einmal und schau auf die Stelle, an der die Stange die Welle umfasst.'); } if (n) return ende(f, 'Beide sind geprüft.'); n = 1; da = false; w = rnd(60, 130) * vz(); Ton.klack(); zeig('zn', 'Zylinder 2'); sag('Notiert. Der Stab steckt jetzt in Zylinder 2.', 'gut'); mal(); });
  }

  // ---------- Mit dem Stethoskop übers Kurbelgehäuse ----------
  const HORCH = { riemen: [52, 138], zyl2: [104, 66], mitte: [150, 146], zyl1: [196, 66], schwung: [248, 138] };
  function zklang(o) {
    const d = T.werte(o.j), wo = d.ort, N = 90, spur = Array(N).fill(0), da = {}; let beim = '', f = 0, zeit = 0, tick = 0, laut = 0;
    const svg = rahmen('zklang', { neu: 1, ...o, text: 'Setz die Spitze auf die gelben Punkte und hör dir jeden eine Weile an. Rollenlager rauschen gleichmäßig. Such die Stelle, an der etwas anderes zu hören ist.' },
      `${grundbild(GRUND)}${[104, 196].map((x, i) => `${box(x - 26, 24, 52, 74, 3, '#8b969b')}${wieder(6, (k) => L(`M${x - 31} ${30 + k * 11}h62`, k % 2 ? '#59646a' : '#c6ced1', 3))}${tx(x, 48, 2 - i, 17, O)}`).join('')}${box(74, 98, 152, 72, 12, ALU)}${box(24, 112, 52, 50, 5, '#59646a')}${disc(52, 138, 21, STAHL)}${P('M226 104H252Q278 108 278 136T252 168H226Z', '#8b969b')}${Object.values(HORCH).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="${GELB}" stroke="${O}" stroke-width="1.600"/>`).join('')}<g id="zs"></g><rect x="8" y="180" width="284" height="36" rx="7" fill="#0f1a16"/><path id="zq" fill="none" stroke="${GRUEN}" stroke-width="2" stroke-linejoin="round"/>`,
      wahl([['da', 'Hier ist es'], ['nix', 'Überall gleich']]));
    const naehe = (k) => (!wo ? 0 : k === wo ? 1 : wo === 'oben' && /^zyl/.test(k) ? 1 : Math.max(.12, .5 - Math.hypot(HORCH[k][0] - (HORCH[wo] || [150, 60])[0], HORCH[k][1] - (HORCH[wo] || [150, 60])[1]) / 260)), hart = /^zyl|oben/.test(wo);
    takt(svg, (dt) => {
      if (vorbei()) return false; tick += dt; const alt = zeit; if (beim) zeit += dt; if (beim && zeit > .9 && alt <= .9) da[beim] = 1; const st = beim ? naehe(beim) : 0, schlag = hart ? (tick * 4.2) % 1 < .2 : true; laut = beim ? .16 + rnd(-.05, .05) + st * (schlag ? hart ? .8 : .55 + .25 * Math.sin(tick * (wo === 'mitte' ? 46 : 17)) : 0) : .03;
      spur.push(laut * (Math.random() < .5 ? -1 : 1) * rnd(.6, 1)); spur.shift(); at('#zq', { d: spur.map((v, i) => `${i ? 'L' : 'M'}${f1(14 + i * 272 / (N - 1))} ${f1(198 + v * 15)}`).join('') }); if (beim && hart && st > .3 && schlag && (tick * 4.2) % 1 < dt * 4.2) (st > .8 ? Ton.klong : Ton.tack)(st * .6); else if (beim && !hart && st > .5 && Math.random() < dt * 5) Ton.knarz(); return true;
    });
    const hin = (q) => { if (vorbei()) return; const k = Object.keys(HORCH).find((x) => Math.hypot(q[0] - HORCH[x][0], q[1] - HORCH[x][1]) < 26) || ''; if (k !== beim) { beim = k; zeit = 0; if (k) Ton.tack(.2); } const [x, y] = k ? HORCH[k] : q; $('#zs').innerHTML = `${L(`M${f1(x)} ${f1(y)}L${f1(x + 26)} ${f1(y - 46)}`, O, 6)}${L(`M${f1(x)} ${f1(y)}L${f1(x + 26)} ${f1(y - 46)}`, '#dfe5e7', 3.6)}${disc(f1(x + 28), f1(y - 50), 9, '#3d5f7d')}`; }; finger(svg, { ab: hin, zug: hin });
    waehlt((q) => {
      if (Object.keys(da).length < (q === 'da' ? 3 : 5)) return falsch(q === 'da' ? 'Hör dir zuerst mindestens drei Stellen an, sonst fehlt der Vergleich.' : 'Hör dir zuerst alle fünf Punkte an.'); if (q === 'nix') { if (wo) { f++; return falsch('An einer Stelle war es lauter als an den anderen.'); } return ende(f, 'Überall dasselbe ruhige Rauschen.'); }
      if (!beim) return falsch('Setz die Spitze auf die Stelle, die du meinst.'); if (!wo || (beim !== wo && !(wo === 'oben' && /^zyl/.test(beim)))) { f++; return falsch(wo ? 'Hier hört man es nur von weitem. An einer anderen Stelle ist es lauter.' : 'Hier rauscht es genau wie überall.'); } ende(f, 'Genau hier kommt es her.');
    });
  }

  // ---------- Durch den Auslass auf Kolben und Ringe schauen ----------
  const SCHLITZ = { '': ['Glatt', 'Hemd und Ringe glänzen.'], klemm: ['Riefen', 'Verschmiertes Aluminium, der Kolben hat geklemmt.'], ring: ['Ringe verklebt', 'Die Ringe stecken in brauner Kohle fest.'], bruch: ['Ring gebrochen', 'Am obersten Ring fehlt ein Stück.'], harz: ['Verharzt', 'Ein brauner Rand wie alter Lack, aber keine Riefen.'] };
  function zschlitz(o) {
    const { wand } = T.werte(o.j), fest = Kurbel.klemmt(o.j), X = 60, Y = 34, B = 150, H = 128; let n = 0, w = fest ? 33 : 200, weg = 0, f = 0;
    /** Vier Antworten: Bei einem festen Motor ist altes Harz die Frage, sonst der verklebte Ring. Was wirklich da ist, steht immer dabei. */
    const ANTWORT = Object.entries(SCHLITZ).filter(([k]) => wand.includes(k) || k !== (fest ? 'ring' : 'harz'));
    const svg = rahmen('zschlitz', { neu: 1, ...o, text: `Der Krümmer ist ab, du schaust durch das Fenster im Zylinder. ${fest ? 'Der Motor steht fest, du siehst also nur das Stück vom Kolben, das gerade davor steht.' : 'Mal Kreise, dann wandert der Kolben auf und ab.'} Was siehst du?` },
      `${grundbild('#59646a')}${wieder(7, (i) => L(`M-10 ${10 + i * 34}H310`, i % 2 ? '#8b969b' : '#454e4c', 8))}${box(X - 30, Y - 22, B + 60, H + 44, 10, ALU)}${[[X - 16, Y + H / 2], [X + B + 16, Y + H / 2]].map(([x, y]) => T.schraube(x, y, 7)).join('')}<clipPath id="zc"><rect x="${X}" y="${Y}" width="${B}" height="${H}" rx="8"/></clipPath><rect x="${X}" y="${Y}" width="${B}" height="${H}" rx="8" fill="${LOCH}"/><g clip-path="url(#zc)"><g id="zk"></g></g><rect x="${X}" y="${Y}" width="${B}" height="${H}" rx="8" fill="none" stroke="${O}" stroke-width="4"/>${tx(150, 206, 'Zylinder 1', 18, '#fff', 'middle', 'id="zn"')}<g id="zu"></g>`,
      '<div id="za" style="display:contents"></div>');
    /** Der Kolben in der Größe des Fensters: oben der Boden, darunter drei Ringe, dann das Hemd */
    const kolben = (a) => { const x0 = X - 40, b = B + 80; return `${box(x0, 0, b, 260, 4, ALU)}${box(x0, 0, b, 12, 0, '#6d5f54')}${[24, 52, 80].map((y, i) => `${box(x0, y, b, 15, 1, LOCH)}${a === 'ring' ? box(x0, y + 1, b, 13, 1, '#5a4028') + wieder(9, (k) => `<ellipse cx="${x0 + 14 + k * 25}" cy="${y + 7 + (k % 2 ? 3 : -3)}" rx="11" ry="5" fill="#3a2a1c"/>`) : box(x0, y + 1.5, b, 12, 1, '#dfe5e7') + L(`M${x0} ${y + 5}h${b}`, '#fff', 2)}${a === 'bruch' && !i ? box(X + 66, y - 1, 34, 17, 0, LOCH) + L(`M${X + 66} ${y}l-7 7l6 8M${X + 100} ${y}l5 8l-6 7`, O, 2) : ''}`).join('')}${a === 'klemm' ? wieder(11, (k) => L(`M${X + 8 + k * 13} ${112 + (k % 3) * 10}V${232 - (k % 4) * 12}`, k % 2 ? '#4a3f38' : '#e9eef0', k % 2 ? 5 : 3)) : a === 'bruch' ? L(`M${X + 82} 60V240`, '#4a3f38', 7) + L(`M${X + 88} 60V240`, '#fff', 2, .5) : L(`M${X + 30} 108V250`, '#fff', 6, .35)}${a === 'harz' ? `<rect x="${x0}" y="16" width="${b}" height="86" fill="#8a5a2b" opacity=".55"/>${wieder(9, (k) => L(`M${X + 4 + k * 17} 100v${8 + (k * 5) % 14}`, '#8a5a2b', 6, .6))}` : ''}`; };
    const mal = () => { at('#zk', { transform: `translate(0 ${f1(Y + H * .62 - Math.cos(w / 57.3) * 128)})` }); $('#zu').innerHTML = `${disc(262, 178, 25, '#3a4246')}<g transform="rotate(${f1(w)} 262 178)">${L('M262 178V158', GELB, 5)}</g>${disc(262, 178, 6, STAHL)}`; }, frage = () => {
      $('#zk').innerHTML = kolben(wand[n]); mal(); $('#za').innerHTML = wahl(ANTWORT.map(([k, v]) => [k || 'glatt', v[0]])).replace('gangwahl"', 'gangwahl" style="grid-template-columns:repeat(2,1fr);grid-auto-flow:row"');
      waehlt((q) => { if (!fest && weg < 340) return falsch('Dreh ihn einmal ganz durch, sonst siehst du nur einen Teil vom Kolben.'); if (q !== (wand[n] || 'glatt')) { f++; return falsch('Schau dir die drei Ringe und das Hemd darunter noch einmal an.'); } const t = SCHLITZ[wand[n]][1]; if (n) return ende(f, t); n = 1; weg = 0; if (!fest) w = 200; Ton.klack(); zeig('zn', 'Zylinder 2'); sag(t, 'gut'); frage(); });
    };
    const k = kreisen((x) => { if (fest) return; w += x * .6; weg += Math.abs(x) * .6; if (Math.random() < .06) Ton.raste(); mal(); }); finger(svg, { ab: k.ab, zug: (q) => { if (!vorbei()) k.zug(q); } }); frage();
  }

  Object.assign(Griff, { zsteckerhand, zkerzen, zkontakte, znocken, zblitz, zdurchlauf, zschwimmer, zriemen, zabdruecken, zkolbendruck, zklang, zschlitz });

  // ---------- Zündzeitpunkt: Totpunkt suchen, drei Millimeter zurück, dann öffnen die Kontakte ----------
  /** Weg des Kolbens vom oberen Totpunkt in mm bei w Grad, Hub 73 mm */
  const kolbenweg = (w) => 36.5 * (1 - Math.cos(w / 57.3)) + (36.5 * Math.sin(w / 57.3)) ** 2 / 260;
  function totpunkt(o) {
    const UX = 226, UY = 74, UR = 50; let w = -rnd(34, 48), stufe = 0, f = 0, null0 = null, dreh = [rnd(5, 9) * vz(), rnd(5, 9) * vz()], n = 1;
    const svg = rahmen('totpunkt', { titel: 'Zündzeitpunkt einstellen', ...o, text: 'Die Messuhr steckt im Kerzenloch von Zylinder 1. Mal Kreise, bis der Zeiger umkehrt: Dort steht der Kolben ganz oben.' },
      `${grundbild(GRUND)}<g id="zb"></g>${uhrbild('zq', UX, UY, UR)}${tx(UX, 158, '', 24, HELL, 'middle', 'id="zw"')}${tx(UX, 180, '', 14, '#aebbb4', 'middle', 'id="zx"')}<g id="zl"></g>`, '<div id="za" style="display:contents"></div>');
    const weg = () => (null0 === null ? 7.2 - kolbenweg(w) : kolbenweg(w)), an = () => dreh[n - 1] >= 0;
    const mal = () => {
      const hebt = (k) => (stufe < 2 ? 0 : dreh[k - 1] >= 0 ? 3 : 0);
      $('#zb').innerHTML = brett(`<g transform="rotate(${f1(stufe === 2 ? dreh[0] * 1.6 : 0)} 180 192)">${T.platte()}${T.kontakt(1, 1 + hebt(1))}${T.kontakt(-1, 1 + hebt(2))}</g>${T.nockenbild(90 + w + 21)}`, .66, 84, 112); uhrsteht('zq', UX, UY, null0 === null ? weg() : -weg());
      zeig('zw', null0 === null ? '' : `${komma(weg(), 1)} mm`); zeig('zx', null0 === null ? 'rechtsherum drehen' : stufe < 2 ? 'vom oberen Totpunkt' : `Prüflampe an Kontakt ${n}`);
      $('#zl').innerHTML = stufe < 2 ? '' : `${an() ? `<circle cx="${UX}" cy="203" r="20" fill="${GELB}" opacity=".35"/>` : ''}${disc(UX, 203, 11, an() ? '#ffd95a' : '#3a4246')}${an() ? rays(UX, 203, 8, () => L('M0 -15V-20', GELB, 3)) : ''}`;
    }, unten = (h) => { $('#za').innerHTML = h; };
    const k = kreisen((x) => { if (stufe > 1) return; w = enge(w + x * .1, -70, 60); if (Math.random() < .05) Ton.raste(); mal(); }); finger(svg, { ab: k.ab, zug: (p) => { if (!vorbei()) k.zug(p); } });
    unten(reihe(taste('Uhr auf null stellen', 'gk'))); mal();
    const lampe = () => {
      unten(`${wahl([['-', '↺ Links'], ['+', '↻ Rechts']])}${reihe(taste('Festschrauben', 'gk'))}`); mal();
      waehlt((q) => { dreh[n - 1] = enge(dreh[n - 1] + (q === '+' ? 1 : -1) * rnd(.8, 1.4), -14, 14); Ton.raste(); mal(); });
      $('#gk').onclick = () => {
        if (vorbei()) return; const d = dreh[n - 1]; if (d < 0) { f++; return falsch('Die Lampe ist noch aus, der Kontakt also noch zu. So zündet er zu spät.'); } if (d > 1.5) { f++; return falsch('Sie leuchtet schon länger. Geh zurück, bis sie ausgeht, und dann ganz langsam wieder vor.'); }
        Ton.ratsche(); if (n === 2) return ende(f, 'Beide Kontakte öffnen genau drei Millimeter vor dem oberen Totpunkt.'); n = 2; sag('Zylinder 1 stimmt. Die Welle steht jetzt eine halbe Umdrehung weiter. Zylinder 2 stellst du nur mit seiner kleinen Exzenterschraube ein, sonst verstellt sich Zylinder 1 wieder mit.', 'gut'); mal();
      };
    };
    const zurueck = () => {
      stufe = 1; null0 = 1; w = 0; unten(reihe(taste('Hier bleibt er stehen', 'gk'))); $('#gt').textContent = 'Dreh jetzt zurück, gegen den Uhrzeigersinn, bis die Uhr genau drei Umdrehungen gemacht hat. Drei Millimeter Kolbenweg sind bei diesem Motor 21 Grad.'; mal();
      $('#gk').onclick = () => { if (vorbei()) return; if (w > 0) { f++; return falsch('Das ist schon hinter dem oberen Totpunkt. Gezündet wird davor.'); } if (Math.abs(weg() - 3) > .17) return falsch(weg() < 3 ? 'Noch nicht weit genug zurück.' : 'Zu weit zurück. Dreh noch einmal hin.'); stufe = 2; Ton.klack(); $('#gt').textContent = 'Hier muss Kontakt 1 gerade aufgehen. Die Prüflampe zeigt es: Sie geht an, sobald er öffnet. Dreh die Grundplatte, bis sie eben aufleuchtet.'; lampe(); };
    };
    $('#gk').onclick = () => { if (vorbei()) return; if (Math.abs(w) > 3) { f += Math.abs(w) > 8 ? 1 : 0; return falsch('Der Zeiger läuft hier noch. Ganz oben steht er still, bevor er umkehrt.'); } Ton.klick(); zurueck(); };
  }

  // ---------- Gemisch 1 : 50 anrühren ----------
  function gemisch(o) {
    const L0 = [10, 15, 20, 25][Math.floor(rnd(0, 4))], ziel = L0 * 20, BX = 176, BU = 204, BH = 160, y = (v) => BU - v / 600 * BH; let ml = 0, f = 0, giesst = false, tropf = 0;
    const svg = rahmen('gemisch', { titel: 'Benzin mischen', ...o, text: `Im Kanister sind ${L0} Liter Benzin. Miss das Zweitaktöl dazu ab: Auf fünfzig Teile Benzin kommt ein Teil Öl. Ein Liter hat tausend Milliliter.` },
      `${grundbild(GRUND)}${P('M22 66H46L52 52H92L98 66H122Q130 66 130 76V202Q130 210 122 210H22Q14 210 14 202V76Q14 66 22 66Z', '#b23a2c')}${box(54, 38, 20, 16, 3, '#30383c')}${L('M30 92L114 186M114 92L30 186', '#8e2c20', 7)}${box(38, 118, 68, 40, 6, '#f1f2ee')}${tx(72, 147, `${L0} l`, 26, O)}
      <path d="M${BX} 34V${BU}H${BX + 74}V34" fill="rgba(255,255,255,.14)" stroke="#dfe8ea" stroke-width="3"/><path id="zb" d="" fill="#4f7fb0" fill-opacity=".85"/><path id="zs" d="M${BX + 30} 22V${BU}" stroke="#4f7fb0" stroke-width="5" opacity="0"/>${wieder(6, (i) => { const v = (i + 1) * 100; return `${L(`M${BX + 74} ${f1(y(v))}h-20`, '#fff', 2.2)}${L(`M${BX + 74} ${f1(y(v - 50))}h-11`, '#fff', 1.4)}${tx(BX + 82, y(v) + 5, v, 15, '#fff', 'start')}`; })}<g id="zf">${P(`M${BX + 22} 24L${BX - 2} 4L${BX + 34} -34L${BX + 60} -12Z`, '#3d5f7d')}${P(`M${BX + 18} 14L${BX + 30} 26L${BX + 36} 20L${BX + 26} 8Z`, '#30383c')}</g>`,
      `${reihe(taste('Öl eingießen<small>halten</small>', 'gg'))}${reihe(taste('Ausleeren', 'gl', 'hell'), taste('In den Kanister', 'gk', 'hell'))}`);
    const mal = () => at('#zb', { d: ml ? `M${BX + 2} ${f1(y(ml))}H${BX + 72}V${BU - 2}H${BX + 2}Z` : '' });
    halten($('#gg'), () => { giesst = !vorbei(); }, () => { giesst = false; });
    takt(svg, (dt) => { if (vorbei()) return false; at('#zs', { opacity: giesst && ml < 600 ? 1 : 0, d: `M${BX + 32} 24V${f1(y(ml))}` }); if (!giesst) return true; ml = Math.min(600, ml + dt * 95); tropf -= dt; if (tropf <= 0) { tropf = .22; Ton.blubb(); } mal(); return true; });
    $('#gl').onclick = () => { if (vorbei()) return; ml = 0; Ton.pfff(); mal(); };
    $('#gk').onclick = () => { if (vorbei()) return; if (ml < 10) return falsch('Der Becher ist noch leer.'); if (Math.abs(ml - ziel) <= 14) return ende(f, `${L0} Liter Benzin und ${ziel} Milliliter Öl. Das ist genau 1 zu 50.`); f++; const v = Math.round(L0 * 1000 / ml); falsch(`Das wäre 1 zu ${v}. ${v > 50 ? 'Zu wenig Öl, damit klemmt der Kolben.' : 'Zu viel Öl, damit raucht er und verrußt den Auspuff.'}`); };
  }

  // ---------- Vorschalldämpfer ausbrennen: Ölkohle zum Glühen bringen, das Blech nicht ----------
  function ausbrennen(o) {
    const N = 9, REIHE = [74, 146], z = REIHE.flatMap((y, r) => Array.from({ length: N }, (_, i) => ({ x: 34 + i * 28.4 + (r ? 6 : 0), y, h: 0, rest: 1, rot: false }))); let flamme = null, f = 0, tick = 0;
    const svg = rahmen('ausbrennen', { titel: 'Schalldämpfer ausbrennen', ...o, text: 'Führ die Flamme über die schwarze Kruste. Sie glüht zuerst und brennt dann weg. Bleib nirgends zu lange stehen, sonst brennst du ein Loch ins Blech.' },
      `${grundbild('#3c4549')}${P('M6 40Q6 26 20 26H280Q294 26 294 40V178Q294 192 280 192H20Q6 192 6 178Z', '#59646a')}${REIHE.map((y) => `${box(14, y - 26, 272, 52, 8, '#8b969b')}${box(14, y - 19, 272, 38, 4, '#aab4b8')}`).join('')}${L('M14 110H286', '#30383c', 6)}<g id="zb"></g><g id="zf"></g>${balken}`, '');
    const mal = () => { $('#zb').innerHTML = z.map((q) => { const r = 9 + q.rest * 7, c = q.h > 1 ? '#ffe9a0' : q.h > .62 ? '#ff9a3a' : q.h > .3 ? '#a8361e' : '#1b1715'; return (q.rest > 0 ? `<path d="M${f1(q.x - r)} ${q.y + 4}Q${f1(q.x - r)} ${f1(q.y - r)} ${q.x} ${f1(q.y - r)}T${f1(q.x + r)} ${q.y + 3}Q${f1(q.x + r * .8)} ${f1(q.y + r)} ${q.x} ${f1(q.y + r)}T${f1(q.x - r)} ${q.y + 4}Z" fill="${c}" stroke="${O}" stroke-width="1.200"/>` : q.h > .8 ? `<circle cx="${q.x}" cy="${q.y}" r="13" fill="#ff7a3a" opacity="${f1(enge(q.h - .7, 0, .8))}"/>` : ''); }).join(''); };
    mal(); finger(svg, { ab: (p) => { flamme = p; Ton.rausch(700, .04); }, zug: (p) => { flamme = p; }, auf: () => { flamme = null; Ton.rausch(0); } });
    takt(svg, (dt) => {
      if (vorbei()) return false; tick += dt; let fertig = 0, neu = false;
      z.forEach((q) => { const d = flamme ? Math.hypot(flamme[0] - q.x, flamme[1] - q.y) : 99; q.h = enge(q.h + (d < 27 ? 1.9 : -.42) * dt, 0, 1.6); if (q.h > .55 && q.rest > 0) { q.rest = Math.max(0, q.rest - dt * 1.05); if (!q.rest) { neu = true; q.h = Math.min(q.h, .9); } } if (!q.rest) { fertig++; if (q.h > 1.45 && !q.rot) { q.rot = true; f++; brumm(80); falsch('Hier ist nur noch Blech, und es glüht schon weiß. Weiter!'); } if (q.h < .8) q.rot = false; } });
      if (neu) Ton.pfff(); mal(); $('#zf').innerHTML = flamme ? `<g transform="translate(${f1(flamme[0])} ${f1(flamme[1])})">${P('M10 12L74 76L62 88L-2 24Z', '#c9a24a')}<path d="M4 18Q${f1(-12 + Math.sin(tick * 30) * 2)} 4 -6 -14Q8 -2 14 10Z" fill="#6fb7ff" stroke="#dff1ff" stroke-width="1.400"/></g>` : ''; fort(fertig / z.length); if (fertig < z.length) return true; Ton.rausch(0); ende(f, 'Der Weg ist frei. Der Rest fällt beim Klopfen heraus.'); return false;
    });
  }

  // ---------- Düsen nach ihrer Zahl einsetzen ----------
  function duesentausch(o) {
    const PLATZ = [['115', 'Haupt', 60], ['45', 'Leerlauf', 150], ['120', 'Starter', 240]], liegt = ['120', '45', '115'].sort(() => Math.random() - .5), drin = {}; let hand = '', f = 0;
    const svg = rahmen('duesentausch', { titel: 'Düsen einsetzen', ...o, text: 'Alle drei passen in alle drei Löcher. Tipp eine Düse an, lies ihre Zahl in der Lupe und tipp dann auf das Loch, in das sie gehört.' },
      `${grundbild('#b9bfba')}${box(14, 24, 272, 62, 8, '#a9b3b7')}${PLATZ.map(([, n, x]) => `${disc(x, 52, 17, LOCH)}${ring(x, 52, 14, 2, '#59646a')}${tx(x, 82, n, 15, '#24312b')}`).join('')}<g id="zb"></g>${lupe('zl', 236, 158, 42)}`, '');
    const duese = (x, y, an) => `<g transform="translate(${x} ${y})">${an ? `<circle r="20" fill="none" stroke="${GELB}" stroke-width="5"/>` : ''}${T.sechseck(0, 0, 13, MESSING)}${L('M-8 0H8', O, 2.4)}<circle r="2.400" fill="${LOCH}"/></g>`, X = (i) => 44 + i * 54;
    const mal = () => { $('#zb').innerHTML = liegt.map((z, i) => (Object.values(drin).includes(z) ? '' : duese(X(i), 156, hand === z))).join('') + PLATZ.map(([, , x], i) => (drin[i] ? duese(x, 52) : '')).join(''); $('#zl').innerHTML = hand ? `${disc(236, 158, 62, MESSING)}${L('M190 146H282', O, 9)}${tx(236, 184, hand, 28, O)}` : tx(236, 164, 'Lupe', 17, '#6b767a'); }; mal();
    finger(svg, { ab: (p) => {
      if (vorbei()) return; const i = liegt.findIndex((z, k) => !Object.values(drin).includes(z) && Math.hypot(p[0] - X(k), p[1] - 156) < 26); if (i >= 0) { hand = liegt[i]; Ton.klick(); return mal(); }
      const k = PLATZ.findIndex(([, , x]) => Math.hypot(p[0] - x, p[1] - 56) < 36); if (k < 0) return; if (!hand) return falsch('Nimm zuerst eine Düse in die Hand.'); if (drin[k]) return;
      if (PLATZ[k][0] !== hand) { f++; return falsch(k === 1 ? 'Der Leerlauf braucht am wenigsten Benzin von allen.' : hand === '45' ? 'So ein kleines Loch wäre hier viel zu wenig.' : 'Die beiden großen unterscheiden sich nur wenig. Der Startvergaser hat die größte.'); } drin[k] = hand; hand = ''; Ton.ratsche(); mal(); if (Object.keys(drin).length === 3) ende(f, 'Jede Düse sitzt an ihrem Platz.');
    } });
  }

  // ---------- Einstellen mit Gefühl: Heizungszug, Leerweg am Bremspedal, Blattfeder mittig ----------
  const heizknopf = (o) => Griff.einstellen('heizknopf', { titel: 'Heizungszug einstellen', text: 'Der Knopf innen steht auf Kalt. Zieh die Hülle in ihrer Klemme nach rechts, bis die Klappe gerade ganz zu ist. Dann zieh fest.', ...o }, {
    bild: `${grundbild(GRUND)}${P('M10 60H150V170H10Z', '#59646a')}<path d="M22 72H138V158H22Z" fill="#1f2528"/>${wieder(3, (i) => L(`M30 ${92 + i * 24}H60`, '#ff9a5a', 4, .7) + P(`M60 ${86 + i * 24}l10 6l-10 6z`, '#ff9a5a', 0))}<g id="hk">${box(76, 78, 9, 74, 2, '#c6ced1')}</g>${disc(80, 115, 7, STAHL)}${L('M150 115H176', '#c6ced1', 4)}<g id="hz">${box(0, 104, 34, 22, 5, MESSING)}${L('M34 115H170', '#1f2426', 10)}</g>${box(214, 92, 16, 46, 3, STAHL)}${tx(228, 60, '', 19, HELL, 'middle', 'id="ht2"')}`,
    mal: (v) => { at('#hk', { transform: `rotate(${f1(v < .5 ? 74 - v * 148 : 0)} 80 115)` }); at('#hz', { transform: `translate(${f1(166 + v * 40)} 0)` }); zeig('ht2', v < .42 ? 'Klappe offen' : v < .58 ? 'Klappe zu' : 'Zug gespannt'); },
    start: .1, ziel: .5, tol: .085, weg: .004, zug: 420, lose: 'So bleibt die Klappe einen Spalt offen, und es heizt auch im Sommer.', fest: 'Das Seil steht schon bei Kalt unter Spannung. Dann geht die Klappe bei Warm nicht mehr ganz auf.', gut: 'Bei Kalt ist sie zu, bei Warm ganz offen.' });
  const pedalspiel = (o) => Griff.einstellen('pedalspiel', { titel: 'Leerweg am Pedal einstellen', text: 'Dreh die Druckstange, indem du Kreise malst. 5 bis 6 mm soll das Pedal leer gehen, bevor der Kolben im Hauptzylinder sich bewegt.', ...o }, {
    bild: `${grundbild(GRUND)}${box(-10, 74, 78, 52, 6, '#8b969b')}${box(60, 90, 22, 20, 2, '#1f2528')}<g id="hk">${L('M70 100H190', O, 12)}${L('M70 100H190', '#c6ced1', 8)}${T.sechseck(132, 100, 12, MESSING)}</g><g id="hz">${L('M208 8Q214 100 176 196', O, 15)}${L('M208 8Q214 100 176 196', '#59646a', 11)}${box(148, 184, 40, 20, 5, '#1f2426')}</g>${disc(208, 12, 9, STAHL)}${tx(250, 120, '', 30, HELL, 'middle', 'id="ht2"')}${tx(250, 142, 'Leerweg', 14, '#aebbb4')}`,
    mal: (v) => { const mm = 12 * (1 - v); at('#hk', { transform: `translate(${f1(mm * 1.4)} 0)` }); at('#hz', { transform: `rotate(${f1(-mm * .5)} 208 12)` }); zeig('ht2', `${komma(mm, 0)} mm`); },
    start: .04, ziel: .54, tol: .045, weg: 0, zug: 2400, art: 'kreis', lose: 'Noch zu viel. Der Tritt geht zuerst ins Leere.', fest: 'Zu wenig. Der Hauptzylinder gibt dann den Rückweg nicht frei, und die Bremsen laufen heiß.', gut: 'Der Kolben geht jetzt ganz zurück und gibt das Loch zum Behälter frei.' });
  const blattmitte = (o) => Griff.einstellen('blattmitte', { titel: 'Blattfeder in die Mitte rücken', text: 'Schieb die Feder mit dem Finger, bis sie links und rechts gleich weit heraussteht. Dann fällt der Herzbolzen in sein Loch.', ...o }, {
    bild: `${grundbild(GRUND)}${box(96, 112, 108, 46, 4, '#8a8573')}${disc(150, 124, 7, LOCH)}<g id="hk">${[0, 1, 2, 3].map((i) => box(28 + i * 26, 86 + i * 6, 244 - i * 52, 6, 2, i % 2 ? '#59646a' : '#6d787d')).join('')}${box(146, 80, 8, 34, 2, MESSING)}${disc(28, 88, 9, STAHL)}${disc(272, 88, 9, STAHL)}</g>${[108, 192].map((x) => L(`M${x - 8} 158V74H${x + 8}V158`, '#c6ced1', 4)).join('')}${tx(48, 52, '', 22, HELL, 'middle', 'id="ha"')}${tx(252, 52, '', 22, HELL, 'middle', 'id="ht2"')}${tx(150, 196, '', 16, GELB, 'middle', 'id="hm"')}`,
    mal: (v) => { const mm = Math.round((v - .5) * 48), z = (x) => `${x > 0 ? '+' : x < 0 ? '−' : '±'}${Math.abs(x)} mm`; at('#hk', { transform: `translate(${f1((v - .5) * 38)} 0)` }); zeig('ha', z(-mm)); zeig('ht2', z(mm)); zeig('hm', Math.abs(v - .5) < .028 ? 'Der Bolzen steht über dem Loch' : ''); },
    start: .12, ziel: .5, tol: .03, weg: 0, zug: 560, lose: 'Links ist sie noch länger. So stünde das Auto schief.', fest: 'Jetzt ist sie rechts länger. Ein Stück zurück.', gut: 'Klack, der Herzbolzen sitzt. Beide Seiten sind gleich lang.' });

  Object.assign(Griff, { totpunkt, gemisch, ausbrennen, duesentausch, heizknopf, pedalspiel, blattmitte });

  // ---------- Riementrieb, der läuft: für das Stethoskop und die Sprühflasche in riemenspiele.js ----------
  const DREHT = [{ k: 'kw', x: T.KURBEL[0], y: T.KURBEL[1], r: T.RK, q: 1, bild: () => T.kscheibe() }, { k: 'luefter', x: T.FAN[0], y: T.FAN[1], r: 74, q: T.RK / T.RF, bild: () => T.laufrad() }, { k: 'lima', x: T.LIMA[0], y: T.LIMA[1], r: 46, q: T.RK / T.RS, bild: () => T.rillen(...T.LIMA, T.RS) + T.sechseck(...T.LIMA, 8) }];
  /** Baugruppe mit Lüfter, Kurbelwelle und Lichtmaschine. laufe(w) schiebt das Muster auf dem Riemen weiter. */
  T.riemenbild = (o, laufe) => ({ S: DREHT, html: Griff.szene({ ...o, key: 'geblaese.riemen', stil: 'riemen' }, 0, 0) + DREHT.map((e, i) => `<g id="rd${i}">${e.bild()}</g>`).join('') + `<g class="lauf" data-v="${T.RK}">${T.keilriemen()}<path d="${T.riemenweg()}" fill="none" stroke="#8b969b" stroke-width="2.400" stroke-dasharray="7 15"/></g>`,
    stell: (w) => { DREHT.forEach((e, i) => at(`#rd${i}`, { transform: `rotate(${f1(w * e.q)} ${e.x} ${e.y})` })); laufe(w); } });

  // ---------- Bilder für die allgemeinen Handgriffe ----------
  /** Schraubenschlüssel an der Riemenscheibe, der Motor sitzt fest und gibt nur ruckweise nach */
  Griff.PRESSEN.festmotor = {
    bild: () => `${grundbild(GRUND)}${box(40, 20, 220, 220, 14, ALU)}<g id="pp">${disc(150, 124, 70, '#3a4246')}${ring(150, 124, 60, 3, '#59646a')}${disc(150, 124, 40, STAHL)}${L('M150 56V72', GELB, 5)}${T.sechseck(150, 124, 17)}</g><g id="ph">${P('M138 124L142 -40H158L162 124Z', '#3d5f7d')}${disc(150, 124, 22, '#c6ced1')}${T.sechseck(150, 124, 13, '#59646a')}</g>`,
    mal: (p, v) => { const w = Math.sin(p * 40) * p * 16 + v * 5; at('#pp', { transform: `rotate(${f1(w * p)} 150 124)` }); at('#ph', { transform: `rotate(${f1(w * p + v * 6)} 150 124)` }); },
  };
  /** Tankdeckel im Schnitt, die Luftpistole bläst den Pfropfen aus dem kleinen Loch */
  Griff.PRESSEN.tankdeckel = {
    bild: () => `${grundbild(GRUND)}${P('M60 92Q60 74 78 74H222Q240 74 240 92V120H60Z', '#59646a')}${box(76, 120, 148, 34, 3, '#8b969b')}${box(92, 154, 116, 10, 3, GUMMI)}<rect x="144" y="74" width="12" height="92" fill="#e3e7dc" stroke="${O}" stroke-width="1.600"/><g id="da" opacity="0">${L('M147 180V60M150 180V52M153 180V60', '#7fb6cc', 2)}</g><g id="dp">${P('M144 100q6 -5 12 0v16q-6 5 -12 0z', '#5a3a22', 1.4)}</g>${P('M136 176H164V214H200V240H136Z', '#3d5f7d')}${box(144, 168, 12, 12, 2, STAHL)}`,
    mal: (p, v) => { at('#da', { opacity: f1(enge(v * 1.3, 0, 1)) }); at('#dp', { transform: p >= 1 ? 'translate(40 -86) rotate(50 150 108)' : `translate(0 ${f1(-p * 20 - v * 3 + Math.random() * v * 2)})` }); },
  };
  /** Benzinhahn offen: oben Messing mit dem Sieb, unten das Glas vom Wassersack */
  const hahnbild = () => `${grundbild('#b9bfba')}${box(120, -20, 60, 40, 4, MESSING)}${box(98, 18, 104, 42, 8, MESSING)}${L('M98 34H60', O, 13)}${L('M98 34H60', '#dcb766', 9)}${box(112, 60, 76, 12, 3, '#a8793a')}${disc(150, 118, 47, '#c9a24a')}${disc(150, 118, 40, '#d8c48f')}${L(Array.from({ length: 11 }, (_, i) => -35 + i * 7).map((q) => { const h = Math.sqrt(40 * 40 - q * q); return `M${150 + q} ${f1(118 - h)}V${f1(118 + h)}M${f1(150 - h)} ${118 + q}H${f1(150 + h)}`; }).join(''), '#8a7038', 1.4)}${P('M108 176H192V204Q192 226 150 226Q108 226 108 204Z', '#dfe8ea')}`;
  /** Kolbenhemd groß, für Reibstellen und Ringnuten */
  const kolbengross = (nuten) => () => `${grundbild(GRUND)}${P('M56 30Q150 8 244 30V236H56Z', ALU)}${[52, 82, 112].map((y) => box(52, y, 196, 17, 2, nuten ? '#454e4c' : '#dfe5e7')).join('')}${nuten ? '' : `${disc(150, 188, 22, '#59646a')}${disc(150, 188, 13, LOCH)}`}${L('M78 40V226', '#fff', 5, .35)}`;
  /** Zylinder von oben mit seinen vier Stehbolzen */
  const kopfflaeche = () => `${grundbild(GRUND)}${box(44, 4, 212, 212, 22, '#8b969b')}${disc(150, 110, 84, '#c6ced1')}${disc(150, 110, 66, LOCH)}${[[66, 26], [234, 26], [66, 194], [234, 194]].map(([x, y]) => disc(x, y, 11, STAHL)).join('')}`;
  /** Startvergaser: Schieber und Laufbahn liegen nebeneinander */
  const schieberbild = () => `${grundbild('#b9bfba')}${box(26, 36, 110, 150, 8, '#a9b3b7')}${box(52, 58, 58, 106, 6, MESSING)}${box(164, 36, 110, 150, 8, '#a9b3b7')}${box(190, 58, 58, 106, 4, '#8b969b')}${disc(219, 111, 14, LOCH)}${disc(81, 111, 14, '#a8793a')}`;
  /** Kühlrippen vom Zylinder, dazwischen soll Luft durch */
  const rippenbild = () => `${grundbild('#262c2f')}${wieder(9, (i) => box(20, 14 + i * 23, 260, 11, 3, i % 2 ? '#8b969b' : '#aab4b8'))}${box(126, 0, 48, 230, 4, '#737e83')}`;
  /** Riss im Kotflügel von innen: darüber liegt die Matte und wird mit Harz getränkt */
  const mattenbild = () => `${grundbild('#c9bfa6')}${L('M150 12L142 60L158 96L146 140L156 206', '#5a4a34', 4)}<rect x="66" y="30" width="168" height="156" rx="6" fill="#d8b25a" fill-opacity=".72" stroke="#8a6d2c" stroke-width="1.600"/>${L(Array.from({ length: 11 }, (_, i) => `M${72 + i * 16} 32V184M68 ${38 + i * 14.500}H232`).join(''), '#a88538', 1, .55)}`;

  // ---------- Welches Teil am Trabant welches Spiel bekommt. Ein Eintrag hier ersetzt den aus griffplan.js ganz. ----------
  const { gaengig, federn } = Griff.helfer, { abziehen, eintreiben } = GRIFFTEILE;
  const ROST = ['#8a4b26', '#a5673c', '#6e3b1e'], RUSS = ['#2b211a', '#3d2c1e', '#1d1814'], LAUB = ['#6b5a2c', '#4f5a2a', '#2b241c'], PAPIER = ['#cdbb94', '#a8946a', '#8a7650'], ALUFILM = ['#59524b', '#4a3f38', '#6d655c'], TROCKEN = ['#f4f1e6', '#e9e4d2', '#fbf9f0'];
  const wisch = (feld, n, farbe, titel, text, gut, mehr) => ['wisch', { feld, n, farbe, titel, text, gut, ...mehr }], oelen = (pfad, vb, titel, text, gut) => ['naht', { stil: 'oel', pfad, vb, titel, text, gut }];
  const passen = (punkte, titel, text, gut) => ['passen', { punkte, titel, text, gut }], folge = (stelle, titel, text, gut, schritte, nein) => ['folge', { stelle, vb: '0 0 300 128', titel, text: `${text} Tipp die Schritte in der richtigen Reihenfolge an.`, gut, schritte, nein: ['', ...nein] }], beides = (spiel) => ({ nach: spiel, tun: spiel });
  const duese = { tun: ['druck', { bild: 'duese', lx: 200, titel: 'Düse ausblasen', text: 'Blas gegen die Richtung, in der sonst das Benzin fließt. So fliegt der Dreck dorthin zurück, wo er herkam. Mit Draht würdest du das Loch weiter machen.', taste: 'Luft', fest: 'Zu viel Druck! Die Düse fliegt dir aus der Hand.', lob: 'Es bewegt sich.', gut: 'Frei. Gegen das Licht sieht man einen kleinen runden Punkt.' }] };
  const aufkolben = (n) => ({ statt: passen([[T.ZX[n], 250]], 'Zylinder über den Kolben schieben', 'Drück die Ringe mit den Fingern zusammen, jeder Stoß liegt an seinem Stift. Dann schieb den Zylinder ganz gerade darüber.', 'Er steht auf der Fußdichtung, und der Kolben gleitet.') });
  const kolben = (n) => ({ statt: passen([[T.ZX[n], T.KOLBENY[n] + 44]], 'Kolbenbolzen einschieben', 'Der Pfeil auf dem Kolben zeigt zum Auslass. Dann rutscht der Bolzen durch Kolben und Pleuel, und zwei Drahtringe halten ihn.', 'Beide Ringe sitzen in ihrer Nut.'),
    tun: wisch([150, 176, 84, 0, .62], 34, ALUFILM, 'Reibstellen glätten', 'Verschmiertes Aluminium klebt am Hemd. Schleif es mit feinem Papier weg, bis die Riefen nicht mehr zu spüren sind.', 'Glatt. Was an der Zylinderwand geklebt hat, ist auch herunten.', { bild: kolbengross(0) }) });
  const kontakt = (n) => beides(['zkontakte', { nur: n }]), schieben = (stelle, was, gut) => ({ statt: passen(stelle, `${was} einbauen`, 'Halt das Teil ruhig, bis die Löcher übereinanderstehen und die erste Schraube greift.', gut || 'Es sitzt.') });

  /** Was griffplan.js für dieses Teil schon vorsieht, ganz oder nur eine Phase davon */
  const PLANTEIL = (key, phase) => (phase ? (GRIFFPLAN[key] || {})[phase] : GRIFFPLAN[key]);

  window.ZWEITAKTPLAN = {
    // Räder, Achsen und Lenkung
    'rad.trommel': { raus: abziehen('Bremstrommel', 'Sie ist vom Zapfen herunten, und das Gewinde ist heil.') }, 'rad.federn': federn, 'rad.steller': { tun: gaengig(306) },
    'fahrwerk.feder': { statt: passen([[327, 172], [146, 202]], 'Blattfeder einbauen', 'Sie liegt quer unter dem Motor und ist schwer. Innen gehört sie unter ihre Bügel, außen in den Bolzen vom Schwenklager.', 'Sie liegt auf, und die Bügel fassen.'), tun: ['blattmitte', {}] },
    'fahrwerk.antrieb': { raus: ['hammer', { punkt: [150, 254], schlaege: 4, titel: 'Gelenkwelle lösen', text: 'Der Zapfen sitzt in der Nabe fest. Klopf mit dem Kunststoffhammer auf sein Ende. Halten hebt, loslassen schlägt zu.', fest: 'Zu fest! So staucht man das Gewinde.', gut: 'Sie rutscht nach innen heraus.' }], tun: ['fettpresse', { nippel: ['Außen', 'Innen'], koerper: (y) => `${box(-20, y - 10, 70, 20, 3, STAHL)}${box(40, y - 26, 150, 52, 16, '#59656a')}${box(202, y - 10, 120, 20, 3, STAHL)}`, titel: 'Gelenke abschmieren', text: 'Wisch jeden Nippel zuerst mit dem Finger sauber. Dann setz die Presse an und pump, bis statt altem, schwarzem Fett frisches, gelbes herauskommt.' }] },
    'fahrwerk.schwenk': { statt: passen([[148, 206], [146, 288]], 'Schwenklager einsetzen', 'Oben hängt es an der Feder, unten am Querlenker. Halt es gerade, bis beide Bolzen durchgehen.', 'Es schwenkt leicht und wackelt nicht.'), tun: ['fettpresse', { koerper: (y, i) => `${i ? '' : box(8, y - 20, 44, 126, 8, '#6d787d')}${box(40, y - 26, 150, 52, 8, '#59656a')}${box(202, y - 14, 52, 28, 3, STAHL)}${disc(262, y, 20, '#737e83')}${disc(262, y, 8, LOCH)}`, titel: 'Schwenklager abschmieren', text: 'Wisch jeden Nippel zuerst mit dem Finger sauber. Dann setz die Presse an und pump, bis statt altem, schwarzem Fett frisches, gelbes herauskommt.' }] },
    'fahrwerk.federbein': {}, 'fahrwerk.querlenker': {}, 'lenkung.lenkrad': { tun: PLANTEIL('lenkung.lenkrad', 'tun') },
    'hachse.feder': { statt: passen([[325, 194], [148, 246]], 'Blattfeder hinten einbauen', 'Sie liegt quer über beiden Lenkern. Rück sie in die Mitte, bis der Herzbolzen in sein Loch fällt.', 'Klack, sie liegt mittig.') },
    // Zündung und Vergaser
    'motor.zkabel': { statt: passen([[T.KX[1], T.KY], [T.KX[2], T.KY]], 'Kerzenstecker aufsetzen', 'Von Spule 1 geht es zu Zylinder 1, der sitzt beim Getriebe. Drück die Stecker gerade auf die Kerzen, bis sie einrasten.', 'Beide sind eingerastet.') },
    'motor.vergaser': { statt: passen([[T.VERG[0] - 16, T.VERG[1] + 22], [T.VERG[0] + 16, T.VERG[1] + 22]], 'Vergaser aufsetzen', 'Zwischen ihn und das Kurbelgehäuse kommt eine neue Dichtung. Liegt sie schief, saugt der Motor hier falsche Luft.', 'Er liegt ganz auf.'),
      tun: [folge([30, 78], 'Vergaser zerlegen', 'Auf der Werkbank liegt ein sauberes Tuch.', 'Alles liegt der Reihe nach da, und nichts ist weggerollt.', ['Schwimmerkammer abschrauben', 'Schwimmer herausnehmen', 'Nadelventil und Düsen herausdrehen', 'Alles in Reiniger legen', 'Bohrungen mit Luft ausblasen'], ['Davor sitzt noch die Kammer.', 'Der Schwimmer hängt noch davor.', 'Noch sitzen die Düsen im Gehäuse.', 'Zuerst muss der Reiniger den Lack aufweichen.']), duese.tun] },
    'motor.luftfilter': { vor: wisch([T.TOPF[0], T.TOPF[1], 46], 26, LAUB, 'Filterkasten auswischen', 'Was hier liegen bleibt, saugt der Motor an. Wisch rundherum, auch unter dem Rand.', 'Sauber.') },
    'motor.tank': { tun: ['gemisch', {}] }, 'motor.tdeckel': { tun: ['druck', { bild: 'tankdeckel', lx: 200, titel: 'Belüftungsloch freiblasen', text: 'Das Loch in der Mitte ist kaum dicker als eine Nadel. Blas von innen nach außen, sonst fällt der Dreck in den Tank.', taste: 'Luft', fest: 'Zu viel Druck! Der Deckel springt dir aus der Hand.', lob: 'Es bewegt sich.', gut: 'Frei. Man spürt die Luft auf der anderen Seite.' }] },
    'motor.hahn': { tun: wisch([150, 118, 38], 30, ['#6b4a2a', '#8a6a3a', '#4a3a26'], 'Sieb und Wassersack auswaschen', 'Schlamm und Rost aus dem Tank hängen im Sieb. Wasch mit Benzin und einem Pinsel, bis man durch jede Masche sieht.', 'Beide Siebe sind sauber.', { bild: hahnbild }) },
    'vergas.starter': { tun: wisch([219, 111, 27, 0, 1.8], 24, RUSS, 'Schieber einschleifen', 'Die Laufbahn hat Rillen und klebt. Reib sie mit feiner Paste ganz eben, dann liegt der Schieber wieder rundum an.', 'Er liegt dicht an und fällt von selbst zu.', { bild: schieberbild }) },
    'vergas.hduese': duese, 'vergas.lduese': duese, 'vergas.sduese': { tun: ['duesentausch', {}] }, 'vergas.schwimmer': beides(['zschwimmer', {}]), 'vergas.nadel': { nach: ['zschwimmer', { titel: 'Schwimmerstand nachmessen' }] },
    'zvert.kontakt1': kontakt(1), 'zvert.kontakt2': kontakt(2), 'zvert.nocken': beides(['znocken', {}]), 'zvert.platte': { tun: ['totpunkt', {}] },
    // Kühlung, Auspuff und Heizung
    'geblaese.riemen': { statt: ['naht', { stil: 'riemen', pfad: T.riemenweg(6), titel: 'Keilriemen auflegen', text: 'Führ ihn rundherum über Lüfter, Lichtmaschine und Kurbelwelle. Die Lichtmaschine ist gelockert und nach innen gekippt, sonst geht er nicht darüber.', gut: 'Er liegt in allen drei Rillen.' }], ...beides(['zriemen', {}]) },
    'geblaese.lima': { nach: ['zriemen', {}] }, 'geblaese.kasten': { statt: passen([[62, 62], [236, 62]], 'Kühlluftgehäuse aufsetzen', 'Unten muss es rundum an die Zylinder anschließen. Bleibt ein Spalt, entweicht dort die Kühlluft.', 'Es sitzt ohne Spalt.'), tun: wisch([150, 112, 128, 0, .74], 44, LAUB, 'Kühlrippen freiräumen', 'Laub, Öl und Staub sind zu einer Matte verbacken. Hol sie zwischen den Rippen heraus und blas hinterher.', 'Zwischen allen Rippen sieht man durch.', { bild: rippenbild }) },
    'geblaese.rad': { statt: passen([T.FAN], 'Lüfter einsetzen', 'Leg den Riemen vorher in seine Rille, nachher kommt man nicht mehr hin. Dann schieb den Lüfter gerade in sein Lager.', 'Er dreht frei, nichts streift.') },
    'geblaese.kscheibe': { raus: abziehen('Riemenscheibe'), tun: ['druck', { bild: 'festmotor', lx: 100, titel: 'Motor lösen', text: 'In beiden Kerzenlöchern steht seit gestern Petroleum. Dreh mit Gefühl, ein Stück vor und ein Stück zurück. Mit Gewalt reißt ein Ring.', taste: 'Drehen', fest: 'Zu fest! Im Zylinder knirscht es.', lob: 'Er gibt nach. Wieder ein Stück zurück.', gut: 'Er dreht rundherum. Jetzt gehört er ordentlich geschmiert.' }] },
    'geblaese.wdr': { statt: eintreiben }, 'abgas.vtopf': { tun: ['ausbrennen', {}] }, 'heizung.hklappe': beides(['heizknopf', {}]),
    // Kopf, Zylinder, Kurbelwelle, Ausbau
    'kopf.kopf': { statt: passen([[T.ZX[2], 84], [T.ZX[1], 84]], 'Zylinderköpfe aufsetzen', 'Setz beide gerade auf ihre Stehbolzen. Die Kerzen schauen später durch das Blech nach vorn.', 'Beide liegen satt an.') }, 'kopf.dichtung': { vor: wisch([150, 110, 78, 64], 34, PAPIER, 'Dichtflächen reinigen', 'Rund um den Zylinder kleben noch Reste der alten Dichtung. Schab sie ab, ohne die Fläche zu zerkratzen.', 'Blank und eben.', { bild: kopfflaeche }) },
    'kopf.zyl1': aufkolben(1), 'kopf.zyl2': aufkolben(2), 'kopf.kolben1': kolben(1), 'kopf.kolben2': kolben(2),
    'kopf.ringe': { statt: folge([60, 78], 'Kolbenringe aufziehen', 'Drei Ringe gehören auf jeden Kolben.', 'Alle Ringe federn frei, und jeder Stoß liegt an seinem Stift.', ['Nuten auskratzen', 'Spiel vom Ring in der Nut prüfen', 'Unteren Ring über den Kolben spreizen', 'Mittleren und oberen Ring aufziehen', 'Stöße an die Stifte drehen'], ['In den Nuten klebt noch Ölkohle.', 'Schau zuerst, ob er in der Nut nicht klemmt.', 'Der untere kommt zuerst, sonst ist der Weg versperrt.', 'Noch sind nicht alle drauf.']),
      tun: wisch([150, 90, 88, 0, .42], 34, RUSS, 'Ringnuten auskratzen', 'Die Ringe sind herunten. In den Nuten sitzt harte Ölkohle, und die hält sie fest. Kratz sie mit einem Stück von einem alten Ring heraus.', 'Alle drei Nuten sind frei.', { bild: kolbengross(1) }) },
    'block.hdeckel': { vor: ['naht', { stoff: 'dicht', pfad: 'M30 190H336', titel: 'Gehäusefuge abdichten', text: 'Beide Hälften berühren sich nackt, ohne Papier dazwischen. Zieh einen hauchdünnen Faden Dichtmasse. Auf den Drehschieber darf nichts kommen.', schnell: 'Langsamer! Der Faden reißt ab.', gut: 'Dünn und ohne Lücke.' }], nach: ['drehprobe', { text: 'Die Kurbelwelle liegt mit ihren drei Lagern zwischen den beiden Gehäusehälften. Dreh sie einmal ganz herum. Sie muss überall gleich leicht gehen, auch dort, wo die Drehschieber streifen könnten.' }] },
    'heben.kabel': { raus: folge([40, 86], 'Alles abhängen', 'Bevor Motor und Getriebe herausgehen, muss alles ab, was sie mit dem Auto verbindet.', 'Der Motor hängt nur noch an seinen Lagern.', ['Minuskabel von der Batterie abnehmen', 'Benzinhahn zu, Schlauch am Vergaser ab', 'Zündkabel und Anlasserkabel abziehen', 'Gaszug und Starterzug aushängen', 'Flansch am Vorschalldämpfer lösen'], ['Mit Strom auf dem Anlasserkabel funkt es, sobald der Schlüssel anstreift.', 'Zuerst das Benzin, dann alles, was funken kann.', 'Davor hängen noch die Kabel.', 'An den Auspuff kommst du erst, wenn oben alles weg ist.']) },
    'kupplung.schwung': { raus: abziehen('Schwungscheibe', 'Mit einem Knall springt sie vom Kegel.') }, 'kupplung.kwring': { statt: eintreiben },
    'kupplung.nehmer': beides(['kseil', { leer: 15, text: 'Dreh die Stellmutter am Seil, indem du Kreise malst. Am Pedal sollen 10 bis 20 mm Leerweg bleiben, bevor man den Widerstand spürt.' }]),
    'kupplung.seil': { statt: passen([[262, 74], [330, 58]], 'Schaltrohr einhängen', 'Vorn steckt es in seiner Gummibuchse, hinten greift es in den Hebel am Getriebe.', 'Der Schaltstock rastet in jeder Gasse ein.'), tun: oelen('M266 74L352 54', '188 0 172 126', 'Schaltrohr schmieren', 'Zieh das Fett über das ganze Rohr und in die Buchse. Dann gleitet es wieder ohne Ruckeln.', 'Es lässt sich mit zwei Fingern schieben.') },
    // Bremse, Strom, Außenhaut
    'hydr.hbz': { nach: PLANTEIL('hydr.hbz', 'nach'), tun: ['pedalspiel', {}] },
    'strom.birne': { statt: ['fassung', { typ: 5 }] }, 'strom.masse': { tun: wisch([340, 64, 15], 16, ROST, 'Massepunkt reinigen', 'Schraub das Kabel ab und bürste, bis beide Flächen blank sind.', 'Blankes Metall auf blankem Metall.') },
    'leucht.lampe2': { statt: passen([[84, 220]], 'Soffitte einsetzen', 'Das Glasröhrchen klemmt zwischen zwei Federn. Führ es gerade dazwischen, dann schnappen sie zu.', 'Sie sitzt fest zwischen den Federn.') },
    'karov.kotfl': { ...PLANTEIL('karov.kotfl'), tun: [folge([100, 226], 'Riss von innen schließen', 'Bei Duroplast wird geklebt statt geschweißt.', 'Das Ende vom Riss ist gestoppt, und innen ist alles rau.', ['Kotflügel innen waschen und trocknen', 'Ende vom Riss anbohren', 'Innen breit anschleifen', 'Staub absaugen und entfetten', 'Harz mit Härter anrühren'], ['Auf Schmutz hält gar nichts.', 'Ohne das kleine Loch läuft der Riss später weiter.', 'Die Fläche ist noch glatt.', 'Harz wird schnell fest. Rühr es erst an, wenn alles bereit ist.']), wisch([150, 108, 76, 0, .9], 40, TROCKEN, 'Glasfaser tränken', 'Drei Lagen Matte liegen über dem Riss. Tupf das Harz hinein, bis keine weiße Stelle mehr zu sehen ist: Weiß heißt Luft.', 'Die Matte ist durchsichtig geworden. Über Nacht wird sie hart.', { bild: mattenbild })] },
  };
})();
