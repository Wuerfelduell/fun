/* Handspiele zum Verteilergetriebe (verteiler.js, verteilerfaelle.js). In allen Bildern ist vorn links.
   Prüfungen: zitterstufen, spaltlehre, halterheben, kurzbiegen, rastfuehlen, fingerstand, gehaeuseohr, slalomohr, stiftdruck, kettenhub, schuhmass, diffdreh, rillennagel.
   Arbeit:    langloch (Gehäuse ausrichten), kugelfang (Rastkugel einsetzen), koernerpunkt (Hälften zusammensetzen), ringtiefe (Dichtring einen Millimeter versetzen).
   Welches Teil welches Spiel bekommt, steht am Ende. */
(() => {
  const { enge, brumm, takt, finger, halten, kreisen, rahmen, vorbei, sag, tx, taste, reihe, at, balken, fort, grundbild } = Griff, { box, disc, ring, P, L } = Zeichne, { lauf, rad } = Getriebe;
  const { $, O, GELB, GRUEN, ROT, HELL, STAHL, NACHT, rnd, f1, komma, wahl, waehlt, falsch } = Griff.helfer, V = Verteiler, { werte, raeder, mitte, zahnrad, wrangler, PLATZ, ACHSE } = V;
  const GRUND = '#4d5654', DUNKEL = '#2a3034', MATT = '#9fb3a6', GUMMI = '#15191b', ALU = 'url(#mAlu)', LACK = 'url(#gDunk)', LCD = '#c9d6bd', GOLD = '#e3b04a';
  const ende = (f, t) => Griff.schluss(Math.min(3, f), t), wieder = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join(''), drehe = (q, transform) => at(q, { transform }), PLATZ_UNTEN = '<div id="la" style="display:contents"></div>';
  /** Am Schluss einer Prüfung steht genau das, was auch im Prüfbericht steht */
  const fertig = (o, f) => ende(f, PROBEN[o.pid].befund(werte(o.j), o.c));
  const spalten = (n, l) => wahl(l).replace('gangwahl"', `gangwahl" style="grid-template-columns:repeat(${n},1fr);grid-auto-flow:row"`);
  /** Eine Frage stellen und erst weitergehen, wenn die Antwort stimmt */
  const frag = (text, n, liste, soll, tipp, weiter, zaehl) => { sag(text, 'gut'); $('#la').innerHTML = spalten(n, liste); waehlt((q) => { if (vorbei()) return; if (q !== soll) { zaehl(); return falsch(tipp); } Ton.klack(); weiter(); }); };
  /** Vier Antworten aus einer Tabelle: die richtige, die vom gesunden Auto und zwei andere, immer in derselben Reihenfolge */
  const vier = (K, soll) => { const alle = Object.keys(K), l = [...new Set([alle[0], soll, ...alle.filter((k) => k !== soll).sort(() => Math.random() - .5)])].slice(0, 4); return alle.filter((k) => l.includes(k)).map((k) => [k, K[k]]); };
  /** Zehn Balken: So laut ist es gerade */
  const pegelbild = (x, y, id = 'vp') => box(x, y, 118, 24, 4, '#10211c') + wieder(10, (i) => `<rect id="${id}${i}" x="${x + 6 + i * 11}" y="${y + 5}" width="8" height="14" rx="1.500" fill="#31504a"/>`), pegel = (v, id = 'vp') => { for (let i = 0; i < 10; i++) at(`#${id}${i}`, { fill: v * 10 > i + .5 ? (i > 6 ? ROT : i > 3 ? GELB : GRUEN) : '#31504a' }); };
  /** Punkte rund um eine liegende Walze: wie hoch ein Winkel im Bild steht und ob er vorn liegt */
  const rund = (w, r) => ({ y: -Math.sin(w / 57.296) * r, da: Math.cos(w / 57.296) > .05, q: Math.abs(Math.cos(w / 57.296)) });

  // ---------- Zittern eingrenzen: dieselbe Drehzahl, viermal, und jedes Mal dreht etwas anderes mit ----------
  const VERSUCH = [['Im Stand, Verteilergetriebe auf Leerlauf. Nur der Motor dreht.', [1, 0, 0]], ['Im Stand, Gang drin, Verteilergetriebe auf Leerlauf. Jetzt dreht die Zwischenwelle mit.', [1, 1, 0]], ['Beim Rollen, Verteilergetriebe auf Leerlauf. Jetzt dreht nur, was an den Rädern hängt.', [0, 0, 1]], ['Mit Gang und Gas den Berg hinauf. Jetzt zieht der Motor an allem.', [1, 1, 1]]];
  const SITZT = { 0: 'Nirgends', 1: 'Schon im Motor', 2: 'Zwischenwelle', 3: 'Wellen oder Mitte', 4: 'Nur unter Zug' }, bebt = (z, i) => (i === 0 ? z === 1 : i === 1 ? z === 1 || z === 2 : i === 2 ? z === 3 : z > 0);
  function zitterstufen(o) {
    const z = werte(o.j).zittern, CX = 78, CY = 160; let i = 0, v = 0, gas = 0, da = 0, w = 0, f = 0, frage = false, pause = 0; const lo = .62, hi = .78, winkel = (x) => -125 + x * 250;
    const teil = (id, bild) => `<g id="${id}">${bild}</g>`, streif = (id, x, b, r) => `<g id="${id}">${wieder(3, (k) => `<rect class="zs" data-k="${k}" x="${x}" y="${62 - r}" width="${b}" height="3" fill="${GELB}"/>`)}</g>`;
    const svg = rahmen('zitterstufen', { neu: 1, ...o, text: `${VERSUCH[0][0]} Halt das Gas, bis der Zeiger im grünen Feld steht, und halt ihn dort.` },
      `${grundbild(GRUND)}${balken}<rect x="-40" y="24" width="380" height="12" fill="#39423f"/>${lauf(3, 62, 11, 17, LACK)}${box(14, 38, 44, 48, 5, 'url(#mGuss)')}${L('M25 44V80M36 44V80M47 44V80', O, 1.4, .4)}${P('M58 40L72 48H110V76H72L58 84Z', ALU)}${lauf(110, 62, 42, 7)}${box(116, 50, 9, 24, 2, GUMMI)}${lauf(140, 62, 14, 13, LACK)}${box(154, 42, 36, 44, 6, ALU)}${lauf(190, 62, 78, 7, LACK)}${lauf(268, 62, 24, 17, LACK)}${streif('za', 4, 9, 0)}${streif('zb', 126, 14, 0)}${streif('zc', 194, 72, 0)}
      ${disc(CX, CY, 50, NACHT, 2)}<path d="M${CX + 41 * Math.sin(winkel(lo) / 57.3)} ${CY - 41 * Math.cos(winkel(lo) / 57.3)}A41 41 0 0 1 ${CX + 41 * Math.sin(winkel(hi) / 57.3)} ${CY - 41 * Math.cos(winkel(hi) / 57.3)}" fill="none" stroke="${GRUEN}" stroke-width="9"/>${wieder(11, (k) => `<path d="M${CX} ${CY - 46}v7" stroke="${HELL}" stroke-width="1.600" transform="rotate(${winkel(k / 10)} ${CX} ${CY})"/>`)}<path id="zn" d="M${CX - 2.4} ${CY + 9}L${CX} ${CY - 38}L${CX + 2.4} ${CY + 9}Z" fill="${ROT}"/>${disc(CX, CY, 5, '#59646a')}
      <g id="zt">${P('M196 142H250L244 196H202Z', '#e8e2d0')}${P('M249 152q20 2 16 20q-3 12 -19 12l1 -8q9 0 11 -7q2 -8 -8 -9z', '#e8e2d0', 1.400)}<ellipse cx="223" cy="142" rx="27" ry="7" fill="#6b4a2a" stroke="${O}" stroke-width="1.600"/><g id="zw" fill="none" stroke="#c9a37a" stroke-width="1.600"><ellipse cx="223" cy="142" rx="18" ry="4.500"/><ellipse cx="223" cy="142" rx="9" ry="2.200"/></g></g><path d="M170 198H290" stroke="${O}" stroke-width="3"/>${tx(230, 213, 'Kaffee am Bodenblech', 12, MATT)}`, `<div id="la" style="display:contents">${reihe(taste('Gas halten'))}</div>`);
    halten($('#gk'), () => { gas = 1; }, () => { gas = 0; });
    takt(svg, (dt, t) => {
      if (vorbei()) return false; const [, dreht] = VERSUCH[Math.min(i, 3)]; if (frage) { v = Math.max(0, v - dt); } else v = enge(v + (gas ? .52 : -.42) * dt, 0, 1);
      drehe('#zn', `rotate(${f1(winkel(v))} ${CX} ${CY})`); w += v * dt * 900; const drin = v > lo && v < hi, b = !frage && bebt(z, i) ? Math.exp(-(((v - .7) / .1) ** 2)) : 0;
      ['#za', '#zb', '#zc'].forEach((q, k) => document.querySelectorAll(`${q} .zs`).forEach((e) => { const p = rund(w + e.dataset.k * 120, k === 0 ? 15 : 6); e.setAttribute('y', f1(61 + p.y)); e.setAttribute('opacity', dreht[k] && p.da && v > .02 ? .9 : 0); }));
      drehe('#zt', `translate(${f1(Math.sin(t * 90) * 3 * b)} ${f1(Math.cos(t * 77) * 2 * b)})`); at('#zw', { opacity: f1(.25 + b * .75) }); if (b > .5 && Math.random() < .12) { Ton.tack(.4); brumm(18); }
      if (frage) return true; if (pause > 0) { pause -= dt; return true; }
      da = drin ? da + dt : Math.max(0, da - dt * .4); fort(enge((i + Math.min(1, da / 1.3)) / 4, 0, 1));
      if (da >= 1.3) {
        da = 0; pause = .5; Ton.klack(); const ja = bebt(z, i); i++;
        if (i < 4) sag(`${ja ? 'Der Kaffee zittert.' : 'Der Kaffee steht still.'} ${VERSUCH[i][0]}`, ja ? 'rot' : 'gut');
        else { frage = true; frag(`${ja ? 'Der Kaffee zittert.' : 'Der Kaffee steht still.'} Wo sitzt es also?`, 2, vier(SITZT, String(z)), String(z), 'Denk an den ersten Versuch, bei dem es gezittert hat. Was ist da neu dazugekommen?', () => fertig(o, f), () => { f++; }); }
      }
      return true;
    });
  }

  // ---------- Spalt am Gelenktopf: an vier Stellen das passende Blatt finden ----------
  const STELLE = ['oben', 'rechts', 'unten', 'links'];
  function spaltlehre(o) {
    const s = werte(o.j).spalt, CX = 90, CY = 114, R = 66, ORT = [[CX, CY - R + 8], [CX + R - 8, CY], [CX, CY + R - 8], [CX - R + 8, CY]], blaetter = [...new Set(s)]; [.3, .6, 1, .2, .8].forEach((x) => { if (blaetter.length < 4 && !blaetter.includes(x)) blaetter.push(x); }); blaetter.sort((a, b) => a - b);
    let i = 0, tief = 0, dick = 0, laeuft = false, f = 0, n = 0; const las = [];
    const svg = rahmen('spaltlehre', { neu: 1, ...o, text: 'Such an jeder gelben Stelle das Blatt, das gerade noch hineingeht und beim Herausziehen leicht saugt.' },
      `${grundbild(GRUND)}${disc(CX, CY, R + 8, ALU)}${ring(CX, CY, R - 20, 1.6, 'rgba(0,0,0,.3)')}${disc(CX, CY, 24, LACK)}${[45, 135, 225, 315].map((a) => disc(CX + 46 * Math.cos(a / 57.3), CY + 46 * Math.sin(a / 57.3), 6, STAHL, 1.3)).join('')}<circle id="sp" r="13" fill="none" stroke="${GELB}" stroke-width="4"/>${ORT.map(([x, y], k) => tx(x, y + 5, '', 14, NACHT, 'middle', `id="sl${k}" font-weight="700"`)).join('')}
      ${box(182, 34, 116, 164, 8, NACHT)}<g id="sr"></g>${tx(240, 216, '', 13, MATT, 'middle', 'id="st"')}`, spalten(4, blaetter.map((b) => [String(b), komma(b)])));
    const mal = () => { const g = 6 + s[Math.min(i, 3)] * 22, y = 44 + tief * 74; $('#sr').innerHTML = `${box(190, 100, 50 - g / 2, 90, 3, ALU)}${box(240 + g / 2, 100, 50 - g / 2, 90, 3, LACK)}${dick ? `<rect x="${f1(240 - dick * 11 - 1)}" y="${f1(y)}" width="${f1(dick * 22 + 2)}" height="86" rx="1" fill="#dfe5e7" stroke="${O}" stroke-width="1.200"/>` : ''}`; if (i < 4) { drehe('#sp', `translate(${ORT[i][0]} ${ORT[i][1]})`); $('#st').textContent = `Spalt ${STELLE[i]}`; } }; mal();
    waehlt((q) => {
      if (vorbei() || laeuft || i > 3) return; dick = +q; tief = 0; laeuft = true; n++; const passt = Math.abs(dick - s[i]) < .02, zu = dick > s[i], ziel = zu ? .72 : 1; let t = 0;
      takt(svg, (dt) => {
        if (vorbei()) return false; t += dt; tief = Math.min(ziel, t * 2.4); mal(); if (t < .55) return true; laeuft = false;
        if (zu) { Ton.tack(.5); sag('Zu dick, es geht nicht hinein.'); } else if (!passt) { Ton.klick(); sag('Es fällt leer durch. Da ist noch Luft.'); } else { Ton.wisch(); Ton.klack(); las.push(s[i]); $(`#sl${i}`).textContent = komma(s[i]); i++; if (i < 4) { sag(`Saugt. ${komma(dick)} mm ${STELLE[i - 1]}.`, 'gut'); mal(); } else { at('#sp', { opacity: 0 }); if (n > 10) f++; const m = Math.max(...s), k = m - Math.min(...s) < .25 ? 'gleich' : ['oben', 'seite', 'unten', 'seite'][s.indexOf(m)]; $('.gangwahl').outerHTML = PLATZ_UNTEN; frag('Wo ist er am weitesten?', 2, [['gleich', 'Rundherum gleich'], ['oben', 'Oben'], ['unten', 'Unten'], ['seite', 'An der Seite']], k, 'Lies die vier Zahlen im Bild noch einmal.', () => fertig(o, f), () => { f++; }); } }
        return false;
      });
    });
  }

  // ---------- Halter mit dem Montiereisen drücken ----------
  function halterheben(o) {
    const riss = werte(o.j).halter === 'riss', X = [62, 238], weg = [6, riss ? 30 : 6], p = [0, 0], da = [0, 0]; let an = -1, f = 0, frage = false;
    const gummi = (i) => `<g id="hg${i}"></g>`, svg = rahmen('halterheben', { neu: 1, ...o, text: 'Unter jedem Halter steckt das Montiereisen. Zieh es mit dem Finger nach unten, zuerst links, dann rechts, und schau dem Gummi zu.' },
      `${grundbild(GRUND)}<rect x="-40" y="18" width="380" height="16" fill="#39423f"/><path d="M-40 34H340" stroke="${O}" stroke-width="2"/><g id="hk">${box(100, 66, 100, 76, 8, ALU)}${disc(150, 104, 24, '#c2cacd')}${box(80, 86, 24, 14, 3, '#8d979b')}${box(196, 86, 24, 14, 3, '#8d979b')}</g>${gummi(0)}${gummi(1)}<g id="he0"><path d="M34 196L100 118" stroke="${O}" stroke-width="12" stroke-linecap="round"/><path d="M34 196L100 118" stroke="#3d5f7d" stroke-width="8" stroke-linecap="round"/></g><g id="he1"><path d="M266 196L200 118" stroke="${O}" stroke-width="12" stroke-linecap="round"/><path d="M266 196L200 118" stroke="#3d5f7d" stroke-width="8" stroke-linecap="round"/></g>${tx(62, 31, 'links', 13, MATT)}${tx(238, 31, 'rechts', 13, MATT)}`, PLATZ_UNTEN);
    const mal = () => {
      const h = p.map((q, i) => q * weg[i]); drehe('#hk', `translate(0 ${f1(-(h[0] + h[1]) / 2)}) rotate(${f1((h[0] - h[1]) * .22)} 150 104)`);
      [0, 1].forEach((i) => { const x = X[i], u = 86 - h[i], kl = riss && i === 1; drehe(`#he${i}`, `rotate(${f1((i ? 1 : -1) * p[i] * 13)} ${i ? 200 : 100} 118)`); $(`#hg${i}`).innerHTML = `${box(x - 24, 34, 48, 10, 2, '#8d979b')}${kl ? `${P(`M${x - 18} 44h36v${f1(Math.max(4, (u - 44) * .45))}l-9 5l-9 -6l-9 6l-9 -5z`, GUMMI)}${P(`M${x - 18} ${f1(u)}h36v-${f1(Math.max(4, (u - 44) * .3))}l-9 -4l-9 6l-9 -6l-9 4z`, GUMMI)}` : box(x - 18, 44, 36, Math.max(6, u - 44), 5, GUMMI)}${box(x - 24, u, 48, 10, 2, '#8d979b')}`; });
    }; mal();
    finger(svg, { ab: ([x]) => { if (!vorbei() && !frage) an = x < 150 ? 0 : 1; }, zug: (q, d) => { if (vorbei() || frage || an < 0) return; const vor = p[an]; p[an] = enge(p[an] + d[1] / 60, 0, 1); if (p[an] > .9 && vor <= .9) { if (an && riss) { Ton.knarz(); brumm(60); sag('Der Gummi klafft auf, und das Gehäuse kommt mit.', 'rot'); } else { Ton.tack(.3); sag('Ein paar Millimeter, dann steht es.', 'gut'); } da[an] = 1; } mal(); }, auf: () => { an = -1; } });
    takt(svg, (dt) => { if (vorbei()) return false; let neu = false; p.forEach((q, i) => { if (i !== an && q > 0) { p[i] = Math.max(0, q - dt * 3.4); neu = true; } }); if (neu) mal(); if (!frage && da[0] && da[1] && an < 0 && p[0] + p[1] < .02) { frage = true; frag('Welcher Halter gibt nach?', 3, [['gut', 'Keiner'], ['links', 'Der linke'], ['riss', 'Der rechte']], riss ? 'riss' : 'gut', 'Wo ist das Gehäuse weit in die Höhe gegangen?', () => fertig(o, f), () => { f++; }); } return true; });
  }

  // ---------- Zwischenwelle: Gummi verdrehen, Welle drehen, Gelenk biegen ----------
  const KURZ = { gut: 'Alles in Ordnung', gummi: 'Gummi gerissen', trocken: 'Gelenk ohne Fett', marken: 'Striche verdreht' };
  function kurzbiegen(o) {
    const k = werte(o.j).kurz, Y = 108; let tw = 0, w = 60, b = 0, roh = 0, zone = -1, f = 0, frage = false; const muh = [0, 0, 0];
    const svg = rahmen('kurzbiegen', { neu: 1, ...o, text: 'Zieh mit dem Finger auf und ab: links verdrehst du den Gummi, in der Mitte drehst du die Welle, rechts biegst du das Gelenk.' }, `${grundbild(GRUND)}<g id="kb"></g>${[[52, 'Gummi'], [138, 'Welle'], [236, 'Gelenk']].map(([x, t], i) => `${tx(x, 212, t, 14, HELL)}<rect id="kz${i}" x="${x - 28}" y="194" width="56" height="4" rx="2" fill="#31504a"/>`).join('')}`, PLATZ_UNTEN);
    const strich = (x, br, r, a) => { const q = rund(a, r); return q.da ? `<rect x="${x}" y="${f1(Y + q.y - 5 * q.q)}" width="${br}" height="${f1(10 * q.q)}" fill="${GELB}" stroke="${O}" stroke-width=".8"/>` : ''; };
    const mal = () => {
      const bolzen = [0, 120, 240].map((a) => { const q = rund(w + a, 30); return q.da ? `<rect x="40" y="${f1(Y + q.y - 6 * q.q)}" width="12" height="${f1(12 * q.q)}" rx="2" fill="#dfe5e7" stroke="${O}" stroke-width="1.200"/>` : ''; }).join(''), risse = k === 'gummi' ? L(`M34 ${Y - 30}l4 ${f1(8 + tw * 4)}l-5 9l6 12M50 ${Y - 36}l5 9l-7 8l6 9M56 ${Y + 2}l-7 10l5 7l-6 11M36 ${Y + 14}l5 9l-6 10`, '#d9c79a', 1.2 + tw * 2.4) : '';
      $('#kb').innerHTML = `${lauf(-30, Y, 40, 24)}${box(8, Y - 44, 14, 88, 3, ALU)}${strich(9, 12, 42, w)}<g transform="rotate(${f1(b)} 216 ${Y})">${lauf(76, Y, 116, 13, LACK)}${[0, 72, 144, 216, 288].map((a) => { const q = rund(w + a, 12); return q.da ? L(`M80 ${f1(Y + q.y)}H188`, '#fff', 1.2, .22 * q.q) : ''; }).join('')}${box(68, Y - 40, 12, 80, 3, STAHL)}${strich(68, 12, 38, w + tw * 14 + (k === 'marken' ? 180 : 0))}<path d="M172 ${Y - 14}Q178 ${Y - 30} 184 ${Y - 18}Q190 ${Y - 36} 198 ${Y - 26}V${Y + 26}Q190 ${Y + 36} 184 ${Y + 18}Q178 ${Y + 30} 172 ${Y + 14}Z" fill="${NACHT}" stroke="${O}" stroke-width="1.600"/>${k === 'trocken' ? L(`M182 ${Y - 24}l5 12l-6 9l7 12`, '#d9c79a', 2.4) : ''}</g>${box(22, Y - 42, 46, 84, 8, GUMMI)}${L(`M30 ${Y - 40}V${Y + 40}M60 ${Y - 40}V${Y + 40}`, '#3a4448', 2)}${risse}${bolzen}${box(198, Y - 38, 40, 76, 6, STAHL)}${box(238, Y - 44, 12, 88, 3, ALU)}${lauf(250, Y, 70, 22)}`;
    }; mal();
    finger(svg, { ab: ([x]) => { if (vorbei() || frage) return; zone = x < 84 ? 0 : x < 180 ? 1 : 2; }, auf: () => { zone = -1; },
      zug: (p, d) => {
        if (vorbei() || frage || zone < 0) return; const a = Math.abs(d[1]); muh[zone] += a;
        if (zone === 0) { const vor = tw; tw = enge(tw + a / 50, 0, 1); if (k === 'gummi' && tw > .6 && vor <= .6) { Ton.knarz(); sag('Beim Verdrehen gehen Risse auf.', 'rot'); } }
        if (zone === 1) { w += d[1] * -1.3; if (Math.random() < .08) Ton.raste(); }
        if (zone === 2) { roh = enge(roh + d[1] * .16, -9, 9); const neu = k === 'trocken' ? Math.round(roh / 4.5) * 4.5 : roh; if (k === 'trocken' && neu !== b) { Ton.knarz(); brumm(40); } b = neu; }
        [0, 1, 2].forEach((i) => at(`#kz${i}`, { fill: muh[i] > [70, 190, 90][i] ? GRUEN : i === zone ? GELB : '#31504a' })); mal();
      } });
    takt(svg, (dt) => { if (vorbei()) return false; if (zone !== 0 && tw > 0) { tw = Math.max(0, tw - dt * 3); mal(); } if (!frage && zone < 0 && muh[0] > 70 && muh[1] > 190 && muh[2] > 90) { frage = true; frag('Was stimmt hier nicht?', 2, Object.entries(KURZ), k, 'Mach es noch einmal im Kopf: Risse im Gummi? Ruckt das Gelenk? Stehen die gelben Striche in einer Linie?', () => fertig(o, f), () => { f++; }); } return true; });
  }

  // ---------- Hebel durchschalten: Wo rastet es, wo nicht? ----------
  const RAST = { gut: 'Alles rastet', lahm: 'L hält nicht', fest: 'Sperrhebel schwer', halb: 'Sperre geht nur halb', zaeh: 'Alles geht zäh', weit: 'Hebel steht oben an', spiel: 'Rastet, hat Luft' };
  function rastfuehlen(o) {
    const c = o.c, S = werte(o.j).schalt, zwei = mitte(c), HEBEL = zwei ? [{ x: 88, t: 'Sperre', p: [[74, 'frei'], [150, 'zu']] }, { x: 212, t: 'Gelände', p: [[62, 'H'], [112, 'N'], [162, 'L']] }] : [{ x: 150, t: 'Hebel', p: (zahnrad(c) ? ['S', 'SA', 'N', 'G'] : ['2H', '4H', 'N', '4L']).map((t, i) => [54 + 36 * i, t]) }];
    let an = -1, f = 0, frage = false; HEBEL.forEach((h, i) => { h.y = h.hand = h.p[0][0]; h.sah = h.p.map((_, k) => k === 0); h.fest = zwei && i === 0 && S === 'fest'; h.halb = zwei && i === 0 && S === 'halb'; h.lahm = S === 'lahm' && (!zwei || i === 1); h.weit = S === 'weit'; });
    const svg = rahmen('rastfuehlen', { neu: 1, ...o, text: zwei ? 'Schieb beide Hebel langsam durch alle Stellungen. In jeder muss es rasten.' : 'Schieb den Hebel langsam durch alle vier Stellungen. In jeder muss es rasten.' },
      `${grundbild(DUNKEL)}${HEBEL.map((h, i) => `${box(h.x - 15, h.p[0][0] - 18, 30, h.p[h.p.length - 1][0] - h.p[0][0] + 36, 15, '#0f1416')}${h.p.map(([y, t], k) => `${tx(h.x + 30, y + 6, t, 17, HELL, 'start')}<circle id="rp${i}${k}" cx="${h.x - 32}" cy="${y}" r="6" fill="#31504a" stroke="${O}" stroke-width="1.200"/>`).join('')}<g id="rh${i}">${box(h.x - 6, -34, 12, 40, 4, STAHL)}${disc(h.x, 0, 20, '#1d2326', 2)}<path d="M${h.x - 9} -8q4 -7 12 -6" fill="none" stroke="#fff" stroke-width="3" opacity=".35"/></g>${tx(h.x, 214, h.t, 14, MATT)}`).join('')}`, PLATZ_UNTEN);
    const setz = () => HEBEL.forEach((h, i) => drehe(`#rh${i}`, `translate(0 ${f1(h.y)})`)), sah = (h, i, k, rast) => { if (h.sah[k]) return; h.sah[k] = true; at(`#rp${i}${k}`, { fill: rast ? GRUEN : ROT }); }; setz(); HEBEL.forEach((h, i) => at(`#rp${i}0`, { fill: GRUEN }));
    finger(svg, { ab: ([x]) => { if (vorbei() || frage) return; an = zwei && x > 150 ? 1 : 0; HEBEL[an].hand = HEBEL[an].y; }, auf: () => { an = -1; },
      zug: (q, d) => {
        if (vorbei() || frage || an < 0) return; const h = HEBEL[an], letzt = h.p.length - 1, lo = h.p[0][0], hi = h.p[letzt][0], grenze = h.halb ? lo + (hi - lo) * .5 : h.weit ? hi - 14 : hi, k = S === 'zaeh' ? .42 : h.fest ? .26 : 1; const vor = h.hand; h.hand = enge(h.hand + d[1] * k, lo - 4, grenze + 4);
        if ((h.halb || h.weit) && h.hand >= grenze + 3 && vor < grenze + 3) { Ton.klong(); brumm(50); sag(h.halb ? 'Klonk. Auf halbem Weg steht er hart an.' : 'Klonk. Er steht oben an der Konsole an, und unten ist es noch nicht so weit.', 'rot'); sah(h, an, letzt, false); }
        if ((S === 'zaeh' || h.fest) && Math.random() < .07) Ton.knarz();
        const n = h.p.findIndex(([y], q2) => Math.abs(y - h.hand) < 8 && !(h.lahm && q2 === letzt) && !(h.halb && q2 === letzt) && !(h.weit && q2 === letzt)), alt = h.rast; h.rast = n; h.y = n >= 0 ? h.p[n][0] + (S === 'spiel' ? enge(h.hand - h.p[n][0], -7, 7) : 0) : h.hand;
        if (n >= 0 && n !== alt) { Ton.raste(); brumm(18); sah(h, an, n, true); if (S === 'spiel' && n) sag('Es rastet. Aber er lässt sich noch ein Stück hin und her schieben.'); }
        if (h.lahm && Math.abs(h.hand - hi) < 7 && !h.sah[letzt]) { sah(h, an, letzt, false); sag('Hier rastet nichts. Lass ihn einmal los.', 'rot'); } setz();
      } });
    takt(svg, (dt) => {
      if (vorbei()) return false; HEBEL.forEach((h, i) => { if (i === an) return; const hi = h.p[h.p.length - 1][0], vor = h.y; if (h.lahm && h.y > hi - 34 && h.sah[h.p.length - 1]) { h.y -= dt * 46; h.hand = h.y; if (Math.random() < .1) Ton.plopp(); } else if (!h.fest && h.rast === -1 && S !== 'zaeh') { const z = h.p.reduce((a, [y]) => (Math.abs(y - h.y) < Math.abs(a - h.y) && !(h.halb && y === hi) && !(h.weit && y === hi) ? y : a), h.p[0][0]); h.y += enge(z - h.y, -dt * 60, dt * 60); h.hand = h.y; } if (vor !== h.y) setz(); });
      if (!frage && an < 0 && HEBEL.every((h) => h.sah.every(Boolean)) && !HEBEL.some((h) => h.lahm && h.y > h.p[h.p.length - 1][0] - 30)) { frage = true; const K = Object.fromEntries(Object.entries(RAST).filter(([q]) => !(zwei ? /weit|spiel/ : /fest|halb/).test(q))); frag('Was fällt dir auf?', 2, vier(K, S), S, 'Rote Punkte sind Stellungen, in denen nichts gerastet hat. Und wie schwer ist es gegangen?', () => fertig(o, f), () => { f++; }); }
      return true;
    });
  }

  // ---------- Ölstand mit dem Finger, dann der Magnet ----------
  const STAND = { voll: 'Genau an der Kante', leer: 'Viel zu wenig', ueber: 'Viel zu viel', dick: 'Voll, aber zäh', wasser: 'Voll, aber grau' }, KRUEMEL = { schlamm: 'Feiner Schlamm', spaene: 'Splitter', krumen: 'Kunststoff', pelz: 'Dicker Pelz' };
  function fingerstand(o) {
    const c = o.c, d = werte(o.j), rot = wrangler(c), OEL = { voll: rot ? '#a52a34' : '#a8791f', leer: rot ? '#a52a34' : '#a8791f', ueber: '#a52a34', dick: '#6e5118', wasser: '#a79c8d' }[d.pegel], stand = d.pegel === 'leer' ? 182 : d.pegel === 'ueber' ? 92 : 118; let x = 34, y = 104, nass = 0, tief = 0, f = 0, stufe = 0, lauf0 = d.pegel === 'ueber' ? 1.6 : 0;
    const HAUT = '#d9a77f', wand = `<path fill-rule="evenodd" d="M112 40H296V206H112ZM130 56V192H282V56Z" fill="${ALU}" stroke="${O}" stroke-width="1.700"/><rect x="108" y="88" width="24" height="32" fill="#39434a"/><path d="M112 88H130M112 120H130" stroke="${O}" stroke-width="2"/>`;
    const svg = rahmen('fingerstand', { neu: 1, ...o, text: 'Die Einfüllschraube ist heraus. Schieb den Finger in die Öffnung und biege ihn drinnen nach unten, bis du Öl spürst. Dann wieder heraus damit.' },
      `${grundbild(GRUND)}<rect x="130" y="56" width="152" height="136" fill="#39434a"/><rect x="130" y="${stand}" width="152" height="${192 - stand}" fill="${OEL}"/><path d="M130 ${stand}H282" stroke="#fff" stroke-width="1.600" opacity=".35"/>${wand}<g id="fl"></g><path id="fi" fill="none" stroke="${O}" stroke-width="25" stroke-linecap="round" stroke-linejoin="round"/><path id="fj" fill="none" stroke="${HAUT}" stroke-width="21" stroke-linecap="round" stroke-linejoin="round"/><path id="fo" fill="none" stroke="${OEL}" stroke-width="21" stroke-linecap="round" opacity="0"/><g id="fd"></g>`, PLATZ_UNTEN);
    const mal = () => { const pf = `M-40 104H${f1(Math.min(x, 142))}${x > 142 && y > 108 ? `Q${f1(x)} 104 ${f1(x)} ${f1(y)}` : x > 142 ? `H${f1(x)}` : ''}`; at('#fi', { d: pf }); at('#fj', { d: pf }); at('#fo', { d: x > 142 && y > 108 ? `M${f1(x)} ${f1(Math.max(y - 12, 108))}V${f1(y)}` : `M${f1(x - 12)} 104H${f1(x)}`, opacity: nass ? 1 : 0 }); $('#fd').innerHTML = nass && d.pegel === 'dick' && x < 130 ? L(`M${f1(x)} 112q-3 26 1 48`, OEL, 4) : ''; }; mal();
    const magnet = () => {
      const M = d.magnet, kr = M === 'schlamm' ? `<ellipse cx="150" cy="78" rx="34" ry="9" fill="#59646a"/>${wieder(20, () => disc(rnd(120, 180), rnd(70, 84), 1.8, '#6d787d', 0))}` : M === 'spaene' ? wieder(16, () => { const a = rnd(118, 182), b = rnd(56, 84); return P(`M${f1(a)} ${f1(b)}l${f1(rnd(5, 11))} ${f1(rnd(-5, 5))}l${f1(rnd(-6, -1))} ${f1(rnd(3, 6))}z`, '#eef3f4', .8); }) : M === 'krumen' ? wieder(14, () => { const a = rnd(112, 188), b = rnd(60, 104); return box(a, b, rnd(5, 10), rnd(4, 8), 2, '#e9e4d2'); }) : `<path d="M114 84${wieder(18, (i) => `L${116 + i * 4} ${i % 2 ? 46 + (i % 3) * 5 : 70}`)}L186 84Z" fill="#454f55" stroke="${O}" stroke-width="1"/>`;
      stufe = 2; svg.innerHTML = `${grundbild(GRUND)}${box(118, 82, 64, 34, 4, STAHL)}${box(104, 116, 92, 26, 4, '#8d979b')}${box(120, 142, 60, 40, 3, STAHL)}${L('M122 150H178M122 158H178M122 166H178M122 174H178', O, 1.2, .5)}${kr}${tx(150, 206, 'Ablassschraube mit Magnet', 13, MATT)}`;
      frag('Und was hängt am Magneten?', 2, vier(KRUEMEL, M), M, 'Schlamm ist wie Paste. Splitter glänzen, Kunststoff ist hell und matt, ein Pelz steht in die Höhe.', () => fertig(o, f), () => { f++; });
    };
    finger(svg, { zug: (p, e) => {
      if (vorbei() || stufe) return; if (y < 107) x = enge(x + e[0], 20, 172); if (x > 150) y = enge(y + e[1], 104, Math.min(186, Math.max(stand, 104) + 10)); if (!nass && x > 138 && y >= stand) { nass = tief = 1; Ton.blubb(); sag(stand < 104 ? 'Da steht das Öl schon in der Öffnung. Zieh den Finger wieder heraus.' : 'Da ist Öl. Jetzt den Finger wieder gerade machen und herausziehen.', 'gut'); }
      mal(); if (tief && x < 100) { stufe = 1; frag('Wie steht es um das Öl?', 2, vier(STAND, d.pegel), d.pegel, 'Schau, wo der Spiegel zur Unterkante der Öffnung steht, und welche Farbe am Finger klebt.', () => { magnet(); }, () => { f++; }); }
    } });
    if (lauf0) takt(svg, (dt, t) => { if (vorbei() || stufe) return false; lauf0 -= dt; $('#fl').innerHTML = lauf0 > 0 ? L(`M130 116Q100 116 96 ${f1(130 + Math.sin(t * 20) * 3)}V230`, OEL, 11) : ''; if (Math.random() < .1) Ton.rausch(.2, .3); return lauf0 > 0; });
  }

  // ---------- Stethoskop am Gehäuse ----------
  function gehaeuseohr(o) {
    const c = o.c, a = ACHSE(c), ohr = werte(o.j).ohr, K = .47, X0 = 58, Y0 = 18, ORT = (raeder(c) ? [[64, a.ein], [190, 207], [36, a.vorn], [300, a.hinten]] : [[60, a.ein], [202, 224], [150, a.vorn], [300, a.hinten]]).map(([x, y]) => [X0 + x * K, Y0 + y * K]), da = [0, 0, 0, 0]; let px = 40, py = 196, an = false, f = 0, frage = false;
    const svg = rahmen('gehaeuseohr', { neu: 1, ...o, text: 'Die Räder drehen in der Luft. Zieh den Kopf vom Stethoskop zu den vier Stellen und horch an jeder kurz hinein.' }, `${grundbild(GRUND)}<g transform="translate(${X0} ${Y0}) scale(${K})">${raeder(c) ? V.sgeh() : ''}${V.deckelbild(c)}</g>${ORT.map(([x, y], i) => `<circle id="ov${i}" cx="${f1(x)}" cy="${f1(y)}" r="13" fill="none" stroke="${GELB}" stroke-width="3.500" stroke-dasharray="6 4"/>`).join('')}<path id="ok" fill="none" stroke="${GUMMI}" stroke-width="5"/><g id="oh">${disc(0, 0, 13, STAHL, 1.800)}${disc(0, 0, 7, '#c2cacd', 1)}</g>${pegelbild(170, 188)}`, PLATZ_UNTEN);
    const mal = () => { drehe('#oh', `translate(${f1(px)} ${f1(py)})`); at('#ok', { d: `M-30 214Q${f1(px - 60)} ${f1(py + 60)} ${f1(px)} ${f1(py)}` }); }; mal();
    finger(svg, { ab: ([x, y]) => { an = Math.hypot(x - px, y - py) < 44; }, zug: (p, d) => { if (!an || vorbei()) return; px = enge(px + d[0], 10, 290); py = enge(py + d[1], 10, 208); mal(); }, auf: () => { an = false; } });
    takt(svg, (dt, t) => {
      if (vorbei()) return false; const l = Math.max(...ORT.map(([x, y], i) => ohr[i] / 5 * Math.exp(-(((px - x) ** 2 + (py - y) ** 2) / 900)))); pegel(l > .02 ? l + Math.sin(t * 31) * .05 * l : 0); if (l > .5 && t % .11 < dt) { Ton.tack(.15 + l * .4); if (l > .7) brumm(12); } else if (l > .12 && t % .3 < dt) Ton.wisch();
      if (!frage) { ORT.forEach(([x, y], i) => { if (da[i] < .6 && Math.hypot(px - x, py - y) < 15) { da[i] += dt; if (da[i] >= .6) { Ton.klick(); at(`#ov${i}`, { stroke: GRUEN, 'stroke-dasharray': '' }); } } });
        if (da.every((x) => x >= .6)) { frage = true; const m = Math.max(...ohr), soll = ohr.every((x) => x === m) ? '4' : String(ohr.indexOf(m)); frag('Wo ist es am lautesten?', 2, [['0', 'Am Eingang'], ['1', raeder(c) ? 'Zwischenwelle' : 'An der Kette'], ['2', 'Ausgang vorn'], ['3', 'Ausgang hinten'], ['4', 'Überall gleich']], soll, 'Fahr noch einmal hin und schau auf die Balken.', () => fertig(o, f), () => { f++; }); } }
      return true;
    });
  }

  // ---------- Slalom fahren und horchen ----------
  const WANN = { nie: 'Gar nicht', gerade: 'Nur geradeaus', links: 'Nur links herum', beide: 'In beiden Kurven' };
  function slalomohr(o) {
    const k = werte(o.j).kurve, da = [0, 0, 0], soll = k ? 'beide' : 'nie'; let st = 0, an = false, w = 0, y = 0, f = 0, frage = false;
    const huette = (x, z) => `<g transform="translate(${x} ${z})">${P('M-7 9L0 -9L7 9Z', '#e8742c', 1.200)}<path d="M-4 3H4" stroke="#fff" stroke-width="3"/></g>`, svg = rahmen('slalomohr', { neu: 1, ...o, text: 'Leerer Parkplatz, Schritttempo. Zieh den Finger ganz nach links, ganz nach rechts und halt ihn dazwischen einmal gerade. Horch dabei.' },
      `${grundbild('#5b6260')}<g id="sh">${[-40, 40, 120, 200].map((z, i) => huette(i % 2 ? 92 : 208, z)).join('')}</g><g id="sc">${box(128, 74, 44, 82, 12, '#8d9aa3')}${box(134, 90, 32, 18, 5, '#33454b')}${box(134, 130, 32, 12, 4, '#33454b')}<g id="s0">${box(122, 82, 9, 18, 3, GUMMI)}</g><g id="s1">${box(169, 82, 9, 18, 3, GUMMI)}</g>${box(122, 128, 9, 18, 3, GUMMI)}${box(169, 128, 9, 18, 3, GUMMI)}</g>${pegelbild(174, 8)}${['links', 'gerade', 'rechts'].map((t, i) => `${tx([50, 150, 250][i], 212, t, 13, HELL)}<rect id="sb${i}" x="${[50, 150, 250][i] - 26}" y="192" width="52" height="4" rx="2" fill="#2a3533"/>`).join('')}`, PLATZ_UNTEN);
    finger(svg, { ab: ([x]) => { an = true; st = enge((x - 150) / 95, -1, 1); }, zug: ([x]) => { if (!vorbei()) st = enge((x - 150) / 95, -1, 1); }, auf: () => { an = false; } });
    takt(svg, (dt, t) => {
      if (vorbei()) return false; if (!an && !frage) st -= enge(st, -dt * 2, dt * 2); w += (st * 24 - w) * Math.min(1, dt * 5); y = (y + dt * 52) % 160; drehe('#sh', `rotate(${f1(-w * .5)} 150 115) translate(0 ${f1(y)})`); drehe('#sc', `rotate(${f1(w)} 150 115)`); drehe('#s0', `rotate(${f1(st * 28)} 126 91)`); drehe('#s1', `rotate(${f1(st * 28)} 173 91)`);
      const l = .08 + (k ? enge((Math.abs(st) - .35) / .5, 0, 1) * k / 5 : 0); pegel(l + Math.sin(t * 29) * .04); if (l > .45 && t % .1 < dt) { Ton.tack(.2 + l * .4); brumm(12); }
      const i = st < -.8 ? 0 : st > .8 ? 2 : Math.abs(st) < .2 ? 1 : -1; if (i >= 0 && !frage) { da[i] += dt; at(`#sb${i}`, { fill: da[i] > 1.1 ? GRUEN : GELB }); }
      if (!frage && da.every((x) => x > 1.1)) { frage = true; frag('Wann mahlt es?', 2, Object.entries(WANN), soll, 'Fahr noch eine Runde im Kopf: Wo sind die Balken rot geworden?', () => fertig(o, f), () => { f++; }); }
      return true;
    });
  }

  // ---------- Schalter am Gehäuse: Stange schieben, Stift drücken, ablesen ----------
  function stiftdruck(o) {
    const c = o.c, [a, b] = werte(o.j).schalter, nr = mitte(c), da = [0, 0], soll = a > 900 ? (b > 900 ? 'offen' : b < 1 ? 'gut' : 'schlecht') : 'zu'; let x = 0, f = 0, frage = false, zeigt = a, ruhe = 0;
    const svg = rahmen('stiftdruck', { neu: 1, ...o, text: `Das Messgerät hängt am Schalter. Schieb die Schaltstange mit dem Finger von „${nr ? 'frei' : 'aus'}“ auf „eingelegt“ und wieder zurück und lies beide Male ab.` },
      `${grundbild(GRUND)}${box(20, 96, 200, 104, 8, ALU)}${box(34, 128, 172, 40, 4, '#39434a')}<g id="ts">${lauf(20, 152, 150, 10)}${P('M84 142L96 134H116L128 142Z', '#c9d1d4', 1.300)}</g><g id="tp">${box(100, 104, 8, 28, 2, GOLD)}</g>${box(88, 82, 32, 26, 4, GOLD)}${box(92, 58, 24, 26, 4, NACHT)}<path d="M100 58Q98 26 160 30T226 60M108 58Q110 40 160 42T236 70" fill="none" stroke="${ROT}" stroke-width="2.600"/>${box(216, 36, 76, 96, 8, '#e0a92e')}${box(224, 46, 60, 32, 4, LCD)}${tx(254, 70, '', 19, NACHT, 'middle', 'id="tz" font-weight="700"')}${disc(254, 104, 15, NACHT)}<path d="M254 104l-8 -9" stroke="${HELL}" stroke-width="3"/>${tx(56, 192, nr ? 'frei' : 'aus', 14, HELL)}${tx(178, 192, 'eingelegt', 14, HELL)}<rect id="tq0" x="36" y="172" width="40" height="4" rx="2" fill="#31504a"/><rect id="tq1" x="150" y="172" width="56" height="4" rx="2" fill="#31504a"/>`, PLATZ_UNTEN);
    const mal = () => { drehe('#ts', `translate(${f1(x * 38 - 34)} 0)`); drehe('#tp', `translate(0 ${f1(x > .7 ? 0 : 8 - x * 6)})`); $('#tz').textContent = zeigt > 900 ? 'OL' : `${komma(zeigt)} Ω`; }; mal();
    finger(svg, { zug: (p, d) => { if (vorbei() || frage) return; const vor = x; x = enge(x + d[0] / 90, 0, 1); if ((vor < .96 && x >= .96) || (vor > .04 && x <= .04)) { Ton.klack(); brumm(20); } } });
    takt(svg, (dt) => { if (vorbei()) return false; const s = x >= .96 ? 1 : x <= .04 ? 0 : -1; ruhe = s < 0 ? 0 : ruhe + dt; zeigt = x > .8 ? b : a; mal(); if (s >= 0 && ruhe > .3 && !frage) { da[s] += dt; if (da[s] > .7) at(`#tq${s}`, { fill: GRUEN }); } if (!frage && da[0] > .7 && da[1] > .7) { frage = true; frag('Was sagt das Messgerät?', 2, [['gut', 'Schaltet richtig'], ['offen', 'Schließt nie'], ['zu', 'Öffnet nie'], ['schlecht', 'Kontakt ist schlecht']], soll, 'OL heißt keine Verbindung, unter 1 Ω heißt geschlossen. Was war in welcher Stellung?', () => fertig(o, f), () => { f++; }); } return true; });
  }

  // ---------- Kette zur Seite ziehen ----------
  function kettenhub(o) {
    const h = werte(o.j).haengt, PX = 2.6; let z = 0, an = false, da = 0, tack = 0;
    const svg = rahmen('kettenhub', { neu: 1, ...o, text: 'Fass die Kette in der Mitte und zieh sie nach rechts, bis sie steht. Halt sie dort, dann liest du am Lineal ab.' }, `${grundbild('#39434a')}${balken}${disc(110, 58, 28, '#8d979b')}${disc(110, 58, 9, NACHT)}${disc(110, 170, 28, '#8d979b')}${disc(110, 170, 9, NACHT)}${h > 20 ? L('M84 202q26 11 52 0', '#eef3f4', 3, .9) : ''}<path id="hl" fill="none" stroke="${O}" stroke-width="17"/><path id="hm" fill="none" stroke="#aab4b8" stroke-width="13"/><path id="hn" fill="none" stroke="#59646a" stroke-width="13" stroke-dasharray="3 5"/>${box(142, 100, 142, 26, 3, '#ffe9a6')}${wieder(11, (i) => `<path d="M${142 + i * 5 * PX} 100v${i % 2 ? 7 : 12}" stroke="${O}" stroke-width="1.400"/>${i % 2 ? '' : tx(142 + i * 5 * PX + (i ? 0 : 5), 123, String(i * 5), 11, O)}`)}<circle id="hf" r="16" fill="none" stroke="${GELB}" stroke-width="4"/>${tx(230, 196, '0 mm', 20, HELL, 'middle', 'id="hz" font-weight="700"')}`, '');
    const mal = () => { const s = z * h * PX, d = `M80 58A30 30 0 0 1 140 58Q${f1(140 + s * 2)} 114 140 170A30 30 0 0 1 80 170Z`; ['#hl', '#hm', '#hn'].forEach((q) => at(q, { d })); drehe('#hf', `translate(${f1(140 + s)} 114)`); $('#hz').textContent = `${Math.round(z * h)} mm`; }; mal();
    finger(svg, { ab: ([x, y]) => { an = Math.abs(y - 114) < 60 && x > 84; }, zug: (p, d) => { if (!an || vorbei()) return; const vor = z; z = enge(z + d[0] / (h * PX), 0, 1); if (z >= 1 && vor < 1) { Ton.tack(.4); brumm(25); } mal(); }, auf: () => { an = false; } });
    takt(svg, (dt) => { if (vorbei()) return false; if (!an && z > 0) { z = Math.max(0, z - dt * 4); mal(); } tack += dt; da = z >= 1 ? da + dt : Math.max(0, da - dt); fort(enge(da / .8, 0, 1)); if (da < .8) return true; fertig(o, 0); return false; });
  }

  // ---------- Gleitstücke mit dem Messschieber ----------
  function schuhmass(o) {
    const m = werte(o.j).pads, PX = 21; let g = 6, i = 0, an = false, zu = 0, f = 0;
    const svg = rahmen('schuhmass', { neu: 1, ...o, text: 'Schieb die bewegliche Backe nach links, bis sie das Gleitstück gerade berührt, und lass los.' }, `${grundbild('#5d5348')}${box(-20, 60, 330, 22, 3, STAHL)}${wieder(24, (k) => `<path d="M${92 + k * PX / 2} 60v${k % 2 ? 6 : 11}" stroke="${O}" stroke-width="1"/>`)}${P('M66 60H92V150Q80 150 78 132L66 100Z', STAHL)}<g id="mg">${P(`M92 118H${f1(92 + m * PX)}V146H92Z`, '#e9e4d2')}${m < 2 ? P(`M${f1(92 + m * PX)} 118l-6 0l6 9z`, '#5d5348', 0) : ''}</g><g id="mb">${P('M0 60H60V84H0Z', '#aab4b8')}${P('M0 84V150Q12 150 14 132L26 100V84Z', STAHL)}${box(20, 50, 30, 12, 3, '#59646a')}</g>${tx(212, 128, '', 26, HELL, 'middle', 'id="mz" font-weight="700"')}${tx(212, 152, 'erstes Gleitstück', 14, HELL, 'middle', 'id="mn"')}`, '');
    const mal = () => { drehe('#mb', `translate(${f1(92 + g * PX)} 0)`); $('#mz').textContent = `${komma(g)} mm`; }; mal();
    finger(svg, { ab: () => { an = !vorbei(); zu = 0; }, zug: (p, d) => { if (!an || vorbei()) return; const n = g + d[0] / PX; if (n < m) { zu += m - n; if (zu > 3) { zu = -99; f++; Ton.knarz(); sag('Nicht quetschen, Kunststoff gibt nach. Nur berühren.', 'rot'); } if (g > m) { Ton.klick(); brumm(15); } } g = enge(n, m, 9); mal(); },
      auf: () => { if (!an || vorbei()) return; an = false; if (g > m + .15) return sag('Da ist noch Luft zwischen Backe und Gleitstück.'); if (i++) return fertig(o, f); Ton.klack(); sag('Abgelesen. Und jetzt das auf der anderen Seite.', 'gut'); $('#mn').textContent = 'zweites Gleitstück'; g = 6.5; mal(); } });
  }

  // ---------- Mitteldifferential: drehen, dann wackeln ----------
  function diffdreh(o) {
    const [M, S] = werte(o.j).dreh; let m = 0, w = 0, zieht = false, rutsch = 0, stufe = 0, k = 0, lo = 0, hi = 0, weg = 0;
    const svg = rahmen('diffdreh', { neu: 1, ...o, text: 'Zuerst das Drehmoment: Zieh so lange am Schlüssel, bis sich das Differential gleichmäßig dreht.' }, `${grundbild('#5d5348')}${box(20, 60, 150, 104, 8, LACK)}${rad(14, 112, 24, 66, 3)}<path d="M66 78H146L128 104H84Z" fill="${NACHT}" stroke="${O}" stroke-width="1.200"/><path d="M66 146H146L128 120H84Z" fill="${NACHT}" stroke="${O}" stroke-width="1.200"/><g id="dk">${P('M80 80h52l-13 21h-26z', STAHL, 1.200)}${L('M88 82l5 16M98 82l3 17M108 82v17M118 82l-3 17M126 82l-5 16', O, 1.2, .5)}</g>${P('M80 144h52l-13 -21h-26z', STAHL, 1.200)}${lauf(102, 112, 8, 58)}${lauf(170, 112, 20, 12)}<g id="dh"><path d="M186 104h14v16h-14z" fill="#8d979b" stroke="${O}"/><path d="M193 112L193 34" stroke="${O}" stroke-width="11" stroke-linecap="round"/><path d="M193 112L193 34" stroke="${STAHL}" stroke-width="7" stroke-linecap="round"/></g>${disc(256, 92, 38, '#f4f1e6', 2.400)}${wieder(11, (i) => `<path d="M256 58v7" stroke="${O}" stroke-width="1.400" transform="rotate(${-120 + i * 24} 256 92)"/>`)}<path id="dz" d="M254 98L256 62L258 98Z" fill="${ROT}"/>${disc(256, 92, 4, O)}${tx(256, 152, '0 Nm', 20, HELL, 'middle', 'id="dm" font-weight="700"')}`, `<div id="la" style="display:contents">${reihe(taste('Ziehen'), taste('Notieren', 'gn', 'hell'))}</div>`);
    halten($('#gk'), () => { zieht = true; }, () => { zieht = false; });
    finger(svg, { ab: () => { lo = hi = k; }, zug: (p, d) => { if (vorbei() || !stufe) return; const vor = k; k = enge(k + d[1] / 26, -1, 1); weg += Math.abs(k - vor); if (Math.abs(k) >= 1 && Math.abs(vor) < 1) { S > .1 ? Ton.klong() : Ton.klick(); brumm(S > .1 ? 40 : 12); } drehe('#dk', `rotate(${f1(k * enge(S * 60, 3, 18))} 106 90)`); drehe('#dz', `rotate(${f1(-120 + enge((k + 1) / 2 * S / .4, 0, 1) * 240)} 256 92)`); $('#dm').textContent = `${komma((k + 1) / 2 * S, 2)} mm`; if (weg > 5) $('#gn').classList.remove('hell'); } });
    takt(svg, (dt, t) => { if (vorbei()) return false; if (stufe) return true; m = zieht ? Math.min(M, m + dt * Math.max(9, M)) : Math.max(0, m - dt * 40); if (zieht && m >= M - .01) { rutsch += dt; w += dt * 40; if (t % .25 < dt) Ton.raste(); if (rutsch > .8) $('#gn').classList.remove('hell'); } drehe('#dh', `rotate(${f1(w % 50 - 20 + m)} 193 112)`); drehe('#dz', `rotate(${f1(-120 + m / 20 * 240)} 256 92)`); $('#dm').textContent = `${Math.round(m)} Nm`; return true; });
    $('#gn').onclick = () => { if (vorbei()) return; if (!stufe) { if (rutsch <= .8) { Ton.nein(); return sag('Zieh weiter, bis es sich eine Weile gleichmäßig dreht.', 'rot'); } stufe = 1; Ton.klack(); k = -1; weg = 0; $('#gk').parentElement.innerHTML = taste('Notieren', 'gn', 'hell'); $('#gn').onclick = () => { if (vorbei()) return; if (weg <= 5) { Ton.nein(); return sag('Wackle noch ein paar Mal am kleinen Rad, auf und ab.', 'rot'); } fertig(o, 0); }; sag(`${M} Nm. Jetzt das Spiel: Wackle mit dem Finger am oberen kleinen Rad, auf und ab.`, 'gut'); } };
  }

  // ---------- Fingernagel über den Hals vom Flansch ----------
  function rillennagel(o) {
    const r = werte(o.j).rille; let x = 60, lo = 60, hi = 60, hakt = 0, f = 0, frage = false, an = false, sah = 0;
    const svg = rahmen('rillennagel', { neu: 1, ...o, text: 'Zieh den Fingernagel über den blanken Hals, von links bis ganz nach rechts und wieder zurück.' }, `${grundbild('#5d5348')}${box(228, 30, 26, 160, 4, STAHL)}${disc(241, 52, 6, NACHT)}${disc(241, 168, 6, NACHT)}${lauf(40, 110, 190, 46)}${lauf(-30, 110, 70, 24)}${L('M8 92V128M16 90V130M24 90V130M32 90V130', O, 1.2, .4)}<path d="M50 78H222" stroke="#fff" stroke-width="5" opacity=".5"/>${r ? `<path d="M138 65Q143 110 138 155" fill="none" stroke="#3a4448" stroke-width="5"/><path d="M142.500 65Q147.500 110 142.500 155" fill="none" stroke="#fff" stroke-width="1.600" opacity=".8"/>` : ''}<g id="rn"><path d="M-13 -58Q-14 -14 0 0Q14 -14 13 -58Z" fill="#d9a77f" stroke="${O}" stroke-width="1.800"/><path d="M-8 -16Q0 4 8 -16Q0 -24 -8 -16Z" fill="#f4dcc8" stroke="${O}" stroke-width="1.200"/></g><rect x="50" y="200" width="172" height="5" rx="2.500" fill="#39434a"/><rect id="rb" x="50" y="200" width="0" height="5" rx="2.500" fill="${GRUEN}"/>`, PLATZ_UNTEN);
    const mal = () => { drehe('#rn', `translate(${f1(x)} ${hakt > 0 ? 74 : 70}) rotate(${hakt > 0 ? -9 : 0})`); at('#rb', { x: lo, width: f1(hi - lo) }); }; mal();
    finger(svg, { ab: () => { an = !frage; }, auf: () => { an = false; }, zug: (p, d) => { if (!an || vorbei() || frage) return; if (hakt > 0) { hakt -= Math.abs(d[0]); mal(); if (hakt > 0) return; x += Math.sign(d[0]) * 9; } const vor = x; x = enge(x + d[0], 50, 222); if (r && (vor - 140) * (x - 140) <= 0 && Math.abs(vor - 140) > .5) { x = 140; hakt = 26; sah++; Ton.tack(.6); brumm(35); sag('Tack. Da bleibt der Nagel hängen.', 'rot'); } else if (Math.random() < .12) Ton.wisch(); lo = Math.min(lo, x); hi = Math.max(hi, x); mal(); if (hi > 214 && x < 78) { frage = true; frag('Wie fühlt sich der Hals an?', 2, [['0', 'Überall glatt'], ['1', 'Eine Rille darin']], r ? '1' : '0', 'Ist der Nagel irgendwo hängen geblieben?', () => fertig(o, f), () => { f++; }); } } });
  }

  // ---------- Arbeit: Gehäuse in den Langlöchern schieben, bis der Spalt rundherum gleich ist ----------
  function langloch(o) {
    let x = rnd(12, 20) * (Math.random() < .5 ? -1 : 1), y = rnd(12, 19), stufe = 0, f = 0, zug0 = 0, an = false; const mm = (v) => enge(.3 + v / 14, .1, 2.4), CX = 104, CY = 112;
    const svg = rahmen('langloch', { titel: 'Verteilergetriebe ausrichten', text: 'Der Halter ist locker, das Gehäuse lässt sich schieben. Zieh es mit dem Finger, bis der Spalt an allen vier Stellen gleich breit ist. Dann festziehen.', ...o }, `${grundbild(GRUND)}<g id="gl"></g>${box(206, 30, 90, 144, 8, NACHT)}${['oben', 'rechts', 'unten', 'links'].map((t, i) => `${tx(216, 56 + i * 34, t, 13, MATT, 'start')}${tx(288, 57 + i * 34, '', 16, HELL, 'end', `id="gv${i}" font-weight="700"`)}`).join('')}${tx(251, 196, '', 13, MATT, 'middle', 'id="gw"')}`, reihe(taste('Festziehen')));
    const werteJetzt = () => [mm(-y), mm(x), mm(y), mm(-x)], mal = () => { const w = werteJetzt(); $('#gl').innerHTML = `${disc(CX, CY, 74, '#39434a')}${disc(CX, CY, 62, LACK)}<g transform="translate(${f1(x * .55)} ${f1(y * .55)})"><circle cx="${CX}" cy="${CY}" r="68" fill="none" stroke="${O}" stroke-width="9"/><circle cx="${CX}" cy="${CY}" r="68" fill="none" stroke="#c2cacd" stroke-width="6"/>${[45, 135, 225, 315].map((a) => disc(CX + 68 * Math.cos(a / 57.3), CY + 68 * Math.sin(a / 57.3), 7, STAHL, 1.400)).join('')}</g>${disc(CX, CY, 26, STAHL)}${disc(CX, CY, 9, NACHT)}`; w.forEach((v, i) => { const q = $(`#gv${i}`); q.textContent = komma(v); q.setAttribute('fill', Math.max(...w) - Math.min(...w) < .21 ? GRUEN : HELL); }); $('#gw').textContent = stufe ? 'handfest' : 'Millimeter'; }; mal();
    finger(svg, { ab: () => { an = !vorbei(); }, auf: () => { an = false; }, zug: (p, d) => { if (!an || vorbei()) return; const k = stufe ? .35 : .7; x = enge(x + d[0] * k, -26, 26); y = enge(y + d[1] * k, -26, 26); zug0 += Math.abs(d[0]) + Math.abs(d[1]); if (Math.random() < .05) Ton.knarz(); mal(); } });
    $('#gk').onclick = () => {
      if (vorbei()) return; const w = werteJetzt(); if (Math.max(...w) - Math.min(...w) >= .21) { Ton.nein(); f++; return sag('Noch steht es schief. Schau auf die vier Zahlen.', 'rot'); }
      if (!stufe) { stufe = 1; x += rnd(4, 6) * (Math.random() < .5 ? -1 : 1); y += rnd(-3, 3); Ton.ratsche(); mal(); $('#gk').textContent = 'Ganz festziehen'; return sag('Beim Anziehen hat es sich wieder ein Stück verschoben. Noch einmal nachrücken, dann ganz fest.'); }
      Ton.ratsche(); Ton.klack(); ende(f, o.gut || 'Rundherum gleich, über Kreuz festgezogen.');
    };
  }

  // ---------- Arbeit: Rastkugel in die Bohrung legen, Feder darauf ----------
  function kugelfang(o) {
    const NAME = ['Kugel', 'Feder'], ZX = 214, ZY = 128; let i = 0, x = 52, y = 74, vx = 0, f = 0, an = false, faellt = 0, da = 0;
    const svg = rahmen('kugelfang', { titel: 'Rastkugel einsetzen', text: 'Die Kugel klebt mit etwas Fett am Schraubendreher. Führ sie langsam über das Loch und lass sie hineingleiten. Ruckst du, fällt sie herunter.', ...o }, `${grundbild(GRUND)}${balken}${box(150, ZY, 128, 90, 6, ALU)}${box(ZX - 13, ZY - 2, 26, 62, 3, '#1a1f22')}<g id="kw"></g><path d="M40 178H128L120 206H48Z" fill="#6d5a45" stroke="${O}" stroke-width="1.600"/>${tx(84, 197, 'Teileschale', 12, HELL)}<path id="kl" d="M${ZX} ${ZY - 12}v-22" stroke="${GELB}" stroke-width="3" stroke-dasharray="5 4"/><g id="kt"></g>`, '');
    const ding = () => (i ? L('M-8 -2l16 5l-16 5l16 5l-16 5l16 5l-16 5l16 5', '#dfe5e7', 3.2) : disc(0, 9, 10, STAHL, 1.600) + '<circle cx="-3" cy="6" r="2.600" fill="#fff" opacity=".8"/>');
    const mal = () => { $('#kt').innerHTML = `<g transform="translate(${f1(x)} ${f1(y)})">${faellt ? '' : `<path d="M0 -4L-46 -62" stroke="${O}" stroke-width="9" stroke-linecap="round"/><path d="M0 -4L-46 -62" stroke="${STAHL}" stroke-width="5.500" stroke-linecap="round"/>`}${ding()}</g>`; }; mal();
    finger(svg, { ab: ([a, b]) => { an = !vorbei() && !faellt && Math.hypot(a - x, b - y) < 56; }, auf: () => { an = false; }, zug: (p, d) => { if (!an || vorbei() || faellt) return; vx = Math.max(vx, Math.hypot(d[0], d[1])); x = enge(x + d[0], 20, 286); y = enge(y + d[1], 40, ZY - 10); if (Math.hypot(d[0], d[1]) > 26) { faellt = 1; f++; an = false; Ton.pling(); sag(`Zu ruckartig, die ${NAME[i]} liegt in der Schale. Noch einmal, langsamer.`, 'rot'); } mal(); } });
    takt(svg, (dt) => {
      if (vorbei()) return false; if (faellt) { y += dt * 260; if (y > 176) { faellt = 0; x = 52; y = 74; } mal(); return true; }
      if (Math.abs(x - ZX) < 9 && y > ZY - 26) { da += dt; fort(enge((i + da / .35) / 2, 0, 1)); if (da > .35) { da = 0; Ton.klick(); $('#kw').innerHTML += i ? `<g transform="translate(${ZX} ${ZY + 6})">${ding()}</g>` : `<g transform="translate(${ZX} ${ZY + 40})">${ding()}</g>`; if (i++) { ende(f, o.gut || 'Kugel, Feder, Schraube. Der Hebel rastet hörbar.'); return false; } an = false; x = 52; y = 60; sag('Drin. Jetzt die Feder obendrauf.', 'gut'); mal(); } } else da = 0;
      return true;
    });
  }

  // ---------- Arbeit: Gehäusehälften drehen, bis Körnerpunkt neben Körnerpunkt steht ----------
  function koernerpunkt(o) {
    const CX = 150, CY = 112; let w = 60 * (1 + Math.floor(Math.random() * 5)) + rnd(-14, 14), f = 0;
    const svg = rahmen('koernerpunkt', { titel: 'Hälften zusammensetzen', text: 'Dreh die vordere Hälfte im Kreis. Sechs Löcher passen immer, aber nur in einer Stellung stehen die zwei Körnerpunkte nebeneinander.', ...o }, `${grundbild('#5d5348')}${disc(CX, CY, 92, LACK)}${wieder(6, (k) => disc(CX + 78 * Math.cos((k * 60 - 90) / 57.3), CY + 78 * Math.sin((k * 60 - 90) / 57.3), 8, '#0f1416', 1.200))}${disc(CX + 88 * Math.cos(-60 / 57.3), CY + 88 * Math.sin(-60 / 57.3), 3.6, GELB, 1)}<g id="kh">${disc(CX, CY, 70, STAHL)}${ring(CX, CY, 46, 1.6, 'rgba(0,0,0,.3)')}${disc(CX, CY, 22, NACHT)}${wieder(6, (k) => { const a = (k * 60 - 90) / 57.3; return P(`M${f1(CX + 60 * Math.cos(a - .2))} ${f1(CY + 60 * Math.sin(a - .2))}L${f1(CX + 90 * Math.cos(a - .11))} ${f1(CY + 90 * Math.sin(a - .11))}L${f1(CX + 90 * Math.cos(a + .11))} ${f1(CY + 90 * Math.sin(a + .11))}L${f1(CX + 60 * Math.cos(a + .2))} ${f1(CY + 60 * Math.sin(a + .2))}Z`, '#aab4b8', 1.200) + disc(CX + 78 * Math.cos(a), CY + 78 * Math.sin(a), 5, '#0f1416', 1); })}${disc(CX + 63 * Math.cos(-60 / 57.3), CY + 63 * Math.sin(-60 / 57.3), 3.6, GELB, 1)}</g>`, reihe(taste('Verschrauben')));
    const setz = () => drehe('#kh', `rotate(${f1(w)} ${CX} ${CY})`), dr = kreisen((g) => { w += g; if (Math.random() < .1) Ton.raste(); setz(); }); setz();
    finger(svg, { ab: dr.ab, zug: (p) => { if (!vorbei()) dr.zug(p); }, auf: () => { const z = Math.round(w / 60) * 60; if (!vorbei() && Math.abs(z - w) < 14) { w = z; Ton.klick(); setz(); } } });
    $('#gk').onclick = () => { if (vorbei()) return; const z = Math.round(w / 60) * 60; if (Math.abs(w - z) > 6) { Ton.nein(); return sag('So stehen die Löcher nicht übereinander. Dreh noch ein Stück.'); } if (((z % 360) + 360) % 360) { f++; Ton.nein(); return sag('Es ginge, aber dann schlägt es bei jeder Umdrehung. Such die zwei gelben Punkte.', 'rot'); } Ton.ratsche(); ende(f, o.gut || 'Punkt neben Punkt. So läuft es rund.'); };
  }

  // ---------- Arbeit: Dichtring mit Beilage einen Millimeter versetzen ----------
  function ringtiefe(o) {
    let x = rnd(-3, 3), f = 0; const PX = 22, RX = 168;
    const svg = rahmen('ringtiefe', { titel: 'Beilage unterlegen', text: 'Zieh den Ring nach links oder rechts, bis seine Lippe neben der Rille auf blankem Metall steht. Ganz außen hält er nicht mehr im Gehäuse.', ...o }, `${grundbild(GRUND)}${P('M60 30H196V74H60Z', ALU)}${L('M196 74V30', O, 2)}${lauf(20, 172, 270, 48)}<path d="M${RX} 124v96" stroke="#2a3034" stroke-width="7"/><path d="M${RX + 4.5} 124v96" stroke="#fff" stroke-width="1.600" opacity=".7"/>${tx(RX + 6, 214, 'Rille', 13, NACHT, 'start')}<g id="qr"></g>${tx(86, 22, 'Gehäuse', 13, HELL)}${tx(250, 100, '', 17, HELL, 'middle', 'id="qz" font-weight="700"')}`, reihe(taste('Einschlagen')));
    const mal = () => { const a = RX - 26 + x * PX; $('#qr').innerHTML = `${box(a - 12, 76, 44, 12, 2, '#59646a')}${box(a - 12, 76, 10, 34, 2, '#59646a')}${P(`M${f1(a - 2)} 88H${f1(a + 24)}L${f1(a + 29)} 122L${f1(a + 23)} 122L${f1(a + 12)} 100H${f1(a - 2)}Z`, NACHT)}${disc(a + 18, 100, 4, '#c9d1d4', 1)}${x > .2 ? box(a - 12 - x * PX, 76, x * PX, 34, 1, GOLD) : ''}`; $('#qz').textContent = `${x < 0 ? '−' : '+'}${komma(Math.abs(x))} mm`; }; mal();
    finger(svg, { zug: (p, d) => { if (vorbei()) return; x = enge(x + d[0] / PX * .6, -1.2, 3); if (Math.random() < .08) Ton.wisch(); mal(); } });
    $('#gk').onclick = () => { if (vorbei()) return; if (x < .6) { f++; Ton.nein(); return sag(x < -.5 ? 'Tiefer geht es nicht, dort steht er am Lager an.' : 'So läuft die Lippe wieder genau in der Rille.', 'rot'); } if (x > 1.5) { f++; Ton.nein(); return sag('Zu weit außen, da hält ihn das Gehäuse nicht mehr.', 'rot'); } Ton.hieb(); Ton.klack(); ende(f, o.gut || 'Ein Millimeter Beilage, und die Lippe läuft auf blankem Metall.'); };
  }
  Object.assign(Griff, { zitterstufen, spaltlehre, halterheben, kurzbiegen, rastfuehlen, fingerstand, gehaeuseohr, slalomohr, stiftdruck, kettenhub, schuhmass, diffdreh, rillennagel, langloch, kugelfang, koernerpunkt, ringtiefe });

  // ---------- Welches Teil bekommt welches Spiel? ----------
  const { eintreiben, abziehen } = window.GRIFFTEILE;
  const LL = ['langloch', {}];
  /** Kette und Welle zugleich: links das obere Rad, rechts das untere */
  const kettenpaar = (l, r) => { const a = 40 + l * 9, b = 40 + r * 9; return `${grundbild('#5d5348')}${box(20, 128, 260, 80, 8, '#39434a')}${lauf(66, 160, 14, 44)}${lauf(222, 160, 14, 44)}<path d="M58 ${a}L242 ${b}" stroke="${O}" stroke-width="42" stroke-linecap="round"/><path d="M58 ${a}L242 ${b}" stroke="#8d979b" stroke-width="37" stroke-linecap="round"/><path d="M58 ${a}L242 ${b}" stroke="#59646a" stroke-width="37" stroke-dasharray="3 8"/>${box(48, a - 14, 26, 28, 3, STAHL)}${box(228, b - 14, 26, 28, 3, STAHL)}`; };
  /** Die elastische Kupplung von vorn, rundherum eine Schelle mit Schraube */
  Griff.PRESSEN.gummischelle = {
    bild: () => `${grundbild(GRUND)}<g id="pr"></g><g id="ps">${box(118, 6, 40, 20, 3, '#8d979b')}<g id="ph">${box(156, 9, 26, 14, 2, STAHL)}${L('M169 10V22', O, 2)}</g></g>`,
    mal: (p, v) => { const r = 78 - p * 7; $('#pr').innerHTML = `${disc(138, 112, r, GUMMI, 2)}${wieder(6, (i) => { const a = (i * 60 - 60) / 57.3, x = 138 + (r - 25) * Math.cos(a), y = 112 + (r - 25) * Math.sin(a); return `${disc(x, y, 12, '#59646a', 1.200)}${disc(x, y, 7, '#0f1416', 0)}`; })}${disc(138, 112, 22, GRUND, 1.400)}<circle cx="138" cy="112" r="${f1(r + 4)}" fill="none" stroke="${O}" stroke-width="12"/><circle cx="138" cy="112" r="${f1(r + 4)}" fill="none" stroke="#c2cacd" stroke-width="9"/><circle cx="138" cy="112" r="${f1(r + 4)}" fill="none" stroke="#59646a" stroke-width="5" stroke-dasharray="2 7"/>`; drehe('#ps', `translate(0 ${f1(p * 7)})`); drehe('#ph', `translate(0 16) scale(1 ${f1(Math.cos(p * 40 + v))}) translate(0 -16)`); },
  };
  const verstemmt = (x, y) => ['hammer', { punkt: [x, y], schlaege: 2, titel: 'Mutter verstemmen', text: 'Die Mutter ist fest. Jetzt den Bund mit dem Dorn in die Nut der Welle schlagen, damit sie sich nie mehr löst. Halten hebt, loslassen schlägt zu.', fest: 'Zu fest! Der Bund reißt ein.', gut: 'Der Bund liegt in der Nut.' }];
  const fett = (x, y, r, o) => ['wisch', { feld: [x, y, r], n: 24, farbe: ['#8a5a36', '#a5673c', '#6e3b1e'], ...o }];
  Object.assign(GRIFFPLAN, {
    'vtg.deckel': { vor: (j, c) => ['naht', { stil: 'dicht', pfad: `${raeder(c) ? 'M64 46H296V370H64Z' : 'M56 68H306V194H260V350H146V194H56Z'}`, titel: 'Dichtmasse auftragen', text: 'Eine dünne, gleichmäßige Raupe rund um den ganzen Rand, innen an den Schraubenlöchern vorbei. Beginn am gelben Punkt.', gut: 'Eine Raupe ohne Lücke.' }] },
    'vtg.rasten': { statt: ['kugelfang', {}] },
    'vtg.kette': { raus: ['gleich', { bild: (l, r) => kettenpaar(7 - l, 7 - r), tasten: ['Oben heben', 'Unten heben'], titel: 'Kette herausheben', text: 'Beide Räder müssen gleichzeitig herauf, sonst verkantet die Kette. Heb abwechselnd oben und unten.', schief: 'Schief! So klemmt sie auf der Welle.', gut: 'Kette und Welle sind frei.' }], statt: ['gleich', { bild: kettenpaar, tasten: ['Oben senken', 'Unten senken'], titel: 'Kette einsetzen', text: 'Kette und beide Räder gehen nur gemeinsam hinein. Senk abwechselnd oben und unten, immer ein kleines Stück.', schief: 'Schief! So klemmt sie auf der Welle.', gut: 'Beide Räder sitzen auf ihren Keilen.' }] },
    'vtg.eingang': { nach: verstemmt(302, 112) }, 'vtg.zwischen': { statt: ['passen', { punkte: [[105, 207], [284, 207]], titel: 'Zwischenwelle einsetzen', text: 'Zwei schräge Zahnräder müssen zugleich in ihre Gegenräder finden. Halt sie ruhig über den Lagersitzen, bis sie einrasten.', gut: 'Zahn in Zahn. Mit einem Finger dreht sich alles.' }], nach: verstemmt(302, 207) },
    'vtg.hwelle': { statt: ['passen', { punkte: [[130, 132], [300, 132]], titel: 'Welle einschieben', text: 'Vorn muss sie in den Planetensatz, hinten ins Lager. Halt sie ruhig, bis beides sitzt.', gut: 'Sitzt vorn und hinten.' }] },
    'vtg.planet': { statt: ['sechssteck', { titel: 'Planetensatz einsetzen', text: 'Dreh ihn mit dem Finger im Kreis, bis seine Ecken genau so stehen wie die im Gehäuse. Dann rutscht er hinein.' }] },
    'vtg.lager': { raus: abziehen, statt: ['druck', { bild: 'presse', rein: 1, titel: 'Lager aufpressen', text: 'Die Presse drückt nur auf den Innenring. Halt den Druck im grünen Feld, bis das Lager am Bund ansteht.', fest: 'Zu schnell! Schief angesetzt frisst sich der Ring in die Welle.', gut: 'Alle Lager sitzen am Bund.' }] },
    'vtg.diff': { tun: ['koernerpunkt', {}] },
    'vtg.muffe': { tun: ['wisch', { feld: [150, 108, 62], n: 40, farbe: ['#dfe5e7', '#c9d1d4', '#aab4b8'], bild: () => `${grundbild('#5d5348')}${disc(150, 108, 84, STAHL)}${wieder(24, (i) => { const a = i * 15 / 57.3; return P(`M${f1(150 + 60 * Math.cos(a - .07))} ${f1(108 + 60 * Math.sin(a - .07))}L${f1(150 + 48 * Math.cos(a - .05))} ${f1(108 + 48 * Math.sin(a - .05))}L${f1(150 + 48 * Math.cos(a + .05))} ${f1(108 + 48 * Math.sin(a + .05))}L${f1(150 + 60 * Math.cos(a + .07))} ${f1(108 + 60 * Math.sin(a + .07))}Z`, '#8d979b', 1); })}${disc(150, 108, 44, '#5d5348')}`, titel: 'Grat abfeilen', text: 'An jedem Zahn steht eine scharfe Kante. Fahr mit der kleinen Feile rundherum, bis nirgends mehr etwas glänzt.', gut: 'Jede Kante gebrochen. Der Finger rutscht darüber, ohne zu haken.' }] },
    'vtg.hebel': { tun: [fett(187, 33, 58, { feld: [187, 33, 58, 0, .22], titel: 'Achse blank machen', text: 'Der Rost sitzt genau dort, wo sich der vordere Hebel drehen soll. Schrubb die Achse, bis sie glänzt.', gut: 'Blank. Jetzt kommt Fett in die Buchsen.' }), ['fettpresse', {}]] },
    'vtg.luft': { tun: (j, c) => fett(PLATZ(c).luft[0], PLATZ(c).luft[1] - 6, 16, { farbe: ['#6b5138', '#8a6a48', '#4b3a28'], titel: 'Entlüfter frei machen', text: 'Hol den Schlamm aus der Kappe und aus dem Röhrchen, dann einmal durchblasen.', gut: 'Man bläst hindurch, und es zischt.' }) },
    'vtg.stecker': { tun: (j, c) => fett(PLATZ(c).stecker[0], PLATZ(c).stecker[1], 18, { farbe: ['#58a58a', '#79c0a4', '#3f8a6e'], titel: 'Kontakte putzen', text: 'Rubbel den grünen Belag von allen Stiften. Darunter kommt wieder blankes Metall.', gut: 'Alle Stifte glänzen.' }) },
    'vtg.vring': { raus: abziehen, statt: eintreiben, tun: ['ringtiefe', {}] }, 'vtg.hring': { raus: abziehen, statt: eintreiben },
    'vtg.oring': { statt: ['folge', { titel: 'O-Ring einlegen', text: 'Ein Ring um 4 Euro, und an ihm hängt das ganze Gehäuse. Tipp die Schritte in der richtigen Reihenfolge an.', gut: 'Er sitzt rundherum in der Nut.', schritte: ['Nut auswischen', 'Ring mit ATF+4 benetzen', 'Ring in die Nut drücken', 'Saugrohr gerade daraufstecken'], nein: ['', 'Trocken reißt er beim Einschieben ein.', 'So bleibt er am Rohr hängen und fällt heraus.', 'Erst muss der Ring drin sein.'] }] },
    'strang.vtg': { ...GRIFFPLAN['strang.vtg'], nach: (j, c) => (mitte(c) ? LL : null), tun: LL },
    'strang.gummik': { ...GRIFFPLAN['strang.gummik'], raus: ['druck', { bild: 'gummischelle', titel: 'Schelle um den Gummi spannen', text: 'Eine breite Schelle drückt den Gummi zusammen, dann gehen die Schrauben ohne Zug heraus. Halt den Druck im grünen Feld.', fest: 'Zu fest! Die Schelle schneidet in den Gummi.', taste: 'Schelle spannen', gut: 'Die Schrauben lassen sich mit der Hand herausziehen.' }] },
    'strang.zwelle': { ...GRIFFPLAN['strang.zwelle'], tun: ['flanschpaar', { rein: 1 }] },
    'strang.vgest': { ...GRIFFPLAN['strang.vgest'], tun: (j, c) => ['folge', { titel: 'Gestänge einstellen', text: 'Oben und unten muss dieselbe Stellung eingelegt sein, erst dann wird geklemmt. Tipp die Schritte in der richtigen Reihenfolge an.', gut: 'Alle vier Stellungen rasten, oben wie unten.', schritte: ['Klemme an der Stange lösen', `Oben den Hebel auf ${zahnrad(c) ? 'G' : '4L'} stellen`, `Unten von Hand ${zahnrad(c) ? 'G' : '4L'} einlegen`, 'Klemme festziehen, einmal durchschalten'], nein: ['', 'Solange die Klemme hält, zieht der Hebel unten mit.', 'Zuerst oben, damit du weißt, wohin es soll.', 'Geklemmt wird erst, wenn beide Seiten stimmen.'] }] },
  });
})();
