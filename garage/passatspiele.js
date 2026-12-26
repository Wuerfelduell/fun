/* Handspiele zum VW Passat B6 (passat.js).
   Prüfungen: sechsblick (Ecken von Welle und Nabe unter der Lampe), schlossruettel (Schlüssel hineindrücken, horchen, am Lenkrad rütteln), endschalter (zwei Schalter im Lenkradschloss mitlesen).
   Arbeit:    sechssteck (Sechskant in die Nabe stecken), wellenpaar (Ausgleichswellen nach Marken an die Kurbelwelle setzen), abreiss (Schrauben festziehen, bis der Kopf abreißt).
   Welches Teil welches Spiel bekommt, steht am Ende. */
(() => {
  const { enge, brumm, takt, finger, halten, kreisen, rahmen, vorbei, sag, tx, taste, reihe, at, balken, fort, grundbild } = Griff, { box, disc, ring, P, L, rays } = Zeichne;
  const { $, O, GELB, ROT, HELL, STAHL, LOCH, rnd, f1, wahl, waehlt, falsch } = Griff.helfer, { werte, nase } = Passat;
  const GRUND = '#4d5654', SCHIRM = '#10211c', GITTER = '#24443a', MATT = '#9fb3a6', KUNST = '#2a3034', ALU = '#aeb8bb', GUSS = '#7c878b', LEICHT = '#58b368', RAD = Math.PI / 180;
  const ende = (f, t) => Griff.schluss(Math.min(3, f), t), wieder = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join(''), drehe = (q, transform) => at(q, { transform });
  /** Am Schluss einer Prüfung steht genau das, was auch im Prüfbericht steht */
  const fertig = (o, f) => ende(f, PROBEN[o.pid].befund(werte(o.j), o.c)), PLATZ = '<div id="la" style="display:contents"></div>';
  const spalten = (n, l) => wahl(l).replace('gangwahl"', `gangwahl" style="grid-template-columns:repeat(${n},1fr);grid-auto-flow:row"`);
  /** Eine Frage stellen und erst weitergehen, wenn die Antwort stimmt */
  const frag = (text, n, liste, soll, tipp, weiter, zaehl) => { sag(text, 'gut'); $('#la').innerHTML = spalten(n, liste); waehlt((q) => { if (vorbei()) return; if (q !== soll) { zaehl(); return falsch(tipp); } Ton.klack(); weiter(); }); };
  const pol = (r, w) => [r * Math.sin(w * RAD), -r * Math.cos(w * RAD)], zwei = (p) => p.map(f1).join(' ');
  /** Sechseck um den Nullpunkt. rund = wie weit die Ecken abgeschliffen sind, 0 = scharf, 1 = fast ein Kreis */
  const sechseck = (r, rund) => { const E = [0, 1, 2, 3, 4, 5].map((i) => pol(r, i * 60)), t = .03 + rund * .45, hin = (a, b) => zwei([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); return `${E.map((e, i) => `${i ? 'L' : 'M'}${hin(e, E[(i + 5) % 6])}Q${zwei(e)} ${hin(e, E[(i + 1) % 6])}`).join('')}Z`; };
  const wellenende = (r, rund) => P(sechseck(r, rund), STAHL) + disc(0, 0, r * .3, '#8d979b', 1.2) + disc(0, 0, 2.5, KUNST, 0), nabe = (r, rund) => disc(0, 0, r * 1.42, GUSS) + ring(0, 0, r * 1.26, 1.4, '#59646a') + P(sechseck(r, rund), LOCH);

  // ---------- Welle und Nabe unter der Lampe drehen ----------
  function sechsblick(o) {
    const d = werte(o.j), Y = 122, T = [{ x: 78, w: 17, rund: d.welle, bild: wellenende(52, d.welle * .85) }, { x: 218, w: 41, rund: d.nabe, bild: nabe(44, d.nabe * .8) }].map((q) => ({ ...q, da: new Set() })); let wer = 0, frage = false, f = 0;
    const kegel = (x) => `<path d="M${x - 9} 22H${x + 9}L${x + 37} ${Y - 55}L${x} ${Y}L${x - 37} ${Y - 55}Z" fill="#fff3b0" opacity=".26"/>${box(x - 11, 6, 22, 17, 4, KUNST)}${box(x - 9, 19, 18, 5, 1, '#fff3b0')}`, schatten = (x, r) => `<path d="M${x} ${Y}L${zwei([x + pol(r, 34)[0], Y + pol(r, 34)[1]])}A${r} ${r} 0 1 1 ${zwei([x + pol(r, -34)[0], Y + pol(r, -34)[1]])}Z" fill="#0b1112" opacity=".6"/>`;
    const svg = rahmen('sechsblick', { neu: 1, ...o, text: 'Oben leuchtet deine Lampe hin. Dreh die Welle links mit dem Finger im Kreis, bis jede ihrer sechs Ecken einmal im Licht war. Dann genauso die Nabe rechts.' },
      `${grundbild(KUNST)}${T.map((q, i) => `<g id="sd${i}" transform="translate(${q.x} ${Y}) rotate(${q.w})">${q.bild}</g>${schatten(q.x, 66)}${kegel(q.x)}${tx(q.x, 212, ['Welle', 'Nabe'][i], 15, HELL)}${wieder(6, (n) => `<circle id="sp${i}${n}" cx="${q.x - 30 + n * 12}" cy="194" r="4" fill="${GITTER}" stroke="${MATT}" stroke-width="1"/>`)}`).join('')}`, PLATZ);
    const K = kreisen((g) => {
      if (vorbei()) return; const q = T[wer]; q.w += g * .9; drehe(`#sd${wer}`, `translate(${q.x} ${Y}) rotate(${f1(q.w)})`);
      const n = Math.round(-q.w / 60), ab = Math.abs(q.w + n * 60), ecke = ((n % 6) + 6) % 6; if (ab > 9 || q.da.has(ecke)) return;
      q.da.add(ecke); at(`#sp${wer}${q.da.size - 1}`, { fill: GELB }); if (q.rund) Ton.wisch(); else Ton.raste(); brumm(8);
      if (T.every((e) => e.da.size > 5) && !frage) { frage = true; frag('Welche Ecken sind rund geschliffen?', 3, [['0', 'Keine'], ['1', 'Nur die der Welle'], ['2', 'Welle und Nabe']], String(d.nabe ? 2 : d.welle ? 1 : 0), 'Dreh noch einmal langsam und schau nur auf die Ecke im Licht.', () => fertig(o, f), () => { f++; }); } else if (q.da.size > 5 && !frage) sag(wer ? 'Die Nabe hast du ganz gesehen. Jetzt die Welle.' : 'Die Welle hast du ganz gesehen. Jetzt die Nabe.', 'gut');
    });
    finger(svg, { ab: (p) => { wer = p[0] < 148 ? 0 : 1; K.ab(p); }, zug: (p) => K.zug(p) });
  }

  // ---------- Neue Sechskantwelle in die Nabe stecken ----------
  function sechssteck(o) {
    const A = rnd(8, 52), X = [84, 216], Y = 112; let w = A + rnd(18, 42), rein = 0, los = false, f = 0, war = 0;
    const svg = rahmen('sechssteck', { titel: 'Sechskant einstecken', text: 'Dreh die Welle rechts mit dem Finger im Kreis, bis ihre Ecken genau so stehen wie die in der Nabe. Dann einstecken.', ...o },
      `${grundbild(GRUND)}<g transform="translate(${X[0]} ${Y}) rotate(${f1(A)})">${nabe(42, 0)}</g>${tx(X[0], 196, 'Nabe', 15, HELL)}${tx(X[1], 196, 'Welle', 15, HELL)}<g id="sw"></g>`, reihe(taste('Einstecken')));
    const mal = () => { $('#sw').innerHTML = `<g transform="translate(${f1(X[1] + (X[0] - X[1]) * rein)} ${Y}) rotate(${f1(w)})">${wellenende(40, 0)}${rays(0, 0, 6, () => L('M0 -30V-37', '#fff', 2, .55))}</g>`; }; mal();
    const schief = () => { const x = (((w - A) % 60) + 60) % 60; return Math.min(x, 60 - x); }, K = kreisen((g) => { if (vorbei() || los) return; w += g * .8; if (Math.floor(w / 8) !== war) { war = Math.floor(w / 8); Ton.raste(); } mal(); });
    finger(svg, { ab: (p) => K.ab(p), zug: (p) => K.zug(p) });
    $('#gk').onclick = () => { if (vorbei() || los) return; if (schief() > 6) { f++; Ton.nein(); brumm(40); return sag('Sie steht an, Ecke auf Kante. Mit dem Hammer wäre die neue Nabe gleich wieder rund.', 'rot'); } los = true; };
    takt(svg, (dt) => { if (vorbei()) return false; if (!los) return true; rein = Math.min(1, rein + dt * 2.2); mal(); if (rein < 1) return true; Ton.klack(); brumm(20); ende(f, 'Sie sitzt satt, da wackelt nichts.'); return false; });
  }

  // ---------- Ausgleichswellen nach Marken an die Kurbelwelle setzen ----------
  const KREIS = 360, abstand = (w) => Math.abs(((w % KREIS) + 540) % KREIS - 180);
  /** Zahnrad mit gelber Marke, die im Nullstand nach rechts zeigt. halb = dort steht eine Lücke statt einem Zahn */
  const rad = (r, n, f, halb) => `<g transform="rotate(${halb ? 180 / n : 0})">${rays(0, 0, n, () => `<path d="M-3 ${-r - 6}h6l2 8h-10z" fill="${f}" stroke="${O}" stroke-width="1.2"/>`)}</g>${disc(0, 0, r, f)}${ring(0, 0, r * .72, 1.4, '#59646a')}${disc(0, 0, r * .24, '#59646a')}${P(`M${r - 2} 0l-13 -7v14z`, GELB, 1.4)}`;
  function wellenpaar(o) {
    const X = [104, 224], Y = 112, R = [62, 31], WEG = 20; let kw = rnd(70, 290), aw = rnd(70, 290), wer = 0, zu = 0, los = false, dreh = 0, f = 0, war = 0;
    const svg = rahmen('wellenpaar', { titel: 'Ausgleichswellen einpassen', text: 'Dreh beide Räder mit dem Finger, bis ihre gelben Marken zueinander zeigen. Dann schieb sie zusammen.', ...o },
      `${grundbild(GRUND)}${tx(X[0], 210, 'Kurbelwelle', 15, HELL)}${tx(X[1] + 6, 210, 'Ausgleichswelle', 15, HELL)}<g id="wk">${rad(R[0], 32, ALU)}</g><g id="wa">${rad(R[1], 16, '#c9a24a', 1)}</g>${balken}`, reihe(taste('Zusammenschieben')));
    const mal = () => { drehe('#wk', `translate(${X[0]} ${Y}) rotate(${f1(kw)})`); drehe('#wa', `translate(${f1(X[1] - zu * WEG)} ${Y}) rotate(${f1(aw + 180)})`); }; mal();
    const K = kreisen((g) => {
      if (vorbei() || (los && zu < 1)) return; if (!los) { if (wer) aw += g * .8; else kw += g * .8; } else { const v = wer ? -g / 2 : g; kw += v; aw -= v * 2; dreh += v; fort(Math.min(1, Math.abs(dreh) / 720)); }
      const n = Math.floor((los ? dreh : wer ? aw : kw) / 12); if (n !== war) { war = n; Ton.raste(); } mal();
      if (los && Math.abs(dreh) >= 720) { Ton.pling(); ende(f, 'Zwei Umdrehungen, und die Marken stehen wieder beisammen. Die Ausgleichswelle hat dabei vier gemacht.'); }
    });
    finger(svg, { ab: (p) => { wer = p[0] < 172 ? 0 : 1; K.ab(p); }, zug: (p) => K.zug(p) });
    $('#gk').onclick = () => { if (vorbei() || los) return; if (abstand(kw) > 6 || abstand(aw) > 8) { f++; Ton.nein(); brumm(40); return sag('Die Marken zeigen noch aneinander vorbei. So rüttelt der Motor ärger als ganz ohne Ausgleichswellen.', 'rot'); } los = true; kw = 0; aw = 0; $('#gk').disabled = true; };
    takt(svg, (dt) => { if (vorbei()) return false; if (!los || zu >= 1) return zu < 1; zu = Math.min(1, zu + dt * 3); mal(); if (zu >= 1) { Ton.klack(); brumm(20); sag('Zahn in Lücke. Zur Kontrolle dreh die Kurbelwelle zweimal ganz herum.', 'gut'); return false; } return true; });
  }

  // ---------- Schlüssel hineindrücken, horchen, am Lenkrad rütteln ----------
  function schlossruettel(o) {
    const d = werte(o.j), X = 98, Y = 120, frei = !!d.riegel, hell = !!(d.riegel && d.a && d.b); let tief = 0, an = false, zeit = 0, w = 0, frage = false, f = 0, ton = 0, probe = false; const war = [0, 0];
    const svg = rahmen('schlossruettel', { neu: 1, ...o, text: 'Halt den Schlüssel gedrückt und horch, was passiert. Dann pack das Lenkrad mit dem Finger und dreh es nach links und nach rechts.' },
      `${grundbild(KUNST)}${box(196, 14, 98, 66, 8, '#14191b')}<g id="lt"></g>${box(196, 92, 98, 104, 8, '#39434a')}${tx(245, 186, 'Schlüssel', 14, MATT)}<g id="lk"></g><g id="lr"><circle r="74" fill="none" stroke="${O}" stroke-width="21"/><circle r="74" fill="none" stroke="#454f54" stroke-width="17"/>${[[-1, 0], [1, 0], [0, 1]].map(([a, b]) => L(`M${a * 20} ${b * 20}L${a * 68} ${b * 68}`, O, 21) + L(`M${a * 20} ${b * 20}L${a * 68} ${b * 68}`, '#59646a', 17)).join('')}${disc(0, 0, 29, '#39434a')}${ring(0, 0, 13, 2, '#8d979b')}</g>${tx(X, 24, '', 15, GELB, 'middle', 'id="lh"')}`,
      `${reihe(taste('Halten: Schlüssel hineindrücken'))}${PLATZ}`);
    const mal = () => {
      drehe('#lr', `translate(${X} ${Y}) rotate(${f1(w)})`); const leuchtet = hell && zeit > 1.1;
      $('#lt').innerHTML = [222, 268].map((x) => disc(x, 47, 19, leuchtet ? '#24443a' : '#0c1012', 1.2) + (leuchtet ? ring(x, 47, 15, 2, '#d9dedb') + L(`M${x} 47l${x < 240 ? '-8 8' : '-9 6'}`, ROT, 2.600) : '')).join('') + (leuchtet ? '' : tx(245, 52, 'finster', 13, '#4b565b'));
      $('#lk').innerHTML = `${box(225, 100, 40, 12, 4, '#14191b')}<g transform="translate(0 ${f1(-tief * 26)})">${box(228, 126, 34, 46, 7, '#23292c')}${disc(245, 157, 7, '#8d979b', 1.2)}${L('M236 135H254M236 142H254', '#59646a', 2)}</g>${box(218, 92, 54, 11, 3, '#39434a')}`;
    }; mal();
    const horch = (t) => { $('#lh').textContent = t; };
    halten([$('#gk')], (dt) => {
      if (vorbei() || frage) return; an = true; tief = Math.min(1, tief + dt * 5); const vor = zeit; zeit += dt;
      if (frei) { if (zeit > .3 && zeit < .9) { ton += dt; if (ton > .1) { ton = 0; Ton.surr(); } horch('surrr …'); } if (vor < .9 && zeit >= .9) { Ton.klack(); brumm(25); horch('klack!'); } if (vor < 1.1 && zeit >= 1.1 && hell) Ton.pling(); } else if (vor < .9 && zeit >= .9) horch('Stille.');
      if (vor < 1.3 && zeit >= 1.3) { probe = true; sag('Und jetzt am Lenkrad drehen, nach links und nach rechts.', 'gut'); schau(); } mal();
    }, () => { an = false; if (zeit < 1.3) { zeit = 0; tief = 0; horch(''); mal(); if (!vorbei()) sag('Zu kurz. Halt ihn drinnen, bis du etwas hörst oder sicher nichts.'); } });
    const schau = () => { if (frage || !probe || war[0] < 1 || war[1] < 1) return; frage = true; $('#gk').remove(); frag('Was hat das Schloss gemacht?', 2, [['frei', 'Surren und Klack<small>Lenkrad ist frei</small>'], ['fest', 'Gar nichts<small>Lenkrad ist fest</small>']], frei ? 'frei' : 'fest', 'Schau, wie weit sich das Lenkrad drehen lässt.', () => frag('Und der Tacho?', 2, [['an', 'Er leuchtet'], ['aus', 'Er bleibt finster']], hell ? 'an' : 'aus', 'Schau rechts oben hin.', () => fertig(o, f), () => { f++; }), () => { f++; }); };
    const K = kreisen((g) => {
      if (vorbei() || frage) return; const auf = frei && probe, m = auf ? 58 : 4, alt = w; w = enge(w + g * .8, -m, m); if (Math.abs(w) >= m && Math.abs(alt) < m) { if (auf) Ton.tack(.4); else { Ton.klong(); brumm(40); } }
      if (probe && Math.abs(w) >= (auf ? 40 : 4)) { const s = +(w > 0); if (!war[s]) { war[s] = 1; schau(); } } mal();
    });
    finger(svg, { ab: (p) => K.ab(p), zug: (p) => K.zug(p) });
  }

  // ---------- Endschalter im Lenkradschloss mitlesen ----------
  function endschalter(o) {
    const d = werte(o.j), x0 = 86, B = 200, DAUER = 2, Yy = [66, 124, 182]; let t = 0, an = false, da = false, f = 0, ton = 0, spur = ['', '', '']; const NAME = ['Motor', 'Schalter A', 'Schalter B'];
    // Strom vom Motor: ein kurzer Stoß, dann läuft er. Steckt er, bleibt der Strom oben, bis abgeschaltet wird.
    const strom = (s) => (s < .25 ? 0 : d.riegel ? (s < .4 ? 26 : s < 1.15 ? 12 + Math.sin(s * 60) * 2.5 : 0) : s < 1.5 ? 32 : 0), schalter = (s, ab, geht) => (d.riegel && geht && s >= ab ? 30 : 0);
    const wert = (i, s) => (i ? schalter(s, i === 1 ? .85 : 1.1, i === 1 ? d.a : d.b) : strom(s));
    const svg = rahmen('endschalter', { neu: 1, ...o, text: 'Drück den Schlüssel hinein und halt ihn, bis die Linien rechts angekommen sind. Springt ein Schalter um, macht seine Linie eine Stufe nach oben.' },
      `${grundbild(KUNST)}${box(4, 20, 292, 197, 8, SCHIRM)}${NAME.map((n, i) => L(`M${x0} ${Yy[i] + 8}H290`, GITTER, 1.4) + tx(80, Yy[i] + 6, n, 14, MATT, 'end') + `<path id="ez${i}" d="" fill="none" stroke="${i ? GELB : '#7fb2dd'}" stroke-width="3" stroke-linejoin="round"/>`).join('')}${[0, 1, 2].map((n) => tx(x0 + n * B / 2 + (n > 1 ? -4 : n ? 0 : 4), 211, `${n} s`, 13, MATT)).join('')}`,
      `${reihe(taste('Halten: Schlüssel hineindrücken'))}${PLATZ}`);
    const leer = () => { t = 0; spur = ['', '', '']; NAME.forEach((_, i) => at(`#ez${i}`, { d: '' })); };
    halten([$('#gk')], () => { an = !da; }, () => { an = false; if (!da && !vorbei()) { leer(); sag('Zu früh losgelassen. Halt ihn, bis die Linien rechts sind.'); } });
    takt(svg, (dt) => {
      if (vorbei() || da) return false; if (!an) return true;
      const bis = Math.min(DAUER, t + dt); for (let s = t; s < bis; s += .012) spur.forEach((q, i) => { spur[i] = `${q}${q ? 'L' : 'M'}${f1(x0 + s / DAUER * B)} ${f1(Yy[i] + 6 - wert(i, s))}`; }); spur.forEach((q, i) => at(`#ez${i}`, { d: q }));
      ton += dt; if (ton > .1) { ton = 0; if (strom(t) > 4 && d.riegel) Ton.surr(); } [[.85, d.a], [1.1, d.b]].forEach(([s, geht]) => { if (t < s && bis >= s && d.riegel && geht) { Ton.klick(); brumm(12); } }); t = bis;
      if (t < DAUER) return true; da = true; $('#gk').remove(); frag('Welche Schalter sind umgesprungen?', 3, [['ab', 'Beide'], ['a', 'Nur A'], ['', 'Keiner']], d.riegel ? `${d.a ? 'a' : ''}${d.b ? 'b' : ''}` : '', 'Such in den zwei gelben Linien nach einer Stufe.', () => fertig(o, f), () => { f++; }); return false;
    });
  }

  // ---------- Festziehen, bis der Kopf abreißt ----------
  function abreiss(o) {
    const X = [92, 208], Y = 116; let i = 0, p = 0, w = 0, summe = 0, hast = 0, flug = 0, f = 0, war = 0;
    const svg = rahmen('abreiss', { titel: 'Festziehen, bis der Kopf abreißt', text: 'Dreh mit dem Finger gleichmäßig im Uhrzeigersinn. Kurz vor dem Ende wird es schwer. Dort nicht aufhören: Der Kopf muss abreißen.', ...o },
      `${grundbild('#3d4a50')}${box(24, 52, 252, 128, 12, KUNST)}<g id="as0"></g><g id="as1"></g>${tx(150, 204, 'Schraube 1 von 2', 15, HELL, 'middle', 'id="az"')}${balken}`, '');
    const mal = () => X.forEach((x, n) => { const fertigt = n < i || (n === i && flug); at(`#as${n}`, { transform: `translate(${x} ${Y})` }); $(`#as${n}`).innerHTML = `${disc(0, 0, 38, '#8d979b')}${disc(0, 0, 25, '#aeb8bb', 1.2)}${fertigt ? disc(0, 0, 11, '#dfe5e7', 1.2) + L('M-6 3L4 -6M-3 7L7 -2', '#8d979b', 1.6) : ''}${n < i ? '' : `<g transform="translate(0 ${f1(-flug * 150)}) rotate(${f1((n === i ? w : 0) + flug * 220)})" opacity="${f1(1 - flug)}">${P(sechseck(24, 0), STAHL)}${n === i && !flug ? box(-7, -62, 14, 62, 6, '#3d5f7d') + disc(0, 0, 17, '#3d5f7d') + disc(0, 0, 8, '#8fa9bd', 1.2) : ''}</g>`}`; }); mal();
    const K = kreisen((g) => {
      if (vorbei() || flug || g < 0 || hast > 1) return; summe += g; const zaeh = p < .62 ? 1 : .42; w += g * zaeh; p += g * zaeh / 620; fort(Math.min(1, (i + p) / 2));
      const n = Math.floor(w / (p < .62 ? 20 : 9)); if (n !== war) { war = n; if (p < .62) Ton.ratsche(); else { Ton.knarz(); brumm(14); } if (p > .62 && p < .7) sag('Jetzt wird es schwer. Weiter, gleich reißt er ab.', 'gut'); } mal();
      if (p >= 1) { flug = .001; Ton.klong(); Ton.klack(); brumm(70); }
    });
    finger(svg, { ab: (q) => K.ab(q), zug: (q) => K.zug(q) });
    takt(svg, (dt) => {
      if (vorbei()) return false; const tempo = summe / Math.max(dt, .001); summe = 0; hast = Math.max(0, hast - dt);
      if (tempo > 1500 && p > .1 && !flug && hast <= 0) { hast = 1.6; f++; p = Math.max(0, p - .15); Ton.nein(); sag('Zu hastig, die Nuss ist abgerutscht. Gleichmäßig drehen.', 'rot'); mal(); }
      if (flug) { flug = Math.min(1, flug + dt * 2.6); mal(); if (flug >= 1) { flug = 0; p = 0; w = 0; i++; if (i > 1) { mal(); ende(f, 'Beide Köpfe sind ab. Ohne Meißel bekommt das Schloss jetzt niemand mehr los.'); return false; } $('#az').textContent = 'Schraube 2 von 2'; sag('Knack, ab ist er. Genau so gehört das. Jetzt die zweite.', 'gut'); mal(); } } return true;
    });
  }

  // ---------- Welches Teil welches Spiel bekommt ----------
  const [LX, LY] = Achsen.LR;
  Object.assign(GRIFFPLAN, {
    'oel.sechskant': { statt: ['sechssteck', {}] }, 'oel.ausgleich': { vor: ['wellenpaar', {}] },
    'lenkung.elv': {
      raus: ['hammer', { punkt: [LX + 61, LY + 46], schlaege: 4, titel: 'Abreißschrauben lösen', text: 'Die Schrauben haben keinen Kopf mehr. Setz den Meißel am Rand an und klopf sie linksherum los. Halten hebt, loslassen schlägt zu.', fest: 'Zu fest! Der Meißel springt ab und trifft die Lenksäule.', gut: 'Sie drehen sich und kommen heraus.' }], statt: ['abreiss', {}],
      tun: ['folge', { stelle: [LX - 30, LY - 10], vb: '0 0 300 128', titel: 'Lenkradschloss anlernen', text: 'Schlüssel, Schloss und Motorsteuergerät müssen einander kennen. Tipp die Schritte in der richtigen Reihenfolge an.', gut: 'Es surrt, es klackt, der Tacho geht an, und die Wegfahrsperre gibt den Start frei.',
        schritte: ['Ladegerät an die Batterie', 'Tester anstecken, Schlüssel hinein', 'Neues Schloss an der Wegfahrsperre anmelden', 'Alle Schlüssel einmal hineindrücken', 'Speicher löschen, dreimal auf- und zusperren lassen'], nein: ['', 'Zuerst das Ladegerät. Fällt mittendrin die Spannung ab, bricht das Anlernen ab.'] }],
    },
  });
  /* Spannrolle vom Zahnriemen: Zuerst muss ihre Nase ins Loch, dann erst kommt die Mutter */
  const rolle = GRIFFPLAN['zahn.zspanner'], [RX, RY] = Triebe.MOTOR.passat.zahn.sp, NASE = ['passen', { punkte: [[RX, RY], [RX, RY - 17]], titel: 'Haltenase einhängen', text: 'Hinten an der Rolle steht eine kleine Nase heraus. Schieb die Rolle auf ihren Bolzen und dreh sie, bis die Nase im Loch der Rückwand steckt.', gut: 'Die Nase ist im Loch. Jetzt kann sich die Rolle nicht mehr mitdrehen.' }];
  GRIFFPLAN['zahn.zspanner'] = { ...rolle, vor: (j, c, ...r) => (nase(c) ? NASE : typeof rolle.vor === 'function' ? rolle.vor(j, c, ...r) : rolle.vor || null) };
  Object.assign(Griff, { sechsblick, sechssteck, wellenpaar, schlossruettel, endschalter, abreiss });
})();
