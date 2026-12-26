/* Handspiele zu „Nichts kaputt“ (normal.js).
   Gespräch:  erklaeren (am Tresen: dem Kunden sagen, was das ist).
   Prüfungen: pegelblick, dampfprobe, nachfrage, wischseite, dachblick, reifenblick, standohr, lampeblick, lampewarm, lampekappe,
              umluftprobe, fensterspalt, frontpapier, drueckprobe.
   Arbeit:    kappensitz (Kappe am Scheinwerfer eindrehen), gitterfrei (Entlüftung im Kofferraum freiräumen), filzkleben (Türverkleidung ruhigstellen),
              schildfest (Hitzeblech mit großen Scheiben festschrauben).
   Welches Teil welches Spiel bekommt, steht am Ende. */
(() => {
  const { enge, brumm, takt, finger, halten, kreisen, rahmen, vorbei, sag, tx, taste, reihe, at, balken, fort, grundbild } = Griff, { box, disc, ring, P, L } = Zeichne;
  const { $, O, GELB, GRUEN, ROT, HELL, STAHL, NACHT, rnd, f1, wahl, waehlt, falsch } = Griff.helfer, { werte, PHASE, OHR, laute } = Normal, { mix } = CarArt;
  const GRUND = '#4d5654', DUNKEL = '#1f2628', KUNST = '#3a4246', GUMMI = '#2a3034', MATT = '#9fb3a6', HAUT = '#d9a77f', NEBEL = '#dfe8ea';
  const ende = (f, t) => Griff.schluss(Math.min(3, f), t), wieder = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join(''), drehe = (q, transform) => at(q, { transform }), PLATZ_UNTEN = '<div id="la" style="display:contents"></div>';
  /** Am Schluss einer Prüfung steht genau das, was auch im Prüfbericht steht */
  const befund = (o) => PROBEN[o.pid].befund(PROBEN[o.pid].mess(o.j), o.c), fertig = (o, f) => ende(f, befund(o));
  const spalten = (n, l) => wahl(l).replace('gangwahl"', `gangwahl" style="grid-template-columns:repeat(${n},1fr);grid-auto-flow:row"`);
  /** Eine Frage stellen und erst weitergehen, wenn die Antwort stimmt */
  const frag = (text, n, liste, soll, tipp, weiter, zaehl) => { sag(text, 'gut'); $('#la').innerHTML = spalten(n, liste); waehlt((q) => { if (vorbei()) return; if (q !== soll) { zaehl(); return falsch(tipp); } Ton.klack(); weiter(); }); };
  const mische = (l) => l.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  /** Dunkle Fläche mit einem Lichtfleck, den man mit dem Finger schiebt */
  const dunkel = (id, r, tief = .93) => `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="-90" cy="-90" r="${r}"><stop offset="0" stop-color="#fff3b0" stop-opacity=".12"/><stop offset=".55" stop-color="#0b0f10" stop-opacity=".15"/><stop offset="1" stop-color="#0b0f10" stop-opacity="${tief}"/></radialGradient><rect x="-40" width="440" height="230" fill="url(#${id})" pointer-events="none"/>`, licht = (id, p) => at(`#${id}`, { cx: f1(p[0]), cy: f1(p[1]) });

  // ---------- Leute am Tresen ----------
  /** Text in Zeilen von höchstens n Buchstaben */
  const zeilen = (t, n) => t.split(' ').reduce((l, w) => { const k = l.length - 1; if (l[k] && l[k].length + w.length >= n) l.push(w); else l[k] = `${l[k]} ${w}`.trim(); return l; }, ['']);
  const blase = (x, y, b, t) => { const l = zeilen(t, Math.floor(b / 7.4)), h = l.length * 17 + 15; return `${P(`M${x + 3} ${y + h * .45}l-17 13l18 5z`, '#fffef6', 2)}${box(x, y, b, h, 9, '#fffef6')}${L(`M${x + 1.500} ${f1(y + h * .45 + 2)}v13`, '#fffef6', 4)}${l.map((z, i) => tx(x + 10, y + 20 + i * 17, z, 14, O, 'start')).join('')}`; };
  const MUND = { sorge: 'M-7 14q7 -6 14 0', froh: 'M-8 10q8 9 16 0', offen: 'M-6 13h12', nun: 'M-7 13q8 -1 13 -4' };
  /** Wer da steht, hängt am Auftrag: Haut, Haare, Jacke */
  function kunde(j, x, y, miene) {
    const z = Spiel.hash(`kunde${j.id}${j.kunde}`), w = (l) => l[Math.floor(z() * l.length)], haut = w(['#e6b893', '#d39c72', '#a9724a', '#f0cbaa']), haar = /^Oma/.test(j.kunde) ? '#d5d3cc' : w(['#3b2a20', '#7a5632', '#b9b4aa', '#20242a', '#a4502c']), jacke = w(['#5f7a5c', '#8a4b3c', '#3d5f7d', '#7a6a4a', '#6b5478']);
    const kopf = w(/^(Frau|Oma|Tina|Sophie|Aylin|Notarin)/.test(j.kunde) ? ['lang', 'dutt'] : /^(Herr|Pfarrer|DJ|Milan|Tobi)/.test(j.kunde) ? ['kurz', 'glatze', 'kappe'] : ['lang', 'kurz', 'kappe']), kurz = P('M-22 -4Q-24 -27 0 -28Q24 -27 22 -4Q17 -15 0 -16Q-17 -15 -22 -4Z', haar, 1.600);
    return `<g transform="translate(${x} ${y})">${kopf === 'lang' ? P('M-25 24Q-31 -30 0 -31Q31 -30 25 24Z', haar, 1.600) : kopf === 'dutt' ? disc(0, -31, 9, haar, 1.600) : ''}${P('M-40 74Q-40 36 -14 32H14Q40 36 40 74Z', jacke, 2)}${box(-8, 18, 16, 18, 4, mix(haut, '#000000', .12), 0)}${P('M-21 -4Q-21 -24 0 -24Q21 -24 21 -4Q21 24 0 26Q-21 24 -21 -4Z', haut, 1.800)}${kopf === 'glatze' ? P('M-22 4q-4 -12 1 -16l4 8zM22 4q4 -12 -1 -16l-4 8z', haar, 1.200) : kurz}${kopf === 'kappe' ? P('M-23 -9Q-24 -30 0 -30Q24 -30 23 -9H36Q34 -4 22 -5H-23Z', '#3d5f7d', 1.600) : ''}
      ${disc(-8, -1, 2.400, O, 0)}${disc(8, -1, 2.400, O, 0)}${L(miene === 'sorge' ? 'M-13 -7l8 -3M13 -7l-8 -3' : miene === 'nun' ? 'M-13 -8h8M13 -11l-8 2' : 'M-13 -8q4 -3 8 0M13 -8q-4 -3 -8 0', O, 1.800)}${L(MUND[miene], O, 2)}</g>`;
  }
  const tresen = (inhalt) => `<rect width="300" height="150" fill="#cdd6cb"/><rect y="0" width="300" height="10" fill="#46604a"/>${inhalt}${box(-10, 128, 320, 30, 0, '#8a6a45')}${L('M0 129H300', '#c49a6a', 3, .8)}`;

  /** Dem Kunden sagen, was das ist. Der erste Satz stimmt. Ob das Auto wirklich gesund ist, zeigt nur die Miene bei der richtigen Antwort. */
  function erklaeren(o) {
    const gesund = !!(FEHLER[Spiel.probleme(o.j)[0].fehler] || {}).gesund, bild = (miene, t) => tresen(kunde(o.j, 48, 58, miene) + blase(100, 16, 190, t));
    rahmen('erklaeren', { neu: 1, ...o, text: `${o.j.kunde} steht am Tresen und schaut dich an. Was sagst du?` }, `<g id="er">${bild('sorge', '„Ja, und was ist das jetzt?“')}</g>`, spalten(1, mische(o.saetze.map((t, i) => [i, t]))).replace('gangwahl"', 'gangwahl saetze"'), '0 0 300 150');
    let da = false;
    waehlt((q) => {
      if (da) return; da = true; const gut = gesund && q === '0', t = gut ? '„Ach so! Na, da bin ich aber froh.“' : '„Hm. Na, wenn Sie das sagen …“'; document.querySelectorAll('.gangwahl [data-r]').forEach((b) => { b.disabled = b.dataset.r !== q; });
      $('#er').innerHTML = bild(gut ? 'froh' : 'nun', t); (gut ? Ton.fertig : Ton.klack)(); ende(gut ? 0 : 1, gut ? 'Sie glauben dir und nehmen den Schlüssel.' : 'Sie nehmen den Schlüssel und gehen.');
    });
  }

  /** Der Kunde redet, und irgendwo dazwischen steckt der Satz, um den es geht */
  const GEREDE = ['„Meine Schwägerin hat ja auch so einen, aber in Rot.“', '„Der Parkplatz vor dem Amt kostet jetzt drei Euro. Drei!“', '„Kennen Sie den Franz? Der hat früher auch geschraubt.“', '„Eigentlich wollte ich ja gar kein Auto mehr.“', '„Mein Nachbar sagt, da hilft nur Vollgas.“', '„Der Hund steigt hinten nicht mehr gern ein.“', '„Haben Sie da hinten einen Kaffee?“', '„Mein Vater hat ja geglaubt, das wird nichts mit mir.“'];
  function nachfrage(o) {
    const satz = befund(o), l = mische(GEREDE).slice(0, 4); l.splice(1 + Math.floor(Math.random() * 3), 0, satz); let i = 0, t = 0, f = 0; const zeit = () => 1.500 + l[i].length * .038;
    const mal = () => { $('#nf').innerHTML = tresen(kunde(o.j, 48, 58, i % 2 ? 'offen' : 'sorge') + blase(94, 14, 198, l[i])); };
    const svg = rahmen('nachfrage', { neu: 1, ...o, text: 'Sie reden viel. Drück genau dann, wenn etwas über das Auto kommt, womit du etwas anfangen kannst.' }, '<g id="nf"></g>', reihe(taste('Das schreib ich auf')), '0 0 300 150'); mal();
    takt(svg, (dt) => { if (vorbei()) return false; t += dt; if (t > zeit()) { t = 0; i = (i + 1) % l.length; Ton.tack(.15); mal(); } return true; });
    $('#gk').onclick = () => { if (vorbei()) return; if (l[i] !== satz) { f++; return falsch('Das hilft dem Auto nicht. Hör weiter zu.'); } Ton.klack(); $('#nf').insertAdjacentHTML('beforeend', `<g transform="rotate(-4 246 120)">${box(196, 102, 96, 34, 2, '#ffe9a6')}${L('M204 114h78M204 124h52', '#7a6a4a', 2)}</g>`); fertig(o, f); };
  }

  // ---------- Kühlwasser: Lampe hinter den Behälter ----------
  function pegelblick(o) {
    const y0 = werte(o.j).pegel ? rnd(112, 128) : rnd(152, 156), TANK = 'M84 64Q84 50 98 50H128V38H172V50H202Q216 50 216 64V188Q216 202 202 202H98Q84 202 84 188Z', SAFT = '#d7779b'; let m = 72, f = 0, wer = '';
    const svg = rahmen('pegelblick', { neu: 1, ...o, text: 'Der Behälter ist milchig. Halt die Lampe mit dem Finger dahinter, dann scheint die Wasserkante durch. Schieb danach den gelben Zeiger rechts genau auf die Kante.' },
      `${grundbild('#3b4442')}<clipPath id="pt"><path d="${TANK}"/></clipPath><g clip-path="url(#pt)"><rect x="80" y="30" width="140" height="180" fill="#ebe7cf"/><rect x="80" y="${f1(y0)}" width="140" height="100" fill="${SAFT}"/><path d="M80 ${f1(y0)}H220" stroke="#8d3b5c" stroke-width="2.500"/>${wieder(3, (i) => `<path d="M${112 + i * 38} 54V204" stroke="#c9c4a8" stroke-width="3" opacity=".6"/>`)}</g>
      ${dunkel('pl', 64, .95)}<path d="${TANK}" fill="none" stroke="#7d898a" stroke-width="3"/>${box(122, 14, 56, 26, 6, '#2a3034')}${L('M132 20V34M144 20V34M156 20V34M168 20V34', '#59656a', 2)}${[[104, 'MAX'], [142, 'MIN']].map(([y, t]) => `${L(`M84 ${y}h20`, HELL, 3)}${tx(78, y + 5, t, 14, HELL, 'end')}`).join('')}
      ${L('M236 46V206', '#7d898a', 4)}<g id="pz"><path d="M84 0H224" stroke="${GELB}" stroke-width="1.500" stroke-dasharray="4 5" opacity=".7"/><path d="M226 0L244 -11H274V11H244Z" fill="${GELB}" stroke="${O}" stroke-width="2"/></g>`, reihe(taste('So hoch steht es')));
    const mal = () => drehe('#pz', `translate(0 ${f1(m)})`); mal();
    finger(svg, { ab: (p) => { wer = p[0] > 222 ? 'zeiger' : 'lampe'; if (wer === 'lampe') licht('pl', p); }, zug: (p, d) => { if (vorbei()) return; if (wer === 'zeiger') { m = enge(m + d[1], 50, 200); mal(); } else licht('pl', p); }, auf: () => { wer = ''; } });
    $('#gk').onclick = () => { if (vorbei()) return; if (Math.abs(m - y0) > 4.500) { f++; return falsch(Math.abs(m - y0) < 14 ? 'Fast. Leuchte noch einmal genau auf die Kante.' : 'Dort ist keine Kante. Such sie mit der Lampe.'); } Ton.klack(); fertig(o, f); };
  }

  // ---------- Auspuffwolke: kalt anschauen, warm fahren, wieder anschauen ----------
  function dampfprobe(o) {
    const c = o.c, w = werte(o.j).wolke, k = 250 / c.L, X = 186, Y = 148, WEG = 15; let km = 0, v = 0, an = false, frage = false, f = 0, zeit = 0, zuviel = 0; const puff = [];
    const staerke = () => (w === 'bleibt' ? .85 : w === 'dicht' ? .9 * enge(1 - km / 13, 0, 1) : .32 * enge(1 - km / 6, 0, 1));
    const svg = rahmen('dampfprobe', { neu: 1, ...o, text: 'Kalt gestartet. Schau hinten hin, dann fahr ihn 15 Kilometer warm. Halt das Gas so, dass die Nadel im grünen Feld bleibt.' },
      `<rect x="-40" width="440" height="230" fill="#b9c8cc"/><path d="M-40 118Q60 92 150 112T340 104V150H-40Z" fill="#8ea48c"/><rect x="-40" y="${Y - 4}" width="440" height="22" fill="#666f6d"/><path id="ds" d="M-60 ${Y + 8}H360" stroke="#e8ece9" stroke-width="3" stroke-dasharray="22 18"/><g id="dw"></g><g transform="translate(${f1(X - c.L * k)} ${Y}) scale(${f1(k * 100) / 100})">${CarArt.draw(c.id, Karo.auto(o.j))}</g>
      <rect x="-40" y="${Y + 18}" width="440" height="80" fill="#2a3331"/>${box(16, 178, 196, 26, 6, '#161c1d')}${box(16 + 196 * .44, 180, 196 * .24, 22, 3, GRUEN, 0)}<g id="dn">${L('M0 175V207', GELB, 4)}</g>${tx(286, 200, '0 km', 20, HELL, 'end', 'id="dk"')}`, `${reihe(taste('Gas<small>halten</small>'))}${PLATZ_UNTEN}`);
    halten($('#gk'), () => { an = true; }, () => { an = false; }); drehe('#dn', 'translate(18 0)');
    takt(svg, (dt, t) => {
      if (vorbei()) return false; v = frage ? Math.max(0, v - dt * 1.400) : enge(v + (an ? .62 : -.55) * dt, 0, 1); an = an && !frage; drehe('#dn', `translate(${f1(18 + v * 192)} 0)`); const gruen = v > .44 && v < .68;
      if (!frage) { if (gruen) km = Math.min(WEG, km + dt * 2.700); else if (v > .8) { zuviel += dt; if (zuviel > .5) { zuviel = -1.500; f++; sag('Kalt gibt man nicht so viel Gas. Geh herunter ins grüne Feld.', 'rot'); Ton.nein(); } } $('#dk').textContent = `${Math.floor(km)} km`; }
      at('#ds', { 'stroke-dashoffset': f1(-t * (v > .1 ? v * 150 : 0) % 40) }); zeit += dt; const s = staerke();
      if (zeit > .13 && s > .02) { zeit = 0; puff.push({ x: X + 3, y: Y - 15, r: 5, a: s, v: rnd(16, 30) + v * 34, h: rnd(5, 13) }); } puff.forEach((q) => { q.x += q.v * dt; q.y -= q.h * dt; q.r += dt * 13; q.a -= dt * .24; }); while (puff.length && puff[0].a <= 0) puff.shift();
      $('#dw').innerHTML = puff.filter((q) => q.a > 0).map((q) => `<circle cx="${f1(q.x)}" cy="${f1(q.y)}" r="${f1(q.r)}" fill="#fff" opacity="${f1(q.a * 100) / 100}"/>`).join('');
      if (km >= WEG && !frage) { frage = true; $('#gk').parentNode.style.display = 'none'; Ton.fertig(); setTimeout(() => { if (!vorbei()) frag('15 Kilometer, der Auspuff ist heiß. Was kommt jetzt noch heraus?', 2, [['nichts', 'Nichts mehr'], ['wolke', 'Eine weiße Wolke']], w === 'bleibt' ? 'wolke' : 'nichts', 'Schau noch einmal hinter das Auto.', () => fertig(o, f), () => { f++; }); }, 900); }
      return true;
    });
  }

  // ---------- Auf welcher Seite sitzt das Wasser? ----------
  function wischseite(o) {
    const g = werte(o.j).glas, nass = { aussen: 0, innen: 1, film: 1 }[g], B = [[8, 'von außen'], [156, 'von innen']], W = 136, d = [[], []], w = [0, 0]; let wo = -1, frage = false, f = 0;
    const draussen = `<rect width="${W}" height="146" fill="#a9c6cf"/><path d="M0 100Q30 82 70 96T136 88V146H0Z" fill="#7f9a72"/>${box(84, 62, 34, 36, 0, '#d9cbb0')}${P('M80 63L101 44L122 63Z', '#8a4b3c', 1.500)}`, drinnen = `<rect width="${W}" height="146" fill="#39444a"/>${box(20, 60, 40, 90, 12, '#55626a')}${box(26, 38, 28, 24, 8, '#55626a')}<ellipse cx="100" cy="112" rx="30" ry="26" fill="none" stroke="${DUNKEL}" stroke-width="7"/>`;
    const svg = rahmen('wischseite', { neu: 1, ...o, text: 'Dieselbe Scheibe von beiden Seiten. Wisch mit dem Finger einmal außen und einmal innen kräftig darüber.' },
      `${grundbild(GRUND)}${B.map(([x, n], i) => `<g transform="translate(${x} 40)"><clipPath id="wc${i}"><rect width="${W}" height="146" rx="8"/></clipPath><mask id="wm${i}" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="146"><rect width="${W}" height="146" fill="#fff"/><path id="wp${i}" fill="none" stroke="${g === 'film' ? '#6a6a6a' : '#000'}" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/></mask>
      <g clip-path="url(#wc${i})">${i ? draussen : drinnen}${g ? `<g mask="url(#wm${i})"><rect width="${W}" height="146" fill="${g === 'film' ? '#d9d6c4' : NEBEL}" opacity=".84"/>${wieder(46, () => disc(rnd(4, W - 4), rnd(4, 142), rnd(1, 2.400), '#f7fbfc', 0))}</g>` : ''}</g><rect width="${W}" height="146" rx="8" fill="none" stroke="${O}" stroke-width="4"/>${tx(W / 2, -9, n, 15, HELL)}</g>`).join('')}<g id="wf" opacity="0">${box(-8, -6, 16, 34, 8, HAUT)}</g>`, PLATZ_UNTEN, '0 14 300 184');
    finger(svg, { ab: (p) => { wo = B.findIndex(([x]) => p[0] >= x && p[0] <= x + W && p[1] > 36 && p[1] < 190); if (wo >= 0) d[wo].push(null); }, auf: () => { wo = -1; at('#wf', { opacity: 0 }); }, zug: (p, q) => {
      if (vorbei() || wo < 0) return; at('#wf', { opacity: 1, transform: `translate(${f1(p[0])} ${f1(p[1])})` }); const x = enge(p[0] - B[wo][0], 0, W), y = enge(p[1] - 40, 0, 146), l = d[wo]; w[wo] += Math.hypot(...q);
      if (nass === wo) { if (l[l.length - 1] === null) l[l.length - 1] = [x, y, 1]; else l.push([x, y]); const zug = (spiegel) => l.filter(Boolean).map((z) => `${z[2] ? 'M' : 'L'}${f1(spiegel ? W - z[0] : z[0])} ${f1(z[1])}`).join(''); at(`#wp${wo}`, { d: zug() }); at(`#wp${1 - wo}`, { d: zug(1) }); }
      if (w[wo] > 60 && w[wo] - Math.hypot(...q) <= 60) { Ton.wisch(); sag(nass === wo ? (g === 'film' ? 'Der Finger wird klebrig, und es schmiert.' : 'Der Finger wird nass, und dahinter ist es klar.') : g ? 'Der Finger bleibt trocken, und die Scheibe bleibt trüb.' : 'Trocken und klar.', nass === wo ? 'gut' : ''); }
      if (!frage && w[0] > 130 && w[1] > 130) { frage = true; frag('Wo sitzt das Wasser?', 2, [['aussen', 'Außen'], ['innen', 'Innen, klares Wasser'], ['film', 'Innen, und es schmiert'], ['', 'Nirgends']], g, 'Wisch noch einmal und schau, wo eine Spur bleibt.', () => fertig(o, f), () => { f++; }); }
    } });
  }

  // ---------- Mit der Hand übers Dach ----------
  function dachblick(o) {
    const c = o.c, k = Math.min(278 / c.L, .86), X = 150 - c.L * k / 2, Y = 106, r = Aufsicht.OBEN[c.id].dach || [c.L * .4, c.L * .42, 55, c.L * .7, c.L * .68, 52], a = r[0] + 6, e = r[3] - 6, b = Math.min(r[2], r[5]) + 3, traeger = werte(o.j).dach, T = [a + (e - a) * .22, a + (e - a) * .74], N = 9, da = new Set(); let frage = false, f = 0;
    const stange = (x) => `${box(x - 4, -b - 5, 8, 2 * b + 10, 3, '#c6ced1')}${[-1, 1].map((s) => box(x - 9, s * b - 7, 18, 14, 4, DUNKEL)).join('')}`;
    const svg = rahmen('dachblick', { neu: 1, ...o, text: 'Steig auf die Trittleiter und fahr mit der Hand von vorn bis hinten übers Dach.' },
      `${grundbild('#8f9892')}<g transform="translate(${f1(X)} ${Y}) scale(${f1(k * 1000) / 1000})">${Aufsicht.oben(c, o.j)}${traeger ? T.map(stange).join('') : ''}</g><g id="dh" opacity="0">${P('M-9 4Q-13 -14 -8 -26Q-6 -30 -3 -26L-2 -12L0 -30Q3 -34 6 -30L6 -12L9 -26Q13 -29 14 -24L12 2Q8 14 -2 14Z', HAUT, 1.800)}</g>${balken}`, PLATZ_UNTEN, '0 4 300 204');
    const hin = (p) => {
      if (vorbei()) return; at('#dh', { opacity: 1, transform: `translate(${f1(p[0])} ${f1(p[1])})` }); const x = (p[0] - X) / k, y = (p[1] - Y) / k; if (Math.abs(y) > b + 8) return; const i = Math.floor((x - a) / (e - a) * N); if (i < 0 || i >= N) return;
      if (!da.has(i)) { da.add(i); fort(da.size / N); const hoch = traeger && T.some((t) => Math.floor((t - a) / (e - a) * N) === i); if (hoch) { Ton.tack(.6); brumm(40); sag('Da steht etwas quer über das ganze Dach.', 'rot'); } else Ton.wisch(); }
      if (da.size === N && !frage) { frage = true; frag('Was steht da im Wind?', 2, [['', 'Nichts'], ['1', 'Zwei Querstangen'], ['2', 'Eine lose Leiste'], ['3', 'Eine Dachbox']], traeger ? '1' : '', 'Fahr noch einmal darüber und schau genau.', () => fertig(o, f), () => { f++; }); }
    };
    finger(svg, { ab: hin, zug: hin, auf: () => at('#dh', { opacity: 0 }) });
  }

  // ---------- Reifen: Die Nummer in der Flanke suchen und lesen ----------
  function reifenblick(o) {
    const neu = werte(o.j).reifen === 'neu', w = 11 + Math.floor(rnd(0, 38)), j = neu ? 25 : 21 + Math.floor(rnd(0, 2)), nr = `${w}${j}`, [CX, CY, R] = [150, 122, 104]; let a = rnd(80, 280), t = 0, frage = false, f = 0; const bogen = (id, r) => `<path id="${id}" d="M${CX - r} ${CY}A${r} ${r} 0 1 1 ${CX + r} ${CY}A${r} ${r} 0 1 1 ${CX - r} ${CY}" fill="none"/>`;
    const svg = rahmen('reifenblick', { neu: 1, ...o, text: 'Dreh das Rad mit dem Finger im Kreis, bis die Nummer hinter DOT oben unter der Lampe steht.' },
      `${grundbild(GRUND)}<defs>${bogen('rb', 80)}</defs><g id="rr">${disc(CX, CY, R, '#23282b', 2.500)}${wieder(60, (i) => `<path d="M${CX} ${CY - R}v7" stroke="#0f1213" stroke-width="3" transform="rotate(${i * 6} ${CX} ${CY})"/>`)}${neu ? wieder(36, (i) => `<path d="M${CX} ${CY - R - 9}v10" stroke="#23282b" stroke-width="1.300" transform="rotate(${f1(i * 10 + rnd(-3, 3))} ${CX} ${CY})"/>`) : ''}${disc(CX, CY, 66, '#8d979b', 2.500)}${disc(CX, CY, 58, '#6f7a7e', 1.500)}${wieder(5, (i) => `<g transform="rotate(${i * 72} ${CX} ${CY})">${box(CX - 9, CY - 58, 18, 48, 5, '#c6ced1', 0)}</g>`)}${disc(CX, CY, 15, '#aeb8bc', 2)}
      <text font-size="14" font-weight="700" fill="#aeb9b6" letter-spacing="1"><textPath href="#rb" startOffset="25%" text-anchor="middle">DOT ${nr}</textPath></text><g transform="rotate(180 ${CX} ${CY})"><text font-size="13" font-weight="700" fill="#7d898a" letter-spacing="1.500"><textPath href="#rb" startOffset="25%" text-anchor="middle">${neu ? 'NORDWEG M+S' : 'STRADA'}</textPath></text></g></g>
      <path d="M150 2L108 58H192Z" fill="#fff3b0" opacity=".2"/><circle id="rk" cx="150" cy="42" r="30" fill="none" stroke="${GELB}" stroke-width="3" stroke-dasharray="7 6"/>`, PLATZ_UNTEN, '0 0 300 220');
    const mal = () => drehe('#rr', `rotate(${f1(a)} ${CX} ${CY})`); mal(); finger(svg, kreisen((g) => { if (vorbei() || frage) return; a = (((a + g) % 360) + 360) % 360; mal(); }));
    takt(svg, (dt) => {
      if (vorbei() || frage) return false; const nah = Math.min(a, 360 - a) < 9; t = nah ? t + dt : 0; at('#rk', { stroke: nah ? GRUEN : GELB }); if (t < .45) return true; frage = true; Ton.klick();
      frag(`DOT ${nr}. Wann ist er gebacken worden?`, 1, mische([['gut', `${w}. Woche 20${j}`], ['um', `${j}. Woche 20${w}`], ['tag', `Tag ${w} im Jahr 20${j}`]]), 'gut', 'Die ersten zwei Ziffern sind die Woche, die letzten zwei das Jahr.', () => fertig(o, f), () => { f++; }); return false;
    });
  }

  // ---------- Im Stand: rund ums Auto horchen ----------
  const KLANG = [[/klack/i, () => Ton.klack()], [/jault/, () => Ton.pfeif(880, .4, .04)], [/knistert/, () => Ton.tack(.2)], [/scheppert/, () => Ton.klong()], [/klickt/, () => Ton.klick()], [/blubbert/, () => Ton.blubb()], [/surrt|summt|lüfter|motor/i, () => Ton.surr()]];
  function standohr(o) {
    const c = o.c, d = PROBEN[o.pid].mess(o.j), N = Object.entries(PHASE(c)), m = Math.min(280 / (c.L + 12), 118 / c.H), X = (x) => 150 + (x - c.L / 2) * m, Y = (y) => 150 - y * m, tuer = c.doors[0], S = { vorn: [X(c.fo * .55), Y(c.belt - 18)], innen: [X(tuer + 54), Y(c.belt + 16)], boden: [X(c.fo + c.wb * .56), Y(9)], tank: [X(Math.min(c.L - 16, c.fo + c.wb + 44)), Y(c.belt - 18)] };
    const WEITER = ['Tür zu, Zündung ein', c.hv ? 'Auf Bereit schalten' : 'Motor starten', 'Abstellen']; let i = 0, hier = {}, p = null, w = 0, f = 0;
    const svg = rahmen('standohr', { neu: 1, ...o, text: 'Führ das Ohr mit dem Finger ums Auto und halt es kurz an jeden der vier Kreise.' },
      `<rect x="-40" width="380" height="230" fill="#4d5a57"/><rect x="-40" y="144" width="380" height="90" fill="#8f968f"/><g id="sm" transform="translate(${f1(X(0))} 150) scale(${f1(m * 1000) / 1000})">${CarArt.draw(c.id, Karo.auto(o.j))}</g>${Object.entries(S).map(([s, [x, y]]) => `<g transform="translate(${f1(x)} ${f1(y)})"><g id="sw${s}"></g><circle r="15" fill="${NACHT}" fill-opacity=".45" stroke="${HELL}" stroke-width="2"/><circle id="sr${s}" r="15" fill="none" stroke="${GELB}" stroke-width="4" stroke-dasharray="0 95" transform="rotate(-90)"/></g>${tx(x, s === 'boden' ? 178 : y - 21, OHR[s], 13, s === 'boden' ? O : HELL)}`).join('')}
      <rect x="-40" y="186" width="380" height="40" fill="#24312b"/>${N.map(([k, n], q) => `<g id="sf${k}" opacity=".45">${tx(38 + q * 75, 208, n, 13, HELL)}</g>`).join('')}<g id="so" opacity="0">${disc(0, 0, 19, HELL, 2)}${P('M-5 9Q-11 1 -9 -5Q-7 -13 1 -13Q9 -12 9 -4Q9 2 4 4Q1 6 1 10Q-1 14 -5 9Z', HAUT, 1.600)}${L('M-4 -4Q-1 -9 4 -5Q4 -1 0 1', O, 1.400)}</g>`, reihe(taste(WEITER[0])));
    const knopf = $('#gk'), phase = () => { const [k] = N[i]; at(`#sf${k}`, { opacity: 1 }); $(`#sf${k} text`).setAttribute('fill', GELB); hier = {}; Object.keys(S).forEach((s) => { at(`#sr${s}`, { 'stroke-dasharray': '0 95', stroke: GELB }); $(`#sw${s}`).innerHTML = ''; }); knopf.disabled = true; knopf.style.visibility = i < 3 ? 'visible' : 'hidden'; if (i < 3) knopf.textContent = WEITER[i]; };
    const hin = (q) => { if (vorbei()) return; p = [q[0], q[1] - 22]; at('#so', { opacity: 1, transform: `translate(${f1(p[0])} ${f1(p[1])})` }); }; phase();
    finger(svg, { ab: hin, zug: hin, auf: () => { p = null; at('#so', { opacity: 0 }); } });
    takt(svg, (dt, t) => {
      if (vorbei()) return false; const [k, n] = N[i], laut = laute(d[k]); if (k === 'lauf') drehe('#sm', `translate(${f1(X(0))} ${f1(150 + Math.sin(t * 40) * .5)}) scale(${f1(m * 1000) / 1000})`); if (!p) return true;
      Object.entries(S).forEach(([s, [x, y]]) => {
        if (hier[s] >= .4) return; const nah = Math.hypot(p[0] - x, p[1] - y) < 25 || Math.hypot(p[0] - x, p[1] + 22 - y) < 17; hier[s] = nah ? (hier[s] || 0) + dt : 0; at(`#sr${s}`, { 'stroke-dasharray': `${f1(enge(hier[s] / .4, 0, 1) * 95)} 95` }); if (hier[s] < .4) return;
        const da = laut.find(([ort]) => ort === s); at(`#sr${s}`, { stroke: da ? GELB : GRUEN }); if (da) { $(`#sw${s}`).innerHTML = [21, 27].map((r) => `<circle class="puls" r="${r}" fill="none" stroke="${GELB}" stroke-width="2.500"/>`).join(''); (KLANG.find(([z]) => z.test(laut[1])) || [0, () => Ton.tack(.2)])[1](); brumm(20); } else Ton.tack(.1);
        sag(`${n}, ${OHR[s]}: ${da ? laut[1] : 'Hier ist es still.'}`, da ? 'gut' : ''); w = Object.values(hier).filter((z) => z >= .4).length;
        if (w === 4) { if (i === 3) { setTimeout(() => { if (!vorbei()) fertig(o, f); }, da ? 1500 : 700); hier.fertig = 9; } else knopf.disabled = false; }
      }); return true;
    });
    knopf.onclick = () => { if (vorbei() || i > 2) return; const [k] = N[i]; $(`#sf${k} text`).setAttribute('fill', '#8fd0a0'); i++; w = 0; (i === 2 ? Ton.surr : Ton.klick)(); sag(['', 'Zündung ein. Halt das Ohr wieder überall hin.', c.hv ? 'Er steht auf Bereit. Noch einmal rundherum.' : 'Der Motor läuft. Noch einmal rundherum.', 'Abgestellt. Jetzt noch ein letztes Mal.'][i]); phase(); };
  }

  // ---------- Scheinwerfer von vorn ----------
  const glas = (c) => (c.round ? 'M150 26A84 84 0 1 1 149.900 26Z' : 'M34 84Q50 40 150 34Q246 30 270 86Q280 154 236 176Q150 196 70 178Q26 158 34 84Z'), RISS = 'M206 182L198 164L204 150L190 132L194 116L182 104';
  /** Reflektor mit Birne; was innen auf dem Glas sitzt, kommt darüber */
  const reflektor = (c, an) => `<clipPath id="hc"><path d="${glas(c)}"/></clipPath><path d="${glas(c)}" fill="#8f9ba0"/><g clip-path="url(#hc)">${wieder(7, (i) => L(`M${54 + i * 32} 20V200`, '#a9b4b8', 9, .5))}${disc(150, 108, 52, an ? '#ffe9a8' : '#c3ccd0', 2)}${disc(150, 108, 34, an ? '#fff6d8' : '#dfe5e7', 1.500)}${disc(150, 108, 13, an ? '#ffffff' : '#f4f7f8', 2)}</g>`, rand = (c) => `<path d="${glas(c)}" fill="none" stroke="${O}" stroke-width="5"/>`;
  const tropfen = (n) => wieder(n, () => { const x = rnd(44, 256), y = rnd(46, 172), r = rnd(2.500, 5.500); return `${disc(x, y, r, '#dff1f6', .8)}${disc(x - r * .3, y - r * .3, r * .28, '#ffffff', 0)}`; }) + '<path d="M20 170Q90 164 150 169T290 167V210H20Z" fill="#9fd0dc" opacity=".75"/>';
  function lampeblick(o) {
    const h = werte(o.j).hauch, da = new Set(), nass = h === 'tropfen' || h === 'riss'; let frage = false, f = 0;
    const svg = rahmen('lampeblick', { neu: 1, ...o, text: 'Leuchte mit dem Finger langsam durch den ganzen Scheinwerfer, auch in den unteren Rand.' },
      `${grundbild('#3d5f7d')}${reflektor(o.c)}<g clip-path="url(#hc)">${h ? `<rect x="20" y="20" width="270" height="180" fill="${NEBEL}" opacity="${nass ? .3 : .42}"/>` : ''}${nass ? tropfen(44) : ''}${h === 'riss' ? `<path id="hr" d="${RISS}" fill="none" stroke="#ffffff" stroke-width="2.500" stroke-linejoin="round" opacity="0"/>` : ''}</g>${dunkel('hl', 60)}${rand(o.c)}${balken}`, PLATZ_UNTEN, '0 4 300 204');
    const hin = (p) => {
      if (vorbei()) return; licht('hl', p); if (h === 'riss') { const nah = Math.hypot(p[0] - 202, p[1] - 172); at('#hr', { opacity: f1(enge(1.500 - nah / 34, 0, 1) * 10) / 10 }); if (nah < 26 && !da.has('riss')) { da.add('riss'); Ton.pling(); } }
      const i = Math.floor((p[0] - 30) / 48), k = Math.floor((p[1] - 30) / 40); if (i >= 0 && i < 5 && k >= 0 && k < 4) da.add(`${i}.${k}`); const n = [...da].filter((q) => q !== 'riss').length; fort(enge(n / 17, 0, 1));
      if (n >= 17 && !frage) { frage = true; Ton.klick(); frag('Was siehst du?', 2, [['', 'Klar und trocken'], ['hauch', 'Feiner Hauch'], ['tropfen', 'Dicke Tropfen'], ['riss', 'Tropfen, dazu ein Riss']], h, 'Leuchte noch einmal langsam hinein, am Rand unten auch schräg.', () => fertig(o, f), () => { f++; }); }
    };
    finger(svg, { ab: hin, zug: hin });
  }

  /** Licht an und warten: die Uhr läuft, solange man hält */
  function lampewarm(o) {
    const h = werte(o.j).hauch, nass = h === 'tropfen' || h === 'riss'; let min = 0, an = false, f = 0, frage = false;
    const svg = rahmen('lampewarm', { neu: 1, ...o, text: 'Halt den Knopf, solange das Licht brennen soll, und lass bei 15 Minuten los. Schau dabei auf das Glas.' },
      `${grundbild('#2f4456')}${reflektor(o.c, 1)}<g clip-path="url(#hc)"><radialGradient id="wg" gradientUnits="userSpaceOnUse" cx="150" cy="108" r="150"><stop id="w0" offset="0" stop-color="#000"/><stop id="w1" offset="0" stop-color="#fff"/></radialGradient><mask id="wk" maskUnits="userSpaceOnUse" x="0" y="0" width="300" height="220"><rect width="300" height="220" fill="url(#wg)"/></mask>${h === 'hauch' ? `<rect x="20" y="20" width="270" height="180" fill="${NEBEL}" opacity=".62" mask="url(#wk)"/>` : ''}${nass ? tropfen(44) : ''}</g>${rand(o.c)}
      ${disc(262, 40, 32, HELL, 3)}${wieder(12, (i) => `<path d="M262 12v5" stroke="${O}" stroke-width="2" transform="rotate(${i * 30} 262 40)"/>`)}<path d="M262 40L262 8A32 32 0 0 1 294 40Z" fill="${GRUEN}" opacity=".3"/><g id="wz">${L('M262 40V18', ROT, 3)}</g>${disc(262, 40, 3, O, 0)}${tx(262, 92, '0 min', 15, HELL, 'middle', 'id="wt"')}`, `${reihe(taste('Licht brennt<small>halten</small>'))}${PLATZ_UNTEN}`);
    const los = () => { if (vorbei() || frage || !an) return; an = false; if (min < 13.500) return sag(`Erst ${Math.round(min)} Minuten. Lass es noch brennen.`); if (min > 17.500) { f++; sag('Das war länger als nötig, schadet aber nicht.', 'rot'); } frage = true; $('#gk').parentNode.style.display = 'none'; frag(`${Math.round(min)} Minuten. Wie sieht das Glas jetzt aus?`, 1, [['klar', 'Ganz klar'], ['nass', 'Es hängen noch Tropfen drin']], nass ? 'nass' : 'klar', 'Schau noch einmal hin.', () => fertig(o, f), () => { f++; }); };
    halten($('#gk'), () => { if (!frage) an = true; }, los);
    takt(svg, (dt) => { if (vorbei()) return false; if (!an) return true; min += dt * 3.400; if (min > 24) los(); drehe('#wz', `rotate(${f1(min * 6)} 262 40)`); $('#wt').textContent = `${Math.floor(min)} min`; const q = enge(min / 13.500, 0, 1.200); at('#w0', { offset: f1(enge(q - .16, 0, 1) * 100) / 100 }); at('#w1', { offset: f1(enge(q, 0, 1) * 100) / 100 }); return true; });
  }

  // ---------- Hinter dem Scheinwerfer: tasten, nicht schauen ----------
  function lampekappe(o) {
    const { kappe, belueft } = werte(o.j), [CX, CY, R] = [122, 112, 64], V = [236, 128], N = 12, spalt = Math.floor(rnd(0, N)), da = new Set(), offen = (i) => !kappe && (i === spalt || i === (spalt + 1) % N); let frage = false, f = 0, war = -1;
    const svg = rahmen('lampekappe', { neu: 1, ...o, text: 'Hier sieht man fast nichts. Fahr mit dem Finger rund um den Rand der Kappe und greif auch nach der kleinen Belüftung daneben.' },
      `${grundbild('#59656a')}${disc(CX, CY, R + 8, '#1b2023', 2)}<g${kappe ? '' : ` transform="translate(${f1(Math.cos((spalt + 1) * 30 / 57.3) * -5)} ${f1(Math.sin((spalt + 1) * 30 / 57.3) * -5)})"`}>${disc(CX, CY, R, GUMMI, 2.500)}${ring(CX, CY, R - 14, 4, '#3c4549')}${box(CX - 9, CY - 38, 18, 76, 6, '#3c4549')}</g>${belueft ? disc(V[0], V[1], 15, GUMMI, 2.500) + L(`M${V[0]} ${V[1]}v34`, O, 17) + L(`M${V[0]} ${V[1]}v33`, '#3c4549', 12) : disc(V[0], V[1], 14, '#0b0f10', 2.500)}
      ${wieder(N, (i) => { const a = (i * 30 + 15) / 57.3; return `<circle id="kt${i}" cx="${f1(CX + Math.cos(a) * R)}" cy="${f1(CY + Math.sin(a) * R)}" r="4.500" fill="${GRUEN}" opacity="0"/>`; })}${dunkel('kl', 40, .97)}`, PLATZ_UNTEN, '0 14 300 190');
    const hin = (p) => {
      if (vorbei()) return; licht('kl', p); const x = p[0] - CX, y = p[1] - CY, r = Math.hypot(x, y);
      if (Math.hypot(p[0] - V[0], p[1] - V[1]) < 24 && !da.has('v')) { da.add('v'); if (belueft) Ton.tack(.2); else brumm(40); sag(belueft ? 'Die kleine Belüftung steckt fest.' : 'Nur ein offenes Loch, der Finger geht hinein.', belueft ? 'gut' : 'rot'); }
      else if (Math.abs(r - R) < 20) { const i = Math.floor((((Math.atan2(y, x) * 57.3) % 360) + 360) % 360 / 30); if (i !== war) { war = i; if (offen(i)) { brumm(40); Ton.tack(.5); sag('Hier passt ein Finger unter den Rand.', 'rot'); } else if (!da.has(i)) { Ton.tack(.1); sag('Der Rand liegt an.'); } da.add(i); at(`#kt${i}`, { opacity: 1, fill: offen(i) ? ROT : GRUEN }); } }
      if (da.size === N + 1 && !frage) { frage = true; setTimeout(() => { if (!vorbei()) frag('Was hast du gefühlt?', 1, [['', 'Beides sitzt fest'], ['kappe', 'Die Kappe sitzt schief'], ['loch', 'Die Belüftung fehlt']], !kappe ? 'kappe' : !belueft ? 'loch' : '', 'Greif noch einmal rundherum.', () => fertig(o, f), () => { f++; }); }, 800); }
      else if (!frage && da.size === N && !da.has('v')) sag('Der Rand ist fertig. Rechts daneben steckt noch die Belüftung.');
    };
    finger(svg, { ab: hin, zug: hin });
  }

  // ---------- Lauter Linien: So sieht man, was man hört ----------
  /** Tonspur, die von rechts nach links läuft; wert(t) liefert die Auslenkung von 0 bis 1 */
  function spur(id, y, h) { const l = Array(76).fill(0); let z = 0; return (dt, wert) => { z += dt; while (z > .016) { z -= .016; l.push(wert()); l.shift(); } at(id, { d: `M${l.map((v, i) => `${20 + i * 3.460} ${f1(y + (i % 2 ? -1 : 1) * v * h)}`).join('L')}` }); }; }

  function umluftprobe(o) {
    const u = werte(o.j).umluft, geht = u !== 'fest' && u !== 'klick'; let an = false, t = 9, n = 0, frage = false, f = 0;
    const svg = rahmen('umluftprobe', { neu: 1, ...o, text: 'Das Gebläse läuft. Drück dreimal auf die Taste und horch jedes Mal. Die Linie zeigt, was man hört.' },
      `${grundbild('#39444a')}${box(12, 14, 276, 86, 8, '#121718')}${L('M20 57H280', '#2f3a3c', 1.500)}<path id="ul" fill="none" stroke="#7fe0a0" stroke-width="2" stroke-linejoin="round"/>${tx(20, 32, 'Was man hört', 12, MATT, 'start')}<g id="ut">${box(96, 122, 108, 76, 10, '#55626a')}${P('M108 182V170Q108 162 118 160L131 146Q134 143 139 143H164Q169 143 172 146L182 160Q193 162 193 171V182Z', '#d9dfe0', 1.500)}${disc(125, 183, 8, DUNKEL, 1.500)}${disc(176, 183, 8, DUNKEL, 1.500)}${L('M136 172H156Q167 172 167 164Q167 156 156 156H147M153 150L146 156L153 162', DUNKEL, 3)}</g>${disc(192, 132, 5, '#59332c', 1.500).replace('<circle', '<circle id="ue"')}`, PLATZ_UNTEN), linie = spur('#ul', 57, 34);
    takt(svg, (dt) => {
      if (vorbei()) return false; t += dt; const luft = geht && an ? .52 : .2;
      linie(dt, () => { const r = Math.random(); if (geht && t < 2) return luft * r * .7 + .55 + Math.sin(t * 60) * .1; if (u === 'klick' && t < 2.600) return (t % .13 < .02 ? .95 : luft * r); return luft * r; });
      if (u === 'klick' && t < 2.600 && Math.floor(t / .13) !== Math.floor((t - dt) / .13)) Ton.klick();
      if (n >= 3 && t > 2.900 && !frage) { frage = true; frag('Was hast du gehört?', 1, [['', 'Es surrt kurz, dann klingt die Luft anders'], ['fest', 'Nur die Luft, sie klingt immer gleich'], ['klick', 'Viele Klicks, die Luft klingt immer gleich']], geht ? '' : u, 'Drück noch einmal und horch genau.', () => fertig(o, f), () => { f++; }); } return true;
    });
    finger(svg, { ab: (p) => { if (vorbei() || p[1] < 112 || p[0] < 80 || p[0] > 220) return; if (t < 2.700) return sag('Horch zuerst zu Ende.'); an = !an; t = 0; n++; Ton.klick(); if (geht) Ton.surr(); at('#ue', { fill: an ? GELB : '#59332c' }); sag(an ? 'Umluft ein, das Lämpchen leuchtet.' : 'Umluft aus, das Lämpchen ist dunkel.'); } });
  }

  function drueckprobe(o) {
    const s = werte(o.j).surrt, B = [218, 138], N = [[70, 60], [150, 60], [232, 60], [70, 150], [150, 150], [232, 170]], da = new Set(); let p = null, lang = 0, frage = false, f = 0, war = 0, warte = 0;
    const svg = rahmen('drueckprobe', { neu: 1, ...o, text: 'Die Musik läuft. Drück mit dem Finger auf die Verkleidung, bleib kurz dort und horch. Probier sie überall durch.' },
      `${grundbild('#39444a')}<g id="dv">${box(14, 14, 272, 188, 16, '#6b6f78')}${L('M26 42H274', '#8d919a', 2, .7)}${box(40, 78, 150, 24, 12, '#565a63')}${box(34, 128, 120, 56, 8, '#4a4e57')}${disc(B[0], B[1], 38, '#3a3e46', 2.500)}${wieder(4, (r) => ring(B[0], B[1], 8 + r * 8, 2, '#23282b'))}</g>${wieder(3, (i) => `<circle id="db${i}" cx="${B[0]}" cy="${B[1]}" r="20" fill="none" stroke="#9fd0dc" stroke-width="3" opacity="0"/>`)}<g id="dd"></g>${box(20, 186, 262, 30, 6, '#121718')}<path id="dl" fill="none" stroke="#7fe0a0" stroke-width="2"/><g id="df" opacity="0">${disc(0, 0, 20, HAUT, 2)}</g>`, PLATZ_UNTEN), linie = spur('#dl', 201, 12);
    const still = () => s && p && Math.hypot(p[0] - 252, p[1] - 176) < 46, hin = (q) => { if (vorbei()) return; p = q; at('#df', { opacity: .8, transform: `translate(${f1(q[0])} ${f1(q[1])})` }); };
    finger(svg, { ab: (q) => { lang = 0; hin(q); }, zug: hin, auf: () => { p = null; at('#df', { opacity: 0 }); } });
    takt(svg, (dt, t) => {
      if (vorbei()) return false; const bass = Math.max(0, Math.sin(t * 7)) ** 3, ruhig = still(); [0, 1, 2].forEach((i) => at(`#db${i}`, { r: f1(20 + bass * (18 + i * 14)), opacity: f1(bass * (.6 - i * .16) * 10) / 10 })); linie(dt, () => bass * .4 + (bass > .1 && !ruhig ? Math.random() * .6 : 0)); if (bass > .9 && war <= .9) Ton.tack(ruhig ? .25 : .55); war = bass;
      if (da.size === N.length && !frage) { warte += dt; if (warte > .9) { frage = true; frag('Wo hat Drücken geholfen?', 1, [['', 'Nirgends'], ['neben', 'Neben dem Lautsprecher'], ['griff', 'Oben beim Griff']], s ? 'neben' : '', 'Drück noch einmal und schau auf die Linie.', () => fertig(o, f), () => { f++; }); } } if (!p) return true;
      const i = N.findIndex(([x, y]) => Math.hypot(p[0] - x, p[1] - y) < 38); lang += dt; if (i >= 0 && lang > .5 && !da.has(i)) { lang = 0; da.add(i); $('#dd').insertAdjacentHTML('beforeend', `<circle cx="${N[i][0]}" cy="${N[i][1]}" r="6" fill="${ruhig ? GRUEN : ROT}" stroke="${O}"/>`); sag(ruhig ? 'Unter der Hand ist sofort Ruhe.' : 'Es klingt genauso wie vorher.', ruhig ? 'gut' : ''); } return true;
    });
  }

  // ---------- Gebläse auf voll, Fenster auf und zu ----------
  function fensterspalt(o) {
    const zu = !werte(o.j).abluft; let g = 0, zug = 0, war = 0, wink = 30, frage = false, f = 0;
    const svg = rahmen('fensterspalt', { neu: 1, ...o, text: 'Das Gebläse läuft auf voll, am Luftgitter hängt ein Papierstreifen. Zieh die Scheibe rechts herunter und wieder hinauf, zweimal, und schau auf den Streifen.' },
      `${grundbild('#4a545a')}${box(16, 26, 96, 56, 10, '#2a3034')}${wieder(4, (i) => L(`M26 ${38 + i * 11}H102`, '#59656a', 4))}${tx(64, 20, 'Luftgitter', 12, HELL)}<g id="fs">${P('M60 76h8q3 40 0 84h-8q3 -42 0 -84z', '#fffbe8', 1.500)}</g>${box(168, 14, 122, 190, 12, '#6b6f78')}${box(180, 28, 98, 100, 6, '#8fb3c4')}<clipPath id="fc"><rect x="180" y="28" width="98" height="100" rx="6"/></clipPath><g clip-path="url(#fc)"><g id="fg"><rect x="178" y="26" width="102" height="130" fill="#dbeaee" opacity=".72"/>${L('M180 29H278', '#ffffff', 4)}${L('M200 60L240 40M196 84L262 50', '#ffffff', 3, .6)}</g></g>${box(180, 28, 98, 100, 6, 'none')}${P('M229 142l-12 14h24zM229 186l-12 -14h24z', GELB, 1.500)}`, PLATZ_UNTEN, '0 4 300 206');
    finger(svg, { zug: (p, d) => { if (vorbei() || p[0] < 150) return; const vor = g; g = enge(g + d[1], 0, 90); drehe('#fg', `translate(0 ${f1(g)})`); if (vor < 1 && g >= 1) Ton.surr(); if (g > 34 && !zug) { zug = 1; sag('Offen. Schau auf den Streifen, dann wieder zu.'); } if (g < 6 && zug) { zug = 0; war++; Ton.klack(); if (war < 2) sag('Zu. Noch einmal auf.'); else if (!frage) { frage = true; frag('Was hat der Streifen bei offenem Fenster gemacht?', 1, [['gleich', 'Er flattert gleich weiter'], ['mehr', 'Er fliegt viel höher']], zu ? 'mehr' : 'gleich', 'Mach das Fenster noch einmal auf und schau hin.', () => fertig(o, f), () => { f++; }); } } } });
    takt(svg, (dt, t) => { if (vorbei()) return false; const ziel = zu ? 14 + enge(g / 34, 0, 1) * 52 : 58; wink += (ziel - wink) * Math.min(1, dt * 6); drehe('#fs', `rotate(${f1(-wink + Math.sin(t * 17) * 4)} 64 76)`); return true; });
  }

  /** Dieselbe Papierprobe wie an der Schiebetür, hier an der Fahrertür */
  const frontpapier = (o) => Griff.papierzug({ ...o, vorn: 1, lose: werte(o.j).papier ? 'oben' : '', danach: (f) => fertig(o, f) });

  // ---------- Kappe am Scheinwerfer: ansetzen, drehen, den Rand rundherum andrücken ----------
  function kappensitz(o) {
    const [CX, CY, R] = [158, 104, 62], N = 12, falte = Math.floor(rnd(0, N)), da = new Set(); let schritt = 0, p = [44, 176], g = -42, f = 0, druck = 0;
    const deckel = () => `${disc(0, 0, R, GUMMI, 2.500)}${ring(0, 0, R - 14, 4, '#3c4549')}${box(-9, -40, 18, 80, 6, '#3c4549')}${[0, 180].map((w) => `<path d="M-8 ${-R - 1}h16l-3 -8h-10z" fill="#3c4549" stroke="${O}" stroke-width="1.500" transform="rotate(${w})"/>`).join('')}`;
    const svg = rahmen('kappensitz', { ...o, titel: 'Kappe gerade einsetzen', text: 'Zieh die Kappe auf die Öffnung.' },
      `${grundbild('#59656a')}${disc(CX, CY, R + 10, '#8b979c', 2)}${disc(CX, CY, R - 2, '#1b2023', 2)}${disc(CX, CY, 24, STAHL, 1.500)}${[0, 180].map((w) => `<path d="M${CX - 11} ${CY - R - 10}h22v9h-22z" fill="#1b2023" transform="rotate(${w} ${CX} ${CY})"/>`).join('')}<g id="kk">${deckel()}</g><g id="kf" opacity="0">${L(`M${f1(CX + Math.cos((falte * 30 + 2) / 57.3) * R)} ${f1(CY + Math.sin((falte * 30 + 2) / 57.3) * R)}A${R} ${R} 0 0 1 ${f1(CX + Math.cos((falte * 30 + 28) / 57.3) * R)} ${f1(CY + Math.sin((falte * 30 + 28) / 57.3) * R)}`, '#aeb9b6', 8)}</g><g id="kp"></g>`);
    const mal = () => drehe('#kk', `translate(${f1(p[0])} ${f1(p[1])}) rotate(${f1(g)})`); mal();
    const dreher = kreisen((w) => { if (schritt !== 1 || vorbei()) return; g = enge(g + w * .7, -42, 0); mal(); if (g >= 0) { schritt = 2; Ton.klack(); brumm(30); at('#kf', { opacity: 1 }); sag('Eingerastet. Fahr jetzt mit dem Finger rund um den Rand. Wo er umgeknickt ist, bleib drauf, bis er anliegt.', 'gut'); } });
    finger(svg, { ab: (q) => { if (schritt === 1) dreher.ab(q); }, zug: (q, d) => {
      if (vorbei()) return;
      if (schritt === 0) { p = [enge(p[0] + d[0], 20, 280), enge(p[1] + d[1], 20, 200)]; if (Math.hypot(p[0] - CX, p[1] - CY) < 8) { p = [CX, CY]; schritt = 1; dreher.ab(q); Ton.klick(); brumm(15); sag('Sie liegt drauf. Dreh sie mit dem Finger rechtsherum, bis die Nasen einrasten.', 'gut'); } mal(); return; }
      if (schritt === 1) return dreher.zug(q, d);
      const x = q[0] - CX, y = q[1] - CY, i = Math.floor((((Math.atan2(y, x) * 57.3) % 360) + 360) % 360 / 30); if (Math.abs(Math.hypot(x, y) - R) > 22) return;
      if (i === falte && druck < 1) { druck += .09; at('#kf', { opacity: f1(Math.max(0, 1 - druck) * 10) / 10 }); if (druck < 1) return; Ton.plopp(); brumm(20); }
      if (!da.has(i)) { da.add(i); Ton.tack(.1); const a = (i * 30 + 15) / 57.3; $('#kp').insertAdjacentHTML('beforeend', `<circle cx="${f1(CX + Math.cos(a) * (R + 6))}" cy="${f1(CY + Math.sin(a) * (R + 6))}" r="4" fill="${GRUEN}"/>`); } if (da.size === N) ende(f, 'Der Rand liegt ringsum an.');
    } });
  }

  // ---------- Entlüftung im Kofferraum: Decke weg, Gitter absaugen ----------
  function gitterfrei(o) {
    const Y = [46, 76, 106, 136, 166], fusseln = Array.from({ length: 26 }, (_, i) => ({ x: rnd(72, 228), y: Y[i % 5] + rnd(-7, 7), da: 1 })); let decke = 0, zeit = 0, frei = false;
    const svg = rahmen('gitterfrei', { ...o, titel: 'Entlüftung freiräumen', text: 'Zieh zuerst die alte Decke vom Gitter weg.' },
      `${grundbild('#4a545a')}${box(56, 22, 188, 170, 12, '#2a3034')}${Y.map((y, i) => `${box(68, y - 12, 164, 24, 3, '#0f1416')}<g id="gl${i}">${box(70, y - 11, 160, 21, 3, '#4a555a')}</g>`).join('')}${fusseln.map((q, i) => `<path id="gf${i}" d="M${f1(q.x)} ${f1(q.y)}q${f1(rnd(-9, 9))} ${f1(rnd(-6, 6))} ${f1(rnd(8, 15))} ${f1(rnd(-3, 3))}" fill="none" stroke="${['#c9b08a', '#a8a39a', '#8f7a5a'][i % 3]}" stroke-width="3" stroke-linecap="round"/>`).join('')}<g id="gd">${P('M44 44q50 -26 104 -6t112 -4q14 60 -2 128q-108 24 -206 6q-22 -62 -8 -124z', '#8c6f55', 2.500)}${L('M58 74q80 -20 188 0M52 108q90 -18 200 4M56 142q90 -14 196 2', '#6f5742', 3)}</g><g id="gs1" opacity="0">${P('M-17 -10h34l-8 26v34h-18v-34z', DUNKEL, 2)}${box(-19, -15, 38, 8, 3, '#59656a')}</g>${balken}`, '', '0 4 300 204');
    const saug = (p) => { at('#gs1', { opacity: 1, transform: `translate(${f1(p[0])} ${f1(p[1] + 4)})` }); let n = 0; fusseln.forEach((q, i) => { if (!q.da || Math.hypot(q.x + 5 - p[0], q.y - p[1]) > 21) return; q.da = 0; n++; at(`#gf${i}`, { opacity: 0 }); }); if (!n) return; Ton.plopp(); const r = fusseln.filter((q) => q.da).length; fort(1 - r / fusseln.length); if (!r) { frei = true; at('#gs1', { opacity: 0 }); Ton.wisch(); sag('Die Lappen bewegen sich im Luftzug.', 'gut'); } };
    finger(svg, { ab: (p) => { if (decke >= 1 && !frei) saug(p); }, auf: () => at('#gs1', { opacity: 0 }), zug: (p, d) => { if (vorbei() || frei) return; if (decke >= 1) return saug(p); decke += Math.hypot(...d) / 190; drehe('#gd', `translate(${f1(-decke * 250)} ${f1(decke * 60)}) rotate(${f1(-decke * 28)} 150 110)`); if (decke >= 1) { at('#gd', { opacity: 0 }); Ton.wisch(); sag('Darunter kleben Staub und Haare. Saug alle fünf Lappen ab.', 'gut'); } } });
    takt(svg, (dt, t) => { if (!frei) return !vorbei(); zeit += dt; Y.forEach((y, i) => drehe(`#gl${i}`, `translate(0 ${y - 11}) scale(1 ${f1((.72 + Math.sin(t * 9 + i) * .22) * 100) / 100}) translate(0 ${11 - y})`)); if (zeit > 1 && !vorbei()) { ende(0, 'Nichts liegt mehr davor.'); return false; } return !vorbei() || zeit < 2; });
  }

  // ---------- Türverkleidung von hinten: neue Klammern, Filz auf die blanken Stellen ----------
  function filzkleben(o) {
    const K = [[52, 40], [214, 36], [262, 118]], F = [[104, 66, 0], [196, 96, 90], [96, 128, 24]], da = new Set(), los = F.map((_, i) => [58 + i * 92, 196]); let wer = -1, f = 0;
    const filz = () => box(-26, -8, 52, 16, 4, '#23282b') + L('M-20 -3h40M-20 3h40', '#4a5257', 1.500, .8);
    const svg = rahmen('filzkleben', { ...o, titel: 'Verkleidung ruhigstellen', text: 'Tipp auf die drei leeren Löcher, dort gehören neue Klammern hin. Zieh dann die Filzstreifen auf die blanken Stellen.' },
      `${grundbild('#39444a')}${P('M22 22H252Q282 22 282 52V148Q282 162 268 162H36Q22 162 22 148Z', '#8c8f86', 2.500)}${L('M40 50H200M40 92H168M40 134H230', '#7a7d74', 3, .7)}${disc(226, 128, 24, '#59605c', 2)}${F.map(([x, y, w]) => `<g transform="translate(${x} ${y}) rotate(${w})">${box(-24, -6, 48, 12, 6, '#dfe3dc', 0)}${L('M-18 -2h30M-14 2h32', '#ffffff', 1.500)}</g>`).join('')}${[[150, 34], [36, 96], [152, 150]].map(([x, y]) => disc(x, y, 7, '#e6e2d2', 1.500)).join('')}${K.map(([x, y], i) => `<g id="fk${i}">${disc(x, y, 9, '#1b2023', 2)}<circle cx="${x}" cy="${y}" r="13" fill="none" stroke="${GELB}" stroke-width="2.500" class="nz"/></g>`).join('')}${box(10, 176, 280, 40, 8, '#2a3331')}${F.map((_, i) => `<g id="ff${i}">${filz()}</g>`).join('')}`);
    const mal = (i, w = 0) => drehe(`#ff${i}`, `translate(${f1(los[i][0])} ${f1(los[i][1])}) rotate(${w})`); F.forEach((_, i) => mal(i)); const zu = () => { if (da.size === 6) ende(f, 'Drückt man darauf, gibt nichts mehr nach.'); };
    finger(svg, { ab: (p) => {
      if (vorbei()) return; const k = K.findIndex(([x, y], i) => !da.has(`k${i}`) && Math.hypot(p[0] - x, p[1] - y) < 20); if (k >= 0) { da.add(`k${k}`); $(`#fk${k}`).innerHTML = disc(K[k][0], K[k][1], 8, '#e6e2d2', 1.500) + disc(K[k][0], K[k][1], 3, '#8f9a9e', 1); Ton.klick(); brumm(15); if (da.size === 3 && [0, 1, 2].every((i) => da.has(`k${i}`))) sag('Alle Klammern sitzen. Jetzt der Filz.', 'gut'); return zu(); }
      wer = los.findIndex(([x, y], i) => !da.has(`f${i}`) && Math.abs(p[0] - x) < 36 && Math.abs(p[1] - y) < 22);
    }, zug: (p, d) => {
      if (vorbei() || wer < 0) return; const i = wer; los[i] = [enge(los[i][0] + d[0], 10, 290), enge(los[i][1] + d[1], 14, 206)]; const z = F.findIndex(([x, y], q) => !da.has(`z${q}`) && Math.hypot(los[i][0] - x, los[i][1] - y) < 13);
      if (z >= 0) { da.add(`f${i}`); da.delete(`z${z}`); F[z][3] = 1; los[i] = [F[z][0], F[z][1]]; mal(i, F[z][2]); wer = -1; Ton.klack(); brumm(20); F[z][0] = -99; zu(); } else mal(i);
    }, auf: () => { if (wer >= 0) { const i = wer; wer = -1; if (los[i][1] < 170) { los[i] = [58 + i * 92, 196]; mal(i); sag('Leg ihn genau auf eine blanke Stelle.'); } } } });
  }

  // ---------- Hitzeblech: große Scheiben über die ausgerosteten Löcher ----------
  function schildfest(o) {
    const L3 = [[70, 70], [150, 104], [232, 66]], da = [0, 0, 0], fest = [0, 0, 0], los = L3.map((_, i) => [60 + i * 90, 190]); let wer = -1, dreht = -1, f = 0;
    const scheibe = () => `${disc(0, 0, 19, STAHL, 2)}${disc(0, 0, 7, '#59646a', 1.500)}<path d="M-3.500 -2L0 -4L3.500 -2V2L0 4L-3.500 2Z" fill="#1f2628"/>`;
    const svg = rahmen('schildfest', { ...o, titel: 'Hitzeblech wieder festschrauben', text: 'Zieh je eine große Scheibe mit Schraube über ein ausgerostetes Loch.' },
      `${grundbild('#3f4a4c')}${box(-20, 96, 340, 44, 20, '#8b979c')}${L('M-10 106H310', '#c6ced1', 4, .6)}<g id="sb">${P('M22 46Q90 30 150 44T280 40L290 92Q220 118 150 128T14 100Z', '#b9c0c0', 2.500)}${wieder(6, (i) => L(`M${40 + i * 42} ${52 - (i % 2) * 3}l6 ${46 + i % 3 * 6}`, '#98a1a2', 3, .7))}${L3.map(([x, y], i) => `<path d="M${x - 11} ${y}q-3 -9 5 -11q8 -5 14 2q7 6 1 13q-5 9 -13 6q-7 -2 -7 -10z" fill="#1b2023" stroke="#8a4b26" stroke-width="4"/><circle id="sh${i}" cx="${x}" cy="${y}" r="25" fill="none" stroke="${GELB}" stroke-width="2.500" class="nz"/>`).join('')}</g>${box(10, 164, 280, 50, 8, '#2a3331')}
      ${L3.map((_, i) => `<g id="ss${i}">${scheibe()}<circle id="sk${i}" r="25" fill="none" stroke="${GRUEN}" stroke-width="5" stroke-dasharray="0 158" transform="rotate(-90)"/></g>`).join('')}`);
    const mal = (i) => drehe(`#ss${i}`, `translate(${f1(los[i][0])} ${f1(los[i][1])})`); L3.forEach((_, i) => mal(i)); const nah = (p, q, r) => Math.hypot(p[0] - q[0], p[1] - q[1]) < r;
    finger(svg, { ab: (p) => {
      if (vorbei()) return; if (da.every(Boolean)) { const i = los.findIndex((q, k) => !fest[k] && nah(p, q, 30)); if (i >= 0) { dreht = i; da[i] = 1; Ton.akku(); } return; } wer = los.findIndex((q, i) => !da[i] && nah(p, q, 32));
    }, zug: (p, d) => {
      if (vorbei() || wer < 0) return; const i = wer; los[i] = [enge(los[i][0] + d[0], 14, 286), enge(los[i][1] + d[1], 14, 206)]; const z = L3.findIndex((q, k) => !los.some((r, m) => da[m] && nah(r, q, 1)) && nah(los[i], q, 11) && k >= 0);
      if (z >= 0) { los[i] = [...L3[z]]; da[i] = 1; wer = -1; at(`#sh${z}`, { opacity: 0 }); Ton.klack(); brumm(15); if (da.every(Boolean)) sag('Jetzt festziehen: Halt jede Scheibe, bis der Ring voll ist, und lass dann gleich los.', 'gut'); } mal(i);
    }, auf: () => {
      if (wer >= 0) { const i = wer; wer = -1; if (los[i][1] < 158) { los[i] = [60 + i * 90, 190]; mal(i); sag('Leg sie genau über ein Loch.'); } }
      if (dreht >= 0) { const i = dreht, w = da[i] - 1; dreht = -1; if (w < .8) { da[i] = 1; at(`#sk${i}`, { 'stroke-dasharray': '0 158' }); return sag('Noch locker. Halt sie länger.', 'rot'); } fest[i] = 1; if (w > 1.350) { f++; Ton.nein(); sag('Zu fest, das dünne Blech wölbt sich. Hält aber.', 'rot'); } else { Ton.klack(); sag('Sitzt.', 'gut'); } if (fest.every(Boolean)) ende(f, 'Du klopfst dagegen, und nichts scheppert mehr.'); }
    } });
    takt(svg, (dt, t) => { if (vorbei()) return false; const n = fest.filter(Boolean).length; drehe('#sb', n > 2 ? '' : `translate(0 ${f1(Math.sin(t * 46) * (1.600 - n * .6))})`); if (dreht >= 0) { const i = dreht; da[i] += dt * .9; const w = da[i] - 1; at(`#sk${i}`, { 'stroke-dasharray': `${f1(enge(w, 0, 1) * 157)} 158`, stroke: w > 1.350 ? ROT : w > .8 ? GRUEN : GELB }); } return true; });
  }

  Object.assign(Griff, { schildfest, erklaeren, nachfrage, pegelblick, dampfprobe, wischseite, dachblick, reifenblick, standohr, lampeblick, lampewarm, lampekappe, umluftprobe, drueckprobe, fensterspalt, frontpapier, kappensitz, gitterfrei, filzkleben });

  // ---------- Welches Teil welches Spiel bekommt ----------
  const RAND = 'M12 146V52Q12 11 54 11H196Q208 11 217 18L336 128', RVB = '0 -14 348 180';
  Object.assign(GRIFFPLAN, {
    'strom.kappe': { statt: ['kappensitz', {}], tun: ['kappensitz', {}] },
    'strom.belueft': { vor: ['druck', { bild: 'clip', rein: 1, titel: 'Belüftung einstecken', text: 'Der Winkel zeigt nach unten, damit kein Wasser stehen bleibt. Drück ihn mit Gefühl in sein Loch.', fest: 'Zu fest! Der Gummi knickt ein.', gut: 'Sie sitzt, und die Öffnung zeigt nach unten.' }] },
    'luft.umluft': { statt: ['passen', { punkte: [[322, 366], [346, 382]], titel: 'Stellmotor ansetzen', text: 'Die Welle vom Motor hat eine flache Seite und muss genau in die Klappe. Such die Stelle, an der beide Schraubenlöcher fluchten.', gut: 'Die Welle greift, die Klappe dreht sich mit.' }] },
    'leucht.abluft': { tun: ['gitterfrei', {}] }, 'abgas.schild': { ...GRIFFPLAN['abgas.schild'], tun: ['schildfest', {}] },
    'tuerin.dichtung': {
      raus: ['naht', { stil: 'montier', pfad: RAND, vb: RVB, titel: 'Türdichtung abziehen', text: 'Fang unten vorn an und zieh den Gummi Stück für Stück vom Falz. Beginn am gelben Punkt.', gut: 'Er ist herunter, und der Blechfalz darunter ist sauber.' }],
      statt: ['naht', { stil: 'keder', pfad: RAND, vb: RVB, titel: 'Neue Türdichtung aufdrücken', text: 'Drück den Gummi ohne Zug auf den Falz, einmal ganz herum. Wer ihn dehnt, hat am Ende zu wenig.', gut: 'Er sitzt ohne Falten und ohne Lücke.' }] },
    'tuerin.verkl': { ...GRIFFPLAN['tuerin.verkl'], tun: ['filzkleben', {}] },
  });
})();
