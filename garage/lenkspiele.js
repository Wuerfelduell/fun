/* Handspiele zu „Lenkung geht schwer“ (lenkfaelle.js) und zur Baugruppe Lenkhilfe (lenkhilfe.js).
   Prüfungen: anaus (Kraft ohne und mit Hilfe), fingerlenk (Räder in der Luft), oelblick (Stand, Farbe und Luft im Öl), wischsuche (Leck mit dem weißen Tuch), fettprobe (zieht der Saugschlauch Luft?),
              druckhahn (Manometer mit Absperrhahn), lenkstrom (Zange, Stecker, Masse), lenkdaten (Messwerte ohne Hand am Lenkrad).
   Arbeit:    lenkluft (auffüllen und entlüften, gerufen von handgriffe.js), teflonring, kolbenputz, lenklern. Welches Teil welches Spiel bekommt, steht am Ende. */
(() => {
  const { enge, brumm, takt, finger, halten, kreisen, rahmen, vorbei, sag, tx, taste, reihe, at, balken, fort, grundbild } = Griff, { box, disc, ring, P, L, hose, rays, gear } = Zeichne;
  const { $, O, GELB, GRUEN, ROT, HELL, STAHL, GUSS, f1, komma, zeig, wahl, waehlt, falsch, schweigt } = Griff.helfer, { SCHAUM, FARBE } = Lenkhilfe;
  const ALU = 'url(#mAlu)', GUMMI = '#2f3538', KUNST = '#2a3034', SCHIRM = '#10211c', LCD = '#c5d3ae', MATT = '#9fb3a6', GRUND = '#4d5654', KUPFER = '#c9a24a', LEICHT = '#58b368';
  const ende = (f, t) => Griff.schluss(Math.min(3, f), t), wieder = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
  /** Am Schluss einer Prüfung steht genau das, was auch im Prüfbericht steht */
  const fertig = (o, f, w = Lenkhilfe.werte(o.j)) => ende(f, PROBEN[o.pid].befund(w, o.c));
  /** Antworten in zwei oder drei Spalten. Bleibt bei zweien eine übrig, geht sie über die ganze Breite. */
  const spalten = (n, l) => wahl(l).replace('gangwahl"', `gangwahl" style="grid-template-columns:repeat(${n},1fr);grid-auto-flow:row"`), drei = (l) => spalten(3, l);
  const paar = (l) => (l.length % 2 ? spalten(2, l).replace(`data-r="${l[l.length - 1][0]}"`, `style="grid-column:1/-1" data-r="${l[l.length - 1][0]}"`) : spalten(2, l));
  const anzeige = (x, y, b, id, t, h = 32, g = 21) => `${box(x, y, b, h, 5, LCD)}${tx(x + b / 2, y + h / 2 + g * .36, t, g, '#1f2a1c', 'middle', `id="${id}"`)}`, PLATZ = '<div id="la" style="display:contents"></div>';
  const eauto = (c) => c.sprit === 'E' || c.id === 'prius';

  /* Lenkrad an einer Feder: Der Finger läuft voraus, und erst wenn die Feder stark genug zieht, kommt das Lenkrad nach. So spürt man die Kraft.
     kraft(grad, seite) = Newton, die es hier braucht. steif = Newton je Grad Vorsprung. weit = Grad bis zum Anschlag. dreht(grad, newton) bei jedem Stück, das es sich bewegt. */
  const radbild = (c, j, gross) => `<g id="lw">${Spurbild.rad(c, j, 0, 0, 0, gross)}</g><g id="lf"></g>`;
  function zugrad(svg, { M, gross, steif, weit, kraft, dreht = () => {}, frei = () => true }) {
    const r = 62 * gross, z = { a: 0, vor: 0, zug: 0, griff: null }; let alt = 0, an = 0;
    const grad = (p) => Math.atan2(p[0] - M[0], M[1] - p[1]) * 57.296, ort = (w, q = r) => [M[0] + Math.sin(w / 57.296) * q, M[1] - Math.cos(w / 57.296) * q];
    const feder = () => {
      const von = z.griff + z.a, farbe = z.zug < 26 ? LEICHT : z.zug < 60 ? GELB : ROT, n = 18, [gx, gy] = ort(von), [hx, hy] = ort(von + z.vor); let d = '';
      for (let i = 0; i <= n; i++) { const [x, y] = ort(von + z.vor * i / n, r + (i && i < n ? (i % 2 ? 7 : -7) : 0)); d += `${i ? 'L' : 'M'}${f1(x)} ${f1(y)}`; }
      return L(d, O, 6) + L(d, farbe, 3.2) + disc(f1(gx), f1(gy), 7, STAHL) + disc(f1(hx), f1(hy), 14, farbe) + disc(f1(hx), f1(hy), 6, '#fff', .8);
    };
    finger(svg, {
      ab: (p) => { const q = Math.hypot(p[0] - M[0], p[1] - M[1]); if (vorbei() || !frei() || q < r * .3 || q > r + 40) return; alt = grad(p); z.griff = alt - z.a; z.vor = 0; },
      zug: (p) => { if (z.griff === null) return; const w = grad(p); z.vor = enge(z.vor + ((w - alt + 540) % 360) - 180, -150, 150); alt = w; }, auf: () => { z.griff = null; z.vor = 0; z.zug = 0; },
    });
    z.mal = () => { at('#lw', { transform: `translate(${M}) rotate(${f1(z.a)})` }); $('#lf').innerHTML = z.griff === null || Math.abs(z.vor) < 1.5 ? '' : feder(); };
    z.schritt = (dt) => {
      const s = Math.sign(z.vor), v = Math.abs(z.vor), n = s ? kraft(z.a, s) : 0; z.zug = Math.min(v * steif, n);
      if (s && v * steif > n) { const neu = enge(z.a + s * (v - n / steif) * Math.min(1, dt * 12), -weit, weit), weg = neu - z.a; z.a = neu; z.vor -= weg; if (weg) dreht(weg, n); if (Math.abs(neu) > weit - .5) { if (an !== s) { an = s; Ton.klong(); brumm(20); } } else an = 0; }
      z.mal();
    };
    z.mal(); return z;
  }

  // ---------- Kraft am Lenkrad: zuerst alles aus, dann mit Lenkhilfe ----------
  function anaus(o) {
    const { j, c } = o, d = Lenkhilfe.kraft(j), M = [102, 128], wert = [[0, 0], [0, 0]], lauf = [0, 0]; let an = false, gas = false, spaet = false, wartet = 0, frage = false, f = 0, uhr = 0;
    const hilft = () => (d.motor === 'gas' && gas) || (/^(spaet|kalt)$/.test(d.motor) && spaet), kraft = (a, s) => (!an ? d.aus : hilft() ? [d.gut, d.gut] : d.an)[+(s > 0)];
    const soll = typeof d.motor === 'string' ? (d.motor === 'gas' ? 'gas' : 'spaet') : d.seite ? 'seite' : d.motor < .95 ? 'wenig' : 'gut', X = [230, 272];
    const svg = rahmen('anaus', { neu: 1, ...o, text: 'Zieh das Lenkrad an der Federwaage ein Stück nach links und ein Stück nach rechts, zuerst ohne Hilfe. Eine gesunde Lenkhilfe nimmt dir danach rund 80 Newton ab.' },
      `${Spurbild.cockpit}${radbild(c, j, 1.16)}${box(204, 24, 92, 184, 7, SCHIRM)}${tx(X[0], 46, '↺', 20, MATT)}${tx(X[1], 46, '↻', 20, MATT)}${['alles aus', 'mit Hilfe', 'nimmt dir ab'].map((t, i) => tx(250, 68 + i * 48, t, 14, i > 1 ? GELB : MATT) + X.map((x, s) => tx(x, 91 + i * 48, '–', 22, i > 1 ? GELB : HELL, 'middle', `id="k${i}${s}"`)).join('')).join('')}${anzeige(8, 22, 62, 'kn', '0 N', 28, 19)}`,
      `<div id="lb" style="display:contents">${reihe(taste(eauto(c) ? 'Einschalten' : 'Motor starten', 'gk'))}</div>${PLATZ}`);
    const zeile = (i, s, n) => zeig(`k${i}${s}`, String(n)), notier = (s, n) => {
      const alt = wert[+an][s]; wert[+an][s] = n; if (alt === n) return; Ton.raste(); zeile(+an, s, n); if (wert[1][s]) zeile(2, s, wert[0][s] - wert[1][s]);
      if (!an && wert[0][0] && wert[0][1]) sag(`Beide Seiten gemessen. Jetzt ${eauto(c) ? 'das Auto einschalten' : 'den Motor starten'} und noch einmal.`, 'gut'); else if (an && wert[1][0] && wert[1][1] && !frage) fragen();
    };
    const fragen = () => {
      frage = true; sag('Wie viel nimmt sie dir ab? Vor der Antwort darfst du noch probieren, was du willst.', 'gut'); $('#la').innerHTML = drei([['gut', 'Genug'], ['wenig', 'Zu wenig'], ['seite', 'Einseitig'], ...(eauto(c) ? [] : [['gas', 'Mit Gas']]), ['spaet', 'Später']]);
      waehlt((q) => { if (q !== soll) { f++; return falsch(q === 'gas' || q === 'spaet' ? 'Probier es aus: Ändert sich die Kraft dann wirklich?' : 'Schau auf die gelben Zahlen, links und rechts.'); } fertig(o, f, d); });
    };
    const lenk = zugrad(svg, { M, gross: 1.16, steif: 1.5, weit: 120, kraft, frei: () => !wartet, dreht: (w, n) => { const s = +(w > 0); lauf[s] += Math.abs(w); lauf[1 - s] = 0; if (lauf[s] > 32) notier(s, n); if (Math.random() < .04) Ton.knarz(); } });
    takt(svg, (dt) => {
      if (vorbei()) return false; uhr += dt; if (wartet) { wartet = Math.max(0, wartet - dt); zeig('kn', `${Math.round((1.6 - wartet) / 1.6 * 10)} min`); if (!wartet) { spaet = true; lauf.fill(0); sag('Zehn Minuten sind um. Lenk noch einmal.'); } } else { lenk.schritt(dt); zeig('kn', `${Math.round(lenk.zug)} N`); }
      if (an && !eauto(c) && Math.random() < dt * (gas ? 16 : 7)) Ton.tack(.08); return true;
    });
    $('#gk').onclick = () => {
      if (vorbei()) return; if (!wert[0][0] || !wert[0][1]) return falsch('Zuerst ohne Hilfe, nach links und nach rechts. Sonst fehlt dir der Vergleich.');
      an = true; lauf.fill(0); Ton.surr(); sag('Jetzt noch einmal nach links und nach rechts.'); $('#lb').innerHTML = reihe(eauto(c) ? '' : taste('Gas geben', 'gg', 'hell'), taste('10 Minuten warten', 'gw', 'hell'));
      if ($('#gg')) $('#gg').onclick = () => { if (vorbei()) return; gas = !gas; lauf.fill(0); $('#gg').textContent = gas ? 'Gas weg' : 'Gas geben'; Ton.surr(); };
      $('#gw').onclick = () => { if (vorbei() || wartet || spaet) return; wartet = 1.6; $('#gw').textContent = 'Läuft seit 10 Minuten'; Ton.klick(); };
    };
  }

  // ---------- Räder in der Luft, zwei Finger am Kranz ----------
  /** Was die Lenkung auch ohne Gewicht auf den Rädern schwer macht: das Feld lenkung des Fehlers, der lenkhoch verrät */
  const klemmt = (j) => { const v = Spiel.probleme(j).find((x) => !Spiel.geloest(x) && ((FEHLER[x.fehler] || {}).b || {}).lenkhoch); return v ? FEHLER[v.fehler].lenkung || {} : null; };
  function fingerlenk(o) {
    const { j, c } = o, w = klemmt(j), M = [150, 122], W = 230, voll = [0, 0]; let f = 0, frage = false;
    const soll = !w ? 'gut' : w.welle ? 'welle' : w.links || w.rechts ? 'seite' : 'zaeh', kraft = (a) => 9 + Math.abs(a) / W * 3 + (w ? (w.basis || 0) + (w.welle || 0) * (1 - Math.cos(a / 90 * Math.PI)) / 2 + ((a < 0 ? w.links : w.rechts) || 0) * Math.min(1, Math.abs(a) / 60) : 0);
    const reifen = (x, id) => `<ellipse cx="${x}" cy="196" rx="24" ry="7" fill="#000" opacity=".3"/><g id="${id}"><rect x="-13" y="-34" width="26" height="68" rx="7" fill="#2a2f32" stroke="${O}" stroke-width="2"/>${[-24, -12, 0, 12, 24].map((q) => `<path d="M-13 ${q}h26" stroke="#15181a" stroke-width="2"/>`).join('')}</g>`;
    const svg = rahmen('fingerlenk', { neu: 1, ...o, text: 'Die Vorderräder hängen frei, alles ist aus. Zieh das Lenkrad mit dem Finger im Kreis, einmal bis zum linken und einmal bis zum rechten Anschlag. Schau dabei auf die Feder: Bleibt sie überall gleich kurz?' },
      `${grundbild('#59656a')}${P('M-40 206H340V240H-40Z', '#454f54', 0)}${reifen(28, 'r0')}${reifen(272, 'r1')}${radbild(c, j, 1.3)}`, PLATZ);
    const lenk = zugrad(svg, { M, gross: 1.3, steif: .5, weit: W, kraft, dreht: (weg, n) => { if (Math.random() < (n > 24 ? .16 : .02)) (n > 24 ? Ton.knarz : Ton.tack)(); } });
    const fragen = () => { frage = true; sag('Einmal ganz durch. Wie geht es?', 'gut'); $('#la').innerHTML = spalten(2, [['gut', 'Überall leicht'], ['zaeh', 'Überall schwer'], ['welle', 'Mal so, mal so'], ['seite', 'Nur eine Seite']]); waehlt((q) => { if (q !== soll) { f++; return falsch('Dreh noch einmal ganz durch und schau, wie weit der Finger vorauslaufen muss.'); } const r = Spiel.pruefe(o.pid, j); ende(f, typeof r === 'string' ? r : r && r.text ? r.text : ''); }); };
    takt(svg, (dt) => {
      if (vorbei()) return false; lenk.schritt(dt); [28, 272].forEach((x, i) => at(`#r${i}`, { transform: `translate(${x} 116) rotate(${f1(lenk.a / W * 32)})` }));
      [-1, 1].forEach((s, i) => { if (!voll[i] && lenk.a * s > W - 1) { voll[i] = 1; if (!voll[1 - i]) sag(`Das ist der ${s < 0 ? 'linke' : 'rechte'} Anschlag. Und jetzt ganz auf die andere Seite.`); } }); if (voll[0] && voll[1] && !frage) fragen(); return true;
    });
  }

  // ---------- In den Behälter schauen ----------
  function oelblick(o) {
    const { j, c } = o, w = Lenkhilfe.werte(j), farbe = Lenkhilfe.oelfarbe(c, j), milch = w.farbe === 'milch', K = 4, y0 = w.stand === 'leer' ? 182 : 130, H = 206; let auf = 0, an = true, t = 0, uhr = 0, frage = false, f = 0;
    const blasen = milch ? wieder(26, (i) => disc(68 + (i * 37) % 112, 6 + (i * 23) % 60, 1.6 + (i % 4) * .8, '#fff', 0)) : '';
    const stab = `${L('M0 0V122', O, 7)}${L('M0 0V122', '#c3cbce', 4.4)}${L(`M0 ${w.stand === 'leer' ? 112 : 78}V122`, farbe, 5)}${w.farbe === 'schwarz' ? P('M-5 100q-4 8 0 16q5 8 10 0q4 -9 0 -17q-5 -5 -10 1Z', '#6b6a66', 1.2) : ''}${L('M-5 74h10M-5 94h10', O, 2)}`, deckel = `${box(-30, -20, 60, 26, 6, KUNST)}${[-18, -6, 6, 18].map((x) => L(`M${x} -17v20`, '#59646a', 2)).join('')}`;
    const svg = rahmen('oelblick', { neu: 1, ...o, text: 'Der Motor läuft. Dreh mit dem Finger im Kreis den Deckel ab. Dann stell den Motor ab und lies am Lineal ab, um wie viele Millimeter das Öl steigt.' },
      `${grundbild(GRUND)}<g id="sd" transform="translate(122 60)">${stab}${deckel}</g>${P('M92 62H152V74Q196 78 196 98V188Q196 206 178 206H66Q48 206 48 188V98Q48 78 92 74Z', 'rgba(230,234,223,.55)')}<clipPath id="sc"><path d="M94 74H150Q192 80 192 98V188Q192 202 178 202H66Q52 202 52 188V98Q52 80 94 74Z"/></clipPath><g clip-path="url(#sc)"><g id="so"><path d="M40 0Q80 -3 122 0T204 0V160H40Z" fill="${farbe}" opacity=".86"/>${blasen}</g></g>
        ${L('M168 104h22M168 156h22', O, 2.4)}${[['MAX', 109], ['MIN', 161]].map(([q, y]) => tx(148, y, q, 14, O, 'middle', 'stroke="#e6eadf" stroke-width="4" paint-order="stroke"')).join('')}${L(`M44 ${y0}H60`, ROT, 4)}${box(202, y0 - 17 * K, 24, 17 * K + 8, 2, '#dfe5e7')}${wieder(17, (i) => L(`M202 ${y0 - i * K}h${i % 5 ? 7 : 13}`, O, i % 5 ? 1 : 1.8))}${[0, 5, 10, 15].map((n) => tx(233, y0 - n * K + 5, String(n), 14, HELL, 'start')).join('')}${balken}`,
      `${reihe(taste('Motor abstellen', 'gk'))}${PLATZ}`);
    const dreher = kreisen((g) => { if (auf >= 1 || vorbei()) return; auf = Math.min(1, auf + Math.abs(g) / 340); fort(auf); at('#sd', { transform: `translate(122 ${f1(60 - auf * 4)})` }); if (Math.random() < .2) Ton.knarz(); if (auf >= 1) { Ton.plopp(); at('#sd', { transform: 'translate(22 50) scale(.7)' }); sag('Offen. Am Deckel hängt der Messstab.', 'gut'); } });
    const stand = () => { const q = an ? 0 : enge(t / 2.4, 0, 1), s = w.steigt * (1 - (1 - q) ** 2); at('#so', { transform: `translate(${an ? f1(Math.sin(uhr * 21) * .8) : 0} ${f1(y0 - s * K + (an ? Math.sin(uhr * 13) * .5 : 0))})` }); }; stand();
    takt(svg, (dt) => {
      if (vorbei()) return false; uhr += dt; if (an) { if (Math.random() < dt * 8) Ton.tack(.08); if (w.laut && Math.random() < dt * 3) Ton.pfeif(430 + Math.random() * 40, .22, .012); } else { t += dt; if (w.steigt > 5 && t < 2.4 && Math.random() < dt * 7) Ton.blubb(); } stand();
      if (!an && t > 2.7 && !frage) {
        frage = true; sag('Um wie viel ist das Öl gestiegen?', 'gut'); const s = w.steigt; $('#la').innerHTML = wahl((s < 5 ? [s, 7, 13] : [1, s, s > 10 ? s - 5 : s + 5]).sort((a, b) => a - b).map((n) => [String(n), `${n} mm`])); waehlt((q) => { if (Number(q) !== s) { f++; return falsch('Der rote Strich ist der alte Stand. Zähl am Lineal von dort bis zur Oberfläche.'); } fertig(o, f); });
      }
      return true;
    });
    finger(svg, { ab: dreher.ab, zug: dreher.zug });
    $('#gk').onclick = () => { if (vorbei() || !an) return; if (auf < 1) return falsch('Zuerst den Deckel abdrehen, sonst siehst du nicht hinein.'); an = false; t = 0; Ton.klack(); sag(''); $('#gk').textContent = 'Motor steht'; };
  }

  // ---------- Mit dem weißen Tuch an allen Leitungen entlang ----------
  function wischsuche(o) {
    const { j, c } = o, w = Lenkhilfe.werte(j), { WEG } = Lenkhilfe, e = Lenkhilfe.epumpe(c), stange = Lenkhilfe.stange(c), wege = [...(e ? [] : [WEG.saug]), WEG.rueck(c), WEG.druck(c), ...(stange ? [...WEG.rohre, 'M82 322H112', 'M320 322H348'] : [])];
    const LECK = { rueck: e ? [32, 90] : [57, 166], rohr: [268, 286], balg: [334, 322] }[w.leck], farbe = FARBE[Lenkhilfe.sorte(c, w)]; let an = true, fleck = 0, frage = false, f = 0, tuch = [180, 60], warn = 0;
    const svg = rahmen('wischsuche', { neu: 1, ...o, text: 'Zieh das weiße Tuch an jedem Schlauch und jedem Rohr entlang, bis kein Punkt mehr übrig ist. Wird es irgendwo nass, tipp genau dort hin.' },
      `${SCENES.servo.bg(c, j)}${window.teile('servo', c, j).filter((t) => !j.raus.includes(`servo.${t.id}`)).map((t) => t.d(c, j)).join('')}${wege.map((d, i) => `<path id="wp${i}" d="${d}" fill="none"/>`).join('')}<g id="wq"></g><g id="wt"><path d="M-28 -20Q-10 -28 4 -21T29 -17Q33 2 27 19Q8 27 -8 20T-30 18Q-34 0 -28 -20Z" fill="#f6f7f3" stroke="${O}" stroke-width="2"/>${L('M-18 -12Q-6 -4 -12 10M6 -14Q12 0 4 14', '#c9d0cb', 2)}<g id="wf" opacity="0">${P('M-13 -6Q-4 -15 6 -9Q17 -5 13 5Q8 14 -4 11Q-17 8 -13 -6Z', farbe, 0)}${w.leck === 'rohr' ? disc(-5, 3, 3, '#8a4a22', 0) + disc(7, -2, 2.6, '#8a4a22', 0) + disc(2, 7, 2, '#8a4a22', 0) : ''}</g></g>`,
      reihe(taste('Motor abstellen', 'gk')), '0 0 360 400');
    const punkte = wege.flatMap((d, i) => { const p = $(`#wp${i}`), l = p.getTotalLength(), n = Math.max(2, Math.round(l / 38)); return Array.from({ length: n }, (_, q) => { const { x, y } = p.getPointAtLength((q + .5) / n * l); return { x, y, da: 0 }; }); }).filter((p) => p.x > 8 && p.x < 352);
    $('#wq').innerHTML = punkte.map((p, i) => `<circle id="w${i}" cx="${f1(p.x)}" cy="${f1(p.y)}" r="5" fill="#fff" stroke="${O}" stroke-width="1.6"/>`).join(''); const mal = () => { at('#wt', { transform: `translate(${f1(tuch[0])} ${f1(tuch[1])})` }); at('#wf', { opacity: fleck }); }; mal();
    const fragen = () => { frage = true; sag(fleck ? 'Das Tuch ist nass. Tipp auf die Stelle, an der es passiert ist.' : 'Alles abgewischt. Wo war es nass?', 'gut'); };
    const hin = (p) => {
      if (vorbei()) return; if (frage && fleck) { if (Math.hypot(p[0] - LECK[0], p[1] - LECK[1]) < 34) { Ton.klack(); fertig(o, f); } else { f++; falsch('Dort war das Tuch noch weiß.'); } return; }
      if (an) { if (!warn) { warn = 1; f++; Ton.nein(); brumm(60); sag('Halt! Zuerst den Motor abstellen. Unter Druck schießt Öl aus einem kleinen Loch durch die Haut.', 'rot'); } return; }
      tuch = [enge(p[0], 20, 340), enge(p[1] - 10, 20, 385)]; punkte.forEach((q, i) => { if (!q.da && Math.hypot(q.x - tuch[0], q.y - tuch[1]) < 25) { q.da = 1; at(`#w${i}`, { opacity: 0 }); if (i % 2) Ton.wisch(); } });
      if (LECK && !fleck && Math.hypot(tuch[0] - LECK[0], tuch[1] - LECK[1]) < 22) { fleck = 1; Ton.blubb(); brumm(30); setTimeout(() => { if (!vorbei()) fragen(); }, 700); } mal(); if (!frage && !fleck && punkte.every((q) => q.da)) fragen();
    };
    finger(svg, { ab: hin, zug: (p) => { if (!frage) hin(p); } });
    takt(svg, (dt) => { if (vorbei()) return false; if (an && Math.random() < dt * 8) Ton.tack(.08); return true; });
    $('#gk').onclick = () => { if (vorbei()) return; if (an) { an = false; Ton.klack(); $('#gk').textContent = 'Überall trocken'; return sag('Er steht. Jetzt das Tuch nehmen.', 'gut'); } if (fleck) { f++; return falsch('Schau auf dein Tuch.'); } if (!frage) return falsch('Noch nicht. Ein paar Stellen hast du ausgelassen.'); fertig(o, f); };
  }

  // ---------- Fett auf den Saugschlauch: Hört das Jaulen auf? ----------
  function fettprobe(o) {
    const w = Lenkhilfe.werte(o.j), N = 14, weg = 'M40 96C96 96 96 158 160 158S226 112 282 112', dick = new Array(N).fill(0), riss = 6; let laut = w.laut ? 1 : 0, uhr = 0, ton = 0, ruhig = 0, frage = false, f = 0;
    const svg = rahmen('fettprobe', { neu: 1, ...o, text: 'Der Motor läuft, und dein Helfer dreht am Lenkrad. Streich den dicken Schlauch von einem Ende bis zum anderen mit Fett ein und horch dabei auf das Jaulen.' },
      `${grundbild(GRUND)}${box(6, 34, 66, 76, 10, '#e6eadf')}${box(10, 66, 58, 40, 6, Lenkhilfe.oelfarbe(o.c, o.j))}${box(20, 24, 38, 16, 5, KUNST)}${tx(39, 58, 'Behälter', 13, O)}${disc(266, 112, 44, GUSS)}${disc(266, 112, 29, '#8d979b')}${tx(262, 184, 'Pumpe', 15, HELL)}<path id="fs" d="${weg}" fill="none" stroke="${O}" stroke-width="37"/><path d="${weg}" fill="none" stroke="${GUMMI}" stroke-width="33"/><path d="${weg}" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="6" transform="translate(0 -8)"/><g id="fr"></g><g id="ff"></g>
        ${box(116, 26, 176, 40, 7, SCHIRM)}${tx(126, 51, 'Jaulen', 16, MATT, 'start')}${wieder(10, (i) => `<rect id="fb${i}" x="${180 + i * 11}" y="36" width="8" height="20" rx="1.5" fill="#24443a"/>`)}<g id="fp" transform="translate(110 200)">${P('M-7 -4H7V26H-7Z', '#8a5a36')}${P('M-9 -20Q0 -26 9 -20L8 -4H-8Z', '#d9b36c')}${box(-9, -6, 18, 7, 1.5, STAHL)}</g>${balken}`, PLATZ);
    const p = $('#fs'), l = p.getTotalLength(), ort = Array.from({ length: N }, (_, i) => p.getPointAtLength((i + .5) / N * l)), q = ort[riss];
    if (w.saugt) $('#fr').innerHTML = [[-9, -5], [-2, 4], [6, -7], [9, 6]].map(([a, b]) => L(`M${f1(q.x + a)} ${f1(q.y + b)}l5 4l-3 5`, '#0f1314', 1.6)).join('') + wieder(3, (i) => `<circle id="fl${i}" r="2" fill="#dfe9e4" opacity="0"/>`);
    const streich = (x) => {
      if (vorbei()) return; const y = [enge(x[0], 10, 290), enge(x[1] - 6, 40, 206)]; at('#fp', { transform: `translate(${f1(y[0])} ${f1(y[1] + 14)}) rotate(-18)` }); let neu = false;
      ort.forEach((r, i) => { if (dick[i] < 1 && Math.hypot(r.x - y[0], r.y - y[1]) < 21) { dick[i] = Math.min(1, dick[i] + .34); neu = true; } }); if (!neu) return; if (Math.random() < .4) Ton.wisch();
      $('#ff').innerHTML = ort.map((r, i) => (dick[i] ? `<ellipse cx="${f1(r.x)}" cy="${f1(r.y)}" rx="${f1(11 + dick[i] * 3)}" ry="${f1(8 + dick[i] * 10)}" fill="#e7d58c" opacity="${f1(.35 + dick[i] * .5)}"/>` : '')).join(''); fort(dick.filter((n) => n >= 1).length / N);
    };
    finger(svg, { ab: streich, zug: streich });
    takt(svg, (dt) => {
      if (vorbei()) return false; uhr += dt; const zu = w.saugt && dick[riss] >= 1, ziel = w.laut && !zu ? .8 + Math.sin(uhr * 7) * .2 : 0; laut += (ziel - laut) * Math.min(1, dt * (zu ? 1.1 : 6)); const n = Math.round(laut * 10);
      for (let i = 0; i < 10; i++) at(`#fb${i}`, { fill: i < n ? (i > 6 ? ROT : i > 3 ? GELB : LEICHT) : '#24443a' }); ton -= dt; if (ton <= 0 && laut > .08) { ton = .2; Ton.pfeif(400 + Math.sin(uhr * 5) * 60, .2, .02 * laut); } if (Math.random() < dt * 7) Ton.tack(.06);
      if (w.saugt) for (let i = 0; i < 3; i++) { const g = (uhr * 1.7 + i / 3) % 1; at(`#fl${i}`, { cx: f1(q.x - 26 + g * 26 + i * 4), cy: f1(q.y - 34 + g * 32), opacity: zu ? 0 : f1(.9 - Math.abs(g - .5)) }); }
      if (dick.every((x) => x >= 1)) { ruhig += dt; if (ruhig > 1.6 && !frage) { frage = true; const soll = w.saugt ? 'weg' : w.laut ? 'gleich' : 'nie'; sag('Der ganze Schlauch ist voll Fett. Was macht das Jaulen?', 'gut'); $('#la').innerHTML = drei([['weg', 'Es ist weg'], ['gleich', 'Es bleibt'], ['nie', 'War nie da']]); waehlt((x) => { if (x !== soll) { f++; return falsch('Schau auf die Anzeige: vorher und jetzt.'); } fertig(o, f); }); } } return true;
    });
  }

  // ---------- Manometer mit Absperrhahn ----------
  /** Zeigeruhr: 0 bis max über 270 Grad. id = Zeiger */
  const uhrblatt = (x, y, r, max, n, id, ein) => `${disc(x, y, r, '#1d2326', 2)}${disc(x, y, r - 6, '#f4f5ef', 1)}${wieder(n + 1, (i) => { const a = (-135 + i / n * 270) / 57.296, s = Math.sin(a), k = -Math.cos(a); return L(`M${f1(x + s * (r - 9))} ${f1(y + k * (r - 9))}L${f1(x + s * (r - 19))} ${f1(y + k * (r - 19))}`, O, 2.4) + tx(f1(x + s * (r - 31)), f1(y + k * (r - 31) + 5), String(max / n * i), 14, O); })}${tx(x, y + r * .5, ein, 14, '#59646a')}<g id="${id}" transform="translate(${x} ${y})"><path d="M-3.500 10L0 ${-(r - 16)}L3.500 10Z" fill="${ROT}"/></g>${disc(x, y, 7, '#59646a')}`;
  function druckhahn(o) {
    const w = Lenkhilfe.werte(o.j), U = [86, 114], wert = [null, null, null, null], NAME = ['gerade', 'links', 'rechts', 'Hahn zu']; let halt = 0, bar = 0, ruhe = 0, heiss = 0, gas = false, gesperrt = false, frage = false, f = 0;
    const [d0, dl, dr, dz] = w.druck, soll = dz < 85 ? (w.motor === 'gas' ? 'gas' : 'pumpe') : Math.min(dl, dr) < 85 ? 'getriebe' : d0 > 12 ? 'stau' : 'gut', ziel = () => (gas && w.motor === 'gas' ? [5, 97, 98, 99][halt] : w.druck[halt]);
    const svg = rahmen('druckhahn', { neu: 1, ...o, text: 'Der Hahn sitzt zwischen Pumpe und Lenkgetriebe. Halte die Lenkung ganz links, dann ganz rechts, und dreh zum Schluss den Hahn zu. Nie länger als fünf Sekunden, sonst kocht das Öl.' },
      `${grundbild(GRUND)}${uhrblatt(...U, 78, 150, 6, 'dn', 'bar')}${box(178, 26, 114, 108, 7, SCHIRM)}${NAME.map((n, i) => tx(187, 48 + i * 25, n, 16, MATT, 'start') + tx(283, 48 + i * 25, '–', 19, HELL, 'end', `id="dw${i}"`)).join('')}${L('M176 176H296', O, 15)}${L('M176 176H296', '#aab3b7', 11)}${tx(186, 206, 'Pumpe', 13, HELL)}${tx(276, 206, 'Lenkung', 13, HELL)}${box(218, 160, 32, 32, 6, KUPFER)}<g id="dh" transform="translate(234 176) rotate(90)">${box(-6, -30, 12, 36, 4, ROT)}${disc(0, 0, 7, '#8d979b')}</g>`,
      `${reihe(taste('Links<small>halten</small>', 'gl'), taste('Rechts<small>halten</small>', 'gr'), taste('Hahn<small>zuhalten</small>', 'gz'), taste('Gas<small>geben</small>', 'gg', 'hell'))}${PLATZ}`, '0 0 300 214');
    const setz = (n) => { halt = n; ruhe = 0; heiss = 0; at('#dh', { transform: `translate(234 176) rotate(${n === 3 ? 0 : 90})` }); }; ['gl', 'gr', 'gz'].forEach((id, i) => halten($(`#${id}`), () => { if (vorbei() || gesperrt || halt === i + 1) return; setz(i + 1); Ton.klick(); }, () => { gesperrt = false; setz(0); }));
    $('#gg').onclick = () => { if (vorbei()) return; gas = !gas; ruhe = 0; $('#gg').innerHTML = `Gas<small>${gas ? 'weg' : 'geben'}</small>`; Ton.surr(); };
    takt(svg, (dt) => {
      if (vorbei()) return false; const z = ziel(); bar += (z - bar) * Math.min(1, dt * 5); at('#dn', { transform: `translate(${U}) rotate(${f1(-135 + bar / 150 * 270 + (halt ? Math.sin(performance.now() / 45) * .6 : 0))})` }); if (Math.random() < dt * (gas ? 15 : 7)) Ton.tack(.07);
      if (Math.abs(bar - z) < 1.5) { ruhe += dt; if (ruhe > .7 && wert[halt] !== z) { wert[halt] = z; zeig(`dw${halt}`, String(z), GELB); Ton.raste(); if (wert.every((x) => x !== null) && !frage) fragen(); } }
      if (halt) { heiss += dt; if (heiss > 3 && Math.random() < dt * 5) Ton.pfeif(520, .16, .012); if (heiss > 5) { f++; gesperrt = true; setz(0); Ton.nein(); brumm(70); sag('Zu lang! Das Öl hat keinen Ausweg und wird in Sekunden kochend heiß. Lass los.', 'rot'); } } return true;
    });
    const fragen = () => { frage = true; sag('Alle vier Werte stehen da. Wo fehlt es?', 'gut'); $('#la').innerHTML = drei([['gut', 'Alles gut'], ['pumpe', 'Pumpe'], ['getriebe', 'Lenkung'], ['gas', 'Mit Gas'], ['stau', 'Rücklauf']]); waehlt((q) => { if (q !== soll) { f++; return falsch('Ist der Hahn zu, arbeitet die Pumpe allein. Vergleich diesen Wert mit den anderen dreien.'); } fertig(o, f); }); };
  }

  // ---------- Strom, Spannung und Masse, während jemand lenkt ----------
  function lenkstrom(o) {
    const w = Lenkhilfe.werte(o.j), SOLL = [['A', 'Zange'], ['V', 'Stecker'], ['V', 'Masse']], ZIEL = [null, [222, 72], [70, 178]], wert = [[0, 0], [w.volt + .1, w.volt], [.01, w.masse]], start = [[154, 158], [150, 176], [150, 176]], notiz = [null, null, null]; let nr = 0, pos = start[0].slice(), sitzt = '', lenkt = false, v = 0, ruhe = 0, frage = false, f = 0, packt = false;
    wert[0] = w.strom; const soll = w.masse > .2 ? 'masse' : w.volt < 12 ? 'volt' : w.strom[1] > 62 ? 'viel' : w.strom[1] < 35 ? 'wenig' : 'gut', zange = `<g id="sz">${P('M-24 6A24 24 0 0 1 24 6L15 6A15 15 0 0 0 -15 6Z', '#e2b33a')}${P('M-24 8A24 24 0 0 0 24 8L15 8A15 15 0 0 1 -15 8Z', '#c9992a')}${box(-10, 30, 20, 44, 5, '#c23a2d')}</g>`, spitze = `<g id="ss" opacity="0">${L('M0 0V12', '#c3cbce', 4)}${P('M-5 12H5L7 44H-7Z', ROT)}${L('M0 44Q6 70 60 60', ROT, 4)}</g>`;
    const svg = rahmen('lenkstrom', { neu: 1, ...o, text: 'Zuerst der Strom: Schieb die Zange über ein Kabel der Lenkhilfe und halte dann „Lenken“.' },
      `${grundbild(GRUND)}${box(-20, 34, 46, 72, 5, KUNST)}${tx(14, 64, '+', 22, '#ff9d8a')}${hose('M26 58H206', 13, '#a33026')}${hose('M206 104H92Q70 104 70 126V170', 13, '#6b4a2c')}${box(204, 40, 66, 82, 7, KUNST)}${disc(222, 58, 7, KUPFER)}${disc(222, 104, 7, KUPFER)}${tx(250, 84, 'Hilfe', 14, HELL)}${P('M-40 160H128V230H-40Z', '#7d8a72', 1.6)}${disc(70, 178, 13, KUPFER)}${disc(70, 178, 7, '#8d979b')}${tx(100, 200, 'Blech', 13, O)}
        ${box(194, 132, 98, 80, 8, '#e2b33a')}${anzeige(200, 138, 86, 'sv', '0,0', 34, 22)}${SOLL.map(([e, n], i) => tx(200 + i * 43, 188, n, 11, O, i > 1 ? 'end' : i ? 'middle' : 'start') + tx(200 + i * 43, 205, '–', 15, O, i > 1 ? 'end' : i ? 'middle' : 'start', `id="sw${i}"`)).join('')}${zange}${spitze}`,
      `${reihe(taste('Lenken<small>halten</small>', 'gk'))}${PLATZ}`);
    const mal = () => { at('#sz', { transform: `translate(${f1(pos[0])} ${f1(pos[1])})`, opacity: nr ? 0 : 1 }); at('#ss', { transform: `translate(${f1(pos[0])} ${f1(pos[1])})`, opacity: nr ? 1 : 0 }); }; mal();
    const einrasten = () => {
      if (nr) { const [x, y] = ZIEL[nr][0] === 222 ? [222, 58] : ZIEL[nr]; if (Math.hypot(pos[0] - x, pos[1] - y) < 20) { pos = [x, y]; sitzt = 'ja'; Ton.klick(); } return; }
      const x = pos[0], y = pos[1] + 7; if (x > 34 && x < 196) { if (Math.abs(y - 58) < 13) { sitzt = 'ja'; pos[1] = 51; } else if (Math.abs(y - 104) < 13 && x > 96) { sitzt = 'ja'; pos[1] = 97; } else if (y > 58 && y < 104) sitzt = 'beide'; } if (sitzt) Ton.klack();
    };
    finger(svg, { ab: (p) => { packt = !vorbei() && !frage && Math.hypot(p[0] - pos[0], p[1] - pos[1] - (nr ? 26 : 30)) < 48; if (packt) sitzt = ''; }, zug: (p, d) => { if (!packt) return; pos = [enge(pos[0] + d[0], 12, 288), enge(pos[1] + d[1], 26, 196)]; mal(); }, auf: () => { if (packt) { packt = false; einrasten(); mal(); } } });
    halten($('#gk'), () => { lenkt = !vorbei(); }, () => { lenkt = false; ruhe = 0; });
    takt(svg, (dt) => {
      if (vorbei()) return false; if (frage) return true; const z = !sitzt ? 0 : sitzt === 'beide' ? 0 : wert[nr][+lenkt]; v += (z - v) * Math.min(1, dt * 7); zeig('sv', `${komma(v, nr === 2 ? 2 : nr ? 1 : 0)} ${SOLL[nr][0]}`); if (lenkt && Math.random() < dt * 6) Ton.knarz();
      if (lenkt && !sitzt) { ruhe += dt; if (ruhe > .8) { ruhe = -9; sag(nr ? 'Die rote Spitze berührt noch nichts.' : 'Die Zange ist noch um kein Kabel herum.', 'rot'); } } else if (lenkt && Math.abs(v - z) < .5) {
        ruhe += dt; if (ruhe > .7) {
          if (sitzt === 'beide') { ruhe = -9; f++; Ton.nein(); return sag('Null Ampere? Die Zange umfasst beide Kabel. Was hineinfließt, fließt auch heraus, und beides hebt sich auf.', 'rot') || true; }
          notiz[nr] = z; zeig(`sw${nr}`, `${komma(z, nr === 2 && z < 1 ? 2 : nr ? 1 : 0)} ${SOLL[nr][0]}`); Ton.raste(); nr++; ruhe = -.6; if (nr > 2) { fragen(); return true; } pos = start[nr].slice(); sitzt = ''; v = 0; mal(); sag(nr === 1 ? 'Notiert. Jetzt die Spannung: Halte die rote Spitze oben an den Stecker.' : 'Notiert. Jetzt die Masse: Halte die rote Spitze an die Schraube im Blech. Was hier hängen bleibt, fehlt der Hilfe.', 'gut');
        }
      } return true;
    });
    const fragen = () => { frage = true; sag('Drei Werte. Was fällt auf?', 'gut'); $('#gk').parentElement.style.display = 'none'; $('#la').innerHTML = drei([['gut', 'Alles passt'], ['volt', 'Zu wenig Volt'], ['masse', 'Masse schlecht'], ['wenig', 'Zu wenig Ampere'], ['viel', 'Zu viel Ampere']]); waehlt((q) => { if (q !== soll) { f++; return falsch('Am Stecker sollen über 12 Volt ankommen, an der Masse höchstens 0,2 hängen bleiben. Beim Lenken fließen 40 bis 60 Ampere.'); } fertig(o, f); }); };
  }

  // ---------- Werte mitlesen: Hände weg vom Lenkrad ----------
  function lenkdaten(o) {
    const { j, c } = o, w = Lenkhilfe.werte(j), M = [150, 172]; if (w.stumm) return schweigt(o, 'lenkdaten', 'Lenkhilfe', () => fertig(o, 0)); const X0 = 186, B = 84, sah = [0, 0]; let frei = 0, frage = false, f = 0;
    const zeile = (y, name, id, e) => `${tx(18, y + 6, name, 16, MATT, 'start')}${box(X0 - B, y - 9, 2 * B, 18, 3, '#1b3a30')}<rect id="${id}" x="${X0}" y="${y - 8}" width="0" height="16" fill="${GELB}"/>${L(`M${X0} ${y - 14}V${y + 14}`, '#fff', 2)}${tx(X0 + B, y - 14, '', 14, HELL, 'end', `id="${id}z"`)}`;
    const svg = rahmen('lenkdaten', { neu: 1, ...o, text: 'Die Räder stehen gerade. Dreh das Lenkrad kurz nach links und nach rechts und schau, ob beide Balken mitgehen. Dann lass es ganz los.' },
      `${Spurbild.cockpit}${box(6, 22, 288, 92, 8, SCHIRM)}${zeile(52, 'Moment', 'lm', 'Nm')}${zeile(94, 'Winkel', 'lg', '°')}<g>${radbild(c, j, .86)}</g>`, PLATZ);
    const lenk = zugrad(svg, { M, gross: .86, steif: .5, weit: 120, kraft: () => 14, frei: () => !frage, dreht: (d) => { sah[+(d > 0)] = Math.min(1, sah[+(d > 0)] + Math.abs(d) / 25); } });
    const balkenauf = (id, v, max, t) => { const x = enge(v / max, -1, 1) * B; at(`#${id}`, { x: f1(Math.min(X0, X0 + x)), width: f1(Math.abs(x)) }); zeig(`${id}z`, t); };
    takt(svg, (dt) => {
      if (vorbei()) return false; if (!lenk.griff && lenk.griff !== 0) lenk.a += (0 - lenk.a) * Math.min(1, dt * 5); lenk.schritt(dt); const m = (lenk.griff === null ? 0 : lenk.zug / 14 * 3.2 * Math.sign(lenk.vor)) + w.moment, g = Math.round(lenk.a) + w.winkel; balkenauf('lm', m, 8, `${komma(Math.round(m * 10) / 10, 1)} Nm`); balkenauf('lg', g, 180, `${g}°`);
      if (sah[0] >= 1 && sah[1] >= 1 && !frage) { if (lenk.griff === null) { frei += dt; if (frei > 1.8) { frage = true; const soll = w.moment ? 'moment' : w.winkel ? 'winkel' : 'gut'; sag('Niemand berührt das Lenkrad. Was steht da?', 'gut'); $('#la').innerHTML = drei([['gut', 'Beide auf null'], ['moment', 'Moment daneben'], ['winkel', 'Winkel daneben']]); waehlt((q) => { if (q !== soll) { f++; return falsch('Schau, welcher Balken jetzt nicht auf der weißen Linie endet.'); } fertig(o, f); }); } } else { frei = 0; if (!lenk.gesagt) { lenk.gesagt = 1; sag('Beide Balken gehen mit. Jetzt loslassen.'); } } } return true;
    });
  }

  // ---------- Arbeit: auffüllen und die Luft hinauslenken ----------
  /** Aufruf aus handgriffe.js. fertig(liter, '' | 'wenig' | 'viel' | 'luft') */
  function lenkluft({ st, soll, car }, fertig) {
    const farbe = st === 'chf' ? 'gruen' : 'rot', M = [214, 124], W = 200, MAX = .72, MIN = .42, Y = (n) => 196 - n * 140, da = Spiel.G.stoff[st]; let v = 0, kreis = .15, luft = .5, an = false, a = 0, hub = 0, giesst = false, schaum = 0, uhr = 0, f = 0, steigt = 0, zu = false, sagte = '';
    const o = { titel: 'Lenkhilfe auffüllen und entlüften', text: 'Das Auto steht mit den Vorderrädern in der Luft. Füll bis MAX und lenk mit dem Finger von Anschlag zu Anschlag, zuerst bei stehendem Motor. Der Stand sinkt dabei, also immer wieder nachfüllen.', neu: 1, ab: () => {}, fertig() {} };
    const svg = rahmen('lenkluft', o, `${Spurbild.cockpit}${P('M50 34H98V48Q128 52 128 70V184Q128 202 110 202H38Q20 202 20 184V70Q20 52 50 48Z', '#e6eadf')}<clipPath id="ec"><path d="M50 48H98Q124 54 124 72V184Q124 198 110 198H38Q24 198 24 184V72Q24 54 50 48Z"/></clipPath><g clip-path="url(#ec)"><rect id="eo" x="20" y="196" width="110" height="180" fill="${FARBE[farbe]}" opacity=".85"/><rect id="es" x="20" y="196" width="110" height="180" fill="${SCHAUM[farbe]}" opacity="0"/><g id="eb"></g></g><path id="eg" d="M74 -10V196" stroke="${FARBE[farbe]}" stroke-width="7" stroke-linecap="round" opacity="0"/>${L(`M108 ${Y(MAX)}h18M108 ${Y(MIN)}h18`, O, 2.4)}${tx(104, Y(MAX) + 5, 'MAX', 14, O, 'end')}${tx(104, Y(MIN) + 5, 'MIN', 14, O, 'end')}<g id="lw">${Spurbild.rad(car, null, 0, 0, 0, 1.08)}</g>${tx(214, 212, 'Motor steht', 14, HELL, 'middle', 'id="em"')}`,
      `${reihe(taste('Nachfüllen<small>halten</small>', 'gn'), taste('Motor starten', 'gm', 'hell'))}${reihe(taste('Deckel zu', 'gk'))}`);
    const wort = (t, art) => { if (t !== sagte) { sagte = t; sag(t, art); } }, blasen = () => Math.round(luft * (an || hub > 0 ? 16 : 5));
    const lenk = (grad) => {
      const w = Math.abs(grad); kreis = Math.min(1, kreis + w / 1500); if (kreis < 1) v -= w / 2600; hub = .4; if (v <= .04) { v = Math.max(0, v); if (luft < .9) { luft = Math.min(1, luft + .25); f++; Ton.blubb(); brumm(50); wort('Es schlürft! Der Behälter war leer, jetzt ist wieder Luft im Kreis.', 'rot'); } return; }
      luft = Math.max(an ? 0 : .32, luft - w / (an ? 1500 : 5200)); if (Math.random() < w * luft / 90) Ton.blubb();
    };
    const dreher = kreisen((g) => { if (zu) return; const neu = enge(a + g * 1.7, -W, W), weg = neu - a; a = neu; if (weg) lenk(weg); else if (Math.random() < .1) Ton.klong(); });
    finger(svg, { ab: dreher.ab, zug: dreher.zug }); halten($('#gn'), (dt) => { if (zu) return; giesst = true; v = Math.min(1, v + dt * .3); if (Math.random() < dt * 8) Ton.blubb(); }, () => { giesst = false; });
    takt(svg, (dt) => {
      if (vorbei() || zu) return false; uhr += dt; hub = Math.max(0, hub - dt); if (an) { if (kreis < 1) { const n = Math.min(1 - kreis, dt * .5); kreis += n; v = Math.max(0, v - n * .55); } if (Math.random() < dt * 7) Ton.tack(.06); steigt = Math.max(0, steigt - dt * .3); } else steigt = Math.min(luft * .1, steigt + dt * .07);
      const y = Y(v + steigt) + (an ? Math.sin(uhr * 14) * .6 : 0); schaum += ((an ? luft : luft * .45) - schaum) * Math.min(1, dt * 2); at('#eo', { y: f1(y) }); at('#es', { y: f1(y), opacity: f1(Math.min(.8, schaum)) }); at('#eg', { opacity: giesst ? 1 : 0, d: `M74 -10V${f1(y + 3)}` }); at('#lw', { transform: `translate(${M}) rotate(${f1(a)})` });
      $('#eb').innerHTML = wieder(blasen(), (i) => { const q = (uhr * (.5 + (i % 5) * .13) + i * .37) % 1; return `<circle cx="${30 + (i * 41) % 90}" cy="${f1(196 - q * Math.max(0, 196 - y))}" r="${f1(2 + (i % 3) * 1.2)}" fill="#fff" opacity=".8"/>`; }); return true;
    });
    $('#gm').onclick = () => {
      if (zu) return; an = !an; $('#gm').textContent = an ? 'Motor abstellen' : 'Motor starten'; zeig('em', an ? 'Motor läuft' : 'Motor steht'); if (!an) { Ton.klack(); return wort(luft > .12 ? 'Er steht. Schau auf den Stand: Er steigt, also dehnt sich drinnen noch Luft aus.' : 'Er steht, und der Stand rührt sich kaum.', luft > .12 ? '' : 'gut'); } Ton.surr();
      if (kreis < .75) { luft = Math.min(1, luft + .4); f++; Ton.nein(); return wort('Die Pumpe hatte noch kaum Öl und schlägt es zu Schaum. Jetzt dauert es länger.', 'rot'); } wort('Lenk weiter von Anschlag zu Anschlag, bis keine Blasen mehr aufsteigen.');
    };
    $('#gk').onclick = () => {
      if (zu) return; if (an) return falsch('Zuerst den Motor abstellen. Nur dann zeigt der Stand, ob noch Luft drin ist.'); if (kreis < .6) return falsch('Da fehlt noch viel. Beim Lenken sinkt der Stand noch immer.');
      zu = true; const fehl = luft > .12 ? 'luft' : v < MIN - .03 ? 'wenig' : v > MAX + .06 ? 'viel' : ''; o.fertig = () => fertig(Math.min(da, soll), fehl);
      Griff.schluss(fehl ? 2 : 0, { luft: 'Da steckt noch Luft drin. Beim Lenken wird es heulen.', wenig: 'Der Stand liegt unter MIN.', viel: 'Zu voll. Warm geworden drückt es aus dem Deckel.' }[fehl] || 'Keine Blase mehr, und der Stand liegt zwischen den Strichen.');
    };
  }

  // ---------- Arbeit: vier Teflonringe auf den Drehschieber ----------
  function teflonring(o) {
    const NUT = [62, 96, 130, 164], Y = 112, hoch = (x) => (x > 268 ? 14 : x > 196 ? 14 + (268 - x) / 72 * 24 : 38); let n = 0, x = 284, packt = false, tempo = 0, zeit = 0, phase = 0, hx = 316, dreht = 0, f = 0;
    const ring4 = (q, h, id, farbe = '#e9e2cf') => `<g${id ? ` id="${id}"` : ''} transform="translate(${q} ${Y})"><ellipse rx="5" ry="${h}" fill="none" stroke="${O}" stroke-width="7"/><ellipse rx="5" ry="${h}" fill="none" stroke="${farbe}" stroke-width="4"/></g>`;
    const svg = rahmen('teflonring', { ...o, titel: 'Teflonringe aufziehen', text: 'Schieb jeden Ring mit dem Finger langsam über den Kegel. Er wird dabei weit, und zu schnell gezogen reißt er. In seiner Nut lässt du ihn los. Den Anfang macht die hinterste.' },
      `${grundbild('#a87d4c')}${L('M-40 40H340M-40 176H340', '#946c40', 2)}${box(-20, Y - 24, 60, 48, 4, '#8d979b')}${box(36, Y - 38, 160, 76, 4, STAHL)}${NUT.map((q) => box(q - 5, Y - 36, 10, 72, 1, '#6b767a')).join('')}${P(`M196 ${Y - 38}L268 ${Y - 14}H292V${Y + 14}H268L196 ${Y + 38}Z`, '#7fa8c4')}${tx(238, Y + 5, 'Kegel', 14, O)}<g id="tn"></g><g id="tr">${ring4(0, 14, 'tq')}</g><g id="th" opacity="0">${box(0, Y - 46, 96, 92, 6, '#c9a24a')}${box(-8, Y - 50, 14, 100, 4, '#b08d3c')}${wieder(5, (i) => L(`M${22 + i * 16} ${Y - 40}v80`, '#8f7230', 2))}${tx(50, Y + 6, 'Hülse', 16, O)}</g>${balken}`);
    const male = () => { at('#tr', { opacity: phase ? 0 : 1 }); const h = hoch(x); $('#tr').innerHTML = phase ? '' : `<g transform="translate(${f1(x)} 0)">${ring4(0, h + 2)}</g>`; $('#tn').innerHTML = NUT.slice(0, n).map((q) => ring4(q, phase > 1 ? 37 : 43, '', phase > 1 ? '#efe9d8' : '#e9e2cf')).join(''); at('#th', { opacity: phase === 1 ? 1 : 0, transform: `translate(${f1(hx)} 0) rotate(${f1(Math.sin(dreht) * 1.5)} 48 ${Y})` }); fort(phase ? .7 + enge((316 - hx) / 290, 0, 1) * .3 : n * .175); }; male();
    finger(svg, {
      ab: (p) => { packt = !vorbei() && (phase ? p[0] > hx - 26 : Math.abs(p[0] - x) < 34) && Math.abs(p[1] - Y) < 80; tempo = 0; },
      zug: (p, d) => {
        if (!packt || vorbei()) return; tempo = Math.max(0, tempo * .7 - d[0]);
        if (phase === 1) { hx = enge(hx + d[0], 26, 316); dreht += Math.abs(d[1]) * .06; if (Math.random() < .1) Ton.wisch(); if (tempo > 60) { packt = false; hx = Math.min(316, hx + 70); f++; Ton.nein(); brumm(40); return sag('Zu schnell! Die Hülse schert dir den Ring ab. Langsam, und dabei ein wenig drehen.', 'rot'); } male(); if (hx <= 27) { phase = 2; packt = false; male(); Ton.klack(); ende(f, 'Alle vier Ringe liegen eng an und stehen nicht mehr über. So reißt sie beim Zusammenbauen nichts ab.'); } return; }
        const auf = x > 196 && x < 268; x = enge(x + d[0], NUT[n] - 4, 290); if (auf && tempo > 34) { packt = false; x = 284; f++; Ton.nein(); brumm(60); male(); return sag('Gerissen! Teflon braucht Zeit, bis es sich dehnt. Nimm einen neuen Ring und zieh langsamer.', 'rot'); } if (Math.random() < .08) Ton.wisch(); male();
      },
      auf: () => {
        if (!packt || phase) { packt = false; return; } packt = false; if (x > 200) { x = 284; return male(); } if (Math.abs(x - NUT[n]) > 9) { const q = NUT.findIndex((z) => Math.abs(z - x) < 9); if (q > n) { f++; Ton.nein(); sag('Diese Nut ist noch nicht dran. Über einen Ring, der schon sitzt, kommst du mit dem nächsten nicht mehr drüber.', 'rot'); } return; }
        n++; x = 284; Ton.klack(); if (n > 3) { phase = 1; sag('Alle vier sitzen, aber sie sind noch zu weit. Schieb die Hülse langsam darüber, sie drückt sie in ihre Nuten.', 'gut'); } else sag(`${n} von 4. Der nächste kommt gleich daneben.`, 'gut'); male();
      },
    });
  }

  // ---------- Arbeit: Kolben vom Stromregelventil polieren ----------
  function kolbenputz(o) {
    const RAU = [[112, .9], [150, 1], [186, .8]], rest = RAU.map(() => 1), Y = 108; let roll = 0, laengs = 0, f = 0, phase = 0, faellt = 0, xx = 0;
    const kolben = (h) => `${box(84, Y - 26, 132, 52, 3, STAHL)}${[104, 136, 168, 200].map((x) => box(x - 4, Y - 26, 8, 52, 0, '#69757b')).join('')}${box(66, Y - 12, 20, 24, 3, STAHL)}${h}`;
    const svg = rahmen('kolbenputz', { ...o, titel: 'Ventilkolben polieren', text: 'Leg feines Nassschleifpapier um den Kolben und reib mit dem Finger auf und ab, also rundherum. Nie der Länge nach: In solchen Kratzern läuft das Öl vorbei. Dann lass ihn zur Probe in die Bohrung fallen.' },
      `${grundbild('#a87d4c')}${L('M-40 40H340M-40 176H340', '#946c40', 2)}<g id="kk">${kolben('')}<g id="kf"></g><g id="kp" opacity="0">${box(-20, -36, 40, 72, 3, '#59646a')}${L('M-14 -30v60M0 -30v60M14 -30v60', '#7d898e', 1.4)}</g></g><g id="kb" opacity="0">${box(96, 20, 108, 196, 6, GUSS)}${box(122, 14, 56, 180, 2, '#23282b')}<g id="kd" transform="translate(0 -40)">${box(126, 40, 48, 104, 3, STAHL)}${[56, 82, 108, 134].map((y) => box(126, y - 4, 48, 7, 0, '#69757b')).join('')}</g></g>${balken}`,
      reihe(taste('Probe: fallen lassen', 'gk')));
    const mal = () => { $('#kf').innerHTML = RAU.map(([x], i) => (rest[i] > .02 ? wieder(4, (q) => { const y = Y - 22 + ((roll * .7 + q * 13 + i * 7) % 46 + 46) % 46; return L(`M${x - 7 + q * 3} ${f1(y)}l${5 + q} 3`, '#4a2f1f', f1(1 + rest[i] * 2.4), f1(rest[i])); }) : '')).join(''); fort(1 - rest.reduce((a, b) => a + b, 0) / 3); }; mal();
    const reib = (p, d) => { if (phase || vorbei() || Math.abs(p[1] - Y) > 70) return; at('#kp', { opacity: .92, transform: `translate(${f1(enge(p[0], 96, 206))} ${Y})` }); roll += d[1]; xx += Math.hypot(...d); if (xx > 30) { xx = 0; Ton.wisch(); } RAU.forEach(([x, q], i) => { if (Math.abs(x - p[0]) < 24) rest[i] = Math.max(0, rest[i] - Math.abs(d[1]) / 260 / q); }); laengs = Math.max(0, laengs + Math.abs(d[0]) - Math.abs(d[1]) * 1.2 - .3); if (laengs > 70) { laengs = 0; f++; Ton.nein(); brumm(50); sag('Nicht der Länge nach! Immer rundherum.', 'rot'); } mal(); };
    finger(svg, { ab: (p) => reib(p, [0, 0]), zug: reib, auf: () => at('#kp', { opacity: 0 }) });
    takt(svg, (dt) => {
      if (vorbei()) return false; if (!phase) return true; const hakt = rest.reduce((a, b) => a + b, 0) / 3 > .06, ziel = hakt ? 24 : 72; faellt = Math.min(ziel, faellt + dt * (hakt ? 90 : 60)); at('#kd', { transform: `translate(0 ${f1(-40 + faellt)})` }); if (faellt < ziel) return true;
      if (!hakt) { Ton.klack(); ende(f, 'Er gleitet von selbst bis ganz hinunter, ohne dass man drückt.'); return false; }
      phase = 0; Ton.klong(); sag('Er bleibt hängen. Da ist noch etwas rau.', 'rot'); setTimeout(() => { if (vorbei()) return; at('#kb', { opacity: 0 }); at('#kk', { opacity: 1 }); $('#gk').disabled = false; }, 700); return true;
    });
    $('#gk').onclick = () => { if (vorbei() || phase) return; $('#gk').disabled = true; phase = 1; faellt = 0; at('#kd', { transform: 'translate(0 -40)' }); at('#kb', { opacity: 1 }); at('#kk', { opacity: 0 }); Ton.wisch(); };
  }

  // ---------- Arbeit: der Lenkhilfe die Mitte und beide Anschläge zeigen ----------
  function lenklern(o) {
    const { j, c } = o, M = [150, 158], W = 210, ZIEL = [['Mitte', 0], ['Ganz links', -W], ['Ganz rechts', W], ['Zurück zur Mitte', 0]]; let nr = 0, f = 0;
    const svg = rahmen('lenklern', { ...o, titel: 'Lenkhilfe anlernen', text: 'Der Tester fragt vier Stellungen ab. Stell das Lenkrad genau so hin und drück „Merken“. Ganz am Anschlag heißt: Es geht wirklich nicht mehr weiter.' },
      `${Spurbild.cockpit}${box(6, 20, 288, 62, 8, SCHIRM)}${ZIEL.map(([t], i) => `<g id="z${i}" transform="translate(${20 + (i % 2) * 142} ${43 + (i > 1) * 26})">${disc(0, -5, 7, '#1b3a30')}${tx(14, 0, t, 15, MATT, 'start')}</g>`).join('')}${radbild(c, j, 1)}${P('M144 84H156L150 94Z', ROT)}`, reihe(taste('Merken', 'gk')));
    const lenk = zugrad(svg, { M, gross: 1, steif: .7, weit: W, kraft: () => 9 }), zeile = () => ZIEL.forEach((z, i) => { $(`#z${i}`).querySelector('circle').setAttribute('fill', i < nr ? LEICHT : i === nr ? GELB : '#1b3a30'); $(`#z${i}`).querySelector('text').setAttribute('fill', i === nr ? '#fff' : MATT); });
    lenk.a = (Math.random() < .5 ? -1 : 1) * (14 + Math.random() * 14); lenk.mal(); zeile(); takt(svg, (dt) => { if (vorbei()) return false; lenk.schritt(dt); return true; });
    $('#gk').onclick = () => {
      if (vorbei()) return; const z = ZIEL[nr][1], ab = Math.abs(lenk.a - z); if (ab > (z ? .5 : 4)) { f++; brumm(40); return falsch(z ? 'Das ist noch nicht der Anschlag. Dreh weiter, bis es ansteht.' : 'Noch nicht gerade. Die Speichen sollen waagrecht stehen.'); }
      nr++; Ton.klick(); zeile(); if (nr > 3) return ende(f, 'Gelernt. Das Lenkrad im Tacho ist ausgegangen.'); sag(`Gemerkt. Jetzt: ${ZIEL[nr][0]}.`, 'gut');
    };
  }

  // ---------- Welches Teil welches Spiel bekommt ----------
  const passen = (punkte, titel, text, gut) => ['passen', { punkte, titel, text, gut }], folge = (stelle, titel, text, gut, schritte, nein) => ['folge', { stelle, vb: '0 0 300 128', titel, text, gut, schritte, nein }], BRAUN = ['#8a5a36', '#a5673c', '#6e3b1e'], GRUENSPAN = ['#5f8f78', '#6fae8c', '#3f6e56'];
  /** Schlauch auf dem Stutzen: l und r = wie oft links und rechts gedreht wurde */
  const klebt = (l, r) => `${box(110, 150, 80, 80, 6, '#cfd6cc')}${box(128, 96, 44, 60, 4, '#cfd6cc')}${box(122, 104, 56, 9, 3, '#dfe5de')}<g transform="translate(0 ${f1(-(l + r) * 3.4)}) rotate(${f1((r - l) * 7)} 150 120)">${P('M116 -40H184V132Q150 140 116 132Z', GUMMI)}${L('M130 -40V128', '#fff', 4, .14)}${box(108, 60, 84, 13, 3, '#c3cbce')}${box(190, 55, 18, 22, 3, '#8d979b')}</g>`;
  const losdrehen = (was) => ['gleich', { bild: klebt, tasten: ['↺ Links', '↻ Rechts'], titel: `${was} losdrehen`, text: 'Der Gummi klebt nach Jahren am Stutzen. Dreh ihn abwechselnd ein wenig nach links und nach rechts, bis er locker ist. Wer nur zieht, bricht den Stutzen ab.', schief: 'Nicht nur nach einer Seite, sonst reißt der Stutzen.', gut: 'Er ist locker und lässt sich abziehen.' }];
  const stecker = () => `${grundbild('#6f7a76')}${hose('M-20 112H60', 18, '#a33026')}${box(54, 54, 190, 116, 14, KUNST)}${box(74, 74, 150, 76, 8, '#171c1f')}${[116, 182].map((x) => box(x - 19, 88, 38, 48, 4, KUPFER)).join('')}`;
  const E = (c) => Lenkhilfe.epumpe(c), S = (c) => Lenkhilfe.saeule(c), MASSE = (c) => (E(c) ? [300, 178] : S(c) ? [286, 34] : [58, 52]);
  Object.assign(GRIFFPLAN, {
    'servo.stromventil': { tun: ['kolbenputz', {}] },
    'servo.saug': { raus: losdrehen('Saugschlauch'), nach: passen([[94, 142], [222, 144]], 'Schellen setzen', 'Jede Schelle gehört hinter den Wulst am Stutzen. Davor hält sie nichts, und die Pumpe saugt Luft.', 'Beide sitzen hinter dem Wulst.') },
    'servo.rueck': { raus: losdrehen('Rücklaufschlauch'), nach: (j, c) => passen(E(c) ? [[42, 72], [142, 270]] : [[58, 144], [142, 270]], 'Schellen setzen', 'Leg den Schlauch in weiten Bögen, ein Knick staut das Öl. Dann die Schellen hinter den Wulst.', 'Kein Knick, und beide Schellen sitzen.') },
    'servo.druck': { nach: folge([150, 220], 'Druckleitung anschließen', 'Hier drücken hundert bar. Tipp die Schritte in der richtigen Reihenfolge an.', 'Dicht, und die Leitung scheuert nirgends.', ['Neue Dichtringe auflegen', 'Beide Muttern mit der Hand ansetzen', 'Leitung in ihre Halter drücken', 'Festziehen und dabei gegenhalten'], ['', 'Ohne neue Dichtringe tropft es gleich wieder.', 'Zuerst müssen die Gewinde greifen.', 'Ziehst du jetzt fest, steht die Leitung unter Spannung.']) },
    'servo.rohre': { statt: passen([[218, 280], [218, 296], [296, 306], [252, 306]], 'Rohre ansetzen', 'Vier Verschraubungen, und keine darf schief hineingehen. Dreh jede mit den Fingern an, bevor ein Schlüssel hinkommt.', 'Alle vier greifen.') },
    'servo.ringe': { statt: ['teflonring', {}] },
    'servo.behaelter': { statt: (j, c) => passen(E(c) ? [[72, 92], [96, 92]] : [[66, 122], [96, 126]], 'Behälter aufsetzen', 'Zwei Stutzen, zwei Schläuche: der dicke zur Pumpe, der dünne vom Lenkgetriebe. Halt ihn gerade.', 'Er sitzt im Halter und steht gerade.') },
    'servo.epumpe': { raus: ['hammer', { punkt: [60, 176], schlaege: 3, titel: 'Gummilager lösen', text: 'Die Pumpe hängt in Gummi, damit man sie nicht summen hört. Klopf das Lager aus seinem Halter. Halten hebt den Hammer, loslassen schlägt zu.', fest: 'Zu fest! Das Gehäuse ist aus Alu.', gut: 'Los. Jetzt lässt sie sich herausnehmen.' }], statt: passen([[60, 176], [206, 172]], 'Pumpe einhängen', 'Zuerst die Gummilager, dann die Schrauben. Berührt sie irgendwo Blech, brummt das ganze Auto.', 'Sie hängt frei im Gummi.') },
    'servo.emotor': { statt: (j, c) => passen(S(c) ? [[126, 184], [178, 211]] : [[269, 250], [269, 282]], 'Motor ansetzen', 'Zwischen Motor und Getriebe sitzt ein kleiner Stern aus Gummi. Dreh die Welle ein wenig, bis seine Zähne in die Lücken rutschen.', 'Er liegt satt an, ohne dass man drücken muss.') },
    'servo.geraet': { statt: (j, c) => passen(S(c) ? [[184, 258], [276, 247]] : [[106, 242], [172, 292]], 'Steuergerät ansetzen', 'Fass die Kontakte nicht an, ein Funke vom Pullover genügt. Führ den Stecker gerade hinein.', 'Eingerastet. Jetzt muss es noch lernen, wo die Mitte ist.'), tun: ['lenklern', {}] },
    'servo.moment': { statt: (j, c) => passen(S(c) ? [[78, 138], [113, 156]] : [[92, 150], [132, 150]], 'Drehmomentsensor einsetzen', 'Stell die Räder gerade. Beide Hälften der Welle müssen genau fluchten, sonst glaubt er, es würde schon jemand lenken.', 'Sitzt genau in der Mitte.') },
    'servo.strom': { tun: ['wisch', { feld: [149, 112, 66], n: 30, farbe: GRUENSPAN, bild: stecker, titel: 'Kontakte putzen', text: 'Sprüh Kontaktreiniger hinein und bürste das Grüne weg. Durch diese zwei Kontakte fließen beim Einparken 50 Ampere.', gut: 'Beide glänzen. Ein wenig Fett hält das Wasser draußen.' }],
      statt: folge([200, 40], 'Neues Kabel verlegen', 'Tipp die Schritte in der richtigen Reihenfolge an.', 'Fest, trocken und weit weg vom Auspuff.', ['Batterie abklemmen', 'Kabel in die alten Halter legen', 'Stecker und Masse anschließen', 'Sicherung einsetzen, Batterie anklemmen'], ['', 'Noch ist überall Strom darauf.', 'Lose hängend scheuert es sich durch.', 'Steckt die Sicherung schon, funkt es beim Anschließen.']) },
    'servo.masse': { tun: (j, c) => ['wisch', { feld: [...MASSE(c), 20], n: 22, farbe: BRAUN, titel: 'Massepunkt blank machen', text: 'Rost leitet nicht. Schrubb Blech, Öse und Schraube, bis alles glänzt.', gut: 'Blank. Jetzt kommt der ganze Strom wieder zurück.' }] },
  });

  Object.assign(Griff, { anaus, fingerlenk, oelblick, wischsuche, fettprobe, druckhahn, lenkstrom, lenkdaten, lenkluft, teflonring, kolbenputz, lenklern });
})();
