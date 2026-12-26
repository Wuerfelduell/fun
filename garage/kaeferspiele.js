/* Handspiele für den luftgekühlten Motor und die alten Achsen des Käfers.
   Motor: kontaktabstand, statisch, distanz (Keilriemen), schwimmer, thermobad, kerben (Startautomatik), endscheiben (Längsspiel), rohrdreh (Stößelschutzrohre), motorab, heizzug.
   Fahrwerk: vielzahn (Drehstab), fettpresse, rolle (Lenkgetriebe).
   kontaktabstand, statisch und distanz sind zugleich Prüfungen: Dann ist o.pid gesetzt, und der Wert kommt aus Kaefer.werte(j).
   Welches Teil am Käfer welches Spiel bekommt, steht am Ende in KAEFERPLAN. */
(() => {
  const { enge, brumm, takt, finger, halten, kreisen, rahmen, schluss, vorbei, sag, tx, taste, reihe, at, grundbild, balken, fort } = Griff, { box, disc, ring, P, L, rays } = Zeichne;
  const { $, O, GELB, GRUEN, NACHT, HELL, STAHL, GUSS, LOCH, rnd, f1, komma, zeig, wahl, waehlt, falsch } = Griff.helfer, ALU = 'url(#mAlu)', MESSING = '#c9a24a', BENZIN = '#d9b45a';
  const vz = () => (Math.random() < .5 ? -1 : 1), ende = (f, t) => schluss(Math.min(3, f), t);
  /** Runde Lupe, der Inhalt steht in einer Gruppe mit der Kennung id */
  const lupe = (id, x, y, r) => `<clipPath id="${id}k"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath>${disc(x, y, r + 5, '#2a2f32')}<circle cx="${x}" cy="${y}" r="${r}" fill="#e3e7dc"/><g clip-path="url(#${id}k)" id="${id}"></g>${ring(x, y, r - 2, 2, 'rgba(255,255,255,.5)')}`;

  // ---------- Kontaktabstand: Nocken auf die Spitze drehen, Lehre durchziehen ----------
  /** Grad bis zur nächsten der vier Nockenspitzen, -45 bis 45 */
  const zurSpitze = (w) => ((((w + 45) % 90) + 90) % 90) - 45;
  function kontaktabstand(o) {
    const pr = !!o.pid, K = pr ? Kaefer.werte(o.j) : { kontakt: '' }, X = 236, Y = 90, farbe = { krater: '#3a3f42', fett: '#a08a52', funken: '#6d7478' }[K.kontakt] || '#c6ced1';
    let g = pr ? K.spalt : Math.random() < .5 ? rnd(.12, .27) : rnd(.54, .7), w = rnd(18, 40) * vz(), blatt = pr ? .2 : .4, f = 0, tief = 0, zieht = 0, letzt = null;
    const svg = rahmen('kontaktabstand', { titel: 'Kontaktabstand einstellen', ...o,
      text: pr ? 'Mal Kreise, das dreht den Motor. Such die Nockenspitze, dort steht der Spalt am weitesten offen. Zieh dann verschieden dicke Blätter durch, bis eines leicht saugt.' : 'Mal Kreise, das dreht den Motor. Steht die Nockenspitze unter dem Hebel, stell den Spalt ein und zieh das Blatt mit 0,40 mm durch. Es soll leicht saugen.' },
      `${grundbild('#4d5654')}<g transform="translate(-54 -62) scale(.86)">${disc(168, 214, 130, '#59646a')}${disc(168, 214, 116, '#3c4549')}${disc(168, 214, 110, '#8b969b')}<g id="ka"></g></g>${lupe('kl', X, Y, 52)}${tx(X + 7, 172, '', 18, HELL, 'middle', 'id="kb"')}`,
      `${wahl(pr ? [['-', 'Dünneres Blatt'], ['+', 'Dickeres Blatt']] : [['-', 'Spalt enger'], ['+', 'Spalt weiter']])}${reihe(taste('Blatt durchziehen', 'gz', 'hell'), taste(pr ? 'Ablesen' : 'Festschrauben'))}`);
    const auf = () => g * enge(1 - (zurSpitze(w) / 27) ** 2, 0, 1), spitze = () => Math.abs(zurSpitze(w)) < 5;
    const mal = () => {
      const s = auf(), h = s * 32, b = blatt * 32, y = Y - 62 + tief * 122;
      $('#ka').innerHTML = `${Kaefer.kontakte(20 * s, farbe)}<g transform="translate(168 214) rotate(${f1(zurSpitze(w) - 22.6)})">${P('M-25 -25Q0 -32 25 -25Q32 0 25 25Q0 32 -25 25Q-32 0 -25 -25Z', STAHL)}</g>${disc(168, 214, 11, '#8b969b')}${disc(168, 214, 5, STAHL)}`;
      $('#kl').innerHTML = `${box(X - 70, Y - 9, 60, 18, 2, '#8b969b')}${box(X + 10, Y - 9, 60, 18, 2, MESSING)}<path d="M${f1(X - h - 22)} ${Y - 19}H${f1(X - h)}V${Y + 19}H${f1(X - h - 22)}Z" fill="${farbe}" stroke="${O}" stroke-width="1.6"/><path d="M${f1(X + h + 22)} ${Y - 19}H${f1(X + h)}V${Y + 19}H${f1(X + h + 22)}Z" fill="${farbe}" stroke="${O}" stroke-width="1.6"/>${K.kontakt === 'krater' ? `<path d="M${f1(X - h)} ${Y - 7}q7 7 0 14z" fill="${farbe}" stroke="${O}" stroke-width="1.4"/><path d="M${f1(X + h)} ${Y - 7}q7 7 0 14z" fill="${LOCH}"/>` : ''}${tief > 0 ? `<rect x="${f1(X - b)}" y="${f1(y - 120)}" width="${f1(b * 2)}" height="120" fill="#7fa3b5" stroke="${O}" stroke-width="1.2"/>` : ''}`;
      zeig('kb', `Blatt ${komma(blatt)} mm`);
    }; mal();
    takt(svg, (dt) => {
      if (vorbei()) return false; if (!zieht) return true; const s = auf(), eng = blatt > s + .035; tief += dt * 2.4 * zieht;
      if (zieht > 0 && tief >= (eng ? .34 : 1)) { zieht = -1; letzt = { passt: eng ? 'eng' : s > blatt + .035 ? 'weit' : 'ja', oben: spitze() }; (eng ? Ton.tack : Ton.wisch)(); sag({ eng: 'Es geht nicht hinein.', weit: 'Es fällt ohne Widerstand durch.', ja: 'Es saugt leicht. So fühlt es sich an, wenn der Spalt genau so breit ist wie das Blatt.' }[letzt.passt], letzt.passt === 'ja' ? 'gut' : ''); }
      if (zieht < 0 && tief <= 0) { zieht = 0; tief = 0; } mal(); return true;
    });
    const k = kreisen((d) => { w += d * .3; if (Math.random() < .06) Ton.raste(); mal(); });
    finger(svg, { ab: k.ab, zug: (p) => { if (!vorbei() && !zieht) k.zug(p); } });
    waehlt((q) => { const d = q === '+' ? 1 : -1; if (pr) blatt = enge(Math.round(blatt * 20 + d) / 20, .05, .8); else { g = enge(g + d * rnd(.028, .045), .03, .8); Ton.ratsche(); } letzt = null; mal(); });
    $('#gz').onclick = () => { if (!vorbei() && !zieht) zieht = 1; };
    $('#gk').onclick = () => {
      if (vorbei()) return; if (!letzt) return falsch('Du hast noch nichts durchgezogen.');
      if (pr) {
        if (!letzt.oben) { f++; return falsch('Der Hebel lag dabei neben der Spitze. Dort ist der Spalt kleiner als in Wahrheit.'); }
        if (letzt.passt !== 'ja' && !(g < .03 && blatt < .06)) return falsch('Dieses Blatt passt noch nicht.'); return ende(f, 'Gemessen, genau auf der Spitze.');
      }
      if (letzt.passt === 'ja' && (letzt.oben || Math.abs(g - .4) <= .036)) return ende(f, 'Das Blatt mit 0,40 mm saugt, genau auf der Nockenspitze. Jeder andere Abstand verschiebt auch den Zündzeitpunkt.');
      f++; falsch(`Auf der Nockenspitze sind es ${komma(g)} mm.${letzt.oben ? '' : ' Beim Messen lag der Hebel noch daneben.'}`);
    };
  }

  // ---------- Zündung mit der Prüflampe: Kerbe an die Fuge, dann den Verteiler drehen ----------
  /* A ist die Stellung der Kurbelwelle in Grad, 0 = oberer Totpunkt, davor negativ. Bei F öffnen die Kontakte, und die Lampe geht an.
     Rechts herum am Verteiler heißt später. Wer rückwärts dreht, hat das Spiel im Antrieb auf der falschen Seite, dann geht die Lampe zu spät aus. */
  function statisch(o) {
    const pr = !!o.pid, K = pr ? Kaefer.werte(o.j) : null, tot = pr && K.spalt < .03, X = 88, U = 262, R = 186, VX = 234, VY = 82, SPIEL = 2.4;
    let A = rnd(-38, -27), F = pr ? -K.zuend : -7.5 + rnd(5, 11) * vz(), rueck = false, links = true, war = false, f = 0, von = A, bis = A;
    const skala = pr ? Array.from({ length: 10 }, (_, i) => i * 5 - 10) : [];
    const svg = rahmen('statisch', { titel: 'Zündung mit der Prüflampe einstellen', ...o,
      text: pr ? 'Die Zündung ist an, die Lampe hängt am Kabel zu den Kontakten. Schieb die Riemenscheibe langsam nach rechts, bis sie angeht. Die Zahl an der Fuge sagt dir, wie viel Grad es noch bis zum oberen Totpunkt sind.' : 'Dreh die Riemenscheibe, bis die Kerbe 7,5° an der Fuge steht. Dann mal am Verteiler Kreise: rechts herum, bis die Lampe ausgeht, und langsam zurück, bis sie gerade wieder leuchtet.' },
      `${grundbild('#4d5654')}${P('M-10 20H86V68H-10ZM90 20H178V68H90Z', GUSS)}${L(`M${X} 20V70`, LOCH, 3)}${L(`M${X} 58V73`, GELB, 3)}<g id="sr">${disc(X, U, R, '#aab4b8')}${ring(X, U, R - 26, 9, '#59646a')}${disc(X, U, R - 40, '#8b969b')}${pr ? skala.map((q) => `<g transform="rotate(${q} ${X} ${U})">${L(`M${X} ${U - R + 1}v${q % 10 ? 7 : 11}`, O, q % 10 ? 1.4 : 2.2)}${q % 10 ? '' : tx(X, U - R + 25, String(Math.abs(q)), 13, O)}</g>`).join('') : [[0, 'OT'], [7.5, '7,5°']].map(([q, t]) => `<g transform="rotate(${q} ${X} ${U})">${P(`M${X - 4} ${U - R - 1}H${X + 4}L${X} ${U - R + 11}Z`, LOCH, 1)}${tx(X + (q ? 9 : -9), U - R + 26, t, 13, O)}</g>`).join('')}</g><path d="M176 0H310V222H176Z" fill="#3f4745"/>${L('M176 0V222', O, 2)}<g id="sv"></g><g id="sl"></g>`,
      pr ? wahl([['an', 'Hier geht sie an'], ['aus', 'Sie bleibt dunkel']]) : reihe(taste('Klemme festziehen')));
    const an = () => !tot && A >= F - (rueck ? SPIEL : 0);
    const mal = () => {
      at('#sr', { transform: `rotate(${f1(A)} ${X} ${U})` }); const l = an(); if (l !== war) { war = l; Ton.tack(.5); }
      $('#sv').innerHTML = `${box(VX - 22, VY + 40, 44, 16, 5, STAHL)}${disc(VX + 14, VY + 48, 5, '#59646a')}<g transform="rotate(${f1((F + 7.5) * 1.8)} ${VX} ${VY})">${box(VX + 36, VY - 15, 26, 30, 9, '#6b767a')}${disc(VX, VY, 44, '#59646a')}${disc(VX, VY, 36, '#8b969b')}${L(`M${VX} ${VY - 44}v11`, GELB, 4)}</g>${P(`M${VX - 7} ${VY - 9}L${VX - 3} ${VY - 33}H${VX + 3}L${VX + 7} ${VY - 9}Z`, '#5f4632')}${disc(VX, VY, 13, '#5f4632')}${disc(VX, VY, 5, STAHL)}`;
      $('#sl').innerHTML = `${L('M190 206Q190 184 202 180', '#c23a2d', 3)}${l ? disc(212, 176, 25, 'rgba(255,226,122,.35)', 0) : ''}${disc(212, 176, 14, l ? '#ffe27a' : '#59646a')}${L('M206 178l6 -7l6 7', l ? '#c9731c' : '#8b969b', 2)}${tx(232, 183, l ? 'leuchtet' : 'aus', 19, l ? '#ffe27a' : '#aebbb4', 'start')}`;
    }; mal();
    const k = kreisen((d) => { F = enge(F + d * .05, -30, 16); rueck = d > 0; mal(); });
    finger(svg, { ab: (p) => { links = pr || p[0] < 176; if (!links) k.ab(p); }, zug: (p, d) => { if (vorbei()) return; if (!links) return k.zug(p); if (!d[0]) return; A = enge(A + d[0] * .2, -40, 40); rueck = d[0] < 0; von = Math.min(von, A); bis = Math.max(bis, A); if (Math.random() < .05) Ton.raste(); mal(); } });
    if (pr) {
      waehlt((q) => {
        if (q === 'aus') { if (!tot) return falsch(an() ? 'Sie leuchtet doch.' : 'Das weißt du erst, wenn du weit über den oberen Totpunkt hinaus gedreht hast.'); return bis - von < 55 ? falsch('Das weißt du erst, wenn du weit über den oberen Totpunkt hinaus gedreht hast.') : ende(f, 'Egal wie weit, sie bleibt dunkel.'); }
        if (!an()) return falsch('Hier ist sie noch dunkel.'); if (rueck) { f++; return falsch('Rückwärts gedreht misst du das Spiel im Antrieb mit. Ein gutes Stück zurück und von dort langsam nach rechts.'); }
        if (A - F > 1.6) { f++; return falsch('Sie leuchtet schon länger. Ein Stück zurück und noch einmal langsam.'); } ende(f, 'Genau hier geht sie an.');
      }); return;
    }
    $('#gk').onclick = () => {
      if (vorbei()) return; if (Math.abs(F + 7.5) <= 1.3) return ende(f, 'Er zündet 7,5° vor dem oberen Totpunkt.');
      f++; falsch(`So zündet er ${komma(Math.abs(F), 1)}° ${F < 0 ? 'vor' : 'nach'} dem oberen Totpunkt.${Math.abs(A + 7.5) > 1.2 ? ' Die Kerbe steht neben der Fuge.' : rueck ? ' Beim Rechtsdrehen steckt das Spiel vom Antrieb mit drin.' : ''}`);
    };
  }

  // ---------- Keilriemen: Scheiben umlegen, mit dem Daumen prüfen ----------
  /* Die Riemenscheibe besteht aus zwei Hälften. Je mehr Scheiben dazwischen liegen, desto tiefer rutscht der Riemen in die Rille und desto lockerer wird er. */
  function distanz(o) {
    const pr = !!o.pid, da = pr ? Kaefer.werte(o.j).riemen : 0, ziel = Math.floor(rnd(3, 7)), GESAMT = 9, X = pr ? 118 : 74, streu = rnd(-.9, .9); let n = enge(ziel + (Math.random() < .5 ? 2 : 3) * vz(), 0, GESAMT), t = 0, druck = false, wert = null, lang = 0, f = 0;
    const svg = rahmen('distanz', { titel: 'Riemen spannen', ...o,
      text: pr ? 'Drück mit dem Finger in der Mitte auf den Riemen und halt, bis er nicht mehr nachgibt.' : 'Die Scheibe hat zwei Hälften. Leg dünne Scheiben hinein oder heraus und drück dann mit dem Finger auf den Riemen. Er soll 11 bis 15 mm nachgeben.' },
      `${grundbild('#4d5654')}<g id="dl"></g><g id="dr"></g>${tx(pr ? 236 : 236, pr ? 112 : 200, '', 26, HELL, 'middle', 'id="dm"')}`,
      pr ? '' : `${wahl([['-', 'Scheibe heraus'], ['+', 'Scheibe hinein']])}${reihe(taste('Mutter festziehen'))}`);
    const soll = () => (pr ? da : Math.max(3, 13 + (n - ziel) * 4 + streu));
    const mal = () => {
      const r = pr ? 21 : 27 - n * 1.1, m = X + (r + 38) / 2, q = m - t * 1.3, y = 114, riemen = !pr || da;
      $('#dl').innerHTML = `${disc(X, 176, 42, STAHL)}${disc(X, 176, 12, '#59646a')}${rays(X, 176, 4, () => '<circle cy="-25" r="7" fill="#59646a"/>')}${disc(X, 54, r + 5, STAHL)}${disc(X, 54, 9, '#59646a')}${riemen ? L(`M${f1(X - r)} 54A${f1(r)} ${f1(r)} 0 0 1 ${f1(X + r)} 54L${f1(q)} ${y}L${X + 38} 176A38 38 0 0 1 ${X - 38} 176Z`, '#1b1f21', 10) + L(`M${f1(X - r)} 54A${f1(r)} ${f1(r)} 0 0 1 ${f1(X + r)} 54L${f1(q)} ${y}L${X + 38} 176A38 38 0 0 1 ${X - 38} 176Z`, '#3a4246', 4) : L(`M${X - 40} 214q14 -12 26 -2`, '#1b1f21', 9) + L(`M${X + 20} 212q10 -14 30 -6`, '#1b1f21', 9)}${P(`M${f1(q + 5)} ${y}q0 -13 13 -13h30v26h-30q-13 0 -13 -13Z`, '#c98a3a')}${L(`M${f1(q + 24)} ${y - 12}v24`, O, 1.6, .5)}`;
      if (!pr) {
        const xi = 204, d = n * 2.2, xo = xi + d, xa = xo + 17, oben = 76 - (29 - 2.9 * n), lage = (x, k) => Array.from({ length: k }, (_, i) => `<rect x="${f1(x + i * 2.2)}" y="74" width="1.5" height="36" fill="#e6c25a"/>`).join(''), halb = (x, s) => P(`M${x} 78L${x - s * 11} 40H${x - s * 17}V144H${x - s * 11}L${x} 106Z`, STAHL);
        $('#dr').innerHTML = `${box(180, 86, 106, 12, 3, '#8b969b')}${halb(xi, 1)}${halb(xo, -1)}${P(`M${f1(xi - 1 - (78 - oben) * .28)} ${f1(oben)}H${f1(xo + 1 + (78 - oben) * .28)}L${f1(xo + 1)} ${f1(oben + 13)}H${f1(xi - 1)}Z`, '#2a2f32')}${lage(xi + .4, n)}${lage(xa + .4, GESAMT - n)}${box(xi + 17 + GESAMT * 2.2, 74, 14, 36, 3, STAHL)}${tx(232, 24, `${n} dazwischen, ${GESAMT - n} außen`, 15, '#aebbb4')}`;
      }
      zeig('dm', wert === null ? '? mm' : `${Math.round(wert)} mm`);
    }; mal();
    takt(svg, (dt) => {
      if (vorbei()) return false; const z = druck ? soll() : 0, alt = t; t = t < z ? Math.min(z, t + dt * 42) : Math.max(z, t - dt * 90); if (t !== alt) mal();
      if (druck && t === z) { if (wert === null) { wert = z; Ton.tack(.5); brumm(15); mal(); } lang += dt; if (pr && lang > .45) ende(0, da ? 'Weiter geht es nicht.' : 'Dein Finger drückt ins Leere.'); } return true;
    });
    finger(svg, { ab: (p) => { if (vorbei() || (!pr && p[0] > 176)) return; druck = true; lang = 0; }, auf: () => { druck = false; } });
    if (pr) return;
    waehlt((q) => { const neu = enge(n + (q === '+' ? 1 : -1), 0, GESAMT); if (neu === n) return; n = neu; wert = null; Ton.klick(); mal(); });
    $('#gk').onclick = () => {
      if (vorbei()) return; if (wert === null) return falsch('Du hast den Riemen noch nicht gedrückt.');
      if (wert > 15.4) { f++; return falsch('Zu locker. Er rutscht, das Lüfterrad dreht zu langsam, und der Motor wird heiß.'); } if (wert < 10.6) { f++; return falsch('Zu stramm. Das halten die Lager der Lichtmaschine nicht lang aus.'); }
      ende(f, 'Gut gespannt. Die übrigen Scheiben liegen außen unter der Mutter, dort gehen sie nicht verloren.');
    };
  }

  // ---------- Benzinstand: Dichtscheiben unter das Nadelventil legen, mit dem Tiefenmaß messen ----------
  function schwimmer(o) {
    const DICK = { a: .5, b: 1, c: 1.5 }, ziel = [.5, 1, 1.5, 2, 2.5][Math.floor(rnd(0, 5))], streu = rnd(-.5, .5), an = { a: ziel >= 1.5, b: false, c: ziel < 1.5 }, PX = 3.7, RAND = 66;
    const dicke = () => Object.keys(DICK).reduce((s, k) => s + (an[k] ? DICK[k] : 0), 0), soll = () => 19.5 + (dicke() - ziel) * 4 + streu; let stand = soll(), will = stand, stab = 2, wert = null, frisch = true, f = 0;
    const svg = rahmen('schwimmer', { titel: 'Benzinstand einstellen', ...o, text: 'Zieh den Stab vom Tiefenmaß nach unten, bis er das Benzin berührt. 19 bis 20 mm unter dem Rand sind richtig. Je dicker die Scheiben unter dem Nadelventil, desto früher macht es zu.' },
      `${grundbild('#b9bfba')}${P(`M28 ${RAND}H44V196H176V${RAND}H192V212H28Z`, '#a9b3b7')}<g id="sb"></g><g id="sn"></g>${tx(250, 200, '', 26, '#1f2a26', 'middle', 'id="sw"')}`,
      `${wahl([['a', '0,5 mm'], ['b', '1,0 mm'], ['c', '1,5 mm']])}${reihe(taste('Becken füllen', 'gf', 'hell'), taste('Deckel drauf'))}`);
    const mal = () => {
      const y = RAND + stand * PX, da = Math.min(stab, stand);
      $('#sb').innerHTML = `<path d="M45 ${f1(y)}H175V195H45Z" fill="${BENZIN}" fill-opacity=".62"/>${L(`M45 ${f1(y)}H175`, '#a8813a', 2)}${box(112, f1(y - 15), 54, 28, 11, '#efe6cc')}${box(56, RAND - 22, 58, 14, 4, STAHL)}${box(44, RAND - 8, 82, 8, 2, STAHL)}${L(`M84 ${RAND - 40}V${f1(RAND + da * PX)}`, O, 6)}${L(`M84 ${RAND - 40}V${f1(RAND + da * PX)}`, '#dfe5e7', 3.4)}${disc(84, RAND - 40, 7, GELB)}`;
      let h = ''; let q = 62; ['a', 'b', 'c'].forEach((k) => { if (an[k]) { h += box(226, q, 48, DICK[k] * 10, 1, MESSING); q += DICK[k] * 10; } });
      $('#sn').innerHTML = `${box(206, 44, 88, 18, 3, '#a9b3b7')}${h}${box(234, q, 32, 26, 3, STAHL)}${P(`M242 ${q + 26}h16l-4 17h-8z`, '#8b969b')}${box(241, 62, 18, q - 62, 0, STAHL)}`;
      document.querySelectorAll('.gangwahl [data-r]').forEach((b) => { b.className = `knopf ${an[b.dataset.r] ? 'gelb' : 'hell'}`; }); zeig('sw', wert === null ? '? mm' : `${komma(wert, 1)} mm`);
    }; mal();
    takt(svg, (dt) => { if (vorbei()) return false; if (Math.abs(will - stand) > .02) { stand += enge(will - stand, -dt * 14, dt * 14); mal(); } return true; });
    finger(svg, { zug: (p, d) => { if (vorbei()) return; stab = enge(stab + d[1] / PX, 0, 34); if (stab >= stand) { stab = stand; if (wert === null) { wert = stand; Ton.plopp(); brumm(15); } } mal(); } });
    waehlt((k) => { an[k] = !an[k]; frisch = false; wert = null; stab = Math.min(stab, 2); Ton.klick(); mal(); });
    $('#gf').onclick = () => { if (vorbei()) return; if (!dicke()) return falsch('Ohne Scheibe rinnt es am Gewinde vorbei.'); will = soll(); frisch = true; wert = null; stab = 2; Ton.blubb(); mal(); };
    $('#gk').onclick = () => {
      if (vorbei()) return; if (!frisch) return falsch('Mit den neuen Scheiben ist das Becken noch gar nicht gefüllt worden.'); if (wert === null) return falsch('Du hast noch nicht gemessen.');
      if (wert < 18.5) { f++; return falsch('Der Stand ist zu hoch. In jeder Kurve schwappt Benzin über, und er läuft zu fett.'); } if (wert > 20.5) { f++; return falsch('Der Stand ist zu niedrig. Beim Vollgas geht ihm der Sprit aus.'); }
      ende(f, 'Der Stand passt. Die Nadel macht genau rechtzeitig zu.');
    };
  }

  // ---------- Thermostat im Wasserbad: langsam erwärmen und die Länge vom Balg ablesen ----------
  function thermobad(o) {
    const lang = (t) => (t < 55 ? 35 : t < 66 ? 35 + (t - 55) : Math.min(55, 46 + (t - 66) * .4)), U = 176, PX = 2; let t = 24, glut = 0, an = false, gut = 0, f = 0, zu = 0;
    const svg = rahmen('thermobad', { titel: 'Thermostat im Wasserbad prüfen', ...o, text: 'Zwischen 65 und 70 °C soll der Balg 46 mm lang sein. Halt die Taste, um zu heizen. Die Platte glüht nach, also lass früh genug los.' },
      `${grundbild('#b9bfba')}${balken}${box(38, 186, 170, 12, 3, '#2a2f32')}<g id="tp"></g>${P('M52 80H62V178H186V80H196V188H52Z', STAHL)}<path d="M63 96H185V177H63Z" fill="#a9cfdc" opacity=".75"/><g id="tb"></g>${box(238, 34, 22, 150, 11, '#f8f9f4')}<rect x="244" y="${184 - 70 * 1.6}" width="10" height="${5 * 1.6}" fill="${GRUEN}"/><rect id="tq" x="246" width="6" fill="#c23a2d"/>${disc(249, 186, 13, '#c23a2d')}${tx(272, 184 - 70 * 1.6 + 2, '70', 13, '#1f2a26', 'start')}${tx(272, 184 - 65 * 1.6 + 8, '65', 13, '#1f2a26', 'start')}${tx(249, 214, '', 17, '#1f2a26', 'middle', 'id="tt"')}`,
      reihe(taste('Halten zum Heizen')));
    const mal = () => {
      const l = lang(t), h = l * PX - 10, y = U - l * PX;
      $('#tp').innerHTML = `<rect x="48" y="181" width="150" height="7" rx="3" fill="#ff7a3c" opacity="${f1(glut)}"/>`;
      $('#tb').innerHTML = `${box(98, U - 8, 44, 8, 2, MESSING)}${Array.from({ length: 6 }, (_, i) => `<ellipse cx="120" cy="${f1(U - 8 - (i + .5) * h / 6)}" rx="25" ry="${f1(h / 12 + 1.5)}" fill="#d9b45a" stroke="${O}" stroke-width="1.6"/>`).join('')}${box(100, f1(y - 6), 40, 8, 2, MESSING)}${L(`M152 ${U}V${U - 60 * PX}`, O, 1.6)}${[35, 46, 55].map((m) => L(`M148 ${U - m * PX}H158`, m === 46 ? '#c23a2d' : O, m === 46 ? 3 : 1.6) + tx(162, U - m * PX + 5, String(m), 14, m === 46 ? '#a02a20' : '#1f2a26', 'start')).join('')}`;
      at('#tq', { y: f1(184 - t * 1.6), height: f1(t * 1.6) }); zeig('tt', `${Math.round(t)} °C`);
    }; mal();
    halten($('#gk'), () => { an = true; }, () => { an = false; });
    takt(svg, (dt) => {
      if (vorbei()) return false; glut = enge(glut + (an ? 1.5 : -1.1) * dt, 0, 1); t = enge(t + (glut * 17 - 1.6) * dt, 20, 98); zu -= dt; if (t >= 65 && t <= 70) { gut += dt; fort(gut / 1.6); } mal();
      if (t > 84 && zu <= 0) { zu = 6; f++; falsch('Fast am Kochen. So heiß wird er im Motor nie, und die Lötstellen vom Balg leiden. Abkühlen lassen.'); }
      if (gut >= 1.6) { ende(f, `Bei ${Math.round(t)} °C ist er ${Math.round(lang(t))} mm lang. So zieht er die Klappen ganz auf.`); return false; } return true;
    });
  }

  // ---------- Startautomatik: Feder einhängen, Deckel auf die Marke drehen ----------
  function kerben(o) {
    const X = 104, Y = 118, SPIRALE = Array.from({ length: 61 }, (_, i) => `${i ? 'L' : 'M'}${f1(X + (5 + i * .35) * Math.sin(i * .31))} ${f1(Y - (5 + i * .35) * Math.cos(i * .31))}`).join(''); let w = rnd(-76, -56), ein = false, zieh = null, f = 0;
    const svg = rahmen('kerben', { titel: 'Startautomatik einstellen', ...o, text: 'Zieh das Ende der Feder auf den gelben Zapfen vom Hebel. Dann mal Kreise und dreh den Deckel, bis seine Kerbe auf der mittleren Marke steht. Bei 20 °C soll die Starterklappe gerade zugehen.' },
      `${grundbild('#4d5654')}${disc(X, Y, 86, ALU)}${disc(X, Y, 78, '#59646a')}${[-14, 0, 14].map((q) => `<g transform="rotate(${q} ${X} ${Y})">${L(`M${X} ${Y - 87}v9`, q ? O : GELB, q ? 2.4 : 4)}</g>`).join('')}<g id="kd"></g>${P('M210 30H222V200H210ZM282 30H294V200H282Z', '#a9b3b7')}<rect x="222" y="30" width="60" height="170" fill="#e3e7dc"/><g id="kk"></g>${tx(252, 214, '', 16, HELL, 'middle', 'id="kt"')}`,
      reihe(taste('Festschrauben')));
    /** 1 = zu. Je weiter der Deckel nach rechts, desto fester drückt die Feder die Klappe zu */
    const zu = () => (ein ? enge(1 + w / 40, 0, 1) : 0), zapfen = [X + 58, Y + 12];
    const mal = () => {
      const q = zieh || (ein ? zapfen : [X + 30 * Math.cos((w + 60) / 57.3), Y + 30 * Math.sin((w + 60) / 57.3)]);
      $('#kd').innerHTML = `<g transform="rotate(${f1(w)} ${X} ${Y})">${disc(X, Y, 70, NACHT)}${disc(X, Y, 62, '#3a4246')}${P(`M${X - 4} ${Y - 74}H${X + 4}L${X} ${Y - 62}Z`, GELB, 1)}</g>${L(SPIRALE, O, 5.6)}${L(SPIRALE, MESSING, 3.2)}${disc(X, Y, 5, STAHL)}${[[O, 5.6], [MESSING, 3.2]].map(([z, b]) => L(`M${f1(X + 26 * Math.sin(18.6))} ${f1(Y - 26 * Math.cos(18.6))}Q${X + 34} ${Y - 30} ${f1(q[0])} ${f1(q[1])}`, z, b)).join('')}${ein ? '' : `<circle cx="${zapfen[0]}" cy="${zapfen[1]}" r="8" fill="${GELB}" stroke="${O}" stroke-width="2"/>`}<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="${ein ? 6 : 9}" fill="${MESSING}" stroke="${O}" stroke-width="2" ${ein ? '' : 'class="nz"'}/>`;
      $('#kk').innerHTML = `<g transform="rotate(${f1(-78 * (1 - zu()))} 252 100)">${box(224, 97, 56, 6, 2, '#c9a86a')}</g>${disc(252, 100, 5, STAHL)}`; zeig('kt', !ein ? 'Klappe offen' : zu() >= 1 ? 'Klappe zu' : zu() > .1 ? 'halb offen' : 'Klappe offen');
    }; mal();
    const k = kreisen((d) => { w = enge(w + d * .22, -90, 60); if (Math.random() < .06) Ton.raste(); mal(); });
    finger(svg, { ab: (p) => { if (vorbei()) return; if (!ein) { zieh = p; mal(); return; } k.ab(p); }, zug: (p) => { if (vorbei()) return; if (!ein) { zieh = p; if (Math.hypot(p[0] - zapfen[0], p[1] - zapfen[1]) < 12) { ein = true; zieh = null; Ton.klick(); brumm(20); sag('Eingehängt.', 'gut'); k.ab(p); } mal(); return; } k.zug(p); }, auf: () => { zieh = null; mal(); } });
    $('#gk').onclick = () => {
      if (vorbei()) return; if (!ein) return falsch('Die Feder hängt noch in der Luft. So bewegt sie gar nichts.');
      if (w < -4) { f++; return falsch('Die Kerbe steht vor der Marke. Kalt bleibt die Klappe einen Spalt offen, und er springt schlecht an.'); } if (w > 4) { f++; return falsch('Die Kerbe steht hinter der Marke. Die Klappe geht zu spät auf, und er raucht schwarz.'); }
      ende(f, 'Kerbe auf Marke. Die Klappe liegt gerade zu und geht warm von selbst auf.');
    };
  }

  // ---------- Längsspiel der Kurbelwelle: messen, dritte Anlaufscheibe aussuchen ----------
  function endscheiben(o) {
    const LAGER = [.24, .3, .32, .34, .36, .38], ziel = LAGER[Math.floor(rnd(0, 6))], ganz = ziel + rnd(.09, .112), UX = 232, UY = 82; let dritte = 0, v = 0, lo = 1, hi = 0, wert = null, f = 0;
    const svg = rahmen('endscheiben', { titel: 'Längsspiel einstellen', ...o, text: 'Hinter dem Schwungrad liegen drei Scheiben. Bau es zuerst mit zweien ein, schieb es mit dem Finger hin und her und lies ab. Die dritte soll so dick sein, dass 0,07 bis 0,13 mm Spiel bleiben.' },
      `${grundbild('#4d5654')}${P('M-10 34H56V196H-10Z', GUSS)}${box(56, 96, 24, 40, 2, '#8b969b')}<g id="er"></g>${Griff.messuhr(UX, UY, 50, 'ez')}${tx(UX, 164, '', 25, HELL, 'middle', 'id="em"')}${tx(UX, 190, '', 15, '#aebbb4', 'middle', 'id="es"')}`,
      `${wahl(LAGER.slice(0, 3).map((q) => [q, komma(q)]))}${wahl(LAGER.slice(3).map((q) => [q, komma(q)]))}${reihe(taste('Mit 343 Nm festziehen'))}`);
    const spiel = () => Math.max(0, ganz - dritte);
    const mal = () => {
      const x = 80 + v * spiel() * 60, n = dritte ? 3 : 2;
      $('#er').innerHTML = `${Array.from({ length: n }, (_, i) => `<rect x="${f1(58 + i * 6)}" y="84" width="4" height="64" fill="${['#e6c25a', '#c9a24a', '#ffe9a6'][i]}" stroke="${O}" stroke-width="1"/>`).join('')}${P(`M${f1(x)} 88H${f1(x + 16)}V30H${f1(x + 42)}V202H${f1(x + 16)}V144H${f1(x)}Z`, STAHL)}${L(`M${f1(x + 42)} 34V198`, LOCH, 5)}${Array.from({ length: 13 }, (_, i) => L(`M${f1(x + 39)} ${40 + i * 12.4}h7`, O, 2)).join('')}${box(f1(x + 42), 102, 14, 28, 3, '#8b969b')}${L(`M${f1(x + 46)} 60H${UX - 50}`, '#c6ced1', 4)}`;
      Griff.uhrzeiger('ez', UX, UY, v * spiel()); zeig('em', wert === null ? '? mm' : `${komma(wert)} mm`, wert !== null && dritte && wert >= .07 && wert <= .131 ? GRUEN : HELL); zeig('es', dritte ? `dritte Scheibe ${komma(dritte)}` : 'noch zwei Scheiben');
      document.querySelectorAll('.gangwahl [data-r]').forEach((b) => { b.className = `knopf ${+b.dataset.r === dritte ? 'gelb' : 'hell'}`; });
    }; mal();
    finger(svg, { ab: () => { lo = v; hi = v; }, zug: (p, d) => { if (vorbei()) return; const alt = v; v = enge(v + d[0] / 46, 0, 1); if (spiel() < .005) { if (wert === null) { wert = 0; sag('Es rührt sich nicht.'); } } else { if (v !== alt && (v === 0 || v === 1)) { Ton.tack(.8); brumm(12); } lo = Math.min(lo, v); hi = Math.max(hi, v); if (wert === null && lo === 0 && hi === 1) { wert = spiel(); sag('Von Anschlag zu Anschlag gemessen.', 'gut'); } } mal(); } });
    waehlt((q) => { dritte = +q === dritte ? 0 : +q; wert = null; v = 0; Ton.klick(); mal(); });
    $('#gk').onclick = () => {
      if (vorbei()) return; if (!dritte) return falsch('Da fehlt noch die dritte Scheibe.'); const s = spiel();
      if (s < .068) { f++; return falsch('Zu wenig Spiel. Wird der Motor warm, klemmt die Kurbelwelle und frisst sich fest.'); } if (s > .132) { f++; return falsch(`Zu viel Spiel${wert === null ? '' : `, ${komma(s)} mm`}. Sie wandert bei jedem Kuppeln hin und her und schlägt das Lager aus.`); }
      ende(f, `Mit ${komma(dritte)} mm bleiben ${komma(s)} mm Spiel.`);
    };
  }

  // ---------- Stößelschutzrohre: jede Naht nach oben drehen ----------
  function rohrdreh(o) {
    const YS = [48, 92, 136, 180], RO = 14, w = YS.map(() => rnd(70, 290)), fest = YS.map(() => false); let akt = -1;
    const svg = rahmen('rohrdreh', { titel: 'Stößelschutzrohre einsetzen', ...o, text: 'Vier Rohre, jedes hat eine Naht. Sie gehört nach oben, denn unten steht das Öl. Dreh jedes Rohr mit dem Finger auf und ab, bis die Naht ganz oben liegt.' },
      `${grundbild('#4d5654')}${P('M-30 16H52V210H-30Z', ALU)}${Array.from({ length: 6 }, (_, i) => L(`M-30 ${34 + i * 32}H40`, O, 1.4, .3)).join('')}${P('M248 16H330V210H248Z', GUSS)}<g id="ro"></g>`);
    const mal = () => { $('#ro').innerHTML = YS.map((y, i) => { const q = w[i] / 57.3, s = Math.sin(q) >= -.12, yn = y - RO * Math.cos(q); return `${box(48, y - RO, 204, RO * 2, 5, STAHL)}${[0, 1, 2, 3].map((n) => box(58 + n * 9, y - RO - 3, 6, RO * 2 + 6, 2, '#aab4b8') + box(208 + n * 9, y - RO - 3, 6, RO * 2 + 6, 2, '#aab4b8')).join('')}${box(44, y - RO - 2, 9, RO * 2 + 4, 3, '#c23a2d')}${box(247, y - RO - 2, 9, RO * 2 + 4, 3, '#c23a2d')}${s ? L(`M98 ${f1(yn)}H204`, '#2c3336', 4) + L(`M98 ${f1(yn)}H204`, '#8a5a2c', 1.8) : ''}${fest[i] ? disc(150, y, 9, GRUEN) + L(`M145 ${y}l4 4l7 -8`, O, 2.6) : ''}`; }).join(''); }; mal();
    finger(svg, { ab: (p) => { if (vorbei()) return; akt = YS.findIndex((y, i) => Math.abs(p[1] - y) < 22 && !fest[i]); }, zug: (p, d) => { if (vorbei() || akt < 0) return; w[akt] += d[1] * 2.6; if (Math.random() < .08) Ton.wisch(); mal(); }, auf: () => {
      if (vorbei() || akt < 0) return; const q = ((w[akt] % 360) + 540) % 360 - 180; if (Math.abs(q) > 14) { akt = -1; return; } w[akt] = 0; fest[akt] = true; akt = -1; Ton.klick(); brumm(20); mal();
      if (fest.every(Boolean)) ende(0, 'Alle vier Nähte liegen oben. Auf 180 mm auseinandergezogen drücken die Rohre von selbst auf ihre Dichtringe.');
    } });
  }

  // ---------- Motor am Rangierheber: gerade von der Getriebewelle ziehen, dann absenken. Einbau umgekehrt. ----------
  function motorab(o) {
    const rein = !!o.rein, X0 = 74, FREI = 60, TIEF = 46; let x = rein ? FREI + 24 : 0, y = rein ? TIEF : 0, w = 0, tdreh = 0, zahn = !!rein, noetig = rnd(60, 130), an = false, ruhe = 0, f = 0, wank = 0, ziel = [x, y];
    const svg = rahmen('motorab', { titel: rein ? 'Motor ansetzen' : 'Motor abziehen', ...o,
      text: rein ? 'Heb den Motor mit dem Finger auf die Höhe der Welle und schieb ihn gerade nach links. Steht Zahn auf Zahn, dreh ihn an der Riemenscheibe ein Stück weiter: Mal Kreise.' : 'Der Motor liegt auf dem Rangierheber. Zieh ihn mit dem Finger gerade nach rechts, bis die Welle vom Getriebe ganz frei ist. Erst dann senk ihn ab. Sein Gewicht darf nie an der Welle hängen.' },
      `${grundbild('#59625f')}${box(-40, 204, 380, 30, 0, '#3f4745')}${P('M-40 62H34L62 46H74V150H62L34 134H-40Z', ALU)}${Array.from({ length: 4 }, (_, i) => L(`M-20 ${78 + i * 14}H30`, O, 1.4, .3)).join('')}${box(74, 94, 58, 10, 2, STAHL)}${Array.from({ length: 6 }, (_, i) => L(`M${104 + i * 4.6} 95V103`, O, 1.2)).join('')}<g id="mo"></g>`);
    const mal = () => {
      const a = X0 + x, b = y + wank; $('#mo').innerHTML = `<g transform="translate(${f1(a)} ${f1(b)})">${box(28, 152, 76, 8, 2, '#8b969b')}${L(`M42 160L90 ${f1(196 - b)}M90 160L42 ${f1(196 - b)}`, '#59646a', 7)}</g><g transform="translate(${f1(a)} 0)">${box(16, 190, 104, 12, 5, '#c23a2d')}${disc(28, 204, 7, '#2a2f32')}${disc(108, 204, 7, '#2a2f32')}</g>
        <g transform="translate(${f1(a)} ${f1(b)})">${P('M58 40Q58 8 92 8Q122 8 122 40V70H58Z', '#2a2f32')}${box(0, 50, 12, 98, 3, '#8b969b')}${box(12, 58, 100, 88, 8, GUSS)}${Array.from({ length: 6 }, (_, i) => box(30 + i * 9, 96, 5, 44, 1, '#8b969b')).join('')}${box(22, 140, 84, 13, 6, '#9a7452')}<g transform="rotate(${f1(w)} 126 112)">${disc(126, 112, 20, STAHL)}${rays(126, 112, 3, () => '<circle cy="-11" r="4" fill="#59646a"/>')}</g></g>`;
    }; mal();
    const k = kreisen((d) => { w += d; tdreh += Math.abs(d); if (Math.random() < .07) Ton.raste(); if (tdreh > noetig) { zahn = false; Ton.klack(); brumm(30); sag('Jetzt finden die Zähne in die Kupplungsscheibe.', 'gut'); ziel = [x, y]; } mal(); });
    const steht = () => rein && zahn && x <= 46;
    takt(svg, (dt, t) => {
      if (vorbei()) return false; const auf = x < FREI - 6; wank = an && x > 1 && x < FREI - 2 ? Math.sin(t * 2.1) * 4.5 : wank * .9; ruhe -= dt;
      if (an && !steht()) {
        const xn = x + enge(ziel[0] - x, -dt * 90, dt * 90), yn = y + enge(ziel[1] - y, -dt * 110, dt * 110); y = enge(yn, -14, 52);
        if (auf && Math.abs(y + wank) > 8.5) { if (ruhe <= 0) { ruhe = 1.4; f++; falsch(rein ? 'Schief angesetzt! Die Welle drückt auf die Kupplungsscheibe und verbiegt sie.' : 'Halt! Jetzt hängt das ganze Gewicht an der Getriebewelle.'); } y = enge(y, -8 - wank, 8 - wank); } else if (rein && !auf && xn < FREI - 6 && Math.abs(y) > 5) { x = Math.max(FREI - 6, xn); if (ruhe <= 0) { ruhe = 1.4; sag('Die Welle trifft noch nicht in die Mitte.'); } } else x = enge(xn, rein && zahn ? 46 : 0, 96);
        if (steht()) { Ton.tack(); sag('Zahn steht auf Zahn. So geht er nicht weiter.'); }
        if (rein ? x <= .5 : x >= FREI + 2 && y >= TIEF - 2) { ende(f, rein ? 'Er sitzt an der Glocke, ohne dass eine Schraube ziehen musste.' : 'Die Welle ist frei, und der Motor steht sicher auf dem Heber.'); mal(); return false; }
      } mal(); return true;
    });
    finger(svg, { ab: (p) => { an = true; ziel = [x, y]; k.ab(p); }, zug: (p, d) => { if (vorbei()) return; if (steht()) return k.zug(p); ziel = [enge(ziel[0] + d[0], -4, 100), enge(ziel[1] + d[1], -20, 60)]; }, auf: () => { an = false; ziel = [x, y]; } });
  }

  // ---------- Drehstab: innen 40 Zähne, außen 44 ----------
  /* Ein Zahn innen sind 9°, einer außen 8°10'. Einer vor und einer zurück gibt also 50'. Gerechnet wird in Minuten. */
  function vielzahn(o) {
    const min = (m) => `${m < 0 ? '−' : ''}${Math.floor(Math.abs(m) / 60)}°${String(Math.round(Math.abs(m) % 60)).padStart(2, '0')}'`, schwelle = 10 * Math.floor(rnd(2, 9)), soll = 1050 + schwelle, schritte = Math.floor(rnd(1, 4)) * vz(), X = 66, Y = 104; let i = 0, k = 0, f = 0; const start = soll - schritte * 50 + 5 * Math.floor(rnd(-3, 4));
    rahmen('vielzahn', { titel: 'Federstrebe einstellen', ...o, text: "Entlastet soll die Strebe um 17°30' steiler stehen als der Türschweller. Der Drehstab hat innen 40 Zähne, das sind 9° je Zahn, und außen 44, das sind 8°10'. Verdreh beide Enden." },
      `${grundbild('#4d5654')}${L(`M${X} ${Y}H300`, 'rgba(255,255,255,.28)', 2)}<g id="vs"></g>${disc(X, Y, 40, '#59646a')}${rays(X, Y, 44, () => '<path d="M-1.300 -40h2.600v5h-2.600z" fill="#23282b"/>')}<g id="va"></g>${disc(X, Y, 20, STAHL)}<g id="vi"></g>${disc(X, Y, 6, '#59646a')}${tx(292, 28, `Türschweller ${min(schwelle)}`, 17, '#aebbb4', 'end')}${tx(292, 54, '', 24, HELL, 'end', 'id="vt"')}${tx(16, 196, '', 15, '#aebbb4', 'start', 'id="vn"')}`,
      `${wahl([['i-', 'Innen zurück'], ['i+', 'Innen vor']])}${wahl([['k-', 'Außen zurück'], ['k+', 'Außen vor']])}${reihe(taste('Deckel aufsetzen'))}`);
    const jetzt = () => start + i * 540 + k * 490;
    const mal = () => {
      const g = jetzt() / 60; $('#vs').innerHTML = `<g transform="rotate(${f1(g)} ${X} ${Y})">${P(`M${X} ${Y - 15}L${X + 214} ${Y - 9}V${Y + 9}L${X} ${Y + 15}Z`, STAHL)}${disc(X + 196, Y, 5, LOCH)}${box(X + 96, Y - 34, 62, 18, 4, GELB)}${box(X + 118, Y - 30, 18, 9, 3, '#e3e7dc')}</g>`;
      $('#va').innerHTML = `<g transform="rotate(${f1(k * 8.17)} ${X} ${Y})">${L(`M${X} ${Y - 40}v10`, GELB, 4)}</g>`; $('#vi').innerHTML = `<g transform="rotate(${f1(i * 9)} ${X} ${Y})">${rays(X, Y, 20, () => '<path d="M-1.300 -20h2.600v4h-2.600z" fill="#23282b"/>')}${L(`M${X} ${Y - 20}v7`, '#c23a2d', 4)}</g>`;
      zeig('vt', `Strebe ${min(jetzt())}`); zeig('vn', `innen ${i > 0 ? '+' : i < 0 ? '−' : ''}${Math.abs(i)}, außen ${k > 0 ? '+' : k < 0 ? '−' : ''}${Math.abs(k)} Zähne`);
    }; mal();
    waehlt((q) => { const d = q[1] === '+' ? 1 : -1, a = i, b = k; if (q[0] === 'i') i = enge(i + d, -5, 5); else k = enge(k + d, -5, 5); if (Math.abs(jetzt() / 60) > 46) { i = a; k = b; return falsch('Weiter geht es nicht, die Strebe steht am Anschlag.'); } Ton.klack(); mal(); });
    $('#gk').onclick = () => {
      if (vorbei()) return; const e = jetzt() - soll; if (Math.abs(e) <= 25) return ende(f, `${min(jetzt())}, nötig sind ${min(soll)}. Die andere Seite bekommt denselben Winkel.`);
      f++; falsch(`Die Strebe steht ${e > 0 ? 'zu steil, das Heck käme zu hoch' : 'zu flach, das Heck würde hängen'}.`);
    };
  }

  // ---------- Vorderachse abschmieren ----------
  function fettpresse(o) {
    /** Was man schmiert, für jeden Nippel einmal: links von der Dichtlippe das Lager, rechts davon das, was sich darin dreht. Vorgabe sind die beiden Rohre der Käfer-Vorderachse. */
    const KOERPER = o.koerper || ((y) => `${box(-20, y - 26, 214, 52, 10, '#59656a')}${P(`M202 ${y - 22}H238L290 ${y - 6}V${y + 14}L238 ${y + 22}H202Z`, '#737e83')}`);
    const NAME = o.nippel || ['Oben', 'Unten'], NIPPEL = [['oben', 72], ['unten', 156]], z = NIPPEL.map(() => ({ schmutz: 1, n: 0, frisch: Math.floor(rnd(4, 8)), um: 0 })); let a = -1, hub = 0, f = 0;
    const svg = rahmen('fettpresse', { titel: 'Vorderachse abschmieren', text: 'Wisch jeden Nippel zuerst mit dem Finger sauber. Dann setz die Presse an und pump, bis an der Dichtlippe rechts statt altem, schwarzem Fett frisches, gelbes kommt.', ...o },
      `${grundbild('#4d5654')}<g id="fp"></g>`, `${wahl(NAME.map((n, i) => [i, / /.test(n) ? n : `${n} ansetzen`]))}${reihe(taste('Pumpen', 'gp'), taste('Fertig', 'gk', 'hell'))}`);
    const mal = () => {
      $('#fp').innerHTML = NIPPEL.map(([, y], i) => { const q = z[i], alt = Math.min(q.n, q.frisch) * 2.1, neu = enge(q.n - q.frisch + 1, 0, 5) * 3.4; return `${KOERPER(y, i)}${L(`M44 ${y - 15}H190`, '#fff', 3, .2)}${box(190, y - 32, 12, 64, 3, '#2a2f32')}${alt ? `<path d="M196 ${f1(y + 30)}q${f1(alt * .7)} ${f1(-alt * .2)} ${f1(alt * .8)} ${f1(alt)}q${f1(-alt)} ${f1(alt * .7)} ${f1(-alt * 1.3)} ${f1(-alt * .3)}Z" fill="#2b2420" stroke="${O}" stroke-width="1"/>` : ''}${neu ? `<path d="M194 ${y + 28}q${f1(neu)} -2 ${f1(neu)} ${f1(neu)}q${f1(-neu)} ${f1(neu * .7)} ${f1(-neu * 1.4)} ${f1(-neu * .2)}Z" fill="#e8c14a" stroke="${O}" stroke-width="1"/>` : ''}${box(98, y - 36, 14, 12, 2, MESSING)}${disc(105, y - 39, 5, MESSING)}${q.schmutz > 0 ? `<path d="M88 ${y - 26}q-2 -20 16 -22q20 0 18 22Z" fill="#3a2f26" opacity="${f1(.25 + q.schmutz * .75)}" class="nz"/>` : ''}${a === i ? `<g transform="translate(0 ${f1(-hub * 3)})">${L(`M105 ${y - 44}Q106 ${y - 62} 140 ${y - 60}`, '#22282b', 6)}${box(138, y - 72, 84, 24, 7, '#c23a2d')}${box(214, y - 66, 22, 12, 3, STAHL)}</g>${L(`M206 ${y - 50}L246 ${f1(y - 34 - hub * 14)}`, '#8b969b', 6)}` : ''}`; }).join('');
      document.querySelectorAll('.gangwahl [data-r]').forEach((b) => { b.className = `knopf ${+b.dataset.r === a ? 'gelb' : 'hell'}`; });
    }; mal();
    takt(svg, (dt) => { if (vorbei()) return false; if (hub > 0) { hub = Math.max(0, hub - dt * 5); mal(); } return true; });
    finger(svg, { zug: (p, d) => { if (vorbei()) return; const i = NIPPEL.findIndex(([, y]) => Math.hypot(p[0] - 105, p[1] - y + 36) < 24); if (i < 0 || z[i].schmutz <= 0) return; z[i].schmutz -= Math.hypot(...d) / 90; if (Math.random() < .2) Ton.wisch(); if (z[i].schmutz <= 0) { z[i].schmutz = 0; Ton.plopp(); } mal(); } });
    waehlt((k) => { a = +k; Ton.klick(); mal(); });
    $('#gp').onclick = () => {
      if (vorbei()) return; if (a < 0) return falsch('Die Presse hängt noch an keinem Nippel.'); const q = z[a]; if (q.schmutz > 0) { f++; q.schmutz = 0; mal(); return falsch('Mit dem Dreck auf dem Nippel! Der Sand steckt jetzt im Lager und schmirgelt.'); }
      q.n++; hub = 1; Ton.klack(); mal(); if (q.n === q.frisch) sag(`${NAME[a]} kommt es gelb heraus.`, 'gut'); if (q.n === q.frisch + 4) { f++; q.um = 1; falsch('Genug! Der Druck stülpt die Dichtlippe um, und dann rinnt Wasser hinein.'); }
    };
    $('#gk').onclick = () => { if (vorbei()) return; if (z.some((q) => q.n < q.frisch)) return falsch('An einem Nippel ist noch kein frisches Fett herausgekommen.'); ende(f, `${NAME[0]} und ${NAME[1][0].toLowerCase()}${NAME[1].slice(1)} kommt es gelb heraus. ${o.gut || 'An der anderen Seite machst du es genauso.'}`); };
  }

  // ---------- Rollenlenkung einstellen ----------
  /* Neben der Mitte hat die Rolle mehr Luft als genau geradeaus. Stellt man geradeaus ein, klappert es in der Kurve; dreht man zu weit hinein, klemmt sie. */
  function rolle(o) {
    const X = 82, Y = 116, SX = 222, SY = 104; let w = 0, s = rnd(.2, .32), a = 0, links = true, wl = null, f = 0;
    const liegt = () => .5 + .16 * Math.min(1, Math.abs(w) / 88), luft = (q = liegt()) => Math.max(0, q - s) * 118;
    const svg = rahmen('rolle', { titel: 'Spiel im Lenkgetriebe einstellen', ...o, text: 'Dreh das Lenkrad eine Vierteldrehung aus der Mitte, dort hat die Rolle am meisten Luft. Mal dann rechts Kreise und dreh die Schraube hinein, bis die Rolle gerade anliegt.' },
      `${grundbild('#4d5654')}<g id="lr"></g>${P('M176 58H270V150Q270 160 260 160H186Q176 160 176 150Z', ALU)}${box(188, 34, 24, 26, 3, '#8b969b')}${box(206, 158, 30, 26, 5, '#59646a')}<g id="ls"></g>${tx(SX, 206, '', 19, HELL, 'middle', 'id="lt"')}`, reihe(taste('Kontern')));
    const mal = () => {
      $('#lr').innerHTML = `<g transform="rotate(${f1(w)} ${X} ${Y})"><circle cx="${X}" cy="${Y}" r="60" fill="none" stroke="${O}" stroke-width="15"/><circle cx="${X}" cy="${Y}" r="60" fill="none" stroke="#3a4246" stroke-width="11"/>${L(`M${X - 54} ${Y}Q${X} ${Y + 22} ${X + 54} ${Y}`, O, 13)}${L(`M${X - 54} ${Y}Q${X} ${Y + 22} ${X + 54} ${Y}`, '#59646a', 9)}${disc(X, Y + 8, 15, '#3a4246')}${box(X - 5, Y - 67, 10, 14, 2, GELB)}</g>`;
      $('#ls').innerHTML = `<g transform="translate(${SX} ${SY})">${P(Array.from({ length: 6 }, (_, i) => `${i ? 'L' : 'M'}${f1(30 * Math.cos(i * 60 / 57.3))} ${f1(30 * Math.sin(i * 60 / 57.3))}`).join('') + 'Z', STAHL)}<g transform="rotate(${f1(a)})">${disc(0, 0, 16, '#c6ced1')}${box(-13, -2.5, 26, 5, 1, LOCH)}</g></g>`;
      const l = luft(); zeig('lt', s > liegt() + .045 ? 'geht streng' : `${Math.round(l)} mm Spiel`, s > liegt() + .045 ? '#ff5a47' : HELL);
    }; mal();
    const k = kreisen((d) => { a += d; s = enge(s + d * .00055, .1, .95); if (Math.random() < .07) (s > liegt() ? Ton.knarz : Ton.raste)(); mal(); });
    finger(svg, { ab: (p) => { links = p[0] < 168; wl = Math.atan2(p[1] - Y, p[0] - X) * 57.3; if (!links) k.ab(p); }, zug: (p) => { if (vorbei()) return; if (!links) return k.zug(p); const q = Math.atan2(p[1] - Y, p[0] - X) * 57.3, d = ((q - wl + 540) % 360) - 180; wl = q; w = enge(w + d, -130, 130); mal(); } });
    $('#gk').onclick = () => {
      if (vorbei()) return; const l = luft(.66); if (s > .705) { f++; return falsch('Nach einer Kurve geht das Lenkrad nicht von selbst zurück. Die Rolle klemmt auf der Schnecke.'); }
      if (l > 8) { f++; return falsch(`Eine Vierteldrehung neben der Mitte sind es am Lenkradkranz ${Math.round(l)} mm Spiel.${l > 15 ? ' Erlaubt sind 15.' : ' Das ginge noch, wird aber schnell mehr.'}`); }
      ende(f, 'Kaum noch Spiel am Kranz, und das Lenkrad geht nach der Kurve von selbst zurück.');
    };
  }

  // ---------- Heizungszug einhängen ----------
  const heizzug = (o) => Griff.einstellen('heizzug', { titel: 'Heizungszug einstellen', text: 'Der Hebel innen steht auf aus. Schieb die Hülle in ihrer Klemme, bis die Klappe am Heizkasten gerade ganz zu ist. Dann zieh fest.', ...o }, {
    bild: `${grundbild('#4d5654')}${P('M10 40H120V190H10Z', '#a5693c')}<path d="M24 54H106V176H24Z" fill="#2a2f32"/><g id="hk">${box(24, 111, 82, 8, 2, '#c6ced1')}</g>${disc(65, 115, 7, STAHL)}${L('M120 115H150', '#c6ced1', 4)}<g id="hz">${box(0, 104, 34, 22, 5, MESSING)}${L('M34 115H160', '#1f2426', 10)}</g>${box(196, 92, 16, 46, 3, STAHL)}${tx(228, 60, '', 19, HELL, 'middle', 'id="ht2"')}`,
    mal: (v) => { at('#hk', { transform: `rotate(${f1(-62 + v * 124 > 0 ? 0 : -62 + v * 124)} 65 115)` }); at('#hz', { transform: `translate(${f1(150 + v * 40)} 0)` }); $('#ht2').textContent = v < .42 ? 'Klappe offen' : v < .58 ? 'Klappe zu' : 'Zug gespannt'; },
    start: .1, ziel: .5, tol: .085, weg: .004, zug: 420, lose: 'So bleibt die Klappe einen Spalt offen. Im Sommer sitzt man dann in der Sauna.', fest: 'Das Seil steht schon ganz zugedreht unter Spannung. Es reißt beim ersten Heizen.', gut: 'Zu ist zu, und ganz gezogen geht sie ganz auf.' });

  // ---------- Bilder für die allgemeinen Handgriffe ----------
  /** Düse im Schnitt, von rechts bläst die Luftpistole gegen die Fließrichtung */
  Griff.PRESSEN.duese = {
    bild: () => `${grundbild('#4d5654')}${P('M92 78H176L188 66H212V154H188L176 142H92Z', MESSING)}${Array.from({ length: 9 }, (_, i) => L(`M${98 + i * 9} 78v6M${98 + i * 9} 136v6`, O, 1.2, .5)).join('')}<rect x="90" y="103" width="126" height="14" fill="#e3e7dc" stroke="${O}" stroke-width="1.6"/><g id="da" opacity="0">${[106, 110, 114].map((y) => L(`M214 ${y}H60`, '#7fb6cc', 2)).join('')}</g><g id="dp">${P('M150 104q9 -3 14 2q5 5 -2 10q-8 4 -13 0q-6 -6 1 -12z', '#5a3a22', 1.4)}</g>${P('M222 98H262V84H330V136H262V122H222L216 110Z', '#c23a2d')}${box(262, 128, 26, 80, 6, '#8f2a20')}`,
    mal: (p, v) => { at('#da', { opacity: f1(enge(v * 1.3, 0, 1)) }); at('#dp', { transform: p >= 1 ? 'translate(-150 46) rotate(-70 157 110)' : `translate(${f1(-p * 62 - v * 3 + Math.random() * v * 2)} 0)` }); },
  };
  /** Eine Buchse sitzt im Gehäuse. Der Gewindebohrer steckt in ihr, das Gewicht schlägt von unten gegen den Griff */
  Griff.PRESSEN.buchszieher = {
    bild: () => `${grundbild('#aebbb4')}${box(100, 112, 80, 120, 0, '#15181a')}${P('M-10 112H106V230H-10Z', GUSS)}${P('M174 112H262V230H174Z', GUSS)}<g id="pp">${box(106, 126, 16, 72, 1, MESSING)}${box(158, 126, 16, 72, 1, MESSING)}${box(122, 128, 36, 68, 2, '#59646a')}${Array.from({ length: 8 }, (_, i) => L(`M122 ${134 + i * 8}L158 ${130 + i * 8}`, '#c6ced1', 2, .7)).join('')}${box(134, -70, 12, 200, 2, STAHL)}${box(112, -2, 56, 13, 5, '#3d5f7d')}</g><g id="ph">${box(110, 62, 60, 34, 8, '#59646a')}${L('M118 73h44M118 85h44', '#c6ced1', 2, .5)}</g>`,
    mal: (p, v) => { at('#pp', { transform: `translate(0 ${f1(-p * 74)})` }); at('#ph', { transform: `translate(0 ${f1(-p * 74 - v * 36)})` }); },
  };
  /** Das Ölsieb: feines Drahtgewebe in einem Blechteller, in der Mitte das Rohr zur Pumpe */
  const siebbild = () => { const g = Array.from({ length: 23 }, (_, i) => -77 + i * 7).map((q) => { const h = Math.sqrt(80 * 80 - q * q); return `M${150 + q} ${f1(112 - h)}V${f1(112 + h)}M${f1(150 - h)} ${112 + q}H${f1(150 + h)}`; }).join(''); return `${grundbild('#59625f')}${disc(150, 112, 96, STAHL)}${disc(150, 112, 81, '#b8a26a')}${L(g, '#6d5c30', 1.6)}${disc(150, 112, 21, '#aab4b8')}${disc(150, 112, 13, LOCH)}${rays(150, 112, 6, () => '<circle cy="-88" r="4.4" fill="#14181a"/>')}`; };
  /** Kupplung der Schaltstange von oben: zwei Gummistücke, rechts die Vierkantschraube mit dem Loch für den Draht */
  const schaltkupplung = () => `${grundbild('#4d5654')}${box(-40, 92, 126, 36, 8, STAHL)}${box(204, 92, 130, 36, 8, STAHL)}${box(80, 60, 130, 100, 12, '#59646a')}${box(98, 74, 38, 72, 7, '#1d2123')}${box(154, 74, 38, 72, 7, '#1d2123')}${disc(117, 110, 8, STAHL)}${disc(173, 110, 8, STAHL)}${box(224, 96, 28, 28, 3, '#dfe5e7')}<ellipse cx="238" cy="110" rx="6" ry="4" fill="${LOCH}"/>`;

  Object.assign(Griff, { kontaktabstand, statisch, distanz, schwimmer, thermobad, kerben, endscheiben, rohrdreh, motorab, vielzahn, fettpresse, rolle, heizzug });

  // ---------- Welches Teil am Käfer welches Spiel bekommt. Ein Eintrag hier ersetzt den aus griffplan.js ganz. ----------
  const { waschen, gaengig, zylinder, ringe, federn } = Griff.helfer, { vermessen, lampe } = GRIFFTEILE;
  const ROST = ['#8a4b26', '#a5673c', '#6e3b1e'], RUSS = ['#2b211a', '#3d2c1e', '#1d1814'], LAUB = ['#6b5a2c', '#4f5a2a', '#2b241c'], PAPIER = ['#cdbb94', '#a8946a', '#8a7650'];
  const wisch = (feld, n, farbe, titel, text, gut, mehr) => ['wisch', { feld, n, farbe, titel, text, gut, ...mehr }], oelen = (pfad, vb, titel, text, gut) => ['naht', { stil: 'oel', pfad, vb, titel, text, gut }];
  const hammer = (punkt, schlaege, titel, text, fest, gut) => ['hammer', { punkt, schlaege, titel, text: `${text} Halten hebt, loslassen schlägt zu.`, fest, gut }], passen = (punkte, titel, text, gut) => ['passen', { punkte, titel, text, gut }];
  const kegel = (titel) => ['druck', { bild: 'gelenk', titel, text: 'Der Zapfen steckt mit einem Kegel im Achsschenkel. Mach langsam Druck, bis er mit einem Knack aufgeht. Mit dem Hammer staucht man nur das Gewinde.', fest: 'Zu viel! Der Abdrücker rutscht und kneift die Manschette.', taste: 'Anziehen', gut: 'KNACK. Der Kegel ist offen.' }];
  /** Beide Kurbellenker stecken gleich: innen die Federstäbe, außen herum die Nadellager */
  const lenker = (aussen, innen) => ({ statt: passen([aussen, innen], 'Kurbellenker einschieben', 'Er gleitet durch die Nadellager auf die Federstäbe. Die Kuhle in den Stäben muss genau vor dem Loch der Madenschraube stehen.', 'Er sitzt, und die Spitze der Schraube findet ihre Kuhle.') });
  /** Kotflügel vorn oder hinten: ansetzen, dann den Keder rundherum in den Spalt schieben */
  const keder = (vorn) => (j, c) => { const p = Karo.keder(c, vorn ? 'kotfl' : 'kotflh'), n = (q) => q.map((z) => z.toFixed(1)).join(' '), weich = p.slice(1, -1).map((q, i) => `Q${n(q)} ${n([0, 1].map((d) => (q[d] + p[i + 2][d]) / 2))}`).join('');
    return [passen([p[2], p[6]], 'Kotflügel ansetzen', 'Er hängt an losen Schrauben, damit im Spalt noch Platz ist. Führ ihn auf seine Löcher.', 'Er hängt. Festgezogen wird erst, wenn der Keder drin ist.'), ['naht', { stil: 'keder', vb: `${Math.max(0, Math.min(120, (p[0][0] + p[p.length - 1][0]) / 2 - 120)).toFixed(0)} ${(Math.min(...p.map((q) => q[1])) - 52).toFixed(0)} 240 176`, pfad: `M${n(p[0])}${weich}L${n(p[p.length - 1])}`, titel: 'Keder einziehen', text: 'Schieb das Band aus Kunststoff rundherum in den Spalt, bis es über jeder Schraube sitzt. Beginn am gelben Punkt.', gut: 'Es liegt überall an. Jetzt gleichmäßig festziehen.' }]]; };
  const beides = (spiel) => ({ nach: spiel, tun: spiel }), duese = { tun: ['druck', { bild: 'duese', lx: 200, titel: 'Düse ausblasen', text: 'Blas gegen die Richtung, in der sonst das Benzin fließt. So fliegt der Dreck dorthin zurück, wo er herkam. Mit Draht würdest du das Loch weiter machen.', taste: 'Luft', fest: 'Zu viel Druck! Die Düse fliegt dir aus der Hand.', lob: 'Es bewegt sich.', gut: 'Frei. Gegen das Licht sieht man einen kleinen runden Punkt.' }] };
  const draht = ['naht', { stil: 'draht', bild: schaltkupplung, vb: '0 0 300 220', pfad: 'M238 108Q222 34 146 36Q58 40 56 110Q58 182 146 184Q226 184 240 114', titel: 'Schraube sichern', text: 'Die Vierkantschraube hat ein Loch im Kopf. Zieh den Draht hindurch und einmal um die Kupplung, dann kann sie sich nicht mehr losdrehen.', gut: 'Verdrillt und umgebogen. Die geht nicht mehr auf.' }];

  window.KAEFERPLAN = {
    // Vorderrad und Vorderachse
    'rad.radlager': { ...ringe(212), ...beides(['druckscheibe', { linksgewinde: 1 }]) }, 'rad.belag': { vor: waschen }, 'rad.federn': federn, 'rad.steller': { tun: gaengig(310) }, 'rad.radzyl': zylinder,
    'rad.kappe': { raus: hammer([180, 212], 3, 'Fettkappe lockern', 'Links steckt die Tachowelle in ihrem viereckigen Loch, der Splint davor ist schon heraus. Klopf rundum leicht gegen den Rand.', 'Zu fest! Durch die Delle läuft Wasser ins Lager.', 'Sie lässt sich abziehen. Innen ist sie trocken. So gehört es, das Fett steckt in den Lagern.') },
    'rad.trommel': { raus: (j) => (j.neu['rad.trommel'] ? null : hammer([118, 220], 4, 'Trommel lösen', 'Die Backen hängen am Rostrand der Trommel, obwohl die Stellräder schon zurückgedreht sind. Kurze Schläge auf die Kante, rundum.', 'Zu fest! So reißen die Beläge von den Backen.', 'Sie gleitet vom Achszapfen.')), tun: ['sternrad', { vorn: 1 }] },
    'fahrwerk.lager': beides(['fettpresse', {}]), 'fahrwerk.oben': lenker([130, 212], [192, 206]), 'fahrwerk.querlenker': lenker([130, 286], [192, 266]), 'fahrwerk.federbein': {},
    'fahrwerk.traggelenk': { raus: kegel('Traggelenke abdrücken'), vor: ['druck', { bild: 'presse', stueck: 'gelenk', rein: 1, titel: 'Traggelenke einpressen', text: 'Sie sitzen mit Presssitz in den Kurbellenkern. Die beiden Kerben am Rand zeigen nach vorn und nach hinten, nur in dieser Richtung schwenkt der Zapfen weit genug.', fest: 'Zu schnell! Schief angesetzt reibt das Auge aus.', gut: 'Gerade, bis zum Anschlag.' }], tun: vermessen(['stellen', { arbeit: 'sturz' }]) },
    'lenkung.getriebe': beides(['rolle', {}]), 'lenkung.axial': { raus: kegel('Spurstangen abdrücken') },
    // Hinterachse, Getriebe und Kupplung
    'hachse.drehstab': beides(['vielzahn', {}]),
    'hachse.manschette': { statt: ['naht', { pfad: 'M285 250l6 -6l6 11l6 -11l6 11l6 -11l6 11l6 -11l5 6', vb: '216 192 144 106', titel: 'Naht abdichten', text: 'Die neue Manschette ist der Länge nach geteilt. Bestreich die Naht dünn mit Dichtmasse, dann kommen die Schrauben. Sie zeigt nach hinten, denn unten steht das Öl an.', schnell: 'Langsamer! Die Raupe reißt ab.', gut: 'Ohne Lücke. Erst wenn der Wagen auf den Rädern steht, wird sie festgezogen, sonst verdreht sie sich.' }] },
    'kupplung.schwung': beides(['endscheiben', {}]), 'kupplung.nehmer': beides(['kseil', { leer: 15, text: 'Dreh die Flügelmutter am Getriebe, indem du Kreise malst. Am Pedal sollen 10 bis 20 mm Leerweg bleiben, bevor man den Widerstand spürt.' }]),
    'kupplung.seil': { statt: (j) => passen([j.raus.includes('heben.motor') ? [346, 309] : [335, 154]], 'Schaltstange kuppeln', 'Der Zapfen vom Getriebe muss genau in die Kupplung. Die Vertiefung für die Schraube zeigt dabei nach oben.', 'Er steckt, und das Gummi ist weich.'), ...beides(draht) },
    'kupplung.buchse': { raus: ['druck', { bild: 'buchszieher', titel: 'Alte Buchse herausziehen', text: 'Ein Gewindebohrer steckt fest in der Buchse, an ihm hängt der Gleithammer. Zieh mit Gefühl, das Gehäuse ist aus weichem Magnesium.', fest: 'Zu fest! Die Buchse verkantet und reißt den Sitz auf.', taste: 'Ziehen', gut: 'Heraus, und der Sitz im Gehäuse ist glatt geblieben.' }], statt: ['gleich', { bild: 'ring', titel: 'Neue Buchse eintreiben', text: 'Bronze ist weich. Treib sie mit dem Dorn gerade hinein, abwechselnd links und rechts.', gut: 'Bündig. Noch ein Tropfen Öl, und der Anlasser läuft ruhig.' }] },
    'kupplung.getriebe': { statt: passen([[269, 267], [346, 309]], 'Getriebe einbauen', 'Es schwingt am Heber. Oben gehört der Halter an den Rahmen, vorn die Schaltstange in ihre Kupplung.', 'Es hängt gerade in der Gabel vom Rahmen.') },
    // Motor: Öl, Kopf, Block, Ausbau
    'oel.pumpe': { statt: ['folge', { stelle: [30, 272], vb: '0 0 300 128', titel: 'Ölpumpe einbauen', text: 'Sie muss genau in einer Linie mit der Nockenwelle sitzen. Tipp die Schritte in der richtigen Reihenfolge an.', gut: 'Die Zahnräder laufen frei. Mit dem Fett saugt sie beim ersten Start sofort Öl an.', schritte: ['Flächen säubern, Papierdichtung auflegen', 'Gehäuse der Pumpe einschieben', 'Zahnräder mit Fett einsetzen', 'Motor zweimal von Hand durchdrehen', 'Deckel auflegen, Muttern anziehen'],
      nein: ['', 'Ohne Dichtung läuft hier Öl heraus.', 'Noch fehlt das Gehäuse, in das sie gehören.', 'Das hilft erst, wenn die Zahnräder drin sind. Dann schieben sie das Gehäuse genau in die Mitte.', 'Das Gehäuse sitzt noch nicht in der Mitte. So festgeschraubt würden die Räder klemmen.'] }] },
    'oel.sieb': { tun: wisch([150, 112, 78], 44, RUSS, 'Ölsieb auswaschen', 'Nimm Waschbenzin und einen Pinsel, bis man durch jede Masche sieht. Schau dabei, was im Sieb hängt: Silberne Flitter kommen von den Lagern.', 'Sauber, und keine Masche ist gerissen.', { bild: siebbild }) },
    'oel.bolzen': { tun: ['schneiden', { titel: 'Gewinde für den Stufenbolzen', text: 'Das alte Gewinde M6 ist ausgerissen. Schneid es auf M8 und dreh dafür mit dem Finger rechts herum. Steigt die Kraft, dreh ein Stück zurück, damit der Span bricht.' }] },
    'oel.regler': { tun: [wisch([102, 330, 30], 22, RUSS, 'Bohrung säubern', 'Alter Ölschlamm hält den Kolben fest. Wisch ihn heraus, bis die Bohrung glänzt.', 'Blank, ohne eine Riefe.'), oelen('M102 308A22 22 0 1 1 101.9 308Z', '42 270 120 120', 'Kolben ölen', 'Fahr mit dem Öl einmal um den Kolben. Er muss von selbst in seine Bohrung gleiten.', 'Er fällt durch sein eigenes Gewicht hinein.')] },
    'kopf.rohre': { statt: ['rohrdreh', {}] }, 'kopf.dichtung': { vor: wisch([98, 98, 64, 48], 30, PAPIER, 'Sitze im Gehäuse reinigen', 'Rund um die Öffnung klebt noch altes Papier. Schab es ab, und lass nichts davon ins Gehäuse fallen.', 'Blank und eben.') },
    'kopf.kopf': { statt: passen([[44, 43], [316, 151]], 'Zylinderkopf aufsetzen', 'Beide Zylinder müssen zugleich in ihre Sitze im Kopf finden. Schieb ihn gerade auf die Stehbolzen, bis er rundherum anliegt.', 'Er liegt satt an.') },
    'block.kolben': { statt: ['versatz', {}] }, 'block.zylinder': { statt: passen([[244, 262], [330, 262]], 'Zylinder über den Kolben schieben', 'Ein Spannband drückt die Ringe zusammen. Schieb den Zylinder ganz gerade darüber, bis er am Gehäuse ansteht. Schief bricht ein Ring.', 'Er steht, und der Kolben gleitet.') },
    'block.hdeckel': { vor: ['naht', { pfad: 'M36 262V170H338V262', titel: 'Fuge vom Gehäuse abdichten', text: 'Hierher kommt nur ein hauchdünner Faden, nie eine Papierdichtung. Die würde die Hälften auseinanderhalten, und die Lager säßen locker.', schnell: 'Langsamer! Der Faden reißt ab.', gut: 'Dünn und ohne Lücke. Was nach innen quillt, landet später im Ölsieb.' }], nach: ['drehprobe', {}] },
    'heben.motor': { raus: ['motorab', {}], statt: ['motorab', { rein: 1 }] },
    'heben.kabel': { raus: ['folge', { stelle: [60, 96], vb: '0 0 300 128', titel: 'Kabel und Gaszug lösen', text: 'Hier hängen lauter gleiche Stecker. Tipp die Schritte in der richtigen Reihenfolge an.', gut: 'Alles ist beschriftet, und der Gaszug liegt vorn.', schritte: ['Jeden Stecker mit Klebeband beschriften', 'Stecker und Klemmen abziehen', 'Gaszug am Vergaser losklemmen', 'Gaszug nach vorn aus dem Gebläse ziehen'], nein: ['', 'In zwei Tagen weißt du nicht mehr, welcher wohin gehört.', 'Davor hängen noch die Kabel.', 'Am Vergaser ist er noch fest.'] }] },
    // Kühlung und Heizung
    'geblaese.scheibe': beides(['distanz', {}]), 'geblaese.thermostat': { vor: ['thermobad', {}] },
    'geblaese.riemen': { statt: ['naht', { stil: 'riemen', pfad: 'M151.1 139.9A29 29 0 1 1 208.9 139.9L221.9 314.9A42 42 0 1 1 138.1 314.9Z', titel: 'Keilriemen auflegen', text: 'Unten liegt er um die Kurbelwelle, oben zwischen den zwei Hälften der Scheibe. Die obere ist jetzt offen, darum geht es ganz ohne Kraft.', gut: 'Er liegt in beiden Rillen. Gespannt wird er mit den Distanzscheiben.' }] },
    'geblaese.klappen': { tun: [wisch([180, 246, 126, 0, .16], 28, ROST, 'Gestänge entrosten', 'Die Stange hat sich in ihren Lagern festgerostet. Bürste sie der Länge nach ab.', 'Sie dreht sich wieder.'), oelen('M66 246H294', '36 176 288 140', 'Gelenke ölen', 'Zieh das Öl über die ganze Stange. Dann schließt die Feder die Klappen von selbst.', 'Losgelassen schnappen sie zu.')] },
    'geblaese.kasten': { tun: wisch([92, 296, 46, 0, .9], 36, LAUB, 'Kühlrippen freiräumen', 'Laub, Öl und Staub sind zu einer Matte verbacken. Zieh sie zwischen den Rippen heraus und blas hinterher.', 'Zwischen allen Rippen sieht man Licht.') },
    'geblaese.kohlen': { statt: ['folge', { stelle: [30, 78], vb: '0 0 300 128', titel: 'Kohlen einsetzen', text: 'Gleich hinter der Riemenscheibe hat die Lichtmaschine zwei Fenster. Tipp die Schritte in der richtigen Reihenfolge an.', gut: 'Beide liegen mit ihrer ganzen Fläche auf.', schritte: ['Feder mit dem Haken anheben', 'Neue Kohle in ihre Führung stecken', 'Prüfen, ob sie leicht gleitet', 'Litze anschrauben', 'Feder auf die Kohle setzen'],
      nein: ['', 'Die Feder steht noch davor.', 'Noch steckt keine Kohle drin.', 'Klemmt sie, musst du sie wieder herausnehmen. Schau zuerst, ob sie gleitet.', 'Die Litze hängt noch lose. Dann fließt der Strom durch die Feder, und die glüht aus.'] }] },
    'heizung.zuege': { nach: ['heizzug', {}] }, 'heizung.topf': { tun: ['schweiss', { titel: 'Loch im Topf schweißen' }] },
    'heizung.klappen': { tun: [wisch([88, 90, 32], 22, ROST, 'Heizklappe entrosten', 'Hier unten spritzt das ganze Wasser hin. Bürste Gelenk und Hebel blank.', 'Der Hebel lässt sich mit einem Finger bewegen.'), oelen('M62 72H114V108H62Z', '18 30 140 120', 'Gelenk schmieren', 'Fahr mit dem Öl rundherum, bis es in das Gelenk kriecht. Die andere Seite machst du genauso.', 'Beide Klappen gehen auf und wieder ganz zu.')] },
    // Zündung und Vergaser
    'zvert.kontakte': beides(['kontaktabstand', {}]), 'motor.verteiler': beides(['statisch', {}]),
    'zvert.welle': { tun: [wisch([168, 214, 46, 24], 24, ROST, 'Fliehgewichte entrosten', 'Unter der Platte sitzen zwei Gewichte auf ihren Stiften fest. Bürste sie blank.', 'Sie schwingen aus, und die Federn ziehen sie zurück.'), oelen('M168 190A24 24 0 1 1 167.9 190Z', '88 144 160 140', 'Welle ölen', 'Zwei Tropfen Öl kommen auf den Filz in der Mitte, auf die Nocken nur ein Hauch Fett. Zu viel davon spritzt auf die Kontakte.', 'Dünn und gleichmäßig.')] },
    'motor.vergaser': { tun: [GRIFFPLAN['motor.vergaser'].tun[0], ['leerlauf', {}], ['leerlauf', { umluft: 1 }]] }, 'vergas.hduese': duese, 'vergas.lduese': duese, 'vergas.nadel': { nach: ['schwimmer', {}] }, 'vergas.schwimmer': { nach: ['schwimmer', {}] }, 'vergas.autom': beides(['kerben', {}]),
    'vergas.welle': { vor: ['druck', { bild: 'presse', stueck: 'buchse', rein: 1, titel: 'Neue Buchsen einpressen', text: 'Die Löcher im Gehäuse sind oval geschlagen. Aufgerieben sind sie schon, jetzt kommen Buchsen aus Messing hinein. Drück langsam und gerade.', fest: 'Zu schnell! Das Gehäuse ist weicher Zinkguss und bekommt einen Riss.', gut: 'Bündig. Die Welle dreht leicht und wackelt nicht.' }] },
    // Strom, Scheibe, Karosserie
    'strom.birne': { statt: ['fassung', { typ: 5 }] }, 'strom.blinkv': lampe(2), 'glas.ladelampe': { statt: passen([[263, 276]], 'Lämpchen einsetzen', 'Es steckt mit seiner Fassung von hinten im Tacho. Führ sie genau in ihr Loch.', 'Eingerastet.') },
    'glas.wdruck': { tun: ['luft', { soll: 2.8, sitzt: 1.3, titel: 'Reserverad aufpumpen', text: 'Es bekommt mehr Druck als die anderen Räder, nämlich 2,8 bar. Davon lebt der Scheibenwascher, und für eine Panne bleibt genug übrig.' }] },
    'karov.stoss': {}, 'karoh.stossh': {}, 'karov.halter': {}, 'karoh.tritt': {}, 'karov.kotfl': { statt: keder(1) }, 'karoh.kotflh': { statt: keder(0) },
    'karov.tuer': { ...GRIFFPLAN['karov.tuer'], raus: (j, c) => ['hammer', { punkt: Spiel.schrauben('karov.tuer', j)[1], schlaege: 4, titel: 'Scharnierschrauben lockern', text: 'Setz den Schraubendreher in den Kreuzschlitz und schlag hinten darauf. Halten hebt den Hammer, loslassen schlägt zu.', fest: 'Zu fest! So bricht der Kreuzschlitz aus.', gut: 'Es knackt. Jetzt lassen sie sich drehen.' }] },
  };
})();
