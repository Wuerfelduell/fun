/* Handspiele zur Schiebetür (schiebe.js, schiebefaelle.js). In allen Bildern ist vorn links und hinten rechts.
   Prüfungen: zweigriff, fallenprobe, seilweg, tuerhorch, schlossvolt, kabelbieg, tuerhub, tuerroll, tuerstand, hangprobe, papierzug, schienenlampe, tuerfahrt, tuerdaten, tuerdruck.
   Arbeit:    tuergurt (Tür abfangen), rollenhub (Rolle in der Schiene einstellen), sickenlinie (Höhe hinten), zapfenmitte (Buchse zum Zapfen rücken), buegelstell (Schließbügel klopfen), seilnippel (Seil einhängen), weglern (Weg anlernen), schaumzug (Klebeband abziehen), umlegen (Hebel, Taste, Klappe).
   Welches Teil welches Spiel bekommt, steht am Ende. */
(() => {
  const { enge, brumm, takt, finger, halten, rahmen, vorbei, sag, tx, taste, reihe, at, balken, fort, grundbild } = Griff, { box, disc, ring, P, L } = Zeichne, { mix } = CarArt;
  const { $, O, GELB, ROT, HELL, STAHL, rnd, f1, komma, wahl, waehlt, falsch } = Griff.helfer, { werte, TEXT, platte, motor, kette } = Schiebe;
  const GRUND = '#4d5654', KUNST = '#2a3034', MATT = '#9fb3a6', GUMMI = '#15191b', ALU = '#aab4b8', RINNE = '#1a1f22', GRUEN = '#58b368', KUPFER = '#c98a4b', SCHIRM = '#10211c', LCD = '#c9d6bd';
  const ende = (f, t) => Griff.schluss(Math.min(3, f), t), wieder = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join(''), drehe = (q, transform) => at(q, { transform }), lack = (o) => o.j.farbe || '#8d9aa3', schrift = (f) => { const n = parseInt(f.slice(1, 7), 16); return (n >> 16) * .3 + ((n >> 8) & 255) * .59 + (n & 255) * .11 > 135 ? '#20272a' : HELL; };
  /** Am Schluss einer Prüfung steht genau das, was auch im Prüfbericht steht */
  const fertig = (o, f) => ende(f, PROBEN[o.pid].befund(werte(o.j), o.c)), PLATZ = '<div id="la" style="display:contents"></div>';
  const spalten = (n, l) => wahl(l).replace('gangwahl"', `gangwahl" style="grid-template-columns:repeat(${n},1fr);grid-auto-flow:row"`);
  /** Eine Frage stellen und erst weitergehen, wenn die Antwort stimmt */
  const frag = (text, n, liste, soll, tipp, weiter, zaehl) => { sag(text, 'gut'); $('#la').innerHTML = spalten(n, liste); waehlt((q) => { if (vorbei()) return; if (q !== soll) { zaehl(); return falsch(tipp); } Ton.klack(); weiter(); }); };
  /** Vier Antworten aus einer Tabelle: die richtige, die vom gesunden Auto und zwei andere, immer in derselben Reihenfolge */
  const vier = (K, soll) => { const alle = Object.keys(K), l = [...new Set([alle[0], soll, ...alle.filter((k) => k !== soll).sort(() => Math.random() - .5)])].slice(0, 4); return alle.filter((k) => l.includes(k)).map((k) => [k, K[k]]); };

  // ---------- Das Auto von der Seite: Wand, Öffnung, Schienen und die Tür darin ----------
  const TX = 66, TY = 44, TB = 108, TH = 128, WEG = 112;
  const wand = (o, f = lack(o)) => `${grundbild('#6a736f')}<path d="M-40 30Q-20 26 10 26H340V182H-40Z" fill="${f}" stroke="${O}" stroke-width="1.800"/><path d="M-40 122H340" stroke="${mix(f, '#10161a', .25)}" stroke-width="2.400"/><path d="M-40 176H340V188H-40Z" fill="${KUNST}"/>${box(-30, 46, 76, 44, 6, '#33454b')}${box(TX - 3, TY - 3, TB + 6, TH + 8, 8, '#20272a')}<path d="M${TX + TB + 6} 106H306" stroke="${O}" stroke-width="10"/><path d="M${TX + TB + 6} 106H306" stroke="${ALU}" stroke-width="6.500"/><path d="M${TX + TB + 6} 106H306" stroke="${RINNE}" stroke-width="2.600"/><path d="M-40 188H340" stroke="${O}" stroke-width="1.400"/>`;
  const blatt = (f) => `${disc(TB - 3, 62, 6, HELL)}${disc(15, TH + 3, 6, HELL)}${P(`M0 9Q0 0 9 0H${TB - 9}Q${TB} 0 ${TB} 9V${TH - 9}Q${TB} ${TH} ${TB - 9} ${TH}H9Q0 ${TH} 0 ${TH - 9}Z`, f, 1.800)}${box(12, 9, TB - 24, 42, 6, '#9fc3cb')}<path d="M26 47L46 13M38 47L58 13" stroke="#fff" stroke-width="6" opacity=".3"/><path d="M0 78H${TB}" stroke="${mix(f, '#10161a', .25)}" stroke-width="2.400"/>${box(7, 58, 24, 8, 3, KUNST)}`;
  const tuer = (o, id = 'tu') => `<g id="${id}">${blatt(mix(lack(o), '#ffffff', .08))}</g>`, setz = (s, x = 0, y = 0, w = 0, id = '#tu') => drehe(id, `translate(${f1(TX + s + x)} ${f1(TY - Math.min(5, s * .3) + y)}) rotate(${f1(w)} 54 64)`);
  /** Bögen wie von einem Geräusch, dort wo es herkommt */
  const laerm = '<g id="sl" opacity="0"><path d="M10 -9a13 13 0 0 1 0 18M17 -14a20 20 0 0 1 0 28M-10 -9a13 13 0 0 0 0 18M-17 -14a20 20 0 0 0 0 28" fill="none" stroke="#f2b632" stroke-width="3" stroke-linecap="round"/></g>', hier = (x, y, a) => at('#sl', { transform: `translate(${f1(x)} ${f1(y)})`, opacity: f1(enge(a, 0, 1)) });

  // ---------- An beiden Griffen ziehen ----------
  const LOS = { gut: .5, zaeh: .5, stoss: .5, klebt: .5, spaet: .94 };
  const WIEAUF = { gut: 'Beide öffnen sie', spaet: 'Erst ganz am Ende', zaeh: 'Griff bleibt hängen', innen: 'Nur der innen', aussen: 'Nur der außen', frei: 'Frei, geht nicht weit', keiner: 'Keiner von beiden' };
  function zweigriff(o) {
    const z = werte(o.j).griffe, X = [76, 224], Y = 42, G = 58, p = z.map((g) => (g === 'schlapp' ? .8 : 0)), da = [false, false], mal = [0, 0], bereit = [true, true], ruhe = [...p]; let wer = -1, tuerauf = 0, ziel = 0, f = 0, frage = false, zuck = 0, warte = 0;
    const soll = LOS[z[0]] && LOS[z[1]] ? (/^(stoss|klebt)$/.test(z[0]) ? 'frei' : z[0]) : LOS[z[0]] ? 'innen' : LOS[z[1]] ? 'aussen' : 'keiner';
    const griff = (x, t, i) => `${box(x - 44, Y - 8, 88, 98, 10, KUNST)}${box(x - 36, Y, 60, 82, 6, '#171c1f')}<path d="M${x + 34} ${Y + 4}V${Y + 78}M${x + 29} ${Y + 4}h10M${x + 29} ${Y + 41}h10M${x + 29} ${Y + 78}h10" stroke="${MATT}" stroke-width="2"/><g id="zg${i}">${box(x - 32, Y + 2, 52, 17, 5, STAHL)}<path d="M${x - 24} ${Y + 7}h36" stroke="#fff" stroke-width="2" opacity=".6"/></g>${tx(x, 156, t, 15, HELL)}<circle id="zd${i}" cx="${x + 38}" cy="${Y - 1}" r="5" fill="${z[i] === 'zu' ? ROT : GRUEN}" stroke="${O}" stroke-width="1.200"/>`;
    const svg = rahmen('zweigriff', { neu: 1, ...o, text: 'Zieh jeden der zwei Griffe mit dem Finger langsam bis ganz hinunter und schau, wann unten die Tür aufgeht. Lass ihn dazwischen los.' },
      `${grundbild(GRUND)}${griff(X[0], 'Griff innen', 0)}${griff(X[1], 'Griff außen', 1)}${box(20, 178, 60, 13, 3, lack(o))}${box(220, 178, 60, 13, 3, lack(o))}<g id="zt">${box(82, 178, 136, 13, 3, mix(lack(o), '#ffffff', .15))}${box(92, 181, 22, 6, 2, KUNST)}</g>${tx(150, 211, 'Tür von oben gesehen', 12, MATT)}`, PLATZ);
    const lage = () => { [0, 1].forEach((i) => drehe(`#zg${i}`, z[i] === 'schlapp' ? `translate(0 ${f1(p[i] * G)}) rotate(${f1(p[i] * 14)} ${X[i] - 30} ${Y + 8})` : `translate(0 ${f1(p[i] * G)})`)); const a = tuerauf; drehe('#zt', `translate(${f1(a * 74 + Math.sin(zuck * 60) * zuck * 8)} ${f1(Math.min(1, a * 6) * 9)})`); }; lage();
    const fertigMit = (i) => { if (da[i]) return; da[i] = true; if (da[0] && da[1]) warte = .9; };
    const auf = (i) => {
      Ton.klack(); brumm(25);
      if (z[i] === 'stoss') { ziel = .22; sag('Frei. Und dann: Klonk. Weiter geht sie nicht.', 'rot'); setTimeout(() => { if (!vorbei()) { Ton.klong(); brumm(60); } }, 180); }
      else if (z[i] === 'klebt') { ziel = .05; Ton.knarz(); sag('Das Schloss ist offen, aber die Tür klebt am Gummi.', 'rot'); } else { ziel = 1; sag(z[i] === 'spaet' ? 'Offen, aber erst ganz am Ende.' : 'Klack, offen.', 'gut'); }
      fertigMit(i);
    };
    finger(svg, {
      ab: (q) => { if (vorbei() || frage) return; wer = q[1] < 166 ? (q[0] < 150 ? 0 : 1) : -1; if (wer < 0) return; bereit[wer] = p[wer] < .12 || z[wer] === 'schlapp'; if (bereit[wer]) mal[wer]++; else if (z[wer] === 'zaeh') { mal[wer]++; sag('Er ist noch gar nicht ganz zurück.'); } },
      zug: (q, d) => {
        if (vorbei() || frage || wer < 0) return; const i = wer, vor = p[i]; p[i] = enge(vor + d[1] / G * (z[i] === 'zaeh' ? .75 : 1), 0, 1); const s = LOS[z[i]];
        if (s && vor < s && p[i] >= s && ziel < .05 && (z[i] !== 'zaeh' || mal[i] > 2)) auf(i);
        if (p[i] > .97 && vor <= .97) { if (!s) { if (z[i] === 'fast') { zuck = .5; Ton.tack(.5); sag('Bis zum Anschlag. Die Tür zuckt nur.'); } else if (/^(leer|schlapp)$/.test(z[i])) sag('Kein Widerstand, und unten rührt sich nichts.'); else { Ton.tack(.4); sag(z[i] === 'zu' ? 'Bis zum Anschlag. Neben dem Griff ist sie noch rot, also zugesperrt.' : 'Bis zum Anschlag. Unten rührt sich nichts.'); } fertigMit(i); } else if (z[i] === 'zaeh' && mal[i] < 3) sag('Der Griff geht schwer, und sie bleibt zu. Noch einmal.'); }
      },
      auf: () => { wer = -1; },
    });
    takt(svg, (dt) => {
      if (vorbei()) return false; [0, 1].forEach((i) => { if (i === wer) return; const v = z[i] === 'zaeh' ? .35 : 6; p[i] += enge(ruhe[i] - p[i], -v * dt, v * dt); });
      tuerauf += enge(ziel - tuerauf, -dt * 1.6, dt * 1.6); if (wer < 0 && tuerauf >= ziel - .01 && ziel) ziel = 0; if (z[0] === 'klebt' && ziel === 0 && tuerauf < .001) tuerauf = 0; zuck = Math.max(0, zuck - dt); lage();
      if (warte > 0 && wer < 0) { warte -= dt; if (warte <= 0 && !frage) { frage = true; frag('Wie geht sie auf?', 2, vier(WIEAUF, soll), soll, 'Denk an beide Griffe und an den Moment, in dem die Tür loslässt.', () => fertig(o, f), () => { f++; }); } }
      return true;
    });
  }

  // ---------- Falle mit dem Schraubendreher zudrücken ----------
  function fallenprobe(o) {
    const d = werte(o.j), art = d.griffe[0] === 'spaet' ? 'spaet' : d.falle, X = 158, Y = 104, S = [300, 200]; let w = 0, g = 0, zieht = false, frage = false, f = 0, rast = 0, versuche = 0, kippt = 0, s = [...S];
    const gabel = P('M-13 -34A36 36 0 1 0 34 -13L15 -7A17 17 0 1 1 -7 -16Z', '#8d979b', 1.800), svg = rahmen('fallenprobe', { neu: 1, ...o, text: 'Drück die Gabel mit dem Schraubendreher hinunter, bis sie zweimal einrastet. Dann zieh am Griff.' },
      `${grundbild(GRUND)}${box(84, 34, 152, 140, 12, '#363e42')}${P('M222 60H262V148H222Z', STAHL, 1.600)}<path d="M262 90H232Q214 104 232 118H262" fill="${RINNE}" stroke="${O}" stroke-width="1.600"/><g id="fh">${box(94, 48, 14, 66, 5, ALU)}${disc(101, 106, 6, STAHL)}</g><path id="fk" fill="#59646a" stroke="${O}" stroke-width="1.600" d="M112 150L142 132L148 142L122 164Z"/><g id="fg">${gabel}${disc(0, 0, 9, STAHL)}</g>${[0, 1].map((i) => `<circle id="fr${i}" cx="${104 + i * 20}" cy="188" r="7" fill="${KUNST}" stroke="${MATT}" stroke-width="1.400"/>`).join('')}${tx(182, 193, 'Rasten', 13, MATT)}<g id="fs"><path d="M0 0L8 -5L58 24L52 33Z" fill="${STAHL}" stroke="${O}" stroke-width="1.500"/><path d="M52 34L60 20L104 44Q112 54 104 62T88 60Z" fill="${ROT}" stroke="${O}" stroke-width="1.600"/></g>`,
      `${reihe(taste('Am Griff ziehen'))}${PLATZ}`);
    const mal = () => { drehe('#fg', `translate(${X} ${Y}) rotate(${f1(-90 + w)})`); drehe('#fs', `translate(${f1(s[0])} ${f1(s[1])})`); drehe('#fh', `rotate(${f1(-g * 22 - kippt)} 101 106)`); drehe('#fk', `rotate(${f1(w < 88 ? (w > 40 && w < 48) ? 0 : 6 : art === 'haengt' ? -g * 9 : 0)} 116 158)`); [0, 1].forEach((i) => at(`#fr${i}`, { fill: rast > i ? GELB : KUNST })); };
    drehe('#fg', `translate(${X} ${Y}) rotate(-90)`); mal(); const knopf = $('#gk'); knopf.disabled = true;
    finger(svg, { ab: (p) => { s = [p[0], p[1]]; if (art === 'haengt' && versuche > 1 && Math.hypot(p[0] - 101, p[1] - 70) < 40 && w > 80) { kippt = 26; w = 0; rast = 0; Ton.klack(); brumm(30); mal(); knopf.disabled = true; if (!frage) stell(); } mal(); }, zug: (p, q) => {
      if (vorbei()) return; s = [p[0], p[1]]; const nah = Math.hypot(p[0] - X - 4, p[1] - Y) < 66;
      if (nah && q[1] > 0 && w < 90 && !zieht && !frage) { const vor = w; w = Math.min(90, w + q[1] * 1.5); if (vor < 45 && w >= 45) { rast = 1; Ton.raste(); brumm(15); sag('Erste Raste. Weiter.'); } if (vor < 90 && w >= 90) { rast = 2; Ton.klick(); brumm(25); sag('Zweite Raste, sie ist zu. Jetzt der Griff.', 'gut'); knopf.disabled = false; } } mal();
    }, auf: () => { if (!frage && w > 0 && w < 45) w = 0; else if (w > 45 && w < 90) w = 45; mal(); } });
    const stell = () => { frage = true; $('#gk').remove(); frag('Lässt die Falle los, wenn man am Griff zieht?', 3, [['gut', 'Sofort'], ['spaet', 'Erst am Ende'], ['haengt', 'Gar nicht']], art, 'Schau, wie weit der Hebel links geht, bis sich die Gabel löst.', () => fertig(o, f), () => { f++; }); };
    halten([knopf], () => { zieht = true; }, () => { if (zieht && w >= 90 && !vorbei() && !frage && g > .9) { versuche++; if (art === 'haengt') sag(versuche > 1 ? 'Sie bleibt zu. Drück den Hebel links mit dem Finger, sonst geht die Tür nachher nicht zu.' : 'Der Hebel geht, die Gabel bleibt. Probier es noch einmal.', 'rot'); } zieht = false; });
    takt(svg, (dt) => { if (vorbei()) return false; g = enge(g + (zieht ? dt * 1.1 : -dt * 5), 0, 1); kippt = Math.max(0, kippt - dt * 60); if (zieht && w >= 90 && g >= { gut: .5, spaet: .95 }[art] && !frage) { w = 0; rast = 0; Ton.klack(); brumm(30); zieht = false; mal(); stell(); } mal(); return true; });
  }

  // ---------- Wie viel vom Hebelweg kommt an? ----------
  function seilweg(o) {
    const W = werte(o.j).weg, N = ['Griff außen', 'Falle', 'Haltehaken'], Z = [58, 106, 154], X0 = 122, MM = 7.4; let t = 0, dran = -1, f = 0;
    const zahlen = W.map((v) => { const a = Math.max(0, v - 3 * Math.floor(rnd(0, 3))); return [0, 1, 2, 3].map((i) => a + i * 3); });
    const lineal = (y) => `${box(X0 - 6, y + 9, 162, 21, 2, '#f6e7b2')}${wieder(21, (i) => L(`M${f1(X0 + i * MM)} ${y + 10}v${i % 5 ? 6 : 10}`, '#4a3d14', i % 5 ? 1.1 : 1.8))}${[0, 5, 10, 15, 20].map((i) => tx(X0 + i * MM, y + 28, i, 8.5, '#4a3d14')).join('')}`;
    const svg = rahmen('seilweg', { neu: 1, ...o, text: 'Schieb den Hebel vom Schloss mit dem Finger ganz nach rechts. Dann lies an jedem Lineal ab, wie weit das Seilende mitgekommen ist.' },
      `${grundbild(GRUND)}${Z.map((y, i) => `<g id="sz${i}">${tx(58, y + 17, N[i], 13, HELL)}${box(94, y - 6, 22, 14, 3, '#59646a')}<path d="M116 ${y + 1}H${X0}" stroke="${ALU}" stroke-width="3"/>${lineal(y)}<g id="se${i}"><path d="M${X0 - 8} ${y + 1}H${X0}" stroke="#e3e9ea" stroke-width="3"/>${disc(X0, y + 1, 6, GELB, 1.400)}<path d="M${X0} ${y + 7}v9" stroke="${ROT}" stroke-width="2"/></g></g>`).join('')}${box(18, 196, 264, 10, 5, KUNST)}<g id="sh">${box(22, 187, 40, 28, 6, STAHL)}<path d="M34 194v14M42 194v14M50 194v14" stroke="#59646a" stroke-width="2"/></g>`, PLATZ, '0 20 300 200');
    const mal = () => { drehe('#sh', `translate(${f1(t * 216)} 0)`); W.forEach((v, i) => { drehe(`#se${i}`, `translate(${f1(t * v * MM)} 0)`); at(`#sz${i}`, { opacity: dran < 0 || dran > 2 || dran === i ? 1 : .35 }); }); }; mal();
    const naechste = () => { dran++; mal(); if (dran > 2) return fertig(o, f); frag(`${N[dran]}: Wie viele Millimeter?`, 4, zahlen[dran].map((v) => [String(v), `${v} mm`]), String(W[dran]), 'Es zählt, wo der rote Strich unter dem Seilende steht.', naechste, () => { f++; }); };
    finger(svg, { zug: (p, d) => { if (vorbei() || dran > -1) return; t = enge(t + d[0] / 210, 0, 1); mal(); if (Math.random() < .06) Ton.wisch(); if (t >= 1) { Ton.klong(); brumm(25); sag('Der Hebel steht am Anschlag, das sind 18 mm.'); naechste(); } } });
  }

  // ---------- Horchen, während die anderen Türen klacken ----------
  function tuerhorch(o) {
    const zv = werte(o.j).zv, T = [[86, 60, 'vorn links'], [86, 158, 'vorn rechts'], [168, 158, 'Schiebetür'], [262, 109, 'hinten']], ZIEL = 2, KLINGT = { gut: 'Klack! Gleichzeitig mit den anderen.', still: 'Nichts. Nicht einmal ein Summen.', surrt: 'Sss. Es surrt leise, aber nichts schnappt.', traege: 'Hhh, klack. Als Letzte, und es klingt gequält.' }; let ohr = [150, 109], zu = true, nr = 0, welle = 9, frage = false, f = 0; const da = new Set(); let schiebe = 0;
    const svg = rahmen('tuerhorch', { neu: 1, ...o, text: 'Zieh das Ohr mit dem Finger zu einer Tür und drück auf den Schlüssel. Horch zuerst an einer gesunden Tür, dann zweimal an der Schiebetür.' },
      `${grundbild('#5b6560')}${P('M36 82Q36 54 66 50H250Q272 50 272 72V146Q272 168 250 168H66Q36 164 36 136Z', lack(o), 2)}${P('M62 66Q82 60 92 62V156Q82 158 62 152Q54 109 62 66Z', '#33454b', 1.400)}${box(106, 66, 146, 86, 8, mix(lack(o), '#ffffff', .12))}${T.map(([x, y, n], i) => `<g id="hw${i}" opacity="0">${ring(x, y, 15, 3, GELB)}${ring(x, y, 24, 2, GELB)}</g>${i === 3 ? box(x + 6, y - 34, 8, 68, 3, KUNST) : box(x - 30, y + (y < 100 ? -14 : 6), 60, 8, 3, i === ZIEL ? GELB : KUNST)}`).join('')}${tx(168, 188, 'Schiebetür', 13, HELL)}${tx(17, 113, 'vorn', 12, HELL)}<g id="ho"><circle r="21" fill="${GELB}" stroke="${O}" stroke-width="1.800"/><path d="M-6 7q-5 -4 -4 -10q1 -9 9 -9t9 8q0 5 -4 8t-4 6q-1 4 -5 3M-4 -2q0 -5 4 -5t4 5" fill="none" stroke="${O}" stroke-width="2.600" stroke-linecap="round"/></g>`, `${reihe(taste('Schlüssel drücken'))}${PLATZ}`, '0 26 300 172');
    const mal = () => drehe('#ho', `translate(${f1(ohr[0])} ${f1(ohr[1])})`); mal(); const zieh = (p) => { if (vorbei()) return; ohr = [enge(p[0], 24, 278), enge(p[1], 44, 176)]; mal(); }; finger(svg, { ab: zieh, zug: zieh });
    $('#gk').onclick = () => {
      if (vorbei() || frage) return; zu = !zu; welle = 0; Ton.klick(); const [i, w] = T.map(([x, y], k) => [k, Math.hypot(ohr[0] - x, ohr[1] - y)]).sort((a, b) => a[1] - b[1])[0]; nr = i;
      if (w > 36) return sag('Rundherum klackt es. Von hier hörst du nicht, welche Tür es war.');
      if (i !== ZIEL) { da.add(i); Ton.klack(); return sag('Klack! So klingt eine gesunde Tür.', 'gut'); }
      schiebe++; da.add(i); if (zv === 'gut') Ton.klack(); else if (zv === 'surrt') Ton.surr(); else if (zv === 'traege') setTimeout(() => Ton.klack(), 350);
      sag(KLINGT[zv], zv === 'gut' ? 'gut' : 'rot'); if (schiebe > 1 && da.size > 1) setTimeout(() => { if (vorbei() || frage) return; frage = true; $('#gk').remove(); frag('Was tut die Schiebetür?', 2, [['gut', 'Klackt mit'], ['traege', 'Klackt zu spät'], ['surrt', 'Surrt nur'], ['still', 'Bleibt still']], zv, 'Vergleich es mit der Tür, an der du zuerst gehorcht hast.', () => fertig(o, f), () => { f++; }); }, 1100); else if (schiebe > 1) setTimeout(() => { if (!vorbei()) sag('Zum Vergleich: Horch jetzt an einer gesunden Tür.'); }, 1200);
    };
    takt(svg, (dt) => { if (vorbei()) return false; welle += dt; T.forEach((_, i) => { const spaet = i === ZIEL && zv === 'traege' ? .35 : 0, an = i !== ZIEL || /gut|traege/.test(zv), u = welle - spaet; at(`#hw${i}`, { opacity: an && u > 0 && u < .5 ? f1(1 - u * 2) : i === ZIEL && zv === 'surrt' && welle < .6 ? .3 : 0 }); }); return true; });
  }

  // ---------- Spannung am Stecker, während jemand aufsperrt ----------
  function schlossvolt(o) {
    const v = werte(o.j).volt, PIN = [[74, 146, 'Masse'], [124, 146, 'Auf'], [174, 146, 'Zu'], [224, 146, 'Schalter']], SPITZ = [{ f: '#23282b', n: 'schwarz', p: [250, 196], an: -1 }, { f: ROT, n: 'rot', p: [282, 196], an: -1 }]; let wer = -1, an = 0, frage = false, f = 0, gemessen = 0;
    const svg = rahmen('schlossvolt', { neu: 1, ...o, text: 'Zieh die schwarze Spitze auf Masse und die rote auf den Kontakt zum Aufsperren. Dann drück auf den Schlüssel und schau sofort aufs Messgerät.' },
      `${grundbild(GRUND)}${box(92, 24, 116, 62, 10, GELB)}${box(102, 33, 96, 38, 4, LCD)}<text id="sv" x="190" y="62" text-anchor="end" font-size="27" font-weight="700" fill="#1c2a22">0,0</text>${tx(150, 82, 'Volt', 10, '#4a3d14')}${box(48, 122, 202, 56, 8, HELL)}${PIN.map(([x, y, n]) => `${box(x - 14, y - 15, 28, 28, 4, '#33393d')}${disc(x, y, 7, KUPFER, 1.200)}${tx(x, 174, n, 11.5, '#33393d')}`).join('')}<path id="k0" fill="none" stroke="#23282b" stroke-width="4"/><path id="k1" fill="none" stroke="${ROT}" stroke-width="4"/>${SPITZ.map((s, i) => `<g id="ms${i}"><path d="M0 0L6 -11L17 -42Q23 -50 30 -46T32 -36L14 -8Z" fill="${s.f}" stroke="${i ? O : MATT}" stroke-width="1.500"/><path d="M0 0L5 -11L9 -8Z" fill="${STAHL}" stroke="${O}" stroke-width="1"/></g>`).join('')}`, `${reihe(taste('Aufsperren'))}${PLATZ}`);
    const mal = () => SPITZ.forEach((s, i) => { drehe(`#ms${i}`, `translate(${f1(s.p[0])} ${f1(s.p[1])})`); at(`#k${i}`, { d: `M${f1(s.p[0] + 26)} ${f1(s.p[1] - 44)}Q${f1(s.p[0] + 50)} ${f1(s.p[1] - 90)} ${i ? 190 : 110} 84` }); }); mal();
    finger(svg, { ab: (p) => { if (vorbei() || frage) return; const l = SPITZ.map((s, i) => [Math.min(Math.hypot(p[0] - s.p[0], p[1] - s.p[1]), Math.hypot(p[0] - s.p[0] - 20, p[1] - s.p[1] + 32)), i]).sort((a, b) => a[0] - b[0])[0]; wer = l[0] < 44 ? l[1] : -1; }, zug: (p, d) => { if (vorbei() || wer < 0) return; const s = SPITZ[wer]; s.p = [enge(s.p[0] + d[0], 8, 292), enge(s.p[1] + d[1], 60, 212)]; s.an = -1; mal(); },
      auf: () => { if (wer < 0) return; const s = SPITZ[wer], l = PIN.map(([x, y], i) => [Math.hypot(x - s.p[0], y - s.p[1]), i]).sort((a, b) => a[0] - b[0])[0]; if (l[0] < 24) { s.p = [PIN[l[1]][0], PIN[l[1]][1]]; s.an = l[1]; Ton.klick(); brumm(12); mal(); } wer = -1; } });
    const stand = () => { const [a, b] = SPITZ.map((s) => s.an); return an <= 0 || a < 0 || b < 0 ? 0 : a === 0 && b === 1 ? v : a === 1 && b === 0 ? -v : 0; };
    $('#gk').onclick = () => { if (vorbei() || frage) return; const [a, b] = SPITZ.map((s) => s.an); Ton.klick(); an = .8; if (a < 0 || b < 0) return sag('Beide Spitzen müssen einen Kontakt berühren.', 'rot'); if (a === 1 && b === 0) { f++; return sag('Ein Minus davor heißt: Die Spitzen sind vertauscht.', 'rot'); } if (a !== 0 || b !== 1) { f++; return sag('Hier kommt beim Aufsperren nichts. Lies, was unter den Kontakten steht.', 'rot'); } if (v > 6) Ton.klack(); else if (v > 1) Ton.surr(); gemessen++; if (gemessen > 1) { frage = true; $('#gk').remove(); const Z = [v, 12.2, 7.6, 4.3, 0].filter((x, i, l) => l.indexOf(x) === i).slice(0, 4).sort((x, y) => y - x); frag('Wie viel kam an?', 4, Z.map((x) => [String(x), `${komma(x, 1)} V`]), String(v), 'Der Wert steht nur kurz da. Das Messgerät zeigt ihn dir noch einmal.', () => fertig(o, f), () => { f++; an = .8; }); } else sag('Kurz stand etwas da. Drück noch einmal und schau genau hin.'); };
    takt(svg, (dt) => { if (vorbei()) return false; an -= dt; const x = stand(); $('#sv').textContent = komma(x ? x + (Math.random() < .3 ? .1 : 0) * Math.sign(x) : 0, 1); return true; });
  }

  // ---------- Kabel biegen und dabei messen ----------
  function kabelbieg(o) {
    const bruch = werte(o.j).ader === 'bruch', ST = [92, 150, 208], Y = 142, glieder = kette(o.c), da = [0, 0, 0], KRANK = 1; let q = [150, Y], frage = false, f = 0, ol = false, zieht = false;
    const svg = rahmen('kabelbieg', { neu: 1, ...o, text: 'Das Messgerät hängt an beiden Enden einer Ader. Pack das Kabel an jedem der drei Punkte und bieg es einmal kräftig nach oben oder unten.' },
      `${grundbild(GRUND)}${box(92, 24, 116, 60, 10, GELB)}${box(102, 32, 96, 38, 4, LCD)}<text id="kv" x="176" y="60" text-anchor="end" font-size="25" font-weight="700" fill="#1c2a22">0,2</text>${tx(188, 60, 'Ω', 17, '#1c2a22')}<path d="M100 80Q40 92 30 126M200 80Q260 92 270 126" fill="none" stroke="${ROT}" stroke-width="3"/>${box(10, 124, 34, 38, 5, HELL)}${box(256, 124, 34, 38, 5, HELL)}<path id="ka" fill="none" stroke="${O}" stroke-width="${glieder ? 21 : 17}"/><path id="kb" fill="none" stroke="#3a4246" stroke-width="${glieder ? 17 : 13}"/><path id="kc" fill="none" stroke="#6d797e" stroke-width="${glieder ? 12 : 11}" stroke-dasharray="${glieder ? '11 5' : '2.500 4'}"/>${ST.map((x, i) => `<g id="kp${i}"><circle r="8" fill="${KUNST}" stroke="${GELB}" stroke-width="2.600"/></g>`).join('')}`, PLATZ);
    const linie = () => `M44 ${Y}Q${f1(44 + (q[0] - 44) * .5)} ${Y} ${f1(q[0])} ${f1(q[1])}T256 ${Y}`, lang = $('#kb');
    const mal = () => { const d = linie(); ['#ka', '#kb', '#kc'].forEach((k) => at(k, { d })); const n = lang.getTotalLength(); ST.forEach((_, i) => { const p = lang.getPointAtLength(n * (i + 1) / 4); drehe(`#kp${i}`, `translate(${f1(p.x)} ${f1(p.y)})`); at(`#kp${i} circle`, { fill: da[i] ? GELB : KUNST }); }); }; mal();
    finger(svg, { ab: () => { zieht = true; }, zug: (p) => { if (vorbei() || frage) return; q = [enge(p[0], 80, 220), enge(p[1], 98, 206)]; mal(); if (Math.abs(q[1] - Y) > 32) { const i = q[0] < 121 ? 0 : q[0] < 179 ? 1 : 2; if (!da[i]) { da[i] = 1; Ton.raste(); brumm(10); mal(); } } }, auf: () => { zieht = false; if (da.every(Boolean) && !frage && !vorbei()) { frage = true; frag('Was hat der Wert beim Biegen gemacht?', 2, [['ruhig', 'Er bleibt bei 0,2 Ω'], ['ol', 'Er springt auf OL']], bruch ? 'ol' : 'ruhig', 'Bieg das Kabel in der Mitte noch einmal und schau dabei nur auf das Messgerät.', () => fertig(o, f), () => { f++; frage = false; $('#la').innerHTML = ''; da[KRANK] = 0; mal(); }); } } });
    let zeit = 0; takt(svg, (dt) => { if (vorbei()) return false; if (!zieht) { q = [q[0] + (150 - q[0]) * Math.min(1, dt * 7), q[1] + (Y - q[1]) * Math.min(1, dt * 7)]; mal(); } const jetzt = bruch && Math.abs(q[0] - 150) < 34 && Math.abs(q[1] - Y) > 18; if (jetzt !== ol) { ol = jetzt; if (ol) { Ton.tack(.6); brumm(20); } } zeit += dt; if (zeit > .12) { zeit = 0; $('#kv').textContent = ol ? 'OL' : Math.random() < .2 ? '0,3' : '0,2'; } return true; });
  }

  // ---------- Offene Tür an drei Stellen anheben ----------
  function tuerhub(o) {
    const S = werte(o.j).spiel, PX = 2.3, OR = [[84, 178, 'vorn unten'], [226, 106, 'hinten Mitte'], [84, 44, 'vorn oben']], h = [0, 0, 0], da = [0, 0, 0]; let wer = -1, zug = 0, frage = false, f = 0, warte = 0;
    const F = lack(o), svg = rahmen('tuerhub', { neu: 1, ...o, text: 'Pack die Tür an jedem gelben Punkt und zieh sie nach oben, bis sie ansteht. Die Uhr zeigt, wie viele Millimeter Spiel dort sind.' },
      `${grundbild('#6a736f')}${box(40, 22, 220, 12, 4, ALU)}${box(46, 26, 208, 5, 2, RINNE)}${box(232, 96, 90, 13, 4, ALU)}${box(236, 100, 86, 5, 2, RINNE)}${box(40, 190, 186, 13, 4, ALU)}${box(46, 194, 174, 5, 2, RINNE)}<g id="hb">${disc(84, 29, 8, HELL)}${disc(84, 196, 8, HELL)}${disc(240, 102, 8, HELL)}${box(78, 32, 12, 18, 3, STAHL)}${box(76, 172, 16, 20, 3, STAHL)}${box(218, 96, 18, 13, 3, STAHL)}${P('M66 50Q66 42 74 42H214Q222 42 222 50V172Q222 180 214 180H74Q66 180 66 172Z', mix(F, '#ffffff', .08), 1.800)}${box(80, 52, 128, 46, 6, '#9fc3cb')}<path d="M66 128H222" stroke="${mix(F, '#10161a', .25)}" stroke-width="2.400"/>${box(76, 108, 32, 10, 4, KUNST)}${OR.map(([x, y], i) => `<circle id="hp${i}" cx="${x}" cy="${y}" r="13" fill="${GELB}" fill-opacity=".85" stroke="${O}" stroke-width="1.800"/><path d="M${x} ${y + 6}V${y - 6}M${x - 5} ${y - 1}L${x} ${y - 6}L${x + 5} ${y - 1}" stroke="${O}" stroke-width="2.600" fill="none"/>`).join('')}</g>${disc(262, 148, 30, HELL)}${wieder(16, (i) => L(`M262 124v${i % 5 ? 4 : 7}`, O, 1.400).replace('<path', `<path transform="rotate(${-135 + i * 18} 262 148)"`))}<path id="hz" d="M260 152L262 126L264 152Z" fill="${ROT}"/>${disc(262, 148, 4, O, 0)}${box(234, 183, 56, 22, 5, HELL)}<text id="hm" x="262" y="199" text-anchor="middle" font-size="14" font-weight="700" fill="${O}">0 mm</text>`, PLATZ, '0 14 300 200');
    const mal = () => { const a = wer < 0 ? 0 : h[wer], [u, m, ob] = h.map((x, i) => (i === wer ? x : 0)); drehe('#hb', wer === 2 ? `rotate(${f1(ob * .35)} 222 106)` : wer === 1 ? `rotate(${f1(-m * .38)} 84 178)` : `rotate(${f1(u * .38)} 222 106)`); drehe('#hz', `rotate(${f1(-135 + a * 18)} 262 148)`); $('#hm').textContent = `${Math.round(a)} mm`; }; mal();
    finger(svg, { ab: (p) => { if (vorbei() || frage) return; const l = OR.map(([x, y], i) => [Math.hypot(p[0] - x, p[1] - y), i]).sort((a, b) => a[0] - b[0])[0]; wer = l[0] < 42 ? l[1] : -1; zug = 0; }, zug: (p, d) => {
      if (vorbei() || wer < 0) return; zug = Math.max(0, zug - d[1]); const vor = h[wer]; h[wer] = Math.min(S[wer], zug / PX / 1.3); if (Math.floor(vor / 2) !== Math.floor(h[wer] / 2)) Ton.wisch(); if (vor < S[wer] && h[wer] >= S[wer]) { Ton.klong(); brumm(25); if (!da[wer]) { da[wer] = 1; at(`#hp${wer}`, { fill: GRUEN }); } sag(`${OR[wer][2][0].toUpperCase()}${OR[wer][2].slice(1)}: ${S[wer]} mm, dann steht sie an.`, S[wer] > 3 ? 'rot' : 'gut'); if (da.every(Boolean)) warte = .8; } mal();
    }, auf: () => { if (wer >= 0) { h[wer] = 0; mal(); } wer = -1; } });
    takt(svg, (dt) => { if (vorbei()) return false; if (warte > 0 && wer < 0) { warte -= dt; if (warte <= 0) { frage = true; const i = S.findIndex((x) => x > 3); frag('Wo ist zu viel Spiel?', 2, [['0', 'Vorn unten'], ['1', 'Hinten Mitte'], ['2', 'Vorn oben'], ['-1', 'Nirgends']], String(i), 'Bis 3 mm ist in Ordnung.', () => fertig(o, f), () => { f++; }); return false; } } return true; });
  }

  // ---------- Tür einmal ganz auf und wieder zu schieben ----------
  const ROLLT = { gut: 'Nichts, sie rollt', schleift: 'Schleift vorn unten', rumpelt: 'Rumpelt hinten', schlenkert: 'Wackelt oben', stein: 'Bleibt vorn hängen', zaeh: 'Überall schwer', kante: 'Ruckt am Ende', prall: 'Prallt vom Schloss ab' };
  function tuerroll(o) {
    const L0 = werte(o.j).lauf, soll = L0 === 'schief' ? 'schleift' : L0, MAX = { zaeh: 52, schleift: 150, schief: 150 }[L0] || 300; let s = 0, ziel = 0, v = 0, offen = false, frage = false, f = 0, ton = 0, druck = 0, zurueck = 0, versuch = 0, halt = false, a = 0;
    const svg = rahmen('tuerroll', { neu: 1, ...o, text: 'Schieb die Tür mit dem Finger ganz nach rechts auf und wieder nach links zu. Schau und horch, wo es sich meldet.' },
      `${wand(o)}${tx(18, 204, 'vorn', 12, HELL)}${tx(282, 204, 'hinten', 12, HELL)}${tuer(o)}${laerm}${balken}`, PLATZ, '0 2 300 208');
    setz(0); finger(svg, { ab: () => { halt = true; ziel = s; }, zug: (p, d) => { if (vorbei() || frage) return; ziel = enge(ziel + d[0] * 1.15, -20, WEG + 8); }, auf: () => { halt = false; ziel = s; } });
    takt(svg, (dt, t) => {
      if (vorbei()) return false; const vor = s; let grenze = 0;
      if (zurueck > 0) { s = Math.min(46, s + zurueck * dt); zurueck -= dt * 130; ziel = s; } else if (halt && !frage) {
        if (L0 === 'stein' && s > 13 && ziel < 14) { grenze = 13.5; if (s < 14.5) { druck += dt; if (druck > .7) { grenze = 0; Ton.klong(); brumm(40); s = 12; druck = 0; sag('Mit einem Ruck darüber.'); } } }
        s += enge(ziel - s, -MAX * dt, MAX * dt); s = enge(s, grenze, WEG); if (L0 === 'stein' && s <= 14 && s > 13 && vor > 14) { Ton.klong(); brumm(50); sag('Hier steht sie an. Drück weiter.', 'rot'); }
      }
      v = (s - vor) / Math.max(dt, .001); const lauf = Math.min(1, Math.abs(v) / 60); a += (lauf - a) * .3; let x = 0, y = 0, w = 0;
      if (/schleift|schief/.test(L0)) { y = L0 === 'schleift' ? 2.500 : 0; w = -1.600; hier(TX + s + 12, TY + TH + 6, a); } else if (L0 === 'rumpelt') { const u = Math.sin(s * .36); y = u > .82 ? -2.600 * lauf : 0; w = .8; hier(TX + s + TB, 106, u > .5 ? a : 0); if (u > .82 && t - ton > .16 && lauf > .3) { ton = t; Ton.tack(.7); brumm(10); } } else if (L0 === 'schlenkert') { w = Math.sin(s * .22) * 2.200 * lauf + 1; hier(TX + s + 12, TY - 4, a * Math.abs(Math.sin(s * .22))); } else if (L0 === 'zaeh') hier(TX + s + 54, TY + 62, a * .8); else if (L0 === 'kante' && s < 17 && s > 0) { y = 4; hier(TX + s + TB, 106, a); } else if (L0 === 'stein' && s < 16 && s > 11) hier(TX + 14, TY + TH + 6, 1); else hier(0, 0, 0);
      if (L0 === 'kante' && vor >= 17 && s < 17) { Ton.klong(); brumm(45); sag('Ruck! Hinten ist sie ein Stück hinuntergefallen.', 'rot'); }
      if (lauf > .3 && t - ton > .11) { ton = t; if (/schleift|schief/.test(L0)) Ton.knarz(); else if (L0 === 'zaeh') Ton.pfeif(rnd(900, 1300), .09, .05); else if (L0 === 'schlenkert' && Math.abs(Math.sin(s * .22)) > .9) Ton.tack(.5); }
      setz(s, x, y, w);
      if (!offen && s >= WEG - .5) { offen = true; Ton.klick(); fort(.5); sag('Ganz offen. Und jetzt wieder zu.'); } if (offen) fort(.5 + (WEG - s) / WEG * .5);
      if (offen && !frage && s <= .5) {
        if (L0 === 'prall' && vor > .5) { versuch++; if (Math.abs(v) > 46 && versuch < 3) { zurueck = 95; Ton.klong(); brumm(60); sag('Sie prallt ab! Drück sie einmal ganz langsam zu.', 'rot'); return true; } }
        frage = true; Ton.klack(); brumm(30); hier(0, 0, 0); frag('Was stört sie?', 2, vier(ROLLT, soll), soll, 'Schieb sie in Gedanken noch einmal: überall oder nur an einer Stelle, oben, unten oder hinten?', () => fertig(o, f), () => { f++; });
      }
      return true;
    });
  }

  // ---------- Lineal an die Sicken halten ----------
  function tuerstand(o) {
    const [hint, vor, vorn] = werte(o.j).stand, F = lack(o), F2 = mix(F, '#ffffff', .1), MM = 5, N = [['Hinten: Höhe', hint], ['Hinten: außen', vor], ['Vorn: Höhe', vorn]], X = [14, 108, 202], B = 84, Y0 = 46, H = 144, M = 92, y = [0, 1, 2].map(() => rnd(52, 74) * (Math.random() < .5 ? -.6 : 1)), da = [0, 0, 0]; let wer = -1, frage = false, f = 0;
    const lineal = (i) => `<g id="tl${i}">${box(X[i] + 31, M - 26, 22, 108, 2, '#f6e7b2')}${wieder(16, (k) => L(`M${X[i] + 31} ${M + k * MM - 25 + 25}h${k % 5 ? 6 : 11}`, '#4a3d14', k % 5 ? 1 : 1.800))}${[0, 5, 10].map((k) => tx(X[i] + 47, M + k * MM + 4, k, 9, '#4a3d14')).join('')}<path d="M${X[i] + 26} ${M}h10" stroke="${ROT}" stroke-width="2.600"/></g>`;
    const feld = (i) => { const links = i < 2, v = N[i][1] * MM, wandx = links ? X[i] + 42 : X[i], tuerx = links ? X[i] : X[i] + 42, wa = i === 1 ? `<path d="M${wandx} ${M}H${wandx + 42}V${Y0 + H}H${wandx}Z" fill="${F}" stroke="${O}" stroke-width="1.600"/>` : `<rect x="${wandx}" y="${Y0}" width="42" height="${H}" fill="${F}"/><path d="M${wandx} ${M}H${wandx + 42}" stroke="${O}" stroke-width="3"/><path d="M${wandx} ${M + 3}H${wandx + 42}" stroke="#fff" stroke-width="1.600" opacity=".5"/>`, tu = i === 1 ? `<path d="M${tuerx} ${M + v}H${tuerx + 41}V${Y0 + H}H${tuerx}Z" fill="${F2}" stroke="${O}" stroke-width="1.600"/>` : `<rect x="${tuerx}" y="${Y0}" width="42" height="${H}" fill="${F2}"/><path d="M${tuerx} ${M + v}H${tuerx + 42}" stroke="${O}" stroke-width="3"/><path d="M${tuerx} ${M + v + 3}H${tuerx + 42}" stroke="#fff" stroke-width="1.600" opacity=".5"/>`; return `<clipPath id="tc${i}"><rect x="${X[i]}" y="${Y0}" width="${B}" height="${H}" rx="6"/></clipPath><rect x="${X[i]}" y="${Y0}" width="${B}" height="${H}" rx="6" fill="#33454b"/><g clip-path="url(#tc${i})">${wa}${tu}<path d="M${X[i] + 42} ${Y0}V${Y0 + H}" stroke="#0d1113" stroke-width="4"/>${lineal(i)}</g><rect x="${X[i]}" y="${Y0}" width="${B}" height="${H}" rx="6" fill="none" stroke="${O}" stroke-width="2"/>${tx(X[i] + 42, 39, N[i][0], 12, HELL)}<text id="tw${i}" x="${X[i] + 42}" y="207" text-anchor="middle" font-size="14" font-weight="700" fill="${GELB}">?</text>`; };
    const svg = rahmen('tuerstand', { neu: 1, ...o, text: 'Schieb in jedem Fenster das Lineal, bis sein roter Strich genau auf der Kante der Seitenwand liegt. Dann zeigt es, wo die Kante der Tür sitzt.' }, `${grundbild(GRUND)}${[0, 1, 2].map(feld).join('')}`, PLATZ, '0 24 300 190');
    const mal = (i) => drehe(`#tl${i}`, `translate(${i < 2 ? -20 : 20} ${f1(y[i])})`); [0, 1, 2].forEach(mal);
    finger(svg, { ab: (p) => { wer = p[0] < 103 ? 0 : p[0] < 197 ? 1 : 2; }, zug: (p, d) => { if (vorbei() || frage || da[wer]) return; y[wer] = enge(y[wer] + d[1] * .8, -80, 80); mal(wer); }, auf: () => {
      if (vorbei() || frage || da[wer] || Math.abs(y[wer]) > 5) return; y[wer] = 0; mal(wer); da[wer] = 1; Ton.klick(); brumm(12); $(`#tw${wer}`).textContent = N[wer][1] ? `${N[wer][1]} mm` : 'gleich'; if (!da.every(Boolean)) return;
      frage = true; const k = hint ? 'tief' : vor ? 'vor' : vorn ? 'vorn' : 'gut'; frag('Wie sitzt sie?', 2, [['gut', 'Überall richtig'], ['tief', 'Hinten zu tief'], ['vor', 'Steht hinten vor'], ['vorn', 'Vorn zu tief']], k, 'Schau, bei welchem Fenster unten kein „gleich“ steht.', () => fertig(o, f), () => { f++; });
    } });
  }

  // ---------- Offene Tür am Hang ----------
  function hangprobe(o) {
    const art = werte(o.j).halt; let s = 46, v = 0, haelt = false, halt = false, zu = 0, versuche = 0, ende0 = false;
    const svg = rahmen('hangprobe', { neu: 1, ...o, text: 'Das Auto steht bergab, vorn ist links. Schieb die Tür mit dem Finger ganz nach rechts auf und lass sie los.' },
      `<rect x="-40" width="440" height="230" fill="#7d9aa0"/><g transform="rotate(-8 150 120)"><path d="M-60 190H380V290H-60Z" fill="#59625f"/>${wand(o).replace(/<rect[^>]*>/, '')}${tuer(o)}${laerm}</g>${tx(34, 208, 'bergab', 13, HELL)}`, `${reihe(taste('Am Griff ziehen'))}`, '0 8 300 206');
    setz(s); const knopf = $('#gk'); knopf.disabled = true;
    finger(svg, { ab: () => { if (!haelt) halt = true; }, zug: (p, d) => { if (vorbei() || !halt) return; s = enge(s + d[0] * 1.1, 0, WEG); if (s >= WEG && !haelt) { if (art === 'rollt') { if (v !== 1) { v = 1; Ton.wisch(); sag('Ganz offen, aber kein Klack. Lass sie los.'); } } else { haelt = true; Ton.klack(); brumm(30); sag('Klack. Sie steht. Jetzt der Griff.', 'gut'); knopf.disabled = false; } } setz(s); }, auf: () => { halt = false; v = 0; } });
    knopf.onclick = () => { if (vorbei() || !haelt) return; if (art === 'fest') { versuche++; Ton.tack(.5); brumm(30); if (versuche > 2) return fertig(o, 0); return sag('Der Griff geht, aber sie rührt sich nicht. Probier es noch einmal.', 'rot'); } haelt = false; ende0 = true; knopf.disabled = true; Ton.klick(); sag('Klick, sie ist frei und rollt zu.', 'gut'); };
    takt(svg, (dt) => {
      if (vorbei()) return false; if (haelt || halt || s <= 0) return true; v += dt * 150; const vor = s; s = Math.max(0, s - v * dt); setz(s);
      if (s <= 0 && vor > 0) { Ton.klong(); brumm(50); if (ende0) { fertig(o, 0); return false; } zu++; if (art === 'rollt' && zu > 1) { fertig(o, 0); return false; } sag(art === 'rollt' ? 'Sie ist von selbst zugerollt. Schieb sie noch einmal ganz auf.' : 'Zu früh losgelassen. Schieb sie bis ganz nach rechts.', 'rot'); v = 0; } return true;
    });
  }

  // ---------- Papierstreifen in den Gummi klemmen ----------
  const FRONT = 'M60 118L112 50Q117 44 126 44H224Q240 44 240 60V164Q240 180 224 180H76Q60 180 60 164Z';
  /** An der Schiebetür, mit vorn: 1 an der Fahrertür. lose sagt, auf welcher Seite der Gummi nicht anliegt. */
  function papierzug(o) {
    const lose = o.lose !== undefined ? o.lose : werte(o.j).papier === 'hinten' ? 'hinten' : '', SEITE = ['oben', 'hinten', 'unten', 'vorn'], ST = [[o.vorn ? 134 : 104, 44, 0, -1], [196, 44, 0, -1], [240, 82, 1, 0], [240, 142, 1, 0], [196, 180, 0, 1], [104, 180, 0, 1], [60, 142, -1, 0], [o.vorn ? 80 : 60, 82, -1, 0]], raus = ST.map(() => 0), da = ST.map(() => 0); let wer = -1, frage = false, f = 0, zug = 0;
    const F = lack(o), svg = rahmen('papierzug', { neu: 1, ...o, text: 'Rund um die geschlossene Tür stecken acht Papierstreifen im Gummi. Zieh jeden mit dem Finger nach außen und spür, ob er klemmt.' },
      `${grundbild(F)}${o.vorn ? P(FRONT, mix(F, '#ffffff', .1), 2) + L(FRONT, GUMMI, 7) + P('M94 104L128 58H222V104Z', '#9fc3cb', 2) : box(60, 44, 180, 136, 16, mix(F, '#ffffff', .1), `<rect x="60" y="44" width="180" height="136" rx="16" fill="none" stroke="${GUMMI}" stroke-width="7"/>`) + box(82, 58, 136, 46, 6, '#9fc3cb')}${box(76, 118, 34, 10, 4, KUNST)}${ST.map(([x, y, a, b], i) => `<g id="pp${i}">${box(x - (a ? 10 : 8) + a * 12, y - (b ? 10 : 8) + b * 12, a ? 24 : 16, b ? 24 : 16, 1.500, '#fffbe8')}</g>`).join('')}${tx(28, 116, 'vorn', 12, HELL)}${tx(276, 116, 'hinten', 12, HELL)}`, PLATZ, '0 10 300 204');
    finger(svg, { ab: (p) => { if (vorbei() || frage) return; const l = ST.map(([x, y, a, b], i) => [da[i] ? 999 : Math.hypot(p[0] - x - a * 12, p[1] - y - b * 12), i]).sort((a, b) => a[0] - b[0])[0]; wer = l[0] < 34 ? l[1] : -1; zug = 0; }, zug: (p, d) => {
      if (vorbei() || wer < 0) return; const i = wer, [, , a, b] = ST[i]; zug = Math.max(0, zug + d[0] * a + d[1] * b); const los = lose === SEITE[i >> 1]; raus[i] = los ? zug : Math.min(5, zug * .12); drehe(`#pp${i}`, `translate(${f1(a * raus[i])} ${f1(b * raus[i])})`);
      if (los && zug > 24) { da[i] = 1; wer = -1; at(`#pp${i}`, { opacity: 0 }); Ton.wisch(); sag('Der rutscht einfach heraus.', 'rot'); } else if (!los && zug > 38) { da[i] = 1; wer = -1; $(`#pp${i} rect`).setAttribute('fill', '#bfe3c4'); Ton.knarz(); brumm(15); sag('Der sitzt stramm.', 'gut'); } else return;
      if (da.every(Boolean)) { frage = true; frag('Wo rutscht er heraus?', 4, [['', 'Nirgends'], ['vorn', 'Vorn'], o.vorn ? ['oben', 'Oben'] : ['unten', 'Unten'], ['hinten', 'Hinten']], lose, 'Grün gewordene Streifen haben geklemmt.', () => (o.danach || ((n) => fertig(o, n)))(f), () => { f++; }); }
    }, auf: () => { if (wer >= 0) { raus[wer] = 0; drehe(`#pp${wer}`, ''); wer = -1; } } });
  }

  // ---------- Mit der Lampe durch die drei Schienen ----------
  const FUND = { '': 'Alles sauber', stein: 'Splittsteine', harz: 'Altes, zähes Fett', kugeln: 'Kugeln und Späne', schief: 'Schiefe Rolle', flach: 'Flache Rolle', oben: 'Gebrochene Rolle', kante: 'Stufe in der Schiene', zaehne: 'Fehlende Zähne' };
  function schienenlampe(o) {
    const s = werte(o.j).schiene, Y = [52, 118, 184], N = ['oben', 'Mitte', 'unten'], RX = [64, 236, 64]; let p = [150, 85], frage = false, f = 0; const da = new Set(), ZELLEN = 12;
    const rolle = (i) => { const x = RX[i], y = Y[i]; return i === 0 && s === 'oben' ? P(`M${x - 11} ${y}a12 12 0 0 1 19 -9l-7 7l6 8a12 12 0 0 1 -18 -6z`, HELL, 1.500) : i === 1 && s === 'flach' ? P(`M${x - 9} ${y + 10}a13 13 0 1 1 18 0z`, HELL, 1.500) + disc(x, y, 4, '#8d979b', 1) : `<g transform="rotate(${i === 2 && s === 'schief' ? 24 : 0} ${x} ${y})">${box(x - 15, y - 11, 30, 22, 5, i === 2 && s === 'schief' ? '#8d979b' : HELL)}${disc(x, y, 5, '#8d979b', 1.200)}</g>${i === 2 && s === 'schief' ? L(`M${x + 14} ${y + 13}H270`, '#f4f7f8', 3) : ''}`; };
    const schiene = (i) => { const y = Y[i]; return `${box(12, y - 19, 276, 38, 5, ALU)}${box(16, y - 13, 268, 26, 3, '#3a4246')}${L(`M20 ${y + 8}H280`, '#c9a24a', 2, .35)}${i === 2 && motor(o.c) ? wieder(44, (k) => (s === 'zaehne' && k > 22 && k < 29 ? '' : box(20 + k * 6, y - 19, 3.500, 7, .5, HELL))) + (s === 'zaehne' ? L(`M154 ${y - 13}l6 -3l5 2l8 -3l7 3l12 -2`, HELL, 2) : '') : ''}${s === 'harz' ? wieder(9, (k) => `<path d="M${24 + k * 29} ${y + rnd(-6, 8)}q12 ${f1(rnd(-7, 7))} 25 ${f1(rnd(-3, 3))}" stroke="${k % 2 ? '#7a5226' : '#5b3b18'}" stroke-width="${f1(rnd(7, 12))}" fill="none" stroke-linecap="round"/>`) + wieder(7, () => L(`M${f1(rnd(30, 250))} ${f1(y + rnd(-8, 8))}q9 ${f1(rnd(-9, 9))} 19 0`, '#0d1113', 1)) : ''}${i === 1 && s === 'flach' ? wieder(26, () => disc(rnd(24, 210), y + rnd(-9, 9), rnd(1.200, 3), '#0d1113', 0)) : ''}${i === 1 && s === 'kante' ? P(`M20 ${y + 13}V${y + 2}L54 ${y + 4}L58 ${y + 13}Z`, '#0d1113', 1.200) + L(`M20 ${y + 2}L54 ${y + 4}L58 ${y + 13}H90`, '#f4f7f8', 2.600) : ''}${i === 2 && s === 'stein' ? [[108, 5, 9], [124, 8, 6], [139, 4, 7.500]].map(([x, b, r]) => P(`M${x - r} ${y + b + 3}l${f1(r * .4)} ${f1(-r)}l${f1(r)} -2l${f1(r * .7)} ${f1(r * .8)}l-3 ${f1(r * .6)}z`, '#b3a890', 1.300)).join('') : ''}${i === 2 && s === 'kugeln' ? [[106, 6], [121, 9], [140, 4]].map(([x, b]) => disc(x, y + b, 4.500, '#f4f7f8', 1.200)).join('') + wieder(16, () => L(`M${f1(rnd(90, 210))} ${f1(y + rnd(0, 11))}l${f1(rnd(3, 7))} ${f1(rnd(-3, 3))}`, '#dfe5e7', 1.300)) : ''}${rolle(i)}`; };
    const svg = rahmen('schienenlampe', { neu: 1, ...o, text: 'Zieh den Lichtfleck mit dem Finger durch alle drei Schienen, von einem Ende zum anderen.' },
      `<radialGradient id="lg" gradientUnits="userSpaceOnUse" cx="${p[0]}" cy="${p[1]}" r="58"><stop offset="0" stop-color="#fff3b0" stop-opacity=".12"/><stop offset=".55" stop-color="#0b0f10" stop-opacity=".15"/><stop offset="1" stop-color="#0b0f10" stop-opacity=".93"/></radialGradient>${grundbild(KUNST)}${[0, 1, 2].map(schiene).join('')}<rect x="-40" width="440" height="230" fill="url(#lg)"/>${N.map((n, i) => tx(14, Y[i] - 24, n, 12, MATT, 'start')).join('')}${balken}`, PLATZ, '0 4 300 204');
    const zieh = (q) => { if (vorbei()) return; p = q; at('#lg', { cx: f1(p[0]), cy: f1(p[1]) }); const i = Y.findIndex((y) => Math.abs(y - p[1]) < 30); if (i < 0) return; const k = Math.floor((p[0] - 12) / 276 * ZELLEN); [k - 1, k, k + 1].forEach((n) => { if (n >= 0 && n < ZELLEN) da.add(`${i}.${n}`); }); fort(da.size / (3 * ZELLEN)); if (da.size < 3 * ZELLEN || frage) return; frage = true; Ton.klick(); frag('Was hast du gefunden?', 2, vier(FUND, s), s, 'Leuchte noch einmal langsam durch alle drei. Schau auch die Rollen an.', () => fertig(o, f), () => { f++; }); };
    finger(svg, { ab: zieh, zug: zieh });
  }

  // ---------- Elektrisch zufahren lassen ----------
  const FAEHRT = { gut: 'Fährt sauber zu', gesperrt: 'Hinten geht kein Schalter', wackelt: 'Geht nur halb offen los', zurueck: 'Geht gleich wieder auf', spalt: 'Zieht nicht ganz zu', stein: 'Kehrt vor dem Ende um', stueck: 'Fährt nur stückweise', surrt: 'Surrt nur', rattert: 'Rattert in der Mitte', zuckt: 'Zuckt nur' };
  function tuerfahrt(o) {
    const art = werte(o.j).fahrt; let s = WEG, lauf = 0, richt = -1, stueck = 0, halt = false, frage = false, f = 0, ton = 0, warte = 0, hand = false, rutscht = 0; const da = new Set();
    const svg = rahmen('tuerfahrt', { neu: 1, ...o, text: 'Die Tür ist offen. Drück den Schalter vorn und den hinten und schau, was sie tut. Zwischendurch kannst du sie auch mit dem Finger schieben.' },
      `${wand(o)}${tuer(o)}${laerm}`, `${reihe(taste('Schalter vorn', 'gk'), taste('Schalter hinten', 'gh', 'hell'))}${PLATZ}`, '0 14 300 180');
    setz(s); finger(svg, { ab: () => { halt = true; }, zug: (p, d) => { if (vorbei() || frage || (lauf && art !== 'surrt')) return; s = enge(s + d[0], art === 'gut' ? 8 : 6, WEG); if (Math.abs(s - WEG) > 24) hand = true; setz(s); }, auf: () => { halt = false; } });
    const fragen = () => { if (frage) return; frage = true; ['#gk', '#gh'].forEach((q) => $(q) && $(q).remove()); hier(0, 0, 0); frag('Was macht sie?', 2, vier(FAEHRT, art), art, 'Denk an beide Schalter und daran, wie weit sie gekommen ist.', () => fertig(o, f), () => { f++; }); };
    const beide = () => da.has('v') && da.has('h');
    const druecken = (wo) => {
      if (vorbei() || frage || (lauf && art !== 'surrt')) return; da.add(wo); Ton.klick(); const offen = s > WEG - 6;
      if (art === 'gesperrt' && wo === 'h') { sag('Nichts. Kein Mucks.', 'rot'); if (beide()) warte = 1; return; }
      if (art === 'wackelt' && (offen || s < 20)) return sag(hand ? 'Hier geht sie wieder nicht. Schieb sie in die Mitte und drück noch einmal.' : 'Nichts. Schieb sie mit dem Finger ein Stück zu und drück noch einmal.', 'rot');
      if (art === 'surrt') { lauf = 1.300; Ton.surr(); sag(hand ? 'Es surrt, und sie steht.' : 'Es surrt, und sie steht. Schieb sie einmal mit dem Finger.', 'rot'); return; }
      if (art === 'zuckt') { lauf = .35; sag('Ein Zucken, dann Ruhe.', 'rot'); return; }
      if (art === 'stueck') { lauf = .45; sag('Ein Stück, dann steht sie wieder. Noch einmal.', 'rot'); return; }
      if (s <= 9) { richt = 1; lauf = 9; return; } richt = -1; lauf = 9; Ton.surr();
    };
    $('#gk').onclick = () => druecken('v'); $('#gh').onclick = () => druecken('h');
    const stehen = (t, farbe) => { lauf = 0; if (t) sag(t, farbe); if (beide() || !['gut', 'gesperrt', 'wackelt'].includes(art)) warte = 1.100; else sag(`${t || ''} Jetzt der andere Schalter.`.trim(), farbe); };
    takt(svg, (dt, t) => {
      if (vorbei()) return false; if (warte > 0) { warte -= dt; if (warte <= 0) fragen(); }
      if (!lauf) return true; lauf = Math.max(0, lauf - dt); if (t - ton > .3) { ton = t; Ton.surr(); }
      if (art === 'surrt') { hier(TX + s + 54, TY + 96, .8); if (!lauf) { hier(0, 0, 0); if (hand && beide()) warte = .6; } return true; }
      if (art === 'zuckt') { setz(s, Math.sin(t * 40) * 3); if (!lauf) { setz(s); if (beide()) warte = .7; } return true; }
      const tempo = art === 'stueck' ? 62 : s < 16 && richt < 0 ? 22 : 58; s = enge(s + richt * tempo * dt, 0, WEG); let x = 0;
      if (art === 'rattert' && s < 62 && s > 52 && !rutscht) { x = Math.sin(t * 70) * 2.500; hier(TX + s + 14, TY + TH + 6, 1); if (t - ton > .06) Ton.tack(.6); if (s < 55) { rutscht = 1; lauf = 0; setz(s); hier(0, 0, 0); return sag('Es rattert, und sie steht. Schieb sie mit dem Finger ein Stück weiter und drück noch einmal.', 'rot') || true; } }
      setz(s, x);
      if (richt > 0) { if (s >= WEG) { lauf = 0; Ton.klick(); stehen('Ganz offen.', 'gut'); } return true; }
      if (art === 'stein' && s < 18) { richt = 1; Ton.klong(); brumm(50); sag('Sie hält an und fährt zurück.', 'rot'); return true; }
      if (art === 'spalt' && s < 8) { s = 8; setz(s); Ton.tack(.4); stehen('Ein Fingerbreit fehlt, und sie rührt sich nicht mehr.', 'rot'); return true; }
      if (art === 'stueck' && !lauf) { if (beide()) warte = .7; return true; }
      if (s <= 0) { Ton.klack(); brumm(35); if (art === 'zurueck') { richt = 1; sag('Eingerastet, und sofort geht sie wieder auf!', 'rot'); return true; } stehen('Zu, und satt herangezogen.', 'gut'); }
      return true;
    });
  }

  // ---------- Werte im Tester ----------
  function tuerdaten(o) {
    const d = werte(o.j), WER = { hindernis: ['strom', 'impulse'], leer: ['strom'], rutscht: ['strom'], blind: ['impulse'], weg: ['geraet'], fremd: ['weg'] }, soll = d.bild ? WER[d.bild] : d.zuzieh < 1 ? ['zuzieh'] : d.klinke[0] === 'offen' ? ['falle'] : d.taste !== 'frei' ? ['taste'] : []; let t = -1, f = 0, fertigGelesen = false;
    const Z = [['geraet', 'Steuergerät'], ['weg', 'Weg'], ['strom', 'Antrieb'], ['impulse', 'Impulse'], ['falle', 'Falle'], ['klinke', 'Klinke'], ['zuzieh', 'Zuziehmotor'], ['taste', 'Schalter hinten']];
    const wert = (k, q) => {
      if (d.bild === 'weg') return k === 'geraet' ? 'antwortet nicht' : '–'; const vorher = q < 1, bis = { hindernis: 348, blind: 0, rutscht: 412 }[d.bild] ?? 412, n = Math.round(Math.min(bis, 412 * enge(q, 0, 1)));
      return { geraet: 'antwortet', weg: d.gelernt ? 'gelernt' : 'nicht gelernt', impulse: String(q < 0 ? 0 : n), strom: `${q < 0 ? 0 : d.bild === 'leer' ? 1 : d.bild === 'hindernis' && n >= 330 ? 15 : d.bild === 'rutscht' && n > 205 ? 1 : 5} A`, falle: vorher ? 'offen' : d.klinke[0], klinke: vorher ? 'offen' : d.klinke[1], zuzieh: `${q < 1 ? 0 : d.zuzieh} A`, taste: d.taste }[k];
    };
    const svg = rahmen('tuerdaten', { neu: 1, ...o, text: 'Lass die Tür vom Tester zufahren und lies mit. Danach tipp auf den Wert, der nicht stimmt.' },
      `${grundbild(KUNST)}${box(4, 22, 292, 194, 8, SCHIRM)}${Z.map(([k, n], i) => { const x = 12 + (i % 2) * 140, y = 30 + Math.floor(i / 2) * 46; return `<rect id="dz${i}" x="${x}" y="${y}" width="136" height="41" rx="5" fill="#1b332b" stroke="#2f5445" stroke-width="1.500"/>${tx(x + 8, y + 15, n, 11.5, MATT, 'start')}<text id="dv${i}" x="${x + 128}" y="${y + 34}" text-anchor="end" font-size="15.500" font-weight="700" fill="${HELL}">${wert(k, -1)}</text>`; }).join('')}${balken}`, reihe(taste('Zufahren')), '0 4 300 214');
    const taster = $('#gk'), lies = () => Z.forEach(([k], i) => { $(`#dv${i}`).textContent = wert(k, t); });
    taster.onclick = () => { if (vorbei()) return; if (!fertigGelesen) { if (t >= 0 && t < 1.250) return; t = 0; taster.disabled = true; Ton.surr(); return sag('Sie fährt. Schau auf Antrieb und Impulse.'); } if (soll.length) { f++; Ton.nein(); return sag('Einer davon passt nicht. Vergleich ihn mit dem, was die Tür gerade getan hat.', 'rot'); } Ton.klack(); fertig(o, f); };
    finger(svg, { ab: (p) => { if (vorbei() || !fertigGelesen) return; const i = Z.findIndex((_, n) => { const x = 12 + (n % 2) * 140, y = 30 + Math.floor(n / 2) * 46; return p[0] >= x && p[0] <= x + 136 && p[1] >= y && p[1] <= y + 41; }); if (i < 0) return; if (!soll.includes(Z[i][0])) { f++; Ton.nein(); brumm(30); at(`#dz${i}`, { stroke: ROT }); return sag(d.bild === 'weg' ? 'Ohne Antwort vom Steuergerät stehen auch die anderen leer.' : ['falle', 'klinke'].includes(Z[i][0]) && d.zuzieh < 1 ? 'Sie sagen nur, dass die Tür nicht ganz zu ist. Gesucht ist der Grund.' : 'Der ist, wie er sein soll.', 'rot'); } at(`#dz${i}`, { stroke: GELB, 'stroke-width': 3 }); Ton.klack(); fertig(o, f); } });
    takt(svg, (dt) => { if (vorbei()) return false; if (t < 0 || fertigGelesen) return true; t += dt / 2.600; const steht = d.bild === 'blind' ? .3 : d.bild === 'hindernis' ? .9 : d.bild === 'weg' ? .35 : 1.250; if (t >= steht) { fertigGelesen = true; if (steht > 1) t = 1.250; lies(); fort(1); taster.disabled = false; taster.textContent = 'Alles stimmt'; Ton.klick(); sag(steht < 1 ? 'Abgebrochen. Welcher Wert stimmt nicht?' : 'Sie steht. Welcher Wert stimmt nicht?', 'gut'); return true; } lies(); fort(t / steht); return true; });
  }

  // ---------- Beim Fahren gegen die Tür drücken ----------
  function tuerdruck(o) {
    const still = !!werte(o.j).klapper, F = lack(o), B = [0, 0]; let an = false, druck = 0, weg = 0, frage = false, f = 0, ton = 0;
    const svg = rahmen('tuerdruck', { neu: 1, ...o, text: 'Jemand fährt, du hockst hinten. Drück mit dem Finger fest gegen die Tür und bleib drauf. Dann lass los und vergleich.' },
      `${grundbild('#59625f')}<g id="dt">${box(56, 28, 150, 128, 10, mix(F, '#10161a', .28))}${box(70, 38, 122, 44, 6, '#9fc3cb')}<g transform="translate(66 90) scale(.52 .29) translate(-66 -146)">${platte(o.c)}</g></g>${box(20, 24, 26, 136, 4, mix(F, '#10161a', .5))}${box(216, 24, 26, 136, 4, mix(F, '#10161a', .5))}<path d="M-40 170H340V240H-40Z" fill="#3b4246"/><g id="ds">${wieder(16, (i) => `${box(-24 + i * 24, 176 + (i % 2) * 3, 21, 14, 5, '#7c878b')}${box(-12 + i * 24, 194, 21, 14, 5, '#69757b')}`)}</g><g id="dh" opacity="0">${P('M-16 26Q-26 4 -18 -6L-14 -28Q-10 -34 -6 -28L-4 -10L-2 -34Q2 -40 6 -34L7 -11L11 -30Q15 -35 18 -29L18 -8L24 -18Q29 -21 30 -15Q30 6 20 26Z', '#e2b08c', 1.800)}</g>${tx(268, 34, 'Lärm', 13, HELL)}${box(256, 42, 24, 112, 5, KUNST)}<rect id="dl" x="259" y="140" width="18" height="10" rx="3" fill="${GELB}"/>${balken}`, PLATZ, '0 4 300 208');
    finger(svg, { ab: (p) => { if (vorbei() || p[0] > 246 || p[1] > 168) return; an = true; drehe('#dh', `translate(${f1(enge(p[0], 78, 188))} ${f1(enge(p[1], 50, 132))})`); }, auf: () => { an = false; } });
    takt(svg, (dt, t) => {
      if (vorbei()) return false; druck = enge(druck + (an ? dt * 4 : -dt * 4), 0, 1); at('#dh', { opacity: f1(druck) }); weg = (weg + dt * 130) % 48; drehe('#ds', `translate(${f1(-weg)} 0)`); const laut = enge((still ? 1 - druck * .93 : 1) * (.72 + Math.sin(t * 27) * .16 + Math.sin(t * 61) * .1), .04, 1), h = laut * 104; at('#dl', { y: f1(151 - h), height: f1(h), fill: laut > .4 ? GELB : GRUEN }); drehe('#dt', `translate(${f1(Math.sin(t * 47) * (still ? 2.600 * (1 - druck) : .5))} ${f1(Math.sin(t * 39) * (still ? 1.800 * (1 - druck) : .5))})`);
      if (laut > .8 && t - ton > .12) { ton = t; Ton.tack(.5); } if (!frage) { if (druck > .95) B[0] = Math.min(2, B[0] + dt); else if (druck < .05 && B[0] > .8) B[1] = Math.min(1, B[1] + dt); fort((B[0] / 2 + B[1]) / 2); if (B[0] >= 2 && B[1] >= 1) { frage = true; frag('Was macht der Lärm, wenn du drückst?', 2, [['gleich', 'Er bleibt gleich'], ['still', 'Es wird still']], still ? 'still' : 'gleich', 'Drück noch einmal und schau auf den gelben Balken.', () => fertig(o, f), () => { f++; }); } }
      return true;
    });
  }
  Object.assign(Griff, { zweigriff, fallenprobe, seilweg, tuerhorch, schlossvolt, kabelbieg, tuerhub, tuerroll, tuerstand, hangprobe, papierzug, schienenlampe, tuerfahrt, tuerdaten, tuerdruck });
  // ---------- Tür mit dem Spanngurt abfangen ----------
  /** Die Schrauben sind locker, aber noch drin. Hoch genug heißt: Die Rolle ist frei, und oben steht die Tür noch nicht an */
  function tuergurt(o) {
    const F = mix(lack(o), '#ffffff', .08), RAST = .62; let h = -2.4, w = 0, bereit = true, dreh = 0, schwung = 0, f = 0;
    const svg = rahmen('tuergurt', { ...o, titel: 'Tür mit dem Gurt abfangen', text: 'Die Schrauben sind locker, aber noch trägt die Rolle die Tür. Zieh den Hebel der Ratsche mit dem Finger auf und ab, bis die Rolle frei ist.' },
      `${grundbild('#6a736f')}${box(6, 26, 150, 12, 3, ALU)}<path id="tg1" fill="none" stroke="#e08a2b" stroke-width="6"/><g id="tgt">${P('M26 66Q26 58 34 58H128Q136 58 136 66V178Q136 186 128 186H34Q26 186 26 178Z', F, 1.800)}${box(36, 68, 90, 38, 6, '#9fc3cb')}<path d="M26 134H136" stroke="${mix(F, '#10161a', .25)}" stroke-width="2.400"/>${box(18, 187, 126, 9, 2, '#b98a52')}</g><g transform="translate(81 122)">${box(-12, -16, 24, 34, 4, '#8d979b')}<g id="tgh">${box(-8, 0, 16, 62, 6, ROT)}${disc(0, 0, 11, STAHL)}</g></g>
      <clipPath id="tgc"><circle cx="224" cy="112" r="68"/></clipPath><circle cx="224" cy="112" r="70" fill="#33454b" stroke="${O}" stroke-width="3"/><g clip-path="url(#tgc)"><path d="M150 152H300V190H150Z" fill="${ALU}" stroke="${O}" stroke-width="1.600"/><path d="M150 40H300V70H150Z" fill="${ALU}" stroke="${O}" stroke-width="1.600"/><g id="tgr"><path d="M196 62H252V104H196Z" fill="#8d979b" stroke="${O}" stroke-width="1.500"/><g id="tgd">${disc(0, 0, 27, HELL)}${disc(0, 0, 8, '#8d979b')}<path d="M0 -12V-23" stroke="${O}" stroke-width="3.500" stroke-linecap="round"/></g></g></g>`,
      reihe(taste('Etwas nachlassen', 'gn', 'hell'), taste('So bleibt er')), '0 16 300 190');
    const mal = () => { const hoch = Math.max(0, h) * 5, los = Math.min(0, h); drehe('#tgt', `translate(0 ${f1(-hoch * .5)})`); drehe('#tgh', `rotate(${f1(-60 + w)})`); drehe('#tgr', `translate(0 ${f1(-hoch)})`); drehe('#tgd', `translate(224 125) rotate(${f1(dreh)})`); const b = -los * 7; at('#tg1', { d: `M50 36Q${f1(50 - b)} 80 46 ${f1(190 - hoch * .5)}M112 36Q${f1(112 + b)} 80 116 ${f1(190 - hoch * .5)}` }); }; mal();
    finger(svg, { zug: (p, d) => { if (vorbei()) return; w = enge(w + d[1] * 1.1, 0, 60); if (bereit && w > 54) { bereit = false; h = Math.min(4.200, h + RAST * rnd(.85, 1.15)); Ton.ratsche(); brumm(12); if (h > 3.200) { Ton.knarz(); sag('Oben steht sie jetzt am Rahmen an.', 'rot'); } else if (h > .5) sag('Die Rolle hebt ab.', 'gut'); else if (h > -.6) sag('Der Gurt ist stramm.'); } if (w < 12) bereit = true; mal(); }, auf: () => {} });
    $('#gn').onclick = () => { if (vorbei()) return; h = Math.max(-2.400, h - RAST); Ton.klick(); mal(); };
    $('#gk').onclick = () => { if (vorbei()) return; if (h < .5) { f++; Ton.nein(); return sag('Noch steht sie auf der Rolle. Ziehst du jetzt die Schrauben, fällt sie dir auf die Zehen.', 'rot'); } if (h > 3.200) { f++; Ton.nein(); return sag('Zu hoch. So drückt sie oben gegen den Rahmen.', 'rot'); } Ton.klack(); ende(f, 'Die Rolle dreht sich mit einem Finger, und die Tür hängt im Gurt.'); };
    takt(svg, (dt) => { if (vorbei()) return false; schwung = h > .5 && h < 3.300 ? Math.min(90, schwung + dt * 90) : Math.max(0, schwung - dt * 300); if (schwung) { dreh += schwung * dt; mal(); } return true; });
  }

  // ---------- Höhe der unteren Rolle: rollen und horchen ----------
  function rollenhub(o) {
    let h = [-4, -3, 3, 4][Math.floor(rnd(0, 3.999))], s = 30, gerollt = 0, a = 0, ton = 0, f = 0;
    const svg = rahmen('rollenhub', { ...o, titel: 'Höhe der Rolle einstellen', text: 'Schieb die Tür mit dem Finger hin und her. Kratzt es unten, sitzt sie zu tief. Schlägt es oben an, sitzt sie zu hoch.' },
      `${wand(o)}${tuer(o)}${laerm}`, reihe(taste('Höher', 'gh', 'hell'), taste('Tiefer', 'gu', 'hell'), taste('Festziehen')), '0 14 300 180');
    const mal = () => setz(s, 0, -h * 1.300); mal();
    const stelle = (d) => () => { if (vorbei()) return; h = enge(h + d, -5, 5); gerollt = 0; Ton.klick(); brumm(10); mal(); };
    $('#gh').onclick = stelle(1); $('#gu').onclick = stelle(-1);
    finger(svg, { zug: (p, d) => { if (vorbei()) return; const vor = s; s = enge(s + d[0], 18, WEG); gerollt += Math.abs(s - vor); a = Math.min(1, a + Math.abs(s - vor) / 14); mal(); } });
    $('#gk').onclick = () => { if (vorbei()) return; if (gerollt < 60) return sag('Roll sie erst hin und her und horch.'); if (h) { f++; Ton.nein(); return sag(h < 0 ? 'Unten kratzt es noch.' : 'Oben schlägt es noch an.', 'rot'); } Ton.ratsche(); Ton.klack(); ende(f, 'Kein Kratzen, kein Schlagen. Sie rollt mit zwei Fingern.'); };
    takt(svg, (dt, t) => { if (vorbei()) return false; a = Math.max(0, a - dt * 3); hier(TX + s + 12, h < 0 ? TY + TH + 6 : TY - 4, h ? a * (.35 + Math.abs(h) * .16) : 0); if (h && a > .3 && t - ton > (h < 0 ? .1 : .26)) { ton = t; if (h < 0) Ton.knarz(); else Ton.tack(.3 + h * .1); } return true; });
  }

  // ---------- Höhe hinten: Sobald die Schrauben locker sind, sinkt die Tür ----------
  function sickenlinie(o) {
    const F = lack(o), F2 = mix(F, '#ffffff', .1), MM = 7, TIEF = 6, Y = 104, sicke = (x, b, y) => `<path d="M${x} ${y}h${b}" stroke="${O}" stroke-width="3.400"/><path d="M${x} ${y + 4}h${b}" stroke="#fff" stroke-width="2" opacity=".5"/>`; let v = TIEF, halt = false, f = 0, pause = 0;
    const svg = rahmen('sickenlinie', { ...o, titel: 'Höhe hinten einstellen', text: 'Die Schrauben der mittleren Rolle sind locker, und die Tür sinkt. Heb sie mit dem Finger, lass los und zieh fest, sobald die Kanten in einer Linie sind.' },
      `${grundbild('#33454b')}<rect x="164" y="-20" width="180" height="270" fill="${F}"/>${sicke(164, 180, Y)}<path d="M164 40H340M164 168H340" stroke="${mix(F, '#10161a', .2)}" stroke-width="1.600"/><g id="sit"><rect x="-40" y="-40" width="198" height="310" fill="${F2}"/>${sicke(-40, 198, Y)}<path d="M-40 40H158M-40 168H158" stroke="${mix(F, '#10161a', .2)}" stroke-width="1.600"/>${box(30, 26, 96, 46, 7, '#20272a')}<path d="M52 36V62M104 36V62" stroke="#0d1113" stroke-width="13" stroke-linecap="round"/></g><g id="sis">${[52, 104].map((x) => `<g transform="translate(${x} 49)">${disc(0, 0, 10, STAHL)}${P('M-5 -3L0 -6L5 -3V3L0 6L-5 3Z', '#4b5357', 1)}</g>`).join('')}</g><path d="M161 -20V250" stroke="#0d1113" stroke-width="6"/>${tx(74, 202, 'Tür', 14, schrift(F2))}${tx(236, 202, 'Seitenwand', 14, schrift(F))}`, reihe(taste('Festziehen')), '0 10 300 200');
    const mal = () => drehe('#sit', `translate(0 ${f1(v * MM)})`); mal();
    finger(svg, { ab: () => { if (!pause) halt = true; }, zug: (p, d) => { if (vorbei() || pause || !halt) return; v = enge(v + d[1] / MM * .75, -4, TIEF); mal(); }, auf: () => { halt = false; } });
    $('#gk').onclick = () => { if (vorbei() || pause) return; Ton.ratsche(); brumm(20); drehe('#sis', 'rotate(0)'); if (Math.abs(v) <= .95) return ende(f, 'Eine Linie von der Tür bis zum Rücklicht.'); f++; halt = false; pause = 1.100; Ton.nein(); sag(`Fest, aber sie steht ${v > 0 ? 'zu tief' : 'zu hoch'}. Also wieder lösen.`, 'rot'); };
    takt(svg, (dt) => { if (vorbei()) return false; if (pause) { pause = Math.max(0, pause - dt); return true; } if (!halt && v < TIEF) { v = Math.min(TIEF, v + dt * 1.900); mal(); } return true; });
  }

  // ---------- Buchse zum Zapfen rücken ----------
  function zapfenmitte(o) {
    const X = [80, 220], Y = 108, p = X.map(() => { const a = rnd(0, 6.283), r = rnd(13, 18); return [Math.cos(a) * r, Math.sin(a) * r]; }); let wer = 0, f = 0;
    const svg = rahmen('zapfenmitte', { ...o, titel: 'Buchsen ausrichten', text: 'Die Tür ist fast zu, und beide Zapfen stecken in ihren Buchsen. Rück jede Buchse mit dem Finger, bis der Spalt um den Zapfen rundherum gleich breit ist.' },
      `${grundbild(GRUND)}${X.map((x, i) => `<clipPath id="zc${i}"><circle cx="${x}" cy="${Y}" r="62"/></clipPath><circle cx="${x}" cy="${Y}" r="64" fill="${mix(lack(o), '#10161a', .35)}" stroke="${O}" stroke-width="3"/><g clip-path="url(#zc${i})"><g id="zb${i}">${box(x - 46, Y - 46, 92, 92, 12, KUNST)}${disc(x, Y, 31, '#dfe5e7')}<circle cx="${x}" cy="${Y}" r="31" fill="none" stroke="#59646a" stroke-width="5"/>${[-36, 36].map((d) => disc(x + d, Y - 36, 6, STAHL)).join('')}</g>${disc(x, Y, 19, STAHL, 2)}${disc(x, Y, 8, '#8d979b', 1)}</g>${tx(x, 194, i ? 'unten' : 'oben', 14, HELL)}`).join('')}`, reihe(taste('Beide festziehen')), '0 24 300 180');
    const mal = (i) => drehe(`#zb${i}`, `translate(${f1(p[i][0])} ${f1(p[i][1])})`); [0, 1].forEach(mal);
    finger(svg, { ab: (q) => { wer = q[0] < 150 ? 0 : 1; }, zug: (q, d) => { if (vorbei()) return; const a = p[wer].map((x, k) => x + d[k] * .45), r = Math.hypot(...a); p[wer] = r > 20 ? a.map((x) => x / r * 20) : a; mal(wer); }, auf: () => {} });
    $('#gk').onclick = () => { if (vorbei()) return; const i = p.findIndex((a) => Math.hypot(...a) > 3.200); if (i >= 0) { f++; Ton.nein(); brumm(30); return sag(`${i ? 'Unten' : 'Oben'} drückt der Zapfen noch gegen den Rand.`, 'rot'); } Ton.ratsche(); Ton.klack(); ende(f, 'Beide Zapfen gleiten in die Mitte, ohne anzustoßen.'); };
  }

  // ---------- Schließbügel klopfen, Tür zumachen, schauen ----------
  function buegelstell(o) {
    const F = lack(o), F2 = mix(F, '#ffffff', .1), MM = 6, Y = 142; let v = rnd(3.200, 4.600), zu = 1, ziel = 1, schaut = false, mal2 = 0, f = 0, hieb = 0;
    const svg = rahmen('buegelstell', { ...o, titel: 'Schließbügel einstellen', text: 'Du schaust von oben auf die hintere Kante der Tür, außen ist unten. Klopf den Bügel ein Stück, mach die Tür zu und schau, ob sie bündig steht.' },
      `${grundbild(GRUND)}${P(`M168 40H340V${Y}H176Q168 ${Y} 168 ${Y - 8}Z`, F, 1.800)}${tx(262, 58, 'Seitenwand', 13, schrift(F))}<g id="bub">${box(170, 62, 46, 30, 4, STAHL)}<path d="M172 70H140V84H172" fill="none" stroke="${O}" stroke-width="9"/><path d="M172 70H140V84H172" fill="none" stroke="#dfe5e7" stroke-width="6"/>${disc(196, 77, 7, '#8d979b', 1.300)}</g><g id="but"><path d="M-60 40H158V${Y - 8}Q158 ${Y} 150 ${Y}H-60Z" fill="${F2}" stroke="${O}" stroke-width="1.800"/>${box(116, 58, 42, 38, 4, '#33393d')}${tx(84, 76, 'Tür', 13, schrift(F2))}</g><path d="M20 ${Y}H300" stroke="${GELB}" stroke-width="1.600" stroke-dasharray="6 5" opacity=".8"/><g id="buh" opacity="0">${box(-7, -44, 14, 44, 3, '#b98a52')}${box(-17, -58, 34, 18, 4, '#59646a')}</g>${tx(20, 190, 'außen', 12, MATT, 'start')}${tx(20, 34, 'innen', 12, MATT, 'start')}`, spalten(3, [['i', 'Nach innen'], ['a', 'Nach außen'], ['z', 'Zumachen']]), '0 20 300 180');
    const mal = () => { drehe('#bub', `translate(0 ${f1(v * MM * .55)})`); drehe('#but', `translate(${f1(-46 * (1 - zu))} ${f1(v * MM * zu + 34 * (1 - zu))})`); at('#buh', { opacity: hieb > 0 ? 1 : 0, transform: `translate(${hieb < 0 ? 0 : 230} ${f1(77 + v * 3 - hieb * 24)})` }); }; mal();
    waehlt((q) => {
      if (vorbei() || schaut) return; if (q !== 'z') { ziel = 0; v = enge(v + (q === 'i' ? -1 : 1) * rnd(.7, 1.250), -5, 6); hieb = .5; Ton.schlag(); brumm(25); sag('Ein Stück. Wie viel, siehst du erst bei geschlossener Tür.'); return mal(); }
      ziel = 1; schaut = true; mal2++; setTimeout(() => { if (vorbei()) return; schaut = false; Ton.klack(); brumm(25); const a = Math.max(1, Math.round(Math.abs(v))); if (Math.abs(v) <= .65) return ende(mal2 > 5 ? 1 : f, 'Bündig, und sie fällt mit einem satten Klack ins Schloss.'); sag(v > 0 ? `Sie steht noch ${a} mm vor.` : `Jetzt steht sie ${a} mm zu weit innen.`, 'rot'); }, 650);
    });
    takt(svg, (dt) => { if (vorbei()) return false; zu += enge(ziel - zu, -dt * 4, dt * 2.200); hieb = Math.max(0, hieb - dt * 2.500); mal(); return true; });
  }

  // ---------- Nippel vom Seil in den Hebel hängen ----------
  /** raus: aushängen; stange: Gestänge vom Griff innen, dort klappt am Schluss ein Clip darüber */
  function seilnippel(o) {
    const PFAD = [[56, 58], [118, 84], [160, 96], [184, 118], [184, 150], [206, 166]], W = o.raus ? [...PFAD].reverse() : PFAD, punkte = []; for (let i = 0; i < W.length - 1; i++) for (let k = 0; k < 14; k++) punkte.push([0, 1].map((a) => W[i][a] + (W[i + 1][a] - W[i][a]) * k / 14)); punkte.push(W[W.length - 1]);
    const N = punkte.length - 1; let n = 0, f = 0, clip = false, hin = false;
    const spur = `M${PFAD.map((q) => q.join(' ')).join('L')}`, svg = rahmen('seilnippel', { ...o, titel: o.raus ? 'Seil aushängen' : o.stange ? 'Gestänge einhängen' : 'Seil einhängen', text: o.raus ? 'Führ den Nippel mit dem Finger auf demselben Weg aus dem Hebel, auf dem er hineingekommen ist.' : `Führ ${o.stange ? 'das Ende der Stange' : 'den Nippel am Seilende'} mit dem Finger durch den Schlitz im Hebel, um die Ecke herum bis in den Sitz.` },
      `${grundbild(GRUND)}${P('M120 60H252Q268 60 268 76V176Q268 196 248 196H150Q134 196 134 180V150Q120 146 120 130Z', '#9aa5a9', 2)}<path d="${spur}" fill="none" stroke="${O}" stroke-width="30" stroke-linejoin="round" clip-path="url(#snc)"/><path d="${spur}" fill="none" stroke="#20272a" stroke-width="26" stroke-linejoin="round" clip-path="url(#snc)"/><clipPath id="snc"><path d="M119 50H270V200H119Z"/></clipPath>${disc(206, 166, 16, '#20272a', 2)}${disc(236, 88, 12, STAHL)}<path id="sns" fill="none" stroke="${O}" stroke-width="7.500" stroke-linecap="round"/><path id="snt" fill="none" stroke="#cfd6d8" stroke-width="4.500" stroke-linecap="round"/><g id="snn">${o.stange ? disc(0, 0, 11, STAHL, 1.800) : box(-10, -12, 20, 24, 4, STAHL)}</g>${o.stange ? `<g id="snk" transform="rotate(-70 236 166)">${box(196, 156, 46, 20, 5, GELB)}</g>` : ''}`, '', '0 26 300 180');
    const mal = () => { const [x, y] = punkte[n]; drehe('#snn', `translate(${f1(x)} ${f1(y)})`); const d = `M-20 40Q${f1(x * .4)} ${f1(30 + y * .2)} ${f1(x)} ${f1(y)}`; at('#sns', { d }); at('#snt', { d }); }; mal();
    finger(svg, { ab: (p) => { if (vorbei()) return; if (clip) { if (Math.hypot(p[0] - 226, p[1] - 130) < 60) { drehe('#snk', 'rotate(0 236 166)'); Ton.klick(); brumm(25); ende(f, 'Eingehängt, und der Clip hält die Stange fest.'); } return; } hin = Math.hypot(p[0] - punkte[n][0], p[1] - punkte[n][1]) < 46; }, zug: (p) => {
      if (vorbei() || !hin || clip) return; const weit = Math.hypot(p[0] - punkte[n][0], p[1] - punkte[n][1]);
      if (weit > 44 && n > 10) { f = Math.min(3, f + 1); n = 0; hin = false; Ton.tack(.6); brumm(30); mal(); return sag('Abgerutscht. Folg dem Schlitz, auch um die Ecke.', 'rot'); }
      let best = n, w = 1e9; for (let i = Math.max(0, n - 6); i <= Math.min(N, n + 9); i++) { const q = Math.hypot(p[0] - punkte[i][0], p[1] - punkte[i][1]); if (q < w) { w = q; best = i; } } if (best !== n && Math.random() < .12) Ton.wisch(); n = best; mal();
      if (n >= N - 1) { n = N; mal(); Ton.klack(); brumm(25); if (o.stange) { clip = true; return sag('Sitzt. Jetzt den gelben Clip zudrücken.', 'gut'); } ende(f, o.raus ? 'Heraus, und kein Draht ist abgeknickt.' : 'Eingehängt. Zieh am Hebel, das andere Ende geht mit.'); }
    }, auf: () => { hin = false; } });
  }

  // ---------- Weg der Tür neu anlernen ----------
  function weglern(o) {
    let s = 58, phase = 0, ruhe = 0, haelt = false, f = 0, ton = 0;
    const svg = rahmen('weglern', { ...o, titel: 'Weg der Tür anlernen', text: 'Das Steuergerät hat vergessen, wie weit der Weg ist. Halt die Taste, bis die Tür zu ist, und dann noch zwei Sekunden. Danach dasselbe beim Auffahren.' },
      `${wand(o)}${tuer(o)}${box(196, 24, 98, 46, 7, SCHIRM)}<text id="wl1" x="245" y="44" text-anchor="middle" font-size="16" font-weight="700" fill="${HELL}">? Impulse</text><text id="wl2" x="245" y="62" text-anchor="middle" font-size="12" fill="${MATT}">Weg unbekannt</text>${balken}`, reihe(taste('Zufahren halten')), '0 2 300 192');
    setz(s); const knopf = $('#gk');
    halten([knopf], (dt) => {
      if (vorbei()) return; haelt = true; const ziel = phase ? WEG : 0, vor = s; s = enge(s + (phase ? 48 : -48) * dt, 0, WEG); setz(s); ton += dt; if (s !== vor && ton > .28) { ton = 0; Ton.surr(); }
      if (s === ziel) { if (vor !== s) { Ton.klack(); brumm(25); sag('Angekommen. Weiter halten.'); } ruhe += dt; $('#wl2').textContent = 'lernt …'; } $('#wl1').textContent = phase ? `${Math.round(s / WEG * 412)} Impulse` : '? Impulse'; fort((phase + (phase ? s / WEG * .6 : (58 - s) / 58 * .6) + Math.min(1, ruhe / 2) * .4) / 2);
      if (ruhe >= 2) { ruhe = 0; Ton.pling(); if (phase) { $('#wl2').textContent = 'gelernt'; return ende(f, 'Beide Enden gelernt. Jetzt fährt sie auf einen kurzen Druck.'); } phase = 1; $('#wl2').textContent = 'zu: gelernt'; sag('Zu ist gelernt. Loslassen und auffahren.', 'gut'); knopf.textContent = 'Auffahren halten'; haelt = false; s = .01; }
    }, () => { if (vorbei()) return; const ziel = phase ? WEG : 0; if (haelt && (ruhe > 0 || Math.abs(s - ziel) > 1)) { f++; ruhe = 0; Ton.nein(); $('#wl2').textContent = phase ? 'zu: gelernt' : 'Weg unbekannt'; sag('Zu früh losgelassen, es hat nichts gelernt. Halt die Taste noch einmal.', 'rot'); } haelt = false; });
  }

  // ---------- Schaumstoffband abziehen ----------
  function schaumzug(o) {
    const F = lack(o), Y = 118, fetzen = []; let x = 272, p = null, f = 0, zorn = 0, zeit = performance.now();
    const svg = rahmen('schaumzug', { ...o, titel: 'Schaumstoffband abziehen', text: 'Pack das lose Ende rechts und zieh es flach und langsam nach links zurück. Reißt du daran, bleibt der halbe Schaum am Lack.' },
      `${grundbild(F)}<path d="M-40 0H340V74H-40Z" fill="${mix(F, '#10161a', .3)}"/>${box(-50, 144, 400, 26, 12, GUMMI)}<path d="M-40 152H340" stroke="#4b5559" stroke-width="3"/>${tx(150, 192, 'die richtige Dichtung', 13, schrift(F))}<path d="M-40 ${Y - 13}H340V${Y + 13}H-40Z" fill="${mix(F, '#ffffff', .22)}"/><path id="szb" fill="#e3c25a" stroke="${O}" stroke-width="1.600"/><g id="szf"></g><path id="szl" fill="none" stroke="${O}" stroke-width="13" stroke-linecap="round"/><path id="szm" fill="none" stroke="#c8a43e" stroke-width="9.500" stroke-linecap="round"/>${balken}`, '', '0 2 300 202');
    const mal = () => { at('#szb', { d: `M-40 ${Y - 12}H${f1(x)}V${Y + 12}H-40Z` }); const q = p || [x + 18, Y - 16], d = `M${f1(x)} ${Y - 6}Q${f1(x + 26)} ${Y - 14} ${f1((x + 26 + q[0]) / 2)} ${f1(Math.min(Y - 24, (Y + q[1]) / 2 - 10))}T${f1(q[0])} ${f1(q[1])}`; at('#szl', { d }); at('#szm', { d }); $('#szf').innerHTML = fetzen.map((a) => P(`M${a} ${Y - 9}q9 -5 17 1t12 6l-7 9q-12 4 -20 0z`, '#d3ae45', 1.200)).join(''); }; mal();
    finger(svg, { ab: (q) => { if (vorbei()) return; p = Math.hypot(q[0] - x - 16, q[1] - Y + 16) < 58 ? q : null; zeit = performance.now(); zorn = 0; if (!p) sag('Pack es dort, wo es sich gerade löst.'); }, zug: (q, d) => {
      if (vorbei() || !p) return; const t = performance.now(), v = -d[0] / Math.max(.008, (t - zeit) / 1000); zeit = t; p = q; zorn = enge(zorn + (v > 330 || Y - q[1] > 84 ? .34 : -.12), 0, 1);
      if (zorn >= 1) { fetzen.push(Math.max(2, x - 26)); f = Math.min(3, f + 1); p = null; x = Math.max(12, x - 24); zorn = 0; Ton.brzz(); brumm(50); mal(); return sag(Y - q[1] > 84 ? 'Gerissen! Zieh es flach zurück, nicht gerade weg.' : 'Gerissen! Langsamer.', 'rot'); }
      if (q[0] < x + 14) { const vor = x; x = Math.max(-6, Math.min(x, q[0] + 4)); if (Math.floor(vor / 22) !== Math.floor(x / 22)) Ton.pfff(); } fort((272 - x) / 262); mal(); if (x < 14) ende(f, f ? 'Ab. Ein paar Fetzen rubbelst du mit dem Daumen weg.' : 'In einem Stück ab.');
    }, auf: () => { p = null; if (!vorbei()) mal(); } });
  }

  // ---------- Hebel, Taste oder Klappe ----------
  function umlegen(o) {
    const F = lack(o), ART = {
      kinder: { titel: 'Kindersicherung umlegen', text: 'Schieb den kleinen Hebel mit dem Finger hinauf, bis er einrastet.', gut: 'Klick, er steht auf Grün. Jetzt geht auch der Griff innen.', bild: `${box(86, 24, 128, 180, 12, HELL)}${box(134, 48, 32, 130, 8, '#59646a')}${disc(110, 70, 8, GRUEN)}${disc(110, 156, 8, ROT)}<g id="uh">${box(122, 138, 56, 34, 8, ROT)}<path d="M136 148h28M136 155h28M136 162h28" stroke="#fff" stroke-width="2" opacity=".6"/></g>`, ziel: -86 },
      taste: { titel: 'Taste in der Dachkonsole', text: 'Das Lämpchen leuchtet, also sind die Schalter hinten gesperrt. Drück die Taste einmal bis zum Klick.', gut: 'Das Lämpchen ist aus.', bild: `${box(30, 40, 240, 142, 22, '#c9c3b4')}${box(48, 62, 60, 98, 10, '#9d9788')}${box(192, 62, 60, 98, 10, '#9d9788')}<g id="uh">${box(118, 74, 64, 72, 9, KUNST)}<path d="M136 96h28v22h-28zM150 96v22" fill="none" stroke="${HELL}" stroke-width="3"/><circle id="ul" cx="150" cy="134" r="6" fill="${GELB}" stroke="${O}" stroke-width="1.400"/></g>`, ziel: 0 },
      klappe: { titel: 'Tankklappe zudrücken', text: 'Leg den Finger auf die Klappe und schieb sie nach links zu, bis sie einrastet.', gut: 'Klick. Die Klappe liegt bündig, und die Tür hat freie Bahn.', bild: `${grundbild(F)}${box(66, 46, 128, 128, 14, '#20272a')}${disc(130, 110, 38, '#33393d')}<path d="M100 110H160" stroke="#8d979b" stroke-width="11" stroke-linecap="round"/><g id="uh">${box(190, 46, 128, 128, 14, mix(F, '#ffffff', .1))}${ring(236, 110, 18, 3, mix(F, '#10161a', .3))}</g>`, ziel: -124 },
    }[o.art];
    let v = 0; const quer = o.art === 'klappe', svg = rahmen('umlegen', { neu: 1, ...o, titel: ART.titel, text: ART.text }, `${o.art === 'klappe' ? '' : grundbild(GRUND)}${ART.bild}`, ''), aus = () => { Ton.klick(); brumm(20); ende(0, ART.gut); };
    finger(svg, { ab: (p) => { if (vorbei() || ART.ziel || Math.hypot(p[0] - 150, p[1] - 110) > 60) return; drehe('#uh', 'translate(0 3)'); at('#ul', { fill: '#59646a' }); aus(); }, zug: (p, d) => { if (vorbei() || !ART.ziel) return; v = enge(v + d[quer ? 0 : 1], ART.ziel, 0); drehe('#uh', quer ? `translate(${f1(v)} 0)` : `translate(0 ${f1(v)})`); if (v <= ART.ziel + 1) { if (!quer) at('#uh rect', { fill: GRUEN }); aus(); } }, auf: () => { if (vorbei() || !ART.ziel || v === 0) return; if (v > ART.ziel + 1) { v = 0; drehe('#uh', ''); sag('Noch nicht eingerastet, er springt zurück.'.replace('er', quer ? 'sie' : 'er')); } } });
  }
  Object.assign(Griff, { tuergurt, rollenhub, sickenlinie, zapfenmitte, buegelstell, seilnippel, weglern, schaumzug, umlegen });

  // ---------- Welches Teil bekommt welches Spiel? ----------
  /** Die Verkleidung im Clip-Spiel (tuer.js) braucht ein Feld von 318 × 258 */
  const trim = (c) => `<g transform="translate(12 134) scale(${(318 / 236).toFixed(4)} ${(258 / 206).toFixed(4)}) translate(-66 -146)">${platte(c)}</g>`;
  const strich = (c, d) => (Schiebe.links(c) ? Schiebe.spiegel(d) : d), seilzug = { raus: ['seilnippel', { raus: 1 }], statt: ['seilnippel', {}] };
  const LERN = ['weglern', {}], putz = (c, x, y, r, o) => ['wisch', { feld: [Schiebe.X(c, x), y, r], ...o }];
  Object.assign(GRIFFPLAN, {
    'schiebe.verkl': {
      raus: ['clips', { bild: trim, titel: 'Verkleidung ausclipsen', text: 'Unten und an den Seiten sitzt sie auf Clips. Fahr mit dem Keil den Rand entlang: Wo der Spalt am engsten ist, sitzt einer. Dort hebeln.', gut: 'Alle Clips heil. Dahinter liegen die Hebel und Seile.' }],
      statt: ['clips', { rein: 1, bild: trim, titel: 'Verkleidung andrücken', text: 'Oben einhängen, dann jeden Clip mit dem Finger eindrücken, bis er klackt.', gut: 'Rundherum fest, da klappert nichts.' }] },
    'schiebe.schaum': { tun: [['schaumzug', {}], ['wisch', { feld: [150, 118, 128, 0, .2], n: 34, farbe: ['#d3ae45', '#c8a43e', '#e8dcae'], bild: (o) => `${grundbild(lack(o))}<path d="M-40 0H340V74H-40Z" fill="${mix(lack(o), '#10161a', .3)}"/>${box(-50, 156, 400, 26, 12, GUMMI)}<path d="M-40 164H340" stroke="#4b5559" stroke-width="3"/>`, titel: 'Klebereste wegputzen', text: 'Ein paar Fetzen und der Kleber sitzen noch auf dem Lack. Rubbel sie mit etwas Reiniger herunter.', gut: 'Blank. Die Tür fällt wieder ins Schloss.' }]] },
    'schiebe.innen': { tun: ['seilnippel', { stange: 1 }] },
    'schiebe.seil': seilzug, 'schiebe.aseil': seilzug, 'schiebe.hseil': seilzug,
    'schiebe.unten': { raus: ['tuergurt', {}], nach: ['rollenhub', {}] },
    'schiebe.mitte': { raus: ['tuergurt', {}], nach: ['sickenlinie', {}], tun: ['sickenlinie', {}] },
    'schiebe.zapfen': { nach: ['zapfenmitte', {}] },
    'schiebe.buegel': { nach: ['buegelstell', {}], tun: ['buegelstell', {}] },
    'schiebe.kinder': { tun: ['umlegen', { art: 'kinder' }] }, 'schiebe.taster': { tun: ['umlegen', { art: 'taste' }] }, 'schiebe.tank': { tun: ['umlegen', { art: 'klappe' }] },
    'schiebe.geraet': { nach: LERN, tun: LERN }, 'schiebe.motor': { nach: LERN },
    'schiebe.welle': { statt: ['sechssteck', { titel: 'Welle einstecken', text: 'Am Ende der biegsamen Welle sitzt ein Sechskant. Dreh sie mit dem Finger im Kreis, bis ihre Ecken genau so stehen wie die im Motor. Dann einstecken.' }] },
    'schiebe.strang': { tun: ['kabel', { n: 4, titel: 'Adern im Strang flicken', text: 'Vier Adern sind in der Hülle gebrochen, und jede hat ihre eigene Farbe. Verbinde die Enden, die zusammengehören.', gut: 'Alle vier verbunden, versetzt und eingeschrumpft.' }] },
    'schiebe.kontakt': { tun: (j, c) => putz(c, 40, 220, 22, { n: 26, farbe: ['#58a58a', '#79c0a4', '#3f8a6e'], titel: 'Kontakte putzen', text: 'Rubbel den grünen Belag von allen Kontakten. Darunter kommt wieder Kupfer heraus.', gut: 'Alle vier glänzen.' }) },
    'schiebe.schloss': { tun: (j, c) => putz(c, 92, 228, 34, { n: 36, farbe: ['#6b4a2a', '#8a6236', '#4b3520'], titel: 'Altes Fett ausspülen', text: 'Sprüh das Schloss ein und putz das braune Harz mit dem Pinsel heraus, bis man das Blech wieder sieht.', gut: 'Der Hebel schnappt von selbst zurück.' }) },
    'schiebe.schiene': { tun: (j, c) => putz(c, 188, 377, 62, { feld: [Schiebe.X(c, 188), 377, 78, 0, .2], n: 44, farbe: ['#6b4a2a', '#8f8069', '#3b332a'], titel: 'Schiene sauber machen', text: 'Sand, Splitt und altes Fett liegen bis in den Bogen vorn. Hol alles heraus, erst danach kommt neues Fett.', gut: 'Sauber bis in den Bogen.' }) },
    'schiebe.dicht': (() => { const pfad = 'M180 366H302Q314 366 314 354V44Q314 32 302 32H58Q46 32 46 44V354Q46 366 58 366Z', ausschnitt = '20 6 320 392'; return { statt: (j, c) => ['naht', { stil: 'keder', pfad: strich(c, pfad), vb: ausschnitt, titel: 'Dichtung aufdrücken', text: 'Drück den Gummi rundherum auf die Blechkante. Fang unten in der Mitte an, dort trifft sich die Naht. Beginn am gelben Punkt.', gut: 'Rundherum sitzt er ohne Falten.' }], tun: (j, c) => ['naht', { stil: 'oel', pfad: strich(c, pfad), vb: ausschnitt, titel: 'Gummi einreiben', text: 'Erst trocken wischen, dann Silikon rundherum dünn auftragen, ohne Lücke. Beginn am gelben Punkt.', gut: 'Rundherum schwarz und rutschig.' }] }; })(),
  });
})();
