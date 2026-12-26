/* Handspiele zum Doppelkupplungsgetriebe. Bilder und Teile stehen in dsg.js, Prüfungen und Fehler in dsgfaelle.js.
   Prüfungen: gangrupf (jeder Gang unter Last), schlupfkurve (Schlupf beider Kupplungen), greifpunkt (Hauptdruck, Greifpunkte), tropfstand (Ölstand bei 35 bis 45 Grad), oeltropfen (Farbe und Abrieb), tempvergleich (Tester gegen Thermometer),
              hebelanzeige (Wählhebel gegen Tacho), stiftblick (Papiertuch im Stecker), steckermess (Spannung am Stecker), glockenohr (Glocke abhören).
   Arbeit:    dsgfuellen (von unten befüllen), grundlernen (Grundeinstellung), ringmessen, ringstaffel, paketheben, filterkipp, ventilspuel, bajonett. Welches Teil welches Spiel bekommt, steht am Ende in DSGPLAN. */
(() => {
  const { enge, brumm, takt, finger, halten, kreisen, rahmen, vorbei, sag, tx, taste, reihe, at, balken, fort, grundbild } = Griff, { box, disc, ring, P, L, hose, rays } = Zeichne;
  const { $, O, GELB, GRUEN, ROT, HELL, STAHL, GUSS, LOCH, rnd, f1, komma, zeig, wahl, waehlt, falsch } = Griff.helfer, { hat, werte } = Dsg;
  const GRUND = '#4d5654', SCHIRM = '#10211c', GITTER = '#24443a', MATT = '#9fb3a6', KUNST = '#2a3034', ALU = '#aeb8bb', LEICHT = '#58b368', OEL = '#d99a2b', GOLD = '#c9a24a', BLAU = '#4f7fa8', BRAUNROT = '#b5573f';
  const ende = (f, t) => Griff.schluss(Math.min(3, f), t), wieder = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join(''), RAD = Math.PI / 180, drehe = (q, transform) => at(q, { transform });
  /** Am Schluss einer Prüfung steht genau das, was auch im Prüfbericht steht */
  const fertig = (o, f) => ende(f, PROBEN[o.pid].befund(werte(o.j), o.c));
  const spalten = (n, l) => wahl(l).replace('gangwahl"', `gangwahl" style="grid-template-columns:repeat(${n},1fr);grid-auto-flow:row"`), PLATZ = '<div id="la" style="display:contents"></div>';
  const knoepfe = () => [...document.querySelectorAll('.gangwahl [data-r]')], faerbe = (a, unter) => knoepfe().forEach((b) => { if (unter.includes(b.dataset.r)) b.className = `knopf ${b.dataset.r === a ? 'gelb' : 'hell'}`; });
  /** Eine Frage stellen und erst weitergehen, wenn die Antwort stimmt */
  const frag = (text, n, liste, soll, tipp, weiter, zaehl) => { sag(text, 'gut'); $('#la').innerHTML = spalten(n, liste); waehlt((q) => { if (vorbei()) return; if (q !== soll) { zaehl(); return falsch(tipp); } Ton.klack(); weiter(); }); };
  const pol = ([x, y], r, w) => [x + r * Math.cos(w * RAD), y + r * Math.sin(w * RAD)], zwei = (p) => p.map(f1).join(' '), linie = (id, farbe, b = 3) => `<path id="${id}" d="" fill="none" stroke="${farbe}" stroke-width="${b}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const setze = (spur, x, y) => `${spur}${spur ? 'L' : 'M'}${f1(x)} ${f1(y)}`;

  // ---------- Jeden Gang einzeln unter Last ----------
  function gangrupf(o) {
    const d = werte(o.j), G = ['1.', '2.', '3.', '4.', '5.', '6.', 'R'], DAUER = 1.4, S = G.map(() => ({ t: 0, d: '' })), y = (i) => 46 + i * 25; let f = 0, ton = 0;
    const ruckt = (i) => d.rupft === 'alle' || d.rupft === (i === 6 || i % 2 ? 'k2' : 'k1');
    rahmen('gangrupf', { neu: 1, ...o, text: 'Halt einen Gang gedrückt, dann gibst du in ihm Vollgas. Seine Linie zeigt, wie er anzieht. Fahr in jedem Gang bis ans Ende der Linie.' },
      `${grundbild(KUNST)}${box(4, 20, 292, 197, 8, SCHIRM)}${G.map((g, i) => L(`M44 ${y(i) + 7}H288`, GITTER, 1.4) + tx(22, y(i) + 7, g, 18, MATT, 'middle', `id="gn${i}"`) + linie(`gz${i}`, LEICHT, 2.8)).join('')}`, `<div id="la" style="display:contents">${spalten(4, G.map((g, i) => [`g${i}`, g]))}</div>`);
    const zieh = (i, dt) => {
      const q = S[i]; if (vorbei() || q.t >= DAUER) return; q.t = Math.min(DAUER, q.t + dt); ton += dt;
      const los = d.rupft === 'legen' && (i === 0 || i === 6) && q.t < .16 ? -9 * Math.sin(q.t / .16 * Math.PI) : 0, ruck = ruckt(i) ? Math.sin(q.t * 38) * 6.5 * Math.min(1, q.t * 5) * (1 - q.t / DAUER * .3) : Math.sin(q.t * 9) * .5;
      q.d = setze(q.d, 46 + q.t / DAUER * 240, y(i) + 6 - 9 * (1 - Math.exp(-q.t * 6)) + ruck + los); at(`#gz${i}`, { d: q.d, stroke: ruckt(i) || los ? GELB : LEICHT });
      if (ton > .09) { ton = 0; if (ruckt(i) || los) { Ton.knarz(); brumm(12); } else Ton.surr(); }
      if (q.t < DAUER) return; Ton.tack(.5); at(`#gn${i}`, { fill: HELL }); if (S.every((s) => s.t >= DAUER)) setTimeout(() => { if (!vorbei()) fragen(); }, 250); else sag(`${7 - S.filter((s) => s.t >= DAUER).length} Gänge fehlen noch.`);
    };
    knoepfe().forEach((b) => halten([b], (dt) => zieh(Number(b.dataset.r.slice(1)), dt), () => {}));
    const fragen = () => frag('Und in welchen Gängen ruckt er?', 2, [['', 'In keinem'], ['alle', 'In allen'], ['k1', '1., 3. und 5.'], ['k2', '2., 4., 6. und R'], ['legen', 'Nur beim Einlegen']], d.rupft, 'Schau dir die Linien noch einmal der Reihe nach an. Zacken heißt Rucken.', () => fertig(o, f), () => { f++; });
  }

  // ---------- Schlupf beider Kupplungen ----------
  function schlupfkurve(o) {
    const d = werte(o.j), S = { a: { v: d.schlupf[0], voll: 0, da: 0 }, b: { v: d.schlupf[1], voll: 0, da: 0 } }, DAUER = 4, x0 = 46, y0 = 170, H = 134, FARBE = { a: '#7fb2dd', b: GELB }; let a = 'a', gas = 0, an = false, t = 0, spur = '', frage = false, f = 0;
    const Y = (n) => y0 - enge(n, 0, 200) / 200 * H, X = (s) => x0 + s / DAUER * 246;
    const svg = rahmen('schlupfkurve', { neu: 1, ...o, text: 'Im 3. Gang arbeitet Kupplung 1, im 4. Gang Kupplung 2. Bleib in jedem Gang auf dem Gas, bis unten Vollgas steht und die Linie sich beruhigt hat.' },
      `${grundbild(KUNST)}${box(4, 20, 292, 197, 8, SCHIRM)}${[[0, GITTER], [30, LEICHT], [80, ROT], [200, GITTER]].map(([n, farbe]) => L(`M${x0} ${f1(Y(n))}H292`, farbe, 1.4, n === 30 || n === 80 ? .8 : 1) + tx(x0 - 6, Y(n) + 5, String(n), 14, MATT, 'end')).join('')}${tx(288, 52, 'Umdrehungen Schlupf', 14, MATT, 'end')}${linie('dsa', FARBE.a)}${linie('dsb', FARBE.b)}${box(x0, 184, 246, 20, 4, '#0a1512')}<rect id="sg" x="${x0 + 2}" y="186" width="0" height="16" rx="3" fill="${LEICHT}"/>${tx(x0 - 6, 200, 'Gas', 14, MATT, 'end')}${tx(x0 + 123, 199, '', 14, HELL, 'middle', 'id="sv"')}`,
      `<div id="lg" style="display:contents">${spalten(2, [['a', '3. Gang<small>Kupplung 1</small>'], ['b', '4. Gang<small>Kupplung 2</small>']])}${taste('Halten: Gas geben')}</div>${PLATZ}`);
    faerbe(a, 'ab'); waehlt((q) => { if (vorbei() || frage || an) return; if (q === a) return; a = q; t = 0; spur = ''; gas = 0; Ton.klack(); faerbe(a, 'ab'); if (!S[a].da) sag('Und wieder Vollgas, bis sich die Linie beruhigt hat.'); });
    halten([$('#gk')], () => { an = !frage; }, () => { an = false; });
    const KLASSE = (n) => (n < 30 ? 'gut' : n < 81 ? 'viel' : 'durch'), fragen = (k) => frag(`Kupplung ${k === 'a' ? 1 : 2}, unter Vollgas:`, 3, [['gut', 'Hält<small>unter 30</small>'], ['viel', 'Zu viel<small>30 bis 80</small>'], ['durch', 'Rutscht<small>über 80</small>']], KLASSE(S[k].v), 'Es zählt nur der Teil, in dem unten Vollgas gestanden ist.', () => (k === 'a' ? fragen('b') : fertig(o, f)), () => { f++; });
    takt(svg, (dt) => {
      if (vorbei()) return false; if (frage) return true; gas = enge(gas + (an ? .85 : -1.8) * dt, 0, 1); at('#sg', { width: f1(gas * 242), fill: gas > .9 ? GELB : LEICHT }); zeig('sv', gas > .9 ? 'Vollgas' : gas > .02 ? `${Math.round(gas * 100)} %` : '', gas > .5 ? O : HELL);
      if (!an || S[a].da) return true; t += dt; const n = 5 * gas + (S[a].v - 5) * gas * gas * gas + Math.sin(t * 17) * 1.6; spur = setze(spur, X(t), Y(n)); at(`#ds${a}`, { d: spur }); if (Math.random() < dt * 9) Ton.surr(); if (gas > .9) S[a].voll += dt;
      if (S[a].voll > 1.1) { S[a].da = 1; Ton.pling(); an = false; if (S.a.da && S.b.da) { frage = true; $('#lg').innerHTML = ''; fragen('a'); } else sag('Aufgezeichnet. Jetzt der andere Gang.', 'gut'); return true; }
      if (t >= DAUER) { t = 0; spur = ''; S[a].voll = 0; sag('Die Straße ist aus, bevor es Vollgas war. Noch einmal, und bleib drauf.'); } return true;
    });
  }

  // ---------- Hauptdruck und Greifpunkte ----------
  function greifpunkt(o) {
    const d = werte(o.j), PUNKT = [d.greift[0] || 2.1, d.greift[1] || 2.2], kein = d.druck < 1, da = [0, 0], y0 = 186; let i = 0, p = 0, an = false, t = 0, leer = 0, frage = false, f = 0, dreh = 820, ton = 0;
    const X = (b) => 24 + b / 5 * 176, art = kein ? 'null' : d.druck < 6 ? 'wenig' : !d.greift[0] ? 'nie' : d.greift[0] < 1.5 || d.greift[0] > 3 ? 'k1' : d.greift[1] < 1.5 || d.greift[1] > 3 ? 'k2' : 'gut';
    const svg = rahmen('greifpunkt', { neu: 1, ...o, text: 'Fuß auf die Bremse, Stufe D. Steigere den Druck auf die Kupplung und lass los, sobald sie zu ziehen anfängt. Du merkst es daran, dass die Drehzahl in die Knie geht.' },
      `${grundbild(KUNST)}${box(4, 20, 292, 197, 8, SCHIRM)}${tx(24, 46, 'Hauptdruck', 15, MATT, 'start')}${tx(200, 46, '', 18, HELL, 'end', 'id="gh"')}${box(24, 54, 176, 14, 4, '#0a1512')}<rect id="gb1" x="26" y="56" width="0" height="10" rx="3" fill="${LEICHT}"/>${L('M112 50V72', HELL, 2)}${tx(112, 86, '6', 13, MATT)}
      ${tx(24, 118, 'Druck auf Kupplung 1', 15, HELL, 'start', 'id="gt1"')}${tx(200, 118, '', 18, HELL, 'end', 'id="gp"')}${box(24, 126, 176, 14, 4, '#0a1512')}<rect id="gb2" x="26" y="128" width="0" height="10" rx="3" fill="${GELB}"/>${[0, 1, 2, 3, 4, 5].map((n) => tx(X(n), 157, String(n), 13, MATT)).join('')}<g id="gm"></g>${tx(24, y0, 'gelernt:', 15, MATT, 'start')}${tx(24, y0 + 20, '', 16, HELL, 'start', 'id="gl"')}
      ${disc(248, 92, 40, '#0a1512')}${ring(248, 92, 36, 2, MATT)}${[-120, -60, 0, 60, 120].map((w) => L(`M${zwei(pol([248, 92], 36, w - 90))}L${zwei(pol([248, 92], 29, w - 90))}`, MATT, 2)).join('')}<g id="gz">${L('M248 92V62', ROT, 3.4)}</g>${disc(248, 92, 5, HELL, 1)}${tx(248, 122, '820', 15, HELL, 'middle', 'id="gd"')}${tx(248, 152, 'Drehzahl', 14, MATT)}`,
      `<div id="lg" style="display:contents">${taste('Halten: Druck auf Kupplung 1')}</div>${PLATZ}`);
    const kurz = (n) => `${komma(n, 1)} bar`; zeig('gh', kurz(d.druck)); at('#gb1', { width: f1(enge(d.druck / 12, 0, 1) * 172), fill: d.druck < 6 ? ROT : LEICHT });
    if (d.stumm) { $('#lg').innerHTML = ''; zeig('gh', '– –'); at('#gb1', { width: 0 }); }
    const marke = () => { $('#gm').innerHTML = da.map((v, k) => (v ? L(`M${f1(X(v))} 122V144`, k ? HELL : '#7fb2dd', 3.4) : '')).join(''); };
    const fragen = () => { frage = true; $('#lg').innerHTML = ''; zeig('gl', kein ? 'nichts messbar' : d.greift.map((g, k) => `K${k + 1} ${g ? kurz(g) : '– –'}`).join('    ')); frag('Was sagen dir die Werte?', 2, [['gut', 'Passt alles'], ['null', 'Gar kein Druck'], ['wenig', 'Zu wenig Druck'], ['nie', 'Nichts gelernt'], ['k1', 'Kupplung 1 falsch'], ['k2', 'Kupplung 2 falsch']], art, 'Hauptdruck mindestens 6 bar, beide Greifpunkte zwischen 1,5 und 3 bar. Schau noch einmal hin.', () => fertig(o, f), () => { f++; }); };
    const los = () => {
      if (!an || frage) return; an = false; if (kein) return; const v = p - PUNKT[i];
      if (v < .04) return sag('Noch zieht sie nicht, die Drehzahl steht. Steigere weiter.'); if (v > .42) { f++; brumm(60); Ton.klong(); return sag('Zu weit! Er macht einen Satz gegen die Bremse. Noch einmal, und lass früher los.', 'rot'); }
      da[i] = PUNKT[i]; marke(); Ton.pling(); if (i) return fragen(); i = 1; zeig('gt1', 'Druck auf Kupplung 2'); $('#gk').textContent = 'Halten: Druck auf Kupplung 2'; sag(`Gefunden: ${kurz(PUNKT[0])}. Jetzt die andere.`, 'gut');
    };
    if (!d.stumm) halten([$('#gk')], () => { an = !frage; }, los);
    takt(svg, (dt) => {
      if (vorbei()) return false; t += dt; if (d.stumm) { sag('Der Tester sucht das Getriebe …'); if (t < 1.8) return true; fertig(o, f); return false; } if (frage) return true;
      p = kein ? 0 : enge(p + (an ? .75 : -4) * dt, 0, 5); if (an && kein) { leer += dt; if (leer > 1.4) { sag(''); fragen(); return true; } } const z = 820 - Math.max(0, p - PUNKT[i]) * 420; dreh += (z - dreh) * Math.min(1, dt * 12); ton += dt; if (an && ton > .12) { ton = 0; Ton.surr(); }
      zeig('gp', kurz(p)); at('#gb2', { width: f1(p / 5 * 172) }); zeig('gd', String(Math.round(dreh / 10) * 10)); drehe('#gz', `rotate(${f1((dreh - 820) * .42)} 248 92)`); return true;
    });
  }
  
  // ---------- Ölstand bei 35 bis 45 Grad ----------
  /** Schnitt durch das Gehäuse unten: Das Röhrchen hinter der Schraube steht im Öl. Was höher steht als sein Rand, rinnt heraus. */
  const WANNE = [34, 62, 232, 90], RAND = 112, schnitt = () => `${P(`M20 58V152Q20 170 38 170H262Q280 170 280 152V58Z`, ALU)}${box(WANNE[0], 58, WANNE[2], 94, 6, '#1a2023')}<rect id="ol" x="${WANNE[0] + 1.5}" width="${WANNE[2] - 3}" y="152" height="0" fill="${OEL}"/>${box(143, RAND, 14, 58, 2, KUNST)}<rect x="147" y="${RAND}" width="6" height="60" fill="#0e1314"/>`;
  /** Was unten herauskommt: 1 = Strahl, 0 = Tropfen, −1 = nichts */
  const rinnt = (id) => `<g id="${id}"></g>`, rinnen = (id, wie, t) => { $(`#${id}`).innerHTML = wie > 0 ? L(`M150 172V212`, OEL, 5) : wie < 0 ? '' : `<circle cx="150" cy="${f1(174 + (t * 1.6 % 1) ** 2 * 40)}" r="3.200" fill="${OEL}"/>`; };
  const oelstand = (h) => { const y = enge(RAND - h, 64, 150); at('#ol', { y: f1(y), height: f1(152 - y) }); }, thermo = (y = 20) => `${box(196, y, 92, 32, 6, SCHIRM)}${tx(242, y + 23, '', 20, HELL, 'middle', 'id="tt"')}`;
  function tropfstand(o) {
    const d = werte(o.j), WIE = d.stand > .3 ? 1 : d.stand < -.3 ? -1 : 0; let T = 22, r = 1, offen = 0, passt = false, wie = 0, t = 0, frage = false, f = 0;
    const hoch = () => enge(d.stand * 15, -34, 26) + (T - 40) * .55, svg = rahmen('tropfstand', { neu: 1, ...o, text: 'Der Motor läuft, und das Öl wird warm. Im Zeitraffer geht das schnell. Mach die Kontrollschraube auf, wenn die Temperatur passt, und schau, was aus dem Röhrchen kommt.' },
      `${grundbild(GRUND)}${schnitt()}${thermo()}${rinnt('or')}<g id="os">${box(140, 168, 20, 10, 2, STAHL)}</g>`, `<div id="lg" style="display:contents">${taste('Schraube aufmachen')}</div>${PLATZ}`);
    const fragen = () => { frage = true; $('#lg').innerHTML = ''; frag('Und? Wie kommt es heraus?', 3, [['1', 'Als Strahl'], ['0', 'Es tropft'], ['-1', 'Gar nicht']], String(WIE), 'Schau noch einmal unter die Schraube.', () => fertig(o, f), () => { f++; }); };
    takt(svg, (dt) => {
      if (vorbei()) return false; t += dt; if (!frage && !offen) { T += r * dt * (r > 0 ? 5.5 : 9); if (T > 62) r = -1; if (T < 22) r = 1; zeig('tt', `${Math.round(T)} °C`); at('#tt', { fill: r > 0 ? HELL : '#7fb2dd' }); oelstand(hoch()); return true; }
      if (frage || passt) wie = WIE; else wie = hoch() > 4 ? 1 : hoch() < -4 ? -1 : 0; rinnen('or', wie, t); if (wie >= 0 && Math.random() < dt * (wie ? 9 : 2)) Ton.blubb(); if (frage) return true; offen += dt; if (offen < 1.7) return true;
      if (passt) { fragen(); return true; } offen = 0; $('#or').innerHTML = ''; at('#os', { opacity: 1 }); f++; falsch(T < 40 ? `Bei ${Math.round(T)} Grad ist das Öl noch klein. So glaubst du, es fehlt welches. Schraube wieder zu.` : `Bei ${Math.round(T)} Grad hat es sich schon zu weit ausgedehnt. So glaubst du, es ist zu viel. Schraube wieder zu.`); return true;
    });
    $('#gk').onclick = () => { if (vorbei() || offen || frage) return; offen = .01; passt = T >= 34.5 && T <= 45.5; at('#os', { opacity: 0 }); Ton.klack(); sag(passt ? 'Passt, das ist die richtige Temperatur.' : 'Schau, was kommt …'); if (passt) oelstand(enge(d.stand * 15, -34, 26)); };
  }

  // ---------- Ein Tropfen auf weißem Papier ----------
  function oeltropfen(o) {
    const d = werte(o.j), M = [150, 124], FARBE = { schwarz: ['#2a1a10', '#4a2d18'], milch: ['#a98560', '#c4a27c'], schaum: ['#d9a23c', '#e6ba62'], fremd: ['#cdb964', '#ddcf8e'] }[d.farbe] || ['#d99a2b', '#e8b858'], glanz = Array.from({ length: 22 }, (_, i) => pol(M, 8 + (i * 37 % 38), i * 137.5)), war = new Set(); let lampe = [40, 60], f = 0, frage = false;
    const fleck = (r, g) => `<circle cx="${M[0]}" cy="${M[1]}" r="${r}" fill="${g}"/><circle cx="${M[0] + r * .3}" cy="${M[1] + r * .22}" r="${f1(r * .76)}" fill="${g}"/>`;
    const svg = rahmen('oeltropfen', { neu: 1, ...o, text: 'Der Tropfen kommt aus dem Filtergehäuse. Führ die Lampe mit dem Finger einmal rund um den Fleck und schau aus jeder Richtung hin.' },
      `${grundbild('#8b9591')}${box(24, 24, 252, 192, 3, '#f6f3e8')}${d.farbe === 'milch' ? fleck(78, '#d8dde0') : ''}${fleck(62, FARBE[1])}${fleck(46, FARBE[0])}${d.farbe === 'schaum' ? wieder(26, (i) => { const [x, y] = pol(M, 6 + (i * 29 % 42), i * 99); return `<circle cx="${f1(x)}" cy="${f1(y)}" r="${2.2 + i % 3}" fill="#f7e3b4" stroke="#b98326" stroke-width=".9"/>`; }) : ''}${d.farbe ? '' : `<path d="M126 100q16 -14 38 -6" fill="none" stroke="#fff2cf" stroke-width="5" stroke-linecap="round" opacity=".7"/>`}<g id="og"></g>
      <defs><radialGradient id="ov" gradientUnits="userSpaceOnUse" cx="40" cy="60" r="96"><stop offset="0" stop-color="#0b1012" stop-opacity="0"/><stop offset=".55" stop-color="#0b1012" stop-opacity=".25"/><stop offset="1" stop-color="#0b1012" stop-opacity=".9"/></radialGradient></defs><rect x="-40" y="-20" width="380" height="260" fill="url(#ov)"/><g id="oh">${disc(0, 0, 9, '#fff6d8')}${ring(0, 0, 13, 3, '#59646a')}</g>`, PLATZ);
    const mal = () => { at('#ov', { cx: f1(lampe[0]), cy: f1(lampe[1]) }); at('#oh', { transform: `translate(${f1(lampe[0])} ${f1(lampe[1])})` }); $('#og').innerHTML = d.glitzer ? glanz.map(([x, y], i) => { const n = 1 - Math.hypot(x - lampe[0], y - lampe[1]) / 52; return n > 0 ? `<path d="M${f1(x - 2.6)} ${f1(y)}l3 -2.400l2.400 2.600l-3 2z" fill="#fff7dd" opacity="${f1(n * (i % 3 ? 1 : .6))}"/>` : ''; }).join('') : ''; }; mal();
    const zuletzt = () => frag('Glitzert etwas, wenn das Licht darüberstreicht?', 2, [['0', 'Nein, nichts'], ['1', 'Ja, feine Pünktchen']], String(d.glitzer), 'Fahr mit der Lampe noch einmal quer über den Fleck.', () => fertig(o, f), () => { f++; });
    const eins = () => { frage = true; frag('Wie sieht das Öl aus?', 2, [['', 'Honiggelb, klar'], ['schwarz', 'Schwarzbraun'], ['milch', 'Wie Milchkaffee'], ['schaum', 'Voll Bläschen'], ['fremd', 'Hell und zäh']], d.farbe, 'Leuchte noch einmal darauf.', zuletzt, () => { f++; }); };
    finger(svg, { ab: (p) => { if (vorbei()) return; lampe = p; mal(); }, zug: (p) => { if (vorbei()) return; lampe = [enge(p[0], 10, 290), enge(p[1], 24, 212)]; mal(); const r = Math.hypot(p[0] - M[0], p[1] - M[1]); if (r < 26 || r > 112 || frage) return; const s = Math.floor(((Math.atan2(p[1] - M[1], p[0] - M[0]) / RAD + 360) % 360) / 90); if (war.has(s)) return; war.add(s); Ton.tack(.4); if (war.size === 4) eins(); } });
  }

  // ---------- Tester gegen Thermometer ----------
  function tempvergleich(o) {
    const d = werte(o.j), GEH = [30, 84, 178, 124], WUNSCH = d.stumm ? 'stumm' : Math.abs(d.temp - d.echt) > 20 ? 'luegt' : 'gut'; let band = null, klebt = false, zieht = false, R = [252, 188], p = [150, 214], an = false, zeigt = 21, t = 0, fragt = false, spiegel = 0, f = 0;
    const im = (q, [x, y, b, h]) => q[0] > x && q[0] < x + b && q[1] > y && q[1] < y + h;
    const svg = rahmen('tempvergleich', { neu: 1, ...o, text: 'Auf blankem Alu misst das Thermometer Unsinn, denn das Metall spiegelt. Kleb zuerst das schwarze Klebeband aufs Getriebe. Dann halt den roten Punkt darauf, bis die Zahl steht.' },
      `${grundbild(GRUND)}${box(...GEH, 14, 'url(#mAlu)')}${wieder(5, (i) => L(`M${52 + i * 34} 90V202`, 'rgba(0,0,0,.22)', 2.4))}${box(214, 92, 26, 60, 4, '#7d6a5a')}${L('M227 92V34', '#8a705c', 18)}${tx(227, 28, 'Auspuff', 14, HELL)}${box(10, 22, 118, 46, 6, SCHIRM)}${tx(20, 40, 'Tester: Öl', 14, MATT, 'start')}${tx(20, 61, d.stumm ? '– –' : `${d.temp} °C`, 21, HELL, 'start')}${box(136, 22, 66, 46, 6, '#182022')}${tx(169, 52, '', 19, HELL, 'middle', 'id="iz"')}<g id="tb"></g><g id="ir" pointer-events="none"><circle r="9" fill="#ff3b2a" opacity=".25"/><circle r="3.600" fill="#ff4a38" stroke="#fff" stroke-width="1"/></g>`, PLATZ);
    const mal = () => { $('#tb').innerHTML = band ? box(band[0] - 25, band[1] - 15, 50, 30, 2, '#15191b') : disc(R[0], R[1], 21, '#15191b') + disc(R[0], R[1], 11, '#c9b48a') + disc(R[0], R[1], 8, GRUND); at('#ir', { transform: `translate(${f1(p[0])} ${f1(p[1] - 32)})`, opacity: klebt ? (an ? 1 : .4) : 0 }); }; mal();
    const ziel = () => { const q = [p[0], p[1] - 32]; return Math.abs(q[0] - band[0]) < 24 && Math.abs(q[1] - band[1]) < 14 ? ['band', d.echt - 3] : im(q, GEH) ? ['alu', 23.5] : im(q, [210, 30, 34, 124]) ? ['auspuff', 146] : null; };
    finger(svg, { ab: (q) => { if (vorbei()) return; if (!klebt) { zieht = Math.hypot(q[0] - R[0], q[1] - R[1]) < 34; return; } an = true; p = q; mal(); }, zug: (q) => { if (vorbei()) return; if (zieht) { R = q; return mal(); } if (an) { p = q; mal(); } }, auf: () => {
      an = false; if (zieht) { zieht = false; if (im(R, [GEH[0] + 26, GEH[1] + 16, GEH[2] - 52, GEH[3] - 32])) { band = [...R]; klebt = true; Ton.wisch(); sag('Klebt. Jetzt den roten Punkt darauf halten.', 'gut'); } else { R = [252, 188]; sag('Es muss aufs Gehäuse, möglichst in die Mitte.'); } } mal(); } });
    const fragen = () => { fragt = true; frag('Und was sagt der Vergleich?', 2, [['gut', 'Nur ein paar Grad auseinander'], ['luegt', 'Da liegen Welten dazwischen'], ['stumm', 'Der Tester zeigt gar nichts']], WUNSCH, 'Oben links steht der Tester, daneben dein Thermometer.', () => fertig(o, f), () => { f++; }); };
    takt(svg, (dt) => {
      if (vorbei()) return false; if (fragt) return true; const z = an && klebt ? ziel() : null, soll = z ? z[1] + (z[0] === 'alu' ? Math.sin(t * 9) * 3 : 0) : 21; t += dt; zeigt += (soll - zeigt) * Math.min(1, dt * 7); zeig('iz', `${Math.round(zeigt)} °C`);
      if (z && z[0] === 'band') { spiegel += dt; if (spiegel > 1.1) { Ton.pling(); fragen(); } } else { spiegel = 0; if (z && z[0] === 'alu' && Math.random() < dt * 1.5) sag('Das blanke Alu spiegelt. Die Zahl tanzt und stimmt nicht.'); } return true;
    });
  }

  // ---------- Wählhebel gegen Anzeige ----------
  function hebelanzeige(o) {
    const d = werte(o.j), N = ['P', 'R', 'N', 'D', 'S'], Y = (i) => 48 + i * 35, war = new Set(), WUNSCH = d.anzeige === 'dunkel' ? 'dunkel' : d.hebel ? 'daneben' : d.anzeige === 'blinkt' ? 'blinkt' : 'gut'; let u = 0, an = false, t = 0, fragt = false, f = 0, alt = -1;
    const svg = rahmen('hebelanzeige', { neu: 1, ...o, text: 'Zieh den Wählhebel der Reihe nach in jede Stellung und lass ihn dort einrasten. Schau jedes Mal hinüber zum Tacho.' },
      `${grundbild(GRUND)}${box(26, 24, 96, 190, 14, KUNST)}${box(66, 38, 16, 162, 8, LOCH)}${N.map((n, i) => tx(104, Y(i) + 7, n, 19, MATT, 'middle', `id="hn${i}"`)).join('')}<g id="hk">${L('M0 0h-26', STAHL, 7)}${disc(0, 0, 20, '#15191b')}${disc(-5, -6, 6, '#3a4246', 0)}</g>${box(148, 62, 142, 96, 12, '#15191b')}${box(156, 70, 126, 80, 6, SCHIRM)}<g id="ha"></g>${tx(219, 180, 'Tacho', 15, HELL)}`, PLATZ);
    const mal = () => { at('#hk', { transform: `translate(74 ${f1(Y(u))})` }); const z = Math.round(enge(u - .6 * (d.hebel ? 1 : 0), 0, 4)), licht = d.anzeige === 'dunkel' ? 0 : d.anzeige === 'blinkt' ? (t % .8 < .4 ? 1 : 0) : 1; $('#ha').innerHTML = licht ? N.map((n, i) => (i === z || d.anzeige === 'blinkt' ? box(162 + i * 23.4, 96, 21, 28, 4, i === z ? '#dfe7da' : 'none', '') : '') + tx(172.5 + i * 23.4, 117, n, 19, i === z ? '#10211c' : d.anzeige === 'blinkt' ? HELL : '#3f6455')).join('') : ''; if (z !== alt) { alt = z; if (t) Ton.tack(.3); } }; mal();
    const fragen = () => { fragt = true; frag('Passt der Hebel zur Anzeige?', 2, [['gut', 'Ja, in jeder Stellung'], ['daneben', 'Sie hinkt hinterher'], ['blinkt', 'Ja, aber alles blinkt'], ['dunkel', 'Sie ist ganz dunkel']], WUNSCH, 'Zieh den Hebel noch einmal durch und vergleich jede Stellung.', () => fertig(o, f), () => { f++; }); };
    finger(svg, { ab: (p) => { an = !vorbei() && p[0] < 140 && Math.abs(p[1] - Y(u)) < 40; }, zug: (p, w) => { if (!an || vorbei()) return; u = enge(u + w[1] / 35, 0, 4); mal(); }, auf: () => { if (!an) return; an = false; u = Math.round(u); Ton.klack(); war.add(u); at(`#hn${u}`, { fill: HELL }); mal(); if (war.size === 5 && !fragt) fragen(); else if (!fragt) sag(war.size < 5 ? `Es fehlt noch: ${N.filter((n, i) => !war.has(i)).join(', ')}` : ''); } });
    takt(svg, (dt) => { if (vorbei()) return false; t += dt; if (d.anzeige === 'blinkt') mal(); return true; });
  }

  // ---------- Runder Stecker an der Mechatronik ----------
  /** Zwanzig Stifte in drei Reihen im Kreis, Stift 1 oben links */
  const SM = [112, 124], STIFT = [[4, -48], [5, -24], [2, 0], [5, 24], [4, 48]].flatMap(([n, dy]) => Array.from({ length: n }, (_, i) => [SM[0] + (i - (n - 1) / 2) * (n === 2 ? 72 : 24), SM[1] + dy]));
  const dose = (nass, zahlen) => `${disc(...SM, 88, KUNST)}${ring(...SM, 80, 5, '#454f54')}${[-90, 30, 150].map((w) => disc(...pol(SM, 84, w), 6, '#59646a')).join('')}${disc(...SM, 70, '#14191b')}${nass ? `<circle cx="${SM[0]}" cy="${SM[1]}" r="66" fill="#7a5216" opacity=".55"/><path d="M${SM[0] - 44} ${SM[1] - 30}q30 -28 66 -14" fill="none" stroke="#e9c27a" stroke-width="5" stroke-linecap="round" opacity=".55"/>` : ''}${STIFT.map(([x, y], i) => disc(f1(x), f1(y), zahlen ? 9.5 : 6, nass ? '#a8915a' : '#cfd6d8', 1.2) + (zahlen ? tx(f1(x), f1(y + 4.6), String(i + 1), 13, O) : '')).join('')}`;
  function stiftblick(o) {
    const d = werte(o.j), nass = !!d.stecker, START = [246, 70]; let p = [...START], an = false, t = 0, war = false, da = false, f = 0;
    const svg = rahmen('stiftblick', { neu: 1, ...o, text: 'Im Schatten sieht man nichts. Schieb das Papiertuch in den Stecker, halt es kurz fest und zieh es wieder heraus. Papier verrät, was das Auge übersieht.' },
      `${grundbild(GRUND)}${dose(nass, 0)}${disc(...SM, 70, 'rgba(8,12,14,.86)', 0)}<g id="tu"></g>`, PLATZ);
    const mal = () => { const druck = Math.min(1, t / 1.1); $('#tu').innerHTML = `<g transform="translate(${f1(p[0])} ${f1(p[1])}) scale(${f1(1 - (an && drauf() ? druck * .12 : 0))})"><path d="M-40 -34L-8 -42L34 -36L42 4L30 36L-14 42L-42 20Z" fill="#fbfaf4" stroke="${O}" stroke-width="1.600" stroke-linejoin="round"/>${L('M-34 -28L20 32M-8 -40L-20 38M30 -30L-36 14', '#d9d6c8', 1.6)}${war ? wieder(9, (i) => { const [x, y] = pol([0, 2], 7 + (i * 13 % 20), i * 70); return nass ? `<circle cx="${f1(x)}" cy="${f1(y)}" r="7.500" fill="${OEL}" opacity=".6"/>` : `<circle cx="${f1(x)}" cy="${f1(y)}" r="1.600" fill="#c9c6b8"/>`; }) : ''}</g>`; }, drauf = () => Math.hypot(p[0] - SM[0], p[1] - SM[1]) < 34; mal();
    const fragen = () => { da = true; frag('Was ist auf dem Tuch?', 2, [['', 'Nichts, es ist trocken'], ['oel', 'Ölige Flecken']], d.stecker, 'Schau dir das Tuch genau an.', () => fertig(o, f), () => { f++; }); };
    finger(svg, { ab: (q) => { if (vorbei() || da) return; an = Math.hypot(q[0] - p[0], q[1] - p[1]) < 52; }, zug: (q, w) => { if (!an || vorbei() || da) return; p = [p[0] + w[0], p[1] + w[1]]; if (war && p[0] - SM[0] > 92) { an = false; Ton.wisch(); fragen(); } mal(); }, auf: () => { an = false; if (!war) t = 0; mal(); } });
    takt(svg, (dt) => { if (vorbei()) return false; if (da || war || !an || !drauf()) return true; t += dt; mal(); if (t > 1.1) { war = true; Ton.plopp(); sag('Das reicht. Jetzt zieh es nach rechts heraus.', 'gut'); mal(); } return true; });
  }

  // ---------- Spannung am Stecker ----------
  function steckermess(o) {
    const d = werte(o.j), PLUS = [10, 17], MASSE = [15, 18], P0 = { r: [226, 196], s: [264, 196] }, S = { r: { p: [...P0.r], i: -1 }, s: { p: [...P0.s], i: -1 } }, WERT = d.volt; let a = '', zeigt = 0, da = false, t = 0, f = 0;
    const svg = rahmen('steckermess', { neu: 1, ...o, text: 'Die Zündung ist an. Zieh die rote Spitze auf Dauerplus und die schwarze auf Masse. Welcher Stift was ist, steht im Plan. Die Spitze sitzt ein Stück über deinem Finger.' },
      `${grundbild(GRUND)}${dose(!!d.stecker, 1)}${box(206, 22, 90, 86, 5, '#f4efdc')}${tx(251, 40, 'Plan', 15, O)}${tx(214, 60, '11, 18  Plus', 14, '#a3271c', 'start')}${tx(214, 79, '16, 19  Masse', 14, O, 'start')}${tx(214, 98, '10, 15  Daten', 14, '#2f6a45', 'start')}${box(206, 116, 90, 44, 7, '#e8b52c')}${box(212, 122, 78, 32, 4, '#c9d4b8')}${tx(251, 145, '0,0 V', 20, O, 'middle', 'id="mv"')}<g id="ps"></g>`, PLATZ);
    const kabel = (k, farbe) => { const [x, y] = S[k].p; return `${L(`M${k === 'r' ? 238 : 264} 160Q${f1((x + 250) / 2)} ${f1(Math.max(y, 170) + 30)} ${f1(x + 14)} ${f1(y + 30)}`, farbe, 3.4)}<path d="M${f1(x)} ${f1(y)}l5 9l10 20l-7 4l-9 -21z" fill="${farbe}" stroke="${O}" stroke-width="1.300" stroke-linejoin="round"/>${L(`M${f1(x)} ${f1(y)}l4 9`, '#e9eef0', 2.4)}`; }, mal = () => { $('#ps').innerHTML = kabel('s', '#1d2224') + kabel('r', '#c23a2d'); }; mal();
    const nah = (p) => STIFT.reduce((m, q, i) => { const w = Math.hypot(q[0] - p[0], q[1] - p[1]); return w < m[1] ? [i, w] : m; }, [-1, 13])[0];
    const fragen = () => { da = true; frag('Wie viel kommt bei der Mechatronik an?', 2, [['ja', 'Fast wie an der Batterie'], ['nein', 'Gar nichts']], WERT > 5 ? 'ja' : 'nein', 'Lies die Zahl am gelben Messgerät.', () => fertig(o, f), () => { f++; }); };
    finger(svg, {
      ab: (p) => { if (vorbei() || da) return; const w = (k) => Math.hypot(S[k].p[0] + 8 - p[0], S[k].p[1] + 20 - p[1]); a = Math.min(w('r'), w('s')) < 44 ? (w('r') <= w('s') ? 'r' : 's') : ''; if (a) S[a].i = -1; }, zug: (p) => { if (!a || vorbei() || da) return; S[a].p = [p[0] - 8, p[1] - 30]; mal(); },
      auf: () => { if (!a) return; const s = S[a], i = nah(s.p); if (i < 0) { s.p = [...P0[a]]; } else { s.p = [...STIFT[i]]; s.i = i; Ton.tack(.5); if (!(a === 'r' ? PLUS : MASSE).includes(i)) { f++; sag(`Das ist Stift ${i + 1}. ${a === 'r' ? 'Dauerplus' : 'Masse'} liegt woanders, schau in den Plan.`, 'rot'); } else sag(''); } a = ''; mal(); },
    });
    takt(svg, (dt) => { if (vorbei()) return false; const gut = PLUS.includes(S.r.i) && MASSE.includes(S.s.i), soll = gut ? WERT : 0; zeigt += (soll - zeigt) * Math.min(1, dt * 9); zeig('mv', `${komma(Math.abs(zeigt), 1)} V`); if (gut && !da) { t += dt; if (t > .8) fragen(); } else if (!gut) t = 0; return true; });
  }

  // ---------- Glocke abhören ----------
  function glockenohr(o) {
    const d = werte(o.j), GX = [104, 118], DAUER = 3; let ort = [246, 186], hier = false, gas = 0, an = false, t = 0, spur = '', ton = 0, war = { leer: 0, gas: 0 }, fragt = false, f = 0;
    const svg = rahmen('glockenohr', { neu: 1, ...o, text: 'Setz das Stethoskop auf die Glocke zwischen Motor und Getriebe. Horch zuerst im Leerlauf, dann gib Gas und halt es. Die Linie zeigt, was du hörst.' },
      `${grundbild(GRUND)}${box(-10, 40, 78, 104, 6, GUSS)}${wieder(4, (i) => L(`M4 ${58 + i * 22}H60`, 'rgba(0,0,0,.3)', 2))}${P('M68 34H96L134 62V126L96 152H68Z', ALU)}${box(134, 58, 92, 72, 8, 'url(#mAlu)')}${wieder(4, (i) => L(`M${150 + i * 20} 62V126`, 'rgba(0,0,0,.25)', 2))}${tx(26, 30, 'Motor', 14, HELL)}${tx(180, 50, 'Getriebe', 14, HELL)}${tx(102, 26, 'Glocke', 14, HELL)}${box(240, 22, 54, 40, 6, SCHIRM)}${tx(267, 42, '', 17, HELL, 'middle', 'id="gu"')}${tx(267, 56, 'U/min', 12, MATT)}${box(6, 158, 214, 58, 6, SCHIRM)}${linie('gk1', LEICHT, 2.6)}<g id="st"></g>`,
      `<div id="lg" style="display:contents">${taste('Halten: Gas geben')}</div>${PLATZ}`);
    const mal = () => { $('#st').innerHTML = `${hose(`M${f1(ort[0])} ${f1(ort[1])}Q${f1((ort[0] + 300) / 2)} ${f1(ort[1] - 40)} 320 150`, 4, '#15191b')}${disc(f1(ort[0]), f1(ort[1]), 13, STAHL)}${disc(f1(ort[0]), f1(ort[1]), 8, '#59646a')}`; }; mal();
    finger(svg, { ab: (p) => { if (vorbei()) return; if (Math.hypot(p[0] - ort[0], p[1] - ort[1]) > 60) return; ort = p; hier = false; mal(); }, zug: (p) => { if (vorbei() || (Math.hypot(p[0] - ort[0], p[1] - ort[1]) > 80)) return; ort = p; hier = false; mal(); }, auf: () => { hier = Math.hypot(ort[0] - GX[0], ort[1] - GX[1] + 24) < 40; if (hier) { Ton.klack(); ort = [104, 94]; t = 0; spur = ''; mal(); sag(war.leer < 1.6 ? 'Sitzt. Horch in den Leerlauf hinein.' : 'Sitzt.', 'gut'); } else sag('Dort hörst du fast nur den Motor. Auf die Glocke damit.'); } });
    halten([$('#gk')], () => { an = true; }, () => { an = false; });
    const fragen = () => { fragt = true; $('#lg').innerHTML = ''; frag('Was hast du gehört?', 1, [['', 'Nur Diesel und leises Surren'], ['rasselt', 'Rasseln, das mit Gas verschwindet'], ['heult', 'Heulen, das mit der Drehzahl steigt']], d.ohr, 'Setz es noch einmal auf und vergleich Leerlauf und Gas.', () => fertig(o, f), () => { f++; }); };
    takt(svg, (dt) => {
      if (vorbei()) return false; gas = enge(gas + (an ? 1.3 : -1.6) * dt, 0, 1); const n = 820 + gas * 1500; zeig('gu', String(Math.round(n / 20) * 20)); if (!hier || fragt) return true; t += dt; ton += dt; if (t > DAUER) { t = 0; spur = ''; }
      const h = d.ohr === 'rasselt' && gas < .45 ? (Math.sin(t * 61) + Math.sin(t * 97) * .9 + Math.sin(t * 143) * .7) * 8 * (1 - gas * 2) + Math.sin(t * 20) * 2 : d.ohr === 'heult' ? Math.sin(t * (26 + gas * 44)) * (6 + gas * 15) : Math.sin(t * 20) * 2.2 + Math.sin(t * 47) * .8;
      spur = setze(spur, 10 + t / DAUER * 206, 187 + h); at('#gk1', { d: spur, stroke: d.ohr === 'heult' || (d.ohr === 'rasselt' && gas < .45) ? GELB : LEICHT });
      if (ton > .1) { ton = 0; if (d.ohr === 'rasselt' && gas < .45) Ton.raste(); else if (d.ohr === 'heult') Ton.pfeif(160 + gas * 260, .1, .02); else Ton.tack(.12); }
      if (gas < .05) war.leer += dt; if (gas > .95) war.gas += dt; if (war.leer > 1.6 && war.gas > 1.2) fragen(); else if (war.leer > 1.6 && !war.sag) { war.sag = 1; sag('Leerlauf hast du. Jetzt gib Gas und halt es.', 'gut'); } return true;
    });
  }

  // ---------- Getriebe von unten befüllen ----------
  /** Kommt aus Griff.fuellen: st = Sorte, soll = Liter. fertig(Menge, '' | 'wenig' | 'viel') */
  function dsgfuellen({ st, soll }, fertig) {
    const N = ['P', 'R', 'N', 'D', 'S'], PLUS = .6, da = Spiel.G.stoff[st]; let phase = 'ein', v = 0, an = false, stufe = 0, seit = 0, T = 24, t = 0, rest = 2.4, f = 0;
    const o = { neu: 1, titel: 'Von unten befüllen', text: 'Der Schlauch sitzt in der Kontrollbohrung. Halt die Taste, bis die Flasche leer ist. Es ist mit Absicht ein wenig zu viel.', ab: () => {}, fertig() {} };
    const svg = rahmen('dsgfuellen', o, `${grundbild(GRUND)}${schnitt()}${thermo()}<g id="df">${hose('M150 214V176', 7, '#cfd8d4')}${box(140, 166, 20, 14, 3, GOLD)}</g>${rinnt('or')}${box(4, 36, 24, 122, 4, '#e9e4cf')}<rect id="dv" x="6" y="40" width="20" height="116" fill="${OEL}"/>${tx(4, 178, '', 15, HELL, 'start', 'id="dl"')}<g id="dh"></g>`, `<div id="lg" style="display:contents">${taste('Halten: Öl hineindrücken')}</div>`);
    const hoehe = () => (phase === 'ein' ? v / (soll + PLUS) * 42 - 34 : phase === 'offen' ? rest / 2.4 * 8 : 8) + (phase === 'offen' ? 0 : (T - 40) * .55);
    const mal = () => { oelstand(hoehe()); const h = (1 - v / (soll + PLUS)) * 116; at('#dv', { y: f1(156 - h), height: f1(h) }); zeig('dl', `${komma(v, 1)} l`); zeig('tt', `${Math.round(T)} °C`); $('#dh').innerHTML = phase === 'hebel' ? N.map((n, i) => box(68 + i * 34, 60, 28, 30, 5, i < stufe ? LEICHT : i === stufe ? GELB : '#dfe5e2') + tx(82 + i * 34, 81, n, 18, O)).join('') : ''; }; mal();
    halten([$('#gk')], () => { an = phase === 'ein'; }, () => { an = false; });
    const zu = () => { const fehl = T < 34.5 || rest > .4 ? 'viel' : T > 46.5 ? 'wenig' : ''; phase = 'zu'; o.fertig = () => fertig(Math.min(da, soll), fehl); ende(fehl ? 2 : f, { viel: 'Zugeschraubt, bevor der Rest heraußen war. Jetzt ist zu viel drin.', wenig: 'Zu lang gewartet. Heiß macht sich das Öl breit, und es ist zu viel herausgeronnen.' }[fehl] || 'Bei 40 Grad tropft es gerade noch. Genau so gehört es.'); };
    const abnehmen = () => { if (vorbei() || phase !== 'warm') return; if (T < 34.5) { f++; return falsch(`Erst ${Math.round(T)} Grad. Der Tester sagt: Kontrolle zwischen 35 und 45 Grad.`); } phase = 'offen'; at('#df', { opacity: 0 }); Ton.plopp(); sag('Jetzt rinnt heraus, was zu viel ist. Schraub zu, sobald es nur noch tropft.'); $('#gk').textContent = 'Schraube hinein'; $('#gk').onclick = () => { if (!vorbei() && phase === 'offen') zu(); }; };
    const weiter = () => { if (vorbei() || phase !== 'hebel') return; if (seit < 1) { f++; Ton.nein(); return sag(`Zu kurz. In ${N[stufe]} braucht das Öl drei Sekunden, bis es überall ist.`, 'rot'); } Ton.klack(); stufe++; seit = 0; if (stufe < 5) return mal(); phase = 'warm'; mal(); sag('Zurück auf P. Lass ihn laufen und warte auf die richtige Temperatur.'); $('#gk').textContent = 'Schlauch abnehmen'; $('#gk').onclick = abnehmen; };
    const hebeln = () => { phase = 'hebel'; an = false; mal(); $('#lg').innerHTML = taste('Nächste Stellung'); $('#gk').onclick = weiter; sag('Motor an, Fuß auf die Bremse. Bleib in jeder Stellung drei Sekunden, damit sich beide Kupplungen füllen.'); };
    takt(svg, (dt) => {
      if (vorbei()) return false; t += dt;
      if (phase === 'ein') { if (an) { v = Math.min(soll + PLUS, v + dt * 2.2); if (Math.random() < dt * 9) Ton.blubb(); if (v >= soll + PLUS) hebeln(); } mal(); return true; }
      if (phase === 'hebel') { seit += dt; T = Math.min(33, T + dt * .9); mal(); return true; }
      T = Math.min(66, T + dt * 1.9); if (phase === 'offen') { rest = Math.max(0, rest - dt); rinnen('or', rest > .2 || T > 46.5 ? 1 : 0, t); if (Math.random() < dt * 6) Ton.blubb(); } mal(); return true;
    });
  }

  // ---------- Grundeinstellung ----------
  function grundlernen(o) {
    const d = werte(o.j), halt = d.lern, WO = { stumm: 0, hebel: .02, temp: .12, druck: .3 }[halt], BIS = halt ? WO : 2; let phase = 'los', brems = false, v = 0, t = 0, gas = .1, an = false, ruhig = 0, f = 0, ton = 0;
    const svg = rahmen('grundlernen', { titel: 'Grundeinstellung', text: 'Der Tester löscht die alten Werte und sucht dann für beide Kupplungen den Punkt, an dem sie greifen. Dabei muss der Fuß die ganze Zeit auf der Bremse bleiben.', ...o },
      `${grundbild(KUNST)}${box(4, 20, 292, 150, 8, SCHIRM)}${tx(150, 48, 'Gelernte Werte löschen?', 17, HELL, 'middle', 'id="gt1"')}${[0, 1].map((i) => tx(18, 84 + i * 38, `Kupplung ${i + 1}`, 15, MATT, 'start') + box(104, 70 + i * 38, 178, 18, 4, '#0a1512') + `<rect id="gl${i}" x="106" y="${72 + i * 38}" width="0" height="14" rx="3" fill="${i ? GELB : '#7fb2dd'}"/>`).join('')}${tx(150, 156, '', 15, MATT, 'middle', 'id="gt2"')}<g id="ga">${box(20, 180, 260, 26, 6, '#0a1512')}${box(110, 182, 76, 22, 4, '#2f6a45')}<g id="gn">${L('M0 178V208', HELL, 4)}</g></g>`, `<div id="lg" style="display:contents">${taste('Ja, löschen')}</div>`);
    at('#ga', { opacity: 0 });
    const lern = () => { phase = 'lern'; zeig('gt1', 'Suche Greifpunkte'); $('#lg').innerHTML = taste('Halten: Fuß auf der Bremse'); halten([$('#gk')], () => { brems = phase === 'lern'; }, () => { if (phase === 'lern' && brems && v > .05) { f++; Ton.nein(); v = 0; sag('Abbruch: Bremse losgelassen. Er fängt von vorn an.', 'rot'); } brems = false; }); };
    const fahr = () => { phase = 'fahr'; zeig('gt1', 'Lernfahrt'); zeig('gt2', 'Sanft durch alle Gänge'); at('#ga', { opacity: 1 }); $('#lg').innerHTML = taste('Halten: Gas'); sag('Jetzt eine Runde fahren. Halt den Zeiger im grünen Feld, dann lernt er die Schaltpunkte.', 'gut'); halten([$('#gk')], () => { an = true; }, () => { an = false; }); };
    $('#gk').onclick = () => { if (vorbei() || phase !== 'los') return; Ton.klack(); $('#gk').onclick = null; lern(); };
    takt(svg, (dt) => {
      if (vorbei()) return false; t += dt; if (phase === 'los') return true;
      if (phase === 'lern') {
        if (!brems) return true; v = Math.min(BIS, v + dt * .55); ton += dt; if (ton > .3) { ton = 0; Ton.klick(); } [0, 1].forEach((i) => at(`#gl${i}`, { width: f1(enge(v - i, 0, 1) * 174) })); zeig('gt2', v < 1 ? 'Druck steigt, Drehzahl wird beobachtet' : 'Und die andere');
        if (halt && v >= BIS) { zeig('gt1', 'Abbruch'); Ton.nein(); ende(f, Dsg.LERN[halt]); sag(Dsg.LERN[halt], 'rot'); return false; } if (v >= 2) { Ton.pling(); fahr(); } return true;
      }
      gas = enge(gas + (an ? .5 : -.42) * dt, 0, 1); at('#gn', { transform: `translate(${f1(24 + gas * 252)} 0)` }); const gruen = gas > .36 && gas < .62; if (gruen) ruhig += dt; if (Math.random() < dt * 5) Ton.surr(); zeig('gt2', ruhig < .1 ? 'Sanft durch alle Gänge' : `Gelernt: ${Math.min(6, 1 + Math.floor(ruhig / .7))}. Gang`); if (ruhig < 4.2) return true;
      ende(f, 'Beide Greifpunkte und alle Schaltpunkte sind gespeichert.'); return false;
    });
  }

  // ---------- Sprengring ausmessen ----------
  /** Die Kupplung hat auf der Welle ein klein wenig Luft. Man misst sie an zwei Stellen, rechnet 1,85 dazu (Messstück und Probering) und rundet ab. */
  function ringmessen(o) {
    const EINS = -Math.round(rnd(4, 22)) / 100, ZWEI = Math.round(rnd(118, 156)) / 100, WERT = ZWEI - EINS + 1.85, SOLL = Math.floor(WERT * 10 + 1e-6) / 10, REIHE = [-2, -1, 0, 1, 2, 3].map((n) => Math.round((SOLL + n * .1) * 10) / 10); let schritt = 0, hub = 0, an = false, steht = 0, zeigt = 0, f = 0;
    const zahl = (n) => `${n < 0 ? '−' : ''}${komma(Math.abs(n), 2)}`, ORT = [150, 96];
    const svg = rahmen('ringmessen', { titel: 'Sprengring ausmessen', text: 'Zieh die Kupplung am Griff bis zum Anschlag hoch und halt sie dort. Die Messuhr sitzt zuerst auf der Welle.', ...o },
      `${grundbild(GRUND)}<g id="rk">${box(52, 132, 78, 52, 6, ALU)}${box(170, 132, 78, 52, 6, ALU)}${wieder(5, (i) => L(`M56 ${140 + i * 9}H126M174 ${140 + i * 9}H244`, i % 2 ? '#8a6a50' : '#59646a', 3))}${box(112, 122, 20, 40, 3, BLAU)}${box(168, 122, 20, 40, 3, BLAU)}${box(24, 150, 30, 14, 5, ROT)}${box(246, 150, 30, 14, 5, ROT)}</g>${box(136, 104, 28, 112, 3, STAHL)}${box(133, 118, 34, 5, 1, GOLD)}<g id="ru">${L('M0 0V-26', STAHL, 4)}${disc(0, -48, 26, '#f3f0e2')}${wieder(10, (i) => L(`M${zwei(pol([0, -48], 24, i * 36))}L${zwei(pol([0, -48], 20, i * 36))}`, O, 1.4))}<g id="rz">${L('M0 -48V-68', ROT, 2.4)}</g></g>${box(6, 22, 96, 66, 5, '#f4efdc')}${tx(14, 42, 'Wert 1', 14, O, 'start')}${tx(94, 42, '…', 15, O, 'end', 'id="r1"')}${tx(14, 62, 'Wert 2', 14, O, 'start')}${tx(94, 62, '…', 15, O, 'end', 'id="r2"')}${tx(14, 81, 'dazu', 14, O, 'start')}${tx(94, 81, '1,85', 15, O, 'end')}${tx(262, 42, '', 17, HELL, 'middle', 'id="rw"')}`, PLATZ);
    const uhr = () => { at('#ru', { transform: schritt ? `translate(178 ${f1(121 - hub * 5)})` : `translate(${ORT[0]} ${f1(103 - (schritt ? 0 : hub * 1))})` }); at('#rk', { transform: `translate(0 ${f1(-hub * 5)})` }); drehe('#rz', `rotate(${f1(zeigt * 180)} 0 -48)`); zeig('rw', `${zahl(zeigt)}`); }; uhr();
    finger(svg, { ab: (p) => { an = !vorbei() && schritt < 2 && p[1] > 104; }, zug: (p, w) => { if (an) hub = enge(hub - w[1] / 44, 0, 1); }, auf: () => { an = false; } });
    const rechnen = () => { sag('Wert 2 minus Wert 1, plus 1,85. Minus mal Minus nicht vergessen, und dann auf ein Zehntel abrunden. Welcher Ring?', 'gut'); $('#la').innerHTML = spalten(3, REIHE.map((n) => [String(n), `${komma(n, 1)} mm`])); waehlt((q) => { if (vorbei()) return; const n = Number(q); if (n !== SOLL) { f++; return falsch(n > SOLL ? 'Zu dick. Damit wäre die Kupplung eingespannt und würde nie ganz öffnen.' : 'Zu dünn. Damit hätte sie Luft und würde bei jedem Lastwechsel schlagen.'); } Ton.klack(); ende(f, `${zahl(ZWEI)} − (${zahl(EINS)}) + 1,85 = ${zahl(WERT)}. Der Ring mit ${komma(SOLL, 1)} mm lässt gerade so viel Luft, wie sie braucht.`); }); };
    takt(svg, (dt) => {
      if (vorbei()) return false; if (schritt > 1) return true; if (!an) hub = Math.max(0, hub - dt * 3); const soll = schritt ? ZWEI : EINS; zeigt += (hub * soll - zeigt) * Math.min(1, dt * 14); uhr();
      if (hub > .97 && an) { steht += dt; if (steht > .8) { steht = 0; an = false; hub = 0; zeigt = soll; Ton.pling(); zeig(schritt ? 'r2' : 'r1', zahl(soll)); schritt++; if (schritt === 1) sag('Aufgeschrieben. Die Messuhr sitzt jetzt auf der Nabe. Noch einmal hochziehen.', 'gut'); else rechnen(); } } else steht = 0; return true;
    });
  }

  // ---------- Vier Kolbenringe ----------
  function ringstaffel(o) {
    const X = [48, 116, 184, 252], Y = 116, R = 28, w = X.map(() => rnd(-60, 60) + (Math.random() < .5 ? 180 : 0)); let a = -1, f = 0;
    const svg = rahmen('ringstaffel', { titel: 'Kolbenringe versetzen', text: 'Alle vier Ringe von oben. Dreh sie mit dem Finger: Bei Ring 1 und 3 zeigt der Spalt nach oben, bei Ring 2 und 4 nach unten. So findet das Öl keinen geraden Weg hinaus.', ...o }, `${grundbild(GRUND)}${box(6, 62, 288, 116, 10, '#3a4246')}${X.map((x, i) => tx(x, 54, `Ring ${i + 1}`, 15, HELL)).join('')}<g id="rr"></g>`, taste('Fertig'));
    const rund = (g) => ((g + 540) % 360) - 180, mal = () => { $('#rr').innerHTML = X.map((x, i) => { const s = pol([x, Y], R, w[i] - 90 + 13), e = pol([x, Y], R, w[i] - 90 - 13); return `${disc(x, Y, 20, STAHL)}<path d="M${zwei(s)}A${R} ${R} 0 1 1 ${zwei(e)}" fill="none" stroke="${O}" stroke-width="9"/><path d="M${zwei(s)}A${R} ${R} 0 1 1 ${zwei(e)}" fill="none" stroke="${GOLD}" stroke-width="6"/>`; }).join(''); }; mal();
    const winkel = (p, i) => Math.atan2(p[1] - Y, p[0] - X[i]) / RAD; let alt = 0;
    finger(svg, { ab: (p) => { if (vorbei()) return; a = X.findIndex((x) => Math.abs(p[0] - x) < 34 && Math.abs(p[1] - Y) < 60); if (a >= 0) alt = winkel(p, a); }, zug: (p) => { if (a < 0 || vorbei()) return; const n = winkel(p, a); w[a] += rund(n - alt); alt = n; if (Math.random() < .05) Ton.wisch(); mal(); }, auf: () => { a = -1; } });
    $('#gk').onclick = () => { if (vorbei()) return; const i = w.findIndex((g, k) => Math.abs(rund(g - (k % 2 ? 180 : 0))) > 22); if (i >= 0) { f++; return falsch(`Ring ${i + 1} steht noch falsch. Sein Spalt gehört nach ${i % 2 ? 'unten' : 'oben'}.`); } ende(f, 'Spalt gegen Spalt versetzt. Hier kommt kein Öl mehr vorbei.'); };
  }

  // ---------- Kupplungspaket gerade heben und senken ----------
  function paketheben(o) {
    const rein = !!o.rein, OBEN = 44, UNTEN = 132; let y = rein ? OBEN : UNTEN, x = 0, an = false, kipp = 0, f = 0, sperre = 0;
    const svg = rahmen('paketheben', { titel: rein ? 'Doppelkupplung aufsetzen' : 'Doppelkupplung herausheben', text: rein ? 'Senk das Paket gerade auf die Welle, ohne es zu drehen. Schief aufgesetzt, reißt es die Kolbenringe mit.' : 'Zieh das Paket an beiden Haken gerade nach oben, ohne es zu drehen. Kippt es, fallen die Lamellen heraus.', ...o },
      `${grundbild(GRUND)}${P('M40 214L54 150H246L260 214Z', '#8f9a9e')}${box(138, 92, 24, 122, 3, STAHL)}${wieder(4, (i) => box(136, 120 + i * 11, 28, 4, 1, GOLD))}<g id="pk">${L('M-52 -26V-64M52 -26V-64', '#59646a', 5)}${box(-86, -26, 172, 62, 10, ALU)}${box(-78, -18, 58, 46, 4, '#5a4636')}${box(20, -18, 58, 46, 4, '#5a4636')}${wieder(6, (i) => L(`M-76 ${-14 + i * 8}H-22M22 ${-14 + i * 8}H76`, i % 2 ? '#8a6a50' : '#59646a', 3))}${box(-19, -30, 38, 70, 4, '#454f53')}${box(-13, -30, 26, 70, 2, '#2b3134')}</g>${balken}`, '');
    const mal = () => at('#pk', { transform: `translate(${f1(150 + x * .5)} ${f1(y)}) rotate(${f1(kipp)})` }); mal();
    finger(svg, { ab: () => { an = !vorbei(); x = 0; }, zug: (p, w) => { if (!an || sperre > 0) return; x = enge(x + w[0], -60, 60); const tief = y > OBEN + 18; y = enge(y + enge(w[1], -5, 5), OBEN, UNTEN); kipp = tief ? x * .22 : 0; if (tief && Math.abs(x) > 26) { f++; sperre = .5; x = 0; Ton.klong(); brumm(60); sag(rein ? 'Verkantet! Ein Stück zurück und gerade hinunter.' : 'Es kippt! Lass die Lamellen drin und zieh gerade.', 'rot'); y = enge(y + (rein ? -22 : 18), OBEN, UNTEN); kipp = 0; } if (Math.random() < .06) Ton.raste(); fort((rein ? y - OBEN : UNTEN - y) / (UNTEN - OBEN)); mal(); }, auf: () => { an = false; x = 0; kipp = 0; mal(); } });
    takt(svg, (dt) => { if (vorbei()) return false; sperre = Math.max(0, sperre - dt); if (rein ? y < UNTEN : y > OBEN) return true; Ton.klack(); ende(f, rein ? 'Es ist von selbst bis unten gerutscht. Dreh es jetzt von Hand: ganz leicht.' : 'Heraußen, und alle Lamellen sind noch drin.'); return false; });
  }

  // ---------- Ölfilter abnehmen ----------
  function filterkipp(o) {
    let y = 0, k = 0, an = false, t = 0, f = 0, leer = 0, sperre = 0; const X = 150, U = 92;
    const svg = rahmen('filterkipp', { titel: 'Ölfilter abnehmen', text: 'Der Filter steht voll Öl. Zieh ihn ein Stück hoch, kipp ihn dann zur Seite und warte, bis alles ins Gehäuse zurückgeronnen ist. Erst dann ganz heraus.', ...o },
      `${grundbild(GRUND)}${P('M70 130H230V214H70Z', 'url(#mAlu)')}${box(112, 116, 76, 98, 4, '#1a2023')}<rect id="fo" x="114" y="180" width="72" height="34" fill="${OEL}"/><g id="ff">${box(-34, -30, 68, 24, 8, KUNST)}${box(-12, -42, 24, 14, 3, '#3a4246')}${ring(0, -4, 0, 1, O)}${box(-31, -7, 62, 5, 2, '#c23a2d')}${box(-28, -2, 56, 74, 4, '#e2d3a8')}${wieder(7, (i) => L(`M${-24 + i * 8} 2V68`, '#b7a271', 2))}<rect id="fv" x="-26" y="30" width="52" height="40" fill="${OEL}" opacity=".6"/></g><g id="fr"></g>${balken}`, '');
    const mal = () => { at('#ff', { transform: `translate(${X} ${f1(U + 42 - y)}) rotate(${f1(k)})` }); at('#fv', { height: f1(40 * (1 - leer)), y: f1(30 + 40 * leer) }); at('#fo', { y: f1(180 - leer * 12), height: f1(34 + leer * 12) }); }; mal();
    finger(svg, { ab: () => { an = !vorbei(); }, zug: (p, w) => { if (!an || sperre > 0) return; k = enge(k + w[0] * .5, -38, 38); y = enge(y - w[1], 0, leer >= 1 ? 120 : 62); if (y > 58 && leer < 1) { sperre = .6; f++; y = 34; Ton.blubb(); sag('Es schwappt übers Getriebe! Zuerst kippen und ausrinnen lassen.', 'rot'); } mal(); }, auf: () => { an = false; } });
    takt(svg, (dt) => { if (vorbei()) return false; t += dt; sperre = Math.max(0, sperre - dt); const laeuft = leer < 1 && y > 18 && Math.abs(k) > 16; if (laeuft) { leer = Math.min(1, leer + dt / 1.8); if (Math.random() < dt * 7) Ton.blubb(); if (leer >= 1) sag('Er ist leer. Jetzt gerade heraus.', 'gut'); mal(); } $('#fr').innerHTML = laeuft ? L(`M${f1(X + Math.sign(k) * -20)} ${f1(U + 104 - y)}V186`, OEL, 4) : ''; fort(leer * .7 + (leer >= 1 ? enge((y - 40) / 70, 0, 1) * .3 : 0)); if (leer < 1 || y < 108) return true; ende(f, 'Heraußen, und kein Tropfen ist danebengegangen.'); return false; });
  }

  // ---------- Ventilschieber gangbar machen ----------
  function ventilspuel(o) {
    const N = ['N215', 'N216', 'Druck', 'Kühlung'], Y = (i) => 50 + i * 42, S = N.map(() => ({ x: 0, zaeh: 1 })); let a = -1, f = 0, t = 0;
    const svg = rahmen('ventilspuel', { titel: 'Ventilschieber reinigen', text: 'Sprüh Reiniger in die Bohrungen. Schieb dann jeden Schieber hin und her, bis er nicht mehr hängt. Am Schluss muss ihn die Feder von selbst zurückschnellen.', ...o },
      `${grundbild(GRUND)}${box(66, 24, 190, 188, 8, '#9aa5aa')}${N.map((n, i) => tx(60, Y(i) + 6, n, 14, HELL, 'end') + box(78, Y(i) - 13, 166, 26, 4, '#23292c') + `<g id="vf${i}"></g><g id="vs${i}">${box(0, -11, 20, 22, 2, STAHL)}${box(24, -11, 14, 22, 2, STAHL)}${box(42, -11, 20, 22, 2, STAHL)}${L('M18 0H46', STAHL, 7)}${disc(68, 0, 9, '#dfe5e2')}</g>`).join('')}`, '');
    const mal = (i) => { const s = S[i], x = 78 + 62 + s.x; at(`#vs${i}`, { transform: `translate(${f1(x - 26)} ${Y(i)})`, opacity: 1 }); $(`#vf${i}`).innerHTML = `<path d="M80 ${Y(i)}${wieder(8, (k) => `L${f1(80 + (k + .5) * (x - 108) / 8)} ${Y(i) + (k % 2 ? 8 : -8)}`)}L${f1(x - 28)} ${Y(i)}" fill="none" stroke="#aab4b8" stroke-width="2"/>${s.zaeh > .02 ? `<rect x="${f1(x + 46)}" y="${Y(i) - 12}" width="${f1(Math.max(0, 242 - x - 46))}" height="24" fill="#4a2d18" opacity="${f1(s.zaeh * .7)}"/>` : ''}`; }; N.forEach((n, i) => mal(i));
    finger(svg, { ab: (p) => { if (vorbei()) return; a = N.findIndex((n, i) => Math.abs(p[1] - Y(i)) < 21); }, zug: (p, w) => { if (a < 0 || vorbei()) return; const s = S[a], v = w[0] * (1 - s.zaeh * .72); s.x = enge(s.x + v, -26, 56); s.zaeh = Math.max(0, s.zaeh - Math.abs(v) / 190); if (Math.random() < .07) (s.zaeh > .3 ? Ton.knarz : Ton.wisch)(); mal(a); if (s.zaeh <= 0 && !s.da) { s.da = 1; Ton.pling(); sag(`${N[a]} gleitet wieder. ${S.every((q) => q.da) ? 'Lass los und schau, ob er zurückschnellt.' : 'Der nächste.'}`, 'gut'); } }, auf: () => { a = -1; } });
    takt(svg, (dt) => { if (vorbei()) return false; S.forEach((s, i) => { if (i === a || Math.abs(s.x) < .3) return; s.x -= s.x * Math.min(1, dt * (s.zaeh > .1 ? .25 : 14)); mal(i); }); if (a >= 0 || !S.every((s) => s.da)) return true; t += dt; if (t < .6) return true; Ton.klack(); ende(f, 'Alle vier schnellen von selbst zurück. Das Sieb ist auch wieder hell.'); return false; });
  }

  // ---------- Runder Stecker mit Drehring ----------
  function bajonett(o) {
    const rein = !!o.rein, M = [116, 116]; let w = rein ? 0 : 90, zug = rein ? 1 : 0, an = false, t = 0, f = 0;
    const svg = rahmen('bajonett', { titel: rein ? 'Stecker anstecken' : 'Stecker abziehen', text: rein ? 'Schieb ihn nach links auf die Mechatronik. Dann dreh den Ring im Uhrzeigersinn, bis die zwei Marken übereinanderstehen.' : 'Dreh den Ring eine Vierteldrehung gegen den Uhrzeigersinn. Erst dann lässt er sich nach rechts abziehen. Mit Gewalt brechen die Nasen ab.', ...o },
      `${grundbild(GRUND)}${box(10, 26, 120, 186, 10, '#9aa5aa')}${disc(...M, 74, '#7c878b')}${disc(...M, 62, '#14191b')}${STIFT.map(([x, y]) => disc(f1(x + M[0] - SM[0]), f1(y + M[1] - SM[1]), 5, '#cfd6d8', 1)).join('')}${P(`M${M[0] - 8} 30h16l-8 13z`, GELB, 1.4)}<g id="bs"></g>`, '');
    const mal = () => { $('#bs').innerHTML = `<g transform="translate(${f1(M[0] + zug * 118)} ${M[1]})">${hose('M30 0Q90 10 220 -20', 26, '#15191b')}${disc(0, 0, 66, KUNST)}<g transform="rotate(${f1(w - 90)})">${rays(0, 0, 14, () => '<path d="M-6 -66h12v12h-12z" fill="#454f54"/>')}${P('M-7 -50h14l-7 -14z', GELB, 1.4)}</g>${disc(0, 0, 40, '#20272a')}</g>`; }; mal();
    /** Gedreht wird, solange er verriegelt ist, gezogen und geschoben, solange der Ring offen ist */
    const amRing = () => (rein ? zug === 0 : w > 2 && zug === 0), drehring = kreisen((g) => { const vor = w; w = enge(w + g, 0, 90); if (Math.floor(vor / 15) !== Math.floor(w / 15)) Ton.raste(); if (!rein && w <= 2) { w = 0; Ton.klack(); sag('Der Ring ist offen. Jetzt nach rechts ziehen.', 'gut'); } mal(); });
    finger(svg, { ab: (p) => { an = !vorbei(); drehring.ab(p); }, zug: (p, v) => {
      if (!an || vorbei()) return; if (amRing()) { const weit = Math.hypot(p[0] - M[0], p[1] - M[1]); if (!rein && v[0] > 6 && (weit < 36 || p[0] > M[0] + 74) && t > 1) { t = 0; f++; Ton.nein(); sag('Halt, er ist noch verriegelt! Zuerst den Ring drehen.', 'rot'); } return drehring.zug(p); }
      zug = enge(zug + v[0] / 118, 0, 1); if (rein && zug < .03) { zug = 0; Ton.klick(); drehring.ab(p); sag('Er sitzt. Jetzt den Ring zudrehen.', 'gut'); } mal(); }, auf: () => { an = false; } });
    takt(svg, (dt) => { if (vorbei()) return false; t += dt; if (rein ? zug > 0 || w < 88 : zug < .9) return true; Ton.klack(); ende(f, rein ? 'Marke auf Marke. Der Gummiring dichtet jetzt gegen das Öl.' : 'Ab. Schau gleich nach, ob es drinnen trocken ist.'); return false; });
  }

  // ---------- Welches Teil welches Spiel bekommt ----------
  const { abziehen } = GRIFFTEILE, [MX, MY] = Dsg.M, DICHT = ['#3a3a34', '#5a564a', '#2b2b28'];
  const passen = (punkte, titel, text, gut, mehr = {}) => ['passen', { punkte, titel, text, gut, ...mehr }], wisch = (feld, titel, text, gut, bild, farbe = DICHT, n = 30) => ['wisch', { feld, n, farbe, bild, titel, text, gut }];
  /** Punkte am Teil: am Auto liegt es woanders als auf der Werkbank */
  const dort = (j, id, l) => { const [x, y, m] = Dsg.ORT[id][Dsg.drin(j) ? 0 : 1]; return l.map(([a, b]) => [x + a * m, y + b * m]); };
  const deckelring = () => `${grundbild(GRUND)}${disc(150, 118, 92, KUNST)}${ring(150, 118, 74, 13, '#1a1d1f')}${disc(150, 118, 58, '#3a4246')}${tx(150, 124, 'Filterdeckel', 16, HELL)}`;
  /** Schnitt durch die Glocke mit dem Blechdeckel: l und r = wie weit er links und rechts schon gewandert ist, 0 bis 7 */
  const deckelsitz = (raus) => (l, r) => {
    const y = (a) => (raus ? 122 - a * 8 : 66 + a * 8), [a, b] = [y(l), y(r)], platte = (oben, unten, x) => `M${76 + x} ${f1(a + oben)}L${224 - x} ${f1(b + oben)}V${f1(b + unten)}L${76 + x} ${f1(a + unten)}Z`;
    return `${P('M20 96H74V212H20zM226 96H280V212H226z', 'url(#mAlu)')}${box(76, 140, 148, 72, 2, '#14191b')}${wieder(5, (i) => L(`M84 ${152 + i * 12}H216`, i % 2 ? '#8a6a50' : '#59646a', 4))}${box(134, 36, 32, 176, 3, STAHL)}${raus ? L(`M16 ${f1(62 + l * 5)}L84 ${f1(a + 16)}M284 ${f1(62 + r * 5)}L216 ${f1(b + 16)}`, '#3d5f7d', 7) : ''}${P(platte(0, 12, 0), '#c6ced1')}${raus ? '' : P(platte(-22, -2, 18), '#3d5f7d')}`;
  };
  const STUTZEN = () => `${grundbild(GRUND)}${box(40, 34, 220, 168, 12, 'url(#mAlu)')}${[92, 208].map((x) => disc(x, 118, 34, '#7c878b') + disc(x, 118, 17, LOCH)).join('')}`;
  window.DSGPLAN = {
    'kupplung.dfilter': { raus: ['filterkipp', {}], vor: ['naht', { stil: 'oel', bild: deckelring, pfad: 'M150 44A74 74 0 1 1 149.9 44', vb: '0 0 300 220', titel: 'Dichtring einölen', text: 'Fahr mit einem Tropfen DSG-Öl einmal rundum über den neuen Ring. Trocken klebt er am Gehäuse, verdreht sich, und der Deckel schneidet ihn ab.', gut: 'Er glänzt rundherum. So rutscht er in seinen Sitz.' }] },
    'kupplung.dstecker': { raus: ['bajonett', {}], statt: ['bajonett', { rein: 1 }], tun: wisch([...SM, 64, 0], 'Stecker reinigen', 'Sprüh Kontaktreiniger hinein und tupf das Öl aus jedem Winkel. Dann kommt ein neuer Gummiring darauf.', 'Trocken bis in die Ecken, und der neue Ring sitzt.', () => `${grundbild(GRUND)}${dose(false, 0)}`, ['#7a5216', '#9a6a1e', '#5e3f12']) },
    'kupplung.mecha': { statt: (j) => passen(dort(j, 'mecha', [[14, 14], [110, 96]]), 'Mechatronik ansetzen', 'Zwei Finger der Mechatronik greifen in die Schaltgabeln. Halt sie gerade und ruhig, bis alle Bohrungen fluchten. Fass die Platine dabei nicht an.', 'Sie liegt flach an, ganz ohne Kraft.'), tun: ['ventilspuel', {}] },
    'kupplung.n215': { statt: (j) => passen(dort(j, 'mecha', [[24, 24]]), 'Druckventil einsetzen', 'Ein Tropfen Öl auf die Dichtringe, dann gerade in die Bohrung schieben. Es ist kaum dicker als ein Finger.', 'Klick. Es sitzt bis zum Bund.', { ruhig: 1 }) },
    'kupplung.n216': { statt: (j) => passen(dort(j, 'mecha', [[50, 24]]), 'Druckventil einsetzen', 'Ein Tropfen Öl auf die Dichtringe, dann gerade in die Bohrung schieben. Es ist kaum dicker als ein Finger.', 'Klick. Es sitzt bis zum Bund.', { ruhig: 1 }) },
    'kupplung.dgeber': { statt: (j) => passen(dort(j, 'mecha', [[100, 85]]), 'Geber einsetzen', 'Seine Spitze reicht bis knapp an die Kupplung. Halt ihn gerade, damit sie nirgends anstößt.', 'Er sitzt, und der Stecker ist eingerastet.', { ruhig: 1 }) },
    'kupplung.mdeckel': { vor: wisch([150, 118, 104, 78, .78], 'Dichtfläche säubern', 'Kratz die Reste der alten Dichtung nur mit einem Kunststoffschaber ab. Eine Rille im Alu, und es tropft wieder.', 'Glatt und fettfrei.', () => `${grundbild(GRUND)}${box(38, 32, 224, 172, 16, 'url(#mAlu)')}${box(74, 60, 152, 116, 8, LOCH)}`) },
    'kupplung.dkuehler': { vor: wisch([150, 118, 96, 0, .42], 'Anschlüsse säubern', 'Hier fließt Öl, daneben Kühlwasser. Wisch beide Sitze blank, dann kommen neue Dichtringe hinein.', 'Blank. Beide Ringe liegen in ihrer Nut.', STUTZEN) },
    'kupplung.wseil': { nach: ['wseil', {}], tun: ['wseil', {}] }, 'kupplung.dlern': { tun: ['grundlernen', {}] },
    'dkupp.ddeckel': { raus: ['gleich', { bild: deckelsitz(1), tasten: ['Hebel links', 'Hebel rechts'], schief: 'Schief! So verkantet er sich in der Glocke.', titel: 'Abschlussdeckel aushebeln', text: 'Setz die Hebel abwechselnd links und rechts an. Der Deckel darf sich dabei verbiegen, er kommt sowieso neu. Das Gehäuse nicht.', gut: 'Er springt heraus. Darunter glänzt die Mitnehmerscheibe.' }],
      vor: ['naht', { stil: 'oel', pfad: 'M150 32A86 86 0 1 1 149.9 32', vb: '0 0 300 220', bild: () => `${grundbild(GRUND)}${disc(150, 118, 95, '#1a1d1f')}${disc(150, 118, 78, '#b4bec2')}${ring(150, 118, 56, 2, '#7c878b')}${disc(150, 118, 26, '#1a1d1f')}${disc(150, 118, 16, STAHL)}`, titel: 'Nur den Außenrand einölen', text: 'Fahr mit DSG-Öl einmal außen herum. Die kleine Lippe in der Mitte bleibt trocken, sonst dreht sie auf der Welle mit.', gut: 'Außen feucht, innen trocken.' }],
      statt: ['gleich', { bild: deckelsitz(0), tasten: ['Drück links', 'Drück rechts'], schief: 'Schief! Der Gummi am Rand rollt sich um.', titel: 'Abschlussdeckel eindrücken', text: 'Er muss gerade in seinen Sitz. Drück abwechselnd links und rechts und schau auf die Schräglage. Hineinschlagen verbiegt ihn.', gut: 'Rundherum bündig.' }] },
    'dkupp.mitnehmer': { raus: ['hammer', { punkt: [MX, MY], schlaege: 4, titel: 'Mitnehmer ziehen', text: 'Der Strich mit dem Lackstift geht über Scheibe und Korb. Jetzt die Spannzange in die Nabe und mit dem Gleithammer kurze Schläge nach oben. Halten hebt, loslassen schlägt zu.', fest: 'Zu fest! Die Scheibe verzieht sich, und dann vibriert alles.', gut: 'Sie löst sich ohne Verzug.' }],
      statt: passen([[MX - 100, MY], [MX + 100, MY]], 'Mitnehmer aufsetzen', 'Strich auf Strich, dann sitzt sie wieder so, wie sie gewuchtet wurde. Halt sie ruhig, bis alle Zähne greifen.', 'Alle Zähne greifen, und die Striche stehen übereinander.') },
    'dkupp.dring': { raus: ['seeger', { titel: 'Sprengring abnehmen', gut: 'Heraußen, und nichts ist durch die Werkstatt geflogen.' }], statt: (j, c, neu) => [...(neu ? [['ringmessen', {}]] : []), ['seeger', { rein: 1, titel: 'Sprengring einsetzen', gut: 'Er sitzt rundherum in der Nut.' }]] },
    'dkupp.pwelle': { statt: passen([[MX, MY]], 'Pumpenwelle einschieben', 'Eine Armlänge tief unten wartet die Verzahnung der Pumpe. Halt die Welle gerade und dreh sie ein wenig, bis sie hineinfindet.', 'Sie sackt den letzten Zentimeter von selbst hinein.', { ruhig: 1 }) },
    'dkupp.dkupplung': { raus: ['paketheben', {}], statt: ['paketheben', { rein: 1 }] },
    'dkupp.kringe': { statt: ['ringstaffel', {}] },
    'schalt.gehaeuse': { ...GRIFFPLAN['schalt.gehaeuse'], raus: ['hammer', { punkt: [300, 78], schlaege: 4, titel: 'Gehäuse abheben', text: 'Zwei Passhülsen und die Dichtmasse halten es noch. Leichte Schläge rundum, damit es gerade hochkommt.', fest: 'Zu fest! Das Gehäuse ist aus Aluminium und reißt an den Schraubenlöchern.', gut: 'Der Spalt geht auf.' }], vor: ['naht', { stil: 'dicht', pfad: 'M94 54H312L326 68V296L312 310H216V350Q210 362 198 362H94Z', titel: 'Gehäuse abdichten', text: 'Zieh eine dünne Raupe rundherum, an den Schraubenlöchern innen vorbei. Zu dick, und der Rest schwimmt später im Öl und verstopft ein Ventil.', gut: 'Rundherum dünn und gleichmäßig.' }] },
    'schalt.gabel': { statt: passen([[152, 212], [235, 208]], 'Schaltgabeln einsetzen', 'Vier Gabeln, jede zwischen zwei kleinen Kolben. Alle müssen zugleich in ihre Schiebemuffen greifen. Halt sie ruhig, bis sie sitzen.', 'Alle greifen in ihre Nut.') },
    'schalt.ewelle': { statt: passen([[60, Dsg.EIN], [300, Dsg.EIN]], 'Innere Antriebswelle einschieben', 'Sie läuft mitten durch die äußere hindurch. Führ sie gerade hinein, sonst schlägt sie das Nadellager an.', 'Sie dreht sich leicht in der äußeren.') },
    'schalt.ewelle2': { statt: passen([[90, Dsg.EIN], [176, Dsg.EIN]], 'Äußere Antriebswelle einlegen', 'Ihre Räder greifen gleich in zwei Abtriebswellen. Dreh und halt sie ruhig, bis Zahn in Zahn liegt.', 'Zahn in Zahn, oben wie unten.') },
    'schalt.awelle': { statt: passen([[110, Dsg.AB1], [306, Dsg.AB1]], 'Abtriebswelle 1 einlegen', 'Sie trägt die Gänge 1 bis 4. Halt sie gerade, bis beide Lager in den Sitzen liegen.', 'Liegt in beiden Sitzen.') },
    'schalt.awelle2': { statt: passen([[110, Dsg.AB2], [306, Dsg.AB2]], 'Abtriebswelle 2 einlegen', 'Sie trägt den 5., den 6. und den Rückwärtsgang. Halt sie gerade, bis beide Lager in den Sitzen liegen.', 'Liegt in beiden Sitzen.') },
    'schalt.rueck': { statt: passen([[166, Dsg.RUECK], [226, Dsg.RUECK]], 'Rücklaufwelle einlegen', 'Sie sitzt zwischen zwei Wellen und dreht die Richtung um. Bring beide Räder zugleich in ihre Gegenräder.', 'Beide Räder greifen.') },
    'schalt.wlager': { raus: abziehen('Lager', 'Beide Lager sind unten, und die Welle ist ohne Kratzer.'), statt: ['waermen', { was: 'Lager' }] },
  };
  Object.assign(Griff, { gangrupf, schlupfkurve, greifpunkt, tropfstand, oeltropfen, tempvergleich, hebelanzeige, stiftblick, steckermess, glockenohr, dsgfuellen, grundlernen, ringmessen, ringstaffel, paketheben, filterkipp, ventilspuel, bajonett });
})();
