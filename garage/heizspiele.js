/* Handspiele für die Heizung.
   Prüfungen: duesenmess (Luft an den Düsen), rohrmess (zwei Schläuche mit Infrarot), warmkurve (warmfahren), klappenohr (Regler drehen und hinhören), ventilstecker (Heizungsventil),
   gasheizen (Leerlauf gegen Gas), wasserohr (Gluckern), behaelterblick (Ausgleichsbehälter), zuheizstufen (Stromzange am Zuheizer). Sie lesen ihre Werte aus Heizung.werte(j).
   Arbeiten: gegenspuelen (Heizungskühler), endlagen (Stellmotor anlernen), zugklemme (Seilzug einstellen), klappekleben (Löcher in der Klappe), blasenlos (auffüllen und entlüften), steckertausch (Ventil und Pumpe).
   Welches Teil welches Spiel bekommt, steht am Ende. */
(() => {
  const { enge, brumm, takt, halten, finger, kreisen, rahmen, schluss, vorbei, sag, tx, taste, reihe, at, grundbild, balken, fort } = Griff, { box, disc, ring, P, L, vf } = Zeichne, { mix } = CarArt;
  const { $, O, GELB, GRUEN, ROT, NACHT, HELL, STAHL, rnd, f1, komma, zeig, wahl, waehlt, falsch } = Griff.helfer, H = Heizung, GRUND = '#4d5654', KUNST = '#30373a', GUMMI = '#2a2f32';
  const ende = (f, t) => schluss(Math.min(3, f), t), nah = (p, x, y, r) => Math.hypot(p[0] - x, p[1] - y) < r, wieder = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
  /** Von kalt nach heiß, blau über grau nach rot */
  const glut = (t) => { const w = enge((t - 12) / 60, 0, 1); return w < .5 ? mix('#5b9bd0', '#a9a49a', w * 2) : mix('#a9a49a', '#d9553c', w * 2 - 1); };
  const anzeige = (id, x, y, b = 96) => `${box(x - b / 2, y - 16, b, 30, 6, '#182022')}${tx(x, y + 6, '', 19, HELL, 'middle', `id="${id}"`)}`;

  // ---------- Infrarot-Thermometer ----------
  /** Der rote Punkt schwebt über dem Finger, sonst sieht man ihn nicht. ziel(p) gibt [Name, Grad] oder null, gemessen(Name, Grad) kommt, wenn man lang genug auf derselben Stelle bleibt. */
  function infrarot(svg, ziel, gemessen, tipp) {
    let p = [150, 214], an = false, zeigt = 21, war = null, t = 0, weit = 0;
    const mal = () => at('#ir', { transform: `translate(${f1(p[0])} ${f1(p[1] - 32)})`, opacity: an ? 1 : .35 }); mal();
    finger(svg, { ab: (q) => { weit = 0; an = !vorbei(); p = q; mal(); }, zug: (q, w) => { if (!an) return; weit += Math.hypot(...w); p = q; mal(); }, auf: (q) => { if (an && weit < 8 && tipp) tipp(q); an = false; mal(); } });
    takt(svg, (dt) => {
      if (vorbei()) return false; const z = an ? ziel([p[0], p[1] - 32]) : null, soll = z ? z[1] : 21; zeigt += (soll - zeigt) * Math.min(1, dt * 7); zeig('iz', `${komma(zeigt, 1)} °C`);
      if (z && war === z[0]) { t += dt; if (t > .75) { t = -9; gemessen(z[0], z[1]); } } else { war = z ? z[0] : null; t = 0; }
      return true;
    });
  }
  const PUNKT = '<g id="ir" pointer-events="none"><circle r="9" fill="#ff3b2a" opacity=".25"/><circle r="3.600" fill="#ff4a38" stroke="#fff" stroke-width="1"/></g>';

  // ---------- Prüfung: Düsen ----------
  const duese = (x, y) => `${disc(x, y, 40, '#1f2528')}${disc(x, y, 33, '#14191b')}<g>${wieder(5, (i) => L(`M${x - 28 + Math.abs(i - 2) * 4} ${y - 20 + i * 10}H${x + 28 - Math.abs(i - 2) * 4}`, '#4a5458', 4))}</g>${ring(x, y, 36, 2, '#59646a')}`;
  function duesenmess(o) {
    const d = H.werte(o.j), da = {}, T = { l: d.l, r: d.r }; let heiss = true, f = 0;
    const art = d.kalt > 30 ? 'immer' : d.l - d.r > 12 ? 'seite' : d.l > 47 ? 'gut' : d.l > 29 ? 'lau' : 'kalt';
    const svg = rahmen('duesenmess', { neu: 1, ...o, text: 'Zieh den roten Punkt auf beide Düsen und bleib kurz darauf. Dann tipp auf den Drehregler und miss noch einmal auf kalt.' },
      `${grundbild('#3a4346')}<path d="M-40 34Q150 14 340 34V220H-40Z" fill="#2b3134"/>${L('M-40 34Q150 14 340 34', '#59646a', 2)}${duese(66, 104)}${duese(234, 104)}${anzeige('iz', 150, 72)}<g id="dt"></g><g id="dk"></g>${PUNKT}`,
      `${wahl([['gut', 'Alles heiß'], ['seite', 'Eine Seite kalt']])}${wahl([['lau', 'Nur lau'], ['kalt', 'Kalt'], ['immer', 'Auf kalt heiß']])}`);
    const mal = () => {
      $('#dk').innerHTML = `${L('M126 190A30 30 0 0 1 138 162', '#5b9bd0', 5)}${L('M162 162A30 30 0 0 1 174 190', '#d9553c', 5)}${disc(150, 182, 21, '#3f484c')}<g transform="rotate(${heiss ? 62 : -62} 150 182)">${L('M150 178V166', HELL, 4)}</g>`;
      $('#dt').innerHTML = [['l', 'links'], ['r', 'rechts'], ['k', 'auf kalt']].map(([k, n], i) => tx(120, 104 + i * 15, n, 13, da[k] === undefined ? '#7f8b8c' : HELL, 'start') + tx(182, 104 + i * 15, da[k] === undefined ? '?' : `${da[k]}°`, 14, da[k] === undefined ? '#7f8b8c' : GELB, 'end')).join('');
    }; mal();
    takt(svg, (dt) => { if (vorbei()) return false; ['l', 'r'].forEach((k) => { T[k] += ((heiss ? d[k] : d.kalt) - T[k]) * Math.min(1, dt * 1.6); }); return true; });
    infrarot(svg, (p) => (nah(p, 66, 104, 36) ? ['l', T.l] : nah(p, 234, 104, 36) ? ['r', T.r] : null), (k, w) => { if (heiss) da[k] = Math.round(d[k]); else if (Math.abs(w - d.kalt) < 3) da.k = d.kalt; else return sag('Die Düse ist noch warm von vorhin. Bleib noch einen Augenblick darauf.'); Ton.klick(); brumm(12); mal(); if (da.l !== undefined && da.r !== undefined && da.k === undefined && heiss) sag('Beide Seiten hast du. Jetzt tipp auf den Drehregler.', 'gut'); else if (Object.keys(da).length > 2) sag('Alle drei Werte stehen da. Was sagst du?', 'gut'); },
      (p) => { if (nah(p, 150, 182, 32)) { heiss = !heiss; Ton.raste(); mal(); } });
    waehlt((q) => { if (Object.keys(da).length < 3) return falsch(da.l === undefined || da.r === undefined ? 'Miss zuerst beide Düsen, solange der Regler auf heiß steht.' : 'Und auf kalt? Tipp auf den Drehregler und miss eine Düse noch einmal.'); if (q !== art) { f++; return falsch('Schau dir die drei Zahlen noch einmal an.'); }
      ende(f, { gut: 'Links und rechts gleich heiß, und auf kalt ist es kalt.', seite: 'Links heiß, rechts kalt. Der Unterschied zählt.', lau: 'Lau ist nicht kalt und nicht heiß. Merk dir die Zahl.', kalt: 'Da kommt keine Wärme an.', immer: 'Auf kalt gestellt und trotzdem heiß.' }[art]); });
  }

  // ---------- Prüfung: Schläuche ----------
  function rohrmess(o) {
    const d = H.werte(o.j), da = {}, art = d.vor < 65 ? 'lau' : d.vor - d.rueck < 10 ? 'gleich' : d.vor - d.rueck > 26 ? 'viel' : 'etwas'; let f = 0, blank = 0;
    const S1 = 'M186 78H92Q58 78 58 44V-20', S2 = 'M186 148H52Q14 148 14 110V-20', schlauch = (q) => L(q, O, 25) + L(q, GUMMI, 21) + L(q, '#4a5458', 3);
    const pfeil = (x, y, w, c) => `<path d="M-9 -8L9 0L-9 8Z" fill="${c}" stroke="${O}" transform="translate(${x} ${y}) rotate(${w})"/>`, rohr = (y) => `<rect x="176" y="${y - 9}" width="54" height="18" fill="url(#mAlu)" stroke="${O}" stroke-width="1.600"/><path d="M188 ${y - 4}H226" stroke="#fff" stroke-width="2.500" opacity=".8"/>`;
    const svg = rahmen('rohrmess', { neu: 1, ...o, text: 'Zieh den roten Punkt auf den oberen und auf den unteren Schlauch und bleib kurz darauf. Miss auf dem Gummi.' },
      `${grundbild(GRUND)}<rect x="230" y="-20" width="110" height="260" fill="${mix(o.j.farbe || '#8d9aa3', '#10161a', .3)}" stroke="${O}" stroke-width="2"/>${rohr(78)}${rohr(148)}${schlauch(S1)}${schlauch(S2)}${pfeil(118, 78, 0, H.HEISS)}${pfeil(96, 148, 180, H.KUEHL)}${[78, 148].map((y) => box(168, y - 14, 9, 28, 2, '#aab4b8')).join('')}${anzeige('iz', 120, 30, 100)}${tx(265, 82, 'hinein', 15, HELL)}${tx(265, 152, 'heraus', 15, HELL)}<g id="rt"></g>${PUNKT}`,
      `${wahl([['etwas', 'Etwas kühler'], ['viel', 'Viel kühler']])}${wahl([['gleich', 'Fast gleich heiß'], ['lau', 'Beide nur lau']])}`);
    const mal = () => { $('#rt').innerHTML = ['vor', 'rueck'].map((k, i) => tx(265, 102 + i * 70, da[k] === undefined ? '?' : `${da[k]} °C`, 18, da[k] === undefined ? '#9aa6a8' : GELB)).join(''); }; mal();
    const auf = ([x, y], s) => (s === 1 ? (Math.abs(y - 78) < 13 && x > 84 && x < 170) || (Math.abs(x - 58) < 13 && y < 50) || nah([x, y], 70, 66, 16) : (Math.abs(y - 148) < 13 && x > 40 && x < 170) || (Math.abs(x - 14) < 13 && y < 120) || nah([x, y], 24, 136, 18)), spiegel = (t) => 22 + (t - 22) * .3;
    infrarot(svg, (p) => (auf(p, 1) ? ['vor', d.vor] : auf(p, 2) ? ['rueck', d.rueck] : p[0] >= 176 && p[0] < 230 && Math.abs(p[1] - 78) < 11 ? ['b1', spiegel(d.vor)] : p[0] >= 176 && p[0] < 230 && Math.abs(p[1] - 148) < 11 ? ['b2', spiegel(d.rueck)] : p[0] > 230 ? ['wand', 34] : null),
      (k) => { if (k === 'wand') return; if (k[0] === 'b') { if (!blank++) f++; Ton.nein(); return sag('Blankes Metall spiegelt, da misst du nur die Umgebung. Geh auf das Gummi.', 'rot'); } if (da[k] !== undefined) return; da[k] = d[k]; Ton.klick(); brumm(12); mal(); if (Object.keys(da).length > 1) sag('Beide gemessen. Wie viel kühler kommt das Wasser zurück?', 'gut'); });
    waehlt((q) => { if (Object.keys(da).length < 2) return falsch('Du brauchst beide Schläuche. Erst der Unterschied sagt etwas.'); if (q !== art) { f++; return falsch(`${d.vor} hinein, ${d.rueck} heraus. Rechne noch einmal nach.`); }
      ende(f, { etwas: `${d.vor - d.rueck} Grad kühler. So viel Wärme hat die Luft mitgenommen.`, viel: `${d.vor - d.rueck} Grad kühler. Da kommt fast kein Wasser durch.`, gleich: 'Das Wasser fließt, aber niemand holt sich die Wärme ab.', lau: 'Schon das Wasser vom Motor ist nicht heiß.' }[art]); });
  }

  // ---------- Prüfung: warmfahren ----------
  function warmkurve(o) {
    const { motor: M } = H.werte(o.j), art = M < 80 ? 'kalt' : M > 100 ? 'heiss' : 'gut', X = (k) => 44 + k * 24, Y = (t) => 176 - (t - 20) * 1.36; let km = 0, an = false, f = 0, bahn = `M${X(0)} ${f1(Y(20))}`, letzt = 0;
    const temp = (k) => { const auf = 20 + (Math.min(M, 91) - 20) * (1 - Math.exp(-k * (art === 'heiss' ? 1.5 : .95))); return art === 'kalt' ? auf - enge((k - 6) / 2, 0, 1) * 7 : art === 'heiss' ? auf + enge((k - 3.2) / 5.8, 0, 1) * (M - 91) : auf; };
    const svg = rahmen('warmkurve', { neu: 1, ...o, text: 'Halt „Fahren“ und schau zu, wie die Temperatur steigt. Der grüne Streifen ist richtig.' },
      `${grundbild('#24312b')}<rect x="44" y="${Y(95)}" width="240" height="${f1(Y(85) - Y(95))}" fill="${GRUEN}" opacity=".35"/>${[40, 60, 80, 100].map((t) => L(`M44 ${f1(Y(t))}H284`, '#46534c', 1) + tx(38, f1(Y(t) + 5), t, 14, '#aebab2', 'end')).join('')}${[[0, 3, 'Stadt'], [3, 6, 'Landstraße'], [6, 10, 'Autobahn']].map(([a, b, n]) => L(`M${X(a)} 184V192`, '#8d9a92', 1.5) + tx((X(a) + X(b)) / 2, 197, n, 13, '#aebab2')).join('')}${L('M44 40V180H284', '#8d9a92', 2)}<path id="wk" fill="none" stroke="${GELB}" stroke-width="4" stroke-linejoin="round"/><circle id="wp" r="6" fill="${GELB}" stroke="${O}"/>${tx(46, 34, '°C am Thermostat', 13, '#aebab2', 'start')}
        <g transform="translate(252 34)">${disc(0, 0, 26, '#14191b')}${L('M-17 10A20 20 0 0 1 -14 -13', '#5b9bd0', 3)}${L('M14 -13A20 20 0 0 1 17 10', '#d9553c', 3)}<path id="wz" d="M-1.500 4L0 -18L1.500 4Z" fill="${HELL}"/>${tx(0, 20, 'Tacho', 11, '#aebab2')}</g>`,
      `${reihe(taste('Fahren<small>halten</small>'))}${wahl([['kalt', 'Zu kalt'], ['gut', 'Passt'], ['heiss', 'Zu heiß']])}`);
    const mal = () => { const t = temp(km); at('#wk', { d: bahn }); at('#wp', { cx: f1(X(km)), cy: f1(Y(t)) }); const w = t < 75 ? -58 + enge((t - 40) / 35, 0, 1) * 58 : t < 105 ? 0 : enge((t - 105) / 15, 0, 1) * 58; at('#wz', { transform: `rotate(${f1(w)})` }); }; mal();
    halten($('#gk'), () => { an = !vorbei() && km < 10; }, () => { an = false; });
    takt(svg, (dt) => { if (vorbei()) return false; if (an && km < 10) { km = Math.min(10, km + dt * 2.1); bahn += `L${f1(X(km))} ${f1(Y(temp(km)))}`; letzt += dt; if (letzt > .13) { letzt = 0; Ton.surr(); } if (km >= 10) { an = false; Ton.klick(); sag('Zehn Kilometer. Was sagst du zur Temperatur?', 'gut'); } mal(); } return true; });
    waehlt((q) => { if (km < 10) return falsch('Fahr die zehn Kilometer fertig. Auf der Autobahn zeigt sich am meisten.'); if (q !== art) { f++; return falsch('Vergleich die Kurve mit dem grünen Streifen, nicht den Tacho.'); }
      ende(f, { kalt: 'Der Motor kommt nie auf seine Temperatur, und mit Fahrtwind wird er noch kälter.', gut: 'Schnell oben, und dort bleibt er.', heiss: 'Er steigt über den Streifen hinaus und hört nicht auf.' }[art]); });
  }

  // ---------- Geräusche sichtbar machen ----------
  /** Laufender Streifen wie auf einem Aufnahmegerät: laut(h) hängt einen Balken der Höhe h an, rund(h) einen Kreis */
  function streifen(id, x, y, b) { const n = Math.floor(b / 5), l = Array(n).fill(0); return { bild: `${box(x, y - 20, b, 40, 6, '#182022')}<g id="${id}"></g>`, dazu(h) { l.shift(); l.push(h); $(`#${id}`).innerHTML = l.map((v, i) => (v < 0 ? `<circle cx="${x + 3 + i * 5}" cy="${f1(y + 6 + v * 14)}" r="${f1(2.5 - v * 3)}" fill="none" stroke="#8fd0e0" stroke-width="1.800"/>` : `<rect x="${x + 2 + i * 5}" y="${f1(y - 1 - v * 15)}" width="3" height="${f1(2 + v * 30)}" rx="1.500" fill="${v > .75 ? GELB : '#8fa39a'}"/>`)).join(''); } }; }

  // ---------- Prüfung: Regler drehen und hinhören ----------
  function klappenohr(o) {
    const d = H.werte(o.j), c = o.c, zug = H.seil(c), art = d.lauf || 'gut', S = streifen('ks', 20, 186, 260), DAUER = { gut: 5, kurz: 2, klickt: 6.5 }[art]; let w = -130, f = 0, luft = d.kalt, lief = 0, laeuft = false, ganz = false, uhr = 0, tick = 0, war = -130, fest = 0;
    const svg = rahmen('klappenohr', { neu: 1, ...o, text: zug ? 'Mal Kreise mit dem Finger, bis der Regler ganz auf Rot steht. Achte darauf, wie schwer er geht und ob sich am Ende etwas anlegt.' : 'Mal Kreise mit dem Finger, bis der Regler ganz auf Rot steht. Dann hör zu, was der Stellmotor macht, und wie lang.' },
      `${grundbild('#2b3134')}${L('M52 122A44 44 0 0 1 66 58', '#5b9bd0', 7)}${L('M118 58A44 44 0 0 1 132 122', '#d9553c', 7)}<g id="kd"></g>${anzeige('kl', 222, 66, 100)}${tx(222, 44, 'Luft an der Düse', 14, '#aebab2')}${zug ? '' : `${tx(222, 104, 'Es ist zu hören', 14, '#aebab2')}${anzeige('kz', 222, 126, 100)}`}${tx(20, 160, 'Was man hört', 13, '#aebab2', 'start')}${S.bild}`,
      zug ? wahl([['gut', 'Geht mit Widerstand'], ['lose', 'Geht viel zu leicht']]) : wahl([['gut', 'Rund 5 s'], ['kurz', 'Viel zu kurz'], ['klickt', 'Klackert']]));
    const mal = () => { $('#kd').innerHTML = `${disc(92, 92, 34, '#3f484c')}${ring(92, 92, 28, 2, '#59646a')}<g transform="rotate(${f1(w)} 92 92)">${L('M92 88V64', HELL, 6)}</g>`; }; mal(); if (!zug) zeig('kz', '0,0 s');
    const K = kreisen((g) => { if (vorbei()) return; const h = zug && art === 'lose' ? 1.7 : zug ? .55 : .9; war = w; w = enge(w + g * h, -130, 130); if (zug && art === 'gut' && Math.floor(w / 9) !== Math.floor(war / 9)) { Ton.knarz(); S.dazu(.35); }
      if (w >= 130 && !ganz) { ganz = true; if (zug) { if (art === 'gut') { Ton.klong(); brumm(25); S.dazu(1); sag('Am Ende legt sich hinter dem Radio etwas an.', 'gut'); } else sag('Ganz auf Rot. Es hat sich nichts angelegt.'); lief = 9; } else { laeuft = true; uhr = 0; sag('Jetzt bekommt der Stellmotor seinen Befehl.'); } } mal(); });
    finger(svg, { ab: (p) => { if (!vorbei()) K.ab(p); }, zug: (p) => { if (!vorbei()) K.zug(p); } });
    takt(svg, (dt) => { if (vorbei()) return false; if (ganz) { const soll = d.l; luft += (soll - luft) * Math.min(1, dt * (zug ? 1.1 : .55)); } zeig('kl', `${Math.round(luft)} °C`); tick += dt;
      if (laeuft) { uhr += dt; zeig('kz', `${komma(uhr, 1)} s`); if (tick > (art === 'klickt' ? .3 : .09)) { tick = 0; if (art === 'klickt') { Ton.tack(); S.dazu(1); S.dazu(0); S.dazu(0); } else { Ton.surr(); S.dazu(.4 + Math.random() * .2); } } if (uhr > DAUER) { laeuft = false; lief = uhr; if (art !== 'klickt') Ton.klack(); sag(art === 'klickt' ? 'Es hört auf. Das Steuergerät hat aufgegeben.' : `Nach ${komma(DAUER, 1)} Sekunden ist es still.`, 'gut'); } }
      else if (tick > .12) { tick = 0; S.dazu(0); } fest += dt; return true; });
    waehlt((q) => { if (!ganz || !lief) return falsch(ganz ? 'Hör bis zum Schluss zu.' : 'Dreh den Regler ganz bis zum roten Ende.'); if (q !== art) { f++; return falsch(zug ? 'Spür noch einmal, wie der Regler geht.' : 'Schau auf die Zeit und auf den Streifen.'); }
      ende(f, { gut: zug ? 'Das Seil zieht, und die Klappe geht bis zum Anschlag.' : 'Er fährt von einem Anschlag zum anderen.', kurz: 'Er hört auf, bevor die Klappe am Anschlag ist.', klickt: 'Ein Zahnrad springt immer wieder über dieselbe Lücke.', lose: 'Kein Widerstand heißt: Am anderen Ende hängt nichts.' }[art]); });
  }

  // ---------- Prüfung: Heizungsventil ----------
  function ventilstecker(o) {
    const art = H.werte(o.j).klick || 'gut', gesehen = new Set(); let kalt = false, dran = true, T = 24, f = 0, zuvor = null, zeit = 0;
    const strom = () => dran && (art === 'tausch' ? !kalt : kalt), auf = () => (art === 'zu' ? false : art === 'offen' ? true : !strom()); T = auf() ? 72 : 24;
    const svg = rahmen('ventilstecker', { neu: 1, ...o, text: 'Schalt den Regler um und zieh den Stecker ab. Schau jedes Mal, ob der Schlauch hinter dem Ventil heiß oder kalt wird.' },
      `${grundbild(GRUND)}<g id="vs"></g>${tx(44, 148, 'vom Motor', 14, HELL)}${tx(248, 148, 'zur Heizung', 14, HELL)}${anzeige('vt', 248, 178, 84)}<g id="vb"></g>`,
      `${reihe(taste('Regler auf kalt', 'gv1'), taste('Stecker ab', 'gv2'))}${wahl([['gut', 'Schaltet richtig'], ['tausch', 'Verkehrt herum']])}${wahl([['zu', 'Bleibt zu'], ['offen', 'Bleibt offen']])}`);
    const mal = () => {
      const s = (q, c) => L(q, O, 27) + L(q, GUMMI, 23) + L(q, c, 9);
      $('#vs').innerHTML = `${s('M-40 112H128', '#d9553c')}${s('M172 112H340', glut(T))}${box(118, 84, 64, 56, 8, 'url(#mAlu)')}${box(132, 46, 36, 42, 5, KUNST)}${L('M138 56h24M138 64h24', '#8d979b', 2)}<g transform="translate(150 ${dran ? 34 : 12})">${L('M-5 -10Q-14 -40 -60 -44M5 -10Q8 -36 -58 -52', '#c9a24a', 3)}${box(-15, -10, 30, 20, 4, NACHT)}</g>${dran ? '' : L('M143 46V38M157 46V38', '#dfe5e7', 3.500)}`;
      $('#vb').innerHTML = `${tx(236, 32, `Regler: ${kalt ? 'kalt' : 'heiß'}`, 16, kalt ? '#8fc4ea' : '#f0927e')}${tx(236, 54, dran ? 'Stecker dran' : 'Stecker ab', 15, HELL)}`;
    }; mal();
    const neu = () => { const a = auf(); if (zuvor !== null && a !== zuvor) { Ton.klack(); brumm(18); } zuvor = a; zeit = 0; mal(); }; neu();
    $('#gv1').onclick = () => { if (vorbei()) return; kalt = !kalt; $('#gv1').textContent = kalt ? 'Regler auf heiß' : 'Regler auf kalt'; Ton.raste(); neu(); };
    $('#gv2').onclick = () => { if (vorbei()) return; dran = !dran; $('#gv2').textContent = dran ? 'Stecker ab' : 'Stecker an'; Ton.klick(); neu(); };
    takt(svg, (dt) => { if (vorbei()) return false; const w = T; T += ((auf() ? 72 : 24) - T) * Math.min(1, dt * 1.7); zeig('vt', `${Math.round(T)} °C`); if (Math.round(w / 3) !== Math.round(T / 3)) mal(); zeit += dt; if (zeit > 1.1) gesehen.add(`${kalt ? 'k' : 'h'}${dran ? 1 : 0}`); return true; });
    waehlt((q) => { if (!gesehen.has('k1') || !gesehen.has('h1')) return falsch('Schau dir mit Stecker beide Stellungen vom Regler an, und warte kurz auf den Schlauch.'); if (!gesehen.has('k0') && !gesehen.has('h0')) return falsch('Und ohne Stecker? Zieh ihn einmal ab.'); if (q !== art) { f++; return falsch('Ohne Strom muss es offen sein. Mit Regler auf kalt muss es zu sein.'); }
      ende(f, { gut: 'Mit Strom zu, ohne Strom offen. So gehört es.', zu: 'Auch ohne Strom bleibt es zu. Die Feder schafft es nicht mehr.', offen: 'Es macht nicht zu, egal was man tut.', tausch: 'Es arbeitet tadellos, nur auf den falschen Befehl.' }[art]); });
  }

  // ---------- Prüfung: Leerlauf gegen Gas ----------
  const zifferblatt = (x, y, r) => `${disc(x, y, r + 4, '#1b2023')}${wieder(6, (i) => { const a = (-130 + i * 52) / 57.3; return L(`M${f1(x + Math.sin(a) * (r - 8))} ${f1(y - Math.cos(a) * (r - 8))}L${f1(x + Math.sin(a) * (r - 1))} ${f1(y - Math.cos(a) * (r - 1))}`, HELL, 2.5) + tx(f1(x + Math.sin(a) * (r - 18)), f1(y - Math.cos(a) * (r - 18) + 5), i, 14, HELL); })}${tx(x, y + r * .7, '× 1000', 11, '#aebab2')}`;
  function gasheizen(o) {
    const d = H.werte(o.j), art = d.l > 47 ? 'gleich' : d.gas - d.l > 12 ? 'gas' : 'nie'; let n = 800, T = d.l, gas = false, leer = 0, voll = 0, f = 0, tick = 0; const da = {};
    const svg = rahmen('gasheizen', { neu: 1, ...o, text: 'Halt das Gas auf rund 3000 Umdrehungen und lass dann wieder los. Warte jedes Mal, bis die Temperatur stehen bleibt.' },
      `${grundbild('#2b3134')}${zifferblatt(78, 104, 58)}<path id="gn" d="M-2 8L0 -46L2 8Z" fill="${ROT}"/>${disc(78, 104, 7, '#3f484c')}${duese(222, 92)}${anzeige('gt2', 222, 156, 92)}<g id="gd"></g>`, `${reihe(taste('Gas<small>halten</small>'))}${wahl([['gleich', 'Gleich warm'], ['gas', 'Nur mit Gas'], ['nie', 'Nie heiß']])}`);
    halten($('#gk'), () => { gas = !vorbei(); }, () => { gas = false; });
    const mal = () => { $('#gd').innerHTML = tx(222, 188, `Leerlauf ${da.l === undefined ? '?' : `${da.l}°`}   Gas ${da.g === undefined ? '?' : `${da.g}°`}`, 15, GELB); }; mal();
    takt(svg, (dt) => { if (vorbei()) return false; n += ((gas ? 3050 : 800) - n) * Math.min(1, dt * 3.2); const g = enge((n - 1000) / 1800, 0, 1), soll = d.l + (d.gas - d.l) * g; T += (soll - T) * Math.min(1, dt * 1.5); at('#gn', { transform: `translate(78 104) rotate(${f1(-130 + n / 1000 * 52)})` }); zeig('gt2', `${Math.round(T)} °C`); tick += dt; if (tick > (gas ? .07 : .15)) { tick = 0; Ton.surr(); }
      if (n < 950) { leer += dt; voll = 0; } else if (n > 2800) { voll += dt; leer = 0; } else { leer = 0; voll = 0; } if (leer > 2.2 && da.l === undefined) { da.l = d.l; Ton.klick(); mal(); } if (voll > 2.4 && da.g === undefined) { da.g = d.gas; Ton.klick(); mal(); sag(da.l === undefined ? 'Gemerkt. Jetzt lass los und warte.' : 'Beide Werte hast du. Was sagst du?', 'gut'); } else if (leer > 2.2 && da.g !== undefined && leer < 2.2 + dt * 1.5) sag('Beide Werte hast du. Was sagst du?', 'gut'); return true; });
    waehlt((q) => { if (da.l === undefined || da.g === undefined) return falsch(da.g === undefined ? 'Halt das Gas, bis die Temperatur nicht mehr steigt.' : 'Lass das Gas los und warte im Leerlauf.'); if (q !== art) { f++; return falsch(`Im Leerlauf ${d.l} Grad, mit Gas ${d.gas}. Was heißt das?`); }
      ende(f, { gleich: 'Dem Heizungskühler ist die Drehzahl egal. So soll es sein.', gas: 'Erst mit Gas schiebt die Pumpe das Wasser durch.', nie: 'Mehr Drehzahl hilft hier nicht.' }[art]); });
  }

  // ---------- Prüfung: Gluckern ----------
  function wasserohr(o) {
    const art = H.werte(o.j).gluck || 'gut', S = streifen('ws', 20, 176, 260); let gas = false, n = 800, tick = 0, blub = 0, f = 0, lang = 0, ruhig = 0, an = 0;
    const svg = rahmen('wasserohr', { neu: 1, ...o, text: 'Halt das Ohr ans Armaturenbrett. Gib mit der Taste ein paarmal Gas und achte auf alles, was nicht nach Motor klingt.' },
      `${grundbild('#5b5249')}<path d="M-40 20Q150 -2 340 20V132H-40Z" fill="#2b3134"/>${L('M-40 20Q150 -2 340 20', '#59646a', 2)}<path d="M150 46H292V118Q292 126 284 126H158Q150 126 150 118Z" fill="#3a4246" stroke="${O}" stroke-width="1.600"/>${box(206, 60, 34, 10, 4, NACHT)}<g id="wo"></g>${tx(20, 150, 'Was man hört', 13, '#e9ecdf', 'start')}${S.bild}`, `${reihe(taste('Gas<small>halten</small>'))}${wahl([['gut', 'Nur Motor'], ['luft', 'Gluckert mit Gas'], ['gas', 'Gluckert dauernd']])}`);
    $('#wo').innerHTML = `<g transform="translate(92 74)"><path d="M-22 26Q-30 -30 4 -32Q34 -32 32 -2Q30 16 14 22Q10 40 -4 40Q-16 40 -22 26Z" fill="#e2b08c" stroke="${O}" stroke-width="2"/><path d="M-10 8Q-14 -18 6 -18Q22 -16 18 0Q14 10 4 12Q2 26 -6 26" fill="none" stroke="#b07a58" stroke-width="3.500" stroke-linecap="round"/></g>`;
    halten($('#gk'), () => { if (!gas) an = 0; gas = !vorbei(); }, () => { gas = false; });
    takt(svg, (dt) => { if (vorbei()) return false; n += ((gas ? 3000 : 800) - n) * Math.min(1, dt * 3); tick += dt; if (gas) { lang += dt; an += dt; } else ruhig += dt; const nass = art === 'gas' || (art === 'luft' && gas && an < 2.6); blub += nass ? dt : 0;
      if (tick > .1) { tick = 0; if (nass && blub > .12 + Math.random() * .2) { blub = 0; Ton.blubb(); S.dazu(-(.3 + Math.random() * .7)); } else { if (Math.random() < .5) Ton.surr(); S.dazu(.12 + n / 3000 * .4 + Math.random() * .08); } } return true; });
    waehlt((q) => { if (lang < 2 || ruhig < 1.5) return falsch(lang < 2 ? 'Gib noch ein wenig Gas, zwei, drei Sekunden lang.' : 'Hör auch zu, wenn er nur vor sich hin läuft.'); if (q !== art) { f++; return falsch('Die runden Blasen im Streifen sind das Gluckern. Wann kommen sie?'); }
      ende(f, { gut: 'Nur Motor und Gebläse.', luft: 'Mit jedem Gasstoß wandert eine Luftblase durch.', gas: 'Das hört nicht auf. Da kommt dauernd neue Luft nach.' }[art]); });
  }

  // ---------- Prüfung: Ausgleichsbehälter ----------
  function behaelterblick(o) {
    const c = o.c, art = H.werte(o.j).pegel, beutel = H.silikat(c), farbe = { rost: '#7a4a22', koerner: '#a98882' }[art] || H.saft(c)[1], y = { tief: 158, blasen: 74 }[art] || 104; let p = [150, 206], an = false, f = 0, laeuft = 0, start = false; const licht = { stand: 0, boden: 0 };
    const boden = art === 'rost' ? P('M82 178Q100 164 128 172Q160 160 188 172Q210 166 218 178Z', '#4a2a12', 1) : art === 'koerner' ? wieder(26, (i) => `<circle cx="${84 + (i * 37) % 134}" cy="${176 - (i * 7) % 11}" r="2.600" fill="#fbfbf6" stroke="#8a7a74" stroke-width=".6"/>`) : '';
    const sack = beutel ? `${P(`M124 ${art === 'koerner' ? 122 : 116}H178L184 ${art === 'koerner' ? 160 : 164}Q150 ${art === 'koerner' ? 168 : 174} 118 ${art === 'koerner' ? 160 : 164}Z`, '#f4f1e6', 1.4)}${vf(126, 122, 50, 34, 8)}${art === 'koerner' ? L('M134 160L142 144L148 158L158 140L164 158', '#7a6a62', 3) : ''}` : '';
    const svg = rahmen('behaelterblick', { neu: 1, ...o, text: 'Der Motor ist kalt. Führ die Taschenlampe mit dem Finger über den Stand und über den Boden. Dann startest du den Motor und schaust noch einmal.' },
      `<defs><radialGradient id="bg1"><stop offset="0" stop-color="#000"/><stop offset=".6" stop-color="#000"/><stop offset="1" stop-color="#fff"/></radialGradient><mask id="bm"><rect x="-40" y="-20" width="380" height="280" fill="#fff"/><circle id="bc" r="62" fill="url(#bg1)"/></mask></defs>${grundbild(GRUND)}<path d="M72 56Q72 42 88 42H212Q228 42 228 56V172Q228 186 212 186H88Q72 186 72 172Z" fill="#eef1ea" stroke="${O}" stroke-width="2.500"/><path d="M76 ${y}H224V172Q224 182 212 182H88Q76 182 76 172Z" fill="${farbe}" opacity=".8"/>${sack}${boden}<g id="bb2"></g>${disc(150, 34, 22, '#2f6fa8')}${L('M76 84H100M76 134H100', '#c23a2d', 3)}${tx(106, 89, 'MAX', 14, '#7a1f16', 'start')}${tx(106, 139, 'MIN', 14, '#7a1f16', 'start')}<rect x="-40" y="-20" width="380" height="280" fill="#0a0d0e" opacity=".9" mask="url(#bm)" pointer-events="none"/>`,
      `${reihe(taste('Motor starten'))}${wahl([['gut', 'Alles gut'], ['tief', 'Zu wenig'], ['blasen', 'Blasen']])}${wahl([['rost', 'Braun, Schlamm'], ['koerner', 'Weiße Körner']])}`);
    at('#gk', { disabled: '' }); const mal = () => at('#bc', { cx: f1(p[0]), cy: f1(p[1] - 34) }); mal(); let blasen = [];
    finger(svg, { ab: (q) => { an = !vorbei(); p = q; mal(); }, zug: (q) => { if (an) { p = q; mal(); } }, auf: () => { an = false; } });
    $('#gk').onclick = () => { if (vorbei() || start) return; start = true; Ton.akku(); setTimeout(Ton.surr, 300); at('#gk', { disabled: '' }); sag('Der Motor läuft. Schau, ob sich im Wasser etwas tut.'); };
    takt(svg, (dt) => { if (vorbei()) return false; const q = [p[0], p[1] - 34]; if (Math.abs(q[1] - 110) < 40 && q[0] > 60 && q[0] < 240) licht.stand += dt; if (q[1] > 140 && q[1] < 200 && q[0] > 60 && q[0] < 240) licht.boden += dt; if (!start && licht.stand > .6 && licht.boden > .6 && $('#gk').hasAttribute('disabled')) { $('#gk').removeAttribute('disabled'); Ton.klick(); sag('Stand und Boden hast du gesehen. Jetzt den Motor starten.', 'gut'); }
      if (start) { laeuft += dt; if (art === 'blasen') { if (Math.random() < dt * 14) blasen.push([84 + Math.random() * 130, 178, 2 + Math.random() * 3]); if (Math.random() < dt * 4) Ton.blubb(); blasen = blasen.map(([x, h, r]) => [x + Math.random() - .5, h - dt * 46, r]).filter(([, h]) => h > y + 3); $('#bb2').innerHTML = blasen.map(([x, h, r]) => `<circle cx="${f1(x)}" cy="${f1(h)}" r="${f1(r)}" fill="#fff" fill-opacity=".5" stroke="#fff" stroke-width="1"/>`).join(''); } } return true; });
    waehlt((q) => { if (laeuft < 1.6) return falsch(start ? 'Schau noch einen Augenblick zu.' : 'Zuerst Stand und Boden anleuchten, dann den Motor starten.'); if (q !== art) { f++; return falsch('Leuchte noch einmal auf den Stand, auf den Boden und auf die Farbe.'); }
      ende(f, { gut: `Zwischen MIN und MAX, klar und ${H.saft(c)[0]}.`, tief: 'Da fehlt mehr als ein Liter.', rost: 'Rost und Dreck. Das sitzt auch dort, wo man nicht hinsieht.', koerner: 'Die Körner aus dem Säckchen sind überall.', blasen: 'Ein gesunder Motor macht keine Blasen im Kühlwasser.' }[art]); });
  }

  // ---------- Prüfung: Strom vom Zuheizer ----------
  function zuheizstufen(o) {
    const voll = H.werte(o.j).strom; let y = 178, an = false, f = 0, t = -1, A = 0, beide = 0, halt = 0; const stufe = () => (t < 0 || !voll ? 0 : t < 1.2 ? 0 : t < 2.8 ? 25 : t < 4.4 ? 50 : voll), um = () => (Math.abs(y - 78) < 13 ? 'rot' : Math.abs(y - 98) < 12 ? 'beide' : Math.abs(y - 118) < 13 ? 'braun' : '');
    const svg = rahmen('zuheizstufen', { neu: 1, ...o, text: 'Zieh die Stromzange um das rote Kabel, und zwar nur um dieses eine. Dann startest du den kalten Motor.' },
      `${grundbild(GRUND)}${L('M-40 78H340', O, 17)}${L('M-40 78H340', '#c23a2d', 13)}${L('M-40 118H340', O, 17)}${L('M-40 118H340', '#7a5232', 13)}${tx(8, 62, 'Plus', 14, HELL, 'start')}${tx(8, 146, 'Masse', 14, HELL, 'start')}<g id="zg"></g>${anzeige('za', 232, 30, 100)}`, `${reihe(taste('Motor kalt starten'))}${wahl([['drei', 'Drei Stufen'], ['null', 'Kein Strom']])}`);
    const mal = () => { $('#zg').innerHTML = `<g transform="translate(120 ${f1(y)})">${P('M-7 22L-5 58Q-5 66 2 66H22Q30 66 30 58L28 22Z', '#e0a42a')}${ring(10, 0, 25, 9, '#e0a42a')}${ring(10, 0, 30, 1.600, O)}${ring(10, 0, 20.500, 1.600, O)}${L('M10 -31V-19', O, 2.500)}${box(-1, 34, 24, 14, 3, '#182022')}</g>`; }; mal();
    finger(svg, { ab: ([px, py]) => { an = !vorbei() && nah([px, py], 130, y + 26, 62); }, zug: (q, w) => { if (!an || vorbei()) return; y = enge(y + w[1], 40, 182); mal(); }, auf: () => { if (!an || vorbei()) return; an = false; const u = um(); if (u === 'rot') { y = 78; mal(); Ton.klack(); sag('Nur das rote Kabel ist in der Zange.', 'gut'); } else if (u === 'beide') sag('Beide Kabel in der Zange: Hin und zurück heben sich auf, und sie zeigt null.', 'rot'); else if (u === 'braun') { y = 118; mal(); Ton.klack(); sag('Auch auf der Masse fließt derselbe Strom. Für heute aber bitte das rote.'); } } });
    $('#gk').onclick = () => { if (vorbei() || t >= 0) return; if (um() !== 'rot') { if (!beide++) f++; return falsch('Zuerst die Zange um das rote Kabel, und nur um dieses.'); } t = 0; Ton.akku(); at('#gk', { disabled: '' }); };
    takt(svg, (dt) => { if (vorbei()) return false; if (t >= 0) { const v = stufe(); t += dt; if (stufe() !== v) { Ton.klack(); sag(`Stufe ${stufe() / 25}: ${stufe()} Ampere.`, 'gut'); } if (!voll && t > 5 && halt === 0) { halt = 1; sag('Fünf Sekunden, und es tut sich nichts.'); } } A += ((um() === 'rot' ? stufe() : 0) - A) * Math.min(1, dt * 8); zeig('za', `${komma(A, 1)} A`); return true; });
    waehlt((q) => { if (t < 5) return falsch(t < 0 ? 'Zange ans rote Kabel, dann den Motor starten.' : 'Warte, ob noch eine Stufe dazukommt.'); if ((q === 'null') !== !voll) { f++; return falsch('Lies den Wert noch einmal ab.'); } ende(f, voll ? '75 Ampere, das ist rund ein Kilowatt Wärme.' : 'Kein einziges Ampere. Der heizt nichts.'); });
  }

  // ---------- Arbeit: Heizungskühler durchspülen ----------
  function gegenspuelen(o) {
    let s = 0, p = 0, an = false, f = 0, dreck = 1, zuviel = 0, tick = 0; const an2 = () => s === 1 || s === 3, STUTZEN = { rueck: 148, vor: 78 };
    const svg = rahmen('gegenspuelen', { titel: 'Heizungskühler durchspülen', text: 'Die Schläuche sind ab. Tipp auf den Stutzen, an den der Gartenschlauch zuerst gehört: gegen die Richtung, in der sonst das Wasser fließt.', ...o },
      `${grundbild(GRUND)}${balken}<rect x="60" y="28" width="30" height="190" fill="${mix(o.j.farbe || '#8d9aa3', '#10161a', .3)}" stroke="${O}" stroke-width="2"/>${box(174, 46, 46, 136, 6, '#c08a5a')}${wieder(12, (i) => L(`M179 ${56 + i * 10.6}H215`, '#7a4a28', 2))}${box(170, 38, 54, 14, 3, '#a5714a')}${box(170, 176, 54, 14, 3, '#a5714a')}<g id="gr"></g>${tx(197, 31, 'Heizungskühler', 13, HELL)}<g id="gu"></g>`, reihe(taste('Wasser auf<small>halten</small>')));
    at('#gk', { disabled: '' });
    const farbe = () => mix('#9fd0e4', '#6b4420', enge(dreck, 0, 1)), mal = () => {
      const rohr = (y, c) => L(`M90 ${y}H172`, O, 15) + L(`M90 ${y}H172`, '#aab4b8', 11) + (c ? L(`M90 ${y}H172`, c, 5) : ''), w = p > .15 && an2(), her = s === 1 ? STUTZEN.vor : STUTZEN.rueck, hin = s === 1 ? STUTZEN.rueck : STUTZEN.vor;
      $('#gr').innerHTML = `${rohr(78, w ? (s === 1 ? farbe() : '#9fd0e4') : '')}${rohr(148, w ? (s === 1 ? '#9fd0e4' : farbe()) : '')}${[78, 148].map((y, i) => L(`M60 ${y}H42`, O, 15) + L(`M60 ${y}H42`, '#aab4b8', 11) + `<path d="M-7 -6L7 0L-7 6Z" fill="${i ? H.KUEHL : H.HEISS}" stroke="${O}" transform="translate(130 ${y - 17}) rotate(${i ? 180 : 0})"/>`).join('')}${s === 0 || s === 2 ? [78, 148].map((y) => `<circle cx="42" cy="${y}" r="17" fill="${GELB}" opacity=".45"/>`).join('') : `${L(`M44 ${hin}H18Q-4 ${hin} -40 ${hin + 14}`, O, 16)}${L(`M44 ${hin}H18Q-4 ${hin} -40 ${hin + 14}`, '#5f8a4a', 12)}${w ? `<path d="M40 ${her}Q20 ${her + 4} 16 ${her + 34}" fill="none" stroke="${farbe()}" stroke-width="${f1(4 + p * 4)}" stroke-linecap="round"/>` : ''}`}`;
      const g = -110 + enge(p / 3, 0, 1) * 220; $('#gu').innerHTML = `${disc(264, 114, 31, '#f1f2ee')}${L('M240.500 122.600A25 25 0 0 1 278.900 94', GRUEN, 5)}${L('M278.900 94A25 25 0 0 1 287.500 122.600', ROT, 5)}<g transform="rotate(${f1(g)} 264 114)">${L('M264 120V94', O, 3)}</g>${disc(264, 114, 4, O)}${tx(264, 138, 'bar', 11, '#59646a')}`;
    }; mal();
    finger(svg, { ab: ([x, y]) => { if (vorbei() || an2() || x > 80) return; const k = Math.abs(y - 78) < 26 ? 'vor' : Math.abs(y - 148) < 26 ? 'rueck' : ''; if (!k) return; const recht = s === 0 ? 'rueck' : 'vor'; if (k !== recht) { f++; return falsch(s === 0 ? 'So drückst du den Dreck nur fester hinein. Der blaue Pfeil zeigt, wo das Wasser sonst herauskommt. Dort muss es jetzt hinein.' : 'Von dort hast du gerade gespült. Jetzt die andere Seite.'); } s++; dreck = s === 3 ? .35 : 1; p = 0; Ton.klack(); $('#gk').removeAttribute('disabled'); sag('Halt die Taste und lass immer wieder kurz los. Der Zeiger bleibt im Grünen, sonst reißen die Lötstellen.'); mal(); } });
    halten($('#gk'), () => { an = an2(); }, () => { an = false; });
    takt(svg, (dt) => { if (vorbei()) return false; p = enge(p + (an ? dt * 1.35 : -dt * 1.9), 0, 3); if (an2()) { if (p > 2.1) { zuviel += dt; if (zuviel > .35) { zuviel = -1; f++; Ton.nein(); sag('Zu viel Druck! Ab zwei Bar gehen die Lötstellen auf. Kurz loslassen.', 'rot'); } } else if (p > .5) { dreck -= dt * (p > 1 ? .24 : .12); zuviel = Math.min(0, zuviel + dt); tick += dt; if (tick > .1) { tick = 0; Ton.wisch(); } } fort(enge(((s === 3 ? 1 : 0) + 1 - enge(dreck / (s === 3 ? .35 : 1), 0, 1)) / 2, 0, 1)); if (dreck <= 0) { if (s === 1) { s = 2; an = false; p = 0; at('#gk', { disabled: '' }); Ton.klack(); sag('Aus Braun ist klar geworden. Jetzt noch einmal in der richtigen Richtung: Tipp auf den anderen Stutzen.', 'gut'); } else { ende(f, 'Es kommt klar heraus, und zwar auf beiden Seiten.'); return false; } } mal(); } return true; });
  }

  // ---------- Arbeit: Endanschläge anlernen ----------
  /** enden: Namen der beiden Enden, teil(w): eigenes Bild statt der Temperaturklappe, w = Stellung von 0 bis 1 */
  function endlagen(o) {
    const [A, E] = o.enden || ['kalt', 'heiß'], hin = (n) => `${o.enden ? 'Ganz' : 'Auf'} ${n} fahren`; let s = 0, w = .5, faehrt = 0, strom = 0, f = 0, block = 0, tick = 0; const ZIEL = [0, 1];
    const svg = rahmen('endlagen', { titel: 'Endanschläge anlernen', text: 'Fahr die Klappe ganz auf kalt. Steht sie an, springt der Strom hoch. Genau dann tippst du auf „Merken“.', ...o },
      `${grundbild('#24312b')}${P('M18 24H172V196H18Z', '#171c1f')}<g id="ek"></g>${tx(238, 44, 'Strom', 14, '#aebab2')}${anzeige('es', 238, 68, 92)}${tx(238, 104, 'Stellung', 14, '#aebab2')}${anzeige('ew', 238, 128, 92)}<g id="eh"></g>`, reihe(taste(hin(A), 'ge1', 'hell'), taste('Merken')));
    const mal = () => { $('#ek').innerHTML = o.teil ? o.teil(w) : `${L('M22 178V120M22 78V30', '#59646a', 3)}${box(104, 78, 40, 114, 4, '#c08a5a')}${wieder(9, (i) => L(`M108 ${88 + i * 11.600}H140`, '#7a4a28', 2))}${L('M94 116V194', '#59646a', 5)}<g transform="translate(94 76) rotate(${f1(w * 180)})">${box(-5, 0, 10, 40, 4, '#7f97a1')}</g>${disc(94, 76, 8, STAHL)}${tx(60, 44, 'heiß', 14, '#f0927e')}${tx(60, 116, 'kalt', 14, '#8fc4ea')}`; zeig('ew', `${Math.round(w * 100)} %`); $('#eh').innerHTML = [[A, s > 0], [E, s > 1]].map(([n, da], i) => tx(238, 162 + i * 20, `${da ? '✓' : '○'} Ende ${n}`, 15, da ? '#8fd08a' : '#aebab2')).join(''); }; mal();
    $('#ge1').onclick = () => { if (vorbei() || faehrt) return; faehrt = s === 0 ? -1 : 1; block = 0; Ton.klick(); };
    $('#gk').onclick = () => { if (vorbei()) return; if (!block) { f++; return falsch(faehrt ? 'Zu früh, sie ist noch unterwegs. Warte, bis der Strom hochspringt.' : 'Zuerst muss sie bis zum Anschlag fahren.'); } if (block > 1.6) { f++; faehrt = 0; block = 0; w = .5; mal(); return falsch('Zu spät, der Motor hat abgeschaltet. Noch einmal.'); } faehrt = 0; block = 0; s++; Ton.klack(); brumm(20); if (s > 1) { mal(); return ende(f, o.gut || 'Beide Enden sind gemerkt. Von jetzt an stimmt die Stellung.'); } $('#ge1').textContent = hin(E); sag('Ein Ende hat er. Jetzt das andere.', 'gut'); mal(); };
    takt(svg, (dt) => { if (vorbei()) return false; if (faehrt) { const z = ZIEL[s]; if (Math.abs(w - z) > .004) { w = faehrt < 0 ? Math.max(z, w - dt * .34) : Math.min(z, w + dt * .34); tick += dt; if (tick > .1) { tick = 0; Ton.surr(); } } else { if (!block) { Ton.knarz(); brumm(30); } block += dt; if (block > 2.2) { faehrt = 0; block = 0; f++; w = .5; falsch('Zu spät, der Motor hat sich abgeschaltet. Fahr noch einmal hin.'); } } mal(); } const soll = !faehrt ? 0 : block ? 780 : 160; strom += (soll - strom) * Math.min(1, dt * 14); zeig('es', `${Math.round(strom / 10) * 10} mA`); return true; });
  }

  // ---------- Arbeit: Seilzug einstellen ----------
  function zugklemme(o) {
    let zug = -rnd(24, 34), an = false, f = 0; const SOLL = 0; // Hülse in Pixeln: 0 = straff und die Klappe liegt noch an
    const svg = rahmen('zugklemme', { titel: 'Seilzug einstellen', text: 'Der Regler steht ganz auf kalt. Zieh die Hülle nach rechts, bis der Draht straff ist und die Klappe gerade noch anliegt. Dann schnapp die Klammer zu.', ...o },
      `${grundbild('#2b3134')}<g id="zk"></g>`, reihe(taste('Klammer zu')));
    const mal = () => {
      const lose = enge(-zug, 0, 40), hebt = enge(zug, 0, 30), w = hebt * 2.2;
      $('#zk').innerHTML = `${P('M176 92H292V206H176Z', '#171c1f')}${L('M206 150H288', '#59646a', 6)}${tx(250, 172, 'Anschlag', 13, '#aebab2')}<g transform="rotate(${f1(-w)} 206 138)">${box(206, 132, 74, 11, 4, '#7f97a1')}</g><g transform="rotate(${f1(-w)} 206 138)">${L('M206 138L186 88', '#d8b45a', 7)}${disc(186, 88, 6, STAHL)}</g>${disc(206, 138, 10, STAHL)}
        <path d="M44 88Q90 ${f1(88 + lose * 1.1)} ${f1(116 + zug)} 88" fill="none" stroke="#aab4b8" stroke-width="3"/>${L(`M${f1(116 + zug)} 88H${f1(150 + zug)}`, O, 17)}${L(`M${f1(116 + zug)} 88H${f1(150 + zug)}`, '#4a5458', 13)}<path d="M${f1(150 + zug)} 88Q${f1(168 + zug / 2)} ${f1(88 + lose * .7)} ${f1(186 - Math.sin(w / 57.3) * 50)} ${f1(88 + hebt * .3)}" fill="none" stroke="#dfe5e7" stroke-width="3"/>${box(122, 66, 18, 14, 3, '#c9a24a')}${box(122, 98, 18, 12, 3, '#c9a24a')}${disc(36, 88, 26, '#3f484c')}${L('M36 88L18 74', HELL, 5)}${tx(36, 134, 'kalt', 15, '#8fc4ea')}<path d="M${f1(120 + zug)} 122l14 0m-5 -5l6 5l-6 5" stroke="${GELB}" stroke-width="3" fill="none"/>`;
    }; mal();
    finger(svg, { ab: ([x, y]) => { an = !vorbei() && y > 50 && y < 140 && x > 60 && x < 200; }, zug: (p, d) => { if (!an || vorbei()) return; const war = zug; zug = enge(zug + d[0] * .5, -40, 24); if ((war < SOLL) !== (zug < SOLL)) { Ton.tack(.6); brumm(14); } else if (Math.random() < .15) Ton.raste(); mal(); }, auf: () => { an = false; } });
    $('#gk').onclick = () => { if (vorbei()) return; if (zug < -5) { f++; return falsch('Der Draht hängt noch durch. So geht am Regler das erste Stück ins Leere.'); } if (zug > 4) { f++; return falsch('Zu weit. Die Klappe hebt schon ab, und dann zieht es immer ein bisschen warm.'); } Ton.klack(); ende(f, 'Straff, und die Klappe liegt trotzdem an.'); };
  }

  // ---------- Arbeit: Löcher in der Klappe zukleben ----------
  function klappekleben(o) {
    const REIHEN = [70, 116, 162], fertig = new Set(); let schaum = 1, an = -1, x = 0, f = 0, schief = 0; const kruemel = Array.from({ length: 70 }, () => [54 + Math.random() * 192, 44 + Math.random() * 144, 3 + Math.random() * 4]);
    const svg = rahmen('klappekleben', { titel: 'Löcher in der Klappe zukleben', text: 'Wisch zuerst den alten Schaum weg. Auf Bröseln hält kein Klebeband.', ...o },
      `${grundbild('#171c1f')}${balken}${box(46, 34, 208, 162, 8, '#a9b3b7')}${REIHEN.map((y) => wieder(4, (i) => disc(80 + i * 47, y, 15, '#14181a', 1.6))).join('')}<g id="kk"></g><g id="kb"></g>`);
    const mal = () => { $('#kk').innerHTML = kruemel.map(([a, b, r]) => `<circle cx="${f1(a)}" cy="${f1(b)}" r="${f1(r)}" fill="#1b1f21" stroke="#4a5458" stroke-width=".8"/>`).join(''); $('#kb').innerHTML = REIHEN.map((y, i) => (fertig.has(i) || i === an ? `<rect x="54" y="${y - 19}" width="${fertig.has(i) ? 192 : f1(enge(x - 54, 0, 192))}" height="38" rx="2" fill="#dfe5e7" stroke="${O}" stroke-width="1.400"/>${L(`M60 ${y - 10}H${fertig.has(i) ? 240 : f1(enge(x - 6, 60, 240))}`, '#fff', 2.5)}` : schaum <= 0 ? `<circle cx="54" cy="${y}" r="13" fill="${GELB}" stroke="${O}" class="nz"/>` : '')).join(''); }; mal();
    finger(svg, {
      ab: (p) => { if (vorbei() || schaum > 0) return; const i = REIHEN.findIndex((y, k) => !fertig.has(k) && nah(p, 54, y, 30)); if (i >= 0) { an = i; x = 54; schief = 0; mal(); } else if (p[1] > 30) sag('Beginn links beim gelben Punkt.'); },
      zug: (p) => {
        if (vorbei()) return; if (schaum > 0) { const vor = kruemel.length; for (let i = kruemel.length - 1; i >= 0; i--) if (nah(p, kruemel[i][0], kruemel[i][1], 19)) kruemel.splice(i, 1); if (kruemel.length !== vor) { if (Math.random() < .5) Ton.wisch(); schaum = kruemel.length / 70; fort((1 - schaum) * .4); if (!kruemel.length) { schaum = 0; Ton.sauber(); sag('Blankes Blech. Jetzt Aluklebeband über jede Reihe, von links nach rechts in einem Zug.', 'gut'); } mal(); } return; }
        if (an < 0) return; if (Math.abs(p[1] - REIHEN[an]) > 17) schief++; if (p[0] > x) { x = Math.min(246, p[0]); if (Math.random() < .3) Ton.wisch(); mal(); }
      },
      auf: () => { if (vorbei() || an < 0) return; const i = an; an = -1; if (x < 236) { mal(); return sag('Der Streifen muss bis zum anderen Rand reichen.', 'rot'); } if (schief > 6) { f++; mal(); return falsch('Schief geklebt, ein Loch schaut noch heraus. Noch einmal, gerader.'); } fertig.add(i); Ton.klack(); fort(.4 + fertig.size * .2); mal(); if (fertig.size > 2) ende(f, 'Alle zwölf Löcher sind zu. Aluklebeband hält auch, wenn es heiß wird.'); },
    });
  }

  // ---------- Arbeit: auffüllen und entlüften ----------
  function blasenlos(o) {
    let heiss = false, luft = 1, stand = .3, fuellt = false, f = 0, drueckt = 0, blasen = [], tick = 0, gesagt = 0; const c = o.c, farbe = H.saft(c)[1], Y = (v) => 158 - v * 92, MAX = .78, MIN = .32;
    const svg = rahmen('blasenlos', { titel: 'Auffüllen und Luft hinauslassen', text: 'Der Deckel ist offen, der Motor läuft. Dreh zuerst die Heizung auf heiß: Tipp auf den Drehregler.', ...o },
      `${grundbild(GRUND)}${balken}<path d="M24 62Q24 50 38 50H112Q126 50 126 62V148Q126 160 112 160H38Q24 160 24 148Z" fill="#eef1ea" stroke="${O}" stroke-width="2.500"/><g id="bw"></g>${L(`M28 ${f1(Y(MAX))}H46M28 ${f1(Y(MIN))}H46`, '#c23a2d', 3)}${tx(50, f1(Y(MAX) + 5), 'MAX', 13, '#7a1f16', 'start')}${tx(50, f1(Y(MIN) + 5), 'MIN', 13, '#7a1f16', 'start')}<g id="bs"></g><g id="br"></g>`, reihe(taste('Nachfüllen<small>halten</small>', 'gf', 'hell'), taste('Deckel zu')));
    const mal = () => {
      const y = Y(stand); $('#bw').innerHTML = `<path d="M27 ${f1(y)}H123V148Q123 157 112 157H38Q27 157 27 148Z" fill="${farbe}" opacity=".78"/>${blasen.map(([x, h, r]) => `<circle cx="${f1(x)}" cy="${f1(h)}" r="${f1(r)}" fill="#fff" fill-opacity=".55" stroke="#fff"/>`).join('')}`;
      const e = drueckt > 0 ? 9 : 0, q = 'M126 138H170Q196 138 196 112V20'; $('#bs').innerHTML = `${L(q, O, 27)}${L(q, GUMMI, 23)}${L(q, '#4a5458', 3)}${e ? `<ellipse cx="196" cy="84" rx="9" ry="20" fill="#1b1f21" stroke="${O}"/>` : ''}<circle cx="196" cy="84" r="22" fill="${GELB}" opacity="${heiss && luft > 0 ? .3 : 0}" ${heiss && luft > 0 ? 'class="nz"' : ''}/>`;
      $('#br').innerHTML = `${tx(254, 78, 'Heizung', 14, HELL)}${L('M230 124A27 27 0 0 1 238 100', '#5b9bd0', 5)}${L('M270 100A27 27 0 0 1 278 124', '#d9553c', 5)}${disc(254, 118, 20, '#3f484c')}<g transform="rotate(${heiss ? 62 : -62} 254 118)">${L('M254 114V102', HELL, 4)}</g>${tx(254, 166, luft > 0 ? 'Luft ist noch drin' : 'Keine Blasen mehr', 13, luft > 0 ? '#f0c27e' : '#8fd08a')}`;
    }; mal();
    finger(svg, { ab: (p) => { if (vorbei()) return; if (nah(p, 254, 116, 36)) { heiss = !heiss; Ton.raste(); if (heiss && !gesagt) { gesagt = 1; sag('Jetzt fließt das Wasser auch durch den Heizungskühler. Drück den Schlauch immer wieder zusammen, das treibt die Blasen heraus.', 'gut'); } mal(); } else if (nah(p, 196, 84, 40)) { if (!heiss) { f++; return falsch('Zuerst die Heizung auf heiß. Sonst bleibt die Luft genau dort, wo sie stört.'); } drueckt = .22; Ton.wisch(); if (luft > 0 && stand > .12) { luft = Math.max(0, luft - .13); stand = Math.max(0, stand - .07); for (let i = 0; i < 5; i++) blasen.push([40 + Math.random() * 74, 152, 3 + Math.random() * 4]); Ton.blubb(); fort(1 - luft); if (luft === 0) sag('Es kommt keine Blase mehr. Füll bis MAX auf und schraub den Deckel zu.', 'gut'); } else if (luft > 0) sag('Der Behälter ist fast leer, so ziehst du neue Luft hinein. Füll nach.', 'rot'); mal(); } } });
    halten($('#gf'), () => { fuellt = !vorbei(); }, () => { fuellt = false; });
    $('#gk').onclick = () => { if (vorbei()) return; if (!heiss || luft > 0) { f++; return falsch(!heiss ? 'Die Heizung steht noch auf kalt.' : 'Es ist noch Luft drin. In zwei Tagen gluckert es wieder.'); } if (stand < MAX - .12) { f++; return falsch('Da fehlt noch etwas. Füll bis MAX auf.'); } if (stand > MAX + .09) { f++; stand = MAX; mal(); return falsch('Über MAX. Wenn es warm wird, drückt es das Wasser hinaus. Du saugst den Rest ab.'); } ende(f, 'Voll, ohne Blasen, und beide Heizungsschläuche sind heiß.'); };
    takt(svg, (dt) => { if (vorbei()) return false; let neu = false; if (fuellt && stand < 1) { stand = Math.min(1, stand + dt * .3); tick += dt; if (tick > .12) { tick = 0; Ton.blubb(); } neu = true; } if (drueckt > 0) { drueckt -= dt; neu = true; } if (blasen.length) { blasen = blasen.map(([x, h, r]) => [x, h - dt * 90, r]).filter(([, h]) => h > Y(stand) + 3); neu = true; } if (neu) mal(); return true; });
  }

  // ---------- Arbeit: Stecker von Ventil und Pumpe ----------
  function steckertausch(o) {
    const FARBEN = [['#7a5232', '#f2b632', 'braun und gelb'], ['#7a5232', '#5b9bd0', 'braun und blau'], ['#7a5232', '#6fa05c', 'braun und grün'], ['#7a5232', '#c23a2d', 'braun und rot']], i = Math.floor(Math.random() * 4), v = FARBEN[i], p = FARBEN[(i + 1 + Math.floor(Math.random() * 3)) % 4], dreh = Math.random() < .5, S = (dreh ? [['pumpe', p], ['ventil', v]] : [['ventil', v], ['pumpe', p]]).map(([wem, f], k) => ({ wem, f, x: 90 + k * 120, y: 182, da: '' })); let an = null, f = 0;
    const ORT = { ventil: [82, 74], pumpe: [218, 74] };
    const svg = rahmen('steckertausch', { titel: 'Stecker richtig anstecken', text: `Beide passen auf beides, nur die Farben sagen, wohin sie gehören. Laut Plan: am Ventil ${v[2]}, an der Pumpe ${p[2]}. Zieh jeden Stecker an seinen Platz.`, ...o },
      `${grundbild(GRUND)}${box(46, 34, 72, 44, 7, 'url(#mAlu)')}${box(58, 14, 48, 26, 5, KUNST)}${disc(218, 42, 28, KUNST)}${disc(218, 42, 15, '#59656a')}${tx(128, 48, 'Ventil', 16, HELL, 'start')}${tx(252, 48, 'Pumpe', 16, HELL, 'start')}<g id="st"></g>`);
    const mal = () => { $('#st').innerHTML = S.map((s) => `<g transform="translate(${f1(s.x)} ${f1(s.y)})">${L('M-6 8Q-8 30 -20 60', O, 6)}${L('M-6 8Q-8 30 -20 60', s.f[0], 4)}${L('M6 8Q8 32 2 60', O, 6)}${L('M6 8Q8 32 2 60', s.f[1], 4)}${box(-17, -13, 34, 24, 4, NACHT)}${L('M-8 -13V-18M8 -13V-18', '#dfe5e7', 3)}</g>`).join(''); }; mal();
    finger(svg, { ab: (q) => { if (vorbei()) return; an = S.filter((s) => !s.da).find((s) => nah(q, s.x, s.y + 8, 36)) || null; }, zug: (q, w) => { if (!an || vorbei()) return; an.x = enge(an.x + w[0], 10, 290); an.y = enge(an.y + w[1], 40, 200); mal(); }, auf: () => {
      if (!an || vorbei()) return; const s = an, wo = Object.keys(ORT).find((k) => nah([s.x, s.y], ORT[k][0], ORT[k][1], 42)); an = null; if (!wo) return; if (wo !== s.wem) { f++; s.x = s.wem === S[0].wem ? 90 : 210; s.y = 182; mal(); return falsch('Er rastet ein, aber die Farben stimmen nicht. Genau so ist der Fehler entstanden.'); } s.da = wo; [s.x, s.y] = [ORT[wo][0], ORT[wo][1] + 8]; Ton.klack(); brumm(18); mal(); if (S.every((x) => x.da)) ende(f, 'Jeder Stecker sitzt dort, wo der Plan ihn haben will.'); } });
  }

  Object.assign(Griff, { duesenmess, rohrmess, warmkurve, klappenohr, ventilstecker, gasheizen, wasserohr, behaelterblick, zuheizstufen, gegenspuelen, endlagen, zugklemme, klappekleben, blasenlos, steckertausch });
  Object.assign(GRIFFPLAN, {
    'luft.hschlauch': { tun: ['gegenspuelen', {}] }, 'luft.mischer': { tun: ['endlagen', {}] }, 'luft.mischzug': { tun: ['zugklemme', {}] }, 'luft.klappe': { tun: ['klappekleben', {}] }, 'luft.hventil': { tun: ['steckertausch', {}] },
    'kuehl.deckel': { ...GRIFFPLAN['kuehl.deckel'], tun: ['blasenlos', {}] },
  });
})();
