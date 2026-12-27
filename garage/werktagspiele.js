/* Handspiele zu den vier Alltagsautos (werktag.js, werktagfaelle.js).
   Prüfungen: wtklopf (Hammer am Träger), wtvier (alle vier Räder in der Luft), wtdrall (Lampe auf das Gestänge, Tester steuert an), wtlast (Schalthebel bei Lastwechsel), wtkette (Spannung Punkt für Punkt), wtblatt (Blattfeder absuchen), wtwaage (Brückenwaage).
   Arbeiten:  wttropfen (Schraubensicherung), wtbinder (Kabelbinder oder Schelle festziehen und abzwicken), wtnabe (Radlager vom Sprinter einstellen), wthertz (Riemen zupfen und nach der Frequenz spannen).
   Welches Teil welches Spiel bekommt, steht am Ende in GRIFFPLAN. */
(() => {
  const { enge, brumm, takt, finger, kreisen, rahmen, vorbei, sag, tx, balken, fort, grundbild, drehe, at, reihe, taste } = Griff, { box, disc, ring, P, L } = Zeichne;
  const { $, O, GELB, GRUEN, ROT, STAHL, GUSS, NACHT, rnd, f1, komma, ende, wieder, pol, nahe, fertig, frag, falsch, haltknopf, mische, PLATZ_UNTEN } = Griff.helfer;
  const { PANDA, ZAFIRA, CLIO, SPRINTER, werte: W } = Werktag, GRUND = '#4d5654', HELL = '#dfe8e2', KUNST = '#1d2224', ALU = 'url(#mAlu)', KREIDE = '#fbfaf2', kilo = (v) => String(v).replace(/\B(?=(\d{3})+$)/g, '.');
  /** Drei Antworten: die richtige und zwei andere aus der Liste, gemischt */
  const drei = (liste, soll) => { const da = liste.find((x) => x[0] === soll); return mische([da, ...mische(liste.filter((x) => x !== da)).slice(0, 2)]); };
  /** Erst schauen lassen, dann fragen */
  const gleich = (svg, s, fn) => { let t = 0; takt(svg, (dt) => { if (vorbei()) return false; t += dt; if (t < s) return true; fn(); return false; }); };
  /** Im Dunkeln sieht man nur, was die Lampe trifft */
  const dunkel = (r, k = .84) => `<defs><radialGradient id="wdv"><stop offset=".6" stop-color="#000"/><stop offset="1" stop-color="#fff"/></radialGradient><mask id="wdm" maskUnits="userSpaceOnUse" x="-60" y="-10" width="420" height="240"><rect x="-60" y="-10" width="420" height="240" fill="#fff"/><circle id="wdl" r="${r}" cx="-200" cy="60" fill="url(#wdv)"/></mask></defs><rect x="-60" y="-10" width="420" height="240" fill="#0a1216" opacity="${k}" mask="url(#wdm)"/>`;
  const stange = (d, b, farbe = '#5d696e') => `<path d="${d}" fill="none" stroke="${O}" stroke-width="${b + 4}" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${farbe}" stroke-width="${b}" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#fff" stroke-width="${f1(b * .22)}" stroke-linejoin="round" opacity=".22" transform="translate(-1.5 -2)"/>`;

  // ---------- Träger abklopfen ----------
  /** Der Träger von unten, vorn ist oben. orte: Der erste ist der, an dem er durchrostet. */
  function traeger(c) {
    if (PANDA(c)) return { bild: `${L('M124 112H20M176 112H280', '#30383c', 9)}${disc(150, 112, 27, '#3d484d', 2)}${ring(150, 112, 17, 3, '#59646a')}${stange('M84 44V166Q84 182 100 182H200Q216 182 216 166V44', 19)}${stange('M84 66H216', 15)}${[[84, 44], [216, 44], [84, 176], [216, 176]].map(([x, y]) => box(x - 15, y - 9, 30, 18, 4, '#8d979b') + disc(x, y, 4.5, '#2b3236', 1)).join('')}${L('M75 142h18M75 146h18', '#aab3b7', 2.2)}${L('M207 142h18M207 146h18', '#aab3b7', 2.2)}`,
      orte: [[84, 144, 'Hinten links an der Naht'], [84, 98, 'Links in der Mitte'], [150, 66, 'Am Querrohr vorn'], [216, 98, 'Rechts in der Mitte'], [216, 144, 'Hinten rechts an der Naht'], [150, 182, 'Am Querrohr hinten']] };
    if (ZAFIRA(c)) return { bild: `${stange('M66 92Q36 96 16 78', 13, '#3d484d')}${stange('M234 92Q264 96 284 78', 13, '#3d484d')}<path d="M52 78L92 56H208L248 78L244 108L214 124V154L232 176H68L86 154V124L56 108ZM120 88V132H180V88Z" fill="#6d7a7e" fill-rule="evenodd" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>${L('M96 62H204', '#fff', 2, .25)}${[[82, 68], [218, 68], [82, 168], [218, 168]].map(([x, y]) => disc(x, y, 6, '#2b3236', 1.4)).join('')}${disc(66, 94, 9, '#23282b', 1.6)}${disc(234, 94, 9, '#23282b', 1.6)}`,
      orte: [[72, 92, 'Links am Querlenker'], [150, 72, 'Vorn in der Mitte'], [228, 92, 'Rechts am Querlenker'], [98, 162, 'Hinten links'], [202, 162, 'Hinten rechts'], [150, 154, 'Hinten in der Mitte']] };
    if (c.id === 'puchg') return { bild: `${stange('M96 24V194', 24)}${stange('M204 24V194', 24)}${stange('M108 58H192', 17)}${stange('M108 118H192', 17)}${stange('M80 192H220', 21)}${P('M112 132H188V176H112Z', '#48545a', 2.4)}${L('M122 140H178', '#fff', 2, .2)}${box(140, 196, 20, 12, 3, '#23282b', 1.6)}${[[96, 82], [204, 82]].map(([x, y]) => box(x - 17, y - 8, 34, 16, 4, '#8d979b') + disc(x, y, 4, '#2b3236', 1)).join('')}`,
      orte: [[122, 192, 'Querrohr hinten'], [96, 40, 'Längsträger links vorn'], [150, 58, 'Querrohr vorn'], [204, 104, 'Längsträger rechts in der Mitte'], [150, 118, 'Querrohr in der Mitte'], [204, 160, 'Längsträger rechts hinten']] };
    const bock = SPRINTER(c) ? 'Federbock' : 'Halter', haengt = (x) => (SPRINTER(c) ? stange(`M${x} 100V196`, 13, '#454f53') : stange(`M${x} 104Q${x + (x < 150 ? -6 : 6)} 150 ${x + (x < 150 ? 4 : -4)} 196`, 13, '#454f53'));
    return { bild: `${stange('M96 22V204', 24)}${stange('M204 22V204', 24)}${stange('M108 58H192', 17)}${stange('M108 170H192', 17)}${haengt(58)}${haengt(242)}${P('M84 82H56Q44 84 44 98V112H72L84 122Z', '#7d898e', 2.4)}${P('M216 82H244Q256 84 256 98V112H228L216 122Z', '#7d898e', 2.4)}${disc(58, 100, 6, '#23282b', 1.4)}${disc(242, 100, 6, '#23282b', 1.4)}`,
      orte: [[72, 94, `${bock} links`], [96, 42, 'Rahmen links vorn'], [150, 58, 'Querträger vorn'], [228, 94, `${bock} rechts`], [204, 146, 'Rahmen rechts hinten'], [150, 170, 'Querträger hinten']] };
  }
  const hammer = (x, y, grad) => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(grad)})"><path d="M12 -8L74 34" stroke="${O}" stroke-width="12" stroke-linecap="round"/><path d="M12 -8L74 34" stroke="#c9995a" stroke-width="8" stroke-linecap="round"/><g transform="rotate(34 8 -10)">${box(-10, -24, 18, 34, 4, STAHL)}${box(-12, 4, 22, 7, 2, '#8d979b')}</g></g>`;
  function wtklopf(o) {
    const T = traeger(o.c), faul = W(o.j).klopf ? 0 : -1, war = T.orte.map(() => 0); let f = 0, an = -1, t = 0, hx = 258, hy = 60, schwung = 0, fragt = false, ringe = [], staub = [];
    const svg = rahmen('wtklopf', { neu: 1, ...o, text: 'Tipp mit dem Hammer kurz auf jeden gelben Punkt und lass gleich wieder los. Dann hör auf den Klang.' }, `${grundbild(GRUND)}${tx(150, 34, 'vorn', 14, '#aeb9b3')}${T.bild}<g id="pu"></g><g id="wa"></g><g id="ha"></g>${balken}`, PLATZ_UNTEN);
    const punkte = () => { $('#pu').innerHTML = T.orte.map(([x, y], i) => (war[i] ? disc(x, y, 5, KREIDE, 1.4) : `<circle cx="${x}" cy="${y}" r="10" fill="rgba(242,182,50,.28)" stroke="${GELB}" stroke-width="3" class="puls"/>`)).join(''); }; punkte();
    const mal = () => { $('#ha').innerHTML = hammer(hx, hy, an >= 0 ? 0 : 18 + schwung * 30); $('#wa').innerHTML = ringe.map((r) => `<circle cx="${r.x}" cy="${r.y}" r="${f1(r.hell ? 10 + r.t * 80 : 7 + r.t * 16)}" fill="none" stroke="${r.hell ? '#fff6d0' : '#9c5a34'}" stroke-width="${r.hell ? 3 : 4}" opacity="${f1(Math.max(0, 1 - r.t * 1.8))}"/>`).join('') + staub.map((s) => `<rect x="${f1(s.x)}" y="${f1(s.y)}" width="3" height="3" fill="#9c5a34"/>`).join(''); }; mal();
    const ANTWORT = [...T.orte.map((q, i) => [String(i), q[2]]), ['-1', 'Nirgends, alles klingt hell']];
    const frage = () => { fragt = true; frag('Wo hat es anders geklungen?', 1, faul < 0 ? drei(ANTWORT, '-1') : mische([ANTWORT[0], ANTWORT[6], ANTWORT[1 + Math.floor(Math.random() * 5)]]), String(faul), 'Klopf die Punkte ruhig noch einmal ab, bevor du antwortest.', () => fertig(o, f), () => { f++; }); };
    finger(svg, { ab(p) { if (vorbei()) return; an = T.orte.findIndex(([x, y]) => nahe(p, x, y, 25)); if (an < 0) return; t = 0; [hx, hy] = T.orte[an]; mal(); },
      auf() { if (an < 0 || vorbei()) return; const i = an, [x, y] = T.orte[i]; an = -1; schwung = 1;
        if (t > .32) { Ton.plopp(); mal(); return fragt ? 0 : sag('Der Hammer ist liegen geblieben. So klingt jedes Blech dumpf. Kurz antippen, dann springt er zurück.', 'rot'); }
        const hell = i !== faul; ringe.push({ x, y, t: 0, hell }); if (hell) { Ton.klong(); brumm(12); } else { Ton.plopp(); Ton.tack(.6); brumm(30); staub.push(...Array.from({ length: 9 }, () => ({ x: x + rnd(-9, 9), y: y + rnd(-4, 8), v: rnd(10, 40), t: 0 }))); }
        const neu = !war[i]; war[i] = 1; punkte(); fort(war.filter(Boolean).length / (war.length + 1)); if (fragt) return; sag(hell ? 'Ting! Hell und hart.' : 'Pock. Kein Klang, und es rieselt.', hell ? 'gut' : '');
        if (neu && war.every(Boolean)) { fragt = true; gleich(svg, 1.1, frage); } } });
    takt(svg, (dt) => { if (vorbei()) return false; t += dt; schwung = Math.max(0, schwung - dt * 4); ringe = ringe.map((r) => ({ ...r, t: r.t + dt })).filter((r) => r.t < .6); staub = staub.map((s) => ({ ...s, y: s.y + s.v * dt, v: s.v + 160 * dt, t: s.t + dt })).filter((s) => s.t < .8); mal(); return true; });
  }

  // ---------- Panda: alle vier Räder in der Luft, der Motor dreht im ersten Gang ----------
  /* Von oben, vorn ist links. Jede Welle bekommt einen Kreidestrich, dann sieht man, ob sie sich dreht. Zahl = Umdrehungen je Sekunde bei Standgas, 0 steht. */
  const DREHT = {
    alle: { flansch: 2.4, welle: 2.4, trommel: 2.4, stummel: 1.1, links: 1.1, wl: 1.1, wr: 1.1 }, flansch: { flansch: 2.4, welle: 0, trommel: 0, stummel: 0, links: 0, wl: 0, wr: 0 },
    visko: { flansch: 2.4, welle: 2.4, trommel: 2.4, stummel: 0, links: 0, wl: 0, wr: 0 }, halb: { flansch: 2.4, welle: 2.4, trommel: 2.4, stummel: 2.3, links: 0, wl: 0, wr: 0 },
  };
  function wtvier(o) {
    const d = W(o.j).vier, V = DREHT[d], KREIDEN = [['flansch', 86, 110], ['welle', 134, 110], ['trommel', 201, 110], ['stummel', 246, 146], ['wr', 246, 40], ['wl', 246, 186]], strich = new Set(['vl', 'vr']); let f = 0, n = 0, lauf = 0, grad = 0, an = false, fragt = false, brumme = 0;
    const svg = rahmen('wtvier', { neu: 1, ...o, text: 'Mach überall einen Kreidestrich, wo sich etwas drehen soll: Tipp die gelben Punkte an.' }, `${grundbild(GRUND)}<g id="vb"></g><g id="vk"></g>${tx(20, 114, 'vorn', 13, '#aeb9b3', 'middle', 'transform="rotate(-90 20 114)"')}${tx(290, 190, 'L', 14, '#aeb9b3')}${tx(290, 44, 'R', 14, '#aeb9b3')}${balken}`, PLATZ_UNTEN);
    const rad = (x, y, id) => `${box(x - 25, y - 13, 50, 26, 6, KUNST)}${wieder(5, (i) => { const a = (i / 5 + (V[id] ?? 1.2) * grad) * 2 * Math.PI, k = Math.cos(a); return k > 0 ? `<path d="M${f1(x + 23 * Math.sin(a))} ${y - 10}v20" stroke="#4d585d" stroke-width="2.4" opacity="${f1(k)}"/>` : ''; })}${strich.has(id) ? (() => { const a = (V[id] ?? 1.2) * grad * 2 * Math.PI, k = Math.cos(a); return k > -.05 ? `<path d="M${f1(x + 22 * Math.sin(a))} ${y - 11}v22" stroke="${KREIDE}" stroke-width="4"/>` : ''; })() : ''}`;
    /** Kreide auf einer Welle: quer liegt sie bei x, längs bei y */
    const kreide = (id, quer, a0, a1, m, r) => { if (!strich.has(id)) return ''; const a = V[id] * grad * 2 * Math.PI, k = Math.cos(a); if (k < -.05) return ''; const s = f1(m + r * Math.sin(a)); return `<path d="${quer ? `M${a0} ${s}H${a1}` : `M${s} ${a0}V${a1}`}" stroke="${KREIDE}" stroke-width="3.4" stroke-linecap="round"/>`; };
    const mal = () => {
      const zitter = d === 'flansch' && an ? Math.sin(lauf * 60) * 1.6 : 0;
      $('#vb').innerHTML = `${stange('M54 40V186', 10, '#59646a')}${box(28, 82, 50, 58, 8, ALU)}${box(76, 92, 20, 36, 3, '#8d979b')}${kreide('flansch', 1, 78, 94, 110, 15)}<g transform="translate(0 ${f1(zitter)})">${stange(`M${d === 'flansch' ? 101 : 97} 110H186`, 13, '#8d979b')}${box(148, 96, 15, 28, 4, KUNST)}${kreide('welle', 1, 104, 144, 110, 5)}</g>${box(184, 88, 34, 44, 6, '#23282b')}${kreide('trommel', 1, 188, 214, 110, 20)}${stange('M246 40V92', 10, '#8d979b')}${stange('M246 128V186', 10, '#8d979b')}${d === 'halb' ? box(238, 158, 16, 9, 2, GRUND, 0) + L('M240 158l5 4l4 -4M240 167l5 -4l5 4', '#dfe5e7', 2) : ''}${kreide('stummel', 0, 134, 154, 246, 4)}${box(218, 88, 56, 44, 9, ALU)}${rad(54, 40, 'vr')}${rad(54, 186, 'vl')}${rad(246, 40, 'wr')}${rad(246, 186, 'wl')}`;
      $('#vk').innerHTML = n < KREIDEN.length ? KREIDEN.filter(([id]) => !strich.has(id)).map(([, x, y]) => `<circle cx="${x}" cy="${y}" r="10" fill="rgba(242,182,50,.28)" stroke="${GELB}" stroke-width="3" class="puls"/>`).join('') : '';
    }; mal();
    const ANTWORT = [['alle', 'Alles, bis zu den Hinterrädern'], ['flansch', 'Nur der Flansch, dahinter steht alles'], ['visko', 'Alles bis zur schwarzen Trommel'], ['halb', 'Hinten links dreht nur ein Stummel mit']];
    const gas = () => { sag('Der erste Gang ist drin, alle Räder hängen frei. Gib ein wenig Gas und schau auf die Striche.', 'gut'); haltknopf('Gas halten', (dt) => { an = true; lauf += dt; grad += dt * .55; mal(); brumme -= dt; if (brumme <= 0) { brumme = .16; Ton.pfeif(62, .15, .03); } fort(.5 + enge(lauf / 3.6, 0, 1) * .4); }, () => { if (!an || vorbei() || fragt) return; an = false; mal(); if (lauf < 2.6) return sag('Noch ein wenig. Schau der Reihe nach von vorn nach hinten.'); fragt = true; frag('Was hat sich mitgedreht?', 1, drei(ANTWORT, d), d, 'Schau dir die Striche noch einmal an, von vorn nach hinten.', () => fertig(o, f), () => { f++; }); }); };
    finger(svg, { ab(p) { if (vorbei() || n >= KREIDEN.length) return; const k = KREIDEN.find(([id, x, y]) => !strich.has(id) && nahe(p, x, y, 21)); if (!k) return; strich.add(k[0]); n++; Ton.tack(.15); fort(n / KREIDEN.length * .5); mal(); if (n === KREIDEN.length) gas(); } });
  }

  // ---------- Drallklappen: Der Tester bewegt den Stellmotor, und du leuchtest hin ----------
  function wtdrall(o) {
    const steht = W(o.j).drall === 'steht', M = [78, 134], K = [214, 92], ARM = 32, G0 = -28; let f = 0, lx = -200, ly = 60, da = false, grad = 0, t = 0, hell = 0, ton = 0, an = false, fragt = false;
    const svg = rahmen('wtdrall', { neu: 1, ...o, text: 'Hinten am Saugrohr ist es stockfinster. Zieh die Lampe mit dem Finger auf die Stange zwischen Stellmotor und Klappenwelle.' },
      `${grundbild('#59646a')}${box(150, 26, 170, 38, 10, ALU)}${wieder(4, (i) => box(168 + i * 36, 60, 24, 74, 6, ALU))}${box(150, 128, 170, 24, 5, '#8d979b')}${L('M150 92H300', O, 12)}${L('M150 92H300', '#aab3b7', 8)}${box(20, 106, 92, 62, 10, KUNST)}${L('M30 116h40M30 124h28', '#59646a', 2)}${box(36, 166, 36, 14, 3, '#454f53')}<g id="dg"></g>${dunkel(84, .76)}${balken}`, PLATZ_UNTEN);
    const mal = () => {
      const [mx, my] = pol(...M, ARM, G0 + grad).map(Number), g2 = steht ? 0 : grad, [kx, ky] = pol(...K, ARM, G0 + g2).map(Number), kugel = (x, y) => disc(x, y, 6, '#e8ecea', 1.6);
      // Abgesprungen hängt das freie Ende der Stange unter der Kugel
      const [ex, ey] = steht ? [M[0] + 34, M[1] + 14] : [mx, my];
      $('#dg').innerHTML = `${stange(`M${K[0]} ${K[1]}L${f1(kx)} ${f1(ky)}`, 9, '#8d979b')}${disc(...K, 9, '#59646a', 1.6)}${kugel(kx, ky)}${stange(`M${M[0]} ${M[1]}L${f1(mx)} ${f1(my)}`, 9, '#d9dcd6')}${disc(...M, 9, '#59646a', 1.6)}${steht ? kugel(mx, my) : ''}${stange(`M${f1(kx)} ${f1(ky)}L${f1(ex)} ${f1(ey)}`, 5, '#c6ced1')}<circle cx="${f1(ex)}" cy="${f1(ey)}" r="9" fill="${steht ? 'none' : '#23282b'}" stroke="#23282b" stroke-width="5"/>`;
    }; mal();
    const licht = (p) => { lx = enge(p[0], 0, 300); ly = enge(p[1] - 26, 10, 200); at('#wdl', { cx: lx, cy: ly }); if (!da && lx > 60 && lx < 236 && ly > 50 && ly < 170) { da = true; fort(.3); sag('Die Lampe bleibt dort liegen. Jetzt lass den Tester den Stellmotor bewegen.', 'gut'); taster(); } };
    const sichtbar = () => Math.hypot(lx - 144, ly - 100) < 64;
    const taster = () => haltknopf('Stellmotor ansteuern', (dt) => { an = true; t += dt; grad = 30 * (1 - Math.cos(t * 3.4)); ton -= dt; if (ton <= 0) { ton = .22; Ton.surr(); } if (sichtbar()) { hell += dt; fort(.3 + enge(hell / 2.8, 0, 1) * .5); } mal(); }, () => { if (!an || vorbei() || fragt) return; an = false; if (!sichtbar()) return sag('Es surrt. Aber die Lampe steht daneben, und im Dunkeln sieht man die Stange nicht.', 'rot'); if (hell < 1.9) return sag('Noch einmal, ein wenig länger. Schau auf beide Enden der Stange.'); fragt = true;
      frag('Was hat sich bewegt?', 1, mische([['mit', 'Motor und Stange, beide gemeinsam'], ['steht', 'Nur der Motor, die Stange steht'], ['nichts', 'Weder Motor noch Stange']]), steht ? 'steht' : 'mit', 'Schau noch einmal auf den Hebel am Motor und dann auf die Stange.', () => fertig(o, f), () => { f++; }); });
    finger(svg, { ab(p) { if (!vorbei()) licht(p); }, zug(p) { if (!vorbei()) licht(p); } });
  }

  // ---------- Zafira: Hand am Schalthebel, Gas geben und wegnehmen ----------
  function wtlast(o) {
    const wandert = W(o.j).hebel === 'wandert', GANG = [1, 3, 5], PULS = 2; let i = 0, n = 0, f = 0, gas = 0, weg = 0, lang = 0, an = false, fragt = false, zeit = 0, tour = 0, ton = 0, pause = 0;
    const svg = rahmen('wtlast', { neu: 1, ...o, text: '1. Gang. Leg die Hand locker auf den Hebel, gib Gas und nimm es wieder weg, zweimal. Und schau, was der Hebel macht.' },
      `${grundbild('#39433f')}<g id="ls"></g>${box(-40, 176, 380, 60, 0, '#23282b')}${P('M40 178Q44 150 84 146H150Q190 150 194 178Z', KUNST, 2)}<path d="M62 158h110M56 168h122" stroke="#39444a" stroke-width="3"/><g id="lh"></g><g id="lu"></g>${balken}`, PLATZ_UNTEN);
    const hebel = (dx, geist) => `<g transform="rotate(${f1(dx * .62)} 117 190)" ${geist ? 'opacity=".8"' : ''}>${geist ? `<path d="M117 160V96" stroke="${GELB}" stroke-width="2" stroke-dasharray="5 5"/><circle cx="117" cy="80" r="19" fill="none" stroke="${GELB}" stroke-width="2" stroke-dasharray="5 5"/>` : `<path d="M117 168V92" stroke="${O}" stroke-width="13"/><path d="M117 168V92" stroke="#aab3b7" stroke-width="9"/>${disc(117, 80, 18, KUNST, 2)}${tx(117, 87, GANG[Math.min(i, 2)], 19, '#fff')}${P('M88 92Q84 62 104 54Q124 48 142 58Q154 66 150 84L166 106L150 122L134 98Q118 104 104 100Q92 102 88 92Z', '#e0b48a', 2)}<path d="M104 58Q100 74 106 98M120 53Q116 72 122 98M135 56Q132 74 136 96" fill="none" stroke="#b98a62" stroke-width="2"/>`}</g>`;
    const mal = () => {
      const zittern = an ? Math.sin(zeit * 47) * .9 : Math.sin(zeit * 21) * .3, dx = (wandert && GANG[Math.min(i, 2)] !== 3 ? weg * 25 : 0) + zittern;
      $('#ls').innerHTML = `${box(-40, 26, 380, 26, 0, '#59646a')}${wieder(7, (k) => `<rect x="${f1(((k * 60 - zeit * (30 + tour * 60)) % 420 + 420) % 420 - 50)}" y="36" width="30" height="5" fill="#e8ece9" opacity=".8"/>`)}`;
      $('#lh').innerHTML = hebel(0, 1) + hebel(dx, 0); const a = -120 + tour * 170;
      $('#lu').innerHTML = `${disc(246, 112, 38, NACHT, 2)}${wieder(7, (k) => { const [x, y] = pol(246, 112, 31, -120 + k * 40), [u, v] = pol(246, 112, 36, -120 + k * 40); return `<path d="M${x} ${y}L${u} ${v}" stroke="${k > 5 ? ROT : HELL}" stroke-width="2.4"/>`; })}<path d="M246 112L${pol(246, 112, 28, a).join(' ')}" stroke="${GELB}" stroke-width="4" stroke-linecap="round"/>${disc(246, 112, 5, '#59646a', 1)}${tx(246, 140, 'U/min', 11, '#aeb9b3')}${tx(246, 171, `${GANG[Math.min(i, 2)]}. Gang`, 17, HELL)}`;
    }; mal();
    const frage = () => frag('Was hat der Hebel gemacht?', 1, mische([['still', 'Er hat nur gezittert'], ['wandert', 'Im 1. und im 5. ist er gewandert'], ['raus', 'Er ist aus dem Gang gesprungen']]), wandert ? 'wandert' : 'still', 'Der gelbe Umriss zeigt, wo er ohne Last steht. Ist er dort geblieben?', () => fertig(o, f), () => { f++; });
    haltknopf('Gas geben', (dt) => { if (fragt || pause > 0) return; an = true; lang += dt; }, () => { if (!an || vorbei() || fragt) return; an = false; if (lang < .7) { lang = 0; return sag('Bleib ein wenig länger auf dem Gas, der Motor muss ziehen.'); } lang = 0; n++; fort((i + n / PULS) / 3.4); if (n < PULS) return sag('Gas weg. Und noch einmal.', 'gut'); n = 0; pause = .9; });
    takt(svg, (dt) => { if (vorbei()) return false; zeit += dt; gas += ((an ? 1 : 0) - gas) * Math.min(1, dt * 7); weg += ((an ? 1 : 0) - weg) * Math.min(1, dt * 9); tour += ((an ? .95 : .3) - tour) * Math.min(1, dt * 2.4); ton -= dt; if (an && ton <= 0) { ton = .14; Ton.pfeif(70 + tour * 60, .13, .03); }
      if (pause > 0 && (pause -= dt) <= 0) { if (i < 2) { i++; Ton.klack(); sag(i === 1 ? 'Jetzt der 3. Gang, dasselbe noch einmal.' : 'Und zuletzt der 5. Gang.', 'gut'); } else { fragt = true; frage(); } } mal(); return true; });
  }

  // ---------- Spannung von der Batterie bis zur Lampe, Punkt für Punkt ----------
  function wtkette(o) {
    const c = o.c, d = W(o.j), V = Werktag.spannung(d), lang = Werktag.punkte(c), X = [30, 88, 146, 204, 262], ORT = [...X.map((x) => [x, 66]), [146, 118]], mess = ORT.map(() => null), VW = Werktag.VW(c), kn = VW ? 'Schalter' : CLIO(c) ? 'Relais' : 'Leitung', kabel = PANDA(c) ? 'Stecker' : 'Kabel';
    let f = 0, an = -1, t = 0, fragt = false, zuletzt = null; const kraft = enge((V[4] - V[5]) / 12, 0, 1);
    const stueck = (x, wort, bild) => `${box(x - 14, 53, 28, 26, 4, '#3d484d')}${bild}${tx(x, 94, wort, 12, HELL)}`;
    const svg = rahmen('wtkette', { neu: 1, ...o, text: 'Schwarz hängt am Minuspol, und statt der Birne zieht eine Prüflampe mit 55 Watt. Leg den Finger auf einen Punkt und halt die rote Spitze ruhig.' },
      `${grundbild(GRUND)}<path d="M30 66H262V118H30" fill="none" stroke="${O}" stroke-width="7"/><path d="M30 66H262V92" fill="none" stroke="#c23a2d" stroke-width="4"/><path d="M262 118H30" fill="none" stroke="#7a5136" stroke-width="4"/>${box(6, 78, 48, 30, 4, '#2b3236')}${tx(30, 99, '12 V', 13, HELL)}
${stueck(59, kn, VW ? `<path d="M50 70L66 58" stroke="#e8ecea" stroke-width="3.400" stroke-linecap="round"/>${disc(50, 70, 2.6, '#e8ecea', 0)}${disc(68, 70, 2.6, '#e8ecea', 0)}` : CLIO(c) ? tx(59, 71, '30', 13, '#e8ecea') : L('M48 66H70', '#c23a2d', 4))}${stueck(117, 'Sicherung', box(107, 58, 20, 16, 2, '#c9a04e') + tx(117, 71, '10', 12, '#23282b'))}${stueck(175, kabel, PANDA(c) ? box(165, 57, 20, 18, 2, '#aab3b7') + L('M170 57v18M175 57v18M180 57v18', '#59646a', 1.6) : L('M164 66H186', '#c23a2d', 4) + box(171, 60, 8, 12, 2, KUNST))}${stueck(233, 'Lampe', box(224, 58, 18, 16, 2, KUNST) + L('M229 62v8M237 62v8', '#c9a04e', 2.4))}
<g id="kl"></g>${box(236, 124, 52, 12, 3, '#8d979b')}<g id="kp"></g>${box(8, 142, 84, 66, 8, GELB)}${box(14, 148, 72, 28, 3, '#c9d6c2')}${tx(50, 170, '– V', 20, '#1f2a26', 'middle', 'id="ka"')}${disc(50, 192, 10, '#30383c')}<path d="M50 192V184" stroke="#fff" stroke-width="2.4"/><g id="kb"></g><g id="ks"></g>${balken}`, PLATZ_UNTEN);
    const lampe = () => { $('#kl').innerHTML = `${kraft > .1 ? `<circle cx="262" cy="106" r="${f1(16 + kraft * 18)}" fill="#ffd45a" opacity="${f1(kraft * .5)}"/>` : ''}${disc(262, 106, 14, kraft > .8 ? '#fff3b0' : kraft > .1 ? '#c98a3a' : '#59646a', 2)}<path d="M255 106q3 -7 7 0t7 0" fill="none" stroke="${kraft > .1 ? '#7a4a12' : '#23282b'}" stroke-width="2"/>`; }; lampe();
    const mal = () => {
      $('#kp').innerHTML = ORT.map(([x, y], i) => `${mess[i] === null ? `<circle cx="${x}" cy="${y}" r="9" fill="${GELB}" stroke="${O}" stroke-width="2" ${an < 0 ? 'class="puls"' : ''}/>` : disc(x, y, 9, KREIDE, 2)}${tx(x, y + 4.5, i + 1, 12, '#23282b')}${mess[i] === null ? '' : tx(x, y === 118 ? 138 : 46, komma(mess[i], 1), 14, '#ffe9a6')}`).join('');
      $('#kb').innerHTML = `<path d="M104 204H292" stroke="${HELL}" stroke-width="1.600"/>${ORT.map((_, i) => { const x = 108 + i * 31, v = mess[i]; return v === null ? `<rect x="${x}" y="152" width="22" height="52" fill="none" stroke="rgba(255,255,255,.25)" stroke-width="1.200" stroke-dasharray="3 4"/>` : `<rect x="${x}" y="${f1(204 - Math.max(1.5, v * 4.1))}" width="22" height="${f1(Math.max(1.5, v * 4.1))}" fill="${i === 5 ? '#c98a4b' : GRUEN}" stroke="${O}" stroke-width="1.200"/>`; }).join('')}`;
      $('#ks').innerHTML = an < 0 ? '' : `<g transform="translate(${ORT[an][0]} ${ORT[an][1]}) rotate(38)"><path d="M0 -2V20" stroke="#e8ecea" stroke-width="4"/><path d="M-4 18L-9 40V72H9V40L4 18Z" fill="#c23a2d" stroke="${O}" stroke-width="2"/></g>`;
    }; mal();
    const ANTWORT = [['', 'Nirgends, alles kommt an'], ['schalter', VW ? 'Im Lichtschalter, von 1 auf 2' : CLIO(c) ? 'Am Lichtrelais, von 1 auf 2' : 'Vor der Sicherung, von 1 auf 2'], ['sicherung', 'In der Sicherung, von 2 auf 3'], ['kabel', PANDA(c) ? 'Im grauen Stecker, von 3 auf 4' : 'Im Kabel nach vorn, von 3 auf 4'], ['stecker', 'Im Lampenstecker, von 4 auf 5'], ['masse', 'Auf dem Rückweg, bei Punkt 6']];
    finger(svg, { ab(p) { if (vorbei() || fragt) return; an = ORT.findIndex(([x, y]) => nahe(p, x, y, 23)); t = 0; if (an >= 0) { Ton.tack(.2); mal(); } },
      auf() { if (an < 0 || vorbei()) return; const i = an; an = -1; if (t < .5 && mess[i] === null) sag('Zu kurz. Die Zahl war noch in Bewegung, halt die Spitze einen Moment ruhig.'); mal(); } });
    takt(svg, (dt) => { if (vorbei()) return false; if (an < 0) return true; t += dt; const v = V[an] * enge(t / .35, 0, 1) + (t < .5 ? rnd(-.2, .2) : 0); $('#ka').textContent = `${komma(Math.max(0, v), 1)} V`;
      if (t >= .5 && zuletzt !== an) { zuletzt = an; const neu = mess[an] === null; mess[an] = V[an]; if (neu) { Ton.klick(); brumm(10); } mal(); fort(mess.filter((x) => x !== null).length / 7); sag(`${lang[an]}: ${komma(V[an], 1)} V.`, 'gut'); if (neu && mess.every((x) => x !== null)) { fragt = true; gleich(svg, 1.3, () => { an = -1; mal(); frag('Wo geht die Spannung verloren?', 1, drei(ANTWORT, d.kette), d.kette, 'Schau auf die Balken. Wo fällt die Treppe auf einmal ab? Punkt 6 soll fast null sein.', () => fertig(o, f), () => { f++; }); }); } }
      if (t < .5) zuletzt = null; return true; });
  }

  // ---------- Sprinter: Blattfeder mit der Lampe absuchen ----------
  function wtblatt(o) {
    const riss = W(o.j).blatt === 'riss', FELD = [18, 56, 94, 132, 170, 208, 246, 284], war = FELD.map(() => 0); let f = 0, lx = -200, ly = 60, an = false, fragt = false;
    const Y = (x) => 112 + (x - 150) ** 2 / 1500, blatt = (s) => `M-30 ${f1(Y(-30) + s)}Q150 ${f1(2 * Y(150) - Y(-30) + s + 5)} 330 ${f1(Y(330) + s)}`;
    const svg = rahmen('wtblatt', { neu: 1, ...o, text: 'Quer unter dem Motor liegt die Blattfeder. Fahr mit der Lampe langsam von einem Ende zum anderen.' },
      `${grundbild('#59625f')}${box(-40, 26, 380, 40, 0, '#4a5559')}${L('M-40 66H340', O, 3)}<path d="${blatt(0)}" fill="none" stroke="${O}" stroke-width="33"/><path d="${blatt(0)}" fill="none" stroke="#6c6a55" stroke-width="28"/><path d="${blatt(-7)}" fill="none" stroke="#8d8a70" stroke-width="5" opacity=".7"/><path d="${blatt(5)}" fill="none" stroke="#5a5846" stroke-width="2" stroke-dasharray="26 7 44 5" opacity=".8"/>
${[108, 192].map((x) => `${box(x - 17, Y(x) - 32, 34, 18, 4, '#8d979b')}${box(x - 17, Y(x) + 14, 34, 18, 4, '#8d979b')}${disc(x - 9, Y(x) + 23, 5, STAHL, 1.2)}${disc(x + 9, Y(x) + 23, 5, STAHL, 1.2)}`).join('')}<ellipse cx="32" cy="${f1(Y(32) + 6)}" rx="15" ry="6" fill="#4a3a28" opacity=".85"/><ellipse cx="262" cy="${f1(Y(262) + 4)}" rx="19" ry="7" fill="#4a3a28" opacity=".8"/>${L(`M146 ${f1(Y(146) - 8)}l22 9M226 ${f1(Y(226) - 9)}l13 12`, '#b9b698', 1.8)}
${riss ? `<g>${P(`M54 ${f1(Y(54) + 9)}L70 ${f1(Y(70) + 1)}L88 ${f1(Y(88) + 8)}L78 ${f1(Y(78) + 14)}L62 ${f1(Y(62) + 14)}Z`, '#2b2a20', 0)}${wieder(11, (i) => `<path d="M${54 + i * 3.4} ${f1(Y(66) + 8 + i % 3)}q${i % 2 ? -5 : 4} 9 ${(i * 7) % 9 - 6} ${17 + (i * 5) % 9}" fill="none" stroke="${i % 2 ? '#efe9c4' : '#d8cf9a'}" stroke-width="1.800"/>`)}</g>` : ''}${dunkel(38)}<g id="bl"></g>${balken}`, PLATZ_UNTEN);
    const mal = () => { $('#bl').innerHTML = FELD.map((x, i) => `<rect x="${x - 15}" y="200" width="30" height="8" rx="3" fill="${war[i] > .16 ? GRUEN : 'rgba(255,255,255,.18)'}"/>`).join(''); at('#wdl', { cx: f1(lx), cy: f1(ly) }); }; mal();
    // Die Lampe sitzt über dem Finger, sonst verdeckt ihn die Hand
    const hin = (p) => { lx = enge(p[0], 0, 300); ly = enge(p[1] - 30, 20, 200); an = true; mal(); }; finger(svg, { ab: hin, zug: hin, auf() { an = false; } });
    takt(svg, (dt) => { if (vorbei()) return false; if (!an || fragt || Math.abs(ly - Y(lx)) > 30) return true; FELD.forEach((x, i) => { if (Math.abs(x - lx) < 20) war[i] += dt; }); const n = war.filter((w) => w > .16).length; fort(n / 9); mal(); if (n < 8) return true; fragt = true; Ton.pling();
      gleich(svg, .7, () => frag('Was hast du gesehen?', 1, mische([['', 'Schmutz und Kratzer, sonst nichts'], ['riss', 'Links stehen Fasern heraus'], ['rost', 'In der Mitte ist sie durchgerostet']]), riss ? 'riss' : '', 'Leuchte sie noch einmal ab. Und denk daran, woraus sie ist.', () => fertig(o, f), () => { f++; })); return true; });
  }

  // ---------- Sprinter: Brückenwaage ----------
  function wtwaage(o) {
    const c = o.c, [vorn, hinten] = W(o.j).waage, D = Werktag.DARF, M = .37, Y = 158, PLATTE = 150, VR = c.fo * M, HR = (c.fo + c.wb) * M, wert = [vorn, hinten], schwer = hinten > D.hinten || vorn + hinten > D.ganz; let f = 0, x = 176, i = 0, zieht = false, ruhe = 0, t = 0, fragt = false;
    const svg = rahmen('wtwaage', { neu: 1, ...o, text: 'Zieh den Sprinter nach links, bis die Vorderräder mitten auf der gelben Platte stehen. Dann lass los.' },
      `${box(-40, -10, 380, 170, 0, '#a9bfca')}${P('M-40 160V96L20 84L70 100L130 80L200 98L260 86L340 104V160Z', '#8fa58d', 0)}${box(-40, Y, 380, 80, 0, '#59625f')}${box(PLATTE - 34, Y - 2, 68, 8, 2, GELB)}${box(PLATTE - 30, Y + 6, 60, 14, 2, '#3d484d')}<g id="wa"></g>${box(196, 26, 98, 38, 6, NACHT)}${tx(245, 53, '0 kg', 21, '#ff8a5c', 'middle', 'id="wz"')}<g id="wn"></g>${balken}`, PLATZ_UNTEN);
    const mal = () => { $('#wa').innerHTML = `<g transform="translate(${f1(x)} ${f1(Y - 1 + (ruhe > 0 ? Math.sin(t * 16) * Math.max(0, 1 - t) * 1.5 : 0))}) scale(${M} ${-M}) scale(1 -1)">${CarArt.draw(c.id, Karo.auto(o.j, {}))}</g>`; $('#wn').innerHTML = wert.map((v, k) => (k < i || ruhe < 0 ? tx(40 + k * 76, 202, `${k ? 'Hinten' : 'Vorn'} ${kilo(v)}`, 14, '#ffe9a6') : '')).join(''); }; mal();
    const frage = () => { const s = vorn + hinten, l = mische([-1, 1]).map((q, k) => s + q * (k ? 100 : 230)); frag('Wie viel ist das zusammen?', 3, mische([s, ...l]).map((v) => [String(v), `${kilo(v)} kg`]), String(s), `Zähl noch einmal zusammen: ${kilo(vorn)} und ${kilo(hinten)}.`, () => { fort(.9); frag(`Erlaubt: vorn ${kilo(D.vorn)}, hinten ${kilo(D.hinten)}, zusammen ${kilo(D.ganz)} kg. Und er?`, 1, mische([['gut', 'Alles im Rahmen'], ['zu', 'Hinten zu viel und zusammen zu viel'], ['vorn', 'Nur vorn zu viel']]), schwer ? 'zu' : 'gut', 'Vergleich jede Zahl einzeln mit der erlaubten.', () => fertig(o, f), () => { f++; }); }, () => { f++; }); };
    finger(svg, { ab(p) { zieht = !vorbei() && !fragt && ruhe <= 0 && p[1] > 60; }, zug(p, [dx]) { if (!zieht) return; x = enge(x + dx, PLATTE - HR - 14, 190); mal(); },
      auf() { if (!zieht) return; zieht = false; const r = x + (i ? HR : VR); if (Math.abs(r - PLATTE) > 13) return sag(r > PLATTE ? 'Noch ein Stück weiter nach links.' : 'Zu weit. Ein Stück zurück, die Räder müssen auf der Platte stehen.'); x = PLATTE - (i ? HR : VR); ruhe = 1.5; t = 0; Ton.klong(); brumm(25); mal(); sag('Die Zahl muss sich erst beruhigen …'); } });
    takt(svg, (dt) => { if (vorbei()) return false; if (ruhe <= 0) return true; t += dt; ruhe -= dt; const v = wert[i], z = Math.max(0, 1 - t); $('#wz').textContent = `${kilo(Math.max(0, Math.round((v * enge(t * 4, 0, 1) + Math.sin(t * 19) * z * z * 160) / 10) * 10))} kg`; mal();
      if (ruhe > 0) return true; $('#wz').textContent = `${kilo(v)} kg`; Ton.pling(); i++; fort(i / 2.6); mal(); if (i < 2) sag(`Vorn ${kilo(vorn)} kg. Zieh ihn weiter, bis nur noch die Hinterräder auf der Platte stehen.`, 'gut'); else { fragt = true; sag(`Hinten ${kilo(hinten)} kg.`, 'gut'); gleich(svg, 1, frage); } return true; });
  }

  // ---------- Schraubensicherung: ein Tropfen dorthin, wo das Gewinde greift ----------
  function wttropfen(o) {
    const N = 4, Y = 136, GX = 100, GL = 88, SPITZE = 88, GUT = [6, 9.4], VORN = GX + GL * .5; let i = 0, f = 0, px = 54, r = 0, tempo = rnd(5, 8), faellt = null, flug = 0, nass = null, zu = false;
    const svg = rahmen('wttropfen', { titel: 'Schrauben einkleben', ...o, text: 'Zieh das Fläschchen über das vordere Ende vom Gewinde. Halt den Knopf, bis der Tropfen zwischen die beiden Kreise passt.' },
      `${grundbild('#6d7a7d')}<g id="ts"></g>${box(236, 74, 26, 130, 3, '#8d979b')}${box(262, 74, 60, 130, 3, GUSS)}${box(236, 122, 86, 28, 0, KUNST, 0)}${tx(279, 66, 'Flansch', 14, HELL)}<g id="tf"></g>${balken}`, PLATZ_UNTEN);
    const bolzen = (x, voll) => `<g transform="translate(${f1(x)} 0)">${box(66, Y - 25, 22, 50, 4, STAHL)}${L(`M67 ${Y - 8}H87M67 ${Y + 8}H87`, '#59646a', 1.6)}${box(86, Y - 12, GL + 14, 24, 2, '#aab4b8')}${wieder(15, (k) => L(`M${GX + 2 + k * 5.6} ${Y - 12}l3 24`, '#59646a', 1.5))}${voll ? `<ellipse cx="${f1(voll[0])}" cy="${Y}" rx="${f1(voll[1] * 2.1)}" ry="12.500" fill="#4f8fd0" opacity=".72"/>` : ''}</g>`;
    const mal = () => {
      $('#ts').innerHTML = bolzen(flug * 74 - (flug > 1 ? (2 - flug) * 210 + 148 : 0), nass);
      $('#tf').innerHTML = `<g transform="translate(${f1(px)} 0)">${box(-19, 20, 38, 38, 8, '#c23a2d')}${box(-14, 30, 28, 18, 2, '#f8f9f4', 1)}${P(`M-11 58H11L4 ${SPITZE - 6}H-4Z`, '#e3e7dc', 2)}</g>${faellt ? `<circle cx="${f1(px)}" cy="${f1(faellt.y)}" r="${f1(r)}" fill="#4f8fd0" stroke="${O}" stroke-width="1.200"/>` : flug ? '' : `<circle cx="${f1(px)}" cy="${f1(SPITZE + r * .8)}" r="${f1(Math.max(.1, r))}" fill="${r > GUT[1] ? ROT : '#4f8fd0'}"/>${GUT.map((q) => `<circle cx="${f1(px)}" cy="${f1(SPITZE + r * .8)}" r="${q}" fill="none" stroke="#fff" stroke-width="1.300" stroke-dasharray="3 2.500"/>`).join('')}`}`;
    }; mal();
    const nein = (t) => { f++; r = 0; nass = null; mal(); falsch(t); };
    const landet = () => {
      faellt = null; if (px < GX - 6 || px > GX + GL + 6) return nein('Der ging daneben. Wisch ihn weg und fahr über das Gewinde.');
      if (px < VORN) return nein('So weit hinten greift kein Gewinde. Der Tropfen gehört auf die vorderen Gänge.');
      if (r < GUT[0]) return nein('Zu wenig, das benetzt kaum einen Gang. Wisch es ab und noch einmal.');
      if (r > GUT[1]) return nein('Zu viel, der Rest quillt in die Fuge vom Flansch. Wisch es ab und noch einmal.');
      nass = [px, r]; r = 0; flug = .01; Ton.plopp(); mal();
    };
    finger(svg, { ab: () => {}, zug: (p, [dx]) => { if (vorbei() || faellt || r) return; px = enge(px + dx, 30, 226); mal(); }, auf: () => {} });
    haltknopf('Drücken', (dt) => { if (faellt || flug || zu) return; r = Math.min(13, r + tempo * dt); if (r > 12.5) { zu = true; faellt = { y: SPITZE + r * .8 }; } mal(); }, () => { zu = false; if (vorbei() || faellt || flug || !r) return; if (r < 1.5) { r = 0; mal(); return sag('Halt den Knopf ein wenig länger.'); } faellt = { y: SPITZE + r * .8 }; });
    takt(svg, (dt) => {
      if (vorbei()) return false; if (faellt) { faellt.y += dt * 190; if (faellt.y > Y - 10) landet(); else mal(); }
      if (flug) { const war = flug; flug += dt * 1.5; if (war < 1 && flug >= 1) { i++; Ton.raste(); brumm(20); fort(i / N); if (i === N) { flug = 1; mal(); ende(f, 'Vier sitzen, und die anderen acht machst du genauso. Bis morgen ist der Kleber hart.'); return false; } nass = null; tempo = rnd(5, 9.5); sag(['', 'Eine sitzt. Die nächste.', 'Zwei sitzen.', 'Und die letzte von diesem Flansch.'][i], 'gut'); } if (flug >= 2) flug = 0; mal(); }
      return true;
    });
  }

  // ---------- Kabelbinder oder Spannband: festziehen und das Ende abzwicken ----------
  const BINDER = {
    relais: { farbe: KUNST, teil: () => `${box(-46, -40, 92, 84, 6, '#8d979b')}${box(-38, -34, 76, 62, 5, KUNST)}${tx(0, 4, '30 87', 15, '#aeb9b3')}` },
    strang: { farbe: '#dfe5e7', teil: () => `${disc(0, 0, 45, '#3d484d')}${[['#c23a2d', 0, 0], ['#4f8fd0', 22, 0], ['#58b368', 11, 19], ['#f2b632', -11, 19], ['#8a5a38', -22, 0], ['#dfe5e7', -11, -19], ['#e08a3c', 11, -19]].map(([k, x, y]) => disc(x, y, 10, k, 1.6)).join('')}` },
    balg: { farbe: '#c6ced1', teil: () => `${disc(0, 0, 46, KUNST)}${ring(0, 0, 37, 3, '#3d484d')}${ring(0, 0, 28, 3, '#3d484d')}${disc(0, 0, 18, STAHL)}` },
  };
  function wtbinder(o) {
    const B = BINDER[o.um || 'relais'], N = o.n || 1, X = 108, Y = 118, GUT = [.62, .86]; let i = 0, f = 0, z = 0, hub = 0, zieht = false, klick = 0, ab = null, weg = 0;
    const svg = rahmen('wtbinder', { titel: 'Kabelbinder festziehen', ...o, text: o.text || 'Zieh das gelbe Ende nach rechts, bis der Zeiger im grünen Feld steht. Lass los und greif nach, sooft du willst.' },
      `${grundbild('#6d7a7d')}<g transform="translate(${X} ${Y})">${B.teil()}</g><g id="bb"></g>${box(196, 176, 92, 24, 5, '#10211c')}<rect x="${f1(200 + GUT[0] * 84)}" y="180" width="${f1((GUT[1] - GUT[0]) * 84)}" height="16" fill="${GRUEN}"/><rect x="${f1(200 + GUT[1] * 84)}" y="180" width="${f1((1 - GUT[1]) * 84)}" height="16" fill="${ROT}" opacity=".8"/><path id="bz" d="M-5 -13H5L0 -3Z" fill="${GELB}" stroke="${O}" stroke-width="1.200"/>${balken}`, '');
    const mal = () => {
      const a = 47 + 16 * (1 - Math.min(1, z / GUT[0])), kx = X + a, gx = Math.min(278, kx + 78 + hub);
      $('#bb').innerHTML = `<g opacity="${f1(1 - weg)}"><rect x="${f1(X - a)}" y="${f1(Y - a)}" width="${f1(a * 2)}" height="${f1(a * 2)}" rx="${f1(o.um === 'strang' || o.um === 'balg' ? a : 16)}" fill="none" stroke="${O}" stroke-width="11"/><rect x="${f1(X - a)}" y="${f1(Y - a)}" width="${f1(a * 2)}" height="${f1(a * 2)}" rx="${f1(o.um === 'strang' || o.um === 'balg' ? a : 16)}" fill="none" stroke="${B.farbe}" stroke-width="7"/>${ab === null ? `${L(`M${f1(kx)} ${Y}H${f1(gx)}`, O, 11)}${L(`M${f1(kx)} ${Y}H${f1(gx)}`, B.farbe, 7)}${wieder(Math.floor((gx - kx - 16) / 6), (k) => L(`M${f1(kx + 16 + k * 6)} ${Y - 3}v6`, '#59646a', 1.2))}` : L(`M${f1(kx)} ${Y}H${f1(kx + 12 + ab)}`, O, 11) + L(`M${f1(kx)} ${Y}H${f1(kx + 11 + ab)}`, B.farbe, 7)}${box(kx - 7, Y - 13, 18, 26, 3, B.farbe, 2.2)}${zu() ? '' : `<circle cx="${f1(gx)}" cy="${Y}" r="13" fill="${GELB}" stroke="${O}" stroke-width="2"/>${P(`M${f1(gx - 5)} ${Y - 5}L${f1(gx + 5)} ${Y}L${f1(gx - 5)} ${Y + 5}Z`, '#23282b', 0)}`}</g>`;
      drehe('#bz', `translate(${f1(200 + Math.min(1, z) * 84)} 190)`);
    };
    const zu = () => ab !== null || z >= GUT[0] && !zieht; mal();
    const neu = () => { z = 0; hub = 0; ab = null; klick = 0; weg = 0; mal(); };
    finger(svg, {
      ab: (p) => { if (vorbei() || weg) return; const a = 47 + 16 * (1 - Math.min(1, z / GUT[0])), kx = X + a;
        if (!zu()) { zieht = p[0] > kx - 6 && Math.abs(p[1] - Y) < 40; return; }
        if (ab !== null && ab <= 3) return; const d = p[0] - kx - 11; if (Math.abs(p[1] - Y) > 34 || d < -26 || d > 90) return sag('Tipp auf das Ende, dicht neben dem Kopf.');
        if (d > 15) { f++; ab = d; Ton.klick(); mal(); return sag('Da bleibt eine scharfe Kante stehen. Tipp näher an den Kopf.', 'rot'); }
        ab = 1; Ton.klick(); brumm(20); mal(); i++; fort(i / N); if (i === N) return ende(f, ''.concat(f ? 'Er sitzt.' : o.gut || 'Fest, und kein scharfes Ende steht ab.')); sag('Einer sitzt. Und der nächste gleich daneben.', 'gut'); weg = .01;
      },
      zug: (p, [dx]) => {
        if (vorbei() || !zieht || dx <= 0 && hub <= 0) return; hub = enge(hub + dx, 0, 60); if (dx <= 0 || hub >= 60) return mal(); const war = z; z += dx / (z > .5 ? 260 : 150); klick += z - war; if (klick > .035) { klick = 0; Ton.tack(.4 + z * .5); }
        if (z >= 1) { f++; zieht = false; Ton.knarz(); brumm(80); neu(); return sag('Gerissen! Nimm einen neuen und zieh mit mehr Gefühl.', 'rot'); } mal();
      },
      auf: () => { if (vorbei() || !zieht) return; zieht = false; hub = 0; if (z >= GUT[0]) { if (z > GUT[1]) f++; Ton.klack(); fort((i + .6) / N); sag(z > GUT[1] ? 'Das war schon sehr stramm. Zwick das Ende dicht am Kopf ab.' : 'Er sitzt. Tipp auf das Ende, dicht am Kopf, dann zwickst du es dort ab.', 'gut'); } mal(); },
    });
    takt(svg, (dt) => { if (vorbei()) return false; if (weg) { weg += dt * 1.6; if (weg >= 1) neu(); else mal(); } return true; });
  }

  // ---------- Radlager vom Sprinter: anziehen, zurück, Luft mit der Messuhr einstellen ----------
  function wtnabe(o) {
    const X = 108, Y = 116, SATZ = ['Dreh die Klemmmutter mit dem Finger rechts herum, bis 12 Nm anliegen. Die Nabe dreht sich dabei mit.', 'Und jetzt eine halbe Umdrehung zurück, nach links.', 'Die Nabe wackelt, und die Messuhr zeigt es. Dreh langsam nach rechts, bis nur noch 0,02 bis 0,04 mm Luft sind.', 'Passt. Tipp auf die kleine Schraube in der Mutter, bis sie klemmt.'];
    let i = 0, f = 0, w = 0, nabe = 0, nm = 0, grad = 0, luft = .16, klemm = 0, t = 0, stramm = false;
    const svg = rahmen('wtnabe', { titel: 'Radlager einstellen', ...o, text: SATZ[0] },
      `${grundbild(GRUND)}<g id="ns">${disc(X, Y, 80, ALU)}${wieder(5, (k) => { const [a, b] = pol(X, Y, 60, k * 72); return disc(+a, +b, 9, STAHL); })}${ring(X, Y, 43, 1.6, 'rgba(0,0,0,.3)')}</g>${disc(X, Y, 37, '#59646a')}<g id="nm"><path d="M${wieder(6, (k) => { const [a, b] = pol(X, Y, 33, k * 60 + 30); return `${k ? 'L' : ''}${a} ${b}`; })}Z" fill="${STAHL}" stroke="${O}" stroke-width="2"/>${box(X + 10, Y - 2.5, 20, 5, 0, '#14181a', 0)}<g id="nk">${disc(X + 19, Y, 8, '#c6ced1', 1.8)}<path d="M${X + 15} ${Y}H${X + 23}M${X + 19} ${Y - 4}V${Y + 4}" stroke="#23282b" stroke-width="2.6"/></g><g id="nw"><path d="M${X - 15} ${Y - 30}Q${X} ${Y - 40} ${X + 15} ${Y - 30}L${X + 8} ${Y - 102}Q${X} ${Y - 109} ${X - 8} ${Y - 102}Z" fill="url(#gStahl)" stroke="${O}" stroke-width="2"/></g></g>${disc(X, Y, 12, GUSS)}<g id="nr"></g>${balken}`, '');
    const saeule = () => `<rect x="236" y="40" width="28" height="148" rx="4" fill="#10211c" stroke="${O}" stroke-width="1.600"/><rect x="236" y="${f1(188 - 14 / 20 * 148)}" width="28" height="${f1(3.4 / 20 * 148)}" fill="${GRUEN}" opacity=".75"/><rect x="242" y="${f1(188 - nm / 20 * 148)}" width="16" height="${f1(nm / 20 * 148)}" fill="${nm > 14 ? ROT : GELB}"/>${tx(250, 208, `${Math.round(nm)} Nm`, 17, HELL)}`;
    const halbe = () => `${disc(246, 112, 40, '#f8f9f4')}<path d="M246 112L${pol(246, 112, 38, -150).join(' ')}A38 38 0 0 0 ${pol(246, 112, 38, -230).join(' ')}Z" fill="${GRUEN}"/><path d="M246 112V76" stroke="#8b969b" stroke-width="2"/><path d="M246 114V76" stroke="${ROT}" stroke-width="4" stroke-linecap="round" transform="rotate(${f1(-grad)} 246 112)"/>${tx(246, 176, `${Math.round(grad)}°`, 20, HELL)}`;
    const uhr = () => { const a = -100 + 200 * (.5 + luft * (Math.sin(t * 5.2) > 0 ? 2.2 : -2.2)); return `${L('M246 158V186', '#8d979b', 7)}${box(222, 184, 48, 12, 3, NACHT)}${disc(246, 112, 42, '#f8f9f4', 2.2)}${wieder(11, (k) => { const g = -100 + k * 20, [x, y] = pol(246, 112, 36, g), [u, v] = pol(246, 112, k % 5 ? 32 : 28, g); return `<path d="M${x} ${y}L${u} ${v}" stroke="${O}" stroke-width="1.6"/>`; })}<path d="M246 112L${pol(246, 112, 33, a).join(' ')}" stroke="${ROT}" stroke-width="3.4" stroke-linecap="round"/>${disc(246, 112, 5, NACHT, 0)}${tx(246, 138, 'mm', 12, '#59646a')}${tx(246, 58, `Luft ${komma(luft)}`, 18, luft <= .044 && luft >= .016 ? '#7dff9a' : HELL)}`; };
    const mal = () => { drehe('#nm', `rotate(${f1(w)} ${X} ${Y})`); drehe('#ns', `translate(${i === 2 ? f1(Math.sin(t * 5.2) * luft * 14) : 0} 0) rotate(${f1(nabe)} ${X} ${Y})`); drehe('#nk', `rotate(${klemm * 40} ${X + 19} ${Y})`); $('#nr').innerHTML = i === 0 ? saeule() : i === 1 ? halbe() : i === 2 ? uhr() : ''; }; mal();
    const weiter = () => { i++; Ton.klack(); sag(SATZ[i], 'gut'); fort(i / 4); if (i === 2) at('#nw', { opacity: .001 }); if (i === 3) { w = Math.round(w / 90) * 90; at('#nk', { class: 'puls' }); } mal(); };
    const k = kreisen((d) => { if (vorbei() || i > 2) return; if (Math.random() < .2) Ton.raste(); if (i === 0) { nm = enge(nm + d * .035, 0, 20); w += d * .3; nabe -= Math.abs(d) * .5; } else if (i === 1) { if (d < 0) { grad = Math.min(300, grad - d * .5); w += d * .5; } } else { luft = enge(luft - d * .0008, .002, .2); w += d * .14; if (luft < .01 && !stramm) { stramm = true; f++; Ton.nein(); sag('Zu stramm! So läuft das Lager heiß. Ein Stück nach links.', 'rot'); } else if (luft > .02) stramm = false; } mal(); });
    finger(svg, {
      ab: (p) => { if (vorbei()) return; if (i < 3) return k.ab(p); if (!nahe(p, X, Y, 46)) return; klemm++; Ton.raste(); brumm(15); mal(); if (klemm < 3) return; at('#nk', { class: '' }); i = 4; fort(1); ende(f, 'Drei Hundertstel Luft, und die Mutter ist geklemmt. Auf der anderen Seite machst du es genauso.'); },
      zug: (p) => { if (i < 3 && !vorbei()) k.zug(p); },
      auf: () => { if (vorbei() || i > 2) return;
        if (i === 0) { if (nm >= 10.6 && nm <= 14) return weiter(); if (nm > 14) { f++; nm = 0; mal(); falsch('Zu fest! So drücken sich die Rollen in die Laufbahn. Lös sie und fang noch einmal an.'); } return; }
        if (i === 1) { if (grad >= 150) { if (grad > 235) sag('Das war mehr als eine halbe Umdrehung. Macht nichts, sie wird ja gleich wieder angelegt.'); return weiter(); } return; }
        if (luft >= .0155 && luft <= .0445) return weiter(); },
    });
    takt(svg, (dt) => { if (vorbei()) return false; t += dt; if (i === 2) mal(); return true; });
  }

  // ---------- Riemen spannen wie eine Gitarre: zupfen, Zahl ablesen, drehen ----------
  function wthertz(o) {
    const SOLL = o.soll || 260, A = [58, 132, 44], Z = [242, 134, 34]; let hz = SOLL - rnd(52, 92), zeigt = 0, f = 0, zupft = false, u = 0, schwing = 0, t = 0, w = 0, n = 0, ton = 0;
    const svg = rahmen('wthertz', { titel: 'Riemen nach Frequenz spannen', ...o, text: `Zupf den Riemen oben wie eine Saite, das Gerät hört zu. ${SOLL} Hz soll er haben, 5 auf oder ab sind erlaubt.` },
      `${grundbild('#6d7a7d')}<path id="hu" fill="none" stroke="${O}" stroke-width="13"/><path id="hr" fill="none" stroke="#2b3236" stroke-width="9"/>${disc(A[0], A[1], A[2] - 4, 'url(#mStahl)')}${disc(A[0], A[1], 11, '#59646a')}${disc(Z[0], Z[1], Z[2] - 4, ALU)}${disc(Z[0], Z[1], 9, '#59646a')}${box(96, 20, 108, 38, 7, GELB)}${box(103, 26, 94, 26, 4, '#cfe0c8')}${tx(150, 46, '– – –', 21, '#16282a').replace('<text', '<text id="hz"')}${L('M150 58V68', O, 5)}${disc(150, 71, 6, NACHT)}${stange('M262 158Q250 190 212 197', 10, '#8d979b')}<g id="hs">${disc(206, 197, 18, '#59646a')}${P('M206 184L217 190.500V203.500L206 210L195 203.500V190.500Z', STAHL, 1.6)}</g>${tx(178, 202, 'Spannschraube', 14, HELL, 'end')}${balken}`, reihe(taste('Schraube kontern')));
    const mal = () => {
      const a = schwing ? Math.sin(t * 46) * schwing * 11 : u, y0 = A[1] - A[2] + 2, y1 = Z[1] - Z[2] + 2, d = `M${A[0]} ${y0}Q150 ${f1((y0 + y1) / 2 + a * 2)} ${Z[0]} ${y1}A${Z[2] - 2} ${Z[2] - 2} 0 0 1 ${Z[0]} ${Z[1] + Z[2] - 2}L${A[0]} ${A[1] + A[2] - 2}A${A[2] - 2} ${A[2] - 2} 0 0 1 ${A[0]} ${y0}Z`;
      ['#hu', '#hr'].forEach((q) => at(q, { d })); drehe('#hs', `rotate(${f1(w)} 206 197)`); $('#hz').textContent = zeigt ? `${Math.round(hz)} Hz` : '– – –';
    }; mal();
    const k = kreisen((d) => { if (vorbei()) return; w += d; hz = enge(hz + d * .3, SOLL - 130, SOLL + 90); if (zeigt) { zeigt = 0; } if (Math.random() < .2) Ton.raste(); mal(); });
    finger(svg, {
      ab: (p) => { if (vorbei()) return; zupft = p[0] > 84 && p[0] < 222 && p[1] > 60 && p[1] < 128; if (zupft) { schwing = 0; u = 0; } else k.ab(p); },
      zug: (p, [, dy]) => { if (vorbei()) return; if (!zupft) return k.zug(p); u = enge(u + dy * .7, -12, 18); mal(); },
      auf: () => { if (vorbei() || !zupft) return; zupft = false; if (Math.abs(u) < 5) { u = 0; mal(); return sag('Zieh ihn ein Stück weg und lass los.'); } u = 0; schwing = 1; ton = .45; n++; Ton.pfeif(hz, .5, .045); fort(Math.min(.8, .2 + n * .1)); },
    });
    $('#gk').onclick = () => { if (vorbei()) return; if (!zeigt) return sag('Zupf ihn noch einmal. Sonst weißt du nicht, wo er jetzt steht.', 'rot'); const z = Math.round(hz) - SOLL; if (Math.abs(z) <= 5) { Ton.klack(); fort(1); return ende(f, f ? `${Math.round(hz)} Hz. Das passt.` : `${Math.round(hz)} Hz, wie eine gestimmte Saite. Er quietscht nicht und schont die Lager.`); } f++; falsch(z < 0 ? 'Noch zu locker. Beim ersten Regen rutscht er durch.' : 'Zu stramm. So sterben die Lager.'); };
    takt(svg, (dt) => { if (vorbei()) return false; t += dt; if (schwing) { schwing = Math.max(0, schwing - dt * 1.1); if (ton > 0 && (ton -= dt) <= 0) { zeigt = 1; const z = Math.round(hz) - SOLL; sag(Math.abs(z) <= 5 ? `${Math.round(hz)} Hz, das passt. Kontere die Schraube.` : z < 0 ? `${Math.round(hz)} Hz, zu locker. Dreh mit dem Finger Kreise nach rechts und zupf noch einmal.` : `${Math.round(hz)} Hz, zu stramm. Dreh Kreise nach links und zupf noch einmal.`, Math.abs(z) <= 5 ? 'gut' : ''); } mal(); } return true; });
  }

  Object.assign(Griff, { wtklopf, wtvier, wtdrall, wtlast, wtkette, wtblatt, wtwaage, wttropfen, wtbinder, wtnabe, wthertz });

  // ---------- Welches Teil welches Spiel bekommt ----------
  const folge = (titel, text, gut, schritte, nein, mehr = {}) => ['folge', { titel, text: `${text} Tipp die Schritte in der richtigen Reihenfolge an.`, gut, schritte, nein: ['', ...nein], ...mehr }];
  const dazu = (key, plan) => { GRIFFPLAN[key] = { ...(GRIFFPLAN[key] || {}), ...plan }; };
  /** Nur für manche Autos, die anderen behalten ihren Eintrag */
  const nur = (gilt, key, plan) => { const alt = GRIFFPLAN[key] || {}, neu = { ...alt }; Object.keys(plan).forEach((phase) => { const war = alt[phase]; neu[phase] = (j, c, n) => (gilt(c) ? (typeof plan[phase] === 'function' ? plan[phase](j, c, n) : plan[phase]) : typeof war === 'function' ? war(j, c, n) : war); }); GRIFFPLAN[key] = neu; };
  dazu('strang.wschrauben', { tun: ['wttropfen', {}] });
  nur(PANDA, 'fahrwerk.antrieb', { tun: [folge('Innere Manschette ersetzen', 'Die Welle liegt auf der Werkbank.', 'Der neue Balg sitzt ohne Falte.', ['Alten Balg aufschneiden und abziehen', 'Gelenk abnehmen und auswaschen', 'Neuen Balg über die Welle schieben', 'Gelenk aufstecken, Sicherungsring rein', 'Balg über das Gelenk ziehen'], ['Der alte Balg sitzt noch darüber.', 'Über das Gelenk geht er nicht. Das muss zuerst herunter.', 'Denk an den Balg! Sitzt das Gelenk, bekommst du ihn nicht mehr darüber.', 'Das Gelenk fehlt noch.'], { stelle: [30, 172] }),
    ['wtbinder', { um: 'balg', n: 2, titel: 'Zwei neue Schellen spannen', gut: 'Beide sitzen. Das Öl bleibt, wo es hingehört.' }]] });
  dazu('strom.bodyc', { tun: [folge('Verschmorten Stift ausbauen', 'Der Stecker ist abgezogen.', 'Heraus damit. Das Kupfer dahinter ist noch blank.', ['Sperre am Stecker aufschieben', 'Braunen Stift von vorn entriegeln', 'Kabel nach hinten herausziehen', 'Bis ins blanke Kupfer abschneiden'], ['Die Sperre hält noch alle Stifte fest.', 'Seine Nase hängt noch im Gehäuse.', 'Solange es im Stecker steckt, kommst du nicht dazu.'], { stelle: [0, 0] }),
    ['kabel', { n: 2, titel: 'Stärkere Kontakte anschließen', text: 'Im Reparatursatz liegen zwei dicke Kontakte mit einem Stück Kabel. Zieh jedes Kabel von links zu seinem Gegenstück rechts.', gut: 'Verbunden und verschrumpft. Dickes Kupfer wird nicht heiß.' }]] });
  const festgezurrt = ['wtbinder', { um: 'relais', titel: 'Relais im Sockel sichern', text: 'Es steckt wieder gerade. Zieh das gelbe Ende nach rechts, bis der Zeiger im grünen Feld steht. Nachgreifen darfst du, sooft du willst.', gut: 'Da darf jetzt ruhig jemand dagegentreten.' }];
  dazu('strom.lrelais', { nach: festgezurrt, tun: festgezurrt });
  dazu('motor.mstrang', { tun: [['naht', { stil: 'band', pfad: 'M64 24Q92 40 128 26T232 24', titel: 'Adern isolieren und umwickeln', text: 'Über jede blanke Ader kommt ein Schrumpfschlauch. Wickle dann Gewebeband um den ganzen Strang, immer dem gelben Punkt nach.', gut: 'Dicht umwickelt. Da kommt kein Blech mehr durch.' }],
    ['wtbinder', { um: 'strang', titel: 'Von der Kante wegbinden', text: 'Bind den Strang an den Halter, weg vom Deckel. Zieh das gelbe Ende nach rechts, bis der Zeiger im grünen Feld steht.', gut: 'Zwischen Strang und Blech passt jetzt ein Daumen.' }]] });
  nur((c) => !c.wankel, 'motor.kwsensor', { tun: ['wisch', { bild: () => `${grundbild('#6d7a7d')}${box(-40, 92, 112, 38, 8, KUNST)}${box(62, 52, 176, 118, 34, '#3d484d', 2.4)}${box(78, 66, 144, 90, 24, '#14181a', 1.6)}${[104, 150, 196].map((x) => box(x - 9, 84, 18, 54, 3, '#c9a24b', 1.6)).join('')}${box(120, 40, 60, 14, 4, '#3d484d', 1.8)}`, feld: [150, 111, 66, 0, .55], n: 30, farbe: ['#7fc0a0', '#5f9f86', '#8a5a38'], tropfen: 1, titel: 'Stecker reinigen', text: 'Sprüh Reiniger hinein und bürste alle drei Kontakte blank.', gut: 'Blank. Jeden Kontakt noch ein wenig enger gebogen, und er hält den Stift wieder fest.' }] });
  dazu('lade.klappenmotor', { tun: ['druck', { bild: 'kugelpfanne', titel: 'Kugelkopf aufdrücken', text: 'Ein Tupfer Fett in die Pfanne, dann gerade auf die Kugel damit. Halt den Knopf, bis sie einschnappt.', fest: 'Zu fest, sie rutscht ab.', lob: 'Gerade darauf bleiben.', gut: 'Klack. Der Clip darüber lässt sie nicht mehr los.' }] });
  dazu('hachse.bock', { tun: [['rostschnitt', { form: 'traeger', titel: 'Rost heraustrennen', text: 'Außen sieht man nur Blasen. Klopf den Rahmen ab und schieb dann die beiden gelben Schnittlinien. Geschnitten wird nur in gesundem Blech.' }], ['lochpunkt', { form: 'traeger' }]] });
  dazu('fahrwerk.blatt', { tun: folge('Klemmplatten neu festziehen', 'Er steht auf seinen Rädern.', 'Die Feder liegt gerade, und kein Gummi ist verdreht.', ['Schrauben beider Klemmplatten lockern', 'Vorn kräftig wippen', 'Gummis und Platten gerade rücken', 'M10 mit 65, M12 mit 130 Nm anziehen'], ['Solange die Platten klemmen, bewegt sich dort gar nichts.', 'Zuerst wippen. Danach liegt alles noch einmal anders.', 'So klemmst du den Gummi wieder schief ein.'], { stelle: [30, 172] }) });

  /** Radlager mit Einstellmutter: Der Sprinter klemmt sie, der Volvo sichert sie mit einem Splint */
  nur(SPRINTER, 'rad.stellmutter', { raus: folge('Klemmmutter abnehmen', 'Unter der Fettkappe sitzt eine Mutter mit Schlitz.', 'Ab. Halt das äußere Lager fest, sonst liegt es im Staub.', ['Fettkappe rundherum abhebeln', 'Kleine Klemmschraube lockern', 'Mutter abdrehen'], ['Die Kappe sitzt noch darüber.', 'Zuerst die kleine Schraube, sonst reißt die Mutter das Gewinde mit.'], { stelle: [30, 100] }), nach: ['wtnabe', {}], tun: ['wtnabe', {}] });
  nur(Volvo.hat, 'rad.stellmutter', { raus: folge('Kronenmutter abnehmen', 'Ein Splint hält die Mutter fest.', 'Ab. Den alten Splint wirfst du weg, er hält kein zweites Mal.', ['Fettkappe rundherum abhebeln', 'Enden vom Splint gerade biegen', 'Splint herausziehen', 'Kronenmutter abdrehen'], ['Die Kappe sitzt noch darüber.', 'Mit krummen Enden geht er nicht durch das Loch.', 'Der Splint sperrt sie noch.'], { stelle: [30, 100] }), nach: ['vonabe', {}] });
  /** Die Riemen vom Clio stellt man nach der Tonhöhe ein */
  [['riemen.riemen', 260, 'Riemen der Lichtmaschine spannen'], ['riemen.riemen2', 210, 'Riemen der Lenkhilfe spannen']].forEach(([key, soll, titel]) => nur(CLIO, key, { nach: ['wthertz', { soll, titel }], tun: ['wthertz', { soll, titel }] }));
  Object.assign(Griff.helfer, { dunkel, nur });
})();
