/* Handspiele zum Lada Niva (niva.js) und zum zugewachsenen Kühler.
   Prüfungen: spannerdaumen, roehrleuchte, kettenzupf, hebeldruck, nabenuhr, schiebdreh, durchleuchten.
   Arbeit:    nabenstell (Lagerspiel einstellen), lamellenwasch (Kühler von hinten ausspülen).
   Welches Teil welches Spiel bekommt, steht am Ende. */
(() => {
  const { enge, brumm, takt, finger, halten, kreisen, rahmen, vorbei, sag, tx, taste, reihe, at, balken, fort, grundbild } = Griff, { box, disc, ring, P, L } = Zeichne;
  const { $, O, GELB, GRUEN, ROT, HELL, STAHL, NACHT, rnd, f1, komma, wahl, waehlt, falsch } = Griff.helfer, { werte } = Niva;
  const GRUND = '#4d5654', DUNKEL = '#1f2628', MATT = '#9fb3a6', GUSS = '#8b969b', ALU = 'url(#mAlu)', LACK = 'url(#gDunk)', HAUT = '#d9a77f', FETT = '#e8c14a', GOLD = '#e3b04a';
  const ende = (f, t) => Griff.schluss(Math.min(3, f), t), wieder = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join(''), drehe = (q, transform) => at(q, { transform }), PLATZ_UNTEN = '<div id="la" style="display:contents"></div>';
  /** Am Schluss einer Prüfung steht genau das, was auch im Prüfbericht steht */
  const fertig = (o, f) => ende(f, PROBEN[o.pid].befund(werte(o.j), o.c));
  const spalten = (n, l) => wahl(l).replace('gangwahl"', `gangwahl" style="grid-template-columns:repeat(${n},1fr);grid-auto-flow:row"`);
  /** Eine Frage stellen und erst weitergehen, wenn die Antwort stimmt */
  const frag = (text, n, liste, soll, tipp, weiter, zaehl) => { sag(text, 'gut'); $('#la').innerHTML = spalten(n, liste); waehlt((q) => { if (vorbei()) return; if (q !== soll) { zaehl(); return falsch(tipp); } Ton.klack(); weiter(); }); };
  const sechseck = (x, y, r) => `${Array.from({ length: 6 }, (_, i) => `${i ? 'L' : 'M'}${f1(x + r * Math.cos(i * 60 / 57.3))} ${f1(y + r * Math.sin(i * 60 / 57.3))}`).join('')}Z`;

  // ---------- Kettenspanner im Schraubstock: Daumen auf den Kolben ----------
  function spannerdaumen(o) {
    const K = werte(o.j).kolben, X = 150; let t = K === 'steckt' ? 1 : 0, an = false, lang = 0, n = 0, f = 0, frage = false;
    const svg = rahmen('spannerdaumen', { neu: 1, ...o, text: 'Halt den Knopf, dann drückt dein Daumen auf den Kolben. Lass los und schau, was er macht. Zweimal.' },
      `${grundbild(GRUND)}${balken}<rect x="-40" y="196" width="380" height="30" fill="#6b5236"/><path d="M-40 196H340" stroke="${O}" stroke-width="2"/>${box(70, 158, 46, 42, 4, '#3d5f7d')}${box(184, 158, 46, 42, 4, '#3d5f7d')}${box(108, 150, 12, 44, 2, STAHL)}${box(180, 150, 12, 44, 2, STAHL)}<g id="sk"></g>${box(X - 30, 116, 60, 82, 7, ALU)}${box(X - 38, 132, 76, 10, 2, GUSS)}${disc(X, 164, 9, '#59646a')}${tx(X, 212, 'Kettenspanner', 13, HELL)}<g id="so"></g><g id="sd"><path d="M${X - 25} -74Q${X - 29} -16 ${X - 14} -5Q${X} 4 ${X + 14} -5Q${X + 29} -16 ${X + 25} -74Z" fill="${HAUT}" stroke="${O}" stroke-width="1.700"/><path d="M${X - 11} -20Q${X} -34 ${X + 11} -20Q${X + 13} -7 ${X} -5Q${X - 13} -7 ${X - 11} -20Z" fill="#f0cdb0" stroke="#a97a58" stroke-width="1.200"/></g>`, `<div id="la" style="display:contents">${reihe(taste('Daumen drauf'))}</div>`);
    const oben = () => 112 - (1 - t) * 40, mal = (h) => { const y = oben(); $('#sk').innerHTML = `${box(X - 13, y, 26, 120 - y, 4, STAHL)}${L(`M${X - 8} ${f1(y + 5)}V118`, '#fff', 2, .5)}`; drehe('#sd', `translate(0 ${f1(y - (h ? 0 : 20))})`); }; mal(0);
    halten($('#gk'), () => { an = true; }, () => { an = false; });
    takt(svg, (dt, z) => {
      if (vorbei()) return false; if (frage) return true; const vor = t;
      if (an) { lang += dt; if (K === 'straff') t = Math.min(.24, t + dt * .13); if (K === 'weich') t = Math.min(1, t + dt * 2.1); if (K === 'weich' && vor < 1 && t >= 1) { Ton.plopp(); sag('Schon ist er drinnen.', 'rot'); } if (K === 'straff' && lang > .7) sag('Er wehrt sich. Nur ganz langsam gibt er nach.'); if (K === 'steckt' && lang > .4 && lang - dt <= .4) { Ton.tack(.4); sag('Da rührt sich nichts.'); } }
      else { if (K !== 'steckt') t = Math.max(0, t - dt * (K === 'straff' ? 1.4 : .55)); if (lang > .8) { n++; fort(enge(n / 2, 0, 1)); if (K === 'steckt') sag(n === 1 ? 'Er bleibt drinnen. Klopf im Kopf mit und versuch es noch einmal.' : 'Er bleibt drinnen.'); } lang = 0; }
      $('#so').innerHTML = an && K !== 'steckt' ? wieder(K === 'weich' ? 5 : 1, (i) => disc(X + 40 + i * 7 + (z * 60 + i * 9) % 12, 164 + ((z * 90 + i * 13) % 26), 2.6, '#a8791f', .8)) : ''; mal(an);
      if (n >= 2 && !an && (K === 'steckt' || t < .04)) { frage = true; $('#so').innerHTML = ''; frag('Was macht der Kolben?', 3, [['straff', 'Er wehrt sich'], ['weich', 'Er gibt gleich nach'], ['steckt', 'Er steckt drinnen']], K, 'Denk an beide Male: Wie weit ist er hineingegangen, und ist er von selbst wieder herausgekommen?', () => fertig(o, f), () => { f++; }); }
      return true;
    });
  }

  // ---------- Ölröhrchen: Lampe entlangführen, einmal mit Gas ----------
  function roehrleuchte(o) {
    const riss = werte(o.j).riss, WEG = 'M262 58H112Q78 58 78 92V170', N = 12, ORT = Array.from({ length: N }, (_, i) => (i < 7 ? [252 - i * 25, 58] : [78, 74 + (i - 7) * 24])), RISS = [78, 150]; let gas = false, u = .9, lx = 240, ly = 110, f = 0, frage = false, kalt = 0, gefunden = 0; const da = Array(N).fill(false);
    const motor = (h) => `${box(100, 80, 240, 160, 10, h ? '#7d898e' : '#2b3438')}${wieder(5, (i) => box(120 + i * 36, 100, 14, 120, 3, h ? '#6a767b' : '#252d31', 0))}${box(252, 40, 40, 36, 6, h ? '#8b969b' : '#2f393d')}${box(40, 178, 76, 30, 5, h ? '#aab4b8' : '#333d41')}<path d="${WEG}" fill="none" stroke="${O}" stroke-width="12"/><path d="${WEG}" fill="none" stroke="${h ? '#dfe5e7' : '#3f4b50'}" stroke-width="8"/>${box(254, 48, 16, 20, 2, h ? GOLD : '#4a4a3c')}${box(68, 164, 20, 16, 2, h ? GOLD : '#4a4a3c')}`;
    const svg = rahmen('roehrleuchte', { neu: 1, ...o, text: 'Der Motor läuft. Führ die Lampe mit dem Finger am ganzen Röhrchen entlang, von einer Verschraubung zur anderen. Mit Gas steigt der Druck.' },
      `<defs><clipPath id="lk"><circle id="lkc" r="36"/></clipPath></defs>${grundbild(DUNKEL)}${balken}${motor(0)}<g clip-path="url(#lk)"><rect x="-40" y="-10" width="380" height="250" fill="#5d6a68"/>${motor(1)}</g><circle id="lh" r="36" fill="#fff6c8" fill-opacity=".14" stroke="#fff6c8" stroke-width="2" stroke-opacity=".7"/><g id="ln"></g>${tx(24, 40, '900', 15, HELL, 'start', 'id="lu"')}${tx(24, 54, 'Umdrehungen', 11, MATT, 'start')}`, `<div id="la" style="display:contents">${reihe(taste('Gas geben'))}</div>`);
    const setz = () => { ['#lkc', '#lh'].forEach((q) => at(q, { cx: f1(lx), cy: f1(ly) })); }; setz();
    finger(svg, { ab: (p) => { [lx, ly] = p; setz(); }, zug: (p) => { if (vorbei() || frage) return; [lx, ly] = p; setz(); ORT.forEach(([x, y], i) => { if (Math.hypot(x - lx, y - ly) > 20) return; if (u < 2) { kalt++; if (kalt === 60) sag('Im Leerlauf ist kaum Druck drauf. Schau es dir mit Gas noch einmal an.'); return; } if (!da[i]) { da[i] = true; Ton.klick(); fort(da.filter(Boolean).length / N); } }); } });
    $('#gk').onclick = () => { if (vorbei() || frage) return; gas = !gas; $('#gk').textContent = gas ? 'Vom Gas gehen' : 'Gas geben'; Ton.surr(gas ? .5 : .2); };
    takt(svg, (dt, z) => {
      if (vorbei()) return false; u = enge(u + (gas ? 2.6 : -2) * dt, .9, 3); $('#lu').textContent = String(Math.round(u * 10) * 100); const nah = Math.hypot(RISS[0] - lx, RISS[1] - ly) < 32, sprueht = riss && u > 2 && nah;
      $('#ln').innerHTML = sprueht ? wieder(16, (i) => { const q = ((z * 1.9 + i * .137) % 1), w = (i * 47 % 60 - 30) / 57.3; return `<circle cx="${f1(RISS[0] + 5 + Math.cos(w) * q * 62)}" cy="${f1(RISS[1] + Math.sin(w) * q * 62)}" r="${f1(1.6 + q * 2.6)}" fill="#e8c14a" opacity="${f1((1 - q) * .95)}"/>`; }) + L(`M74 ${RISS[1] - 3}l8 5`, O, 1.6) : ''; if (sprueht && !gefunden) { gefunden = 1; Ton.pfff(.3); brumm(30); sag('Da kommt etwas!', 'rot'); }
      if (!frage && da.every(Boolean)) { frage = true; frag('Ist das Röhrchen dicht?', 2, [['dicht', 'Überall trocken'], ['riss', 'Unten sprüht Öl']], riss ? 'riss' : 'dicht', riss ? 'Halt die Lampe mit Gas noch einmal unten an die Verschraubung.' : 'Mit Gas war im Licht der Lampe nirgends ein Tropfen.', () => fertig(o, f), () => { f++; }); }
      return true;
    });
  }

  // ---------- Kette vorn am Nockenwellenrad abheben ----------
  function kettenzupf(o) {
    const lose = werte(o.j).lose, X = -46, Y = 112, R = 172, MAX = lose ? 13 : 2.5; let h = 0, roh = 0, an = false, zu = 0, f = 0, frage = false, w0 = null;
    const ort = (a, r) => [X + r * Math.cos(a / 57.3), Y + r * Math.sin(a / 57.3)], T = 12, zahn = (i) => { const a = i * T; return `L${ort(a - 4.6, R).map(f1)}L${ort(a - 2.2, R + 24).map(f1)}L${ort(a + 2.2, R + 24).map(f1)}L${ort(a + 4.6, R).map(f1)}`; };
    const svg = rahmen('kettenzupf', { neu: 1, ...o, text: 'Pack die Kette vorn am Rad mit dem Finger und zieh sie nach rechts, so weit sie mitgeht. Zweimal.' },
      `${grundbild(GRUND)}${balken}<path d="M${ort(-64, R - 40).map(f1)}${wieder(11, (i) => zahn(i - 5))}L${ort(64, R - 40).map(f1)}Z" fill="${ALU}" stroke="${O}" stroke-width="1.800"/>${ring(X, Y, R - 26, 3, 'rgba(0,0,0,.25)')}<path d="M${ort(-4, R - 14).map(f1)}l12 7l-12 7z" fill="${ROT}"/><g id="ke"></g>${tx(206, 210, 'So sieht man es von vorn', 12, MATT)}`, PLATZ_UNTEN);
    const mal = () => { const rolle = Array.from({ length: 12 }, (_, i) => { const a = (i - 5.5) * T; return ort(a, R + 11 + h * Math.exp(-((a / 21) ** 2))); }); $('#ke').innerHTML = rolle.slice(1).map((q, i) => { const p = rolle[i]; return `<path d="M${p.map(f1)}L${q.map(f1)}" stroke="${O}" stroke-width="21" stroke-linecap="round"/><path d="M${p.map(f1)}L${q.map(f1)}" stroke="${i % 2 ? '#8d979b' : '#aab4b8'}" stroke-width="17" stroke-linecap="round" stroke-opacity=".62"/>`; }).join('') + rolle.map(([x, y]) => disc(x, y, 6.5, STAHL, 1.4)).join(''); }; mal();
    finger(svg, { ab: ([x]) => { if (vorbei() || frage) return; an = x > 96; w0 = x; if (!an) sag('Greif weiter rechts, dort liegt die Kette auf dem Rad.'); }, zug: ([x]) => { if (!an || vorbei() || frage) return; const vor = h; roh = enge((x - w0) * .4, 0, 26); h = Math.min(MAX, roh); if (h >= MAX && vor < MAX) { Ton.tack(lose ? .5 : .3); brumm(20); zu++; fort(Math.min(1, zu / 2)); sag(lose ? 'Sie geht ein gutes Stück mit.' : 'Sie steht sofort an.'); } mal(); }, auf: () => { an = false; } });
    takt(svg, (dt) => { if (vorbei()) return false; if (!an && h > 0) { h = Math.max(0, h - dt * 60); if (!h) Ton.klick(); mal(); } if (!frage && zu >= 2 && (an ? h >= MAX : false)) { frage = true; frag('Wie viel vom Zahn wird frei?', 3, [['nichts', 'Fast nichts'], ['halb', 'Ein halber Zahn'], ['ganz', 'Der ganze Zahn']], lose ? 'halb' : 'nichts', 'Schau auf den Zahn in der Mitte: Wie viel davon steht vor den Rollen heraus, wenn du ziehst?', () => fertig(o, f), () => { f++; }); } return true; });
  }

  // ---------- Schlepphebel niederdrücken: zuerst muss die Nocke weg ----------
  /* Bei einer Stellung der Nockenwelle sind die Hebel 1, 2, 3 und 5 frei, eine halbe Umdrehung weiter die übrigen vier. */
  function hebeldruck(o) {
    const d = werte(o.j), schlecht = d.stuetze ? (d.zyl - 1) * 2 + 1 : -1, FREI = [[0, 1, 2, 4], [3, 5, 6, 7]], X = (i) => 27 + i * 35.2; let lage = 0, w = 0, an = -1, t = 0, zeit = 0, f = 0, frage = false, dreht = 0; const da = Array(8).fill(false);
    const svg = rahmen('hebeldruck', { neu: 1, ...o, text: 'Halt den Finger auf einen Hebel, dann drückt der Schraubendreher ihn nieder. Unten siehst du, was die Stütze macht. Unter einer Nocke mit gelber Spitze geht es nicht.' },
      `${grundbild(GRUND)}${balken}<rect x="8" y="40" width="284" height="13" rx="4" fill="#aab4b8" stroke="${O}" stroke-width="1.600"/><g id="hn"></g>${wieder(4, (i) => tx(X(i * 2) + 17.6, 124, `Zylinder ${i + 1}`, 12, MATT))}<rect x="-40" y="132" width="380" height="100" fill="#39423f"/><path d="M-40 132H340" stroke="${O}" stroke-width="1.600"/><g id="hs"></g>`, `<div id="la" style="display:contents">${reihe(taste('Nockenwelle eine halbe Umdrehung'))}</div>`);
    const mal = () => {
      $('#hn').innerHTML = wieder(8, (i) => { const x = X(i), frei = FREI[lage].includes(i) && !dreht; return `${box(x - 8, 58, 16, 50, 5, i === an ? '#dfe5e7' : '#aab4b8')}${disc(x, 100, 6, '#c9a227', 1.2)}${box(x - 10, 34, 20, frei ? 22 : 32, 6, '#8d979b')}${frei ? '' : P(`M${x - 7} 60h14l-7 9z`, GELB, 1.2)}${da[i] ? disc(x, 116 - 34, 4.5, NACHT, 1) + disc(x, 82, 2.6, HELL, 0) : ''}`; });
      const s = t * (an === schlecht ? 17 : 3), kipp = s * .55; $('#hs').innerHTML = an < 0 && !t ? tx(150, 178, 'Noch kein Hebel gedrückt', 14, MATT) : `<path d="M40 196H140V214H40Z" fill="${GUSS}" stroke="${O}" stroke-width="1.600"/>${box(170, 176, 34, 50, 3, GUSS)}${box(178, 166 + s, 18, 40, 3, '#c9a227')}<g transform="rotate(${f1(kipp)} 78 164)">${P('M66 160Q130 138 198 158V168Q130 152 66 170Z', '#c6ced1')}</g>${box(74, 168, 8, 30, 1, STAHL)}${wieder(3, (i) => L(`M64 ${175 + i * 7}H92`, '#dfe5e7', 3))}<g transform="translate(0 ${f1(s)})">${box(182, 118, 10, 36, 1, STAHL)}${box(176, 92, 22, 32, 6, '#c23a2d')}</g>${tx(226, 204, 'Stütze', 13, HELL, 'start')}`;
    }; mal();
    finger(svg, { ab: ([x, y]) => { if (vorbei() || frage || dreht || y > 128) return; const i = enge(Math.round((x - 27) / 35.2), 0, 7); if (!FREI[lage].includes(i)) { falsch('Auf diesen Hebel drückt gerade seine Nocke. So prüfst du sie und nicht die Stütze.'); return; } an = i; t = 0; zeit = 0; mal(); }, auf: () => { an = -1; t = 0; if (!frage) mal(); } });
    $('#gk').onclick = () => { if (vorbei() || frage || dreht) return; dreht = .5; an = -1; Ton.ratsche(); };
    takt(svg, (dt) => {
      if (vorbei()) return false; if (dreht) { dreht = Math.max(0, dreht - dt); if (!dreht) { lage = 1 - lage; Ton.klack(); sag(lage ? 'Jetzt sind die anderen vier frei.' : 'Jetzt sind wieder die ersten vier frei.'); } mal(); }
      if (an >= 0) { zeit += dt; const weich = an === schlecht; t = Math.min(1, t + dt * (weich ? 2.4 : 5)); if (zeit > .55 && !da[an]) { da[an] = true; fort(da.filter(Boolean).length / 8); if (weich) { Ton.blubb(); sag('Der geht hinunter wie auf einem Schwamm.', 'rot'); brumm(30); } else { Ton.tack(.4); sag(FREI[lage].every((i) => da[i]) && !da.every(Boolean) ? 'Hält. Diese vier sind durch, dreh die Welle weiter.' : 'Hält dagegen.'); } } mal(); }
      if (!frage && an < 0 && da.every(Boolean)) { frage = true; frag('Halten alle dagegen?', 2, [['gut', 'Ja, alle acht'], ...[1, 2, 3, 4].map((n) => [String(n), `Nein, einer bei ${n}`]).filter((q) => +q[0] === d.zyl || +q[0] === (d.zyl % 4) + 1 || (!d.zyl && +q[0] === 2))], d.stuetze ? String(d.zyl) : 'gut', 'Einer Stütze sieht man es unten im Schnitt an. Bei welchem Zylinder war das?', () => fertig(o, f), () => { f++; }); }
      return true;
    });
  }

  // ---------- Spiel der Radnabe mit der Messuhr: ziehen, drücken, ablesen ----------
  function nabenuhr(o) {
    const S = Niva.luft(werte(o.j), o.c), CX = 226, CY = 92; let i = 0, x = 0, roh = 0, f = 0, frage = false, warte = 0; const war = [false, false]; let runde = 0;
    const svg = rahmen('nabenuhr', { neu: 1, ...o, text: 'Zieh die Nabe mit dem Finger kräftig nach rechts und drück sie wieder nach links. Lies ab, wie weit der Zeiger wandert.' },
      `${grundbild(GRUND)}${balken}${box(-10, 60, 62, 118, 8, GUSS)}${box(40, 84, 26, 70, 4, '#737e83')}<g id="nn">${box(58, 96, 30, 46, 3, STAHL)}${box(84, 62, 16, 114, 4, ALU)}${wieder(3, (k) => box(98, 72 + k * 42, 14, 9, 2, STAHL))}${box(98, 108, 14, 22, 2, '#dfe5e7')}</g><path d="M36 176V206H250V150" fill="none" stroke="${O}" stroke-width="9"/><path d="M36 176V206H250V150" fill="none" stroke="#59646a" stroke-width="5"/><g id="nt">${box(110, 88, 70, 7, 2, STAHL)}</g>${disc(CX, CY, 58, '#c6ced1')}${disc(CX, CY, 51, '#fdfcf4', 1)}${wieder(50, (k) => `<path d="M${CX} ${CY - 48}v${k % 5 ? 5 : 10}" stroke="${O}" stroke-width="${k % 5 ? .8 : 1.5}" transform="rotate(${k * 7.2} ${CX} ${CY})"/>`)}${wieder(5, (k) => tx(CX + 30 * Math.sin(k * 72 / 57.3), CY - 30 * Math.cos(k * 72 / 57.3) + 5, f1(k * .2).replace('.', ','), 12, NACHT))}<path id="nz" d="M${CX - 2} ${CY + 10}L${CX} ${CY - 44}L${CX + 2} ${CY + 10}Z" fill="${ROT}"/>${disc(CX, CY, 4, NACHT)}${tx(66, 46, 'Links', 17, HELL, 'middle', 'id="nl" font-weight="700"')}${tx(CX, 170, 'ein Strich 0,02 mm', 12, MATT)}`, PLATZ_UNTEN);
    const mal = () => { drehe('#nn', `translate(${f1(x * 34 + roh * 1.4)} 0)`); drehe('#nt', `translate(${f1(x * 34)} 0)`); drehe('#nz', `rotate(${f1(x * 360)} ${CX} ${CY})`); }; mal();
    finger(svg, { zug: (p, d) => { if (vorbei() || frage || warte) return; const s = S[i], vor = x; x = enge(x + d[0] * .0042, 0, s); roh = enge(roh + d[0] * .03, -1, 1); if (x >= s && (vor < s || (!s && roh > .9)) && !war[0]) { war[0] = true; Ton.tack(.4); brumm(18); } if (x <= 0 && war[0] && (vor > 0 || (!s && roh < -.9))) { war[1] = true; Ton.tack(.3); } if (war[0] && war[1]) { war[0] = war[1] = false; runde++; fort(enge((i * 2 + runde) / 4, 0, 1)); if (runde >= 2) { runde = 0; warte = .8; } } mal(); }, auf: () => { roh = 0; mal(); } });
    takt(svg, (dt) => {
      if (vorbei()) return false; if (!warte) return true; warte = Math.max(0, warte - dt); if (warte) return true;
      if (i === 0) { i = 1; x = 0; mal(); $('#nl').textContent = 'Rechts'; sag(`Links sind es ${komma(S[0])} mm, so gehört es. Jetzt dasselbe rechts.`, 'gut'); return true; }
      frage = true; frag('Wie viel Luft hat die rechte Nabe?', 3, [['0', 'Gar keine'], ['1', `${komma(S[0])} mm`], ['2', `${komma(S[1] > .15 ? S[1] : .42)} mm`]], S[1] < .01 ? '0' : S[1] > .15 ? '2' : '1', 'Der große Strich oben ist null. Wie weit ist der Zeiger beim Ziehen gewandert?', () => fertig(o, f), () => { f++; }); return true;
    });
  }

  // ---------- Lagerspiel einstellen: anziehen, lösen, anlegen, ein Stück zurück, verstemmen ----------
  function nabenstell(o) {
    const X = 116, Y = 116, SATZ = ['Mal mit dem Finger Kreise nach rechts und zieh die neue Mutter an, bis 20 Nm anliegen. Die Nabe dreht sich dabei mit.', 'Die Rollen haben ihren Platz gefunden. Jetzt nach links, bis die Mutter wieder ganz locker ist.', 'Und noch einmal nach rechts, aber nur bis 7 Nm. Das ist kaum mehr als handfest.', 'Jetzt 20 bis 25 Grad zurück nach links. Dann bleiben ein paar Hundertstel Millimeter Luft.', 'Schlag den dünnen Bund der Mutter in die Nut vom Zapfen. Tipp dreimal auf die gelbe Stelle.'];
    let i = 0, nm = 0, w = 0, nabe = 0, grad = 0, zu = 0, f = 0, schlag = 0; const ZIEL = { 0: [18, 22], 2: [6, 8] };
    const svg = rahmen('nabenstell', { titel: 'Lagerspiel einstellen', ...o, text: SATZ[0] },
      `${grundbild(GRUND)}${balken}<g id="ns">${disc(X, Y, 78, ALU)}${wieder(5, (k) => { const a = (k * 72 - 90) / 57.3; return disc(X + 56 * Math.cos(a), Y + 56 * Math.sin(a), 9, STAHL); })}${ring(X, Y, 40, 1.6, 'rgba(0,0,0,.3)')}</g>${disc(X, Y, 32, '#59646a')}<g id="nm">${disc(X, Y, 29, '#aab4b8')}${P(sechseck(X, Y, 23), STAHL)}<g id="nw">${P(`M${X - 15} ${Y - 27}Q${X} ${Y - 35} ${X + 15} ${Y - 27}L${X + 8} ${Y - 104}Q${X} ${Y - 111} ${X - 8} ${Y - 104}Z`, 'url(#gStahl)')}</g></g>${disc(X, Y, 13, GUSS)}${box(X - 3, Y - 14, 6, 10, 1, NACHT, 0)}<path id="nb" d="M${X - 6} ${Y - 21}h12v6h-12z" fill="${GELB}" stroke="${O}" stroke-width="1.200" opacity="0"/><g id="nr"></g>`, PLATZ_UNTEN);
    const mal = () => {
      drehe('#nm', `rotate(${f1(w)} ${X} ${Y})`); drehe('#ns', `rotate(${f1(nabe)} ${X} ${Y})`); const z = ZIEL[i], H = 150, y = (v) => 194 - v / 30 * H;
      $('#nr').innerHTML = i === 3 ? `<circle cx="246" cy="116" r="46" fill="#fdfcf4" stroke="${O}" stroke-width="1.600"/><path d="M246 116L${f1(246 - 44 * Math.sin(20 * 3.2 / 57.3))} ${f1(116 - 44 * Math.cos(20 * 3.2 / 57.3))}A44 44 0 0 0 ${f1(246 - 44 * Math.sin(25 * 3.2 / 57.3))} ${f1(116 - 44 * Math.cos(25 * 3.2 / 57.3))}Z" fill="${GRUEN}"/><path d="M246 116V74" stroke="#8b969b" stroke-width="1.600"/><path d="M246 118V72" stroke="${ROT}" stroke-width="4" stroke-linecap="round" transform="rotate(${f1(-grad * 3.2)} 246 116)"/>${tx(246, 184, `${Math.round(grad)}°`, 22, HELL)}`
        : i > 3 ? '' : `<rect x="232" y="44" width="28" height="${H}" rx="4" fill="#10211c" stroke="${O}" stroke-width="1.600"/>${z ? `<rect x="232" y="${f1(y(z[1]))}" width="28" height="${f1((z[1] - z[0]) / 30 * H)}" fill="${GRUEN}" opacity=".75"/>` : ''}<rect x="238" y="${f1(y(nm))}" width="16" height="${f1(194 - y(nm))}" fill="${z && nm > z[1] ? ROT : GELB}"/>${tx(246, 212, `${Math.round(nm)} Nm`, 17, HELL)}`;
    }; mal();
    const weiter = () => { i++; zu = 0; Ton.klack(); sag(SATZ[i], 'gut'); fort(i / 5); if (i === 4) { at('#nw', { opacity: 0 }); at('#nb', { opacity: 1, class: 'nz' }); } mal(); };
    const k = kreisen((d) => {
      if (vorbei() || i > 3) return; if (Math.random() < .3) Ton.raste();
      if (i === 0) { nm = enge(nm + d * .055, 0, 30); nabe -= Math.abs(d) * .5; } else if (i === 1) { nm = Math.max(0, nm + Math.min(0, d) * .12); if (!nm && d < 0) zu -= d * .4; } else if (i === 2) nm = enge(nm + d * .03, 0, 30); else grad = enge(grad - d * .12, 0, 45);
      w += d * (i === 3 ? .12 : .4); mal(); if (i === 1 && zu > 30) { nm = 0; weiter(); }
    });
    finger(svg, { ab: (p) => { if (vorbei()) return; if (i < 4) return k.ab(p); if (Math.hypot(p[0] - X, p[1] - Y + 18) > 30) return; schlag++; Ton.schlag(); brumm(25); at('#nb', { transform: `translate(0 ${schlag * 2})` }); if (schlag >= 3) { i = 5; fort(1); ende(f, 'Der Bund sitzt in der Nut, und die Nabe hat 0,05 mm Luft. Auf der anderen Seite machst du es genauso.'); } }, zug: (p) => { if (i < 4 && !vorbei()) k.zug(p); },
      auf: () => {
        if (vorbei() || i > 3 || i === 1) return;
        if (i === 3) { if (grad < 4) return; if (grad >= 19.5 && grad <= 25.5) return weiter(); if (grad > 25.5) { f++; i = 2; nm = 0; grad = 0; mal(); falsch('Zu weit, so hat die Nabe zu viel Luft. Leg die Mutter noch einmal mit 7 Nm an.'); } return; }
        const [lo, hi] = ZIEL[i]; if (nm >= lo && nm <= hi) return weiter(); if (nm > hi) { f++; nm = 0; mal(); falsch(i ? 'Zu fest! Lös sie ganz und leg sie noch einmal sanft an.' : 'Zu fest! So drücken sich die Rollen in die Laufbahn. Lös sie und fang noch einmal an.'); }
      } });
  }

  // ---------- Verzahnung der Kardanwelle: verdrehen und verschieben ----------
  function schiebdreh(o) {
    const d = werte(o.j), art = d.trocken ? 'trocken' : d.schiebe > .3 ? 'weit' : 'gut', LUFT = d.schiebe > .3 ? 26 : 4, Y = 112; let wr = 90, wl = 90, s = 0, roh = 0, dreh = 0, schub = 0, f = 0, frage = false, los = true;
    const farbe = art === 'trocken' ? '#8a4b2c' : FETT, rund = (w, r) => ({ y: -Math.sin(w / 57.296) * r, q: Math.cos(w / 57.296) });
    const svg = rahmen('schiebdreh', { neu: 1, ...o, text: 'Pack das rechte Rohr. Auf und ab drehst du es, hin und her schiebst du es. Schau, ob das linke gleich mitgeht.' }, `${grundbild(GRUND)}${balken}<g id="sw"></g>${tx(60, 196, 'zum Getriebe', 12, MATT)}${tx(238, 196, 'zur Achse', 12, MATT)}`, PLATZ_UNTEN);
    const streif = (x, b, r, w) => [0, 90, 180, 270].map((a) => { const p = rund(w + a, r); return p.q > .06 ? `<rect x="${f1(x)}" y="${f1(Y + p.y - 5 * p.q)}" width="${b}" height="${f1(10 * p.q)}" fill="${a ? '#6d787d' : GELB}" stroke="${O}" stroke-width=".7" opacity="${a ? .55 : 1}"/>` : ''; }).join('');
    const mal = () => { const S0 = 150 + s; $('#sw').innerHTML = `${box(-40, Y - 24, 140, 48, 6, LACK)}${streif(-30, 118, 24, wl)}${box(94, Y - 19, S0 - 84, 38, 2, STAHL)}${[-13, -6, 1, 8].map((q) => L(`M98 ${Y + q + 3}H${f1(S0)}`, art === 'trocken' ? '#8a4b2c' : '#59646a', 2)).join('')}${art === 'trocken' ? '' : L(`M${f1(S0 - 13)} ${Y - 18}V${Y + 18}`, FETT, 7)}${box(S0, Y - 31, 200, 62, 7, LACK)}${streif(S0 + 18, 170, 31, wr)}${box(S0 - 3, Y - 34, 14, 68, 3, '#8d979b')}${L(`M${f1(S0 - 5)} ${Y - 30}V${Y + 30}`, farbe, 5)}${box(S0 + 34, Y - 44, 10, 13, 2, GOLD)}${disc(S0 + 39, Y - 46, 5, GOLD)}`; }; mal();
    finger(svg, { zug: (p, [dx, dy]) => {
      if (vorbei() || frage) return; dreh += Math.abs(dy); schub += Math.abs(dx); wr -= dy * .8; const vor = wl; if (wr - wl > LUFT / 2) wl = wr - LUFT / 2; if (wl - wr > LUFT / 2) wl = wr + LUFT / 2; if (vor === wl && Math.abs(dy) > 1) los = true; if (vor !== wl && los && art === 'weit') { los = false; Ton.klong(); brumm(24); }
      roh = enge(roh + dx * .4, -13, 13); const neu = art === 'trocken' ? Math.round(roh / 6.5) * 6.5 : roh; if (art === 'trocken' && neu !== s) { Ton.knarz(); brumm(34); sag('Es knirscht und geht nur ruckweise.', 'rot'); } s = neu; mal(); fort(Math.min(1, (Math.min(dreh, 170) / 170 + Math.min(schub, 120) / 120) / 2));
    }, auf: () => { if (vorbei() || frage) return; if (dreh < 170 || schub < 120) { if (dreh + schub > 60) sag(dreh < 170 ? 'Dreh es noch ein Stück, auf und ab.' : 'Jetzt schieb es noch hin und her.'); return; } frage = true; frag('Was stimmt hier nicht?', 3, [['gut', 'Alles in Ordnung'], ['trocken', 'Kein Fett mehr'], ['weit', 'Zu viel Luft']], art, 'Schau auf die gelben Streifen: Drehen sie sich gemeinsam? Und wie hat es sich beim Schieben angehört?', () => fertig(o, f), () => { f++; }); } });
  }

  // ---------- Kühler: mit der Lampe durchleuchten ----------
  const SP = 12, ZE = 7, zelle = (i) => [44 + (i % SP) * 18, 46 + Math.floor(i / SP) * 20], kuehlbild = (f = '#59646a') => `${box(20, 34, 22, 158, 5, NACHT)}${box(260, 34, 22, 158, 5, NACHT)}<rect x="42" y="42" width="218" height="144" fill="${f}" stroke="${O}" stroke-width="1.600"/>`, lamellen = (o = .75) => `<g opacity="${o}">${wieder(ZE + 1, (i) => L(`M42 ${44 + i * 20}H260`, '#aab4b8', 3))}${wieder(54, (i) => L(`M${44 + i * 4} 44V184`, '#23282b', .8, .6))}</g>`;
  function durchleuchten(o) {
    const zu = werte(o.j).zu, n = SP * ZE, offen = Array.from({ length: n }, (_, i) => (!zu || i < SP ? 1 : (i * 7 + 3) % 17 === 0 ? .55 : .04)), da = Array(n).fill(false); let f = 0, frage = false;
    const svg = rahmen('durchleuchten', { neu: 1, ...o, text: 'Die Lampe ist hinter dem Kühler. Führ sie mit dem Finger über die ganze Fläche und schau, wo Licht durchkommt.' },
      `${grundbild(DUNKEL)}${balken}${kuehlbild('#20282b')}<g id="dl">${wieder(n, (i) => { const [x, y] = zelle(i); return `<rect id="dz${i}" x="${x}" y="${y}" width="18" height="18" fill="#fff0b0" opacity="0"/>`; })}</g>${lamellen(.5)}${zu ? wieder(n - SP, (i) => { const [x, y] = zelle(i + SP); return offen[i + SP] > .5 ? '' : `<path d="M${x + 2} ${y + 3 + (i * 5) % 6}q5 -4 9 0q5 3 5 8q-6 5 -12 2q-4 -4 -2 -10z" fill="#3a3128" opacity=".8"/>`; }) : ''}`, PLATZ_UNTEN);
    const licht = (p) => { for (let i = 0; i < n; i++) { const [x, y] = zelle(i), q = p ? Math.hypot(x + 9 - p[0], y + 9 - p[1]) : 999; if (q < 30) da[i] = true; at(`#dz${i}`, { opacity: f1(Math.exp(-((q / 26) ** 2)) * offen[i] * 100 / 100) }); } fort(da.filter(Boolean).length / n / .88); };
    finger(svg, { ab: (p) => { if (!vorbei() && !frage) licht(p); }, zug: (p) => { if (!vorbei() && !frage) licht(p); },
      auf: () => { if (vorbei() || frage) return; licht(null); if (da.filter(Boolean).length < n * .88) return sag('Ein Teil der Fläche fehlt noch. Bei den Ecken anfangen hilft.'); frage = true; frag('Wo kommt Licht durch?', 3, [['alles', 'Überall'], ['oben', 'Nur oben'], ['rand', 'Nur am Rand']], zu ? 'oben' : 'alles', 'Fahr in Gedanken noch einmal von oben nach unten. Wo war es hell?', () => fertig(o, f), () => { f++; }); } });
  }

  // ---------- Kühler: von hinten ausspülen ----------
  function lamellenwasch(o) {
    const n = SP * ZE, dreck = Array.from({ length: n }, (_, i) => (i < SP ? .3 : rnd(.75, 1))); let p = null, stufe = 0, f = 0, lang = 0, krumm = 0, ruhe = 0; const biegt = [], fall = [];
    const svg = rahmen('lamellenwasch', { titel: 'Kühler ausspülen', ...o, text: 'Der Lüfter ist weg, und du kommst von beiden Seiten an den Kühler. Von wo spülst du?' }, `${grundbild(GRUND)}${balken}${kuehlbild('#7f8b90')}${lamellen(.7)}<g id="wd"></g><g id="wb"></g><g id="ws"></g>`, `<div id="la" style="display:contents">${spalten(2, [['vorn', 'Von vorn'], ['hinten', 'Von hinten']])}</div>`);
    const mal = () => { $('#wd').innerHTML = dreck.map((q, i) => { if (q <= .02) return ''; const [x, y] = zelle(i), k = 3 + (i * 5) % 4; return `<path d="M${x + 1} ${y + k}q6 -5 11 -1q6 3 5 9q-7 6 -13 3q-5 -4 -3 -11z" fill="${i % 3 ? '#5b4a35' : '#3a3128'}" opacity="${f1(.25 + q * .7)}"/>`; }).join(''); }; mal();
    waehlt((q) => { if (vorbei() || stufe) return; if (q === 'vorn') { f++; return falsch('So drückst du den Dreck noch tiefer hinein. Der Fahrtwind hat ihn von vorn hineingeblasen, also muss er denselben Weg zurück.'); } stufe = 1; Ton.klack(); $('#la').innerHTML = ''; sag('Weicher Strahl, und immer in Bewegung bleiben. Fahr mit dem Finger über die ganze Fläche.', 'gut'); });
    finger(svg, { ab: (q) => { if (stufe === 1 && !vorbei()) { p = q; lang = 0; } }, zug: (q, d) => { if (stufe !== 1 || vorbei()) return; p = q; if (Math.hypot(...d) > .8) lang = 0; }, auf: () => { p = null; at('#ws', { opacity: 0 }); } });
    takt(svg, (dt, t) => {
      if (vorbei()) return false; if (stufe !== 1) return true; krumm = Math.max(0, krumm - dt);
      if (p) {
        lang += dt; ruhe -= dt; if (ruhe < 0) { ruhe = .22; Ton.rausch(.12, .12); } let weg = 0; for (let i = 0; i < n; i++) { const [x, y] = zelle(i); if (dreck[i] > 0 && Math.hypot(x + 9 - p[0], y + 9 - p[1]) < 27) { const v = dreck[i]; dreck[i] = Math.max(0, v - dt * 3.6); weg += v - dreck[i]; } } if (weg > .02) { mal(); fort(enge(1 - dreck.reduce((a, b) => a + b, 0) / (n * .8), 0, 1)); if (Math.random() < .5) fall.push([p[0] + rnd(-12, 12), p[1], 0]); }
        if (lang > 1.3 && !krumm && !weg) { krumm = 1.6; f++; biegt.push(p); $('#wb').innerHTML = biegt.map(([x, y]) => `<path d="M${f1(x - 9)} ${f1(y - 9)}q8 9 0 18M${f1(x - 3)} ${f1(y - 9)}q8 9 0 18M${f1(x + 3)} ${f1(y - 9)}q8 9 0 18" fill="none" stroke="${ROT}" stroke-width="2"/>`).join(''); falsch('Zu lang auf einer Stelle! Dort biegen sich die Lamellen um. Bleib in Bewegung.'); }
        $('#ws').innerHTML = `<path d="M${f1(p[0])} ${f1(p[1])}L${f1(p[0] + 60)} 232L${f1(p[0] + 76)} 226Z" fill="#9fd3e6" opacity=".55"/>${wieder(5, (i) => disc(p[0] + Math.sin(t * 40 + i * 2.1) * 15, p[1] + Math.cos(t * 33 + i * 1.7) * 13, 3, '#cfeaf4', 0))}${fall.map((q) => { q[2] += dt; return `<path d="M${f1(q[0])} ${f1(q[1] + q[2] * q[2] * 260)}q4 -3 7 1q-1 5 -7 -1z" fill="#3a3128"/>`; }).join('')}`; at('#ws', { opacity: 1 }); while (fall.length && (fall[0][2] > .9 || fall.length > 14)) fall.shift();
      }
      if (dreck.every((q) => q < .06)) { stufe = 2; at('#ws', { opacity: 0 }); ende(f, 'Der Kühler ist wieder durchsichtig wie ein Fliegengitter. Vorn auf dem Boden liegt der ganze Sommer.'); }
      return true;
    });
  }

  Object.assign(Griff, { spannerdaumen, roehrleuchte, kettenzupf, hebeldruck, nabenuhr, nabenstell, schiebdreh, durchleuchten, lamellenwasch });

  // ---------- Welches Teil welches Spiel bekommt ----------
  const rohrstueck = (y, i) => (i ? `${box(-20, y - 20, 150, 40, 8, LACK)}${P(`M120 ${y - 28}H190V${y + 28}H120Z`, GUSS)}${P(`M202 ${y - 18}H252V${y + 18}H202Z`, STAHL)}${disc(272, y, 15, '#8d979b')}` : `${box(-20, y - 26, 214, 52, 8, LACK)}${box(202, y - 17, 120, 34, 3, STAHL)}${[-9, -2, 5].map((q) => L(`M204 ${y + q + 2}H320`, '#59646a', 2)).join('')}`);
  Object.assign(GRIFFPLAN, {
    'kette.roehrchen': { statt: ['passen', { punkte: [[103, 166], [62, 200]], leicht: 1, titel: 'Röhrchen ansetzen', text: 'Halt es so, dass beide Verschraubungen von selbst in ihr Gewinde finden, und dreh sie zuerst nur mit den Fingern an. Unter Spannung eingebaut reißt auch das neue.', gut: 'Beide lassen sich mit zwei Fingern drehen. So steht es ohne Spannung.' }] },
    'rad.stellmutter': { raus: ['hammer', { punkt: [180, 198], schlaege: 3, titel: 'Bund aus der Nut biegen', text: 'Setz den Durchschlag unter den eingeschlagenen Bund und klopf ihn heraus. Halten hebt den Hammer, loslassen schlägt zu.', fest: 'Zu fest! So triffst du das Gewinde vom Zapfen.', gut: 'Der Bund ist frei, die Mutter dreht sich.' }], nach: ['nabenstell', {}], tun: ['nabenstell', {}] },
    'strang.nippel': { tun: ['fettpresse', { titel: 'Kardanwellen abschmieren', nippel: ['An der Verzahnung', 'Am Kreuzgelenk'], gut: 'An den übrigen Gelenken und an der vorderen Welle machst du es genauso.', koerper: rohrstueck, text: 'Wisch jeden Nippel zuerst mit dem Finger sauber. Dann setz die Presse an und pump, bis an der Dichtung statt altem, braunem Fett frisches, gelbes kommt.' }] },
    'kuehl.kuehler': { ...GRIFFPLAN['kuehl.kuehler'], tun: ['lamellenwasch', {}] },
  });
})();
