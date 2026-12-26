/* Handspiele zum Twin Spark im Alfa (alfa.js).
   Prüfungen: radspiel (Luft im Versteller), kleinziehen (kleine Kerzenstecker reihum abziehen), kerzschaum (Schaum in den Kerzenschächten), nwklack (Magnetventil mit Strom und Ohmmeter),
              nockenpass (Messuhr auf Kolben 1, Schablonen auf die Nockenwellen), schaltleicht (Seile und Hebel einzeln bewegen).
   Arbeit:    nockenpass mit stell (Wellen in die Schablonen drehen) oder wieder (nach zwei Umdrehungen noch einmal nachsehen), schraegzahn (Kolben in den Versteller drehen).
   Welches Teil welches Spiel bekommt, steht am Ende. */
(() => {
  const { enge, brumm, takt, finger, halten, kreisen, rahmen, vorbei, sag, tx, taste, reihe, at, balken, fort, grundbild } = Griff, { box, disc, ring, P, L, hose } = Zeichne;
  const { $, O, GELB, GRUEN, ROT, HELL, STAHL, GUSS, LOCH, f1, komma, zeig, wahl, waehlt, falsch, rnd } = Griff.helfer, { rand, stufe, werte } = Alfa;
  const ALU = 'url(#mAlu)', GUMMI = '#2f3538', KUNST = '#2a3034', SCHIRM = '#10211c', LCD = '#c5d3ae', MATT = '#9fb3a6', GRUND = '#4d5654', KUPFER = '#c9a24a', STECKER = '#3f7f86', LEICHT = '#58b368', VIER = [0, 1, 2, 3];
  const ende = (f, t) => Griff.schluss(Math.min(3, f), t), wieder = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
  /** Am Schluss einer Prüfung steht genau das, was auch im Prüfbericht steht */
  const fertig = (o, f) => ende(f, PROBEN[o.pid].befund(werte(o.j), o.c)), PLATZ = '<div id="la" style="display:contents"></div>';
  const spalten = (n, l) => wahl(l).replace('gangwahl"', `gangwahl" style="grid-template-columns:repeat(${n},1fr);grid-auto-flow:row"`), drei = (l) => spalten(3, l);
  /** Vier Zylinder nebeneinander, darunter eine Antwort über die ganze Breite */
  const zylinder = (keiner) => spalten(4, [...VIER.map((i) => [String(i + 1), `Zyl. ${i + 1}`]), ['0', keiner]]).replace('data-r="0"', 'style="grid-column:1/-1" data-r="0"');
  const frag = (text, knoepfe, soll, nein, gut) => { sag(text, 'gut'); $('#la').innerHTML = knoepfe; waehlt((q) => (q === soll ? gut() : nein(q))); };

  // ---------- Am Rand vom Einlassrad wackeln, die Messuhr zeigt den Weg ----------
  function radspiel(o) {
    const s = werte(o.j).spiel, X = 110, Y = 130, R = 78, U = [246, 84]; let kraft = 0, seite = 0, frage = false, f = 0; const an = [0, 0];
    const svg = rahmen('radspiel', { neu: 1, ...o, text: 'Pack das Rad am Rand und dreh es mit dem Finger ein Stück hin und her, bis es links und rechts ansteht. Die Messuhr zeigt, wie weit es sich dazwischen bewegt.' },
      `${grundbild(GRUND)}<g id="rw" transform="translate(${X} ${Y})">${Triebe.zahnrad(0, 0, R, 46, 'v')}</g>${L(`M${X - R - 5} 240V${Y}A${R + 5} ${R + 5} 0 0 1 ${X + R + 5} ${Y}V240`, O, 15)}${L(`M${X - R - 5} 240V${Y}A${R + 5} ${R + 5} 0 0 1 ${X + R + 5} ${Y}V240`, '#3a4246', 11)}
        ${L(`M${U[0]} ${U[1] + 40}V${Y + 28}H${X + 54}`, O, 7)}${L(`M${U[0]} ${U[1] + 40}V${Y + 28}H${X + 54}`, '#c3cbce', 4)}${disc(X + 52, Y + 28, 5, ROT)}${disc(...U, 47, '#1d2326', 2)}${disc(...U, 41, '#f4f5ef', 1)}${wieder(9, (i) => { const a = (-135 + i * 33.75) / 57.296, k = i % 2 ? 7 : 12; return L(`M${f1(U[0] + Math.sin(a) * 38)} ${f1(U[1] - Math.cos(a) * 38)}L${f1(U[0] + Math.sin(a) * (38 - k))} ${f1(U[1] - Math.cos(a) * (38 - k))}`, O, i % 2 ? 1.4 : 2.4); })}
        ${[[0, -135], [1, 0], [2, 135]].map(([n, a]) => tx(U[0] + Math.sin(a / 57.296) * 19, U[1] - Math.cos(a / 57.296) * 19 + 5, String(n), 14, O)).join('')}${tx(U[0], U[1] + 31, 'mm', 12, '#59646a')}<g id="rn" transform="translate(${U}) rotate(-135)"><path d="M-3 9L0 -33L3 9Z" fill="${ROT}"/></g>${disc(...U, 5, '#59646a')}${balken}`, PLATZ);
    const mal = () => { const mm = enge(kraft, -1, 1) * s / 2; at('#rw', { transform: `translate(${X} ${Y}) rotate(${f1(mm * 3.4)})` }); at('#rn', { transform: `translate(${U}) rotate(${f1(-135 + (mm + s / 2) * 135)})` }); }; mal();
    const k = kreisen((d) => {
      if (vorbei()) return; kraft = enge(kraft + d * .045, -1.3, 1.3); const e = kraft >= 1 ? 1 : kraft <= -1 ? -1 : 0;
      if (e && e !== seite) { seite = e; an[+(e > 0)]++; if (s > .5) { Ton.klack(); brumm(25); } else Ton.tack(.4); fort(Math.min(1, (Math.min(2, an[0]) + Math.min(2, an[1])) / 4)); }
      mal(); if (!frage && an[0] > 1 && an[1] > 1) { frage = true; frag('Wie weit wandert der Zeiger von einem Ende zum anderen?', drei([['0.1', '0,1 mm'], ['0.8', '0,8 mm'], ['1.6', '1,6 mm']]), String(s), () => { f++; falsch('Dreh noch einmal hin und her und lies beide Enden ab.'); }, () => fertig(o, f)); }
    });
    finger(svg, { ab: k.ab, zug: k.zug });
  }

  // ---------- Kleine Kerzenstecker reihum abziehen, der Motor läuft ----------
  function kleinziehen(o) {
    const krank = werte(o.j).klein, X = (i) => 42 + i * 72, Y = 122, lang = [0, 0, 0, 0], linie = []; let ab = -1, n = 850, uhr = 0, spur = 0, frage = false, f = 0;
    const svg = rahmen('kleinziehen', { neu: 1, ...o, text: 'Der Motor läuft. Halte einen kleinen Stecker mit dem Finger fest, dann ist er abgezogen, und schau auf die Linie. Lässt du los, steckt er wieder. Mach das bei allen vier Zylindern.' },
      `${grundbild('#46504d')}${box(8, 22, 284, 66, 6, SCHIRM)}${L('M14 38H212M14 63H212', '#24443a', 1.4)}<path id="kl" fill="none" stroke="${LEICHT}" stroke-width="2.6" stroke-linejoin="round"/>${tx(284, 52, '850', 26, HELL, 'end', 'id="kn"')}${tx(284, 74, 'U/min', 13, MATT, 'end')}${box(-10, 150, 320, 80, 0, '#59646a')}
        ${VIER.map((i) => `${box(X(i) - 28, 164, 56, 44, 7, KUNST)}${tx(X(i), 194, String(i + 1), 24, '#fff')}<g id="ks${i}">${hose(`M${X(i) + 16} 166Q${X(i) + 26} 148 ${X(i) + 12} ${Y + 12}`, 6, GUMMI)}${box(X(i) - 6, Y - 12, 26, 28, 7, STECKER)}${L(`M${X(i) - 1} ${Y - 4}h16M${X(i) - 1} ${Y + 3}h16`, '#fff', 1.6, .35)}</g><g id="kf${i}" opacity="0">${L(`M${X(i) + 7} ${Y - 14}l-5 -5l8 -3l-5 -6`, '#9fe3ff', 2.4)}</g><circle id="kd${i}" cx="${X(i)}" cy="148" r="0" fill="${GELB}"/>`).join('')}${balken}`, PLATZ);
    const welcher = (p) => { const i = Math.round((p[0] - 48) / 72); return p[1] > 92 && p[1] < 212 && i >= 0 && i < 4 ? i : -1; }, los = () => { if (ab >= 0) { at(`#ks${ab}`, { transform: '' }); at(`#kf${ab}`, { opacity: 0 }); Ton.klick(); } ab = -1; };
    finger(svg, { ab: (p) => { if (vorbei()) return; ab = welcher(p); if (ab >= 0) { at(`#ks${ab}`, { transform: 'translate(0 -13)' }); Ton.plopp(); } }, zug: () => {}, auf: los });
    takt(svg, (dt) => {
      if (vorbei()) return false; uhr += dt; const ziel = 850 - (ab >= 0 && ab + 1 !== krank ? 40 : 0) + Math.sin(uhr * 9) * 2 + (krank ? Math.sin(uhr * 4.3) * 3 : 0); n += (ziel - n) * Math.min(1, dt * 5); zeig('kn', String(Math.round(n / 5) * 5)); if (Math.random() < dt * 8) Ton.tack(.08);
      spur += dt; if (spur > .05) { spur = 0; linie.push(n); if (linie.length > 100) linie.shift(); at('#kl', { d: linie.map((q, i) => `${i ? 'L' : 'M'}${14 + i * 2} ${f1(38 + (850 - q) * .82)}`).join('') }); }
      if (ab >= 0) { at(`#kf${ab}`, { opacity: Math.random() < .6 ? 1 : 0 }); const vorher = lang[ab]; lang[ab] += dt; if (vorher < 1.2 && lang[ab] >= 1.2) { at(`#kd${ab}`, { r: 5 }); Ton.raste(); fort(lang.filter((q) => q >= 1.2).length / 4); } }
      if (!frage && lang.every((q) => q >= 1.2)) { frage = true; frag('Bei welchem Zylinder ist die Linie oben geblieben?', zylinder('Bei keinem, sie fällt überall'), String(krank), () => { f++; falsch('Zieh sie noch einmal der Reihe nach ab und schau auf die Linie.'); }, () => fertig(o, f)); }
      return true;
    });
  }

  // ---------- Schaum in jeden Kerzenschacht, dann dreht der Anlasser ----------
  function kerzschaum(o) {
    const krank = werte(o.j).schaum, X = (i) => 40 + i * 73.4, voll = [0, 0, 0, 0], Q = [[0, 0, 7], [-9, 6, 5], [8, 5, 6], [-3, -11, 6], [10, -8, 4.5], [-12, -7, 4.5], [3, 12, 5]]; let dreht = 0, zeit = 0, gross = 0, frage = false, f = 0;
    const svg = rahmen('kerzschaum', { neu: 1, ...o, text: 'Tipp auf jeden Schacht, dann kommt Schaum hinein. Danach halte den Knopf: Der Anlasser dreht den Motor, und eine Kerze, die nicht dicht sitzt, macht Blasen.' },
      `${grundbild('#5b6763')}<g id="ka">${box(-20, 60, 340, 170, 0, 'url(#mAlu)')}${VIER.map((i) => { const x = X(i); return `${box(x - 28, 40, 56, 142, 5, LOCH)}${tx(x, 32, String(i + 1), 20, '#fff')}${box(x - 17, 160, 22, 10, 2, STAHL)}${box(x - 11, 122, 10, 38, 3, '#f1f2ee')}${box(x + 9, 164, 13, 7, 1.5, STAHL)}${box(x + 12.500, 138, 6, 26, 2, '#f1f2ee')}<g id="ks${i}" opacity="0"><path d="M${x - 26} 180V126Q${x - 14} 116 ${x - 2} 124T${x + 26} 122V180Z" fill="#fff" opacity=".78"/>${wieder(9, (n) => disc(x - 20 + (n * 17) % 42, 132 + (n * 13) % 42, 3 + n % 3, '#fff', .7))}</g>`; }).join('')}<g id="kb"></g></g>
        <g id="kd" transform="translate(60 -60)">${box(-11, -46, 22, 44, 5, '#c23a2d')}${box(-6, -56, 12, 11, 2, '#dfe5e7')}${L('M0 -2V12', '#c3cbce', 3)}</g>${balken}`, `${reihe(taste('Starten<small>halten</small>', 'gk'))}${PLATZ}`);
    const wo = (p) => VIER.find((i) => Math.abs(p[0] - X(i)) < 34 && p[1] > 24 && p[1] < 200);
    finger(svg, { ab: (p) => { const i = wo(p); if (vorbei() || i === undefined || voll[i] || frage) return; voll[i] = 1; Ton.pfff(); at(`#ks${i}`, { opacity: 1 }); at('#kd', { transform: `translate(${f1(X(i))} 62)` }); fort(voll.filter(Boolean).length / 4); if (voll.every(Boolean)) sag('In allen vier steht Schaum. Jetzt soll der Anlasser drehen.', 'gut'); }, zug: () => {} });
    halten($('#gk'), () => { if (vorbei()) return; if (!voll.every(Boolean)) { Ton.nein(); return sag('Noch nicht. In jeden der vier Schächte gehört zuerst Schaum.', 'rot'); } dreht = 1; Ton.surr(); }, () => { dreht = 0; });
    takt(svg, (dt) => {
      if (vorbei()) return false; if (!dreht) { at('#ka', { transform: '' }); return true; } zeit += dt; if (Math.random() < dt * 4) Ton.surr(); at('#ka', { transform: `translate(${f1(Math.sin(zeit * 40) * .8)} 0)` });
      if (krank) { gross = Math.min(1, gross + dt * .7); const x = X(krank - 1) + 15; $('#kb').innerHTML = Q.map(([a, b, r], i) => disc(f1(x + a * gross), f1(136 + b * gross - gross * 14), f1(Math.max(.5, r * gross * (1.1 + Math.sin(zeit * 9 + i * 2) * .25))), '#fff', 1.2)).join(''); if (Math.random() < dt * 5) Ton.blubb(); }
      if (zeit > 1.8 && !frage) { frage = true; frag('Wo wachsen Blasen?', zylinder('Nirgends, der Schaum bleibt ruhig'), String(krank), () => { f++; falsch('Lass ihn noch einmal drehen und schau in jeden Schacht.'); }, () => fertig(o, f)); } return true;
    });
  }

  // ---------- Magnetventil: Strom direkt von der Batterie, dann das Ohmmeter ----------
  function nwklack(o) {
    const gut = !!werte(o.j).klack; let strom = 0, weg = 0, mal = 0, ohm = false, frage = false, f = 0;
    const svg = rahmen('nwklack', { neu: 1, ...o, text: 'So sieht das Ventil von innen aus: Fließt Strom durch die Wicklung, zieht sie den Stift zurück, und der Weg für das Öl ist frei. Gib ihm Strom, und miss dann den Widerstand.' },
      `${grundbild(GRUND)}${box(112, 74, 116, 104, 8, KUNST)}${[84, 144].map((y) => box(124, y, 92, 24, 3, KUPFER) + wieder(11, (i) => L(`M${129 + i * 8} ${y + 2}v20`, '#7a5a1e', 2.2))).join('')}${box(28, 100, 90, 52, 5, 'url(#mAlu)')}${box(40, 108, 190, 36, 3, LOCH)}<g id="ns">${box(56, 113, 150, 26, 4, STAHL)}${P('M56 113L40 126L56 139Z', STAHL)}${L('M70 118H196', '#fff', 2, .4)}</g>${wieder(5, (i) => L(`M${210 + i * 4} ${i % 2 ? 114 : 138}L${214 + i * 4} ${i % 2 ? 138 : 114}`, '#c3cbce', 2.4))}
        ${hose('M228 92H262V62', 6, '#c23a2d')}${hose('M228 160H278V62', 6, '#22282b')}${box(248, 34, 44, 34, 4, '#30383c')}${tx(262, 58, '+', 18, '#ff9d8a')}${tx(280, 57, '−', 18, '#dfe5e7')}<circle id="nl" cx="238" cy="52" r="6" fill="#24443a" stroke="${O}" stroke-width="1.600"/>${tx(76, 176, 'Öl', 15, '#d9a24a')}${P('M76 184v14l-6 -4l6 10l6 -10l-6 4', '#d9a24a', 1)}${box(12, 28, 104, 40, 6, '#e2b33a')}${box(18, 34, 92, 28, 4, LCD)}${tx(64, 55, '– – –', 20, '#1f2a1c', 'middle', 'id="nm"')}`,
      `${reihe(taste('Strom geben<small>halten</small>', 'gk'), taste('Widerstand<small>messen</small>', 'gm', 'hell'))}${PLATZ}`);
    const weiter = () => { if (frage || mal < 2 || !ohm) return; frage = true; frag('Was ist mit dem Ventil?', drei([['gut', 'Es arbeitet'], ['spule', 'Wicklung gerissen'], ['stift', 'Stift klemmt']]), gut ? 'gut' : 'spule', () => { f++; falsch(gut ? 'Hör noch einmal hin, wenn du Strom gibst.' : 'Was sagt das Messgerät? Durch eine heile Wicklung kommt immer etwas durch.'); }, () => fertig(o, f)); };
    halten($('#gk'), () => { if (vorbei() || strom) return; strom = 1; at('#nl', { fill: GRUEN }); if (gut) { Ton.klack(); brumm(18); } else { Ton.tack(.2); if (!mal) sag('Strom liegt an, und nichts rührt sich.'); } }, () => { if (!strom) return; strom = 0; mal++; at('#nl', { fill: '#24443a' }); if (gut) Ton.klick(); if (!vorbei()) weiter(); });
    $('#gm').onclick = () => { if (vorbei()) return; if (strom) return falsch('Nie unter Strom. Zuerst die Batterie wegnehmen, sonst stirbt das Messgerät.'); ohm = true; Ton.pling(); zeig('nm', gut ? '10,2 Ω' : 'OL', '#1f2a1c'); sag(gut ? 'Rund 10 Ohm, die Wicklung ist ganz.' : 'OL heißt unendlich: Hier kommt nichts durch.'); weiter(); };
    takt(svg, (dt) => { if (vorbei()) return false; weg += ((strom && gut ? 1 : 0) - weg) * Math.min(1, dt * 26); at('#ns', { transform: `translate(${f1(weg * 14)} 0)` }); return true; });
  }

  // ---------- Kolben 1 mit der Messuhr nach oben, dann die Schablonen auf die Nockenwellen ----------
  function nockenpass(o) {
    const stell = !!o.stell, noch = !!o.wieder, zeit = stell || noch ? [0, 0] : werte(o.j).zeit, W = [[164, 150], [244, 150]], SCHIEF = [-9, 9], NAME = ['Einlass', 'Auslass'], ab = stell ? [rnd(7, 12) * (Math.random() < .5 ? 1 : -1), rnd(7, 12) * (Math.random() < .5 ? 1 : -1)] : [0, 0], liegt = [0, 0], fall = [0, 0]; let w = noch ? -720 : -rnd(80, 150), oben = false, uhr = 0, frage = false, f = 0, greift = -1;
    const nocke = `${disc(0, 0, 25, GUSS)}${P('M-20 -15Q-11 -44 0 -44T20 -15Z', GUSS)}${L('M-14 -17Q-8 -37 0 -38', '#fff', 2, .35)}${disc(0, 0, 9, '#59646a')}`, schablone = `${P('M-32 -62H32V-10H23Q13 -47 0 -47T-23 -10H-32Z', ALU)}${disc(-23, -53, 3, LOCH)}${disc(23, -53, 3, LOCH)}`;
    const svg = rahmen('nockenpass', { neu: 1, ...o, titel: o.titel || (noch ? 'Zwei Umdrehungen, dann noch einmal nachsehen' : stell ? 'Kurbelwelle und Nockenwellen feststellen' : o.titel), text: noch ? 'Dreh mit dem Finger rechts herum, bis der Kolben zum zweiten Mal ganz oben ist. Dort kehrt der Zeiger der Messuhr um. Stimmt alles, fallen beide Schablonen von selbst hinein.' : 'Dreh mit dem Finger rechts herum, bis der Kolben ganz oben ist. Genau dort kehrt der Zeiger der Messuhr um.' },
      `${grundbild(GRUND)}${box(4, 78, 18, 150, 2, GUSS)}${box(98, 78, 18, 150, 2, GUSS)}${box(4, 70, 112, 12, 2, ALU)}${box(50, 68, 20, 16, 2, LOCH)}<g id="nk">${box(24, 0, 72, 46, 4, ALU)}${L('M24 9H96M24 17H96', O, 2)}${L('M60 40V130', O, 15)}${L('M60 40V130', '#aab3b7', 11)}</g><path id="nt" d="M60 62V90" stroke="#c3cbce" stroke-width="3.400"/>${disc(60, 40, 28, '#1d2326', 2)}${disc(60, 40, 23.5, '#f4f5ef', 1)}${wieder(8, (i) => { const a = i * 45 / 57.296; return L(`M${f1(60 + Math.sin(a) * 22)} ${f1(40 - Math.cos(a) * 22)}L${f1(60 + Math.sin(a) * 16)} ${f1(40 - Math.cos(a) * 16)}`, i ? O : ROT, i ? 1.4 : 3); })}<g id="nz" transform="translate(60 40)"><path d="M-2.500 7L0 -20L2.500 7Z" fill="${ROT}"/></g>${disc(60, 40, 4, '#59646a')}
        ${W.map(([x, y], i) => `<g transform="translate(${x} ${y}) rotate(${SCHIEF[i]})"><g id="nc${i}">${nocke}</g><g id="ns${i}" transform="translate(0 -34)">${schablone}</g></g>${tx(x, 212, NAME[i], 15, HELL)}`).join('')}`, `<div id="nb" style="display:contents">${reihe(taste('Kolben ist ganz oben', 'gk'))}</div>${PLATZ}`);
    const rest = () => ((w % 720) + 1080) % 720 - 360, mm = () => 37.8 * (1 - Math.cos(w / 57.296)); // rest = Grad bis zum richtigen Totpunkt, zwischen −360 und 360
    const mal = () => {
      const m = mm(), y = 96 + m * .95; at('#nk', { transform: `translate(0 ${f1(y)})` }); at('#nt', { d: `M60 62V${f1(m > 9 ? 96 + 9 * .95 : y)}` }); at('#nz', { transform: `translate(60 40) rotate(${f1(-(m > 9 ? 9 : m) * 180)})` });
      W.forEach((q, i) => { at(`#nc${i}`, { transform: `rotate(${f1(w / 2 + zeit[i] * 1.8 + ab[i])})` }); const passt = !zeit[i], t = fall[i], h = -34 + t * (passt ? 34 : 25), r = passt ? 0 : t * (5 + (t > .99 ? Math.sin(uhr * 7) * 2.5 : 0)) * Math.sign(-zeit[i]); at(`#ns${i}`, { transform: `translate(0 ${f1(h)}) rotate(${f1(r)})` }); });
    }; mal();
    const auflegen = (i) => { if (liegt[i]) return; liegt[i] = 1; if (zeit[i]) { Ton.klong(); brumm(30); sag(`${NAME[i]}: Die Schablone kippelt, unter einer Seite ist Luft.`, 'rot'); } else { Ton.klack(); sag(`${NAME[i]}: Sie liegt satt auf.`, 'gut'); } };
    const k = kreisen((d) => { if (vorbei() || oben) return; const nah = Math.abs(((w + 540) % 360 + 360) % 360 - 180) < 14; w += d * (nah ? .13 : noch ? 1.5 : .55); if (Math.random() < .08) Ton.raste(); mal(); });
    finger(svg, {
      ab: (p) => { greift = oben ? W.findIndex(([x]) => Math.abs(p[0] - x) < 40) : -1; if (!oben) return k.ab(p); if (greift >= 0 && !stell && !vorbei()) auflegen(greift); },
      zug: (p, d) => { if (!oben) return k.zug(p, d); if (!stell || greift < 0 || liegt[greift] || vorbei()) return; const i = greift; ab[i] = enge(ab[i] + d[0] * .13, -16, 16); if (Math.random() < .08) Ton.knarz(); if (Math.abs(ab[i]) < .7) { ab[i] = 0; auflegen(i); sag(`${NAME[i]}: Die Schablone ist hineingefallen und hält die Welle fest.`, 'gut'); } },
    });
    $('#gk').onclick = () => {
      if (vorbei() || oben) return; const r = rest();
      if (noch && w < -340) return falsch('Das ist noch die erste Umdrehung. Erst nach zwei ganzen stehen auch die Nockenwellen wieder wie am Anfang.');
      if (Math.abs(Math.abs(r) - 360) < 3) { f++; return falsch('Der Kolben ist oben, aber die Nocken zeigen nach unten. Die Nockenwellen drehen nur halb so schnell: eine Umdrehung weiter.'); }
      if (Math.abs(r) > 2.4) { f++; return falsch(r < 0 ? 'Der Kolben steigt noch. Warte, bis der Zeiger umkehrt.' : 'Zu weit, er sinkt schon wieder. Ganz oben steht der Zeiger auf dem roten Strich.'); }
      oben = true; w = 0; Ton.klick(); $('#nb').innerHTML = ''; mal();
      if (noch) { auflegen(0); setTimeout(() => { if (!vorbei()) auflegen(1); }, 500); } else sag(stell ? 'Er steht. Jetzt dreh jede Nockenwelle mit dem Finger ein wenig nach links oder rechts, bis ihre Schablone hineinfällt.' : 'Er steht. Tipp jetzt beide Schablonen an, dann liegen sie auf.', 'gut');
    };
    takt(svg, (dt) => {
      if (vorbei()) return false; uhr += dt; liegt.forEach((q, i) => { if (q) fall[i] = Math.min(1, fall[i] + dt * 5); }); if (oben) mal(); if (!frage && fall[0] >= 1 && fall[1] >= 1) {
        frage = true; if (stell || noch) { ende(f, noch ? 'Beide sind satt hineingefallen. Die Steuerzeiten stimmen.' : 'Beide Wellen stehen und können sich nicht mehr verdrehen.'); return false; }
        frag('Liegen beide Schablonen satt auf?', drei([['gut', 'Ja, beide'], ['0', 'Einlass kippelt'], ['1', 'Auslass kippelt']]), zeit[0] ? '0' : zeit[1] ? '1' : 'gut', () => { f++; falsch('Schau noch einmal hin. Eine, die satt liegt, bewegt sich nicht.'); }, () => fertig(o, f));
      } return true;
    });
  }

  // ---------- Schaltseile und Hebel am Getriebe einzeln bewegen ----------
  function schaltleicht(o) {
    const fest = !!werte(o.j).zaeh, voll = { seil: [0, 0], hebel: [0, 0] }, lage = { seil: 0, hebel: 0 }; let wer = '', kraft = 0, zug = 0, frage = false, f = 0;
    const svg = rahmen('schaltleicht', { neu: 1, ...o, text: 'Die Seile hängen in der Luft. Zieh zuerst die Seile und dann die Platte am Getriebe mit dem Finger ganz nach links und ganz nach rechts. Die Waage zeigt, wie viel Kraft es braucht.' },
      `${grundbild('#5a6661')}${box(178, 158, 180, 80, 8, ALU)}${L('M196 176H292M196 192H292', O, 1.4, .3)}${box(212, 128, 24, 40, 4, GUSS)}${hose('M-40 92H52', 13, GUMMI)}${hose('M-40 146H52', 13, GUMMI)}${box(38, 84, 22, 16, 3, KUPFER)}${box(38, 138, 22, 16, 3, KUPFER)}<g id="se">${[92, 146].map((y) => L(`M56 ${y}H98`, O, 7) + L(`M56 ${y}H98`, '#c3cbce', 4) + disc(106, y, 11, '#e9e7df') + disc(106, y, 5, LOCH, 1)).join('')}</g>
        <g id="sh" transform="translate(224 128)">${P('M-46 -14L-14 -44L38 -32L44 18L-6 34L-42 20Z', ALU)}${disc(0, 0, 16, fest ? '#9c5a2e' : STAHL)}${fest ? disc(-4, -4, 7, '#7d3f1e', 0) : ''}${disc(0, 0, 8, '#3c4549')}${disc(24, -18, 10, '#e9e7df') + disc(24, -18, 4.4, LOCH, 1)}${disc(24, 10, 10, '#e9e7df') + disc(24, 10, 4.4, LOCH, 1)}</g>${box(96, 22, 108, 36, 6, SCHIRM)}${tx(150, 48, '0 N', 24, HELL, 'middle', 'id="sn"')}${tx(56, 184, 'Seile', 15, HELL)}${tx(262, 214, 'Getriebe', 15, O)}${balken}`, PLATZ);
    const mal = () => { at('#se', { transform: `translate(${f1(lage.seil * 26)} 0)` }); at('#sh', { transform: `translate(224 128) rotate(${f1(lage.hebel * 24)})` }); }; mal();
    finger(svg, {
      ab: (p) => { wer = vorbei() || p[1] < 60 ? '' : p[0] < 140 ? 'seil' : p[0] > 158 ? 'hebel' : ''; },
      zug: (p, d) => {
        if (!wer || vorbei()) return; const schwer = wer === 'hebel' && fest, alt = lage[wer]; lage[wer] = enge(alt + d[0] / (schwer ? 190 : 46), -1, 1); zug = .25; kraft = schwer ? 64 : wer === 'seil' ? 6 : 9; if (Math.random() < (schwer ? .2 : .03)) Ton.knarz();
        [-1, 1].forEach((s, i) => { if (!voll[wer][i] && lage[wer] * s > .97) { voll[wer][i] = 1; Ton.klick(); fort([...voll.seil, ...voll.hebel].filter(Boolean).length / 4); } }); mal();
        if (!frage && [...voll.seil, ...voll.hebel].every(Boolean)) { frage = true; frag('Beide Hälften sind bewegt. Was geht schwer?', drei([['gut', 'Beides leicht'], ['seil', 'Die Seile'], ['hebel', 'Der Hebel']]), fest ? 'hebel' : 'gut', () => { f++; falsch('Zieh noch einmal an beiden und schau auf die Waage.'); }, () => fertig(o, f)); }
      }, auf: () => { wer = ''; },
    });
    let zeigt = 0; takt(svg, (dt) => {
      if (vorbei()) return false; zug -= dt; if (zug <= 0) kraft = 0; zeigt += (kraft - zeigt) * Math.min(1, dt * 12); zeig('sn', `${Math.round(zeigt)} N`, zeigt > 40 ? ROT : HELL);
      ['seil', 'hebel'].forEach((q) => { if (wer !== q && !(q === 'hebel' && fest)) lage[q] *= Math.max(0, 1 - dt * 9); }); mal(); return true;
    });
  }

  // ---------- Versteller zusammenbauen: Schräge Zähne lassen sich nur hineindrehen ----------
  function schraegzahn(o) {
    let v = 0, an = false, zu = 0, f = 0, gerade = 0; const striche = (x, b, y, h, n, id, farbe) => `<g id="${id}">${wieder(n, (i) => L(`M${x} ${f1(y - 30 + i * 13)}l${b} -${f1(b * .42)}`, farbe, 3))}</g>`;
    const svg = rahmen('schraegzahn', { titel: 'Kolben in den Versteller drehen', gut: '', ...o, text: 'Schräge Zähne kann man nicht gerade hineinschieben. Dreh mit dem Finger rechts herum: Der Kolben wandert dabei nach rechts und drückt die Feder zusammen. Lässt du los, dreht sie ihn wieder heraus.' },
      `${grundbild('#59625f')}${box(-20, 196, 340, 40, 0, '#8a6a46')}${box(136, 58, 120, 120, 6, GUSS)}${box(136, 84, 104, 68, 2, LOCH)}<path id="sf" fill="none" stroke="#c3cbce" stroke-width="4" stroke-linejoin="round"/>
        <g id="sk"><clipPath id="sc"><path d="M22 86H112V150H22Z"/></clipPath>${box(22, 86, 90, 64, 4, STAHL)}<g clip-path="url(#sc)">${striche(22, 90, 86, 64, 12, 'ss', '#59646a')}</g>${box(6, 104, 18, 28, 3, '#8d979b')}</g><path d="M136 58H256V84H136ZM136 152H256V178H136Z" fill="url(#mGuss)" stroke="${O}" stroke-width="1.600"/>${wieder(8, (i) => L(`M${142 + i * 13} 83l9 -6M${142 + i * 13} 159l9 -6`, '#59646a', 2.6))}
        ${disc(262, 46, 25, GUSS)}${disc(262, 46, 11, STAHL)}<g id="sr" transform="translate(262 46)">${L('M0 -12V-25', ROT, 5)}</g>${L('M262 14V20', GELB, 4)}${tx(226, 52, '0°', 20, '#fff', 'end', 'id="sg"')}${balken}`);
    const mal = () => {
      at('#sk', { transform: `translate(${f1(v * 104)} 0)` }); at('#ss', { transform: `translate(0 ${f1((v * 60) % 13)})` }); const x = 118 + v * 104, n = 8, l = 238 - x; at('#sf', { d: l > 6 ? wieder(n + 1, (i) => `${i ? 'L' : 'M'}${f1(x + l * i / n)} ${i % 2 ? 100 : 136}`) : '' });
      at('#sr', { transform: `translate(262 46) rotate(${f1(v * 25)})` }); zeig('sg', `${Math.round(v * 25)}°`); fort(v);
    }; mal();
    const k = kreisen((d) => { if (vorbei() || zu) return; v = enge(v + d / 520, 0, 1); if (Math.random() < .12) Ton.raste(); if (v >= 1) { zu = .001; Ton.klack(); brumm(30); sag('Ganz drin.', 'gut'); } mal(); });
    finger(svg, { ab: (p) => { an = true; gerade = 0; k.ab(p); }, zug: (p, d) => { k.zug(p, d); gerade += d[0]; if (!zu && v < .05 && gerade > 120) { gerade = 0; sag('Gerade schieben geht nicht, die Zähne stehen schräg. Zieh mit dem Finger im Kreis.'); } }, auf: () => { an = false; } });
    takt(svg, (dt) => { if (vorbei()) return false; if (zu) { zu += dt; if (zu > .7) { ende(f, 'Der Kolben ist ganz drin, und der Zahnkranz hat sich dabei um 25 Grad gedreht. Genau so verstellt er später die Nockenwelle.'); return false; } } else if (!an && v > 0) { v = Math.max(0, v - dt * .22); mal(); } return true; });
  }

  // ---------- Welches Teil bekommt welches Spiel ----------
  const BRAUN = ['#8a5a36', '#a5673c', '#6e3b1e'], folge = (stelle, titel, text, gut, schritte, nein) => ['folge', { stelle, vb: '0 0 300 128', titel, text, gut, schritte, nein }], fragt = (w, ...r) => (typeof w === 'function' ? w(...r) : w);
  const plattebild = () => `${grundbild('#5a6661')}${box(-40, 178, 380, 60, 0, '#8a6a46')}<g transform="translate(150 112) scale(1.9)">${P('M-46 -14L-14 -44L38 -32L44 18L-6 34L-42 20Z', ALU)}${disc(0, 0, 13, '#c9d1d4')}${disc(0, 0, 8, LOCH)}${disc(24, -18, 10, '#c9d1d4') + disc(24, -18, 7, LOCH, 1)}${disc(24, 10, 10, '#c9d1d4') + disc(24, 10, 7, LOCH, 1)}</g>`;
  const RUECKEN = ['Kolben ganz nach unten drehen', 'Sauger ins Kerzenloch halten', 'Gewindebohrer dick einfetten', 'Bohrer gerade ansetzen'];
  VIER.forEach((i) => { GRIFFPLAN[`motor.rkerze${i + 1}`] = { tun: [folge([0, 150], 'Loch vorbereiten', 'Kein Span darf in den Zylinder fallen. Tipp die Schritte in der richtigen Reihenfolge an.', 'So bleibt jeder Span am Fett kleben.', RUECKEN, ['', 'Zuerst muss der Kolben aus dem Weg, sonst stößt der Bohrer an.', 'Vorher noch saugen: Im Loch liegen schon Späne vom alten Gewinde.', 'Trocken fallen die Späne hinunter. Zuerst Fett.']),
    ['schneiden', { titel: 'Gewinde reparieren', text: 'Dreh den Gewindebohrer mit dem Finger rechts herum hinein. Steigt die Kraft, dreh ein Stück zurück, damit der Span bricht. Danach kommt der Einsatz aus Stahl.' }]] }; });
  GRIFFPLAN['motor.nwventil'] = { statt: folge([0, 90], 'Magnetventil einsetzen', 'Hier geht Motoröl durch, unter Druck. Tipp die Schritte in der richtigen Reihenfolge an.', 'Dicht, und der Stecker ist eingerastet.', ['Kleines Sieb im Loch prüfen', 'Neuen Dichtring einölen', 'Ventil gerade hineindrücken', 'Stecker einrasten'], ['', 'Zuerst ins Loch schauen. Ist das Sieb zu, bekommt auch das neue Ventil kein Öl.', 'Trocken reißt der Dichtring beim Hineindrücken.', 'Das Ventil steckt noch gar nicht.']) };
  GRIFFPLAN['zahn.nockenrad2'] = { ...GRIFFPLAN['zahn.nockenrad2'], tun: [['seeger', { titel: 'Sicherungsring vom Versteller', text: 'Das Rad steckt im Schraubstock, mit weichen Backen. Zieh nach rechts, das spreizt den Ring. Halt ihn so und zieh ihn nach oben von der Welle.', gut: 'Ab. Darunter drückt die Feder den Kolben schon ein Stück heraus.' }], ['schraegzahn', {}], ['seeger', { rein: 1, titel: 'Versteller verschließen', gut: 'Klick. Feder und Kolben sind sicher eingesperrt.' }]] };
  GRIFFPLAN['kupplung.schaltplatte'] = { tun: [['wisch', { feld: [150, 110, 78, 0, .8], n: 34, farbe: BRAUN, bild: plattebild, titel: 'Sitze blank schleifen', text: 'Die alten Buchsen sind heraus. Schleif den Rost ab, bis in jedem Auge blankes Metall steht.', gut: 'Blank. Jetzt haben neue Buchsen wieder Platz.' }],
    ['folge', { bild: plattebild, vb: '0 46 300 128', titel: 'Platte zusammensetzen', text: 'Tipp die Schritte in der richtigen Reihenfolge an.', gut: 'Sie dreht sich mit einem Finger, und Wasser kommt so schnell nicht mehr hin.', schritte: ['Neue Buchsen in die Augen drücken', 'Buchsen mit Fett ausstreichen', 'Bolzen durchstecken', 'Mit einem Finger probeweise drehen'], nein: ['', 'Fett kommt in die Buchsen. Noch sind keine drin.', 'Ohne Fett rostet es in zwei Wintern wieder fest.', 'Erst muss der Bolzen drin sein.'] }]] };
  /* Zahnriemen ohne Marken: Vorher hält man Kurbelwelle und Nockenwellen fest, gespannt wird mit lockeren Rädern, und nach zwei Umdrehungen schaut man noch einmal nach */
  const LOCKER = ['folge', { titel: 'Räder lockern, spannen, festziehen', text: 'Die Schablonen halten die Nockenwellen, die Räder dürfen sich also auf ihnen drehen. Tipp die Schritte in der richtigen Reihenfolge an.', gut: 'Der Riemen hat die Räder mitgenommen, die Wellen sind stehen geblieben.',
    schritte: ['Beide Räder auf ihren Wellen lockern', 'Spannrolle spannen und festziehen', 'Beide Räder festziehen', 'Schablonen herunternehmen'], nein: ['', 'Mit festen Rädern zieht der Riemen beim Spannen die Nockenwelle mit, und alles steht daneben.', 'Erst spannen. Dabei drehen sich die lockeren Räder noch ein Stück.', 'Noch sind die Räder locker. Nur die Schablonen halten die Wellen.'] }];
  const band = GRIFFPLAN['zahn.zriemen'], rolle = GRIFFPLAN['zahn.zspanner'], je = (alt, neu) => (j, c, ...r) => (stufe(c) ? neu : fragt(alt, j, c, ...r)), PASST = ['nockenpass', { stell: 1 }], SCHLUSS = ['nockenpass', { wieder: 1 }];
  GRIFFPLAN['zahn.zriemen'] = { ...band, vor: je(band.vor, PASST), nach: je(band.nach, [LOCKER, ['zeiger', {}], SCHLUSS]), tun: je(band.tun, [PASST, LOCKER, ['zeiger', {}], SCHLUSS]) };
  GRIFFPLAN['zahn.zspanner'] = { ...rolle, tun: je(rolle.tun, [['zeiger', {}]]) };

  Object.assign(Griff, { radspiel, kleinziehen, kerzschaum, nwklack, nockenpass, schaltleicht, schraegzahn });
})();
