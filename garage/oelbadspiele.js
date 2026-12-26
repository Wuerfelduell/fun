/* Handspiele zum Zahnriemen im Motoröl (oelbad.js).
   Prüfungen: riemenlehre (Gabel über den Riemen schieben), riemenblick (Lampe in den Öleinfüllstutzen), siebendo (Endoskop durchs Ablassloch).
   Arbeit:    dornloch (Schwungrad und Nockenwellen festhalten, auch als Prüfung), zungensteck (Unterdruckpumpe in den Schlitz der Welle), dehnriemen (Riemen ohne Spanner aufziehen und herunternehmen).
   Welches Teil welches Spiel bekommt, steht am Ende. */
(() => {
  const { enge, brumm, takt, finger, halten, kreisen, rahmen, vorbei, sag, tx, taste, reihe, at, balken, fort, grundbild } = Griff, { box, disc, ring, P, L, rays } = Zeichne;
  const { $, O, GELB, ROT, HELL, STAHL, LOCH, rnd, f1, wahl, waehlt, falsch } = Griff.helfer, { werte, lehre } = Oelbad;
  const GRUND = '#4d5654', KUNST = '#2a3034', MATT = '#9fb3a6', BLAU = '#3d5f7d', GUSS = '#7c878b', GUMMI = '#23292c', RAD = Math.PI / 180;
  const ende = (f, t) => Griff.schluss(Math.min(3, f), t), wieder = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join(''), drehe = (q, transform) => at(q, { transform });
  /** Am Schluss einer Prüfung steht genau das, was auch im Prüfbericht steht */
  const fertig = (o, f) => ende(f, PROBEN[o.pid].befund(werte(o.j), o.c)), PLATZ = '<div id="la" style="display:contents"></div>';
  const spalten = (n, l) => wahl(l).replace('gangwahl"', `gangwahl" style="grid-template-columns:repeat(${n},1fr);grid-auto-flow:row"`);
  /** Eine Frage stellen und erst weitergehen, wenn die Antwort stimmt */
  const frag = (text, n, liste, soll, tipp, weiter, zaehl) => { sag(text, 'gut'); $('#la').innerHTML = spalten(n, liste); waehlt((q) => { if (vorbei()) return; if (q !== soll) { zaehl(); return falsch(tipp); } Ton.klack(); weiter(); }); };
  const pol = (r, w) => [r * Math.sin(w * RAD), -r * Math.cos(w * RAD)], zwei = (p) => p.map(f1).join(' '), abstand = (w, m = 360) => Math.abs(((w % m) + m * 1.5) % m - m / 2);
  /** Bogen um den Nullpunkt im Uhrzeigersinn von a bis b Grad */
  const bogen = (r, a, b) => `M${zwei(pol(r, a))}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${zwei(pol(r, b))}`;

  // ---------- Lehre: eine Gabel, die satt über den Riemen rutschen soll ----------
  function riemenlehre(o) {
    const d = werte(o.j), W = 64 + (d.breit - 16) * 10, SCHLITZ = 68, X = 150, OBEN = 138, AUF = 82, UNTEN = 100, passt = W <= SCHLITZ, luft = Math.max(0, (SCHLITZ - W) / 2); // AUF = die Zinken berühren den Riemen, UNTEN = die Gabel sitzt
    let x = rnd(9, 15) * (Math.random() < .5 ? -1 : 1), y = 0, stelle = 1, da = false, hoch = false, frage = false, f = 0, kurbel = 0, war = 0;
    const faeden = (seite, n, l) => wieder(n, (i) => { const q = OBEN + 2 + i * 22 / n; return L(`M${X + seite * W / 2} ${f1(q)}q${seite * l * .5} ${f1(rnd(-5, 3))} ${seite * rnd(l * .6, l)} ${f1(rnd(-3, 7))}`, '#8d979b', 1.4); });
    const riemen = box(X - W / 2, OBEN + 11, W, 13, 1, '#333c40') + box(X - W / 2, OBEN, W, 14, 2, d.sicht === 'fransen' ? '#4c5457' : GUMMI) + wieder(8, (i) => disc(X - W / 2 + W * (i + .5) / 8, OBEN + 8, 1.8, '#c9a86a', 0)) + (d.sicht === 'fransen' ? faeden(-1, 6, 9) + faeden(1, 6, 9) : d.sicht === 'kante' ? faeden(-1, 7, 15) : '');
    const svg = rahmen('riemenlehre', { neu: 1, ...o, text: 'Zieh die gelbe Gabel mit dem Finger durch den Stutzen hinunter, bis sie über dem Riemen sitzt oder nicht weiter geht. Drei Stellen vom Riemen sind dran.' },
      `${grundbild(GRUND)}${box(40, 112, 220, 104, 4, '#3b3226')}${box(88, 163, 124, 60, 4, GUSS)}${wieder(9, (i) => L(`M${96 + i * 13.5} 166V214`, '#59646a', 2))}${riemen}${box(-40, 98, 122, 15, 2, KUNST)}${box(218, 98, 122, 15, 2, KUNST)}${box(74, 40, 14, 73, 3, KUNST)}${box(212, 40, 14, 73, 3, KUNST)}<g id="lg"></g>${tx(268, 34, 'Kurbelwelle', 12, MATT)}${tx(28, 62, 'Stelle', 14, MATT, 'middle')}${tx(28, 84, '1/3', 19, GELB, 'middle', 'id="ln"')}<g id="lk" transform="translate(268 62)">${disc(0, 0, 20, GUSS)}${rays(0, 0, 3, () => L('M0 -6V-17', '#59646a', 5))}${disc(0, 0, 6, STAHL)}</g>`,
      `${reihe(taste('Abziehen und weiterdrehen'))}${PLATZ}`);
    const gabel = P('M-47 56V31Q-47 20 -36 20H-10V-140H10V20H36Q47 20 47 31V56H41L34 49V38H-34V49L-41 56Z', GELB) + L('M-41 32V50M41 32V50', '#fff', 2, .5) + tx(0, 33, '16', 11, '#6b4d08');
    const mal = () => { $('#lg').innerHTML = `<g transform="translate(${f1(X + x)} ${f1(y)})">${gabel}</g>`; drehe('#lk', `translate(268 62) rotate(${f1(kurbel)})`); }; mal();
    const knopf = $('#gk'); knopf.disabled = true;
    const an = (t) => { if (da) return; da = true; knopf.disabled = false; if (stelle === 1) sag(t); };
    finger(svg, { zug: (p, [dx, dy]) => {
      if (vorbei() || frage || hoch) return; const mitte = Math.abs(x) <= 7;
      if (y >= AUF && passt && mitte) x = enge(x + dx * .7, -luft, luft); else x = enge(x + dx * .7, -15, 15);
      if (Math.abs(x) >= luft - .1 && y >= UNTEN && luft > 4 && Math.sign(dx) !== war && Math.abs(dx) > .6) { war = Math.sign(dx); Ton.tack(.4); }
      const tief = y + dy * .9;
      if (tief < AUF || (mitte && passt)) y = enge(tief, 0, UNTEN);
      else { y = mitte ? AUF + 2 : AUF; if (dy > .4 && !mitte && !da) sag('Eine Zinke steht oben auf dem Riemen.'); if (mitte) { x *= .6; if (!da) { Ton.knarz(); brumm(25); } an('Weiter geht es nicht.'); } }
      if (y >= AUF && passt && mitte) x = enge(x, -luft, luft);
      if (y >= UNTEN && !da) { Ton.klick(); an('Unten. Rück sie einmal hin und her, dann weiter.'); } mal();
    } });
    knopf.onclick = () => { if (vorbei() || !da || hoch) return; hoch = true; knopf.disabled = true; Ton.wisch(); };
    takt(svg, (dt) => {
      if (vorbei()) return false; if (!hoch) return true; y = Math.max(0, y - dt * 260); if (y <= 30 && stelle < 3) { kurbel += dt * 420; if (Math.random() < dt * 12) Ton.raste(); } mal(); if (y > 0) return true;
      hoch = false; da = false; war = 0; if (stelle < 3) { stelle++; x = rnd(8, 14) * (Math.random() < .5 ? -1 : 1); $('#ln').textContent = `${stelle}/3`; sag('Der Riemen ist ein Stück weitergelaufen. Noch einmal.'); mal(); return true; }
      frage = true; knopf.remove(); frag('Wie hat die Lehre an allen drei Stellen gesessen?', 3, [['satt', 'Satt darüber'], ['klemmt', 'Sie klemmt'], ['wackelt', 'Sie wackelt']], !passt ? 'klemmt' : luft > 4 ? 'wackelt' : 'satt', 'Denk an den Spalt zwischen Zinken und Riemen.', () => fertig(o, f), () => { f++; }); return false;
    });
  }

  // ---------- Lampe in den Öleinfüllstutzen ----------
  function riemenblick(o) {
    const { sicht } = werte(o.j), X = 150, Y = 116, R = 88, B = 46, H = 200, zufall = (n, fn) => wieder(n, () => fn(rnd(0, H), rnd(-B + 4, B - 4)));
    const FARBE = { glatt: '#22282b', kante: '#22282b', risse: '#2b3135', fransen: '#5b6366' }[sicht];
    const faden = (y, s, l) => L(`M${s * (B - 1)} ${f1(y)}q${s * l * .5} ${f1(rnd(-9, 9))} ${s * l} ${f1(rnd(-6, 12))}`, '#a9b3b6', 1.5);
    const kachel = `<rect x="${-B}" y="0" width="${2 * B}" height="${H}" fill="${FARBE}"/>${sicht === 'fransen' ? zufall(70, (y, x) => L(`M${f1(x)} ${f1(y)}l${f1(rnd(-3, 3))} ${f1(rnd(6, 15))}`, Math.random() < .5 ? '#7f898d' : '#41494c', 1.6)) + wieder(15, (i) => faden(i * H / 15 + 4, 1, rnd(7, 17)) + faden(i * H / 15 + 9, -1, rnd(7, 17))) : `<rect x="-20" y="0" width="13" height="${H}" fill="#fff" opacity=".13"/><rect x="16" y="0" width="5" height="${H}" fill="#fff" opacity=".07"/>`}${wieder(10, (i) => L(`M${-B} ${i * 20 + 10}H${B}`, '#000', 1, .2))}${sicht === 'risse' ? wieder(9, (i) => { const y = i * H / 9 + rnd(3, 16), l = rnd(30, 74), x = rnd(-B + 4, B - 4 - l); return L(`M${f1(x)} ${f1(y)}l${f1(l * .3)} ${f1(rnd(-3, 3))}l${f1(l * .35)} ${f1(rnd(-3, 3))}l${f1(l * .35)} ${f1(rnd(-3, 3))}`, '#07090a', 2) + L(`M${f1(x)} ${f1(y + 2)}l${f1(l)} 0`, '#8d979b', .8, .5); }) : ''}${sicht === 'kante' ? wieder(12, (i) => faden(i * H / 12 + 5, -1, rnd(14, 32))) : ''}`;
    let l = [X, 60], lauf = 0, frage = false, f = 0, ton = 0; const da = [0, 0, 0], ORT = [X - 42, X, X + 42], SOLL = 95;
    const svg = rahmen('riemenblick', { neu: 1, ...o, text: 'Zieh den Lichtfleck auf eine Kante vom Riemen und lass ihn mit der Taste durchlaufen. Dann den Rücken, dann die andere Kante.' },
      `<radialGradient id="rl" gradientUnits="userSpaceOnUse" cx="${l[0]}" cy="${l[1]}" r="60"><stop offset="0" stop-color="#fff3b0" stop-opacity=".1"/><stop offset=".45" stop-color="#0b0f10" stop-opacity=".12"/><stop offset="1" stop-color="#0b0f10" stop-opacity=".88"/></radialGradient><clipPath id="rc"><circle cx="${X}" cy="${Y}" r="${R}"/></clipPath>
      ${grundbild(KUNST)}${ring(X, Y, R + 7, 14, '#3f474b')}<g clip-path="url(#rc)"><rect x="50" y="20" width="200" height="200" fill="#3b2d18"/>${wieder(6, (i) => L(`M60 ${34 + i * 34}H240`, '#59491f', 9, .6))}<g id="ri">${[-1, 0, 1].map((i) => `<g transform="translate(${X} ${20 + i * H})">${kachel}</g>`).join('')}</g><rect x="50" y="20" width="200" height="200" fill="url(#rl)"/></g>${wieder(3, (i) => `<circle id="rp${i}" cx="${ORT[i]}" cy="214" r="4.500" fill="#3f474b" stroke="${MATT}" stroke-width="1"/>`)}`,
      `${reihe(taste('Halten: Kurbelwelle drehen'))}${PLATZ}`);
    const licht = (p) => { l = [enge(p[0], X - R, X + R), enge(p[1], Y - R, Y + R)]; at('#rl', { cx: f1(l[0]), cy: f1(l[1]) }); };
    finger(svg, { ab: (p) => { if (!vorbei()) licht(p); }, zug: (p) => { if (!vorbei()) licht(p); } });
    halten([$('#gk')], (dt) => {
      if (vorbei() || frage) return; const weg = dt * 85; lauf = (lauf + weg) % H; drehe('#ri', `translate(0 ${f1(lauf)})`); ton += dt; if (ton > .2) { ton = 0; Ton.raste(); }
      const i = ORT.findIndex((q) => Math.abs(l[0] - q) < 21); if (i < 0) return; const vor = da[i]; da[i] = Math.min(SOLL, da[i] + weg); if (vor < SOLL && da[i] === SOLL) { at(`#rp${i}`, { fill: GELB }); Ton.klick(); }
      if (da.some((q) => q < SOLL)) return; frage = true; $('#gk').remove();
      frag('Wie sieht der Riemen aus?', 2, [['glatt', 'Schwarz, er glänzt<small>beide Kanten sauber</small>'], ['fransen', 'Grau und rau<small>Fäden an beiden Kanten</small>'], ['risse', 'Schwarz mit Rissen<small>quer über den Rücken</small>'], ['kante', 'Schwarz, er glänzt<small>Fäden an einer Kante</small>']], sicht, 'Fahr mit dem Licht noch einmal von einer Kante zur anderen.', () => fertig(o, f), () => { f++; });
    }, () => { if (!vorbei() && !frage) { const n = da.filter((q) => q >= SOLL).length; if (n) sag(`${['', 'Ein Streifen', 'Zwei Streifen'][n]} von drei hast du ganz gesehen.`); } });
  }

  // ---------- Endoskop durchs Ablassloch ----------
  function siebendo(o) {
    const d = werte(o.j), S = [400, 205], R = 78, LINSE = 94, X = 150, Y = 112, rohr = d.krume === 'rohr', FARBE = d.krume === 'schlamm' ? '#4b331b' : '#15191b';
    const felder = []; for (let a = -5; a <= 5; a++) for (let b = -5; b <= 5; b++) if (Math.hypot(a, b) < 5.2) felder.push([S[0] + a * 14, S[1] + b * 14]);
    felder.sort(() => Math.random() - .5); const zu = felder.slice(0, Math.round(felder.length * (d.sieb < 10 ? 0 : d.sieb) / 100));
    const klumpen = ([x, y]) => { const n = 7; return `<path d="${wieder(n, (i) => `${i ? 'L' : 'M'}${zwei([x + pol(rnd(8, 13), i * 360 / n)[0], y + pol(rnd(8, 13), i * 360 / n)[1]])}`)}Z" fill="${FARBE}" stroke="${FARBE}" stroke-width="3" stroke-linejoin="round"/>`; };
    const gitter = wieder(21, (i) => { const q = -R + 8 + i * 7, h = Math.sqrt(Math.max(0, (R - 6) ** 2 - q * q)); return L(`M${f1(S[0] + q)} ${f1(S[1] - h)}V${f1(S[1] + h)}M${f1(S[0] - h)} ${f1(S[1] + q)}H${f1(S[0] + h)}`, '#c7d0d3', 1.5); });
    const welt = `<rect x="-60" y="-60" width="780" height="560" fill="#6b6a5e"/>${wieder(26, () => `<ellipse cx="${f1(rnd(0, 640))}" cy="${f1(rnd(0, 430))}" rx="${f1(rnd(20, 60))}" ry="${f1(rnd(8, 22))}" fill="#7d5a24" opacity="${f1(rnd(.15, .4))}"/>`)}${L('M560 -40V500M120 -40V500M-60 380H720', '#59564a', 10, .7)}${L(`M${S[0]} ${S[1]}Q${S[0] + 150} ${S[1] - 40} 690 90`, O, 50)}${L(`M${S[0]} ${S[1]}Q${S[0] + 150} ${S[1] - 40} 690 90`, GUSS, 45)}${disc(...S, R + 9, GUSS)}${disc(...S, R, '#20272a')}${gitter}${zu.map(klumpen).join('')}
      ${d.krume === 'faden' ? wieder(9, () => { const a = rnd(0, 360), [x, y] = pol(rnd(15, 60), a); return L(`M${f1(S[0] + x)} ${f1(S[1] + y)}q${f1(rnd(-30, 30))} ${f1(rnd(-30, 30))} ${f1(rnd(-46, 46))} ${f1(rnd(-20, 34))}t${f1(rnd(-26, 26))} ${f1(rnd(-20, 26))}`, '#0b0e0f', 3); }) : ''}${rohr ? `<g transform="translate(262 330) rotate(-24)">${box(-34, -6, 68, 12, 5, '#d1a93f')}${disc(34, 0, 5.5, '#4b3a10', 1)}${L('M-26 -2H22', '#fff', 2, .5)}</g>` : ''}`;
    let c = [90, 150], frage = false, f = 0; const PUNKTE = [[S[0] - 48, S[1]], [S[0] + 48, S[1]], [S[0], S[1] + 45], [265, 330], [540, 330]], da = new Set();
    const svg = rahmen('siebendo', { neu: 1, ...o, text: 'Zieh das Bild mit dem Finger und such das runde Sieb. Schau es dir ganz an, und dann noch den Boden links und rechts darunter.' },
      `<radialGradient id="el"><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".78"/></radialGradient><clipPath id="ec"><circle cx="${X}" cy="${Y}" r="${LINSE}"/></clipPath><rect x="-40" width="440" height="400" fill="#0d1112"/><g clip-path="url(#ec)"><g id="ew">${welt}</g><circle cx="${X}" cy="${Y}" r="${LINSE}" fill="url(#el)"/></g>${ring(X, Y, LINSE, 5, '#30383c')}${balken}`, PLATZ);
    const mal = () => drehe('#ew', `translate(${f1(X - c[0])} ${f1(Y - c[1])})`); mal();
    finger(svg, { zug: (p, [dx, dy]) => {
      if (vorbei()) return; c = [enge(c[0] - dx * 1.35, 60, 600), enge(c[1] - dy * 1.35, 60, 370)]; mal();
      PUNKTE.forEach((q, i) => { if (!da.has(i) && Math.hypot(q[0] - c[0], q[1] - c[1]) < 62) { da.add(i); Ton.klick(); fort(da.size / PUNKTE.length); } });
      if (frage || da.size < PUNKTE.length) return; frage = true;
      const zaehl = () => { f++; }, zweite = () => (d.sieb < 10 ? frag('Liegt sonst noch etwas in der Wanne?', 2, [['', 'Nein, gar nichts'], ['rohr', 'Ja, ein Röhrchen']], rohr ? 'rohr' : '', 'Fahr noch einmal am Boden entlang.', () => fertig(o, f), zaehl)
        : frag('Was steckt darin?', 3, [['gummi', 'Schwarze Krümel'], ['faden', 'Krümel und Fäden'], ['schlamm', 'Brauner Schlamm']], d.krume, 'Schau dir an, was über dem Gitter liegt.', () => fertig(o, f), zaehl));
      frag('Wie viel vom Sieb ist zu?', 3, [['frei', 'Nichts'], ['teil', 'Ein Teil'], ['voll', 'Fast alles']], d.sieb < 10 ? 'frei' : d.sieb < 60 ? 'teil' : 'voll', 'Zieh das Bild noch einmal quer über das ganze Gitter.', zweite, zaehl);
    } });
  }

  // ---------- Dorn ins Schwungrad, Haltewerkzeuge in die Nockenwellen ----------
  /* Zwei Umdrehungen unten sind eine oben. Drei Löcher mal zwei Umdrehungen macht sechs Stellungen, und nur in einer liegen beide Schlitze waagrecht unter der Mitte.
     Ohne Angabe: vor der Arbeit die richtige Stellung suchen. wieder: nach dem Spannen zwei Umdrehungen weiter und noch einmal stecken. Als Prüfung dornprobe: danach beide Werkzeuge probieren. */
  function dornloch(o) {
    const pruef = o.pid === 'dornprobe', versatz = pruef ? werte(o.j).versatz : [0, 0], W = [92, 124], RL = 50, NW = [[224, 62, 'Auslass'], [224, 154, 'Einlass']], LOECHER = [0, 120, 240];
    let kw = o.wieder ? 0 : 720 - rnd(250, 610), weit = kw, steckt = false, f = 0, war = 0, gesagt = false; const da = new Set();
    const svg = rahmen('dornloch', { titel: o.wieder ? 'Steuerzeiten nachprüfen' : 'Motor in Stellung bringen', ...(pruef && { neu: 1 }), text: o.wieder ? 'Mal mit dem Finger Kreise und dreh die Kurbelwelle zweimal ganz herum. Dann muss der Dorn wieder in sein Loch fallen.' : 'Mal mit dem Finger Kreise nach rechts und dreh die Kurbelwelle. Im Schwungrad sind drei Löcher für den Dorn. Richtig ist das, bei dem beide Schlitze waagrecht unter der Mitte liegen.', ...o },
      `${grundbild(GRUND)}<g id="dr"><g>${rays(0, 0, 40, () => P('M-4 -72L-2.500 -79H2.500L4 -72Z', '#8d979b', 1))}</g>${disc(0, 0, 73, GUSS)}${ring(0, 0, 62, 1.4, '#59646a')}${LOECHER.map((w) => disc(...pol(RL, w), 8.5, LOCH)).join('')}${wieder(6, (i) => disc(...pol(22, i * 60 + 30), 4.5, STAHL))}${disc(0, 0, 11, '#59646a')}${L('M0 -14V-34', '#fff', 3, .35)}</g>
      ${ring(W[0], W[1] - RL, 13, 4, GELB)}<g id="dd"></g>${tx(W[0], 28, 'Dorn', 14, GELB)}${NW.map(([x, y, n], i) => `<g id="dn${i}"></g>${P(`M${x - 48} ${y + 1}l10 7l-10 7z`, GELB, 1)}${P(`M${x + 48} ${y + 1}l-10 7l10 7z`, GELB, 1)}<g id="dt${i}"></g>${tx(x, y + 47, n, 14, HELL)}`).join('')}${o.wieder ? balken : ''}`, reihe(taste('Dorn stecken')));
    const werkzeug = (i, passt) => { const [x, y] = NW[i]; $(`#dt${i}`).innerHTML = passt ? box(x - 25, y + 4, 50, 8, 1, BLAU) + box(x + 22, y - 6, 15, 28, 4, BLAU) : `<g transform="translate(14 -10)">${box(x - 25, y + 4, 50, 8, 1, ROT)}${box(x + 22, y - 6, 15, 28, 4, ROT)}</g>`; };
    const mal = () => { drehe('#dr', `translate(${W[0]} ${W[1]}) rotate(${f1(kw)})`); NW.forEach(([x, y], i) => { $(`#dn${i}`).innerHTML = `<g transform="translate(${x} ${y}) rotate(${f1(kw / 2 - versatz[i])})">${disc(0, 0, 32, STAHL)}${box(-29, 3.5, 58, 9, 1, LOCH)}${disc(0, -13, 4, '#59646a', 1)}</g>`; }); if (o.wieder) fort(enge(kw / 720, 0, 1)); }; mal();
    const K = kreisen((g) => {
      if (vorbei() || steckt) return; const neu = kw + g * 1.3; if (neu < weit - 22) { if (!gesagt) { gesagt = true; sag('Nur rechts herum. Gegen die Laufrichtung kann der Riemen einen Zahn überspringen.', 'rot'); } return; }
      gesagt = false; kw = neu; weit = Math.max(weit, kw); if (Math.floor(kw / 10) !== war) { war = Math.floor(kw / 10); Ton.raste(); } mal();
    });
    finger(svg, { ab: (p) => { if (steckt && pruef) return probier(p); K.ab(p); }, zug: (p) => { if (!steckt) K.zug(p); } });
    const probier = (p) => {
      const i = NW.findIndex(([x, y]) => Math.hypot(p[0] - x, p[1] - y) < 44); if (i < 0 || da.has(i) || vorbei()) return; da.add(i); const passt = Math.abs(versatz[i]) < 1; werkzeug(i, passt); if (passt) Ton.klack(); else { Ton.klong(); brumm(30); }
      if (da.size > 1) return fertig(o, f); sag(`${NW[i][2]}: ${passt ? 'Das Werkzeug fällt hinein.' : 'Das Werkzeug steht am Rand an.'} Und die andere Welle?`, passt ? 'gut' : '');
    };
    $('#gk').onclick = () => {
      if (vorbei() || steckt) return; const loch = LOECHER.some((w) => abstand(kw + w) <= 6), nein = (t) => { f++; Ton.nein(); brumm(40); sag(t, 'rot'); };
      if (!loch) return nein('Der Dorn steht am Blech an. Hier ist kein Loch.'); if (o.wieder && kw < 700) return nein('Das waren noch keine zwei Umdrehungen.');
      if (abstand(kw, 720) > 6) return nein(abstand(kw) <= 6 ? 'Der Dorn fällt hinein, aber beide Schlitze liegen über der Mitte.' : 'Der Dorn fällt hinein, aber die Schlitze stehen schief. Ein anderes Loch.');
      steckt = true; kw = Math.round(kw / 720) * 720; mal(); $('#dd').innerHTML = disc(W[0], W[1] - RL, 7.5, BLAU) + disc(W[0], W[1] - RL, 3, STAHL, 1); Ton.klack(); brumm(20);
      if (pruef) { $('#gk').remove(); return sag('Das ist das richtige Loch, der Dorn steckt. Tipp beide Nockenwellen an und probier die Haltewerkzeuge.', 'gut'); }
      werkzeug(0, true); werkzeug(1, true); ende(f, o.wieder ? 'Nach zwei Umdrehungen fällt alles wieder hinein. Die Steuerzeiten stimmen.' : 'Der Dorn steckt, und beide Haltewerkzeuge sitzen in ihren Schlitzen. Jetzt verdreht sich nichts mehr.');
    };
  }

  // ---------- Unterdruckpumpe: Ihre Zunge muss in den Schlitz der Nockenwelle ----------
  function zungensteck(o) {
    const A = rnd(15, 165), X = [84, 216], Y = 112; let w = A + rnd(35, 145), rein = 0, los = false, f = 0, war = 0;
    const svg = rahmen('zungensteck', { titel: 'Pumpe ansetzen', text: 'Hinten an der Pumpe steht eine Zunge heraus. Dreh sie mit dem Finger im Kreis, bis sie so steht wie der Schlitz in der Welle. Dann ansetzen.', ...o },
      `${grundbild(GRUND)}${box(X[0] - 62, Y - 62, 124, 124, 16, '#8b969b')}${ring(X[0], Y, 52, 5, '#59646a')}<g transform="translate(${X[0]} ${Y}) rotate(${f1(A)})">${disc(0, 0, 40, STAHL)}${box(-34, -6, 68, 12, 1, LOCH)}</g>${tx(X[0], 200, 'Nockenwelle', 15, HELL)}${tx(X[1], 200, 'Pumpe', 15, HELL)}<g id="zp"></g>`, reihe(taste('Ansetzen')));
    const mal = () => { $('#zp').innerHTML = `<g transform="translate(${f1(X[1] + (X[0] - X[1]) * rein)} ${Y})">${P('M-50 -34Q-50 -50 -34 -50H34Q50 -50 50 -34V34Q50 50 34 50H-34Q-50 50 -50 34Z', '#aeb8bb')}${[[-38, -38], [38, -38], [38, 38]].map(([a, b]) => disc(a, b, 5, LOCH, 1.2)).join('')}<g transform="rotate(${f1(w)})">${disc(0, 0, 30, '#59646a')}${box(-26, -5, 52, 10, 1, STAHL)}</g></g>`; }; mal();
    const K = kreisen((g) => { if (vorbei() || los) return; w += g * .8; if (Math.floor(w / 8) !== war) { war = Math.floor(w / 8); Ton.raste(); } mal(); });
    finger(svg, { ab: (p) => K.ab(p), zug: (p) => K.zug(p) });
    $('#gk').onclick = () => { if (vorbei() || los) return; if (abstand(w - A, 180) > 7) { f++; Ton.nein(); brumm(40); return sag('Sie steht an, zwischen Pumpe und Kopf bleibt ein Spalt. Mit den Schrauben darf man sie nicht hinziehen, da bricht die Zunge.', 'rot'); } los = true; };
    takt(svg, (dt) => { if (vorbei()) return false; if (!los) return true; rein = Math.min(1, rein + dt * 2.2); mal(); if (rein < 1) return true; Ton.klack(); brumm(20); ende(f, 'Die Zunge sitzt im Schlitz, und die Pumpe liegt rundherum an.'); return false; });
  }

  // ---------- Dehnriemen: Er hat keinen Spanner und klettert über die Kante auf die Scheibe ----------
  function dehnriemen(o) {
    const K0 = [176, 128, 58], K1 = [72, 68, 30], VON = 17, WEIT = 208, GRENZE = 235, RILLE = 20, ab = !!o.runter;
    let p = 0, v = 0, weg = 0, kipp = 0, f = 0, ton = 0, w = 0, s = 0, halt = false;
    const svg = rahmen('dehnriemen', { titel: ab ? 'Dehnriemen herunternehmen' : 'Dehnriemen aufziehen', text: ab ? 'Drück ihn mit dem Hebel zur Seite und dreh die Kurbelwelle langsam: Mal mit dem Finger Kreise nach rechts. So wandert er von der Scheibe.' : 'Die gelbe Klammer hält den Riemen an der Scheibe. Mal mit dem Finger langsam Kreise nach rechts, dann klettert er hinauf. Zu schnell, und er kippt.', ...o },
      `${grundbild(GRUND)}<g id="db"></g>${balken}`, `<div id="dz" style="display:contents"></div>`);
    const scheibe = ([x, y, r], a) => `<g transform="translate(${x} ${y}) rotate(${f1(a)})">${disc(0, 0, r, GUSS)}${ring(0, 0, r * .74, 1.4, '#59646a')}${rays(0, 0, 3, () => disc(0, -r * .5, r * .13, '#59646a', 1))}${disc(0, 0, r * .2, STAHL)}</g>`, RIEMEN = Triebe.trieb([[...K0, 1], [...K1, 1]], 'rippe');
    const mal = () => {
      const a = VON + WEIT * p, [frei, b] = ab ? [VON, a] : [a, VON + WEIT], q = b - frei > 1; // zwischen frei und b liegt der Riemen neben der Scheibe
      $('#db').innerHTML = `${scheibe(K1, w * K0[2] / K1[2])}${scheibe(K0, w)}${ab && p >= 1 ? '' : RIEMEN}<g transform="translate(${K0[0]} ${K0[1]})">${q ? `<path d="${bogen(K0[2] + 3, frei, b)}" fill="none" stroke="${GRUND}" stroke-width="13"/><path d="${bogen(K0[2] - 1, frei, b)}" fill="none" stroke="${GUSS}" stroke-width="4"/><path d="${bogen(K0[2] + 12, frei, b)}" fill="none" stroke="${O}" stroke-width="11"/><path d="${bogen(K0[2] + 12, frei, b)}" fill="none" stroke="#3a4246" stroke-width="8"/><path d="${bogen(K0[2] + 15, frei, b)}" fill="none" stroke="#6d787c" stroke-width="1.500"/>` : ''}<g transform="rotate(${f1(a)})">${ab ? box(-5, -K0[2] - 26, 10, 34, 3, STAHL) : box(-9, -K0[2] - 13, 18, 22, 4, GELB)}</g></g>
        ${tx(262, 28, kipp > .15 ? 'kippt!' : 'gerade', 14, kipp > .15 ? '#ff8a7a' : MATT)}${box(238, 34, 48, 9, 3, LOCH)}${kipp > .02 ? box(238, 34, 48 * kipp, 9, 3, kipp > .6 ? ROT : GELB) : ''}${tx(54, 156, 'Wasserpumpe', 14, HELL)}${tx(258, 208, 'Kurbelwelle', 14, HELL)}`;
    }; mal();
    const K = kreisen((g) => { if (vorbei() || halt) return; if (g > 0) weg += g * .85; });
    finger(svg, { ab: (q) => { if (!halt) K.ab(q); }, zug: (q, [dx]) => { if (halt) schieb(dx); else K.zug(q); }, auf: () => { if (halt) rast(); } });
    takt(svg, (dt) => {
      if (vorbei()) return false; if (halt) return false; const schritt = Math.min(weg, 400 * dt); weg = Math.max(0, weg - schritt) * .8; v += (schritt / Math.max(dt, .001) - v) * Math.min(1, dt * 7);
      if (schritt > 0) { w += schritt; p = Math.min(1, p + schritt / WEIT); ton += schritt; if (ton > 14) { ton = 0; Ton.raste(); } } kipp = enge(kipp + (v > GRENZE ? dt * 2.4 : -dt * 1.6), 0, 1);
      if (kipp >= 1) { f++; kipp = 0; v = 0; weg = 0; p = Math.max(0, p - .4); Ton.plopp(); brumm(60); sag(ab ? 'Zu hastig. Er ist zurückgesprungen.' : 'Zu hastig. Er hat sich verdreht und ist wieder heruntergerutscht.', 'rot'); } mal(); fort(p * (ab ? 1 : .8));
      if (p < 1) return true; Ton.plopp(); brumm(25); if (ab) { ende(f, 'Herunten. Nach Vorschrift kommt nachher ein neuer drauf.'); return false; } halt = true; rillen(); return false;
    });
    /* Zweiter Teil: Der Riemen von oben im Schnitt. Er sitzt oft eine Rille daneben, und eine Rippe hängt dann in der Luft */
    const rillen = () => {
      s = Math.random() < .5 ? -1 : 1; x = s * RILLE; sag('Er ist oben. Schau, ob alle Rippen in ihren Rillen sitzen, und schieb ihn mit dem Finger zurecht.', 'gut');
      $('#dz').innerHTML = reihe(taste('Sitzt so')); $('#gk').onclick = () => { if (vorbei()) return; rast(); if (s) { f++; Ton.nein(); brumm(40); return sag('Eine Rippe hängt neben der Scheibe in der Luft. So franst er in einer Woche aus.', 'rot'); } fort(1); ende(f, 'Alle sechs Rippen sitzen. Er hält sich von selbst stramm.'); }; schnitt();
    };
    let x = 0; const N = 6, L0 = 150 - N * RILLE / 2;
    const schnitt = () => {
      const hub = 11 * Math.abs(Math.sin(Math.PI * x / RILLE)) + (Math.round(x / RILLE) ? 15 : 0), zacken = (o0, y0, t) => wieder(N, (i) => `L${f1(o0 + (i + .5) * RILLE)} ${y0 + t}L${f1(o0 + (i + 1) * RILLE)} ${y0}`);
      $('#db').innerHTML = `${P(`M${L0 - 24} 128H${L0 - 6}L${L0} 142${zacken(L0, 142, 17)}L${L0 + N * RILLE + 6} 128H${L0 + N * RILLE + 24}V206H${L0 - 24}Z`, GUSS)}${tx(150, 192, 'Scheibe', 15, HELL)}<g transform="translate(${f1(x)} ${f1(-hub)})">${P(`M${L0} 141V112H${L0 + N * RILLE}V141${wieder(N, (i) => `L${f1(L0 + (N - i - .5) * RILLE)} 157L${f1(L0 + (N - i - 1) * RILLE)} 141`)}Z`, GUMMI)}${wieder(11, (i) => disc(L0 + 10 + i * 10, 122, 2.200, '#c9a86a', 0))}${tx(150, 104, 'Riemen', 15, HELL)}</g>`;
    };
    const schieb = (dx) => { if (vorbei()) return; const vor = Math.round(x / RILLE); x = enge(x + dx * .7, -RILLE * 1.4, RILLE * 1.4); if (Math.round(x / RILLE) !== vor) Ton.klick(); schnitt(); }, rast = () => { if (vorbei()) return; s = Math.round(x / RILLE); x = s * RILLE; schnitt(); };
  }

  // ---------- Welches Teil welches Spiel bekommt ----------
  /** Die beiden Ventile der Nockenwellen nebeneinander. An jedem sitzen zwei Ringe aus feinem Sieb */
  const ventile = () => grundbild('#aebbb4') + [84, 216].map((x) => box(x - 24, 20, 48, 40, 8, KUNST) + box(x - 13, 8, 26, 16, 4, '#3f7f86') + box(x - 19, 58, 38, 132, 7, '#aeb8bb') + [78, 134].map((y) => box(x - 21, y, 42, 38, 3, '#dfe5e7') + wieder(6, (i) => L(`M${x - 18 + i * 7} ${y + 2}V${y + 36}`, '#8d979b', 1.2)) + wieder(5, (i) => L(`M${x - 20} ${y + 5 + i * 7}H${x + 20}`, '#8d979b', 1.2))).join('')).join('');
  const [RX, RY] = [62, 246], SIEBE = (x, titel, text, gut) => ['wisch', { bild: ventile, feld: [x, 125, 22, 0, 2.4], n: 24, farbe: ['#15191b', '#23292c', '#3a2a18'], titel, text, gut }];
  Object.assign(GRIFFPLAN, {
    'kopf.vakuum': { vor: ['wisch', { bild: Motorbau.BILD.tandem, feld: [150, 108, 78, 34], n: 30, farbe: ['#3a2a18', '#54402a', '#1b1f21'], titel: 'Dichtfläche reinigen', text: 'Hier kommt Öl unter Druck aus dem Zylinderkopf in die Pumpe. Wisch den Rand blank, dann kommt die neue Dichtung darauf.', gut: 'Blank. Die neue Dichtung liegt satt auf.' }], statt: ['zungensteck', {}] },
    'kopf.vvt': { statt: (j, c) => ['passen', { punkte: Oelbad.ventile(Motorbau.kopffeld(c)), leicht: 1, titel: 'Ventile einstecken', text: 'Ein Tropfen Öl auf die O-Ringe, dann beide Ventile gerade in ihre Löcher schieben und kurz ruhig halten.', gut: 'Beide sitzen bis zum Anschlag.' }], tun: [SIEBE(84, 'Erstes Ventil auswaschen', 'Sprüh Bremsenreiniger auf die feinen Siebe und wisch, bis nichts Schwarzes mehr in den Maschen hängt.', 'Durch das Sieb kommt wieder Licht.'), SIEBE(216, 'Zweites Ventil auswaschen', 'Und jetzt das andere, das sieht genauso aus.', 'Beide sind blank.')] },
    'oel.magnet': { statt: ['passen', { punkte: [[RX, RY]], leicht: 1, titel: 'Regelventil einstecken', text: 'Ein Tropfen Öl auf den neuen O-Ring, dann das Ventil gerade in seine Bohrung schieben.', gut: 'Es sitzt bis zum Anschlag.' }] },
  });
  /* Zahnriemen ohne Marken: Vor der Arbeit und danach steckt man den Dorn, dazwischen kommt die Spannrolle */
  const band = GRIFFPLAN['zahn.zriemen'], STELL = ['dornloch', {}], WIEDER = ['dornloch', { wieder: 1 }], je = (neu, alt) => (j, c, ...r) => (lehre(c) ? neu : typeof alt === 'function' ? alt(j, c, ...r) : alt || null);
  GRIFFPLAN['zahn.zriemen'] = { ...band, raus: je(STELL, band.raus), vor: je(null, band.vor), nach: je([['zeiger', {}], WIEDER], band.nach), tun: je([STELL, ['zeiger', {}], WIEDER], band.tun) };
  Object.assign(Griff, { riemenlehre, riemenblick, siebendo, dornloch, zungensteck, dehnriemen });
})();
