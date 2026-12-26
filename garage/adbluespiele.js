/* Handspiele zur Abgasreinigung mit AdBlue (adblue.js, adbluefaelle.js).
   Prüfungen: datenblock, harntropfen, druckaufbau, messbecher, noxfahrt, ohneharn, heizkreise, waermeuhr, krustenlampe, mischerblick, nachsaugen, steckerlicht, zischdeckel, klappenfahrt.
   Arbeit:    harnfuellen (Tank füllen), kristallbad (Ventil im warmen Wasser), mischerglut (Mischer freiheizen), klappenrost (Klappe gangbar machen), pumpenlernen (anlernen).
   Welches Teil welches Spiel bekommt, steht am Ende. */
(() => {
  const { enge, brumm, takt, finger, halten, kreisen, rahmen, vorbei, sag, tx, taste, reihe, at, balken, fort, grundbild } = Griff, { box, disc, ring, P, L } = Zeichne;
  const { $, O, GELB, GRUEN, ROT, HELL, STAHL, NACHT, rnd, f1, komma, wahl, waehlt, falsch } = Griff.helfer, { werte, inhalt } = Adblue;
  const GRUND = '#4d5654', DUNKEL = '#1f2628', MATT = '#9fb3a6', ABGAS = '#a79f95', BLAU = '#2f6fb5', SAFT = '#8fc1de', WEISS = '#f3f5f1', HEIZ = '#e8863a', KUNST = '#2b3236', ZWEI = '#ff9d7a', EINS = '#8fd0ff';
  const ende = (f, t) => Griff.schluss(Math.min(3, f), t), wieder = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join(''), drehe = (q, transform) => at(q, { transform }), PLATZ_UNTEN = '<div id="la" style="display:contents"></div>';
  /** Am Schluss einer Prüfung steht genau das, was auch im Prüfbericht steht */
  const fertig = (o, f) => ende(f, PROBEN[o.pid].befund(werte(o.j), o.c));
  const spalten = (n, l) => wahl(l).replace('gangwahl"', `gangwahl" style="grid-template-columns:repeat(${n},1fr);grid-auto-flow:row"`);
  /** Eine Frage stellen und erst weitergehen, wenn die Antwort stimmt */
  const frag = (text, n, liste, soll, tipp, weiter, zaehl) => { sag(text, 'gut'); $('#la').innerHTML = spalten(n, liste); waehlt((q) => { if (vorbei()) return; if (q !== soll) { zaehl(); return falsch(tipp); } Ton.klack(); weiter(); }); };
  /** Bildschirm vom Tester */
  const schirm = (x, y, b, h, innen = '') => box(x, y, b, h, 9, '#3a4347', 1.6) + `<rect x="${x + 7}" y="${y + 7}" width="${b - 14}" height="${h - 14}" rx="4" fill="${NACHT}"/>` + innen;
  const tropfen = (x, y, r, col = SAFT) => `<path d="M${f1(x)} ${f1(y - r * 1.7)}Q${f1(x + r * 1.1)} ${f1(y - r * .2)} ${f1(x + r)} ${f1(y + r * .3)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(x - r)} ${f1(y + r * .3)}Q${f1(x - r * 1.1)} ${f1(y - r * .2)} ${f1(x)} ${f1(y - r * 1.7)}Z" fill="${col}" stroke="${O}" stroke-width="1"/>`;

  // ---------- Tester: den richtigen Datenblock finden und mitdenken ----------
  function datenblock(o) {
    const d = werte(o.j), passt = d.rest >= d.stand * 380 && d.rest <= d.stand * 1050; let f = 0;
    rahmen('datenblock', { neu: 1, ...o, text: 'Such am Tester, wo der AdBlue-Tank gemessen wird. In welchem Steuergerät steht das?' }, `${grundbild(GRUND)}${balken}${schirm(30, 24, 240, 178)}<g id="db"></g>`, PLATZ_UNTEN);
    const zeilen = (kopf, l) => { $('#db').innerHTML = tx(150, 56, kopf, 15, MATT) + l.map((t, i) => tx(48, 86 + i * 24, t, 14, '#dfe8e2', 'start')).join(''); };
    zeilen('Steuergeräte', ['Motor', 'Bremse', 'Airbag', 'Klima']); $('#la').innerHTML = spalten(4, [['klima', 'Klima'], ['motor', 'Motor'], ['airbag', 'Airbag'], ['bremse', 'Bremse']]);
    const zwei = () => {
      fort(.33); zeilen('Motor, Messwerte', ['Glühzeit', 'Reduktionsmittel', 'Abgasrückführung', 'Rußfilter']);
      frag('Und welcher Block ist es? AdBlue heißt am Tester anders.', 2, [['agr', 'Abgasrückführung'], ['russ', 'Rußfilter'], ['harn', 'Reduktionsmittel'], ['glueh', 'Glühzeit']], 'harn', 'Reduzieren heißt in der Chemie: Sauerstoff wegnehmen. Genau das macht das AdBlue mit den Stickoxiden.', drei, () => { f++; });
    };
    const drei = () => {
      const h = d.stand / o.c.adblue * 86; fort(.66);
      $('#db').innerHTML = `${tx(150, 54, 'Reduktionsmittel', 15, MATT)}<rect x="58" y="74" width="62" height="92" rx="7" fill="#26333a" stroke="#7f8d92" stroke-width="2"/><rect x="61" y="${f1(163 - h)}" width="56" height="${f1(h)}" fill="${SAFT}"/>${tx(150, 96, 'Füllstand', 12, MATT, 'start')}${tx(150, 116, `${komma(d.stand, 1)} l`, 19, '#fff', 'start')}${tx(150, 142, 'Reichweite', 12, MATT, 'start')}${tx(150, 162, `${String(d.rest).replace(/\B(?=(\d{3})+$)/g, '.')} km`, 19, '#fff', 'start')}`;
      frag('Er braucht auf 1.000 km zwischen 1 und 2,5 Liter. Passen die beiden Zahlen zusammen?', 2, [['ja', 'Das passt'], ['nein', 'Das passt nicht']], passt ? 'ja' : 'nein', `Rechne nach: ${komma(d.stand, 1)} Liter durch 2,5 mal 1.000, so weit kommt er mindestens.`, () => { fort(1); fertig(o, f); }, () => { f++; });
    };
    waehlt((q) => { if (vorbei()) return; if (q !== 'motor') { f++; return falsch('Das Abgas kommt aus dem Motor, und der hat auch die Aufsicht darüber.'); } Ton.klack(); zwei(); });
  }

  // ---------- Refraktometer: Tropfen, Klappe, scharf stellen, ablesen ----------
  function harntropfen(o) {
    const { brix, farbe } = werte(o.j), PX = 104, PY = 128; let stufe = 0, x = 214, y = 60, mit = false, klappe = 0, scharf = rnd(-1, 1) > 0 ? .85 : -.85, f = 0;
    const svg = rahmen('harntropfen', { neu: 1, ...o, text: 'Zieh die Pipette mit dem Finger über das blaue Glas und lass los.' }, `${grundbild(GRUND)}${balken}<defs><clipPath id="hk"><circle cx="150" cy="112" r="84"/></clipPath><filter id="hu" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur id="hb" stdDeviation="4"/></filter></defs>
      <g id="hg">${box(PX + 30, PY - 13, 140, 34, 14, '#3f4a4f')}${box(PX + 156, PY - 16, 30, 40, 8, DUNKEL)}${P(`M${PX - 40} ${PY + 21}V${PY + 3}L${PX + 34} ${PY - 13}V${PY + 21}Z`, '#59646a')}<path d="M${PX - 34} ${PY + 1}L${PX + 28} ${PY - 13}" stroke="#7fb6e8" stroke-width="6"/><g id="hd"></g><g id="hc">${box(PX - 38, PY - 6, 72, 6, 2, 'rgba(210,228,236,.75)')}</g></g><g id="hp"></g><g id="hs" display="none"></g>`, PLATZ_UNTEN);
    const pip = () => { $('#hp').innerHTML = stufe ? '' : `<g transform="translate(${f1(x)} ${f1(y)})">${box(-5, -52, 10, 46, 4, 'rgba(230,240,244,.85)')}${box(-8, -74, 16, 24, 8, '#c23a2d')}<rect x="-3" y="-34" width="6" height="26" fill="${farbe === 'truebe' ? '#b9c4b4' : SAFT}"/>${tropfen(0, 3, 4, farbe === 'truebe' ? '#b9c4b4' : SAFT)}</g>`; };
    const deckel = () => drehe('#hc', `rotate(${f1(-62 * (1 - klappe))} ${PX + 32} ${PY - 10})`); pip(); deckel();
    const auge = () => {
      stufe = 2; $('#hg').setAttribute('display', 'none'); $('#hs').removeAttribute('display'); const yy = (v) => 188 - (v - 15) / 30 * 152, g = yy(brix), welle = farbe === 'oel' ? 9 : 0;
      $('#hs').innerHTML = `<circle cx="150" cy="112" r="92" fill="${DUNKEL}" stroke="${O}" stroke-width="3"/><g clip-path="url(#hk)"><g id="hf" filter="url(#hu)"><rect x="60" y="20" width="180" height="190" fill="#f4f6f1"/><path d="M60 20H240V${f1(g)}${welle ? wieder(9, (i) => `Q${230 - i * 20} ${f1(g + (i % 2 ? welle : -welle))} ${220 - i * 20} ${f1(g)}`) : 'H60'}V20Z" fill="${farbe === 'oel' ? '#7f9fc0' : '#3f7fc8'}"/>${wieder(31, (i) => { const v = 15 + i, z = yy(v); return `<path d="M${v % 5 ? 140 : 128} ${f1(z)}H160" stroke="#1d2a33" stroke-width="${v % 5 ? 1 : 2}"/>${v % 5 ? '' : tx(172, z + 5, `${v}`, 14, '#1d2a33', 'start')}`; })}</g></g>`;
      sag('Das ist der Blick durchs Okular. Zieh mit dem Finger nach links oder rechts, bis die Skala scharf ist.');
    };
    const unscharf = () => { const e = $('#hb'); if (e) e.setAttribute('stdDeviation', f1(Math.abs(scharf) * 5)); };
    let ziel = 0;
    finger(svg, {
      ab: (p) => { if (vorbei()) return; if (stufe === 0) { mit = Math.hypot(p[0] - x, p[1] - y) < 60; if (!mit) sag('Greif die Pipette selber an.'); } },
      zug: (p, d) => {
        if (vorbei()) return;
        if (stufe === 0 && mit) { x = enge(p[0], 10, 290); y = enge(p[1], 40, 150); pip(); }
        if (stufe === 1) { klappe = enge(klappe + d[1] / 60, 0, 1); deckel(); if (klappe >= 1) { stufe = 1.5; Ton.klick(); fort(.4); setTimeout(() => { if (!vorbei()) { auge(); unscharf(); } }, 350); } }
        if (stufe === 2) { scharf = enge(scharf + d[0] / 130, -1.2, 1.2); unscharf(); ziel = Math.abs(scharf) < .13 ? ziel : 0; }
      },
      auf: () => {
        if (vorbei()) return;
        if (stufe === 0 && mit) { mit = false; if (Math.abs(x - PX) < 40 && y > 70 && y < 134) { stufe = 1; pip(); $('#hd').innerHTML = `<path d="M${PX - 26} ${PY - 3}q24 -14 50 -10" stroke="${farbe === 'truebe' ? '#b9c4b4' : SAFT}" stroke-width="6" fill="none" stroke-linecap="round" opacity=".9"/>`; Ton.blubb(); fort(.2); sag('Ein Tropfen genügt. Zieh jetzt die Klappe nach unten zu, dann verteilt er sich von selbst.'); } else { f++; sag('Daneben. Der Tropfen gehört auf das blaue Glas.', 'rot'); Ton.nein(); } }
        if (stufe === 2 && Math.abs(scharf) < .16) { stufe = 3; scharf = 0; unscharf(); fort(.75); Ton.klick(); const s = `${komma(brix, 1)} %`, l = [...new Set([s, '32,5 %', '21,0 %', '40,0 %', '27,0 %'])].slice(0, 4).sort(); frag('Scharf. Wo Blau und Weiß aneinanderstoßen, liest man ab. Was steht dort?', 4, l.map((t) => [t, t]), s, 'Such die Grenze zwischen Blau und Weiß und schau dann waagrecht hinüber auf die Zahlen.', () => { fort(1); fertig(o, f); }, () => { f++; }); }
      },
    });
  }

  // ---------- Pumpe einschalten: Druck steigt, hält er auch? ----------
  function druckaufbau(o) {
    const { druck, weg } = werte(o.j), NULLT = weg === 'dreht' || weg === 'steht', X = (t) => 52 + t * 15.4, Y = (p) => 176 - p * 17, T = 14; let t = 0, p = 0, an = false, dos = false, war = [0, 0, 0], f = 0, frage = false; const spur = [];
    rahmen('druckaufbau', { neu: 1, ...o, text: 'Schalt die Pumpe ein und lass sie fünf Sekunden laufen. Halt dann „Dosieren“, und schalt sie zuletzt aus. Schau dabei immer auf die Kurve.' }, `${grundbild(GRUND)}${balken}${schirm(14, 20, 272, 184)}<rect x="52" y="${f1(Y(7.3))}" width="216" height="${f1(Y(5.6) - Y(7.3))}" fill="#46604a" opacity=".75"/>${wieder(5, (i) => tx(46, Y(i * 2) + 4, `${i * 2}`, 11, MATT, 'end') + `<path d="M52 ${Y(i * 2)}H268" stroke="#4b5b61" stroke-width="1"/>`)}${tx(268, 196, 'Sekunden', 11, MATT, 'end')}${tx(52, 196, 'bar', 11, MATT, 'start')}<path id="dk" fill="none" stroke="${GELB}" stroke-width="3"/><circle id="dp" r="5" fill="${GELB}"/>${tx(262, 46, '0,0 bar', 18, '#fff', 'end', 'id="dw"')}<circle id="dl" cx="64" cy="40" r="6" fill="#4b5b61"/>`, `<div id="la" style="display:contents">${reihe(taste('Pumpe ein'), taste('Dosieren', 'gd', 'hell'))}</div>`);
    $('#gk').onclick = () => { if (vorbei() || frage) return; an = !an; $('#gk').textContent = an ? 'Pumpe aus' : 'Pumpe ein'; Ton.klack(); if (an) sag(weg === 'steht' ? 'Der Tester sagt: eingeschaltet. Zu hören ist nichts.' : 'Sie tickt.'); };
    halten($('#gd'), () => { dos = true; }, () => { dos = false; });
    let tick = 0;
    const bild = $('.dialog .bild') || document.querySelector('.dialog svg');
    takt(bild, (dt, z) => {
      if (vorbei()) return false; if (frage) return true; const laeuft = an && weg !== 'steht';
      const soll = !an ? 0 : NULLT ? 0 : dos ? (weg === 'bricht' ? 2 : weg === 'schwach' ? druck * .7 : druck * .97) : druck, tempo = an ? (weg === 'schwach' ? .55 : 1.1) : weg === 'faellt' ? 2.4 : .05;
      p += (soll - p) * Math.min(1, dt * (dos && weg === 'bricht' ? 2.6 : tempo)); if (laeuft && (tick -= dt) < 0) { tick = NULLT ? .11 : .22; Ton.tack(.25); }
      if (an && !dos) war[0] += dt; if (an && dos && war[0] > 3) war[1] += dt; if (!an && war[1] > 1.4) war[2] += dt; if (an || war[2]) t += dt;
      if (t > T) { t = T; spur.shift(); spur.forEach((q) => { q[0] -= dt; }); }
      if (an || war[2]) spur.push([t, p + (laeuft && !NULLT ? Math.sin(z * 40) * .07 : 0)]);
      if (spur.length > 1) { $('#dk').setAttribute('d', `M${spur.filter((_, i) => i % 2 === 0 || i === spur.length - 1).map(([a, b]) => `${f1(X(Math.max(0, a)))} ${f1(Y(b))}`).join('L')}`); at('#dp', { cx: f1(X(t)), cy: f1(Y(p)) }); }
      $('#dw').textContent = `${komma(p, 1)} bar`; $('#dl').setAttribute('fill', an ? (Math.sin(z * 18) > 0 ? GRUEN : '#3e6b46') : '#4b5b61');
      fort(enge(war[0] / 5, 0, 1) * .4 + enge(war[1] / 1.6, 0, 1) * .3 + enge(war[2] / 1.6, 0, 1) * .3);
      if (dos && war[0] <= 3 && an) sag('Noch nicht. Lass zuerst den Druck kommen.'); if (!an && war[0] > 5 && !war[1]) sag('Schalt sie wieder ein und halt dann „Dosieren“.');
      if (an && !dos && war[0] > 5 && !war[1]) sag('Fünf Sekunden sind um. Halt jetzt „Dosieren“.'); if (an && war[1] > 1.4 && !dos) sag('Und jetzt ausschalten.');
      if (war[2] > 1.6) { frage = true; const s = NULLT ? 'null' : weg; frag('Was hat der Druck gemacht?', 2, [['gut', 'Schnell da und geblieben'], ['schwach', 'Nie richtig hochgekommen'], ['bricht', 'Beim Dosieren eingebrochen'], ['faellt', 'Ohne Pumpe gleich gefallen'], ['null', 'Gar keiner da']], s, 'Grün ist gesund. Schau auf alle drei Abschnitte: Pumpe allein, beim Dosieren, danach.', () => fertig(o, f), () => { f++; }); }
      return true;
    });
  }

  // ---------- Dosierventil in den Messbecher sprühen lassen ----------
  function messbecher(o) {
    const { menge, strahl } = werte(o.j), DAUER = 7.5, NIX = strahl === 'nichts', EIN = strahl === 'schief'; let x = 150, an = false, t = 0, drin = 0, vorbeis = 0, f = 0, frage = false, nach = 0, lacke = 0;
    const svg = rahmen('messbecher', { neu: 1, ...o, text: 'Jemand hält das Ventil fest, so gut es geht. Schalt es ein und schieb den Becher mit dem Finger immer unter den Strahl.' }, `${grundbild(GRUND)}${balken}<rect x="-40" y="204" width="380" height="20" fill="#6b5236"/><path d="M-40 204H340" stroke="${O}" stroke-width="2"/><g id="ms"></g><g id="mv">${L('M150 -20V24', KUNST, 11)}${box(136, 16, 28, 26, 5, '#5d6a70')}${box(142, 40, 16, 12, 2, STAHL)}</g><g id="mb"><g id="mf"></g><path d="M-30 -74L-26 0H26L30 -74" fill="rgba(220,235,242,.28)" stroke="#dbe6ea" stroke-width="2.400" stroke-linejoin="round"/>${wieder(6, (i) => `<path d="M${f1(-27 + i * .4)} ${-8 - i * 10}h${i % 2 ? 12 : 18}" stroke="#dbe6ea" stroke-width="1.600"/>`)}${tx(12, -44, '40', 11, '#fff')}${tx(12, -24, '20', 11, '#fff')}</g><g id="ml"></g>${tx(262, 44, '0 s', 18, '#fff', 'middle', 'id="mt"')}`, `<div id="la" style="display:contents">${reihe(taste('Einschalten'))}</div>`);
    const becher = () => drehe('#mb', `translate(${f1(x)} 202)`); becher();
    finger(svg, { ab: (p) => { x = enge(p[0], 40, 260); becher(); }, zug: (p) => { x = enge(p[0], 40, 260); becher(); } });
    $('#gk').onclick = () => { if (vorbei() || an || frage) return; an = true; $('#gk').disabled = true; $('#gk').textContent = 'Es läuft …'; Ton.klick(); if (NIX) sag('Der Tester sagt: Ventil offen.'); };
    takt(svg, (dt, z) => {
      if (vorbei()) return false; if (frage || !an) return true;
      t += dt; const zeit = Math.min(1, t / DAUER), mitte = 150 + Math.sin(z * 1.15) * 46 + Math.sin(z * 2.3) * 14, aus = t >= DAUER, kegel = EIN ? [[mitte + 34, 1]] : [[mitte - 13, .5], [mitte + 13, .5]], tropft = strahl === 'tropft'; drehe('#mv', `translate(${f1(mitte - 150)} 0)`);
      if (!NIX && !aus) kegel.forEach(([kx, teil]) => { const ok = Math.abs(kx - x) < 26; if (ok) drin += dt / DAUER * teil; else vorbeis += dt / DAUER * teil; if (!ok) lacke = Math.min(1, lacke + dt * .4); }); if (!NIX && !aus && Math.random() < dt * 9) Ton.pfff(.06);
      $('#ms').innerHTML = NIX || aus ? '' : kegel.map(([kx]) => `<path d="M${f1(mitte)} 52L${f1(kx - 9)} 196L${f1(kx + 9)} 196Z" fill="${SAFT}" opacity=".55"/>${wieder(5, (i) => `<circle cx="${f1(mitte + (kx - mitte) * ((z * 2 + i * .2) % 1) + Math.sin(i * 9) * 5 * ((z * 2 + i * .2) % 1))}" cy="${f1(52 + 144 * ((z * 2 + i * .2) % 1))}" r="2" fill="#dff0fa"/>`)}`).join('') + (lacke ? `<ellipse cx="${f1(mitte)}" cy="207" rx="${f1(lacke * 60)}" ry="4" fill="${SAFT}" opacity=".7"/>` : '');
      const h = menge * (drin + (aus ? vorbeis * 0 : 0)) * 1; $('#mf').innerHTML = `<path d="M-${f1(26.200 + h * .05)} ${f1(-h * 1.0 - 1)}H${f1(26.200 + h * .05)}L26 -1H-26Z" fill="${SAFT}" opacity=".9"/>`; $('#mt').textContent = `${Math.round(zeit * 60)} s`; fort(zeit * .8);
      if (aus) {
        nach += dt; if (tropft) { const q = (nach * 1.6) % 1; $('#ml').innerHTML = tropfen(mitte, 58 + q * 130, 4); if (q < dt * 2) Ton.blubb(); } else $('#ml').innerHTML = '';
        if (nach > .2 && nach - dt <= .2) sag('Abgeschaltet. Schau noch einen Moment hin.');
        if (nach > 2.2) {
          frage = true; if (vorbeis > .3 && !NIX) f++;
          frag(NIX ? 'Der Becher ist trocken geblieben. Wie sprüht es?' : `Im Becher und daneben waren es zusammen ${menge} ml. Wie sprüht es?`, 2, [['gut', 'Zwei feine Kegel, dann Schluss'], ['schief', 'Nur ein Strahl, schief'], ['tropft', 'Es tropft nach dem Abschalten'], ['nichts', 'Gar nicht']], strahl, 'Zwei Löcher, zwei Kegel. Und nach dem Abschalten darf nichts mehr kommen.', () => { fort(1); fertig(o, f); }, () => { f++; });
        }
      }
      return true;
    });
  }

  // ---------- Fahrt mit 80 und zwei Sensoren ----------
  function noxfahrt(o) {
    const [vor, nach] = werte(o.j).nox, q = nach / vor, soll = q > 1 ? 'mehr' : q > .5 ? 'halb' : q > .1 ? 'zehntel' : 'fast'; let v = 62, gas = false, gut = 0, f = 0, frage = false, aussen = 0, berg = 0;
    const W = (x) => -130 + x / 140 * 260;
    const svg = rahmen('noxfahrt', { neu: 1, ...o, text: 'Halt das Gas so, dass die Nadel im grünen Feld bleibt. Erst bei ruhiger Fahrt sagen die Sensoren die Wahrheit.' }, `${grundbild(DUNKEL)}${balken}<rect x="-40" y="20" width="380" height="62" fill="#9cc3d6"/><path id="nh" fill="#6d8f63"/><rect x="-40" y="78" width="380" height="8" fill="#3b4346"/>${disc(84, 150, 62, '#11171a', 3)}<path d="M${f1(84 + 52 * Math.sin(W(75) / 57.3))} ${f1(150 - 52 * Math.cos(W(75) / 57.3))}A52 52 0 0 1 ${f1(84 + 52 * Math.sin(W(85) / 57.3))} ${f1(150 - 52 * Math.cos(W(85) / 57.3))}" stroke="${GRUEN}" stroke-width="8" fill="none"/>${wieder(8, (i) => { const w = W(i * 20) / 57.3; return `<path d="M${f1(84 + 56 * Math.sin(w))} ${f1(150 - 56 * Math.cos(w))}L${f1(84 + 47 * Math.sin(w))} ${f1(150 - 47 * Math.cos(w))}" stroke="#cfd8d3" stroke-width="2"/>${tx(f1(84 + 37 * Math.sin(w)), f1(154 - 37 * Math.cos(w)), `${i * 20}`, 10, '#cfd8d3')}`; })}<g id="nn">${L('M84 158V104', ROT, 4)}</g>${disc(84, 150, 7, '#59646a')}${tx(84, 190, '80', 17, '#fff', 'middle', 'id="nv"')}${schirm(160, 92, 126, 118)}${tx(176, 118, 'vor dem Kat', 12, MATT, 'start')}${tx(270, 140, '–', 20, ZWEI, 'end', 'id="n1"')}${tx(176, 166, 'nach dem Kat', 12, MATT, 'start')}${tx(270, 188, '–', 20, EINS, 'end', 'id="n2"')}`, `<div id="la" style="display:contents">${reihe(taste('Gas', 'gk', 'gelb'))}</div>`);
    halten($('#gk'), () => { gas = true; }, () => { gas = false; });
    takt(svg, (dt, z) => {
      if (vorbei()) return false; if (frage) return true;
      berg = Math.sin(z * .7) * 5 + Math.sin(z * 1.7) * 2; v = enge(v + (gas ? 15 : -11) * dt - berg * dt * .6, 30, 128); const im = v > 75 && v < 85; if (im) { gut += dt; aussen = 0; } else { aussen += dt; if (aussen > 3) { aussen = 0; gut = Math.max(0, gut - 1.2); f = Math.min(2, f + 1); sag(v > 85 ? 'Zu schnell. Geh vom Gas und lass ihn ausrollen.' : 'Zu langsam. Halt das Gas.', 'rot'); } }
      drehe('#nn', `rotate(${f1(W(v))} 84 150)`); $('#nv').textContent = String(Math.round(v)); $('#nh').setAttribute('d', `M-40 82V${f1(62 + berg)}${wieder(8, (i) => `L${-40 + (i + 1) * 47.5} ${f1(60 + Math.sin(z * 1.4 + i * 1.3) * 9)}`)}V82Z`);
      const ruhe = enge(gut / 5, 0, 1), wackel = (1 - ruhe) * 60 + 2; if ((z * 6 | 0) !== ((z - dt) * 6 | 0)) { $('#n1').textContent = im ? `${Math.max(0, Math.round(vor + Math.sin(z * 9) * wackel))} ppm` : '– – –'; $('#n2').textContent = im ? `${Math.max(0, Math.round(nach + Math.sin(z * 7) * Math.min(wackel, nach * .5)))} ppm` : '– – –'; }
      fort(ruhe * .8); if (gut >= 5) { frage = true; $('#n1').textContent = `${vor} ppm`; $('#n2').textContent = `${nach} ppm`; $('#la').innerHTML = ''; frag('Die Werte stehen ruhig. Wie viel vom Stickoxid bleibt hinter dem Kat übrig?', 2, [['fast', 'Weniger als ein Zehntel'], ['zehntel', 'Ein Zehntel bis zur Hälfte'], ['halb', 'Mehr als die Hälfte'], ['mehr', 'Mehr, als vorn hineinkommt']], soll, `Teil die untere Zahl durch die obere: ${nach} durch ${vor}.`, () => { fort(1); fertig(o, f); }, () => { f++; }); }
      return true;
    });
  }

  // ---------- Dosierung aus: Was macht der Wert hinten? ----------
  function ohneharn(o) {
    const { nox: [vorn, nach], ohne, echt } = werte(o.j), vor = echt || vorn, MAX = vor > 300 ? 750 : 300, STUFE = vor > 300 ? 200 : 100, X = (t) => 50 + t * 17.6, Y = (p) => 184 - p / MAX * 130, T = 12; let t = 0, w = nach, an = true, zeit = [0, 0], f = 0, frage = false, weg = 0; const spur = [];
    const svg = rahmen('ohneharn', { neu: 1, ...o, text: 'Der Motor läuft mit 2.000 Umdrehungen. Schalt die Dosierung ab, schau eine Weile zu und schalt sie wieder ein.' }, `${grundbild(GRUND)}${balken}${schirm(12, 20, 276, 190)}${wieder(4, (i) => tx(44, Y(i * STUFE) + 4, `${i * STUFE}`, 11, MATT, 'end') + `<path d="M50 ${f1(Y(i * STUFE))}H270" stroke="#4b5b61" stroke-width="1"/>`)}<path d="M50 ${f1(Y(vorn))}H270" stroke="${ZWEI}" stroke-width="1.600" stroke-dasharray="5 5"/>${tx(268, Y(vorn) - 5, `vorn ${vorn}`, 11, ZWEI, 'end')}${tx(24, 42, 'nach dem Kat', 12, MATT, 'start')}<path id="ok" fill="none" stroke="${EINS}" stroke-width="3"/>${tx(268, 46, '', 18, '#fff', 'end', 'id="ow"')}<g id="ot"></g>`, `<div id="la" style="display:contents">${reihe(taste('Dosierung aus'))}</div>`);
    $('#gk').onclick = () => { if (vorbei() || frage) return; if (!an && zeit[0] < 4) return sag('Schau noch ein wenig länger zu.'); an = !an; $('#gk').textContent = an ? 'Dosierung läuft' : 'Dosierung ein'; if (an) $('#gk').disabled = true; Ton.klack(); };
    takt(svg, (dt, z) => {
      if (vorbei()) return false; if (frage) return true; if (!an) { zeit[0] += dt; weg += dt; } else if (zeit[0]) zeit[1] += dt;
      const max = vor * .94, ziel = ohne === 'starr' ? nach : an ? nach : ohne === 'steigt' ? max : ohne === 'faellt' ? (weg < 3.4 ? 35 : 150) : ohne === 'hoch' ? nach + 80 : nach; w += (ziel - w) * Math.min(1, dt * (ohne === 'faellt' && weg < 3.4 ? 1.3 : .8));
      t += dt; if (t > T) { t = T; spur.forEach((q) => { q[0] -= dt; }); while (spur.length && spur[0][0] < 0) spur.shift(); }
      const jetzt = ohne === 'starr' ? nach : w + Math.sin(z * 11) * 2.4 + Math.sin(z * 5.3) * 2; spur.push([t, jetzt]); $('#ok').setAttribute('d', `M${spur.filter((_, i) => i % 3 === 0).concat([spur[spur.length - 1]]).map(([a, b]) => `${f1(X(a))} ${f1(Y(b))}`).join('L')}`); $('#ow').textContent = `${Math.round(jetzt)} ppm`;
      fort(enge(zeit[0] / 5, 0, 1) * .5 + enge(zeit[1] / 2.4, 0, 1) * .4); if (!an && zeit[0] > 5 && zeit[0] - dt <= 5) sag('Lang genug. Schalt sie jetzt wieder ein.');
      if (zeit[1] > 2.4) { frage = true; const s = ohne === 'gleich' || ohne === 'hoch' ? 'kaum' : ohne; frag('Was hat der Wert hinten gemacht, als kein AdBlue mehr kam?', 2, [['steigt', 'Er ist weit gestiegen'], ['faellt', 'Er ist zuerst gesunken'], ['starr', 'Er war wie angenagelt'], ['kaum', 'Er hat sich kaum bewegt']], s, 'Schau die Kurve ab der Stelle an, wo du abgeschaltet hast. Ein lebendiger Sensor zittert immer ein wenig.', () => { fort(1); fertig(o, f); }, () => { f++; }); }
      return true;
    });
  }

  // ---------- Stecker vom Tank: drei Stromkreise durchmessen ----------
  function heizkreise(o) {
    const { heiz: [ta, le], fuehler } = werte(o.j), PIN = [[74, 92], [140, 92], [206, 92], [74, 150], [140, 150], [206, 150]], KREIS = { tank: [0, 3], leitung: [1, 4], fuehler: [2, 5] }, NAME = { tank: 'Heizung Tank', leitung: 'Heizung Leitung', fuehler: 'Temperaturfühler' }, WERT = { tank: ta, leitung: le, fuehler }; let rot = -1, f = 0, reihen = ['tank', 'leitung', 'fuehler'], i = 0, warten = false; const werteText = (k) => (WERT[k] === 'OL' ? 'OL' : `${komma(WERT[k], 1)} ${k === 'fuehler' ? 'kΩ' : 'Ω'}`);
    const svg = rahmen('heizkreise', { neu: 1, ...o, text: 'Miss die Heizung vom Tank. Tipp nacheinander die beiden Stifte an, die zu ihr gehören. Der Plan steht oben.' }, `${grundbild(GRUND)}${balken}${box(40, 60, 200, 122, 16, KUNST)}${box(120, 48, 40, 14, 4, '#3f4a4f')}${PIN.map(([x, y]) => disc(x, y, 21, '#171c1e', 1.4) + disc(x, y, 11, STAHL, 1.6)).join('')}${[['1', 0], ['2', 1], ['3', 2], ['4', 3], ['5', 4], ['6', 5]].map(([n, k]) => tx(PIN[k][0] + 24, PIN[k][1] - 14, n, 13, HELL)).join('')}${tx(74, 40, '1+4 Tank', 13, HEIZ)}${tx(150, 40, '2+5 Leitung', 13, HEIZ)}${tx(236, 40, '3+6 Fühler', 13, EINS)}<g id="hk"></g>${schirm(196, 180, 98, 34)}${tx(245, 203, '– – –', 17, '#fff', 'middle', 'id="hw"')}`, PLATZ_UNTEN);
    const spitze = (n, col) => L(`M${PIN[n][0]} ${PIN[n][1]}L${PIN[n][0] - 26} ${PIN[n][1] + 34}`, O, 9) + L(`M${PIN[n][0]} ${PIN[n][1]}L${PIN[n][0] - 26} ${PIN[n][1] + 34}`, col, 6) + disc(...PIN[n], 5, '#dfe5e7', 1), zeig = (b = -1) => { $('#hk').innerHTML = (rot >= 0 ? spitze(rot, ROT) : '') + (b >= 0 ? spitze(b, '#111') : ''); };
    finger(svg, { ab: (p) => {
      if (vorbei() || warten || i > 2) return; const n = PIN.findIndex(([x, y]) => Math.hypot(p[0] - x, p[1] - y) < 28); if (n < 0) return; const soll = KREIS[reihen[i]];
      if (!soll.includes(n)) { f++; Ton.nein(); return sag(`Der gehört nicht zu diesem Stromkreis. Schau oben nach: ${NAME[reihen[i]]}.`, 'rot'); }
      if (rot < 0) { rot = n; zeig(); Ton.klick(); return sag('Die rote Spitze sitzt. Jetzt der zweite Stift.'); } if (rot === n) return;
      zeig(n); warten = true; const w = werteText(reihen[i]); $('#hw').textContent = w; if (w === 'OL') Ton.tack(.4); else Ton.pling(); sag(`${NAME[reihen[i]]}: ${w === 'OL' ? '„OL“, keine Verbindung' : w}.`, w === 'OL' ? 'rot' : 'gut');
      setTimeout(() => { if (vorbei()) return; i++; fort(i / 4); rot = -1; warten = false; zeig(); if (i < 3) { $('#hw').textContent = '– – –'; sag(`Und jetzt: ${NAME[reihen[i]]}.`); } else { const s = ta === 'OL' && le === 'OL' ? 'alle' : ta === 'OL' ? 'tank' : le === 'OL' ? 'leitung' : fuehler < 2 ? 'fuehler' : 'gut'; $('#hw').textContent = 'fertig'; frag(`Tank ${werteText('tank')}, Leitung ${werteText('leitung')}, Fühler ${werteText('fuehler')}. Was fällt auf?`, 2, [['gut', 'Alles in Ordnung'], ['tank', 'Tankheizung hin'], ['leitung', 'Leitung heizt nicht'], ['fuehler', 'Fühler ist hin'], ['alle', 'Alles getrennt']], s, 'Ein Heizdraht hat ein paar Ohm, der Fühler rund 10 kΩ. Unter 2 ist er hin.', () => { fort(1); fertig(o, f); }, () => { f++; }); } }, 1300);
    } });
    zeig();
  }

  // ---------- Heizung an, Stoppuhr läuft ----------
  function waermeuhr(o) {
    const { warm } = werte(o.j); let t = 0, an = false, f = 0, frage = false;
    const svg = rahmen('waermeuhr', { neu: 1, ...o, text: 'Schalt die Heizung ein und nach genau einer Minute wieder aus. Die Uhr läuft im Zeitraffer.' }, `${grundbild(GRUND)}${balken}${disc(92, 122, 72, '#e9ece6', 3)}${wieder(12, (i) => { const w = i * 30 / 57.3; return `<path d="M${f1(92 + 66 * Math.sin(w))} ${f1(122 - 66 * Math.cos(w))}L${f1(92 + 57 * Math.sin(w))} ${f1(122 - 57 * Math.cos(w))}" stroke="${O}" stroke-width="${i % 3 ? 2 : 4}"/>`; })}${box(84, 40, 16, 12, 3, STAHL)}${tx(92, 80, '60', 15, O)}<g id="wz">${L('M92 132V62', ROT, 4)}</g>${disc(92, 122, 6, O, 0)}<rect x="186" y="50" width="96" height="140" rx="12" fill="${KUNST}" stroke="${O}" stroke-width="2"/><rect x="192" y="96" width="84" height="88" rx="7" fill="${SAFT}"/><path id="wd" d="M234 178V108" stroke="${HEIZ}" stroke-width="0"/><g id="ww"></g>${tx(234, 80, '3 °C', 19, '#fff', 'middle', 'id="wt"')}`, `<div id="la" style="display:contents">${reihe(taste('Heizung ein'))}</div>`);
    $('#gk').onclick = () => {
      if (vorbei() || frage) return; if (!an) { an = true; t = 0; $('#gk').textContent = 'Heizung aus'; Ton.klack(); return; }
      if (t < 54) { sag(`Erst ${Math.round(t)} Sekunden. Warte bis eine Minute um ist.`, 'rot'); return Ton.nein(); }
      an = false; frage = true; Ton.klack(); if (t > 68) f++; fort(.7); frag(`${Math.round(t)} Sekunden. Um wie viel ist der Tank wärmer geworden?`, 3, [['0', 'Gar nicht'], [String(warm || 4), `${warm || 4} Grad`], ['15', '15 Grad']], String(warm), 'Am Anfang standen 3 °C da. Rechne den Unterschied zu dem aus, was jetzt dasteht.', () => { fort(1); fertig(o, f); }, () => { f++; });
    };
    takt(svg, (dt, z) => { if (vorbei()) return false; if (!an) return true; t += dt * 9; if (t > 90) { t = 90; } drehe('#wz', `rotate(${f1(t * 6)} 92 122)`); const g = enge(t / 60, 0, 1) * warm; $('#wt').textContent = `${Math.round(3 + g)} °C`; $('#ww').innerHTML = warm ? wieder(3, (i) => L(`M${212 + i * 22} ${f1(172 - ((z * 22 + i * 9) % 26))}q5 -7 0 -14q-5 -7 0 -14`, HEIZ, 3, .8)) : ''; fort(enge(t / 60, 0, 1) * .6); if ((t | 0) !== ((t - dt * 9) | 0) && (t | 0) % 5 === 0) Ton.tack(.2); return true; });
  }

  // ---------- Unter dem Auto: Lampe über alle vier Stellen führen ----------
  function krustenlampe(o) {
    const { kruste } = werte(o.j), c = o.c, S = .55, LINKS = 8, zeichne = SCENES.adblue.teile.filter((t) => !o.j.raus.includes(`adblue.${t.id}`)).map((t) => t.d(c, o.j)).join(''), ORT = [['duese', 118, 148], ['leitung', 182, 246], ['stecker', 316, 302], ['tank', 270, 200]].map(([k, x, y]) => [k, LINKS + x * S, y * S]), seh = [0, 0, 0, 0]; let lx = 236, ly = 30, f = 0, frage = false;
    const svg = rahmen('krustenlampe', { neu: 1, ...o, text: 'Das Auto steht auf der Bühne, und es ist finster darunter. Führ die Lampe zu Ventil, Leitung, Stecker und Tank und bleib überall kurz stehen.' }, `<defs><clipPath id="kc"><circle id="kk" r="30"/></clipPath><g id="ka" transform="translate(${LINKS} 0) scale(${S})">${SCENES.adblue.bg(c, o.j)}${zeichne}</g></defs><rect x="-40" y="-10" width="380" height="250" fill="#161c1c"/><g opacity=".2"><use href="#ka"/></g><g clip-path="url(#kc)"><use href="#ka"/></g><circle id="kr" r="30" fill="#fff6c8" fill-opacity=".08" stroke="#fff6c8" stroke-width="2" stroke-opacity=".7"/>${balken}${ORT.map(([k], i) => `<g id="kl${i}" opacity=".45">${tx(226, 104 + i * 26, { duese: 'Ventil', leitung: 'Leitung', stecker: 'Stecker', tank: 'Tank' }[k], 14, HELL, 'start')}${disc(217, 99 + i * 26, 5, '#4b5b61', 1)}</g>`).join('')}`, PLATZ_UNTEN);
    const setz = () => { ['#kk', '#kr'].forEach((q) => at(q, { cx: f1(lx), cy: f1(ly) })); }; setz();
    finger(svg, { ab: (p) => { [lx, ly] = p; setz(); }, zug: (p) => { [lx, ly] = p; setz(); } });
    takt(svg, (dt) => {
      if (vorbei()) return false; if (frage) return true;
      ORT.forEach(([k, x, y], i) => { if (seh[i] >= .8 || Math.hypot(x - lx, y - ly) > 20) return; seh[i] += dt; if (seh[i] >= .8) { Ton.klick(); $(`#kl${i}`).setAttribute('opacity', 1); $(`#kl${i} circle`).setAttribute('fill', GRUEN); fort(seh.filter((v) => v >= .8).length / 5); } });
      if (seh.every((v) => v >= .8)) { frage = true; frag('Alles abgeleuchtet. Wo wächst etwas Weißes?', 2, [['', 'Nirgends'], ['duese', 'Am Dosierventil'], ['leitung', 'An der Leitung'], ['stecker', 'Am Stecker vom Tank']], kruste, 'Leuchte die Stellen noch einmal ab. Weiße Klumpen gehören nirgends hin.', () => { fort(1); fertig(o, f); }, () => { f++; }); }
      return true;
    });
  }

  // ---------- Endoskop durch das Loch vom Dosierventil ----------
  function mischerblick(o) {
    const zu = werte(o.j).mischer === 'zu'; let tiefe = 0, dreh = 0, f = 0, frage = false, stoss = 0, gesehen = [0, 0];
    const blech = (i) => { const w = i * 60; return `<g transform="rotate(${w} 0 0)"><path d="M-9 -84L9 -84L16 -26L-4 -22Z" fill="${i % 2 ? '#8b959a' : '#a7b1b5'}" stroke="${O}" stroke-width="1.500"/><path d="M-3 -80L4 -30" stroke="#fff" stroke-width="1.400" opacity=".4"/></g>`; };
    const klumpen = Array.from({ length: 22 }, (_, i) => { const w = i * 2.39996, r = 18 + (i * 37 % 62); return disc(f1(Math.cos(w) * r), f1(Math.sin(w) * r), 7 + (i * 5 % 9), i % 3 ? WEISS : '#dfe2da', 1); }).join('');
    const svg = rahmen('mischerblick', { neu: 1, ...o, text: 'Schieb die Kamera mit dem Finger langsam nach oben hinein. Dreh sie dann nach links und rechts, bis du rundherum alles gesehen hast.' }, `${grundbild(GRUND)}${balken}<defs><clipPath id="mk"><circle cx="118" cy="118" r="90"/></clipPath><radialGradient id="mg"><stop offset="0" stop-color="#0d0f10"/><stop offset=".55" stop-color="#2c2a27"/><stop offset="1" stop-color="#6f655b"/></radialGradient></defs><circle cx="118" cy="118" r="95" fill="${DUNKEL}" stroke="${O}" stroke-width="3"/><g clip-path="url(#mk)"><rect x="20" y="20" width="200" height="200" fill="#1a1715"/><g id="mr"></g></g>${box(236, 34, 44, 170, 10, '#3a4347')}<path d="M258 190V50" stroke="#22292c" stroke-width="8" stroke-linecap="round"/><g id="mw">${disc(258, 190, 11, GELB, 1.6)}</g>${tx(258, 28, 'Mischer', 12, MATT)}`, PLATZ_UNTEN);
    const mal = () => { const s = .28 + tiefe * .95; $('#mr').innerHTML = `<g transform="translate(118 118) scale(${f1(s * 100) / 100}) rotate(${f1(dreh)})"><circle r="96" fill="url(#mg)" stroke="#59504a" stroke-width="10"/>${wieder(6, blech)}${zu ? klumpen : `<circle r="17" fill="#8a7446"/><circle r="17" fill="none" stroke="#5d4c2a" stroke-width="2"/>`}</g>`; drehe('#mw', `translate(0 ${f1(-tiefe * 136)})`); }; mal();
    finger(svg, { zug: (p, [dx, dy]) => {
      if (vorbei() || frage) return;
      if (Math.abs(dy) >= Math.abs(dx)) { if (dy < -13 && tiefe > .35) { if (!stoss) { stoss = 1; f++; Ton.klong(.3); brumm(30); sag('Langsam! Die Linse stößt an ein Blech.', 'rot'); setTimeout(() => { stoss = 0; }, 900); } return; } tiefe = enge(tiefe - dy / 170, 0, 1); }
      else if (tiefe > .8) { dreh += dx * .8; if (dx < 0) gesehen[0] += -dx * .8; else gesehen[1] += dx * .8; } else if (Math.abs(dx) > 6) sag('Zuerst weiter hinein, dann drehen.');
      fort(tiefe * .5 + (enge(gesehen[0] / 60, 0, 1) + enge(gesehen[1] / 60, 0, 1)) * .2); mal(); if (tiefe > .8 && !gesehen[0] && !gesehen[1]) sag('Nah genug. Dreh sie jetzt nach links und nach rechts.');
      if (gesehen[0] > 60 && gesehen[1] > 60) { frage = true; frag('Rundherum gesehen. Wie schaut es zwischen den Blechen aus?', 2, [['frei', 'Blankes Blech, freie Bahn'], ['zu', 'Weiße Klumpen']], zu ? 'zu' : 'frei', 'Schau in die Mitte: Kommt dort noch Abgas durch?', () => { fort(1); fertig(o, f); }, () => { f++; }); }
    } });
  }

  // ---------- Zündung aus: Wie lange surrt es noch? ----------
  function nachsaugen(o) {
    const { rueck } = werte(o.j); let an = true, t = 0, f = 0, frage = false, mal = 0;
    const svg = rahmen('nachsaugen', { neu: 1, ...o, text: 'Das Stethoskop sitzt an der Pumpe. Schalt die Zündung aus und drück auf Stopp, sobald du nichts mehr siehst und hörst.' }, `${grundbild(GRUND)}${balken}${box(26, 74, 116, 66, 10, '#38434a')}${disc(60, 107, 20, STAHL)}${disc(110, 107, 20, STAHL)}<g id="nq"><path d="M60 97v18M54 109l6 6l6 -6" stroke="${O}" stroke-width="3" fill="none"/><path d="M110 117v-18M104 105l6 -6l6 6" stroke="${O}" stroke-width="3" fill="none"/></g>${disc(84, 150, 12, STAHL)}<path d="M84 162Q90 206 150 204T236 160" stroke="${DUNKEL}" stroke-width="7" fill="none"/>${tx(84, 62, 'Pumpenmodul', 13, HELL)}${schirm(164, 60, 124, 92)}<path id="nw" fill="none" stroke="${GRUEN}" stroke-width="2.600"/>${tx(226, 142, '0,0 s', 18, '#fff', 'middle', 'id="nt"')}`, `<div id="la" style="display:contents">${reihe(taste('Zündung aus'))}</div>`);
    $('#gk').onclick = () => {
      if (vorbei() || frage) return; if (an) { an = false; t = 0; $('#gk').textContent = 'Stopp'; Ton.klack(); return; }
      const ab = t - rueck; if (ab < -.25) { mal++; f++; an = true; $('#gk').textContent = 'Zündung aus'; sag('Zu früh, sie läuft noch. Einmal Zündung ein, und noch einmal von vorn.', 'rot'); return Ton.nein(); }
      if (ab > 2.4) f++; frage = true; Ton.klick(); fort(.7); frag('Still. Hat sie nach dem Abschalten noch gesaugt?', 2, [['ja', rueck > 7 ? 'Ja, auffallend lang' : 'Ja, ein paar Sekunden'], ['nein', 'Nein, sofort Ruhe']], rueck ? 'ja' : 'nein', 'Schau auf die grüne Linie: War sie nach dem Abschalten gleich flach?', () => { fort(1); fertig(o, f); }, () => { f++; });
    };
    takt(svg, (dt, z) => {
      if (vorbei()) return false; if (frage) { return true; } if (!an) t += dt; const laut = an ? .25 : t < rueck ? 1 : 0; if (!an && t < rueck && Math.random() < dt * 14) Ton.tack(.18);
      $('#nw').setAttribute('d', `M174 98${wieder(26, (i) => `L${f1(178 + i * 4)} ${f1(98 + Math.sin(z * 30 + i * 1.9) * 22 * laut * (i % 2 ? 1 : .6))}`)}`); if (!an) $('#nt').textContent = `${komma(t, 1)} s`; drehe('#nq', laut === 1 ? `translate(0 ${f1(Math.sin(z * 50) * 1.6)})` : 'translate(0 0)'); return true;
    });
  }

  // ---------- Stecker ins Licht drehen, dann Spannung messen ----------
  function steckerlicht(o) {
    const { kruste, volt } = werte(o.j), weiss = kruste === 'stecker', soll = weiss ? 'weiss' : volt ? 'gut' : 'null'; let w = 70, f = 0, stufe = 0, ruhig = 0, frage = false;
    const PIN = [[-26, -16], [0, -16], [26, -16], [-26, 14], [0, 14], [26, 14]];
    const svg = rahmen('steckerlicht', { neu: 1, ...o, text: 'Dreh den Stecker mit dem Finger nach links oder rechts, bis das Licht gerade hineinfällt.' }, `${grundbild(DUNKEL)}${balken}<path id="sl" d="M250 20L110 200L230 220Z" fill="#fff6c8" opacity=".1"/>${box(226, 12, 60, 26, 8, GELB)}<g id="sg"></g>${schirm(196, 160, 96, 44)}${tx(244, 189, '– – –', 19, '#fff', 'middle', 'id="sv"')}`, PLATZ_UNTEN);
    const mal = () => { const q = Math.cos(w / 57.3), hell = Math.abs(w) < 14; $('#sg').innerHTML = `<g transform="translate(118 122)">${L('M0 40Q-10 110 -80 120', KUNST, 15)}<g transform="scale(${f1(Math.max(.2, q) * 100) / 100} 1)">${box(-62, -46, 124, 92, 14, '#3a4549')}${box(-46, -34, 92, 66, 8, hell ? '#59666b' : '#14191b')}${PIN.map(([x, y], i) => (hell ? disc(x, y, 8, weiss && (i === 1 || i === 4) ? '#5f9d72' : '#d9b45c', 1.4) : disc(x, y, 8, '#20272a', 1))).join('')}${hell && weiss ? [[-12, -4, 7], [2, 0, 9], [14, -2, 6], [-4, 24, 6], [12, 22, 5], [-34, 2, 5]].map(([x, y, r]) => disc(x, y, r, WEISS, 1)).join('') : ''}</g></g>`; }; mal();
    finger(svg, { zug: (p, d) => { if (vorbei() || stufe) return; w = enge(w - d[0] * .7, -80, 80); mal(); } });
    takt(svg, (dt) => {
      if (vorbei()) return false; if (stufe || frage) return true; ruhig = Math.abs(w) < 13 ? ruhig + dt : 0; fort(ruhig * .5);
      if (ruhig > .9) { stufe = 1; w = 0; mal(); Ton.klick(); fort(.5); sag('So sieht man hinein. Schalt jetzt die Zündung ein, das Messgerät steckt schon.'); $('#la').innerHTML = reihe(taste('Zündung ein')); $('#gk').onclick = () => { if (vorbei() || frage) return; frage = true; Ton.klack(); $('#sv').textContent = `${komma(volt, 1)} V`; fort(.75); frag('Was siehst du im Stecker, und was steht am Messgerät?', 1, [['gut', 'Blanke Stifte, Spannung ist da'], ['null', 'Blanke Stifte, aber keine Spannung'], ['weiss', 'Weißer Belag und grüne Stifte']], soll, 'Schau zuerst die Stifte an, dann die Zahl.', () => { fort(1); fertig(o, f); }, () => { f++; }); }; }
      return true;
    });
  }

  // ---------- Blauer Deckel: langsam aufdrehen und lauschen ----------
  function zischdeckel(o) {
    const { zisch } = werte(o.j), ZIEL = 330; let w = 0, f = 0, frage = false, luft = 0, tempo = 0, warn = 0, zeit = 0;
    const svg = rahmen('zischdeckel', { neu: 1, ...o, text: 'Dreh den blauen Deckel mit dem Finger langsam gegen den Uhrzeiger auf und hör genau hin.' }, `${grundbild('#7b8a92')}${balken}${box(30, 34, 240, 168, 20, '#3b4649')}${disc(92, 118, 40, '#15191b', 2.4)}${box(74, 111, 36, 14, 5, '#3c464a')}${tx(92, 184, 'Diesel', 13, HELL)}<g id="zl"></g><g id="zd">${disc(196, 118, 46, BLAU, 2.6)}${ring(196, 118, 38, 4, '#4d88c8')}${box(160, 109, 72, 18, 7, '#1f4f86')}${tx(196, 123, 'AdBlue', 13, '#fff')}</g>`, PLATZ_UNTEN);
    const dreher = kreisen((deg) => { if (vorbei() || frage) return; tempo += Math.abs(deg); w = enge(w - deg, 0, ZIEL); drehe('#zd', `rotate(${f1(-w)} 196 118)`); fort(w / ZIEL * .8); });
    finger(svg, { ab: (p) => dreher.ab(p), zug: (p) => dreher.zug(p) });
    takt(svg, (dt, z) => {
      if (vorbei()) return false; if (frage) return true; const schnell = tempo / Math.max(dt, .001); tempo = 0; warn = enge(warn + (schnell > 900 ? dt : -dt), 0, 1); if (warn > .5) { warn = 0; f = Math.min(2, f + 1); sag('Langsamer! So hörst du nur dich selbst.', 'rot'); }
      const zischt = zisch && w > 60 && w < 250; if (zischt) { zeit += dt; if (Math.random() < dt * 12) Ton.pfff(.12); } $('#zl').innerHTML = zischt ? wieder(5, (i) => { const a = (i * 72 + z * 40) / 57.3, r = 80 - ((z * 60 + i * 13) % 28); return L(`M${f1(196 + Math.cos(a) * r)} ${f1(118 + Math.sin(a) * r)}L${f1(196 + Math.cos(a) * (r - 14))} ${f1(118 + Math.sin(a) * (r - 14))}`, '#dff0fa', 3, .9); }) : '';
      if (w >= ZIEL) { frage = true; if (zisch) Ton.plopp(); $('#zl').innerHTML = ''; frag('Offen. Was hast du beim Aufdrehen bemerkt?', 2, [['nichts', 'Gar nichts, er ging leise auf'], ['zisch', 'Es hat lange gezischt']], zisch ? 'zisch' : 'nichts', zisch ? 'Da waren Striche rund um den Deckel, und sie liefen nach innen: Der Tank hat Luft geholt.' : 'Es war die ganze Zeit still.', () => { fort(1); fertig(o, f); }, () => { f++; }); }
      return true;
    });
  }

  // ---------- Abgasklappe am Tester auf und zu ----------
  function klappenfahrt(o) {
    const fest = werte(o.j).klappe === 'fest'; let w = 0, ziel = 0, f = 0, frage = false, n = 0, mal = 0;
    const svg = rahmen('klappenfahrt', { neu: 1, ...o, text: 'Fahr die Klappe mit dem Knopf zweimal zu und wieder auf. Warte jedes Mal, bis sie steht.' }, `${grundbild(GRUND)}${balken}${disc(116, 128, 76, ABGAS, 3)}${disc(116, 128, 60, '#1c1917', 2.4)}<g id="kf"></g>${box(196, 104, 26, 16, 3, STAHL)}${box(214, 74, 66, 76, 8, '#2f383c')}<g id="kg"></g>${tx(247, 68, 'Stellmotor', 12, HELL)}${tx(247, 172, 'auf', 17, '#fff', 'middle', 'id="kt"')}`, `<div id="la" style="display:contents">${reihe(taste('Klappe zu'))}</div>`);
    const setz = (z = 0) => { const b = Math.max(4, 58 * Math.sin(w / 57.3)); $('#kf').innerHTML = `<ellipse cx="116" cy="128" rx="${f1(b)}" ry="58" fill="${fest ? '#8a4a24' : '#9aa3a7'}" stroke="${O}" stroke-width="2"/><path d="M116 62V194" stroke="${fest ? '#6d3a1c' : '#d3d8da'}" stroke-width="6"/>`; $('#kg').innerHTML = `<g transform="rotate(${f1(z)} 247 112)">${Zeichne.gear(247, 112, 20, 10, '#8b969b')}</g>`; }; setz();
    $('#gk').onclick = () => { if (vorbei() || frage) return; if (mal > 0) return sag('Warte, bis der Motor steht.'); ziel = ziel ? 0 : 90; mal = 1.2; $('#gk').textContent = ziel ? 'Klappe auf' : 'Klappe zu'; Ton.surr(.4); };
    takt(svg, (dt, z) => {
      if (vorbei()) return false; if (frage) return true;
      if (mal > 0) { mal -= dt; if (!fest) w += (ziel - w) * Math.min(1, dt * 5); setz(fest ? Math.sin(z * 60) * 4 : (ziel ? 1 : -1) * mal * 260); if (mal <= 0) { mal = 0; n++; if (!fest) { w = ziel; Ton.klack(); } setz(); $('#kt').textContent = fest ? 'auf?' : ziel ? 'zu' : 'auf'; if (fest) sag('Es hat gebrummt. Bewegt hat sich nichts.'); fort(n / 5); if (n === 4) { frage = true; frag('Zweimal zu und auf. Was hat die Klappe gemacht?', 2, [['gut', 'Sie geht zu und auf'], ['fest', 'Der Motor brummt, sie steht']], fest ? 'fest' : 'gut', 'Schau auf die Scheibe im Rohr, nicht auf den Motor.', () => { fort(1); fertig(o, f); }, () => { f++; }); } } }
      return true;
    });
  }

  // ---------- Tank füllen: langsam, sonst schäumt es aus dem Rohr ----------
  function harnfuellen({ st, soll, car, j }, fertigGefuellt) {
    const START = inhalt(car, j), PLATZ = Math.max(.2, soll - START), da = Spiel.G.stoff[st], MIN = Math.min(3.8, PLATZ * .85), col = st === 'duenger' ? '#d9e3c4' : SAFT; let v = 0, kipp = 0, schaum = 0, f = 0, lache = 0, zu = false;
    const o = { neu: 1, titel: 'AdBlue einfüllen', text: 'Zieh den Kanister mit dem Finger nach oben, dann rinnt es schneller. Steigt im Rohr der Schaum, geh wieder hinunter.', ab: () => {}, fertig() {} };
    const svg = rahmen('harnfuellen', o, `${grundbild('#7b8a92')}${balken}<path d="M168 70H214V126L236 146V206H150V146L168 126Z" fill="#cfd6d2" stroke="${O}" stroke-width="2.400"/><g id="hf"></g><path d="M162 64h58" stroke="${BLAU}" stroke-width="9" stroke-linecap="round"/><g id="hs"></g><g id="hk">${box(-26, -34, 52, 78, 9, '#e8ece8')}${box(-12, -47, 24, 14, 4, BLAU)}${box(-20, -14, 40, 30, 4, BLAU)}${tx(0, 6, 'AdBlue', 11, '#fff')}</g><g id="hl"></g>${tx(26, 194, '0,0 l', 24, '#fff', 'start', 'id="hw"')}${tx(26, 210, 'eingefüllt', 12, '#e3e9e4', 'start')}`, `<div id="la" style="display:contents">${reihe(taste('Kanister absetzen'))}</div>`);
    const mal = (z = 0) => {
      const fuell = enge((START + v) / soll, 0, 1.03), rohr = enge((v - PLATZ) / .35, 0, 1), h = fuell * 58, sch = schaum * 52, oben = 148 - rohr * 60, fluss = kipp > .08 && v < da;
      $('#hf').innerHTML = `<path d="M152 ${f1(204 - Math.min(56, h))}H234V204H152Z" fill="${col}"/>${rohr ? `<rect x="170" y="${f1(oben)}" width="42" height="${f1(150 - oben)}" fill="${col}"/>` : ''}${sch > 2 ? `<g fill="#fff" stroke="#b9c9cf" stroke-width="1">${wieder(Math.ceil(sch / 7) * 3, (i) => `<circle cx="${176 + (i % 3) * 15 + Math.sin(z * 5 + i) * 2}" cy="${f1(Math.min(146, oben) - Math.floor(i / 3) * 7 - 3)}" r="7"/>`)}</g>` : ''}`;
      drehe('#hk', `translate(${f1(96 + kipp * 26)} ${f1(74 - kipp * 26)}) rotate(${f1(18 + kipp * 88)})`);
      const w = (18 + kipp * 88) / 57.3, mx = 96 + kipp * 26 + Math.sin(w) * 47, my = 74 - kipp * 26 - Math.cos(w) * 47; $('#hs').innerHTML = fluss ? `<path d="M${f1(mx)} ${f1(my)}Q190 ${f1(my - 2)} 191 ${f1(Math.min(146, oben))}" stroke="${col}" stroke-width="${f1(3 + kipp * 8)}" fill="none" stroke-linecap="round"/>` : '';
      $('#hl').innerHTML = lache ? `<path d="M222 66q${f1(12 + lache * 9)} 6 ${f1(8 + lache * 7)} ${f1(40 + lache * 30)}" stroke="${WEISS}" stroke-width="${f1(4 + lache * 3)}" fill="none" stroke-linecap="round" opacity=".9"/>` : ''; $('#hw').textContent = `${komma(v, 1)} l`;
    }; mal();
    finger(svg, { zug: (p, d) => { kipp = enge(kipp - d[1] / 95, 0, 1); }, ab: () => {} });
    $('#gk').onclick = () => { if (vorbei() || zu) return; if (v < MIN) return sag(v >= da - .05 ? 'Der Kanister ist leer, und es ist noch zu wenig. Kauf mehr davon.' : 'Da fehlt noch viel. Weniger als vier Liter merkt der Tank gar nicht.', 'rot'); zu = true; o.fertig = () => fertigGefuellt(v, ''); ende(f, f ? 'Voll, aber es ist etwas danebengegangen. Mit Wasser abspülen, sonst wird es weiß und klebt.' : PLATZ < 1 ? 'Mehr geht nicht hinein. Der Tank war schon voll.' : 'Voll, und kein Tropfen daneben.'); };
    takt(svg, (dt, z) => {
      if (vorbei()) return false; if (zu) return true; const fluss = v < da ? kipp * kipp * 2.6 : 0; v = Math.min(da, v + fluss * dt); if (fluss > .1 && Math.random() < dt * 9) Ton.blubb();
      schaum = enge(schaum + (fluss > 1.25 ? (fluss - 1.25) * 1.1 : -.55) * dt, 0, 1.05); const voll = v >= PLATZ + .35; if (schaum >= 1 || voll) { f = Math.min(3, f + 1); lache = Math.min(3, lache + 1); schaum = .45; kipp = 0; if (voll) v = PLATZ + .1; Ton.nein(); brumm(40); sag(voll ? 'Es kommt schon heraus. Voll ist voll.' : 'Übergeschäumt! Kipp den Kanister nicht so weit.', 'rot'); } else if (v > PLATZ + .02 && v - fluss * dt <= PLATZ + .02) sag('Es steht im Rohr. Setz den Kanister ab.', 'gut');
      fort(enge(v / PLATZ, 0, 1)); mal(z); return true;
    });
  }

  // ---------- Dosierventil: warmes Wasser statt Nadel ----------
  function kristallbad(o) {
    let rest = 1, f = 0, x = 150, stufe = 0, blas = 0;
    const svg = rahmen('kristallbad', { neu: 1, ...o, text: 'Zwischen den beiden Löchern sitzt es weiß und hart. Womit bekommst du es weg?' }, `${grundbild(GRUND)}${balken}<rect x="-40" y="196" width="380" height="30" fill="#6b5236"/><path d="M-40 196H340" stroke="${O}" stroke-width="2"/><g id="kb"></g><path d="M66 82V180Q66 196 82 196H218Q234 196 234 180V82" fill="rgba(200,226,236,.25)" stroke="#dbe6ea" stroke-width="3"/><g id="kv"></g>`, PLATZ_UNTEN);
    const PFROPF = [[-13, 0, 8], [-4, 5, 9], [6, 3, 8], [14, -1, 6], [-18, -7, 6], [18, -9, 5], [0, 12, 6], [-10, 10, 5]];
    const mal = (z = 0) => { $('#kv').innerHTML = `<g transform="translate(${f1(x)} ${stufe ? 122 : 60})">${box(-22, -64, 44, 38, 6, '#5d6a70')}${box(-13, -28, 26, 26, 3, STAHL)}${disc(-5, -3, 2.4, DUNKEL, 0)}${disc(5, -3, 2.4, DUNKEL, 0)}${rest > .02 ? PFROPF.map(([a, b, r], i) => (r * rest > 1 + i * .12 ? disc(a, b, f1(r * (.3 + rest * .7)), WEISS, 1) : '')).join('') : ''}</g>`; $('#kb').innerHTML = stufe ? `<path d="M68 104Q110 ${f1(100 + Math.sin(z * 4) * 3)} 150 104T232 104V180Q232 194 218 194H82Q68 194 68 180Z" fill="#a9d3ea" opacity=".85"/>${wieder(3, (i) => L(`M${100 + i * 50} ${f1(80 - ((z * 14 + i * 8) % 18))}q6 -7 0 -14`, '#fff', 3, .5))}` : ''; }; mal();
    $('#la').innerHTML = spalten(2, [['nadel', 'Mit einer Nadel'], ['kalt', 'Eiskaltes Wasser'], ['warm', 'Handwarmes Wasser'], ['saeure', 'Essig und Drahtbürste']]);
    waehlt((q) => {
      if (vorbei() || stufe) return; if (q !== 'warm') { f++; return falsch({ nadel: 'Die Löcher sind feiner als ein Haar. Eine Nadel macht sie größer, und dann stimmt die Menge nie mehr.', kalt: 'Das dauert bis morgen. Harnstoff löst sich umso besser, je wärmer das Wasser ist.', saeure: 'Die Bürste zerkratzt die Dichtfläche, und Essig hat an dem Ventil nichts verloren.' }[q]); }
      stufe = 1; Ton.blubb(); $('#la').innerHTML = ''; mal(); fort(.15); sag('Harnstoff ist wie Zucker, er löst sich von selbst. Schwenk das Ventil mit dem Finger ruhig hin und her.');
    });
    finger(svg, { zug: (p, [dx]) => { if (vorbei() || stufe !== 1) return; const n = enge(x + dx, 100, 200); if (n !== x) rest = Math.max(0, rest - Math.min(9, Math.abs(n - x)) * .0011); x = n; if (rest <= 0) { stufe = 2; Ton.pling(); sag('Alles weg. Blas die beiden Löcher noch trocken.', 'gut'); $('#la').innerHTML = reihe(taste('Halten: ausblasen')); halten($('#gk'), (dt) => { if (vorbei() || stufe !== 2) return; blas += dt; if (Math.random() < dt * 10) Ton.pfff(.1); fort(.8 + enge(blas / 1.4, 0, 1) * .2); if (blas > 1.4) { stufe = 3; ende(f, 'Durch beide Löcher sieht man das Licht.'); } }, () => {}); } } });
    takt(svg, (dt, z) => { if (vorbei()) return false; if (stufe === 1) { fort(.15 + (1 - rest) * .65); if (Math.random() < dt * 1.5) Ton.blubb(); } mal(z); return true; });
  }

  // ---------- Mischer: Kristalle zu Gas machen ----------
  function mischerglut(o) {
    let T = 240, gas = false, rest = 1, f = 0, heiss = 0; const Y = (g) => 192 - (g - 150) / 650 * 150;
    const svg = rahmen('mischerglut', { neu: 1, ...o, text: 'Der Tester lässt den Motor Abgas heizen. Halt das Gas so, dass die Temperatur im grünen Bereich bleibt, bis die Klumpen weg sind.' }, `${grundbild(GRUND)}${balken}<path d="M-40 74H196V166H-40Z" fill="#2a2522" stroke="${O}" stroke-width="2.400"/><rect id="mh" x="-40" y="76" width="235" height="88" fill="#ff7a2a" opacity="0"/>${wieder(4, (i) => `<path d="M${18 + i * 40} 80l22 40l-22 40" stroke="#aab3b7" stroke-width="7" fill="none" stroke-linejoin="round"/>`)}<g id="mk"></g><g id="md"></g>${box(222, 34, 26, 166, 8, '#e9ece6')}<rect x="225" y="${f1(Y(640))}" width="20" height="${f1(Y(500) - Y(640))}" fill="${GRUEN}" opacity=".55"/><rect id="mt" x="229" width="12" fill="${ROT}"/>${tx(272, Y(640) + 5, '640', 12, HELL)}${tx(272, Y(500) + 5, '500', 12, HELL)}${tx(235, 24, '240 °C', 17, '#fff', 'middle', 'id="mw"')}`, `<div id="la" style="display:contents">${reihe(taste('Gas'))}</div>`);
    const KL = Array.from({ length: 16 }, (_, i) => [24 + (i * 47 % 152), 90 + (i * 29 % 62), 8 + i * 5 % 8]);
    halten($('#gk'), () => { gas = true; }, () => { gas = false; });
    takt(svg, (dt, z) => {
      if (vorbei()) return false; T = enge(T + (gas ? 105 : -62) * dt + Math.sin(z * 1.3) * 9 * dt, 200, 780); const gut = T > 500 && T < 640; if (gut) rest = Math.max(0, rest - dt / 6.5); else if (T > 440 && T <= 500) rest = Math.max(0, rest - dt / 26);
      if (T > 680) { heiss += dt; if (heiss > .8) { heiss = -2; f++; sag('Zu heiß! Der Filter dahinter verträgt das nicht. Geh vom Gas.', 'rot'); brumm(40); } } else heiss = Math.min(0, heiss + dt);
      if (gut && f === 0 && rest < .98 && rest + dt / 6.5 >= .98) sag('So ist es richtig. Die Klumpen rauchen schon.');
      at('#mt', { y: f1(Y(T)), height: f1(196 - Y(T)) }); $('#mw').textContent = `${Math.round(T / 5) * 5} °C`; $('#mh').setAttribute('opacity', f1(enge((T - 420) / 420, 0, 1) * .55)); $('#mk').innerHTML = KL.map(([x, y, r]) => (r * rest > 1 ? disc(x, y, f1(r * (.25 + .75 * rest)), WEISS, 1) : '')).join(''); $('#md').innerHTML = gut && rest ? wieder(5, (i) => { const q = (z * .8 + i * .2) % 1; return `<circle cx="${f1(40 + i * 32 + q * 30)}" cy="${f1(120 - q * 34)}" r="${f1(4 + q * 8)}" fill="#e8ece6" opacity="${f1((1 - q) * .5)}"/>`; }) : ''; fort(1 - rest);
      if (!rest) { ende(f, 'Über 500 Grad werden die Kristalle zu Gas. Die Bleche sind frei.'); return false; } return true;
    });
  }

  // ---------- Abgasklappe: Rostlöser und Geduld ----------
  function klappenrost(o) {
    let nass = 0, spr = 0, w = 0, weit = 7, f = 0, seite = 0, zeit = 0, knack = 0;
    const svg = rahmen('klappenrost', { neu: 1, ...o, text: 'Die Welle sitzt im Rost. Sprüh zuerst Rostlöser auf beide Lager.' }, `${grundbild(GRUND)}${balken}${disc(150, 118, 66, ABGAS, 3)}${disc(150, 118, 52, '#1c1917', 2.4)}${box(68, 108, 20, 20, 3, '#8a4a24')}${box(212, 108, 20, 20, 3, '#8a4a24')}<g id="kn"></g><g id="kf"></g>`, `<div id="la" style="display:contents">${reihe(taste('Rostlöser sprühen'))}</div>`);
    const mal = () => { const s = Math.sin(w / 57.3); $('#kf').innerHTML = `<ellipse cx="150" cy="118" rx="50" ry="${f1(Math.max(5, Math.abs(Math.cos(w / 57.3)) * 6 + Math.abs(s) * 50))}" fill="#9a6a48" stroke="${O}" stroke-width="2"/><path d="M78 118H222" stroke="#c7ced1" stroke-width="7"/><g transform="rotate(${f1(w)} 236 118)">${box(229, 56, 14, 66, 5, STAHL)}${disc(236, 62, 13, GELB, 2)}</g>${disc(236, 118, 9, '#59646a')}`; }; mal();
    $('#gk').onclick = () => { if (vorbei() || nass) return; spr++; Ton.pfff(.4); $('#kn').innerHTML = [78, 222].slice(0, spr).map((x) => `<ellipse cx="${x}" cy="132" rx="16" ry="6" fill="#c9a23c" opacity=".7"/>`).join(''); if (spr === 1) sag('Und das zweite Lager.'); if (spr === 2) { $('#gk').disabled = true; $('#gk').textContent = 'Einwirken lassen …'; sag('Jetzt warten. Er muss in den Spalt kriechen.'); zeit = 2; } };
    finger(svg, { zug: (p, [dx]) => {
      if (vorbei()) return; if (!nass) { if (Math.abs(dx) > 5) sag(spr < 2 ? 'Trocken bricht sie ab. Zuerst Rostlöser.' : 'Noch einen Moment.'); return; }
      const n = w + dx * .55; if (Math.abs(n) > weit + 9) { knack += Math.abs(dx); w = Math.sign(n) * weit; if (knack > 70) { knack = 0; f = Math.min(3, f + 1); Ton.knarz(); brumm(40); sag('Nicht mit Gewalt! Hin und her, jedes Mal ein kleines Stück weiter.', 'rot'); } } else { w = enge(n, -weit, weit); knack = Math.max(0, knack - .5); }
      const s = w >= weit * .92 ? 1 : w <= -weit * .92 ? -1 : 0; if (s && s !== seite) { seite = s; weit = Math.min(88, weit * 1.24 + 2.5); Ton.knarz(); fort(.2 + enge((weit - 7) / 81, 0, 1) * .8); if (weit >= 88) { mal(); return ende(f, 'Sie dreht sich leicht, von Anschlag zu Anschlag.'); } } mal();
    } });
    takt(svg, (dt) => { if (vorbei()) return false; if (zeit > 0) { zeit -= dt; if (zeit <= 0) { nass = 1; fort(.2); $('#la').innerHTML = ''; sag('Jetzt den Hebel mit dem Finger hin und her bewegen. Er geht jedes Mal ein Stück weiter.', 'gut'); } } return true; });
  }

  // ---------- Tester: Füllstand setzen, Pumpe entlüften, Zähler löschen ----------
  function pumpenlernen(o) {
    const c = o.c || CARS[o.j.car], n = inhalt(c, o.j), SOLL = Math.max(.6, n), H = 118, Y = (l) => 190 - l / c.adblue * H; let set = SOLL > c.adblue / 2 ? 2 : c.adblue - 2, stufe = 0, f = 0, blasen = 1, an = false, nach = 0;
    const svg = rahmen('pumpenlernen', { neu: 1, ...o, text: 'Der Tester kennt den neuen Stand nicht. Zieh den gelben Strich mit dem Finger auf die Höhe, die im Tank wirklich steht.' }, `${grundbild(GRUND)}${balken}<rect x="22" y="${190 - H - 8}" width="104" height="${H + 12}" rx="10" fill="${KUNST}" stroke="${O}" stroke-width="2.400"/><rect x="29" y="${190 - H}" width="90" height="${H}" fill="#465259"/><rect x="29" y="${f1(Y(SOLL))}" width="90" height="${f1(190 - Y(SOLL))}" fill="${SAFT}"/>${wieder(4, (i) => `<path d="M119 ${f1(Y((i + 1) * 3))}h-12" stroke="#dbe6ea" stroke-width="2"/>`)}<g id="ps"><path d="M16 0H134" stroke="${GELB}" stroke-width="5" stroke-linecap="round"/>${disc(138, 0, 11, GELB, 1.8)}</g>${schirm(166, 46, 122, 84)}${tx(227, 72, 'Füllstand', 13, MATT, 'middle', 'id="pk"')}${tx(227, 104, '0,0 l', 24, '#fff', 'middle', 'id="pw"')}<path d="M126 176H290" stroke="${O}" stroke-width="16"/><path d="M126 176H290" stroke="#dce8ec" stroke-width="11"/><g id="pb"></g>`, `<div id="la" style="display:contents">${reihe(taste('Übernehmen'))}</div>`);
    const mal = () => { drehe('#ps', `translate(0 ${f1(Y(set))})`); if (!stufe) $('#pw').textContent = `${komma(set, 1)} l`; }; mal();
    finger(svg, { ab: (p) => { if (!stufe && !vorbei()) { set = enge((190 - p[1]) / H * c.adblue, 0, c.adblue); mal(); } }, zug: (p) => { if (!stufe && !vorbei()) { set = enge((190 - p[1]) / H * c.adblue, 0, c.adblue); mal(); } } });
    $('#gk').onclick = () => {
      if (vorbei() || stufe) return; if (Math.abs(set - SOLL) > .9) { f++; Ton.nein(); return sag('Das ist nicht die Höhe, die im Tank steht. Schau auf den blauen Spiegel.', 'rot'); }
      stufe = 1; Ton.klack(); fort(.35); $('#ps').setAttribute('display', 'none'); $('#pk').textContent = 'Pumpe'; $('#pw').textContent = 'Luft'; sag('Gespeichert. In der Leitung ist noch Luft. Halt den Knopf, bis keine Blasen mehr kommen, und lass dann gleich los.'); $('#la').innerHTML = reihe(taste('Halten: Pumpe läuft')); halten($('#gk'), () => { an = true; }, () => { an = false; if (stufe !== 1 || vorbei()) return; if (blasen > .02) return sag('Da sind noch Blasen. Halt weiter.'); if (nach > 2) f++; stufe = 2; fort(.8); $('#pk').textContent = 'Startsperre'; $('#pw').textContent = 'gesetzt'; sag('Keine Luft mehr, der Druck steht. Zum Schluss den Zähler löschen.', 'gut'); $('#la').innerHTML = reihe(taste('Zähler löschen')); $('#gk').onclick = () => { if (vorbei() || stufe !== 2) return; stufe = 3; $('#pw').textContent = 'aus'; ende(f, 'Angelernt. Die Reichweite stimmt, und die Sperre ist aufgehoben.'); }; });
    };
    takt(svg, (dt, z) => {
      if (vorbei()) return false; if (stufe === 1) { if (an) { blasen = Math.max(0, blasen - dt / 3); if (!blasen) nach += dt; if (Math.random() < dt * 9) Ton.tack(.2); fort(.35 + (1 - blasen) * .4); if (!blasen) $('#pw').textContent = 'dicht'; if (nach > 2 && nach - dt <= 2) sag('Loslassen! Das AdBlue läuft schon ins kalte Rohr.', 'rot'); } $('#pb').innerHTML = `<rect x="128" y="171" width="160" height="10" fill="${SAFT}" opacity="${f1(1 - blasen * .6)}"/>` + wieder(Math.ceil(blasen * 9), (i) => `<circle cx="${f1(130 + ((an ? z * 70 : 0) + i * 19) % 154)}" cy="176" r="4" fill="#fff" stroke="#8aa0a8" stroke-width="1"/>`); }
      return true;
    });
  }

  Object.assign(Griff, { datenblock, harntropfen, druckaufbau, messbecher, noxfahrt, ohneharn, heizkreise, waermeuhr, krustenlampe, mischerblick, nachsaugen, steckerlicht, zischdeckel, klappenfahrt, harnfuellen, kristallbad, mischerglut, klappenrost, pumpenlernen });

  // ---------- Welches Teil welches Spiel bekommt ----------
  const passen = (punkte, titel, text, gut) => ['passen', { punkte, titel, text, gut }];
  Object.assign(GRIFFPLAN, {
    'adblue.duese': { vor: passen([[118, 146]], 'Dosierventil ansetzen', 'Schieb das Ventil genau auf seinen Flansch. Sitzt es schief, sprüht es gegen die Rohrwand.', 'Es sitzt gerade auf dem Ring.'), tun: ['kristallbad', { titel: 'Dosierventil reinigen' }] },
    'adblue.mischer': { tun: ['mischerglut', { titel: 'Mischer freiheizen' }] },
    'adblue.klappe': { tun: ['klappenrost', { titel: 'Abgasklappe gangbar machen' }] },
    'adblue.stg': { tun: ['pumpenlernen', { titel: 'AdBlue-Anlage anlernen' }] },
    'adblue.tank': { vor: passen([[204, 150], [338, 150], [204, 266], [338, 266]], 'Tank an den Boden heben', 'Heb ihn mit dem Finger so an den Unterboden, dass alle vier Löcher übereinanderliegen.', 'Alle vier Löcher passen, und kein Kabel ist eingeklemmt.') },
    'adblue.leitung': { raus: ['druck', { bild: 'clip', titel: 'Schnellkupplung lösen', text: 'Drück den Ring an der Kupplung gleichmäßig zusammen, bis er aufspringt. Mit Gewalt bricht das Plastik.', fest: 'Zu fest! Der Ring bekommt schon weiße Striche.', taste: 'Drücken', gut: 'Klick, und die Leitung geht von selbst ab.' }],
      tun: ['kabel', { n: 2, titel: 'Heizdraht flicken', text: 'Zieh jedes Ende zu seinem Gegenstück und schrumpf den Verbinder dicht. AdBlue kriecht sonst ins Kupfer.', gut: 'Der Draht hat wieder Verbindung, und die Stelle ist dicht.' }] },
  });
})();
