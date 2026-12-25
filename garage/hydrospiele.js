/* Handspiele für die Hydropneumatik (hydro.js, hydrofaelle.js).
   Prüfungen: klickzahl (Klicks am Druckregler stoppen: Takt, tiefste Stellung, Pumpzeit), eckdruck (jede Ecke hinunterdrücken), gasbank (Gasdruck an der Handpumpe), fuenfbecher (Rücklauf auffangen), hubstopp (Hubzeit),
   korrhebel (Höhenkorrektor von Hand), behaelterhoch (Stand in der höchsten Stellung), gruentropf (Leck suchen, mit und ohne Motor), buchsentropf (Kühlwasser unter einer nassen Laufbuchse, das gehört zum Motor). Sie lesen ihre Werte aus Hydro.werte(j).
   Arbeiten: kugelab und kugelan (Kugel lösen und einschrauben), schraubzisch (Druck ablassen), luftaus (Druck aufbauen und auffüllen), klemmhoehe (Höhe an der Klemme einstellen), kolbendreh (Bremskolben mit Gewinde hineindrehen).
   Welches Teil welches Spiel bekommt, steht am Ende in HYDROPLAN. */
(() => {
  const { enge, brumm, takt, halten, finger, kreisen, rahmen, schluss, vorbei, sag, tx, taste, reihe, at, drehe, grundbild } = Griff, { box, disc, ring, P, L } = Zeichne;
  const { $, O, GELB, GRUEN, ROT, NACHT, HELL, LOCH, rnd, f1, komma, zeig, wahl, waehlt, falsch } = Griff.helfer, H = Hydro, GRUND = '#4d5654', ALU = 'url(#mAlu)', STAHL = 'url(#mStahl)', GUMMI = '#262b2e', MATT = '#aebab2', KUGEL = '#4d6b58';
  const ende = (f, t) => schluss(Math.min(3, f), t), nah = (p, x, y, r) => Math.hypot(p[0] - x, p[1] - y) < r, wieder = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join(''), tropfen = (x, y, r) => `<path d="M${f1(x)} ${f1(y - r * 1.8)}q${f1(r)} ${f1(r * 1.3)} ${f1(r)} ${f1(r * 1.9)}a${f1(r)} ${f1(r)} 0 0 1 ${f1(-2 * r)} 0q0 ${f1(-r * .6)} ${f1(r)} ${f1(-r * 1.9)}z" fill="${H.LHM}" stroke="${O}" stroke-width="1"/>`;
  const KUGELNAME = { kugelv1: 'Vorn links', kugelv2: 'Vorn rechts', kugelh1: 'Hinten links', kugelh2: 'Hinten rechts', speicher: 'Hauptspeicher', senkkugel: 'Senksperre' };
  /** Manometer: Mitte x, y, Radius r, Skala bis max, Zahlen bei jedem zweiten Strich */
  const uhr = (id, x, y, r, max, schritt) => { const grad = (p) => -130 + enge(p / max, 0, 1.03) * 260, n = Math.round(max / schritt), ort = (p, q) => [x + Math.sin(grad(p) / 57.3) * q, y - Math.cos(grad(p) / 57.3) * q];
    return { ort, wert: (q) => enge((Math.atan2(q[0] - x, y - q[1]) * 57.3 + 130) / 260, 0, 1) * max,
      bild: `${disc(x, y, r + 5, '#30383c')}${disc(x, y, r, '#f1f2ee')}${wieder(n + 1, (i) => `<g transform="rotate(${f1(grad(i * schritt))} ${x} ${y})">${L(`M${x} ${y - r + 3}v${i % 2 ? 6 : 10}`, O, i % 2 ? 1.4 : 2.2)}</g>${i % 2 ? '' : tx(...ort(i * schritt, r - 21).map((v, k) => f1(v + k * 4)), String(i * schritt), 12)}`)}${tx(x, y + r * .66, 'bar', 12, '#59646a')}<path id="${id}" d="M${x - 2.4} ${y + 10}L${x - 1} ${y - r + 12}h2L${x + 2.4} ${y + 10}Z" fill="${ROT}" stroke="${O}" stroke-width=".8"/>${disc(x, y, 5.500, '#30383c')}`,
      stell: (p) => at(`#${id}`, { transform: `rotate(${f1(grad(p))} ${x} ${y})` }) }; };
  /** Das Auto von der Seite: Die Räder stehen, die Karosserie bewegt sich. stell(vorn, hinten) = Zentimeter über oder unter der normalen Höhe */
  const wagen = (o, x, y, k) => {
    const c = o.c, xv = c.fo, xh = c.fo + c.wb, rad = (q) => `<g transform="translate(${q} ${-c.R})">${CarArt.wheel(c.R, c.rim, false, c.bolzen)}</g>`;
    return { bild: `<g transform="translate(${x} ${y}) scale(${k})"><g id="wg">${CarArt.draw(c.id, { ...Karo.auto(o.j), ohneRad: 'alle' })}</g>${rad(xv)}${rad(xh)}</g>`, vorn: x + xv * k, hinten: x + xh * k, dach: y - c.H * k,
      stell: (v, h) => { const m = (v - h) / c.wb; at('#wg', { transform: `matrix(1 ${m.toFixed(4)} 0 1 0 ${(-v - m * xv).toFixed(2)})` }); } };
  };
  /** Hebel für die Höhe in der Mittelkonsole, oben ist hoch */
  const STUFEN = [['hoch', 34], ['mittel', 74], ['normal', 112], ['tief', 156]];
  const konsole = (x, da) => `${box(x - 30, 12, 60, 168, 12, '#2f383b')}${box(x - 5, 26, 10, 140, 5, '#11171a')}${STUFEN.map(([n, y]) => L(`M${x + 9} ${y}h9`, MATT, 2) + tx(x - 36, y + 5, n, 14, n === da ? GELB : MATT, 'end')).join('')}<g id="hk"></g>`, knauf = (x, y) => { $('#hk').innerHTML = `${box(x - 18, y - 9, 36, 18, 8, '#8b969b')}${L(`M${x - 9} ${f1(y - 2)}h18M${x - 9} ${f1(y + 3)}h18`, '#59646a', 1.600)}`; };

  // ---------- Prüfung: Klicks am Druckregler ----------
  function klickzahl(o) {
    const d = H.werte(o.j), lade = o.pid === 'hylade', tief = o.pid === 'hytief', wert = lade ? d.lade : tief ? d.tief : d.takt, lang = lade ? .9 + wert * .2 : .8 + wert * .05, PAUSE = 1.8, ziel = lade ? 1 : 2;
    let t = -rnd(.9, 1.4), klicks = 0, seit = 9, start = -1, zuletzt = -1, zahl = 0, uhrzeit = 0, f = 0, fertig = false, vor = 0;
    const svg = rahmen('klickzahl', { neu: 1, ...o, text: lade ? 'Beim ersten Klick fängt die Pumpe zu drücken an, beim zweiten ist sie fertig. Tipp genau bei beiden.' : `${tief ? 'Das Auto liegt ganz unten. ' : ''}Tipp dreimal hintereinander genau dann, wenn der Regler klickt. Die Uhr läuft im Zeitraffer.` },
      `${grundbild(GRUND)}${H.rohr('M-20 166H60')}${H.rohr('M128 166H176')}${H.duenn('M94 192V230')}<g id="kr">${box(52, 134, 84, 60, 7, ALU)}${disc(68, 148, 6, '#8d979b', 1)}${disc(68, 180, 6, '#8d979b', 1)}${box(100, 144, 24, 40, 4, '#aab4b8')}${H.kugel(94, 84, 42, H.bar(o.j, 'speicher'))}</g><g id="kw" opacity="0">${L('M34 130Q22 164 34 198M22 122Q6 164 22 206M154 130Q166 164 154 198M166 122Q182 164 166 206', GELB, 4)}</g>
      ${disc(234, 92, 50, '#30383c')}${disc(234, 92, 45, '#f1f2ee')}${wieder(12, (i) => `<g transform="rotate(${i * 30} 234 92)">${L('M234 51v7', O, 2)}</g>`)}<path id="kz" d="M232 98L233 56h2L236 98Z" fill="${ROT}"/>${disc(234, 92, 5, '#30383c')}${box(230, 34, 8, 10, 2, '#8b969b')}${box(192, 156, 84, 34, 8, '#182022')}${tx(234, 180, '', 22, HELL, 'middle', 'id="kt"')}${tx(94, 214, '', 15, GELB, 'middle', 'id="kp"')}`, taste('Klick!'));
    const stand = () => { zeig('kt', `${lade ? komma(uhrzeit, 1) : Math.round(uhrzeit)} s`); at('#kz', { transform: `rotate(${f1(uhrzeit * (lade ? 24 : 6))} 234 92)` }); }; stand();
    const frage = () => {
      fertig = true; uhrzeit = wert; stand(); $('#gk').insertAdjacentHTML('afterend', wahl(lade ? [['kurz', 'Zu kurz'], ['gut', 'Passt'], ['lang', 'Zu lang']] : tief ? [['oft', 'Klickt weiter'], ['gut', 'Fast still']] : [['oft', 'Viel zu oft'], ['gut', 'So gehört es']])); $('#gk').remove();
      const art = lade ? (wert < 3 ? 'kurz' : wert > 7 ? 'lang' : 'gut') : wert < 40 ? 'oft' : 'gut'; sag(lade ? `${komma(wert, 1)} Sekunden Pumpzeit. Was heißt das?` : `${wert} Sekunden zwischen zwei Klicks. Was heißt das?`);
      waehlt((r) => {
        if (r !== art) { f++; return falsch(lade ? 'Mit vollem Speicher sind es knapp fünf Sekunden. Vergleich noch einmal.' : 'Ein dichter Kreis klickt rund einmal in der Minute. Vergleich noch einmal.'); }
        ende(f, { kurz: 'So schnell ist er nur voll, wenn fast nichts hineinpasst.', lang: 'Die Pumpe plagt sich. Da kommt zu wenig Öl.', oft: tief ? 'Auch ganz unten geht der Druck gleich schnell verloren.' : 'Der Druck verschwindet, kaum dass er da ist.', gut: lade ? 'Der Speicher nimmt, was er soll.' : tief ? 'Ganz unten hält der Kreis seinen Druck.' : 'Ein ruhiger, dichter Kreis.' }[art]);
      });
    };
    const zaehlt = (n) => { // Der n-te Klick ist getroffen
      if (n === zuletzt) return; if (lade && start < 0 && n % 2 === 0) return sag('Das war der zweite Klick, jetzt hat die Pumpe Pause. Wart auf den nächsten ersten.');
      if (start >= 0 && n !== zuletzt + 1) { start = -1; zahl = 0; }
      Ton.raste(); if (start < 0) { start = n; zahl = 0; uhrzeit = 0; sag('Die Uhr läuft. Jetzt beim nächsten Klick.'); } else { zahl++; if (zahl >= ziel) { zuletzt = n; return frage(); } sag('Und noch einmal, damit es kein Zufall ist.'); start = n; uhrzeit = 0; }
      zuletzt = n;
    };
    $('#gk').onclick = () => { if (vorbei() || fertig) return; if (seit < .34) return zaehlt(klicks); vor = .16; };
    takt(svg, (dt) => {
      if (vorbei() || fertig) return false; t += dt; seit += dt; const zyklus = lade ? lang + PAUSE : lang, soll = t < 0 ? 0 : lade ? Math.floor(t / zyklus) * 2 + (t % zyklus >= lang ? 2 : 1) : Math.floor(t / lang) + 1;
      if (soll > klicks) { klicks = soll; seit = 0; Ton.klick(); Ton.klack(); brumm(18); if (vor > 0) { vor = 0; zaehlt(klicks); if (fertig || vorbei()) return false; } }
      if (vor > 0) { vor -= dt; if (vor <= 0) { f++; start = -1; zahl = 0; falsch('Da war kein Klick. Schau auf den Regler und tipp, wenn er zuckt. Von vorn.'); } }
      if (start >= 0) uhrzeit += dt / lang * wert; if (start >= 0 && uhrzeit > wert * 1.5) { start = -1; zahl = 0; uhrzeit = 0; sag('Einen Klick verpasst. Noch einmal von vorn.', 'rot'); }
      const pumpt = lade && klicks % 2 === 1; at('#kw', { opacity: f1(Math.max(0, 1 - seit * 3.2)) }); at('#kr', { transform: `translate(${seit < .16 ? 2 : 0} ${pumpt ? f1(Math.sin(t * 60) * .7) : 0})` }); zeig('kp', pumpt ? 'Die Pumpe arbeitet' : ''); if (pumpt && Math.random() < dt * 14) Ton.surr(); stand(); return true;
    });
  }

  // ---------- Prüfung: Jede Ecke hinunterdrücken ----------
  function eckdruck(o) {
    const d = H.werte(o.j), W = wagen(o, 26, 196, .55), weich = { vl: 8, vr: 8, hl: 8, hr: 8 }; d.ecke.forEach((e) => { weich[e] = .5; }); d.halb.forEach((e) => { weich[e] = 4; });
    const schlecht = [...d.ecke, ...d.halb, ...d.hupf], art = !schlecht.length ? 'gut' : schlecht.length === 2 && schlecht[0][0] === schlecht[1][0] ? schlecht[0][0] : schlecht[0][0] === 'h' ? 'he' : schlecht[0], wert = {}; let seite = 'l', hand = null, y0 = 0, weg = 0, nach = null, f = 0;
    const svg = rahmen('eckdruck', { neu: 1, ...o, text: 'Drück das Auto über jedem Rad mit dem Finger nach unten und lass wieder los. Oben tippst du auf die andere Seite.' },
      `${grundbild('#dfe5dd')}<rect x="-40" y="196" width="380" height="60" fill="#8d9691"/><g id="eg">${W.bild}</g><g id="es">${box(196, 6, 98, 32, 8, '#2f383b')}${tx(245, 27, 'Andere Seite', 15, HELL)}</g>${tx(8, 27, '', 15, O, 'start', 'id="en"')}<g id="ew"></g><g id="ep"></g>`,
      wahl([['gut', 'Alle gleich'], ['v', 'Vorn beide'], ['h', 'Hinten beide'], ['vl', 'Nur vorn links'], ['vr', 'Nur vorn rechts'], ['he', 'Nur eine hinten']]).replace('gangwahl"', 'gangwahl" style="grid-template-columns:repeat(2,1fr);grid-auto-flow:row"'));
    const links = (e) => (e[0] === 'v') === (seite === 'l'), X = (e) => (links(e) ? 78 : 222), mal = () => {
      at('#eg', { transform: seite === 'l' ? '' : 'translate(300 0) scale(-1 1)' }); zeig('en', seite === 'l' ? 'Linke Seite' : 'Rechte Seite');
      $('#ew').innerHTML = ['v', 'h'].map((a) => { const e = a + seite; return tx(X(e), 60, `${a === 'v' ? 'vorn' : 'hinten'}: ${wert[e] === undefined ? '?' : `${komma(wert[e], 1)} cm`}`, 15, O); }).join('');
      $('#ep').innerHTML = hand ? `${L(`M${X(hand)} 74V${f1(92 + weg * 1.4)}`, O, 11)}${L(`M${X(hand)} 74V${f1(92 + weg * 1.4)}`, '#e8c39a', 7)}` : '';
    }, stell = (e, cm) => W.stell(e && e[0] === 'v' ? -cm : 0, e && e[0] === 'h' ? -cm : 0); mal(); stell('', 0);
    finger(svg, { ab: (p) => {
      if (vorbei()) return; if (p[1] < 44 && p[0] > 190) { seite = seite === 'l' ? 'r' : 'l'; nach = null; stell('', 0); Ton.tack(.4); mal(); return; }
      if (p[1] < 66 || p[1] > 200) return; hand = (p[0] < 150) === (seite === 'l') ? `v${seite}` : `h${seite}`; y0 = p[1]; weg = 0; nach = null; mal();
    }, zug: (p) => {
      if (!hand || vorbei()) return; const q = enge((p[1] - y0) / 42, 0, 1); weg = q * weich[hand]; if (weich[hand] < 1 && q > .6 && Math.random() < .12) Ton.klong(); stell(hand, weg * 1.5); mal(); if (q > .9 && wert[hand] === undefined) { wert[hand] = weich[hand]; Ton.raste(); mal(); }
    }, auf: () => { if (!hand) return; nach = { e: hand, a: weg, t: 0 }; hand = null; mal(); } });
    takt(svg, (dt) => {
      if (vorbei()) return false; if (nach) { nach.t += dt; const h = d.hupf.includes(nach.e), a = h ? nach.a * Math.exp(-nach.t * .55) * Math.cos(nach.t * 8.2) : nach.a * Math.exp(-nach.t * 3.4); stell(nach.e, a * 1.5); if (h && Math.random() < dt * 3) Ton.knarz(); if (nach.t > (h ? 4.2 : 1.6)) { stell('', 0); nach = null; } } return true;
    });
    waehlt((r) => {
      if (vorbei()) return; if (Object.keys(wert).length < 4) return falsch('Du hast noch nicht alle vier gedrückt. Zwei sind auf der anderen Seite.');
      if (r !== art) { f++; return falsch(d.hupf.length ? 'Schau nicht nur, wie weit es hinuntergeht. Lass los und schau, wie es wieder heraufkommt.' : 'Vergleich die Zahlen auf beiden Seiten noch einmal.'); }
      ende(f, art === 'gut' ? 'Alle vier geben gleich weit nach und kommen ruhig zurück.' : d.hupf.length ? 'Dort schaukelt er nach, als hätte er keine Stoßdämpfer.' : d.halb.length ? 'Dort gibt er nur halb so weit nach.' : 'Dort steht er wie auf einem Holzklotz.');
    });
  }

  // ---------- Prüfung: Gasdruck an der Handpumpe ----------
  function gasbank(o) {
    const d = H.werte(o.j), soll = (k) => H.SOLL[H.KUGELN[k]][0], schwach = Object.keys(H.KUGELN).sort((a, b) => d.gas[a] / soll(a) - d.gas[b] / soll(b))[0], alle = Object.keys(d.falsch), k = d.gas[schwach] / soll(schwach) < .9 ? schwach : alle[0] || ['kugelv1', 'kugelh2', 'speicher'][Math.floor(rnd(0, 3))], gas = d.gas[k], U = uhr('gb', 222, 92, 64, 100, 10);
    let n = 0, p = 0, w = 0, oben = true, marke = -1, f = 0, spur = [], y0 = 0, w0 = 0, an = false;
    const kurve = (q) => (gas < 2 ? q * 9 : q <= 4 ? gas * q / 4 : gas / (1 - (q - 4) / 20));
    const svg = rahmen('gasbank', { neu: 1, ...o, text: 'Zieh den Hebel auf und ab. Zuerst springt die Nadel, dann geht sie nur noch langsam weiter. Tipp am Manometer dorthin, wo das anfängt.' },
      `${grundbild('#5b6668')}<rect x="-40" y="196" width="380" height="40" fill="#8a6b45"/>${H.rohr('M126 176H222V152')}${box(66, 150, 66, 48, 6, ALU)}${box(86, 132, 26, 20, 3, STAHL)}${H.kugel(99, 88, 44, H.bar(o.j, k))}${tx(99, 32, KUGELNAME[k], 16, HELL)}<g id="gh"></g>${U.bild}<g id="gp"></g><g id="gm"></g>`, reihe(taste('Hier gibt sie nach'), taste('Steht nirgends still', 'gn', 'hell')));
    const mal = () => { $('#gh').innerHTML = `<g transform="translate(74 174) rotate(${f1(46 - w * 40)})">${L('M0 0H-60', O, 13)}${L('M0 0H-60', '#8b969b', 9)}${box(-70, -8, 34, 16, 7, '#c23a2d')}</g>${disc(74, 174, 8, STAHL)}`; U.stell(p); $('#gp').innerHTML = spur.map((v) => { const [x, y] = U.ort(v, 56); return `<circle cx="${f1(x)}" cy="${f1(y)}" r="3" fill="#3d5f7d"/>`; }).join('');
      if (marke >= 0) { const [x, y] = U.ort(marke, 72); $('#gm').innerHTML = `<g transform="translate(${f1(x)} ${f1(y)})">${disc(0, 0, 7, GELB)}</g>`; } }; mal();
    finger(svg, { ab: (q) => { if (vorbei()) return; if (nah(q, 222, 92, 80)) { if (n < 7) return sag('Pump noch weiter, dann siehst du, wo sie langsamer wird.'); marke = U.wert(q); Ton.tack(.4); mal(); return; } an = true; y0 = q[1]; w0 = w; },
      zug: (q) => { if (vorbei()) return; if (!an) { if (n >= 7 && nah(q, 222, 92, 100)) { marke = U.wert(q); mal(); } return; } w = enge(w0 + (q[1] - y0) / 62, 0, 1); if (oben && w > .85) { oben = false; if (p > 92) { sag('Mehr zeigt das Manometer nicht. Es reicht zum Ablesen.'); } else { n++; p = Math.min(98, kurve(n)); spur.push(p); Ton.klack(); } } else if (!oben && w < .2) { oben = true; Ton.tack(.2); } mal(); }, auf: () => { an = false; } });
    const satz = () => `${KUGELNAME[k]}: ${gas} bar. Außen steht ${H.bar(o.j, k)}.`;
    $('#gk').onclick = () => { if (vorbei()) return; if (n < 7) return falsch('Pump noch ein paar Mal, erst dann sieht man den Knick.'); if (marke < 0) return falsch('Tipp zuerst am Manometer auf die Stelle.'); if (gas < 2 || Math.abs(marke - gas) > 5) { f++; return falsch(gas < 2 ? 'Schau auf die blauen Punkte: Rücken sie irgendwo zusammen?' : 'Nicht ganz. Such, wo die blauen Punkte auf einmal eng beieinander liegen.'); } ende(f, satz()); };
    $('#gn').onclick = () => { if (vorbei()) return; if (n < 7) return falsch('Pump noch ein paar Mal, erst dann weißt du es.'); if (gas >= 2) { f++; return falsch('Doch. Irgendwo rücken die blauen Punkte eng zusammen.'); } ende(f, `${KUGELNAME[k]}: Sie steigt gleichmäßig bis zum Anschlag. Da ist kein Gas mehr, das nachgibt.`); };
  }

  // ---------- Prüfung: Fünf Schläuche, fünf Gläser ----------
  function fuenfbecher(o) {
    const d = H.werte(o.j), NAME = [['Brems-', 'ventil'], ['Korrektor', 'vorn'], ['Korrektor', 'hinten'], ['Zylinder', 'vorn'], ['Senk-', 'sperre']], X = (i) => 36 + i * 57, drin = [0, 0, 0, 0, 0], fall = [];
    let t = 0, laeuft = false, fertig = false, f = 0;
    const svg = rahmen('fuenfbecher', { neu: 1, ...o, text: 'Häng jeden Schlauch in sein Glas, indem du ihn antippst. Dann stoppst du genau eine Minute.' },
      `${grundbild(GRUND)}${box(-40, 40, 380, 16, 4, '#39434a')}${box(108, 4, 84, 30, 8, '#182022')}${tx(150, 26, '0 s', 20, HELL, 'middle', 'id="ft"')}${NAME.map((l, i) => `<rect id="fv${i}" x="${X(i) - 20}" width="40" y="180" height="0" fill="${H.LHM}"/><rect x="${X(i) - 22}" y="100" width="44" height="82" rx="4" fill="#dcebf0" opacity=".28"/><path d="M${X(i) - 22} 98v80q0 5 5 5h34q5 0 5 -5v-80" fill="none" stroke="#e9f1f3" stroke-width="2.4"/>${l.map((w, z) => tx(X(i), 198 + z * 13, w, 13, HELL)).join('')}`).join('')}<g id="fs"></g><g id="fd"></g>`, taste('Minute stoppen'));
    const mal = () => { $('#fs').innerHTML = drin.map((q, i) => H.duenn(q ? `M${X(i)} 52V112` : `M${X(i)} 52V74Q${X(i)} 90 ${X(i) + 16} 88`)).join(''); d.rueck.forEach((ml, i) => { const h = ml * .92 * Math.min(1.2, t / 60); at(`#fv${i}`, { y: f1(181 - h), height: f1(h) }); }); zeig('ft', `${Math.round(t)} s`, laeuft && t > 60 ? ROT : HELL); }; mal();
    finger(svg, { ab: (p) => {
      if (vorbei()) return; const i = [0, 1, 2, 3, 4].find((q) => Math.abs(p[0] - X(q)) < 27); if (i === undefined || p[1] < 40) return;
      if (fertig) { if (d.rueck[i] > 3) return ende(f, `${NAME[i].join(' ').replace('- ', '')}: ${d.rueck[i]} ml in einer Minute. Erlaubt sind drei.`); f++; return falsch(`Da ist kaum etwas drin, nur ${d.rueck[i]} ml.`); }
      if (!drin[i]) { drin[i] = 1; Ton.klick(); mal(); }
    }, zug() {}, auf() {} });
    $('#gk').onclick = () => {
      if (vorbei()) return; if (fertig) { if (d.rueck.some((ml) => ml > 3)) { f++; return falsch('Schau genau. In einem steht viel mehr als in den anderen.'); } return ende(f, 'Nirgends mehr als zwei Milliliter. Nach außen über die Schläuche geht nichts verloren.'); }
      if (!laeuft) { if (drin.includes(0)) { f++; return falsch('Da hängt noch ein Schlauch daneben. Das gibt eine schöne Sauerei.'); } laeuft = true; t = 0; Ton.klick(); zeig('gk', 'Stopp'); return; }
      laeuft = false; Ton.klick(); if (Math.abs(t - 60) > 5) { f++; falsch(t < 60 ? 'Zu früh. Bei 60 Sekunden stoppen. Du leerst die Gläser und beginnst neu.' : 'Zu spät. Bei 60 Sekunden stoppen. Du leerst die Gläser und beginnst neu.'); t = 0; zeig('gk', 'Minute stoppen'); mal(); return; }
      t = 60; fertig = true; mal(); zeig('gk', 'Überall nur Tropfen'); zeig('gt', 'Mehr als 3 ml in einer Minute sind zu viel. Tipp auf das Glas, in dem zu viel ist.'); sag('');
    };
    takt(svg, (dt) => {
      if (vorbei()) return false; if (laeuft) { t += dt * 11; d.rueck.forEach((ml, i) => { if (Math.random() < dt * Math.min(16, ml * .9)) fall.push([X(i), 116]); }); if (Math.random() < dt * 4) Ton.tack(.12); if (t > 78) { laeuft = false; f++; t = 0; zeig('gk', 'Minute stoppen'); falsch('Zu lang. Du leerst die Gläser und beginnst neu.'); } mal(); }
      fall.forEach((q) => { q[1] += dt * 170; }); while (fall.length && fall[0][1] > 172) fall.shift(); $('#fd').innerHTML = fall.map(([x, y]) => tropfen(x, y, 3)).join(''); return true;
    });
  }

  // ---------- Prüfung: Von ganz unten nach ganz oben ----------
  function hubstopp(o) {
    const [v, h] = H.werte(o.j).hub, lang = Math.max(v, h), tempo = lang / (2 + lang * .11), W = wagen(o, 60, 192, .4), UNTEN = -17, OBEN = 12, ist = { v: null, h: null }; let t = -1, f = 0;
    const svg = rahmen('hubstopp', { neu: 1, ...o, text: 'Stell den Hebel ganz hinauf. Tipp bei jeder Achse genau dann, wenn ihr Zeiger ganz oben ist.' },
      `${grundbild('#dfe5dd')}<rect x="-40" y="192" width="380" height="60" fill="#8d9691"/>${W.bild}${box(116, 8, 68, 32, 8, '#182022')}${tx(150, 31, '0 s', 21, HELL, 'middle', 'id="ut"')}${[[24, 'vorn'], [276, 'hinten']].map(([x, n]) => `${box(x - 7, 62, 14, 104, 7, '#2f383b')}${L(`M${x - 14} 70h28`, GELB, 4)}${tx(x, 52, n, 15, O)}`).join('')}<g id="uz"></g>`, `${taste('Hebel ganz hinauf')}${wahl([['v', 'Vorn oben'], ['h', 'Hinten oben']])}${wahl([['nix', 'Mehr kommt nicht']])}`);
    const auf = (s) => (t < 0 || !s ? 0 : Math.min(1, t / s)), mal = () => { const a = auf(v), b = auf(h); W.stell(UNTEN + (OBEN - UNTEN) * a, UNTEN + (OBEN - UNTEN) * b); $('#uz').innerHTML = [[24, a, ist.v], [276, b, ist.h]].map(([x, q, da]) => disc(x, 160 - q * 90, 9, da === null ? '#58b368' : GELB)).join(''); zeig('ut', `${Math.max(0, Math.round(t))} s`); }; mal();
    $('#gk').onclick = () => { if (vorbei() || t >= 0) return; t = 0; Ton.klack(); zeig('gk', 'Die Pumpe läuft'); sag('Schau auf beide Zeiger.'); };
    const satz = () => (v && h ? `Vorn ${v} Sekunden, hinten ${h}.${lang > 20 ? ' Das dauert viel zu lang.' : ''}` : `${v ? 'Vorn' : 'Hinten'} ${v || h} Sekunden. ${v ? 'Hinten' : 'Vorn'} rührt sich nichts.`), klar = () => { if ((ist.v !== null || !v) && (ist.h !== null || !h) && v && h) ende(f, satz()); };
    waehlt((r) => {
      if (vorbei()) return; if (t < 0) return falsch('Zuerst den Hebel ganz hinauf stellen.');
      if (r === 'nix') { const offen = [['v', v], ['h', h]].filter(([q, s]) => ist[q] === null && s); if (offen.length) { if (t < offen[0][1]) { f++; return falsch('Warte noch. Es bewegt sich ja noch etwas.'); } return falsch('Eine Achse ist oben, und du hast sie noch nicht gestoppt.'); } if (v && h) return; return t < lang + 6 ? falsch('Gib ihm noch ein paar Sekunden.') : ende(f, satz()); }
      if (ist[r] !== null) return; const s = r === 'v' ? v : h; if (!s) { f++; return falsch('Dort hat sich nichts bewegt.'); } if (t < s * .94) { f++; return falsch('Zu früh, der Zeiger ist noch nicht am gelben Strich.'); }
      ist[r] = s; Ton.raste(); if (t > s * 1.3 + 3) { f++; sag('Oben war er schon ein wenig früher.', 'rot'); } else sag(`${r === 'v' ? 'Vorn' : 'Hinten'}: ${s} Sekunden.`, 'gut'); mal(); klar();
    });
    takt(svg, (dt) => { if (vorbei()) return false; if (t >= 0) { t += dt * tempo; if (t < lang && Math.random() < dt * 9) Ton.surr(); mal(); } return true; });
  }

  // ---------- Prüfung: Höhenkorrektor von Hand ----------
  function korrhebel(o) {
    const korr = H.werte(o.j).korr, art = korr || 'gut', LX = 70, LY = 98; let y = 0, an = false, zeit = 0, hoch = 0, war = 0, zerr = 0, f = 0;
    const svg = rahmen('korrhebel', { neu: 1, ...o, text: 'Der Motor läuft. Zieh den Hebel mit dem Finger nach unten, halt ihn dort und schau auf das Heck.' },
      `${grundbild('#46504e')}${box(-40, 178, 220, 14, 6, '#a5afb3')}${tx(66, 212, 'Stabilisator', 14, MATT)}<g id="ks"></g>${box(112, 66, 60, 62, 7, ALU)}${disc(128, 80, 5, '#8d979b', 1)}${disc(158, 114, 5, '#8d979b', 1)}${H.rohr('M172 80H200')}${H.duenn('M172 114H200')}<g id="kl"></g>
      <g id="kb">${P('M196 126Q200 70 246 66H330V8H200Z', '#6f8792')}${L('M196 126Q200 70 246 66', '#9db4bd', 4)}</g>${disc(262, 150, 42, '#1c2022')}${disc(262, 150, 25, '#8b969b')}${disc(262, 150, 7, '#59646a')}${L('M190 194H330', '#8d9691', 6)}<g id="kp"></g>`, `${wahl([['fest', 'Sitzt fest'], ['lose', 'Stange hängt']])}${wahl([['gut', 'Folgt nach zwei Sekunden']])}`);
    const mal = () => {
      const s = `M118 98L${LX} ${f1(LY + y)}`; $('#kl').innerHTML = `${L(s, O, 13)}${L(s, '#c9ced0', 9)}${disc(118, 98, 9, STAHL)}${disc(LX, LY + y, 9, GELB)}`;
      const st = korr === 'lose' ? `M34 ${178}L20 122` : `M${LX} ${f1(LY + y + 6)}V176`; $('#ks').innerHTML = `${L(st, O, 10)}${L(st, '#aab4b8', 6)}${korr === 'lose' ? disc(20, 120, 8, '#59656a') + disc(34, 178, 7, '#59656a') : disc(LX, 178, 7, '#59656a')}`;
      at('#kb', { transform: `translate(0 ${f1(-hoch * 22)})` }); $('#kp').innerHTML = Math.abs(hoch) > .06 && an ? `<path d="M288 46l12 -16l12 16h-7v14h-10v-14z" fill="${GELB}" stroke="${O}"/>` : '';
    }; mal();
    finger(svg, { ab: (p) => { an = !vorbei() && nah(p, LX, LY + y, 40); }, zug: (p) => { if (!an || vorbei()) return; const z = enge(p[1] - LY, -34, 38); if (korr === 'fest') { y = enge(z, -2, 2); if (Math.abs(z) > 14 && Math.random() < .12) Ton.knarz(); } else y = z; mal(); }, auf: () => { if (!an || vorbei()) return; an = false; if (korr !== 'fest' && zeit > .3 && zeit < 2 && !war) sag('Zu kurz. Er antwortet absichtlich erst nach zwei Sekunden.'); y = 0; zeit = 0; mal(); } });
    takt(svg, (dt) => {
      if (vorbei()) return false; if (an && korr === 'fest') zerr += dt; if (an && Math.abs(y) > 14) { zeit += dt; if (zeit > 2) { hoch = enge(hoch + dt * .5 * Math.sign(y), -.4, 1); if (Math.random() < dt * 9) Ton.pfff(); if (Math.abs(hoch) > .3) war = 1; } } else if (hoch) { hoch *= Math.exp(-dt * .5); if (Math.abs(hoch) < .02) hoch = 0; } mal(); return true;
    });
    waehlt((r) => {
      if (vorbei()) return; if (korr === 'fest' ? zerr < .8 : !war) return falsch(korr === 'fest' ? 'Zieh zuerst einmal kräftig am Hebel.' : 'Zieh den Hebel hinunter und bleib dort, bis sich am Heck etwas tut.');
      if (r !== art) { f++; return falsch('Schau noch einmal: Rührt sich der Hebel? Und hängt die Stange an ihm?'); }
      ende(f, { fest: 'Keinen Millimeter. Der sitzt fest.', lose: 'Der Höhenkorrektor arbeitet. Nur zieht niemand an ihm.', gut: 'Er lässt sich leicht bewegen, und das Heck folgt.' }[art]);
    });
  }

  // ---------- Prüfung: Behälter in der höchsten Stellung ----------
  function behaelterhoch(o) {
    const d = H.werte(o.j), art = d.stand ? 'wenig' : d.blasen ? 'blasen' : d.farbe !== 'gruen' || d.sieb ? 'braun' : 'gut', SOLL = { hoch: 118, mittel: 96, normal: 80, tief: 58 }, tiefer = d.stand ? 34 : 0; let wo = 'tief', y = 156, spiegel = SOLL.tief + tiefer, an = false, f = 0; const b = [];
    const svg = rahmen('behaelterhoch', { neu: 1, ...o, text: 'Der Motor läuft. Zieh den Hebel in die Stellung, in der man den Stand abliest. Dann schau in den Behälter.' },
      `${grundbild('#566063')}${konsole(92)}${box(150, 36, 136, 150, 14, '#cfd8c8')}<clipPath id="bc"><rect x="160" y="46" width="116" height="132" rx="8"/></clipPath><g clip-path="url(#bc)"><rect x="160" y="46" width="116" height="132" fill="#eef2ea"/><rect id="bs" x="160" width="116" height="140" fill="${H.FARBE[d.farbe]}" opacity=".85"/>${[178, 236].map((x) => box(x, 46, 26, 42, 4, d.sieb ? '#6b5a3a' : '#f4f5ee') + L(`M${x + 4} 58h18M${x + 4} 68h18M${x + 4} 78h18`, d.sieb ? '#4c3f27' : '#9aa5aa', 2)).join('')}<g id="bb"></g></g>${L('M160 108H276', ROT, 2.400)}${L('M160 134H276', ROT, 2.400)}${tx(270, 104, 'max', 13, O, 'end')}${tx(270, 149, 'min', 13, O, 'end')}${box(202, 22, 32, 18, 5, '#2f7a45')}`, `${wahl([['gut', 'Alles gut'], ['wenig', 'Zu wenig']])}${wahl([['blasen', 'Luftblasen'], ['braun', 'Braun, trüb']])}`);
    knauf(92, y); const ziel = () => SOLL[wo] + tiefer;
    finger(svg, { ab: (p) => { an = !vorbei() && nah(p, 92, y, 40); }, zug: (p) => { if (!an || vorbei()) return; y = enge(p[1], 34, 156); knauf(92, y); }, auf: () => { if (!an) return; an = false; const [n, z] = STUFEN.reduce((a, q) => (Math.abs(q[1] - y) < Math.abs(a[1] - y) ? q : a)); y = z; knauf(92, y); if (n !== wo) { wo = n; Ton.klack(); } } });
    takt(svg, (dt) => {
      if (vorbei()) return false; const z = ziel(); if (Math.abs(z - spiegel) > .5) { spiegel += Math.sign(z - spiegel) * dt * 30; if (Math.random() < dt * 5) Ton.surr(); } at('#bs', { y: f1(spiegel + Math.sin(performance.now() / 400) * .8) });
      if (d.blasen && Math.random() < dt * 9) b.push([rnd(168, 268), 176]); b.forEach((q) => { q[1] -= dt * 40; }); while (b.length && b[0][1] < spiegel) b.shift(); $('#bb').innerHTML = b.filter((q) => q[1] > spiegel).map(([x, q]) => `<circle cx="${f1(x)}" cy="${f1(q)}" r="3.400" fill="#fff" stroke="#8fae96"/>`).join(''); return true;
    });
    waehlt((r) => {
      if (vorbei()) return; if (wo !== 'hoch') { f++; return falsch({ tief: 'Ganz unten ist das Öl aus den Zylindern in den Behälter gelaufen. So sieht er immer voll aus.', normal: 'In der Fahrstellung stimmt der Stand nicht. Es gibt nur eine Stellung zum Ablesen.', mittel: 'Noch nicht. Es gibt nur eine Stellung zum Ablesen.' }[wo]); }
      if (Math.abs(ziel() - spiegel) > 1.5) return falsch('Er hebt sich noch. Wart, bis der Stand ruhig ist.');
      if (r !== art) { f++; return falsch('Schau genau: Wo steht das Öl, welche Farbe hat es, und bewegt sich etwas darin?'); }
      ende(f, { gut: 'Zwischen den Strichen, grün und klar.', wenig: 'Unter dem unteren Strich. Irgendwo ist es geblieben.', blasen: 'Lauter kleine Blasen. Irgendwo kommt Luft hinein.', braun: d.sieb ? 'Braun, und an den Sieben klebt der Schlamm.' : 'Braun und trüb. LHM ist grün, wenn es gesund ist.' }[art]);
    });
  }

  // ---------- Prüfung: Wo tropft es grün? ----------
  function gruentropf(o) {
    const leck = H.werte(o.j).leck, ORT = { ruecklauf: [101, 112], rohr: [188, 244], zylinder: [61, 366], pumpe: [286, 54] }[leck], AN = { rohr: [1, 0], pumpe: [1, 0], ruecklauf: [0, 1], zylinder: [1, 1] }[leck] || [0, 0]; let an = 0, seit = 0, f = 0, gesehen = false, n = 0; const zeit = [0, 0], q = [], fleck = [];
    const svg = rahmen('gruentropf', { neu: 1, ...o, text: 'Schau mit laufendem und mit stehendem Motor, wo es grün wird. Dann tipp auf die Stelle.' }, `${Griff.szene({ ...o, key: 'hydro.' }, 0, 0)}<g id="gf"></g><g id="gd"></g>`, reihe(taste('Motor starten'), taste('Alles trocken', 'gn', 'hell')), '0 0 360 400');
    $('#gk').onclick = () => { if (vorbei()) return; an = 1 - an; seit = 0; zeig('gk', an ? 'Motor abstellen' : 'Motor starten'); if (an) Ton.surr(); else Ton.klack(); };
    $('#gn').onclick = () => { if (vorbei()) return; if (zeit[1] < 2.5) return falsch('Mit laufendem Motor hast du noch nicht lang genug geschaut.'); if (zeit[0] < 2.5) return falsch('Mit stehendem Motor hast du noch nicht lang genug geschaut.'); if (leck) { f++; return falsch('Irgendwo wird es grün. Schau noch einmal, mit Motor und ohne.'); } ende(f, 'Alles trocken, mit Motor und ohne.'); };
    finger(svg, { ab: (p) => { if (vorbei()) return; if (ORT && gesehen && nah(p, ...ORT, 44)) return ende(f, { ruecklauf: 'Ein dünner Rücklaufschlauch. Er tropft nur, wenn der Motor steht.', rohr: 'Die Druckleitung nach hinten. Es nebelt nur, solange der Motor läuft.', zylinder: 'Der Federzylinder hinten links. Er tropft immer.', pumpe: 'Die Hydraulikpumpe. Der Riemen verteilt das Öl im ganzen Motorraum.' }[leck]); f++; falsch('Dort ist es trocken.'); }, zug() {}, auf() {} });
    takt(svg, (dt) => {
      if (vorbei()) return false; seit += dt; zeit[an] += dt; if (an && Math.random() < dt * 9) Ton.tack(.08);
      if (ORT && AN[an ? 0 : 1] && seit > 1.3 && (n -= dt) < 0) { gesehen = true; const [x, y] = ORT; if (leck === 'rohr') { n = .07; const w = rnd(0, 6.3); q.push({ x, y, vx: Math.cos(w) * 26, vy: Math.sin(w) * 26, t: 0, m: 1.3, r: rnd(2, 4) }); } else if (leck === 'pumpe') { n = .13; const w = rnd(1.4, 4.4); q.push({ x: x + 18, y, vx: Math.cos(w) * 70, vy: Math.sin(w) * 60 + 20, t: 0, m: .9, r: 2.6 }); } else { n = .55; Ton.tack(.3); q.push({ x: x + rnd(-3, 3), y, vx: 0, vy: 46, t: 0, m: .6, r: 3.4 }); if (fleck.length < 9) fleck.push([x + rnd(-6, 6), y + 28 + rnd(-3, 3), rnd(5, 9)]); } }
      q.forEach((w) => { w.t += dt; w.x += w.vx * dt; w.y += w.vy * dt; }); for (let i = q.length - 1; i >= 0; i--) if (q[i].t > q[i].m) q.splice(i, 1);
      $('#gf').innerHTML = fleck.map(([x, y, r]) => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(r)}" ry="${f1(r * .6)}" fill="${H.LHM}" stroke="#2c6b3c" stroke-width="1"/>`).join(''); $('#gd').innerHTML = q.map((w) => (leck === 'rohr' ? `<circle cx="${f1(w.x)}" cy="${f1(w.y)}" r="${f1(w.r + w.t * 5)}" fill="#a7e0b0" opacity="${f1(.75 - w.t * .5)}"/>` : tropfen(w.x, w.y, w.r))).join(''); return true;
    });
  }

  // ---------- Prüfung: Kühlwasser unter einer nassen Laufbuchse ----------
  function buchsentropf(o) {
    const { n } = PROBEN.buchsenblick.mess(o.j), X = (i) => 44 + i * 70, Y = 142, U = uhr('bu', 246, 52, 36, 2, .5); let p = 0, an = false, min = 0, f = 0, naechst = 0, gesehen = false; const q = [];
    const svg = rahmen('buchsentropf', { neu: 1, ...o, text: 'Du liegst unter dem Motor. Pump das Kühlsystem auf 1,4 bar und wart fünf Minuten. Dann tipp auf den Zylinder, an dem Wasser herunterläuft. Öl tropft hier immer.' },
      `${grundbild('#3b4447')}${box(-20, 96, 340, 96, 8, ALU)}${wieder(4, (i) => `${disc(X(i), Y, 33, '#6f7a7f')}${disc(X(i), Y, 30, '#8d979b')}${disc(X(i), Y, 25, '#c5ccd0')}${box(X(i) - 9, Y - 22, 18, 44, 6, '#8f9a9e')}${disc(X(i), Y, 13, STAHL)}${tx(X(i), 212, String(i + 1), 17, HELL)}`)}${U.bild}${tx(16, 36, '', 21, HELL, 'start', 'id="bm"')}<g id="bt"></g>`, reihe(taste('Pumpen<small>halten</small>'), taste('Alles trocken', 'gn', 'hell')));
    U.stell(0); zeig('bm', '0 Minuten');
    halten($('#gk'), (dt) => { if (vorbei()) return; an = true; p = Math.min(2, p + dt * .55); if (Math.random() < dt * 7) Ton.pfff(); U.stell(p); }, () => { an = false; if (vorbei()) return; if (p > 1.62) { f++; p = 1.4; U.stell(p); falsch('Zu viel! Bei 1,6 bar bläst der Deckel ab. Du lässt wieder ab.'); } else if (p < 1.25) sag('Noch zu wenig. Bis 1,4 bar.'); else sag('Der Druck steht. Jetzt schauen.', 'gut'); });
    const tropf = (i, wasser) => { const w = wasser ? .7 : rnd(0, 6.283), r = wasser ? 31 : rnd(4, 12); q.push({ x: X(i) + Math.cos(w) * r, y: Y + Math.sin(w) * r, t: 0, wasser }); };
    takt(svg, (dt) => {
      if (vorbei()) return false; if (!an && p > 1.25 && min < 9) { min += dt * 1.6; zeig('bm', `${Math.floor(min)} Minuten`); }
      if ((naechst -= dt) < 0) { naechst = .42; if (n && min > 3 && Math.random() < .62) { tropf(n - 1, 1); gesehen = true; Ton.tack(.25); } else if (Math.random() < .5) tropf(Math.floor(rnd(0, 4)), 0); }
      q.forEach((w) => { w.t += dt; w.y += dt * (w.t < .5 ? 6 : 95); }); for (let i = q.length - 1; i >= 0; i--) if (q[i].y > 224) q.splice(i, 1);
      $('#bt').innerHTML = q.map((w) => `<path class="${w.wasser ? 'wasser' : 'oel'}" d="M${f1(w.x)} ${f1(w.y - 9)}q5 7 5 11a5 5 0 0 1 -10 0q0 -4 5 -11z" fill="${w.wasser ? '#8fd3e8' : '#6b4a1f'}" stroke="${O}" stroke-width="1"/>`).join(''); return true;
    });
    finger(svg, { ab: (k) => { if (vorbei() || k[1] < 96) return; const i = [0, 1, 2, 3].find((v) => Math.abs(k[0] - X(v)) < 35); if (i === undefined) return; if (min < 3) return falsch('Zuerst Druck aufbauen und ein paar Minuten warten.'); if (n && gesehen && i === n - 1) return ende(f, `Zylinder ${n}: Zwischen Buchse und Block läuft Wasser herunter.`); f++; falsch('Dort tropft nur Öl vom Pleuel. Wasser ist hell und kommt vom Rand der Buchse.'); }, zug() {}, auf() {} });
    $('#gn').onclick = () => { if (vorbei()) return; if (min < 5) return falsch('Gib ihm fünf Minuten unter Druck.'); if (n) { f++; return falsch('Schau genauer. Nicht jeder Tropfen ist braun.'); } ende(f, 'Nur ein paar Tropfen Öl vom Pleuel. Alle Buchsen sind dicht.'); };
  }

  // ---------- Arbeit: Kugel abschrauben ----------
  const kugelbild = (o, X, Y, r) => H.kugel(X, Y, r, H.bar(o.j, o.key.split('.')[1]));
  function kugelab(o) {
    const X = 138, Y = 116; let w = 0, kraft = 0, lose = false, weg = 0, zu = 0, f = 0, nass = 0;
    const svg = rahmen('kugelab', { titel: 'Kugel lösen', text: 'Leg den Bandschlüssel um die Kugel und mal Kreise gegen den Uhrzeigersinn. Nach einer Vierteldrehung geht es mit der Hand.', ...o }, `${grundbild(GRUND)}${box(-40, 92, 380, 48, 6, '#39434a')}${H.loch(X, Y)}<g id="gu"></g><g id="gz"></g>`);
    const mal = () => {
      const h = lose ? enge(weg / 700, 0, 1) : 0; $('#gu').innerHTML = `<g transform="translate(${f1(h * 7)} ${f1(-h * 10)})"><g transform="rotate(${f1(w)} ${X} ${Y})">${kugelbild(o, X, Y, 62 + h * 4)}${lose ? '' : `${ring(X, Y, 62, 9, '#c9a24a')}${box(X + 56, Y - 8, 96, 16, 7, '#3d5f7d')}${box(X + 50, Y - 14, 22, 28, 4, '#59646a')}`}</g></g>`;
      $('#gz').innerHTML = wieder(Math.floor(nass), (i) => tropfen(X - 40 + i * 17, 200 + (i % 2) * 7, 4));
    }; mal();
    const k = kreisen((g) => {
      if (vorbei()) return; if (g > 0) { zu += g; if (zu > 100) { zu = 0; f++; Ton.knarz(); falsch('Das ist zu. Auf geht sie gegen den Uhrzeigersinn, wie jede Schraube.'); } return; } zu = 0;
      if (!lose) { kraft -= g; w += g * (kraft > 150 ? .5 : .06); if (Math.random() < .07) Ton.knarz(); if (w < -40) { lose = true; Ton.klong(); brumm(50); sag('Lose! Weiter mit der Hand, die Wanne steht darunter.', 'gut'); } } else { weg -= g; w += g; nass = Math.min(6, weg / 110); if (Math.random() < .08) Ton.raste(); if (weg > 700) { Ton.klack(); return ende(f, 'Ab. Ein wenig LHM kommt immer mit, dafür steht die Wanne da.'); } } mal();
    }); finger(svg, { ab: k.ab, zug: k.zug, auf() {} });
  }

  // ---------- Arbeit: Kugel einschrauben ----------
  function kugelan(o) {
    const X = 138, Y = 116; let ring1 = false, w = 0, weg = 0, fest = 0, f = 0;
    const svg = rahmen('kugelan', { titel: 'Neue Kugel einschrauben', text: 'Tipp auf den neuen Dichtring, damit er eingeölt wird. Dann im Uhrzeigersinn, bis sie anliegt, und nur mit der Hand festziehen.', ...o }, `${grundbild(GRUND)}${box(-40, 92, 380, 48, 6, '#39434a')}${H.loch(X, Y)}<g id="gu"></g><g id="gr"></g>${box(250, 30, 24, 156, 8, '#182022')}<rect x="253" y="74" width="18" height="34" fill="${GRUEN}" opacity=".75"/><rect id="gv" x="253" width="18" fill="${GELB}"/>${tx(262, 204, 'Kraft', 14, HELL)}`, taste('Sitzt'));
    const mal = () => { const h = 1 - enge(weg / 620, 0, 1); $('#gu').innerHTML = ring1 ? `<g transform="translate(${f1(h * 7)} ${f1(-h * 10)}) rotate(${f1(w)} ${X} ${Y})">${kugelbild(o, X, Y, 62 + h * 4)}</g>` : ''; $('#gr').innerHTML = ring1 ? '' : `<g class="nz">${ring(40, 60, 19, 7, '#23282b')}${ring(40, 60, 19, 2, H.LHM)}</g>${tx(40, 104, 'Dichtring', 14, HELL)}`; at('#gv', { y: f1(183 - fest * 150), height: f1(fest * 150) }); }; mal();
    const k = kreisen((g) => {
      if (vorbei()) return; if (!ring1) return sag('Zuerst den neuen Dichtring einölen und einlegen.'); if (g < 0) { weg = Math.max(0, weg + g); fest = Math.max(0, fest + g * .004); w += g; return mal(); }
      if (weg < 620) { weg += g; w += g; if (Math.random() < .08) Ton.raste(); if (weg >= 620) { Ton.klack(); sag('Sie liegt an. Jetzt nur noch mit der Kraft einer Hand.'); } } else { fest = Math.min(1, fest + g * .0042); w += g * .16; if (Math.random() < .06) Ton.knarz(); if (fest > .82) { fest = .3; f++; falsch('Viel zu fest! Den Rest macht der Öldruck, und so bekommt sie beim nächsten Mal keiner mehr auf.'); } } mal();
    }); finger(svg, { ab: (p) => { if (!ring1 && nah(p, 40, 60, 40)) { ring1 = true; Ton.wisch(); sag('Eingeölt und eingelegt. Der alte bleibt nie drin.', 'gut'); return mal(); } k.ab(p); }, zug: k.zug, auf() {} });
    $('#gk').onclick = () => { if (vorbei()) return; if (!ring1) return falsch('Ohne neuen Dichtring läuft sie aus.'); if (fest < .5) return falsch(weg < 620 ? 'Sie liegt noch nicht an. Weiter im Uhrzeigersinn.' : 'Noch zu locker, bis in den grünen Bereich.'); if (fest > .73) f++; ende(f, fest > .73 ? 'Etwas fester als nötig, aber dicht.' : 'Handfest. Den Rest macht der Druck.'); };
  }

  // ---------- Arbeit: Druck ablassen ----------
  function schraubzisch(o) {
    const X = 162, Y = 76, U = uhr('zu', 248, 76, 42, 200, 50); let y = 112, wo = 'normal', an = false, w = 0, druck = 158, sinkt = 0, f = 0;
    const svg = rahmen('schraubzisch', { titel: 'Druck ablassen', text: 'Stell den Hebel ganz hinunter. Dann öffnest du die Schraube am Druckregler um eine Umdrehung, mit Kreisen gegen den Uhrzeigersinn.', ...o }, `${grundbild(GRUND)}${konsole(84)}${H.rohr('M190 76H212')}${box(126, 38, 72, 78, 8, ALU)}${U.bild}<g id="zs"></g><g id="zd"></g>${tx(214, 150, '', 17, HELL, 'middle', 'id="zt"')}${tx(214, 174, '', 15, MATT, 'middle', 'id="zh"')}`, taste('Druck ist weg'));
    const mal = () => { $('#zs').innerHTML = `<g transform="rotate(${f1(w)} ${X} ${Y})">${disc(X, Y, 25, STAHL)}${box(X - 3, Y - 16, 6, 32, 2, LOCH)}${L(`M${X} ${Y - 20}V${Y - 25}`, ROT, 3)}</g>`; U.stell(druck); zeig('zt', w > -5 ? 'Schraube zu' : `${komma(-w / 360, 1)} Umdrehungen auf`); zeig('zh', druck < 2 ? 'kein Zischen mehr' : w < -200 ? 'zischt' : ''); }; mal(); knauf(84, y);
    const k = kreisen((g) => { if (vorbei()) return; if (wo !== 'tief') { if (g < 0 && w > -30) { w = Math.min(0, w + g); if (w < -25) { f++; w = 0; falsch('Zuerst den Hebel ganz hinunter. Sonst lassen die Höhenkorrektoren den Druck in den Zylindern stehen.'); } } return mal(); } w = Math.min(0, w + g); if (Math.random() < .07) Ton.raste(); if (w < -540) { w = -360; f++; falsch('Nicht weiter! Hinter der Schraube liegt eine kleine Stahlkugel, die springt dir sonst in den Motorraum.'); } mal(); });
    let hebel = false; finger(svg, { ab: (p) => { hebel = !vorbei() && nah(p, 84, y, 38); if (!hebel) k.ab(p); }, zug: (p) => { if (vorbei()) return; if (hebel) { y = enge(p[1], 34, 156); knauf(84, y); } else k.zug(p); }, auf: () => { if (!hebel) return; hebel = false; const [n, z] = STUFEN.reduce((a, q) => (Math.abs(q[1] - y) < Math.abs(a[1] - y) ? q : a)); y = z; knauf(84, y); if (n !== wo) { wo = n; Ton.klack(); if (n === 'tief') sag('Er legt sich hin. Jetzt die Schraube.', 'gut'); } } });
    takt(svg, (dt) => { if (vorbei()) return false; if (w < -200 && druck > 0) { druck = Math.max(0, druck - dt * (w < -300 ? 85 : 45)); sinkt += dt; if (Math.random() < dt * 14) Ton.pfff(); mal(); } return true; });
    $('#gk').onclick = () => { if (vorbei()) return; if (druck > 1) { f++; return falsch(w < -200 ? 'Es zischt noch. Wart, bis die Nadel ganz unten ist.' : 'Da stehen noch über 150 bar an. So ein Strahl geht durch die Haut.'); } ende(f, 'Kein Druck mehr, und das Auto liegt auf seinen Anschlägen.'); };
  }

  // ---------- Arbeit: Druck aufbauen ----------
  function luftaus(o) {
    const X = 84, Y = 70; let s = 0, luft = 4.2, w = -360, stand = .95, f = 0, fuell = false; const b = [], DA = rnd(.42, .56);
    const svg = rahmen('luftaus', { titel: 'Druck aufbauen', text: 'Die Schraube am Regler ist noch offen. Lass den Motor laufen, bis im Schlauch keine Blasen mehr kommen.', ...o },
      `${grundbild(GRUND)}${box(40, 26, 88, 88, 8, ALU)}<g id="ls"></g>${L('M84 114V150Q84 172 106 172H196', O, 17)}${L('M84 114V150Q84 172 106 172H196', '#dcebf0', 12)}${L('M84 114V150Q84 172 106 172H196', H.LHM, 9, .7)}<g id="lb"></g>${box(196, 48, 88, 140, 10, '#cfd8c8')}<rect id="lv" x="204" width="72" fill="${H.LHM}" opacity=".85"/>${L('M204 92H276', ROT, 2.400)}${L('M204 116H276', ROT, 2.400)}${tx(272, 88, 'max', 13, O, 'end')}${tx(272, 131, 'min', 13, O, 'end')}${box(224, 32, 32, 20, 5, '#2f7a45')}${tx(84, 206, '', 16, HELL, 'middle', 'id="lt"')}`, taste('Motor starten'));
    const mal = () => { $('#ls').innerHTML = `<g transform="rotate(${f1(w)} ${X} ${Y})">${disc(X, Y, 27, STAHL)}${box(X - 3, Y - 17, 6, 34, 2, LOCH)}${L(`M${X} ${Y - 21}V${Y - 27}`, ROT, 3)}</g>`; const y = 180 - stand * 90; at('#lv', { y: f1(y), height: f1(180 - y) }); $('#lb').innerHTML = b.map((q) => { const x = q < 58 ? [84, 114 + q] : [84 + (q - 58), 172]; return `<circle cx="${f1(x[0])}" cy="${f1(x[1])}" r="3.600" fill="#fff" stroke="#7f9f88"/>`; }).join(''); zeig('lt', ['Motor steht', 'Schraube offen', 'Schraube zu', 'Er steht auf', 'Stand ablesen'][s]); }; mal();
    const k = kreisen((g) => { if (vorbei() || s !== 1) return; w = Math.min(0, w + g); if (Math.random() < .07) Ton.raste(); if (w > -20) { if (luft > .05) { w = -360; f++; falsch('Da kommen noch Blasen. Die Luft bliebe im Kreis, und er würde klickern und hüpfen.'); } else { w = 0; s = 2; Ton.klack(); zeig('gt', 'Der Druck steigt. Stell den Hebel ganz hinauf, denn nur dort liest man den Stand ab.'); zeig('gk', 'Hebel ganz hinauf'); sag('Zu. Der Regler klickt zum ersten Mal.', 'gut'); } } mal(); }); finger(svg, { ab: k.ab, zug: k.zug, auf() {} });
    $('#gk').onclick = () => {
      if (vorbei()) return; if (s === 0) { s = 1; Ton.surr(); zeig('gt', 'Wenn keine Blasen mehr kommen, dreh die Schraube im Uhrzeigersinn zu.'); zeig('gk', 'Motor läuft'); mal(); } else if (s === 1) falsch('Zuerst die Schraube zudrehen, sobald keine Blasen mehr kommen.'); else if (s === 2) { s = 3; Ton.klack(); zeig('gk', 'Er steht auf …'); mal(); }
    };
    halten($('#gk'), () => { if (s === 4 && !vorbei()) fuell = true; }, () => { if (!fuell || vorbei()) return; fuell = false; const y = 180 - stand * 90; if (y > 116) return sag('Noch unter dem unteren Strich. Weiter.'); if (y < 92) { f++; stand = DA; mal(); return falsch('Zu viel. Beim Hinunterlassen läuft er über. Du saugst wieder ab.'); } ende(f, 'Zwischen den Strichen, keine Blasen, und er steht wieder auf eigenen Beinen.'); });
    takt(svg, (dt) => {
      if (vorbei()) return false; if (s === 1) { if (Math.random() < dt * 9) Ton.surr(); if (luft > 0) { luft = Math.max(0, luft - dt); if (Math.random() < dt * (3 + luft * 3)) { b.push(0); } if (luft === 0) sag('Keine Blasen mehr.', 'gut'); } mal(); }
      for (let i = 0; i < b.length; i++) b[i] += dt * 95; while (b.length && b[0] > 168) { b.shift(); Ton.blubb(); }
      if (s === 3) { stand = Math.max(DA, stand - dt * .32); if (Math.random() < dt * 9) Ton.surr(); if (stand <= DA) { s = 4; zeig('gt', 'Er steht ganz oben, das Öl ist jetzt in den Zylindern. Füll nach, bis der Stand zwischen den Strichen ist.'); zeig('gk', 'Nachfüllen: halten'); } mal(); }
      if (fuell) { stand = Math.min(1.2, stand + dt * .16); if (Math.random() < dt * 8) Ton.blubb(); mal(); } return true;
    });
  }

  // ---------- Arbeit: Höhe vorn an der Klemme einstellen ----------
  function klemmhoehe(o) {
    const W = wagen(o, 44, 196, .5); let ist = o.neu ? rnd(-30, -20) : Math.max(24, H.werte(o.j).steht[0]) , soll = ist, w = ist, ruhig = 0, f = 0, x0 = 0, an = false, faul = 0; const war = [];
    const svg = rahmen('klemmhoehe', { titel: 'Höhe vorn einstellen', text: 'Schieb die Klemme auf dem Stabilisator nach links oder rechts. Der Höhenkorrektor antwortet erst nach zwei Sekunden, also kleine Schritte.', ...o }, `${grundbild('#dfe5dd')}<rect x="-40" y="196" width="380" height="60" fill="#8d9691"/>${W.bild}${box(8, 62, 18, 118, 9, '#2f383b')}<rect x="10" y="111" width="14" height="20" fill="${GRUEN}"/><g id="hz"></g>${box(60, 14, 230, 40, 10, '#39434a')}${L('M70 34H280', '#a5afb3', 11)}<g id="hx"></g>${tx(17, 52, 'vorn', 14, O)}`);
    const mal = () => { W.stell(ist / 3, 0); $('#hz').innerHTML = disc(17, 121 - ist * 1.1, 8, Math.abs(ist) < 5 ? GRUEN : GELB); $('#hx').innerHTML = `<g transform="translate(${f1(175 + w * 1.9)} 34)">${box(-17, -16, 34, 32, 6, GELB)}${L('M-6 -3l-5 3l5 3M6 -3l5 3l-5 3', O, 2.200)}</g>`; }; mal();
    finger(svg, { ab: (p) => { an = !vorbei() && p[1] < 66; x0 = p[0] - w * 1.9; }, zug: (p) => { if (!an || vorbei()) return; w = enge((p[0] - x0) / 1.9, -50, 50); ruhig = 0; if (Math.random() < .08) Ton.raste(); mal(); }, auf: () => { an = false; } });
    takt(svg, (dt) => {
      if (vorbei()) return false; war.push([0, w]); war.forEach((q) => { q[0] += dt; }); while (war.length && war[0][0] > 1.8) soll = war.shift()[1]; const d = soll - ist; if (Math.abs(d) > .4) { ist += Math.sign(d) * Math.min(Math.abs(d), dt * 17); if (Math.random() < dt * 7) Ton.pfff(); }
      if (!an && Math.abs(ist) < 5 && Math.abs(w) < 5) { ruhig += dt; if (ruhig > 1.6) { ende(f, 'Vorn steht er so hoch wie hinten, und die Klemme ist fest.'); return false; } } else ruhig = 0;
      if (!an && Math.abs(w) >= 5) { faul += dt; if (faul > 9) { faul = 0; sag(ist > 0 ? 'Noch zu hoch. Schieb die Klemme ein Stück nach links.' : 'Noch zu tief. Schieb die Klemme ein Stück nach rechts.'); } } mal(); return true;
    });
  }

  // ---------- Arbeit: Bremskolben hineindrehen ----------
  function kolbendreh(o) {
    const X = 126, Y = 114; let w = rnd(25, 65), tief = 0, falten = 0, schub = 0, f = 0;
    const svg = rahmen('kolbendreh', { titel: 'Bremskolben hineindrehen', text: 'Im Kolben steckt das Gewinde der Handbremse. Dreh ihn im Uhrzeigersinn ganz hinein, mit Gefühl. Zum Schluss muss sein Schlitz vor den gelben Marken stehen, dort greift die Nase vom Belag.', ...o },
      `${grundbild(GRUND)}${P('M10 60q0 -34 34 -34h164q34 0 34 34v112q0 34 -34 34h-164q-34 0 -34 -34z', '#8f9a9e')}${P('M10 88h-60v52h60z', '#7d888d')}${disc(X, Y, 84, '#6f7a7f')}<g id="km"></g><g id="kd"></g>${P(`M${X - 9} 22h18l-9 13z`, GELB)}${P(`M${X - 9} 206h18l-9 -13z`, GELB)}${box(262, 30, 22, 156, 8, '#182022')}<rect id="kt" x="265" width="16" fill="${GRUEN}"/>${tx(273, 204, 'tief', 14, HELL)}`, taste('Steht richtig'));
    const mal = () => {
      $('#km').innerHTML = `${disc(X, Y, 75 - tief * 5, GUMMI)}<g transform="rotate(${f1(falten * 34)} ${X} ${Y})">${wieder(14, (i) => `<path d="M${X} ${Y - 72 + tief * 5}q${f1(4 + falten * 13)} 7 0 14" transform="rotate(${f1(i * 25.714)} ${X} ${Y})" fill="none" stroke="#59646a" stroke-width="2.400"/>`)}</g>`;
      $('#kd').innerHTML = `<g transform="rotate(${f1(w)} ${X} ${Y})">${disc(X, Y, 57 - tief * 4, STAHL)}${disc(X, Y, 40, '#9aa5aa', 1.200)}${box(X - 5, Y - 53 + tief * 4, 10, 26, 2, LOCH)}${box(X - 5, Y + 27 - tief * 4, 10, 26, 2, LOCH)}${disc(X, Y, 12, '#59646a')}</g>`; at('#kt', { y: f1(183 - tief * 150), height: f1(tief * 150) });
    }; mal();
    const k = kreisen((g) => { if (vorbei()) return; w += g; schub += Math.abs(g); tief = enge(tief + g / 1080, 0, 1); if (Math.random() < .07) Ton.knarz(); mal(); }); finger(svg, { ab: k.ab, zug: k.zug, auf() {} });
    takt(svg, (dt) => {
      if (vorbei()) return false; const v = schub / Math.max(dt, .001); schub = 0; falten = enge(falten + (v > 980 ? dt * 1.1 : -dt * .5), 0, 1.1); if (falten > 1) { falten = .2; f++; falsch('Langsamer! Die Gummimanschette dreht sich mit und reißt.'); } if (falten > 0) mal(); return true;
    });
    $('#gk').onclick = () => { if (vorbei()) return; const s = ((w % 180) + 180) % 180, schief = Math.min(s, 180 - s); if (tief < .98) return falsch('Er steht noch zu weit heraus. So gehen die dicken neuen Beläge nicht über die Scheibe.'); if (schief > 12) { f++; return falsch('Der Schlitz steht neben den Marken. Dann sitzt der Belag schief und schleift.'); } ende(f, 'Ganz drin, und die Nase vom Belag greift in den Schlitz.'); };
  }

  /** Kugelpfanne der Stange auf den Zapfen am Höhenkorrektor drücken: rechts der Korrektor mit seinem Hebel, unten die Stange zum Stabilisator */
  Griff.PRESSEN.kugelpfanne = {
    bild: () => `${grundbild('#aebbb4')}${box(184, 40, 76, 84, 8, ALU)}${disc(200, 56, 6, '#8d979b', 1)}${disc(244, 108, 6, '#8d979b', 1)}${L('M192 82H92', O, 21)}${L('M192 82H92', '#c9ced0', 16)}${disc(192, 82, 13, STAHL)}${box(84, 88, 16, 24, 3, STAHL)}${disc(92, 118, 14, STAHL)}<g id="ph">${L('M92 176V236', O, 17)}${L('M92 176V236', '#8d979b', 12)}${P('M68 152q0 -10 10 -10h4q0 14 10 14t10 -14h4q10 0 10 10v20q0 12 -12 12h-24q-12 0 -12 -12z', '#2f373b')}</g>`,
    mal: (p, v) => { drehe('#ph', `translate(0 ${f1(p >= 1 ? -34 : -p * 24 - v * 4)})`); },
  };
  const mitRost = () => `${grundbild(GRUND)}${box(166, 46, 120, 122, 10, ALU)}${disc(186, 66, 8, '#8d979b', 1)}${disc(266, 148, 8, '#8d979b', 1)}${H.rohr('M286 74H340')}${H.duenn('M286 138H340')}${L('M146 108H60', O, 27)}${L('M146 108H60', '#c9ced0', 21)}${disc(60, 108, 17, STAHL)}${P('M166 70q-34 4 -44 24v28q10 20 44 24z', GUMMI)}${L('M150 78v60M136 88v40', '#4a5256', 3)}${P('M134 70l22 -26l14 8l-14 26z', GUMMI)}`,
    zweiSiebe = () => `${grundbild('#5b6668')}<rect x="-40" y="176" width="380" height="60" fill="#8a6b45"/>${[74, 172].map((x) => `${box(x, 34, 62, 146, 9, '#f1f2ec')}${wieder(9, (i) => L(`M${x + 7} ${56 + i * 13}h48`, '#8f9ba0', 2))}${wieder(5, (i) => L(`M${x + 12 + i * 9.5} 50v118`, '#8f9ba0', 2))}${box(x - 5, 26, 72, 18, 6, '#30383c')}${box(x - 5, 168, 72, 14, 6, '#30383c')}`).join('')}`,
    wechselbild = () => `${grundbild(GRUND)}<g transform="translate(-14 -6) scale(.74)">${konsole(92)}${box(74, 147, 36, 18, 8, '#8b969b')}${L('M83 154h18M83 159h18', '#59646a', 1.600)}</g>${box(116, 34, 70, 82, 9, '#cfd8c8')}${box(123, 42, 56, 66, 6, '#eef2ea')}${L('M123 70H179M123 84H179', ROT, 2)}${box(138, 22, 26, 14, 4, '#2f7a45')}${P('M214 38h42l20 18v60h-62z', '#58b368')}${box(226, 26, 22, 13, 4, '#2b3134')}${tx(245, 92, 'LHM', 20, '#fff')}`;

  Object.assign(Griff, { klickzahl, eckdruck, gasbank, fuenfbecher, hubstopp, korrhebel, behaelterhoch, gruentropf, buchsentropf, kugelab, kugelan, schraubzisch, luftaus, klemmhoehe, kolbendreh });

  // ---------- Welches Teil bekommt welches Spiel ----------
  const kugel = { raus: ['kugelab', {}], vor: (j, c, neu) => (neu ? ['kugelan', {}] : ['kugelan', { titel: 'Kugel wieder einschrauben' }]) };
  const bremsluft = () => ['testerluft', { saft: H.LHM, ohneTester: 1, titel: 'Bremse entlüften', text: 'Der Motor läuft, und ein Brett hält das Pedal leicht gedrückt. Gepumpt wird nie. Halt den Nippel offen, bis keine Blasen mehr kommen, und mach ihn dann gleich zu.', gut: 'Alle vier Räder ohne Blasen, und das Pedal ist wieder kurz und hart.' }];
  /** Zylinderkopf mit zwei Eisen losrütteln: Block mit zwei Laufbuchsen im Schnitt, der Kopf kippt mit jedem Zug */
  const kopfkipp = (l, r) => `${P('M24 132H276V216H24Z', ALU)}${[[58, 74], [168, 74]].map(([x, b]) => `${box(x - 12, 132, b + 24, 84, 2, '#7fb4c9')}${box(x, 126, 10, 90, 1, '#8d979b')}${box(x + b - 10, 126, 10, 90, 1, '#8d979b')}${box(x + 10, 150, b - 20, 30, 4, '#c5ccd0')}`).join('')}<g transform="translate(0 ${f1(-(l + r) * .9)}) rotate(${f1((r - l) * 1.7)} 150 120)">${box(20, 62, 260, 62, 6, ALU)}${box(20, 116, 260, 9, 2, '#59646a')}${box(40, 48, 220, 16, 5, '#b4bec2')}${[34, 266].map((x) => `${L(`M${x} 84V26q0 -8 ${x < 150 ? -8 : 8} -8h${x < 150 ? -34 : 34}`, O, 11)}${L(`M${x} 84V26q0 -8 ${x < 150 ? -8 : 8} -8h${x < 150 ? -34 : 34}`, '#3d5f7d', 7)}`).join('')}</g>`;
  window.HYDROPLAN = {
    'kopf.kopf': { ...GRIFFPLAN['kopf.kopf'], raus: ['gleich', { bild: kopfkipp, tasten: ['Links ziehen', 'Rechts ziehen'], titel: 'Zylinderkopf losrütteln', text: 'Die Laufbuchsen stehen nur im Block, der Kopf hält sie nieder. Kipp ihn mit zwei Eisen abwechselnd nach links und rechts, bis er frei ist. Nie drehen oder schieben.', schief: 'Zu einseitig! So nimmt der Kopf eine Buchse mit hoch.', gut: 'Frei. Jetzt Halter auf die Buchsen schrauben, bevor jemand die Kurbelwelle dreht.' }] },
    'hydro.druck': { raus: ['schraubzisch', {}], nach: ['luftaus', {}] },
    'hydro.kugelv1': kugel, 'hydro.kugelv2': kugel, 'hydro.kugelh1': kugel, 'hydro.kugelh2': kugel, 'hydro.speicher': kugel, 'hydro.senkkugel': kugel,
    'hydro.korrv': { tun: ['klemmhoehe', {}] },
    'hydro.korrh': { tun: ['wisch', { feld: [140, 108, 44, 0, .8], bild: mitRost, farbe: ['#8a4a22', '#a7612c', '#6d3a1c'], titel: 'Hebel gängig machen', text: 'Rostlöser unter die Gummikappe, warten, dann den Rost rund um den Hebel abbürsten.', gut: 'Der Hebel geht mit einem Finger.' }] },
    'hydro.gestaenge': { tun: ['druck', { bild: 'kugelpfanne', titel: 'Kugelkopf einhängen', text: 'Drück die Pfanne der Stange von unten auf den Zapfen am Hebel, bis sie einschnappt.', fest: 'Zu fest, sie rutscht ab. Der Hebel ist nur aus Blech.', lob: 'Gerade darauf bleiben.', gut: 'Klack. Der Hebel geht wieder mit dem Stabilisator mit.' }] },
    'hydro.sieb': { tun: ['wisch', { feld: [153, 108, 84, 0, .8], bild: zweiSiebe, n: 60, farbe: ['#6b5a3a', '#7d6a42', '#4c3f27'], titel: 'Siebe auswaschen', text: 'Mit Bremsenreiniger und Pinsel, bis man wieder durchsieht. Dann mit Druckluft trocken blasen.', gut: 'Man sieht wieder durch.' }] },
    'hydro.behaelter': { tun: ['folge', { bild: wechselbild, vb: '0 0 300 128', titel: 'LHM wechseln', text: 'Tipp die Schritte in der richtigen Reihenfolge an.', gut: 'Hellgrün, ohne Blasen, zwischen den Strichen.', schritte: ['Hebel ganz hinunter, Druck ablassen', 'Altes Öl absaugen, Behälter auswischen', 'Frisches LHM einfüllen', 'Motor an, Schraube nach den Blasen zu', 'Hebel ganz hinauf, Stand ablesen'],
      nein: ['', 'In den Zylindern steckt noch die Hälfte vom alten Öl.', 'Das frische käme direkt auf den alten Schlamm.', 'Ohne Öl läuft die Pumpe trocken.', 'Noch ist kein Druck da, der ihn heben könnte.'] }] },
    'rad.belag': { vor: ['kolbendreh', {}] },
    'hachse.lager': { raus: ['druck', { bild: 'buchszieher', titel: 'Alte Lagerringe herausziehen', text: 'Der Ausleger greift hinter den Ring im Rohr der Schwinge, an ihm hängt der Gleithammer. Zieh mit Gefühl, das Rohr muss heil bleiben.', fest: 'Zu fest! Der Ring verkantet und zerkratzt das Rohr.', taste: 'Ziehen', gut: 'Heraus. Der Sitz im Rohr ist glatt.' }],
      statt: ['gleich', { bild: 'ring', titel: 'Rollenlager eintreiben', text: 'Der Ring muss gerade ins Rohr. Schlag abwechselnd links und rechts auf den Eintreiber und schau auf die Schräglage.', gut: 'Gerade und bis zum Anschlag. Jetzt noch viel Fett zwischen die Rollen.' }] },
    'hydr.hbz': { nach: bremsluft() }, 'hydr.schlauch': { nach: bremsluft() }, 'rad.sattel': { nach: (j, c, neu) => (neu ? bremsluft() : null) },
    'fahrwerk.federbein': {}, 'hachse.daempfer': {}, 'riemen.servo': {},
  };
})();
