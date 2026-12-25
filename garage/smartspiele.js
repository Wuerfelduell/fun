/* Handspiele für den Smart fortwo (450).
   Prüfungen: strichblick, aktblick, federzug, walzensignal, kabeldruck, schaltuhr, radsignal. Ihre Werte kommen aus Smart.werte(j) in smartpruef.js.
   Arbeiten: absaugen (Motoröl durch das Rohr vom Peilstab), aktspannen (Vorspannung vom Aktuator), dreischritt (Kupplung und Gänge anlernen), strangflicken und vierstecker (Kabelbaum), walzendreh (Schaltwalze durchdrehen), hebelfrei (Klappe vom Wastegate), riegel (Serviceklappen).
   Welches Teil am Smart welches Spiel bekommt, steht am Ende in SMARTPLAN. */
(() => {
  const { enge, brumm, takt, finger, halten, kreisen, rahmen, vorbei, sag, tx, taste, reihe, at, grundbild } = Griff, { box, disc, ring, P, L, hose, rays, fins, vf } = Zeichne;
  const { $, O, GELB, GRUEN, ROT, NACHT, HELL, STAHL, GUSS, LOCH, rnd, f1, komma, zeig, wahl, waehlt, falsch } = Griff.helfer;
  const ALU = 'url(#mAlu)', GUMMI = '#2a3033', STECKER = '#3f7f86', SCHIRM = '#10211c', LCD = '#c5d3ae', MATT = '#9fb3a6', BLAU = '#5fb0d8', GRUND = '#4d5654';
  const S = Smart, ende = (f, t) => Griff.schluss(Math.min(3, f), t), wieder = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
  /** Antworten in zwei Spalten, für längere Wörter */
  const paar = (l) => wahl(l).replace('gangwahl"', 'gangwahl" style="grid-template-columns:repeat(2,1fr);grid-auto-flow:row"');
  const STRICHE = '– – –';

  // ---------- Zündung an, Bremse treten, Gang wählen ----------
  /* Ein Ablauf ist eine Zeichenkette, gelesen von links nach rechts: A der Aktuator surrt, a er zuckt nur, L er surrt bis zum Anschlag, M der Schaltmotor läuft, m er zuckt nur, k er klackt,
     b das N blinkt, 1 der Gang steht im Display, - drei Striche. Ein Schrägstrich trennt zwei Abläufe, die einander abwechseln. */
  const DAUER = { A: .9, a: .25, L: 2.4, M: .7, m: .25, k: .3, b: 1.7 };
  function strichblick(o) {
    const laeufe = S.werte(o.j).ablauf.split('/'), alle = laeufe.join(''), soll = laeufe.length > 1 ? 'mal' : /m/i.test(alle) ? 'beide' : /[al]/i.test(alle) ? 'akt' : 'keiner', HX = 216, HY = (h) => 118 - h * 58;
    let an = false, tritt = false, heb = 0, greift = false, runden = 0, lauf = '', i = 0, t = 0, blinkt = 0, zeigt = 'N', f = 0, uhr = 0;
    const welle = (id, x) => `<g id="${id}" opacity="0">${L(`M${x} 183q7 8 0 16M${x + 8} 178q11 13 0 26`, GELB, 3)}</g>`;
    const svg = rahmen('strichblick', { neu: 1, ...o, text: 'Zündung ein, Bremse treten, dann zieh den Hebel auf „Fahren“. Hinten zeigt sich, wer sich rührt. Mach es zweimal.' },
      `${grundbild(GRUND)}${disc(90, 88, 72, '#23292c')}${disc(90, 88, 64, '#0f1416')}${wieder(9, (n) => `<g transform="rotate(${-120 + n * 30} 90 88)">${L('M90 28v9', HELL, 2.4)}</g>`)}${wieder(5, (n) => { const a = (-120 + n * 60) / 57.3; return n % 4 ? tx(f1(90 + Math.sin(a) * 42), f1(93 - Math.cos(a) * 42), n * 40, 14, MATT) : ''; })}<g transform="rotate(-120 90 88)">${P('M88 94L89.500 38h1L92 94Z', ROT, 1)}</g>${disc(90, 88, 7, '#3a4246')}
        <rect id="sf" x="52" y="112" width="76" height="34" rx="5" fill="#2a3230" stroke="${O}" stroke-width="2"/>${tx(90, 138, '', 28, O, 'middle', 'id="sd"')}
        ${box(180, 16, 108, 144, 14, '#2b3235')}${L(`M${HX} 52V126`, LOCH, 13)}${L(`M${HX} 52V126`, '#4a5458', 3)}${tx(HX + 26, 65, 'Fahren', 16, HELL, 'start')}${tx(HX + 26, 124, 'N', 18, HELL, 'start')}<g id="sh">${disc(HX, 0, 19, NACHT)}${disc(HX, -3, 14, '#4a5458', 1)}${L(`M${HX - 8} -7a10 10 0 0 1 14 -3`, '#fff', 2.4, .5)}</g>
        ${box(8, 170, 284, 42, 8, '#1f2528')}${tx(18, 197, 'Hinten:', 15, MATT, 'start')}${tx(72, 197, 'Aktuator', 17, HELL, 'start')}${welle('wa', 134)}${tx(174, 197, 'Schaltmotor', 17, HELL, 'start')}${welle('wm', 262)}`,
      `${reihe(taste('Zündung ein', 'gz'), taste('Bremse treten', 'gp'))}${paar([['beide', 'Beide'], ['akt', 'Nur der Aktuator'], ['keiner', 'Keiner'], ['mal', 'Jedes Mal anders']])}`);
    const stell = () => at('#sh', { transform: `translate(0 ${f1(HY(heb))})` }), heim = () => { heb = 0; stell(); }; stell();
    $('#gz').onclick = () => { if (vorbei() || lauf) return; an = !an; zeigt = 'N'; Ton.klick(); $('#gz').textContent = an ? 'Zündung aus' : 'Zündung ein'; };
    $('#gp').onclick = () => { if (vorbei() || lauf) return; tritt = !tritt; Ton.klack(); $('#gp').textContent = tritt ? 'Bremse loslassen' : 'Bremse treten'; };
    finger(svg, { ab: (p) => { greift = !lauf && p[0] > 176 && p[1] < 164; }, zug: (p, d) => { if (!greift || vorbei()) return; heb = enge(heb - d[1] / 58, 0, 1); stell(); }, auf: () => {
      if (!greift || vorbei()) return; greift = false; if (heb < .55) { if (zeigt !== 'N' && an) zeigt = 'N'; return heim(); }
      if (!an) { heim(); return falsch('Das Display ist dunkel. So weiß der Computer noch nichts von dir.'); }
      if (!tritt) { heim(); blinkt = 1.4; return falsch('Ohne Fuß auf der Bremse blinkt nur das N. So rollt er dir nicht davon.'); }
      if (zeigt !== 'N') { heim(); zeigt = 'N'; return; } heb = 1; stell(); Ton.raste(); lauf = laeufe[runden % laeufe.length]; i = 0; t = 0; } });
    takt(svg, (dt) => {
      if (vorbei()) return false; let akt = false, mot = false; uhr += dt; blinkt = Math.max(0, blinkt - dt);
      if (lauf) {
        const z = lauf[i], neu = t === 0; t += dt;
        if (z === '1' || z === '-') { zeigt = z === '1' ? '1' : STRICHE; runden++; lauf = ''; (z === '1' ? Ton.pling : Ton.nein)(); sag(runden < 2 ? 'Zieh den Hebel zurück auf N und mach es noch einmal.' : 'Und, wer hat sich hinten gerührt?', runden < 2 ? '' : 'gut'); }
        else { if (neu && z === 'k') { Ton.klack(); brumm(12); } if (neu && z === 'b') blinkt = DAUER.b; if (t < DAUER[z]) { akt = 'AaL'.includes(z); mot = 'Mm'.includes(z); } else if (t > DAUER[z] + .16) { i++; t = 0; } }
      }
      if ((akt || mot) && Math.random() < dt * 14) Ton.surr(); at('#wa', { opacity: akt ? 1 : 0 }); at('#wm', { opacity: mot ? 1 : 0 });
      at('#sf', { fill: an ? LCD : '#2a3230' }); zeig('sd', !an || (blinkt && Math.floor(uhr * 5) % 2) ? '' : zeigt); return true;
    });
    waehlt((q) => { if (lauf) return; if (!runden) return falsch('Du hast noch keinen Gang gewählt.'); if (runden < 2) return falsch('Einmal ist keinmal. Ein Wackler zeigt sich oft erst beim zweiten Mal.'); if (q !== soll) { f++; return falsch('Mach es noch einmal und schau dabei auf das Feld unten.'); }
      ende(f, { beide: 'Beide haben sich gerührt.', akt: 'Der Aktuator hat gearbeitet, der Schaltmotor nicht.', keiner: 'Hinten blieb alles still.', mal: 'Einmal ging es, einmal nicht.' }[soll]); });
  }

  // ---------- Dem Aktuator beim Arbeiten zuschauen ----------
  const MM = 1.9;
  /** Hebel in der Glocke, am oberen Ende gelagert. m = so weit ist die Pfanne nach rechts gegangen, loch = die Pfanne ist durch */
  const hebelbild = (x, y, lang, m, loch) => `<g transform="rotate(${f1(-Math.asin(enge(m / lang, -.9, .9)) * 57.3)} ${x} ${y})">${L(`M${x} ${y}V${y + lang}`, O, 21)}${L(`M${x} ${y}V${y + lang}`, '#8b969b', 17)}${L(`M${x - 4} ${y + 8}V${y + lang - 18}`, '#fff', 2, .35)}${disc(x, y + lang, 17, '#8b969b')}${disc(x, y + lang, 11, loch ? LOCH : '#e6dfca')}${loch ? '' : disc(x, y + lang, 5, '#a9a08a', 1)}</g>${disc(x, y, 9, STAHL)}`;
  function aktblick(o) {
    const d = S.werte(o.j), art = !d.stange ? 'nichts' : !d.hebel ? 'durch' : d.luft ? 'luft' : d.ruck ? 'ruck' : 'gut', LEER = d.luft * MM, HUB = 18 * MM, X = 206, Y = 116, R = 58;
    const HIN = art === 'ruck' ? 3 : 1.5, weg = (t) => { if (art === 'nichts') return 0; const q = t < HIN ? t / HIN : t < HIN + .6 ? 1 : enge(1 - (t - HIN - .6) / 1.1, 0, 1); return (art === 'ruck' && t < HIN ? (Math.floor(q * 9) + Math.pow((q * 9) % 1, 6)) / 9 : q * q * (3 - 2 * q)) * HUB; };
    let t = -1, x = 0, licht = [64, 172], sah = 0, lief = 0, ruck = -1, f = 0;
    const svg = rahmen('aktblick', { neu: 1, ...o, text: 'Es ist finster. Zieh die Lampe dorthin, wo die Stange den Hebel trifft, und lass vorne schalten.' },
      `${grundbild('#59625f')}${box(168, -14, 180, 250, 8, ALU)}${box(176, 58, 112, 104, 10, '#33393c')}<g id="ah"></g>
        ${box(8, 88, 66, 52, 16, NACHT)}${L('M20 98h40', '#fff', 2.4, .2)}${box(22, 76, 24, 14, 3, STECKER)}${disc(92, 114, 37, ALU)}${rays(92, 114, 8, () => '<path d="M0 -33V-22" stroke="#7c878b" stroke-width="3"/>')}${disc(92, 114, 13, '#59646a')}
        <g id="as">${L(`M120 ${Y}H${X - 6}`, O, 12)}${L(`M120 ${Y}H${X - 6}`, '#c6ced1', 8)}${L(`M126 ${Y - 2}H${X - 12}`, '#fff', 1.8, .7)}${disc(X, Y, 9, STAHL)}</g>${P('M122 92L132 100L142 92L152 101L160 106V126L152 131L142 140L132 132L122 140Z', '#1f2528')}
        ${box(X - 14, 176, 104, 26, 3, '#f1f2ee')}${wieder(10, (n) => L(`M${f1(X + n * 2 * MM * 2)} 176v${n % 5 ? 7 : 12}`, O, 1.6))}${tx(X, 199, '0', 13, O)}${tx(X + 20 * MM * 2 - 2, 199, '20 mm', 13, O)}<path id="az" d="M${X - 6} 166h12l-6 10z" fill="${ROT}" stroke="${O}"/>
        <path id="am" fill-rule="evenodd" fill="#090c0d" opacity=".9"/><circle id="al" r="${R}" fill="none" stroke="#fff3c4" stroke-width="3" opacity=".7"/>`,
      `${taste('Vorne schalten lassen', 'gk')}${paar([['gut', 'Beide zugleich'], ['luft', 'Hebel zu spät'], ['durch', 'Nur die Stange'], ['ruck', 'Beide, mit Rucken']])}${wahl([['nichts', 'Nichts bewegt sich']])}`);
    const mal = () => {
      const h = art === 'durch' ? 0 : Math.max(0, x - LEER); $('#ah').innerHTML = hebelbild(X, 24, Y - 24, h, art === 'durch'); at('#as', { transform: `translate(${f1(x - LEER)} 0)` }); at('#az', { transform: `translate(${f1(x * 2)} 0)` });
      const [a, b] = licht; at('#am', { d: `M-80 -30H380V250H-80ZM${f1(a - R)} ${f1(b)}a${R} ${R} 0 1 0 ${2 * R} 0a${R} ${R} 0 1 0 ${-2 * R} 0Z` }); at('#al', { cx: f1(a), cy: f1(b) });
    }; mal();
    finger(svg, { ab: (p) => { if (!vorbei()) { licht = [enge(p[0], 10, 290), enge(p[1], 10, 210)]; mal(); } }, zug: (p) => { if (!vorbei()) { licht = [enge(p[0], 10, 290), enge(p[1], 10, 210)]; mal(); } } });
    $('#gk').onclick = () => { if (vorbei() || t >= 0) return; t = 0; ruck = -1; Ton.klick(); };
    takt(svg, (dt) => {
      if (vorbei()) return false; if (t < 0) return true; t += dt; const war = x; x = weg(t); if (Math.hypot(licht[0] - X, licht[1] - Y) < 46) sah += dt; if (Math.abs(x - war) > .05 && Math.random() < dt * 16) Ton.surr();
      if (art === 'ruck' && t < HIN && Math.floor(t / HIN * 9) !== ruck) { ruck = Math.floor(t / HIN * 9); Ton.knarz(); } mal();
      if (t > HIN + 1.8) { t = -1; x = 0; lief++; mal(); if (sah > .6) sag('Fertig geschaltet. Was hast du gesehen?', 'gut'); } return true;
    });
    waehlt((q) => { if (t >= 0) return; if (!lief) return falsch('Vorne hat noch niemand geschaltet.'); if (sah < .6) return falsch('Da war es finster. Die Lampe muss auf die Stelle zeigen, wo die Stange den Hebel trifft.'); if (q !== art) { f++; return falsch('Schau noch einmal: zuerst auf die Spitze der Stange, dann auf den Hebel.'); } ende(f, PROBEN.aktblick.befund(d)); });
  }

  // ---------- Vorspannung vom Aktuator: messen und einstellen ----------
  const NX = (n) => 34 + n * 2.32;
  /** Die Skala der Federwaage, stark vergrößert. Ein grünes Feld gibt es nur beim Einstellen */
  const waage = (gruen) => `${box(14, 18, 272, 54, 8, '#eef0ea')}${gruen ? `<rect x="${NX(45)}" y="21" width="${f1(NX(55) - NX(45))}" height="48" fill="${GRUEN}" opacity=".6"/>` : ''}${wieder(21, (n) => L(`M${f1(NX(n * 5))} 22v${n % 2 ? 9 : 16}`, O, n % 2 ? 1.3 : 2))}${wieder(6, (n) => tx(NX(n * 20), 60, n * 20, 18, O))}<path id="fn" d="M${NX(0) - 2} 21h4v25l-2 5l-2 -5z" fill="${ROT}" stroke="${O}" stroke-width=".8"/>`;
  /** Aktuator mit drei Langlöchern, seine Schrauben stehen im Gehäuse der Kupplung. stand 1 = fest */
  const SCHR = [[92, 104], [150, 108], [112, 198]];
  const aktgruppe = () => `${SCHR.map(([x, y]) => box(x - 20, y - 11, 40, 22, 11, '#6b767a') + box(x - 14, y - 6, 28, 12, 6, LOCH)).join('')}${box(26, 128, 74, 52, 16, NACHT)}${L('M38 138h44', '#fff', 2.4, .2)}${box(40, 116, 26, 14, 3, STECKER)}${disc(122, 154, 36, ALU)}${rays(122, 154, 8, () => '<path d="M0 -32V-21" stroke="#7c878b" stroke-width="3"/>')}${disc(122, 154, 13, '#59646a')}${L('M152 154H222', O, 12)}${L('M152 154H222', '#c6ced1', 8)}${P('M154 130L164 138L174 130L184 139L190 144V164L184 169L174 178L164 170L154 178Z', '#1f2528')}${disc(226, 154, 9, STAHL)}`;
  const schraubbild = (fest) => SCHR.map(([x, y], i) => `<g transform="translate(${x} ${y}) rotate(${fest > i ? 90 : 0})">${disc(0, 0, 9, fest > i ? '#e9edee' : '#aab4b8')}${rays(0, 0, 6, () => '<path d="M0 -3.500V-6" stroke="#4b5357" stroke-width="2.200"/>')}</g>`).join('');
  const pfeil = (d) => `<g opacity=".85">${P(d, GELB, 1.2)}</g>`;
  function federzug(o) {
    const d = S.werte(o.j), K = d.hebel ? d.luft ? 0 : d.kraft : 0, soll = [0, 20, 50, 80].reduce((a, b) => (Math.abs(b - K) < Math.abs(a - K) ? b : a)), STEHT = d.luft ? -d.luft * MM : d.hebel ? 0 : 9;
    let zug = 0, zeiger = 0, los = false, schnell = 0, f = 0;
    const svg = rahmen('federzug', { neu: 1, ...o, text: 'Die drei Schrauben sind locker, die Waage hängt am Aktuator. Zieh langsam nach links, bis sich die Stange vom Hebel löst. Dort lies ab.' },
      `${grundbild('#59625f')}${box(206, 80, 140, 160, 8, ALU)}${box(196, 100, 96, 100, 10, '#33393c')}${hebelbild(226, 88, 66, 0, !d.hebel)}<g id="fa">${aktgruppe()}${L('M-90 154H22', O, 6)}${L('M-90 154H22', '#dfe5e7', 3)}${P('M8 146h16q8 8 0 16h-16', 'none', 4)}</g><g id="fs">${schraubbild(0)}</g>${waage()}${pfeil('M20 214L40 206V211H66V217H40V222Z')}`,
      wahl([0, 20, 50, 80].map((n) => [n, `${n} N`])));
    const mal = () => { at('#fa', { transform: `translate(${f1(STEHT - Math.min(16, Math.max(0, zug - K) * .4))} 0)` }); at('#fn', { transform: `translate(${f1(zeiger * 2.32)} 0)` }); }; mal();
    finger(svg, { zug: (p, q) => { if (vorbei() || schnell > 0) return; zug = enge(zug - q[0] * .62, 0, 100); if (-q[0] > 26 && K) { schnell = 1; zeiger = Math.min(100, K + 34); zug = 0; f++; Ton.klong(); brumm(60); sag('Zu schnell gerissen! Die Nadel ist über den Wert hinausgeschossen. Noch einmal, langsamer.', 'rot'); } } });
    takt(svg, (dt) => {
      if (vorbei()) return false; if (schnell > 0) { schnell -= dt; if (schnell <= 0) los = false; } else { zeiger += (Math.min(zug, K) - zeiger) * Math.min(1, dt * 14); if (!los && zug > K + 12) { los = true; Ton.klick(); brumm(15); sag(K ? 'Jetzt löst sich die Stange vom Hebel. Was zeigt die Waage?' : 'Er lässt sich einfach wegziehen. Was zeigt die Waage?', 'gut'); } } mal(); return true;
    });
    waehlt((q) => { if (!los) return falsch('Noch liegt die Stange am Hebel an. Zieh weiter, bis sie sich löst.'); if (+q !== soll) { f++; return falsch('Lies noch einmal ab, dort wo die rote Nadel steht.'); } ende(f, PROBEN.federzug.befund(d)); });
  }
  function aktspannen(o) {
    let F = o.start ?? 14 + Math.random() * 16, fest = 0, f = 0;
    const svg = rahmen('aktspannen', { titel: 'Vorspannung einstellen', text: 'Seine Schrauben sitzen in Langlöchern. Zieh mit der Waage nach rechts, bis sie 50 Newton zeigt, und zieh dann eine Schraube nach der anderen fest.', ...o },
      `${grundbild('#59625f')}${box(206, 80, 140, 160, 8, ALU)}${box(196, 100, 96, 100, 10, '#33393c')}<g id="fh"></g><g id="fa">${aktgruppe()}${L('M154 128Q250 116 360 118', O, 6)}${L('M154 128Q250 116 360 118', '#dfe5e7', 3)}${disc(152, 128, 7, 'none', 4)}</g><g id="fs"></g>${waage(1)}${pfeil('M66 214L46 206V211H20V217H46V222Z')}`,
      taste('Schraube 1 festziehen', 'gk'));
    const mal = () => { const m = (F - 50) * .1; at('#fa', { transform: `translate(${f1(m)} 0)` }); $('#fh').innerHTML = hebelbild(226, 88, 66, Math.max(0, m)); at('#fn', { transform: `translate(${f1(F * 2.32)} 0)` }); $('#fs').innerHTML = schraubbild(fest); }; mal();
    finger(svg, { zug: (p, d) => { if (vorbei() || fest > 2) return; F = enge(F + d[0] * .34, 0, 100); mal(); if (Math.random() < .12) Ton.tack(.3); } });
    $('#gk').onclick = () => {
      if (vorbei() || fest > 2) return; if (Math.abs(F - 50) > 5) { f++; return falsch(F < 50 ? 'So liegt er zu locker an. Die Stange fährt dann zuerst ins Leere.' : 'So drückt er schon im Stand auf die Kupplung, und sie rutscht.'); }
      fest++; Ton.ratsche(); brumm(20); if (fest > 2) { mal(); return ende(f, 'Alle drei sind fest, und er liegt mit 50 Newton an.'); }
      F = enge(F + (Math.random() < .5 ? -1 : 1) * rnd(8, 15), 0, 100); mal(); $('#gk').textContent = `Schraube ${fest + 1} festziehen`; sag('Beim Festziehen ist er ein Stück gerutscht. Die Waage zeigt es.');
    };
  }

  // ---------- Stellung der Schaltwalze mitlesen ----------
  const GANG = ['R', 'N', '1', '2', '3', '4', '5', '6'];
  function walzensignal(o) {
    const art = S.werte(o.j).walze || 'gut', X = (q) => 42 + q * 240, Y = (n) => 140 - n * 16.5, N = 176, FARBE = [GELB, BLAU];
    /** Höhe der Linie an der Stelle q, 0 = R, 1 = 6. Gang. Das letzte Fünftel jeder Stufe gehört schon dem Schaltvorgang */
    const stufe = (q) => { if (art === 'steht') return 0; const s = Math.min(7.999, q * 8), n = Math.floor(s); return n + (n < 7 ? enge((s - n - .82) / .18, 0, 1) : 0); };
    const zacken = [0, 1].map(() => Array.from({ length: 8 }, () => [Math.random(), rnd(.008, .02), rnd(-3.5, 3.5)]));
    const wert = (q, lauf) => { if (art === 'luecke' && Math.abs(q - .5) < .028) return -.55; const z = art === 'zappelt' ? zacken[lauf].find(([m, b]) => Math.abs(q - m) < b) : null; return enge(stufe(q) + (z ? z[2] : 0), -.55, 7.4); };
    let lauf = 0, u = 0, dreh = 0, f = 0, fertig = false, frage = false;
    const svg = rahmen('walzensignal', { neu: 1, ...o, text: 'Halt „Walze drehen“. Sie läuft einmal von R bis zum 6. Gang (gelb) und wieder zurück (blau). Der Geber zeichnet mit.' },
      `${grundbild(GRUND)}${box(8, 8, 284, 150, 8, SCHIRM)}${GANG.map((g, n) => `${L(`M36 ${f1(Y(n))}H284`, '#2c4a40', 1)}${tx(24, f1(Y(n) + 5), g, 14, MATT)}`).join('')}${FARBE.map((c, i) => `<path id="w${i}" fill="none" stroke="${c}" stroke-width="${i ? 2 : 3.4}" stroke-linejoin="round"/>`).join('')}
        ${box(14, 178, 26, 22, 4, STAHL)}${box(256, 178, 30, 22, 4, STAHL)}${box(36, 166, 224, 46, 6, 'url(#gDunk)')}<clipPath id="wk"><rect x="38" y="168" width="220" height="42" rx="5"/></clipPath><g clip-path="url(#wk)"><g id="wn"></g></g>`,
      `${taste('Walze drehen<small>halten</small>', 'gk')}<div id="wa" style="display:contents"></div>`);
    const nuten = [0, 1, 2].map((k) => { const x = 78 + k * 70; let d = `M${x} -90`; for (let i = 0; i < 14; i++) d += `v9q0 5 ${(i + k) % 2 ? 9 : -9} 7`; return L(d, O, 9) + L(d, '#e8eef0', 5); }).join('');
    const mal = () => {
      [0, 1].forEach((k) => { const bis = k < lauf ? 1 : k > lauf ? 0 : u; let d = ''; for (let i = 0; i <= N * bis; i++) { const q = k ? 1 - i / N : i / N; d += `${i ? 'L' : 'M'}${f1(X(q))} ${f1(Y(wert(q, k)))}`; } at(`#w${k}`, { d }); });
      $('#wn').innerHTML = `<g transform="translate(0 ${f1(188 + (dreh % 32))})">${nuten}</g>`;
    }; mal();
    const antworten = (l, fn) => { $('#wa').innerHTML = paar(l); waehlt(fn); };
    antworten([['gut', 'Saubere Stufen'], ['luecke', 'Dieselbe Lücke'], ['zappelt', 'Zappelt wild'], ['steht', 'Walze steht']], (q) => {
      if (!fertig) return falsch('Zuerst beide Wege fertig aufzeichnen.'); if (q !== art) { f++; return falsch('Vergleich die gelbe mit der blauen Linie, Stufe für Stufe.'); }
      if (art !== 'luecke') return ende(f, PROBEN.walzensignal.befund(S.werte(o.j))); frage = true; Ton.klack(); sag('Genau. Und zwischen welchen Gängen liegt sie?', 'gut');
      antworten([['1', '1. und 2.'], ['2', '2. und 3.'], ['3', '3. und 4.'], ['4', '4. und 5.']], (k) => { if (k !== '2') { f++; return falsch('Schau links, auf welchen Höhen die Linie vor und nach der Lücke steht.'); } ende(f, 'Zwischen dem 2. und dem 3. Gang, hin und zurück an derselben Stelle.'); });
    });
    halten($('#gk'), (dt) => {
      if (vorbei() || fertig) return; u += dt / 2.6; if (art !== 'steht') dreh += (lauf ? -1 : 1) * dt * 46 + 320; if (Math.random() < dt * (art === 'steht' ? 3 : 16)) (art === 'steht' ? Ton.klack : Ton.surr)();
      if (u >= 1) { u = 1; if (lauf) { fertig = true; Ton.pling(); sag('Beide Wege sind aufgezeichnet. Wie sieht die Linie aus?', 'gut'); } else { mal(); lauf = 1; u = 0; Ton.klick(); } } mal();
    }, () => {});
  }

  // ---------- Kabelbaum am Getriebe Stück für Stück drücken ----------
  function kabeldruck(o) {
    const { kabel } = S.werte(o.j), n = 48, TEIL = 12, KAPUTT = 6; let am = -1, v = 0, halt = 0, wo = -1, f = 0, uhr = 0, zeigt = '1'; const war = Array(TEIL).fill(0);
    const svg = rahmen('kabeldruck', { neu: 1, ...o, text: 'Drück den Strang mit dem Finger, Stück für Stück, von einem Ende bis zum anderen. Am Handy siehst du dabei das Display.' },
      `${grundbild('#59625f')}${box(-60, -10, 96, 92, 8, ALU)}${vf(-40, 4, 62, 60, 5)}${box(228, 118, 140, 120, 10, ALU)}${vf(240, 132, 100, 90, 7)}<path id="kp" d="M22 52C70 34 62 128 116 126S186 78 214 118S232 176 262 176" fill="none"/><g id="ks"></g>${[[30, 44], [252, 168]].map(([x, y]) => box(x - 12, y, 26, 18, 4, '#1f2528')).join('')}
        <g opacity=".62">${P('M100 82H176L190 96V170H100Z', '#7c888d')}${wieder(4, (i) => L(`M112 ${98 + i * 18}H178`, O, 1.6, .5))}</g>${tx(145, 188, 'Luftschacht', 15, HELL)}<g id="kh"></g>
        ${box(196, 10, 96, 62, 9, '#15181a')}${box(203, 17, 82, 48, 4, LCD)}${tx(244, 52, '1', 30, O, 'middle', 'id="kd"')}<g id="kf" opacity="0">${P('M-13 12Q-13 -6 0 -6Q13 -6 13 12V96H-13Z', '#d9a06a')}${P('M-7 10Q-7 0 0 0Q7 0 7 10V16Q0 20 -7 16Z', '#f3d3b2', 1)}</g>`,
      `${reihe(taste('Hier ist die Stelle', 'gh'), taste('Überall gut', 'gu', 'hell'))}`);
    const weg = $('#kp'), lang = weg.getTotalLength(), pt = Array.from({ length: n + 1 }, (_, i) => { const q = weg.getPointAtLength(lang * i / n); return [q.x, q.y]; }), teil3 = (i) => Math.min(TEIL - 1, Math.floor(i / (n + 1) * TEIL));
    const mal = () => {
      const q = pt.map(([x, y], i) => [x, y - (am < 0 ? 0 : 11 * v * Math.exp(-Math.pow((i - am) / 3.4, 2)))]), d = q.map((p, i) => `${i ? 'L' : 'M'}${f1(p[0])} ${f1(p[1])}`).join('');
      $('#ks').innerHTML = L(d, O, 15) + L(d, '#262c2f', 11) + L(d, '#6f8fae', 1.6, .7); $('#kh').innerHTML = war.map((w, i) => { if (w < .22) return ''; const p = q[Math.round((i + .5) / TEIL * n)]; return disc(f1(p[0]), f1(p[1]), 4, i === wo ? GELB : '#dfe5e7', 1); }).join('');
      if (am >= 0) at('#kf', { opacity: 1, transform: `translate(${f1(q[am][0])} ${f1(q[am][1] + 13)})` }); else at('#kf', { opacity: 0 }); zeig('kd', zeigt);
    }; mal();
    const nimm = (p) => { if (vorbei()) return; let b = -1, w = 34; pt.forEach(([x, y], i) => { const e = Math.hypot(p[0] - x, p[1] - y); if (e < w) { w = e; b = i; } }); if (b >= 0 && am >= 0 && teil3(b) !== teil3(am)) halt = 0; if (b < 0) halt = 0; am = b; if (b >= 0) wo = teil3(b); };
    finger(svg, { ab: nimm, zug: nimm, auf: () => { am = -1; halt = 0; } });
    takt(svg, (dt) => {
      if (vorbei()) return false; uhr += dt; v += ((am >= 0 ? 1 : 0) - v) * Math.min(1, dt * 14); if (am >= 0) { halt += dt; const t = teil3(am); if (war[t] < .22 && war[t] + dt >= .22) Ton.tack(.4); war[t] += dt; }
      const krank = !!kabel && am >= 0 && Math.abs(teil3(am) - KAPUTT) < 1 && v > .5, neu = krank ? (Math.floor(uhr * 7) % 4 ? STRICHE : '1') : '1'; if (neu !== zeigt && neu === STRICHE) Ton.nein(); zeigt = neu; mal(); return true;
    });
    $('#gh').onclick = () => { if (vorbei()) return; if (wo < 0) return falsch('Drück zuerst auf den Strang.'); if (!kabel || wo !== KAPUTT) { f++; return falsch(kabel ? 'Dort, wo du zuletzt gedrückt hast, tut sich im Display nichts.' : 'Im Display hat sich dabei nichts geändert.'); } ende(f, 'Hinter dem Luftschacht. Dort scheuert der Strang.'); };
    $('#gu').onclick = () => { if (vorbei()) return; if (war.filter((w) => w >= .22).length < TEIL - 1) return falsch('Du hast noch nicht den ganzen Strang gedrückt. Die hellen Punkte zeigen, wo du schon warst.'); if (kabel) { f++; return falsch('An einer Stelle hat sich das Display geändert. Schau beim Drücken aufs Handy.'); } ende(f, 'Egal, wo du drückst, die 1 bleibt stehen.'); };
  }

  // ---------- Schaltzeiten stoppen ----------
  function schaltuhr(o) {
    const d = S.werte(o.j), lahm = d.langsam ? [...d.langsam[0].matchAll(/den (\d)\./g)].map((m) => +m[1] - 2) : [], ZEIT = [0, 1, 2, 3, 4].map((i) => (lahm.includes(i) ? d.langsam[1] : d.zeit) + rnd(-.03, .03)), soll = d.langsam ? 'eine' : d.zeit > .85 ? 'alle' : 'gut', REAKTION = .2;
    let i = 0, ph = 'steht', t = 0, touren = 900, f = 0, patzer = 0; const mess = [];
    const zeiger = (id, x, y, r) => `<path id="${id}" d="M${x - 2} ${y + 9}L${x - 1} ${y - r}h2L${x + 2} ${y + 9}Z" fill="${ROT}" stroke="${O}" stroke-width=".8"/>`;
    const svg = rahmen('schaltuhr', { neu: 1, ...o, text: 'Fährt er los, schaltet er fünfmal. Nimmt er das Gas weg, läuft die Uhr. Sobald er wieder zieht, tippst du. Deine Reaktionszeit ist schon abgezogen.' },
      `${grundbild(GRUND)}${disc(78, 84, 66, '#23292c')}${disc(78, 84, 58, '#0f1416')}${wieder(7, (n) => `<g transform="rotate(${-120 + n * 40} 78 84)">${L('M78 30v9', n > 5 ? ROT : HELL, 2.4)}</g>`)}${wieder(7, (n) => { const a = (-120 + n * 40) / 57.3; return tx(f1(78 + Math.sin(a) * 38), f1(89 - Math.cos(a) * 38), n, 15, MATT); })}${zeiger('un', 78, 84, 44)}${disc(78, 84, 6, '#3a4246')}${tx(78, 126, '1/min × 1000', 12, MATT)}
        ${box(206, 4, 24, 16, 4, STAHL)}${disc(218, 84, 66, '#c98a2b')}${disc(218, 84, 57, '#f1f2ee')}${wieder(12, (n) => `<g transform="rotate(${n * 30} 218 84)">${L('M218 30v9', O, 2)}</g>`)}${zeiger('uu', 218, 84, 46)}${disc(218, 84, 5, '#30383c')}${tx(218, 122, '0,0', 24, O, 'middle', 'id="ut"')}
        ${wieder(5, (n) => `${box(10 + n * 57, 162, 52, 50, 5, '#2b3235')}${tx(36 + n * 57, 180, `${n + 1} – ${n + 2}`, 15, MATT)}${tx(36 + n * 57, 204, '', 21, HELL, 'middle', `id="u${n}"`)}`)}<rect id="uw" x="9" y="161" width="54" height="52" rx="6" fill="none" stroke="${GELB}" stroke-width="3" opacity="0"/>`,
      `${taste('Losfahren', 'gk')}${wahl([['gut', 'Alle gut'], ['alle', 'Alle lang'], ['eine', 'Einzelne']])}`);
    const mal = () => { at('#un', { transform: `rotate(${f1(-120 + touren / 1000 * 40)} 78 84)` }); const u = ph === 'aus' || ph === 'zieht' ? t : 0; at('#uu', { transform: `rotate(${f1(u * 120)} 218 84)` }); zeig('ut', komma(u, 1)); at('#uw', { opacity: ph === 'steht' || ph === 'da' ? 0 : 1, x: 9 + i * 57 }); }; mal();
    $('#gk').onclick = () => {
      if (vorbei() || ph === 'da') return; if (ph === 'steht') { ph = 'fahrt'; t = 0; Ton.klack(); $('#gk').textContent = 'Jetzt zieht er wieder'; return; } if (ph === 'fahrt') return;
      if (ph === 'aus') { patzer++; ph = 'fahrt'; t = .5; Ton.nein(); return sag('Zu früh, da hat er noch nicht gezogen. Denselben Wechsel noch einmal.', 'rot'); }
      mess[i] = Math.max(.1, t - REAKTION); zeig(`u${i}`, `${komma(mess[i], 1)}`, mess[i] > .9 ? GELB : HELL); Ton.klick(); i++; t = 0; ph = i > 4 ? 'da' : 'fahrt'; if (i > 4) { i = 4; $('#gk').textContent = 'Fertig gestoppt'; sag('Fünf Wechsel, fünf Zeiten. Was fällt dir auf?', 'gut'); } else sag('Gut. Der nächste kommt gleich.');
    };
    takt(svg, (dt) => {
      if (vorbei()) return false; if (ph === 'steht') return true; t += dt;
      if (ph === 'fahrt') { touren = Math.min(4300, touren + dt * 2100); if (Math.random() < dt * 8) Ton.surr(); if (touren >= 4300 && t > .9) { ph = 'aus'; t = 0; Ton.klack(); } }
      else if (ph === 'aus') { touren = Math.max(2100, touren - dt * 7000); if (t >= ZEIT[i]) { ph = 'zieht'; Ton.surr(); } }
      else if (ph === 'zieht') { touren = Math.min(4000, touren + dt * 2600); if (t > ZEIT[i] + 1.3) { patzer++; ph = 'fahrt'; t = .5; Ton.nein(); sag('Verpasst! Er zieht schon längst wieder. Denselben Wechsel noch einmal.', 'rot'); } }
      else touren += (1500 - touren) * Math.min(1, dt * 3);
      mal(); return true;
    });
    waehlt((q) => { if (ph !== 'da') return falsch('Stopp zuerst alle fünf Wechsel.'); if (q !== soll) { f++; return falsch('Gesund sind rund 0,6 Sekunden. Vergleich die fünf Zeiten damit und miteinander.'); } ende(f + (patzer > 2 ? 1 : 0), PROBEN.schaltuhr.befund(d)); });
  }

  // ---------- Alle vier Radsensoren beim Fahren mitlesen ----------
  const RAD4 = ['Vorn links', 'Vorn rechts', 'Hinten links', 'Hinten rechts'];
  function radsignal(o) {
    const { rad } = S.werte(o.j), WO = { luecke: 2, aus: 0, matt: 0 }[rad] ?? -1, Y = (i) => 30 + i * 46, WELLE = 13, ZAHN = 11; let v = 0, s = 0, lang = 0, f = 0, wahl1 = -1, ganz = false;
    const svg = rahmen('radsignal', { neu: 1, ...o, text: 'Halt „Gas“ und schau auf die vier Linien, langsam und schnell. Sieht eine anders aus, tipp sie an.' },
      `${grundbild(GRUND)}${box(8, 6, 284, 208, 8, SCHIRM)}<clipPath id="rk"><rect x="92" y="10" width="196" height="200"/></clipPath>${RAD4.map((n, i) => `<rect id="rf${i}" x="12" y="${Y(i) - 21}" width="276" height="43" rx="5" fill="#1b3a30" opacity="0"/>${tx(18, Y(i) + 5, n, 15, HELL, 'start')}<path id="r${i}" clip-path="url(#rk)" fill="none" stroke="${GELB}" stroke-width="2.200" stroke-linejoin="round"/>`).join('')}${L('M14 194H286', '#2c4a40', 1)}${tx(20, 209, 'Tempo', 14, MATT, 'start')}${tx(280, 209, '0 km/h', 16, HELL, 'end', 'id="rt"')}`,
      `${reihe(taste('Gas<small>halten</small>', 'gk'), taste('Alle vier gleich', 'gg', 'hell'))}<div id="ra" style="display:contents"></div>`);
    const hoch = (i) => { const q = Math.min(1, v / 14) * 13; return i !== WO ? q : rad === 'aus' ? 0 : rad === 'matt' ? (v < 20 ? 0 : q / 2) : q; };
    const mal = () => { RAD4.forEach((_, i) => { const h = hoch(i), y0 = Y(i); let d = ''; for (let x = 90; x <= 292; x += 2) { const p = (x + s) / WELLE, z = Math.floor(p + .25), fehlt = i === WO && rad === 'luecke' && ((z % ZAHN) + ZAHN) % ZAHN === 0; d += `${d ? 'L' : 'M'}${x} ${f1(y0 - (fehlt ? 0 : Math.sin(p * 6.2832) * h))}`; } at(`#r${i}`, { d }); at(`#rf${i}`, { opacity: wahl1 === i ? 1 : 0 }); }); zeig('rt', `${Math.round(v)} km/h`); }; mal();
    halten($('#gk'), (dt) => { if (vorbei()) return; v = Math.min(48, v + dt * 17); if (Math.random() < dt * 9) Ton.surr(); }, () => {});
    takt(svg, (dt) => { if (vorbei()) return false; v = Math.max(0, v - dt * 5); s += v * dt * 3.4; if (v > 30) lang += dt; if (lang > 1 && v < 18) ganz = true; mal(); return true; });
    const genug = () => { if (lang < 1) { falsch('Fahr zuerst über 30 km/h, im Stand zeigt kein Sensor etwas.'); return false; } return true; };
    $('#gg').onclick = () => { if (vorbei() || wahl1 >= 0 || !genug()) return; if (WO >= 0) { f++; return falsch('Schau noch einmal, Linie für Linie. Eine ist anders.'); } ende(f, 'Vier gleiche Linien.'); };
    finger(svg, { ab: (p) => {
      if (vorbei() || wahl1 >= 0) return; const i = [0, 1, 2, 3].find((k) => Math.abs(p[1] - Y(k)) < 22); if (i === undefined || !genug()) return; if (i !== WO) { f++; return falsch(`${RAD4[i]} sieht aus wie die anderen.`); }
      wahl1 = i; Ton.klack(); sag(`${RAD4[i]}. Und was ist damit?`, 'gut'); $('#ra').innerHTML = wahl([['luecke', 'Ein Zahn fehlt'], ['matt', 'Zu schwach'], ['aus', 'Ganz tot']]);
      waehlt((q) => { if (q !== rad) { f++; return falsch('Gib noch einmal Gas und schau nur auf diese Linie.'); } ende(f, PROBEN.radsignal.befund(S.werte(o.j))); });
    } });
  }

  // ---------- Motoröl durch das Rohr vom Peilstab absaugen ----------
  function absaugen(o) {
    const VOLL = o.c.oel, BODEN = (x) => (x < 150 ? 170 + (x - 46) * .288 : 200 - (x - 150) * .8), OBEN = (l) => 112 + (1 - l / VOLL) * 88; let s = 0, x = 192, stopf = 0, L0 = VOLL, f = 0, warn = 0;
    const svg = rahmen('absaugen', { ...o, titel: 'Altöl absaugen', text: 'Eine Ablassschraube gibt es hier nicht. Schieb den Schlauch durch das Rohr vom Peilstab hinunter, bis er anstößt. Dann absaugen, und such dabei die tiefste Stelle.' },
      `${grundbild('#8b9591')}${box(18, 34, 230, 60, 6, ALU)}${vf(84, 42, 150, 40, 9)}${P('M22 88H242V141L161 212H139L34 181Z', '#4a5458')}${P('M34 94H230V136L150 200L46 170Z', '#dfe5e1', 1)}<clipPath id="ak"><path d="M34 94H230V136L150 200L46 170Z"/></clipPath><rect id="ao" x="30" width="204" height="110" y="112" fill="#33261a" clip-path="url(#ak)"/>
        ${L('M268 -14C268 40 226 52 214 96', O, 15)}${L('M268 -14C268 40 226 52 214 96', '#c9a24a', 11)}<path id="au" pathLength="1" fill="none" stroke="${O}" stroke-width="8.500" stroke-linecap="round"/><path id="as" pathLength="1" fill="none" stroke="#e8eef0" stroke-width="5.500" stroke-linecap="round"/><circle id="ap" r="5" fill="${ROT}" stroke="${O}" stroke-width="1.500"/>
        ${box(10, 12, 62, 78, 8, '#eef2f0')}<rect id="af" x="13" width="56" fill="#33261a"/>${tx(41, 58, '0,0 l', 21, ROT, 'middle', 'id="at"')}`,
      reihe(taste('Absaugen<small>halten</small>', 'gk'), taste('Schlauch heraus', 'gf', 'hell')));
    const spitze = () => [x, BODEN(x) - 5], mal = () => {
      const [a, b] = spitze(); const lauf = { d: `M268 -14C268 40 226 52 214 96L${f1(a)} ${f1(b)}`, 'stroke-dasharray': `${f1(s * 100) / 100} 2` }; at('#au', lauf); at('#as', lauf); const weg = $('#as'), q = weg.getPointAtLength(weg.getTotalLength() * s); at('#ap', { cx: f1(q.x), cy: f1(q.y) });
      at('#ao', { y: f1(OBEN(L0)) }); const h = (VOLL - L0) / VOLL * 72; at('#af', { y: f1(87 - h), height: f1(h) }); zeig('at', `${komma(VOLL - L0, 1)} l`);
    }; mal();
    finger(svg, { zug: (p, d) => {
      if (vorbei()) return; if (s < 1) { s = enge(s + d[1] / 170, 0, 1); if (s >= 1) { stopf = 0; Ton.tack(1); brumm(25); sag('Er ist unten angestoßen.', 'gut'); } return mal(); }
      if (d[1] > 0) { stopf += d[1]; if (stopf > 60) { stopf = 0; s = .86; f++; Ton.nein(); brumm(60); sag('Nicht stopfen! So knickt der Schlauch und saugt gar nichts mehr.', 'rot'); return mal(); } } else if (d[1] < -4) { s = .97; return mal(); }
      x = enge(x + d[0] * .8, 60, 206); mal(); } });
    halten($('#gk'), (dt) => {
      if (vorbei()) return; warn -= dt; const [, b] = spitze();
      if (s >= 1 && b > OBEN(L0) + .5) { L0 = Math.max(0, L0 - dt * .62); if (Math.random() < dt * 10) Ton.blubb(); } else { if (Math.random() < dt * 12) Ton.pfff(); if (warn <= 0) { warn = 1.4; sag(s < 1 ? 'Er saugt Luft. Der Schlauch reicht noch nicht bis hinunter.' : L0 > .12 ? 'Es schlürft. An dieser Stelle steht kein Öl mehr.' : 'Es schlürft, mehr kommt nicht.', L0 > .12 ? 'rot' : 'gut'); } } mal();
    }, () => {});
    $('#gf').onclick = () => { if (vorbei()) return; if (L0 > VOLL * .7) return falsch('Da ist noch fast alles drin.'); const l = komma(L0, 1); ende(f + (L0 > .8 ? 2 : L0 > .25 ? 1 : 0), L0 > .25 ? `${l} Liter altes Öl bleiben drin und machen das neue gleich wieder schwarz.` : `${komma(VOLL - L0, 1)} Liter sind heraußen, der Rest ist nur ein Film.`); };
  }

  // ---------- Kupplung und Gänge anlernen, in drei Schritten ----------
  function dreischritt(o) {
    const { lern } = S.werte(o.j), NAME = ['Anschläge der Walze', 'Nullpunkt der Kupplung', 'Schleifpunkt'], WILL = ['Zündung ein, Bremse treten', 'Zündung ein, Bremse treten', 'Motor starten, Bremse halten'], ZEIT = [2, 1.8, 3], KEY = ['Aus', 'Zündung', 'Motor'];
    let key = 0, tritt = false, i = 0, p = 0, an = false, f = 0, uhr = 0, tot = false, tief = 0;
    const svg = rahmen('dreischritt', { titel: 'Kupplung und Gänge anlernen', text: 'Tipp auf Zündschloss und Pedal, bis alles so ist, wie der Tester es will. Dann „Weiter“. Solange er lernt, rührst du nichts an.', ...o },
      `${grundbild(GRUND)}${box(6, 6, 186, 208, 12, '#c98a2b')}${box(14, 14, 170, 192, 6, SCHIRM)}<g id="dt"></g><g id="dk"></g><g id="dp"></g>`, taste('Weiter', 'gk'));
    /** Was gerade geschieht, klein unten im Schirm: die Walze zwischen zwei Anschlägen, die Stange am Hebel, die Drehzahl am Schleifpunkt */
    const szene3 = () => {
      const q = an ? p : 0, hell = an ? HELL : '#48665b'; if (i === 0) { const x = 40 + (1 - Math.abs(1 - 2 * q)) * 92; return `${L('M34 152v34M164 152v34', hell, 4)}${box(f1(x), 156, 26, 26, 4, an ? GELB : '#2c4a40')}`; }
      if (i === 1) return `${L('M128 148v42', hell, 6)}${L(`M30 169H${f1(76 + Math.min(1, q * 1.4) * 46)}`, an ? GELB : '#2c4a40', 7)}`;
      const g = Math.max(.02, q); let d = 'M28 160'; for (let k = 1; k <= 40; k++) { const u = k / 40; if (u > g) break; d += `L${f1(28 + u * 138)} ${f1(160 + 22 * Math.exp(-Math.pow((u - .62) / .09, 2)) + Math.sin(u * 60) * 1.4)}`; } return L(d, an ? GELB : '#2c4a40', 3);
    };
    const mal = () => {
      $('#dt').innerHTML = `${NAME.map((n, k) => `${tx(24, 38 + k * 24, k < i ? '✓' : k === i && tot ? '✗' : k + 1, 16, k < i ? '#8fe0a0' : k === i && tot ? '#ff8d7e' : MATT, 'start')}${tx(40, 38 + k * 24, n, 16, k === i ? HELL : MATT, 'start')}`).join('')}${box(24, 98, 150, 9, 4, '#26302f')}<rect x="24" y="98" width="${f1(150 * p)}" height="9" rx="4" fill="${tot ? ROT : GRUEN}"/>${tx(99, 130, tot ? 'Abbruch' : i > 2 ? 'Fertig' : an ? 'Lernt …' : WILL[i], 15, tot ? '#ff8d7e' : GELB)}${szene3()}`;
      $('#dk').innerHTML = `${disc(246, 58, 38, '#2a3033')}${disc(246, 58, 30, '#6b777b')}<g transform="rotate(${key * 45} 246 58)">${box(241, 28, 10, 56, 4, '#1b2023')}${P('M236 24h20l3 -14h-26z', NACHT)}</g>${tx(246, 114, KEY[key], 16, HELL)}`;
      $('#dp').innerHTML = `<g transform="translate(0 ${f1(tief * 14)})">${L('M262 118L250 150', O, 10)}${L('M262 118L250 150', '#59646a', 6)}${box(216, 146, 62, 30, 6, '#33393c')}${L('M226 152v18M238 152v18M250 152v18M262 152v18', '#59646a', 3)}</g>${tx(246, 208, tritt ? 'getreten' : 'Bremse', 16, HELL)}`;
    }; mal();
    const stoer = () => { if (!an) return; an = false; p = 0; f++; Ton.nein(); brumm(60); sag('Abgebrochen! Der Schritt beginnt von vorn.', 'rot'); };
    finger(svg, { ab: (q) => { if (vorbei() || tot || i > 2) return; if (q[0] > 200 && q[1] < 120) { stoer(); key = (key + 1) % 3; (key === 2 ? Ton.surr : Ton.klick)(); } else if (q[0] > 200) { if (tritt) stoer(); tritt = !tritt; Ton.klack(); } mal(); } });
    const bruch = (t) => { tot = true; an = false; mal(); Ton.nein(); brumm(90); setTimeout(() => { if (vorbei()) return; Griff.schluss(0, t); sag(t, 'rot'); }, 900); };
    $('#gk').onclick = () => {
      if (vorbei() || an || tot || i > 2) return; const will = i < 2 ? 1 : 2;
      if (key !== will) { f++; return falsch(key === 0 ? 'Das Steuergerät schläft. Der Tester bekommt keine Antwort.' : i < 2 ? 'Der Motor läuft. Für diesen Schritt muss er stehen.' : 'Den Schleifpunkt findet er nur, wenn der Motor läuft.'); }
      if (!tritt) { f++; return falsch('Niemand steht auf der Bremse. Dann lernt er nicht, denn er könnte losrollen.'); }
      if (lern === 4) return bruch(S.LERN[4]); an = true; p = 0; Ton.pling(); sag('Er lernt. Finger weg von Schlüssel und Pedal.');
    };
    takt(svg, (dt) => {
      if (vorbei()) return false; uhr += dt; tief += ((tritt ? 1 : 0) - tief) * Math.min(1, dt * 14); if (an) {
        p = Math.min(1, p + dt / ZEIT[i]); if (Math.random() < dt * 9) Ton.surr(); if (lern === i + 1 && p > .72) { bruch(S.LERN[lern]); return true; }
        if (p >= 1) { i++; p = 0; Ton.klick(); if (i > 2) { an = false; mal(); ende(f, 'Alle drei Schritte fertig. Er kennt Gänge und Schleifpunkt.'); return false; } if (i === 2) { an = false; sag('Schritt 2 ist fertig. Der Tester will jetzt etwas anderes.', 'gut'); } }
      } mal(); return true;
    });
  }

  // ---------- Kabelbaum: durchgescheuerte Kabel flicken ----------
  function strangflicken(o) {
    const FARBE = ['#4f83b8', '#c9543f', '#d8b13c'], Y = [46, 92, 138], BLANK = FARBE.map(() => rnd(120, 236)), rohr = FARBE.map((_, i) => ({ x: 34, da: false, heiss: 0 })); let am = -1, phase = 0, bx = 214, f = 0, warn = 0;
    const svg = rahmen('strangflicken', { titel: 'Kabelbaum flicken', text: 'Schieb auf jedes Kabel ein Röhrchen, bis das blanke Kupfer ganz darunter liegt. Dann Heißluft, bis es eng anliegt. Zu lange, und es verbrennt.', ...o },
      `${grundbild('#cfd6cf')}<g id="sk"></g>`, taste('Heißluft<small>halten</small>', 'gk'));
    const mal = () => {
      if (phase) { const d = `M150 -20C150 40 ${f1(bx)} 60 ${f1(bx)} 110S150 180 150 240`; $('#sk').innerHTML = `${box(226, -20, 120, 260, 8, '#7c888d')}${wieder(7, (i) => L(`M240 ${10 + i * 32}H330`, O, 1.6, .45))}${tx(263, 122, 'Luftschacht', 14, '#1f2a26')}<rect x="66" y="86" width="44" height="50" rx="6" fill="${GRUEN}" opacity=".35"/>${box(58, 100, 22, 22, 4, '#4a5458')}${tx(69, 154, 'Halter', 15, '#1f2a26')}${L(d, O, 22)}${L(d, '#1f2528', 18)}${wieder(15, (i) => L(`M${f1(i < 7 ? 150 + (bx - 150) * i / 7 - 8 : bx - (bx - 150) * (i - 7) / 8 - 8)} ${4 + i * 15}h16`, '#4a5458', 2))}`; return; }
      $('#sk').innerHTML = FARBE.map((c, i) => { const y = Y[i], r = rohr[i], q = Math.min(1, r.heiss), w = 58 - q * 12, h = 26 - q * 9; return `${L(`M-60 ${y}H360`, O, 13)}${L(`M-60 ${y}H360`, c, 9)}${L(`M-60 ${y - 2.5}H360`, '#fff', 1.4, .4)}${box(f1(BLANK[i] - 15), y - 6, 30, 12, 2, '#c9824a')}${L(`M${f1(BLANK[i] - 13)} ${y - 2}h26M${f1(BLANK[i] - 13)} ${y + 2}h26`, '#8a5228', 1.2)}<rect x="${f1(r.x - w / 2)}" y="${f1(y - h / 2)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(h / 2.4)}" fill="${r.heiss > 1.3 ? '#4a2c1c' : '#23292c'}" stroke="${i === am && !r.da ? GELB : O}" stroke-width="2" opacity="${r.da ? .96 : .85}"/>${L(`M${f1(r.x - w / 2 + 8)} ${f1(y - h / 4)}h${f1(w - 16)}`, '#fff', 2, .18 + q * .4)}${q >= 1 && r.heiss < 1.3 ? tx(286, y + 6, '✓', 20, '#2f7a45') : ''}`; }).join('') + `${box(20, 178, 260, 26, 6, '#24312b')}<rect x="${20 + 260 * .625}" y="180" width="${260 * .1875}" height="22" fill="${GRUEN}"/><rect x="22" y="183" width="${f1(256 * Math.min(1, (am >= 0 ? rohr[am].heiss : 0) / 1.6))}" height="16" rx="4" fill="${GELB}" opacity=".85"/>`;
    }; mal();
    finger(svg, { ab: (p) => { if (vorbei() || phase) return; const i = Y.findIndex((y) => Math.abs(p[1] - y) < 23); if (i >= 0) { am = i; mal(); } }, zug: (p, d) => {
      if (vorbei()) return; if (phase) { bx = enge(bx + d[0], 84, 226); return mal(); } if (am < 0) return; const r = rohr[am]; if (r.da) return; r.x = enge(r.x + d[0], 24, 280); mal(); }, auf: () => {
      if (vorbei()) return; if (phase) { if (bx < 112) { bx = 90; mal(); Ton.ratsche(); ende(f, 'Drei Kabel dicht, und der Strang liegt weit weg vom Schacht.'); } return; } if (am < 0 || rohr[am].da) return; const r = rohr[am]; if (Math.abs(r.x - BLANK[am]) < 9) { r.x = BLANK[am]; r.da = true; Ton.raste(); sag('Das Kupfer ist ganz bedeckt.', 'gut'); } else if (Math.abs(r.x - BLANK[am]) < 40) sag('Auf einer Seite schaut noch Kupfer heraus.'); mal(); } });
    halten($('#gk'), (dt) => {
      if (vorbei() || phase) return; warn -= dt; const r = rohr[am]; if (!r || !r.da) { if (warn <= 0) { warn = 1.2; falsch('Hier liegt noch kein Röhrchen über dem Kupfer.'); } return; } if (r.heiss >= 1 && r.fertig) return;
      r.heiss += dt * .62; if (Math.random() < dt * 14) Ton.pfff(); if (r.heiss > 1.36) { r.heiss = 0; r.da = false; r.x = 34; f++; brumm(80); falsch('Verbrannt! Nimm ein neues Röhrchen.'); } mal();
    }, () => {
      if (vorbei() || phase) return; const r = rohr[am]; if (r && r.da && r.heiss >= 1) { r.fertig = true; Ton.pling(); if (rohr.every((q) => q.fertig)) { phase = 1; $('#gk').style.visibility = 'hidden'; sag('Alle drei sind dicht. Der Strang liegt noch am Luftschacht an. Zieh ihn hinüber zum Halter.', 'gut'); } else sag('Eng und dicht. Das nächste Kabel.', 'gut'); } mal();
    });
  }

  // ---------- Kabelbaum: vier Stecker ab und wieder an ----------
  /* Jeder Stecker hat eine andere Form, sonst könnte man sie vertauschen. Zeichnung um (0, 0), breit 46, hoch 34 */
  const FORM4 = [['Aktuator', 'M-23 -17H23V17H-23Z'], ['Schaltmotor', 'M-23 -17H11L23 -5V17H-23Z'], ['Walzengeber', 'M-15 -17H15V-7H23V17H-23V-7H-15Z'], ['Drehzahl', 'M-23 -6A23 17 0 0 1 23 -6V17H-23Z']];
  function vierstecker(o) {
    const X = [44, 114, 184, 254], TOP = 62, reihe4 = o.rein ? [0, 1, 2, 3].sort(() => Math.random() - .5) : [0, 1, 2, 3], st = reihe4.map((n, k) => ({ n, x: X[k], y: o.rein ? 168 : TOP, ab: !!o.rein, nase: 0, seite: Math.random() < .5 ? -1 : 1 })); let im = -1, start = null, f = 0, laut = 0;
    const svg = rahmen('vierstecker', { titel: o.rein ? 'Vier Stecker anstecken' : 'Vier Stecker abziehen', text: o.rein ? 'Jeder Stecker passt nur in eine Buchse. Schau auf die Form und zieh ihn hinauf, bis er einrastet.' : 'An jedem Stecker sitzt eine gelbe Nase. Tipp sie an, dann zieh den Stecker gleich nach unten ab, nie am Kabel.', ...o },
      `${grundbild('#59625f')}${box(-60, -10, 420, 96, 6, ALU)}${FORM4.map(([n, d], i) => `<g transform="translate(${X[i]} ${TOP})">${P(d, LOCH, 2)}${[-9, 0, 9].map((x) => disc(x, 4, 2.6, '#c9a24a', 1)).join('')}</g>${tx(X[i], 26, n, 15, '#1f2a26')}`).join('')}<g id="vs"></g>`);
    const mal = () => { $('#vs').innerHTML = st.map((s, k) => `${L(`M${f1(s.x)} ${f1(s.y + 14)}Q${f1(s.x)} ${f1(s.y + 60)} ${f1(150 + (s.x - 150) * .5)} 250`, O, 10)}${L(`M${f1(s.x)} ${f1(s.y + 14)}Q${f1(s.x)} ${f1(s.y + 60)} ${f1(150 + (s.x - 150) * .5)} 250`, '#2f4a63', 6)}<g transform="translate(${f1(s.x)} ${f1(s.y)}) scale(${im === k ? 1.08 : 1})">${P(FORM4[s.n][1], STECKER, 2)}${L('M-14 9h28', '#fff', 2, .3)}${o.rein ? '' : box(s.seite * 14 - 8, s.nase > 0 ? -5 : -9, 16, 12, 3, s.nase > 0 ? '#8d6d1f' : GELB)}</g>`).join(''); }; mal();
    finger(svg, { ab: (p) => { if (vorbei()) return; im = st.findIndex((s) => (!!o.rein ? s.ab : !s.ab) && Math.abs(p[0] - s.x) < 32 && Math.abs(p[1] - s.y) < 30); start = p; const s = st[im]; if (!s) return; if (!o.rein && Math.abs(p[0] - (s.x + s.seite * 14)) < 17 && p[1] < s.y + 9) { s.nase = 2.2; Ton.klick(); brumm(10); } mal(); }, zug: (p, d) => {
      const s = st[im]; if (!s || vorbei()) return; if (o.rein) { s.x = enge(s.x + d[0], 24, 276); s.y = enge(s.y + d[1], TOP, 190); return mal(); }
      if (p[1] - start[1] < 14) return; if (s.nase <= 0) { if (laut <= 0) { laut = 1; f++; Ton.knarz(); brumm(50); sag('Die Nase hält ihn noch fest. So reißt sie ab.', 'rot'); } im = -1; return mal(); }
      s.y = enge(s.y + d[1] * 1.1, TOP, 150); if (s.y > TOP + 34) { s.y = 150; s.ab = true; im = -1; Ton.plopp(); if (st.every((q) => q.ab)) { mal(); ende(f, 'Alle vier sind ab, und jede Nase ist heil.'); } } mal(); }, auf: () => {
      const s = st[im]; im = -1; if (!s || vorbei() || !o.rein) return mal(); const k = X.findIndex((x) => Math.abs(s.x - x) < 26); if (s.y > TOP + 34 || k < 0) return mal();
      if (k !== s.n) { f++; s.y = 168; falsch('Der geht hier nicht hinein, die Form passt nicht.'); return mal(); } s.x = X[k]; s.y = TOP; s.ab = false; Ton.raste(); brumm(12); mal(); if (st.every((q) => !q.ab)) ende(f, 'Alle vier sind eingerastet.'); } });
    takt(svg, (dt) => { if (vorbei()) return false; laut -= dt; if (st.some((s) => s.nase > 0)) { st.forEach((s) => { s.nase = Math.max(0, s.nase - dt); }); mal(); } return true; });
  }

  // ---------- Schaltwalze von Hand durch alle Gänge drehen ----------
  function walzendreh(o) {
    const klemmt = new Set([1, 2, 3, 4, 5, 6].sort(() => Math.random() - .5).slice(0, 2)), war = new Set(); let p = 1, klemm = false, druck = 0, ein = 0, f = 0, raste = 1;
    const svg = rahmen('walzendreh', { titel: 'Alle Gänge durchdrehen', text: 'Mal Kreise und dreh die Walze von R bis zum 6. Gang, dann zurück auf N. Steht Zahn auf Zahn, dreh ein kleines Stück an der Eingangswelle.', ...o },
      `${grundbild('#aebbb4')}${box(18, 30, 26, 24, 4, STAHL)}${box(256, 30, 28, 24, 4, STAHL)}${box(40, 14, 220, 56, 7, 'url(#gDunk)')}<clipPath id="wc"><rect x="42" y="16" width="216" height="52" rx="6"/></clipPath><g clip-path="url(#wc)"><g id="wz"></g></g><g id="wg"></g>${GANG.map((g, i) => `<g id="wx${i}">${disc(30 + i * 34.3, 192, 15, '#eef0ea')}${tx(30 + i * 34.3, 198, g, 18, O)}</g>`).join('')}`,
      taste('Eingangswelle ein Stück drehen', 'gk'));
    // Drei Gabeln: 1/4 und 2/5, 3/6 und R, Gruppe. Wohin jede in der Stellung n steht, -1 links, 0 Mitte, 1 rechts
    const WO = [[0, 1, -1], [0, 0, 0], [-1, 0, -1], [1, 0, -1], [0, -1, -1], [-1, 0, 1], [1, 0, 1], [0, -1, 1]];
    const mal = () => {
      const a = Math.floor(enge(p, 0, 7)), b = Math.min(7, a + 1), q = enge(p - a, 0, 1), lage = [0, 1, 2].map((k) => WO[a][k] + (WO[b][k] - WO[a][k]) * q);
      $('#wz').innerHTML = [0, 1, 2].map((k) => { let d = ''; for (let y = -8; y <= 78; y += 4) { const s = enge(p + (y - 42) / 26, 0, 7), m = Math.floor(s), n = Math.min(7, m + 1), t = s - m, u = t * t * (3 - 2 * t); d += `${d ? 'L' : 'M'}${f1(84 + k * 66 + (WO[m][k] + (WO[n][k] - WO[m][k]) * u) * 13)} ${y}`; } return L(d, O, 11) + L(d, '#e8eef0', 7); }).join('');
      $('#wg').innerHTML = lage.map((v, k) => { const x = 84 + k * 66 + v * 13; return `${P(`M${f1(x - 7)} 72h14v34l12 18v22h-10v-14h-18v14h-10v-22l12 -18z`, '#b9884a')}${disc(f1(x), 42, 6, STAHL)}`; }).join('') + `${box(20, 146, 260, 14, 4, STAHL)}<g transform="translate(${f1((ein % 12))} 0)">${wieder(23, (i) => L(`M${22 + i * 11} 147v12`, '#59646a', 1.6))}</g>`;
      GANG.forEach((_, i) => { const e = $(`#wx${i} circle`); e.setAttribute('fill', Math.abs(p - i) < .12 ? GELB : war.has(i) ? '#a9d6ae' : '#eef0ea'); });
    }; mal();
    finger(svg, kreisen((d) => {
      if (vorbei()) return; const hin = d > 0 ? 1 : -1;
      if (klemm) { if (hin === klemm) { druck += Math.abs(d); if (druck > 150) { druck = 0; f++; Ton.knarz(); brumm(80); sag('Nicht mit Gewalt! Da steht Zahn auf Zahn.', 'rot'); } } return; }
      const vor = p; p = enge(p + d / 100, 0, 7); const ziel = Math.round(vor + hin * .62); if (klemmt.has(ziel) && Math.abs(ziel - p) < .42 && Math.abs(ziel - vor) >= .42) { p = ziel - hin * .42; klemm = hin; druck = 0; Ton.klong(); brumm(30); sag('Sie steht an. Der Gang findet seine Lücke nicht.'); }
      const r = Math.round(p); if (r !== raste && Math.abs(p - r) < .2) { raste = r; war.add(r); Ton.raste(); brumm(12); } mal(); if (war.size === 8 && Math.abs(p - 1) < .15) { p = 1; mal(); ende(f, 'Alle Gänge greifen, und sie steht wieder auf N.'); }
    }));
    war.add(1);
    $('#gk').onclick = () => { if (vorbei()) return; ein += 5; Ton.tack(.5); if (klemm) { klemmt.delete(Math.round(p + klemm * .42)); klemm = false; sag('Die Zähne rutschen ineinander. Dreh weiter.', 'gut'); } mal(); };
  }

  // ---------- Klappe vom Wastegate wieder gängig machen ----------
  function hebelfrei(o) {
    let frei = 4, w = 0, nass = 0, seit = 0, f = 0, wege = 0, quiet = 0; const VOLL = 42;
    const svg = rahmen('hebelfrei', { titel: 'Hebel gängig machen', text: 'Die Hitze hat die Achse festgebacken. Sprüh Rostlöser auf die Lagerstelle, dann beweg den Hebel mit dem Finger hin und her, bis er von einem Anschlag zum anderen geht.', ...o },
      `${grundbild('#59625f')}${disc(196, 96, 92, '#8d7a68')}${disc(196, 96, 60, '#75655a')}${disc(196, 96, 30, LOCH)}${rays(196, 96, 7, () => '<path d="M0 -27L7 -10" stroke="#cfd6d8" stroke-width="3"/>')}${box(60, 130, 74, 52, 10, '#75655a')}<g id="hr"></g><g id="hh"></g><g id="hn"></g>`, taste('Rostlöser<small>halten</small>', 'gk'));
    const mal = () => { $('#hr').innerHTML = wieder(9, (i) => { const a = i * .7, q = 1 - (frei - 4) / (VOLL - 4); return `<circle cx="${f1(97 + Math.cos(a) * 21)}" cy="${f1(156 + Math.sin(a) * 21)}" r="${f1(6 * q)}" fill="${i % 2 ? '#8a4b26' : '#a5673c'}"/>`; });
      $('#hh').innerHTML = `<g transform="rotate(${f1(w)} 97 156)">${L('M97 156V56', O, 17)}${L('M97 156V56', '#b8c0c3', 13)}${L('M93 146V66', '#fff', 2, .4)}${disc(97, 56, 11, STAHL)}${disc(97, 56, 5, LOCH)}</g>${disc(97, 156, 13, STAHL)}${disc(97, 156, 5, '#59646a')}`; $('#hn').innerHTML = nass > .05 ? `<ellipse cx="97" cy="158" rx="26" ry="20" fill="#e2c46a" opacity="${f1(nass * .45 * 10) / 10}"/>` : ''; }; mal();
    finger(svg, { zug: (p, d) => {
      if (vorbei()) return; const n = enge(w + d[0] * .55, -frei, frei); if (Math.abs(n) >= frei - .01 && Math.sign(n) !== seit) { seit = Math.sign(n); if (nass > .25) { nass = Math.max(0, nass - .13); frei = Math.min(VOLL, frei + 5.2); wege++; Ton.knarz(); } else { quiet++; Ton.klong(); if (quiet % 3 === 0) { sag('Es knirscht, und er geht keinen Millimeter weiter.', 'rot'); if (quiet > 8) { f = Math.min(2, f + 1); quiet = 1; } } } }
      w = n; mal(); if (frei >= VOLL) ende(f, 'Er schwingt von Anschlag zu Anschlag und bleibt nirgends hängen.'); } });
    halten($('#gk'), (dt) => { if (vorbei()) return; nass = Math.min(1, nass + dt * .9); if (Math.random() < dt * 16) Ton.pfff(); mal(); }, () => { if (!vorbei()) sag('Er zieht ein. Jetzt hin und her.'); });
    takt(svg, (dt) => { if (vorbei()) return false; if (nass > 0) nass = Math.max(0, nass - dt * .012); return true; });
  }

  // ---------- Serviceklappen vorn: zwei Drehriegel ----------
  function riegel(o) {
    const X = [86, 214], Y = 118, w = o.rein ? [90, 90] : [0, 0], ZIEL = o.rein ? 0 : 90; let im = -1, dreh = null, f = 0, weit = 0;
    const svg = rahmen('riegel', { titel: o.rein ? 'Klappen einsetzen' : 'Klappen öffnen', text: `Jede Klappe hält ein Drehriegel. Leg den Finger darauf und mal einen Bogen ${o.rein ? 'gegen den' : 'im'} Uhrzeigersinn, eine Vierteldrehung genügt.`, ...o },
      `${grundbild(GRUND)}${X.map((x, i) => `<g id="kl${i}">${P(`M${x - 56} 34Q${x} 22 ${x + 56} 34V196H${x - 56}Z`, o.j.farbe || '#c9d1d4')}${L(`M${x - 44} 46Q${x} 36 ${x + 44} 46`, '#fff', 2.4, .5)}${disc(x, Y, 34, '#2b3235')}</g><g id="kr${i}"></g>`).join('')}`);
    const mal = () => X.forEach((x, i) => { const fertig = Math.abs(w[i] - ZIEL) < 1; $(`#kr${i}`).innerHTML = `<g transform="rotate(${f1(w[i])} ${x} ${Y})">${disc(x, Y, 27, fertig ? '#8fbf96' : '#59646a')}${box(x - 23, Y - 7, 46, 14, 5, '#dfe5e7')}</g>`; }); mal();
    finger(svg, { ab: (p) => { im = X.findIndex((x) => Math.hypot(p[0] - x, p[1] - Y) < 52); if (im >= 0 && Math.abs(w[im] - ZIEL) < 1) im = -1; if (im < 0) return; weit = 0; dreh = kreisen((d) => {
      if (im < 0 || vorbei()) return; const n = w[im] + d * .9; if ((o.rein && d > 0 && w[im] >= 90) || (!o.rein && d < 0 && w[im] <= 0)) { weit += Math.abs(d); if (weit > 60) { weit = 0; f++; Ton.knarz(); sag('Andersherum! So bricht die Nase ab.', 'rot'); } return; }
      w[im] = enge(n, 0, 90); if (Math.abs(w[im] - ZIEL) < 4) { w[im] = ZIEL; im = -1; Ton.raste(); brumm(15); if (w.every((v) => v === ZIEL)) { mal(); ende(f, o.rein ? 'Beide Riegel sind zu.' : 'Beide Klappen sind offen.'); } } mal(); }); dreh.ab(p); }, zug: (p) => { if (im >= 0 && dreh) dreh.zug(p); } });
  }

  // ---------- Welches Teil bekommt welches Spiel? ----------
  const passen = (punkte, titel, text, gut) => ['passen', { punkte, titel, text, gut }];
  const wisch = (feld, n, farbe, titel, text, gut, bild) => ['wisch', { feld, n, farbe, titel, text, gut, ...(bild && { bild }) }];
  const folge = (stelle, titel, text, gut, schritte, nein) => ['folge', { stelle, vb: '0 0 300 128', titel, text, gut, schritte, nein }];
  /** Spitze von einem Drehzahlgeber, groß: Darin sitzt ein Magnet, und an dem hängen Eisenspäne */
  const geberbild = () => `${grundbild('#aebbb4')}${box(-60, 62, 150, 96, 14, '#30383c')}${fins(-10, 76, 60, 68, 9)}${box(84, 72, 116, 76, 8, '#3a4246')}${L('M96 82h92', '#fff', 2.4, .2)}${box(196, 88, 34, 44, 5, STAHL)}${disc(213, 110, 13, '#6b767a')}${box(20, 158, 40, 60, 5, '#59646a')}${disc(40, 192, 11, LOCH)}`;
  const spitze = (was) => ({ tun: wisch([214, 110, 44], 30, ['#4a5054', '#6b7276', '#33383b'], 'Spitze sauber wischen', `In der Spitze sitzt ein Magnet, und der sammelt ${was}. Wisch mit einem Lappen rundherum ab.`, 'Blank. Jetzt sieht er wieder jeden Zahn.', geberbild) });
  /** Druckstange, groß: links die Schnecke, rechts die Kugel für den Hebel */
  const stangenbild = () => `${grundbild('#aebbb4')}${box(24, 88, 110, 44, 8, STAHL)}${wieder(9, (i) => L(`M${32 + i * 11.6} 90l9 40`, '#59646a', 4))}${L('M134 110H236', O, 17)}${L('M134 110H236', '#c6ced1', 13)}${L('M140 106H230', '#fff', 2, .6)}${disc(250, 110, 21, STAHL)}${disc(18, 110, 17, STAHL)}`;
  /** Der Kanal unter dem kleinen Deckel, groß */
  const kanalbild = () => `${grundbild('#8b969b')}${box(26, 44, 248, 132, 16, '#7c888d')}${box(50, 74, 200, 72, 30, LOCH)}${[[42, 60], [258, 60], [42, 160], [258, 160]].map(([x, y]) => disc(x, y, 8, '#23282b', 1.4)).join('')}${disc(82, 110, 12, '#050607', 1)}`;
  const klips = (was) => (j) => ['druck', { bild: 'clip', farbe: j.farbe, titel: `${was} ausclipsen`, text: 'Die Schrauben sind draußen, jetzt hängt sie nur noch in ihren Klipsen. Zieh langsam nach außen, bis sie nachgibt.', fest: 'Zu fest! So reißen die Nasen ab.', taste: 'Keil hineindrücken', gut: 'Klack, klack, klack. Alle Nasen heil.' }];
  const alle3 = (fn) => [1, 2, 3].map(fn);

  window.SMARTPLAN = {
    // Kupplung und Schaltung
    'kupplung.nehmer': { nach: ['aktspannen', {}], tun: ['aktspannen', {}] }, 'kupplung.geraet': { tun: ['dreischritt', {}] },
    'kupplung.seil': { raus: ['vierstecker', {}], statt: ['vierstecker', { rein: 1 }], tun: ['strangflicken', {}] },
    'kupplung.stange': { tun: [wisch([150, 110, 112, 0, .3], 30, ['#5a4a34', '#6e5c40', '#463a28'], 'Altes Fett abwischen', 'Es ist hart wie Wachs und voller Staub. Wisch Schnecke, Stange und beide Kugeln ab.', 'Blank.', stangenbild), ['naht', { stil: 'oel', bild: stangenbild, pfad: 'M18 110H262', vb: '0 0 300 220', titel: 'Frisches Fett auftragen', text: 'Zieh einen Strang Fett von einer Kugel bis zur anderen, auch über die Schnecke.', gut: 'Alles gleitet, und nichts quietscht mehr.' }]] },
    'kupplung.drehz': spitze('Eisenspäne aus dem Getriebe'), 'rad.abs': spitze('Eisenstaub von den Bremsen'),
    'kupplung.glager': { statt: passen([[224, 95], [260, 95]], 'Getriebelager ansetzen', 'Heb das Getriebe millimeterweise an, bis die Löcher fluchten. Mit den Schrauben herangezogen wäre der neue Gummi gleich verspannt.', 'Liegt ohne Spannung an.') },
    'schalt.schaltw': { nach: ['walzendreh', {}] },
    'schalt.ewelle': { statt: passen([[88, Getriebe.E], [223, Getriebe.E]], 'Eingangswelle einlegen', 'Alle Zahnräder müssen gleichzeitig in ihre Gegenräder finden. Dreh und halt sie ruhig, bis beide Lager in den Sitzen liegen.', 'Zahn in Zahn. Alles dreht sich mit einem Finger.') },
    'schalt.gabel': { statt: passen(Getriebe.bau({ softip: 1 }).gabel.map(([x, , r]) => [x, Getriebe.A - r + 12]), 'Schaltgabeln einsetzen', 'Alle drei Gabeln müssen zugleich in die Nuten der Schiebemuffen greifen. Halt sie ruhig, bis sie sitzen.', 'Alle drei greifen in ihre Nut.') },
    'schalt.gehaeuse': { ...GRIFFPLAN['schalt.gehaeuse'], vor: ['naht', { stil: 'dicht', pfad: 'M103 65H295L303 74V252L321 272V340Q321 357 303 357H218Q205 357 205 344V283H103Z', titel: 'Gehäuse abdichten', text: 'Zieh eine dünne Raupe rundherum, an den Schraubenlöchern innen vorbei. Zu dick, und der Rest schwimmt später im Öl. Beginn am gelben Punkt.', gut: 'Rundherum dünn und gleichmäßig.' }] },
    // Motor
    'motor.zkabel': { statt: passen(alle3((n) => [S.MX[n], S.OBEN]), 'Obere Zündkabel aufstecken', 'Drei Kabel, von jeder Spule eines. Drück die Stecker gerade auf die Kerzen, bis es klickt.', 'Dreimal klick.') },
    'motor.ukabel': { statt: passen(alle3((n) => [S.UX(n), S.UNTEN]), 'Untere Zündkabel aufstecken', 'Hier ist es eng, und gleich daneben sitzt der Krümmer. Drück die Stecker gerade auf die Kerzen, bis es klickt.', 'Dreimal klick, und keines liegt am Krümmer an.') },
    'kopf.entl': { tun: wisch([150, 110, 96, 0, .34], 34, ['#4a3620', '#5c452a', '#37281a'], 'Kanal ausspülen', 'Ölschlamm, zäh wie Teer. Sprüh Reiniger hinein und bürste, bis man den Boden sieht.', 'Frei. Die Luft geht durch, ohne zu pfeifen.', kanalbild) },
    'abgas.wdose': { tun: ['hebelfrei', {}] },
    'karov.stoss': { raus: klips('Frontverkleidung') }, 'karoh.stossh': { raus: klips('Heckverkleidung') },
    'karo.haube': { raus: ['riegel', {}], statt: ['riegel', { rein: 1 }] },
    // Strom und ABS
    'sich.sam': { tun: folge([30, 60], 'Steuergerät einschicken', 'Das Kästchen unter dem Armaturenbrett geht zum Elektroniker.', 'Trocken verpackt und auf dem Weg.', ['Alle Stecker fotografieren', 'Stecker abziehen, Kontakte ansehen', 'Steuergerät ausklipsen', 'Trocken verpacken und einschicken'], ['', 'Nachher weiß niemand mehr, welcher wo war.', 'Noch hängen die Kabel daran.', 'Zuerst muss es heraußen sein.']) },
    'hachse.absring': {
      raus: ['druck', { bild: 'abzieher', titel: 'Alten Zahnkranz abziehen', text: 'Der Rost hat ihn gesprengt, darum sitzt er locker. Setz die Arme dahinter und dreh die Spindel mit Gefühl.', fest: 'Zu fest! Ein Arm rutscht ab und kratzt über die Welle.', taste: 'Spindel drehen', gut: 'Er ist unten.' }],
      statt: ['waermen', { lager: 1, was: 'Zahnkranz', text: 'Kalt geht er nicht über den Sitz. Halt die Heizplatte ein, bis 90 bis 110 °C erreicht sind. Sie heizt nach!' }] },
  };

  Object.assign(Griff, { strichblick, aktblick, federzug, aktspannen, walzensignal, kabeldruck, schaltuhr, radsignal, absaugen, dreischritt, strangflicken, vierstecker, walzendreh, hebelfrei, riegel });
})();
