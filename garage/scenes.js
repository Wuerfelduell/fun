/* Baugruppen: alles, was sich am Auto zerlegen lässt.
   Reihenfolge in teile = Zeichenreihenfolge (hinten zuerst). Bildfeld 360 x 400.
   need   was vorher ab muss, auch aus anderen Baugruppen: 'rad.rad'
   bolts  Schraubenpositionen, nm Anzugsmoment (Zahl oder Funktion vom Auto), kreuz = über Kreuz, winkel = Drehwinkelstufen
   preis  Richtpreis des Marken-Nachbaus, 0 = nicht bestellbar; lager = beim Händler um die Ecke oft da
   fit    woran man erkennt, ob ein Angebot passt: mm (messen), code (Motorcode), fin (Fahrgestellnummer), bau (Baumonat)
   nass   welche Flüssigkeit beim Ausbau ausläuft; tun = Arbeit ohne neues Teil
   folge  Schrauben beim Lösen in dieser Reihenfolge, beim Einbau umgekehrt (Batteriepole)
   bleibt fest am Auto, nur ansehen oder bearbeiten; klein = Kleinteil, das auf der Rechnung nie als unnötig gilt
   tun    { lose } geht nur am ausgebauten Teil, { immer } auch, wenn noch etwas davor sitzt, { muss } braucht ein Vorhaben aus BRAUCHT (game.js), { wenn(c) } nicht bei jedem Auto */
(() => {
  const O = '#23282b';
  const box = (x, y, w, h, r = 5, fill = 'url(#mAlu)', extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${O}" stroke-width="1.6"/><path d="M${x + r} ${y + 3}h${w - 2 * r}" stroke="#fff" stroke-width="1.6" opacity=".35" stroke-linecap="round"/>${extra}`;
  const disc = (x, y, r, fill = 'url(#mAlu)', sw = 1.6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${O}" stroke-width="${sw}"/>`;
  const ring = (x, y, r, w, col) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${col}" stroke-width="${w}"/>`;
  const P = (d, fill = 'url(#mAlu)', sw = 1.6) => `<path d="${d}" fill="${fill}" stroke="${O}" stroke-width="${sw}" stroke-linejoin="round"/>`;
  const L = (d, col = O, w = 1.4, o = 1) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" opacity="${o}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const hose = (d, w = 14, col = '#33393d') => L(d, O, w + 3) + L(d, col, w) + L(d, '#fff', w * .16, .28);
  const rays = (x, y, n, fn) => Array.from({ length: n }, (_, i) => `<g transform="translate(${x} ${y}) rotate(${i * 360 / n})">${fn(i)}</g>`).join('');
  const gear = (x, y, r, n, fill = 'url(#mStahl)', hole = .3) => {
    let d = ''; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, s = 6.2832 / n; [[0, r], [.45, r], [.55, r * .92], [.95, r * .92]].forEach(([t, q]) => { d += `${d ? 'L' : 'M'}${(x + Math.cos(a + t * s) * q).toFixed(1)} ${(y + Math.sin(a + t * s) * q).toFixed(1)}`; }); }
    return P(d + 'Z', fill, 1.2) + ring(x, y, r * .74, 1, 'rgba(0,0,0,.25)') + disc(x, y, r * hole, '#565e62', 1);
  };
  const pulley = (x, y, r, fill = 'url(#mStahl)') => disc(x, y, r, '#3a4145') + disc(x, y, r * .86, fill) + ring(x, y, r * .6, 1.2, 'rgba(0,0,0,.25)') + disc(x, y, r * .24, '#4b5357', 1.2);
  const fins = (x, y, w, h, n) => Array.from({ length: n }, (_, i) => `<path d="M${x} ${(y + (i + .5) * h / n).toFixed(1)}h${w}" stroke="#2b3236" stroke-width="1" opacity=".45"/>`).join('');
  const vf = (x, y, w, h, n) => Array.from({ length: n }, (_, i) => `<path d="M${(x + (i + .5) * w / n).toFixed(1)} ${y}v${h}" stroke="#2b3236" stroke-width="1.2" opacity=".4"/>`).join('');
  const circle = (x, y, r, n, off = 0) => Array.from({ length: n }, (_, i) => [x + Math.sin((i / n + off) * 6.2832) * r, y - Math.cos((i / n + off) * 6.2832) * r]);
  const grund = (col = '#c9cfca') => `<rect width="360" height="400" fill="${col}"/>`;
  const block = (x, y, w, h) => P(`M${x} ${y + 8}q0 -8 8 -8h${w - 16}q8 0 8 8v${h - 24}l-14 16h${-(w - 28)}l-14 -16z`, 'url(#mGuss)');
  const diesel = (c) => c.sprit === 'D', E = (c) => c.sprit === 'E', belt = (c) => c.steuer === 'Riemen', kette = (c) => c.steuer === 'Kette';
  const zyl = [1, 2, 3, 4];
  /** Klebezettel an einem Platz, auf dem nicht das eigene Stück sitzt: Zündspulen und Kerzen darf man untereinander tauschen */
  const marke = (j, platz, x, y) => { const s = j ? Spiel.stueck(platz, j) : '', t = !s ? '' : j.neu[s] ? 'neu' : s !== platz ? `von ${s.slice(-1)}` : ''; return t && `<g transform="translate(${x} ${y})"><path d="M-20 -9H20V9H-20Z" fill="#ffe9a6" stroke="${O}" stroke-width="1.200"/><text y="5" text-anchor="middle" font-size="14" font-weight="700" fill="${O}">${t}</text></g>`; };

  const S = {};
  S.rad = {
    name: 'Rad & Bremse vorn', lift: 1, wenn: () => 1,
    bg: () => grund() + P('M-5 40H365V120Q300 70 180 70T-5 130Z', '#59625f') + P('M0 210L90 192V230L0 250Z', 'url(#mGuss)') + hose('M250 60Q262 120 262 180', 6, '#22272a'),
    teile: [
      { id: 'radlager', name: 'Radlager', d: () => disc(180, 212, 62, 'url(#mGuss)') + disc(180, 212, 44, 'url(#mStahl)') + rays(180, 212, 12, () => '<circle cy="-36" r="5" fill="#e4e9ea" stroke="#23282b"/>'), need: ['rad.nabe', 'rad.rad'], bolts: circle(180, 212, 54, 4, .125), nm: 70, min: 55, preis: 85, fit: 'mm', tool: 'presse' },
      { id: 'abs', name: 'ABS-Sensor', d: () => hose('M96 150Q70 120 60 60', 5, '#1f2426') + box(86, 140, 26, 34, 5, '#2a3034'), need: ['rad.scheibe', 'rad.rad'], bolts: [[99, 148]], nm: 8, min: 10, preis: 32, fit: 'bau', lager: 1 },
      { id: 'nabe', name: 'Radnabe', d: () => disc(180, 212, 50, 'url(#mStahl)') + disc(180, 212, 24, '#8a9296') + disc(180, 212, 13, 'url(#mGuss)') + rays(180, 212, 5, () => '<circle cy="-36" r="4.5" fill="#30373b"/>'), need: ['rad.scheibe', 'rad.rad'], bolts: [[180, 212]], nm: 250, min: 30, preis: 70, fit: 'mm', tool: 'abzieher', tun: { id: 'reinigen', label: 'Anlagefläche blank bürsten', min: 15 } },
      { id: 'scheibe', name: 'Bremsscheiben (Satz)', d: () => disc(180, 212, 122, 'url(#mScheibe)') + ring(180, 212, 104, .8, 'rgba(0,0,0,.18)') + ring(180, 212, 88, .8, 'rgba(0,0,0,.18)') + disc(180, 212, 64, 'url(#mGuss)') + disc(180, 212, 24, '#6a7276') + rays(180, 212, 5, () => '<circle cy="-42" r="5" fill="#30373b"/>'), need: ['rad.halter', 'rad.rad'], bolts: [[180, 156]], min: 12, preis: 92, fit: 'mm', lager: 1, tun: { id: 'rand', label: 'Rostrand abdrehen', min: 20 } },
      { id: 'halter', name: 'Sattelträger', d: () => P('M262 118q46 20 46 94t-46 94l-14 -20q26 -24 26 -74t-26 -74z', 'url(#mGuss)'), need: ['rad.belag', 'rad.rad'], bolts: [[284, 160], [284, 264]], nm: 120, min: 12, preis: 60, fit: 'mm' },
      { id: 'belag', name: 'Bremsbeläge (Satz)', d: () => P('M240 142q36 26 36 70t-36 70l-22 -16q24 -22 24 -54t-24 -54z', '#7b5a48') + P('M250 134q42 30 42 78t-42 78l-10 -8q36 -26 36 -70t-36 -70z', '#2c3235'), need: ['rad.sattel', 'rad.rad'], min: 12, preis: 38, fit: 'mm', lager: 1, tool: 'kolben' },
      { id: 'sattel', name: 'Bremssattel', d: () => P('M236 126q18 -14 40 2q44 34 44 84t-44 84q-22 16 -40 2l-8 -22q34 -20 34 -64t-34 -64z', 'url(#mAlu)') + disc(296, 212, 20, '#aab2b5') + L('M262 142q34 28 34 38M262 282q34 -28 34 -38', O, 1.2, .5), need: ['rad.rad'], bolts: [[262, 142], [262, 282]], nm: 35, min: 15, preis: 118, fit: 'bau', nass: 0 },
      { id: 'rad', name: 'Rad', d: (c) => `<g transform="translate(180 212) scale(${(168 / c.R).toFixed(3)})">${CarArt.wheel(c.R, c.rim, false, 0)}</g>`, bolts: (c) => circle(180, 212, 24, c.bolzen), nm: (c) => c.rad, kreuz: 1, min: 12, preis: 0 },
    ],
  };
  S.reifen = {
    name: 'Reifen & Felge', wenn: () => 1, need: 'rad.rad',
    bg: () => grund('#b9bfba') + P('M60 330H300L320 400H40Z', '#d0483b') + disc(180, 200, 40, '#59625f'),
    teile: [
      { id: 'felge', name: 'Felge', d: (c) => disc(180, 196, 112, '#8c9498') + `<g transform="translate(180 196) scale(${(112 / (c.R * .69)).toFixed(3)})"><clipPath id="fk"><circle r="${c.R * .72}"/></clipPath><g clip-path="url(#fk)">${CarArt.wheel(c.R, c.rim, false, c.bolzen)}</g></g>` + ring(180, 196, 112, 5, '#c5cccf'), need: ['rad.rad', 'reifen.reifen'], min: 10, preis: 95, fit: 'mm', tun: { id: 'reinigen', label: 'Felgenhorn schleifen und abdichten', min: 25 } },
      { id: 'ventil', name: 'Gummiventil', d: () => box(176, 92, 8, 24, 3, '#1f2426') + box(177, 88, 6, 7, 2, '#c9a227'), need: ['reifen.reifen'], min: 6, preis: 4, fit: 'mm', lager: 1 },
      { id: 'reifen', name: 'Reifen', d: () => `<circle cx="180" cy="196" r="139" fill="none" stroke="${O}" stroke-width="54"/><circle cx="180" cy="196" r="139" fill="none" stroke="#2a2f32" stroke-width="50"/>` + ring(180, 196, 150, 1, '#4c5458') + ring(180, 196, 124, 1, '#4c5458') + rays(180, 196, 40, () => '<path d="M0 -164v9" stroke="#15181a" stroke-width="4"/>') + `<path id="rt" d="M52 196a128 128 0 0 1 256 0" fill="none"/>`, need: ['rad.rad'], min: 15, preis: 78, fit: 'mm', lager: 1, tool: 'montier', tun: { id: 'wuchten', label: 'Rad auswuchten', min: 15, tool: 'montier' } },
    ],
  };
  S.fahrwerk = {
    name: 'Achse & Federung', lift: 1, wenn: () => 1,
    bg: () => grund() + P('M0 0H360V60H250L230 40H130L110 60H0Z', '#59625f') + P('M0 270H70V330H0Z', '#4a5254'),
    teile: [
      { id: 'antrieb', name: 'Antriebswelle', d: () => box(20, 226, 120, 14, 6, 'url(#mStahl)') + P('M34 212h34l12 12v18l-12 12H34z', '#2a2f32') + P('M176 214h-26l-14 10v18l14 10h26z', '#2a2f32'), need: ['rad.rad', 'fahrwerk.spur'], bolts: [[204, 233]], nm: 250, min: 45, preis: 140, fit: 'mm', tool: 'abzieher', wenn: (c) => !c.heck },
      { id: 'querlenker', name: 'Querlenker', d: () => P('M30 300L214 316l10 22l-24 14L60 344l-26 14l-18 -20z', 'url(#mGuss)') + disc(38, 322, 17, '#2a2f32') + disc(38, 322, 7, 'url(#mStahl)') + disc(212, 334, 14, 'url(#mStahl)'), need: ['rad.rad'], bolts: [[38, 350], [70, 336], [196, 340]], nm: 90, min: 40, preis: 74, fit: 'bau', lager: 1, tool: 'hammer', hinweis: 'Gummilager erst festziehen, wenn das Auto wieder auf den Rädern steht. Sonst sind sie dauernd verdreht und reißen.' },
      { id: 'spur', name: 'Spurstangenkopf', d: () => box(40, 268, 130, 11, 5, 'url(#mStahl)') + disc(184, 272, 14, '#3a4145') + box(178, 250, 11, 16, 2, 'url(#mStahl)'), need: ['rad.rad'], bolts: [[184, 246]], nm: 50, min: 25, preis: 24, fit: 'mm', lager: 1, tool: 'gelenk', tun: { id: 'einstellen', label: 'Spur einstellen', min: 40, tool: 'achs' } },
      { id: 'federbein', name: 'Federbein mit Domlager', d: () => box(196, 40, 76, 20, 8, '#2a2f32') + box(228, 60, 12, 90, 3, '#dfe4e6') + box(218, 130, 32, 98, 5, '#c93a2e') + Array.from({ length: 6 }, (_, i) => L(`M200 ${70 + i * 14}Q234 ${84 + i * 14} 268 ${66 + i * 14}`, '#3f7f86', 7)).join(''), need: ['rad.rad', 'fahrwerk.koppel'], bolts: [[206, 34], [262, 34], [222, 218], [246, 218]], nm: 85, min: 50, preis: 125, fit: 'fin', tool: 'feder' },
      { id: 'koppel', name: 'Koppelstange', d: () => box(287, 140, 9, 150, 4, 'url(#mStahl)') + disc(291, 138, 12, '#2a2f32') + disc(291, 292, 12, '#2a2f32') + hose('M291 292Q240 380 100 384', 9, '#6b7478'), need: ['rad.rad'], bolts: [[291, 138], [291, 292]], nm: 65, min: 15, preis: 22, fit: 'mm', lager: 1 },
    ],
  };
  S.motor = {
    name: 'Motor: Zündung & Luft', wenn: (c) => !E(c),
    bg: () => grund('#4d5654') + block(24, 96, 226, 230) + L('M0 380H360', '#2b3032', 10) + box(258, 11, 90, 51, 7, '#33393c') + box(265, 18, 76, 37, 4, '#15181a'),
    teile: [
      { id: 'kwsensor', name: 'Kurbelwellensensor', d: () => box(36, 300, 34, 18, 4, '#1f2426') + hose('M36 309Q10 320 4 360', 4, '#1f2426'), need: [], bolts: [[62, 309]], nm: 8, min: 20, preis: 29, fit: 'code' },
      ...zyl.map((n) => ({ id: 'duese' + n, name: `Einspritzventil Zyl. ${n}`, d: (c, j) => box(38 + (n - 1) * 52, 262, 16, 30, 3, '#4f7fa8') + box(42 + (n - 1) * 52, 290, 8, 10, 2, 'url(#mKup)') + `<text x="${46 + (n - 1) * 52}" y="283" text-anchor="middle" font-size="15" font-weight="700" fill="#fff">${n}</text>` + marke(j, 'motor.duese' + n, 52 + (n - 1) * 52, 312), need: ['motor.abdeckung'], bolts: [[46 + (n - 1) * 52, 256]], nm: 9, min: 25, preis: 68, fit: 'code' })),
      ...zyl.map((n) => ({ id: 'kerze' + n, name: `Zündkerze Zyl. ${n}`, gl: `Glühkerze Zyl. ${n}`, d: (c, j) => disc(56 + (n - 1) * 52, 166, 17, '#33393c') + disc(56 + (n - 1) * 52, 166, 9, '#f1f2ee') + (diesel(c) || (j && j.raus.includes('motor.spule' + n)) ? marke(j, 'motor.kerze' + n, 56 + (n - 1) * 52, 194) : ''), need: (c) => [diesel(c) ? 'motor.abdeckung' : 'motor.spule' + n], bolts: [[56 + (n - 1) * 52, 166]], nm: (c) => c.kerze || 18, min: 10, preis: 11, fit: 'code', lager: 1, tool: 'kerzen' })),
      ...zyl.map((n) => ({ id: 'spule' + n, name: `Zündspule Zyl. ${n}`, d: (c, j) => box(38 + (n - 1) * 52, 142, 36, 52, 6, '#262c2f') + box(45 + (n - 1) * 52, 126, 22, 20, 3, '#3a4246') + `<text x="${56 + (n - 1) * 52}" y="176" text-anchor="middle" font-size="16" font-weight="700" fill="#e8ece9">${n}</text>` + marke(j, 'motor.spule' + n, 56 + (n - 1) * 52, 113), need: ['motor.abdeckung'], bolts: [[56 + (n - 1) * 52, 186]], nm: 8, min: 6, preis: 34, fit: 'code', lager: 1, wenn: (c) => !diesel(c) })),
      { id: 'nwsensor', name: 'Nockenwellensensor', d: () => box(222, 118, 24, 20, 4, '#1f2426') + hose('M240 118Q250 80 220 50', 4, '#1f2426'), need: ['motor.abdeckung'], bolts: [[234, 132]], nm: 8, min: 10, preis: 27, fit: 'code' },
      { id: 'drossel', name: 'Drosselklappe', d: () => disc(286, 214, 30, 'url(#mAlu)') + disc(286, 214, 20, '#23282b') + `<ellipse cx="286" cy="214" rx="20" ry="7" fill="#c9a86a" stroke="${O}"/>`, need: ['motor.schlauch'], bolts: circle(286, 214, 26, 4, .125), nm: 9, min: 20, preis: 145, fit: 'code', tun: { id: 'reinigen', label: 'Klappe reinigen und anlernen', min: 20 } },
      { id: 'schlauch', name: 'Ansaugschlauch', d: () => hose('M286 206Q290 140 300 104', 32, '#2a3033') + Array.from({ length: 5 }, (_, i) => L(`M${274 + i * 2} ${184 - i * 14}h32`, '#15181a', 2)).join(''), need: ['motor.abdeckung'], bolts: [[286, 192], [300, 112]], min: 8, preis: 38, fit: 'code' },
      { id: 'unterdruck', name: 'Unterdruckschlauch', d: () => hose('M262 236Q220 246 210 226T130 216', 7, '#22282b'), need: ['motor.abdeckung'], min: 8, preis: 14, fit: 'code', lager: 1 },
      { id: 'lmm', name: 'Luftmassenmesser', d: () => box(276, 72, 48, 34, 6, '#30373a') + box(290, 60, 20, 14, 3, '#4a5458'), need: ['motor.abdeckung'], bolts: [[282, 100], [318, 100]], min: 10, preis: 89, fit: 'code', tun: { id: 'reinigen', label: 'Hitzdraht mit LMM-Reiniger spülen', min: 15 } },
      { id: 'luftfilter', name: 'Luftfilter', d: () => box(256, 8, 94, 56, 8, '#2a3033') + box(264, 16, 78, 18, 3, '#e9e2c8', vf(264, 16, 78, 18, 14)), bolts: [[262, 56], [344, 56]], min: 8, preis: 16, fit: 'mm', lager: 1 },
      { id: 'abdeckung', name: 'Motorabdeckung', d: (c) => P('M20 116q0 -14 14 -14h206q14 0 14 14v158q0 14 -14 14H34q-14 0 -14 -14z', '#2f3639') + box(56, 148, 160, 62, 8, '#3c4448', `<text x="136" y="186" text-anchor="middle" font-size="19" font-weight="700" fill="#cdd4d3">${c.motor.split(' ').slice(0, 2).join(' ')}</text>`) + vf(50, 228, 172, 40, 9), min: 4, preis: 0 },
    ],
  };
  /** Autos mit großen Vorsicherungen neben der Batterie */
  const vorsich = (c) => c.jahr[0] >= 1998 && !E(c);
  /** Angeschraubte Vorsicherung: Blechstreifen mit Kunststoff in der Mitte. tot = der Steg darin ist durchgeschmolzen */
  const streifen = (y, farbe, t, tot) => box(217, y - 7, 122, 14, 2, 'url(#mStahl)') + box(242, y - 14, 72, 28, 4, farbe) + `<path d="${tot ? `M250 ${y + 8}h18M288 ${y + 8}h18` : `M250 ${y + 8}h56`}" stroke="#8a5a2c" stroke-width="4"/>` + (tot ? `<path d="M267 ${y + 6}l6 4M289 ${y + 10}l-6 -4" stroke="#15181a" stroke-width="3"/><path d="M270 ${y + 8}h16" stroke="#15181a" stroke-width="7" opacity=".35"/>` : '') + `<text x="278" y="${y + 3}" text-anchor="middle" font-size="14" font-weight="700" fill="#23282b">${t}</text>`;
  const kaputt = (j, k, f) => !!j && j.fehler === f && j.raus.includes(k) && !j.neu[k];
  S.strom = {
    name: 'Batterie & Licht', wenn: () => 1,
    bg: (c) => grund('#4d5654') + P('M0 300Q120 270 360 300V400H0Z', '#8d9693') + (vorsich(c) ? box(196, 74, 152, 130, 8, '#30373a') + L('M210 88H226V182', O, 15) + L('M210 88H226V182', '#d99a5c', 12) : ''),
    teile: [
      { id: 'masse', name: 'Masseband', d: () => L('M60 190Q40 230 60 262', O, 11) + L('M60 190Q40 230 60 262', '#b5763c', 8) + L('M60 190Q40 230 60 262', '#e0a466', 2) + disc(60, 266, 9, 'url(#mStahl)'), need: [], bolts: [[60, 266]], nm: 20, min: 12, preis: 14, fit: 'mm', lager: 1, tun: { id: 'reinigen', label: 'Kontaktstelle blank machen', min: 12 } },
      { id: 'plus', name: 'Pluskabel', nenn: (c) => (vorsich(c) ? 'Pluskabel zu den Vorsicherungen' : E(c) ? 'Pluskabel zum Bordnetz' : 'Pluskabel zum Anlasser'), d: (c) => (vorsich(c) ? hose('M148 94Q158 42 188 52T208 80', 10, '#a5342a') + disc(210, 87, 10, 'url(#mKup)') : hose('M148 94Q204 62 212 130T238 222', 10, '#a5342a') + disc(240, 230, 10, 'url(#mKup)')), need: ['strom.vdeckel', 'strom.batterie'], bolts: (c) => [vorsich(c) ? [210, 87] : [240, 230]], nm: 12, min: 8, preis: 24, fit: 'mm', lager: 1, hinweis: 'Dick wie ein Finger, weil hier der ganze Strom durchmuss. Es ist nicht abgesichert, darum kommt die Batterie zuerst weg.' },
      { id: 'batterie', name: 'Batterie', d: () => box(40, 92, 130, 96, 6, '#262c2f') + box(40, 92, 130, 20, 6, '#3a4246') + disc(62, 94, 8, 'url(#mStahl)') + disc(148, 94, 8, 'url(#mStahl)') + `<text x="62" y="134" text-anchor="middle" font-size="22" font-weight="700" fill="#9fb3bd">−</text><text x="148" y="134" text-anchor="middle" font-size="22" font-weight="700" fill="#d5695e">+</text><rect x="58" y="146" width="94" height="26" rx="3" fill="#d9c23c"/><text x="105" y="165" text-anchor="middle" font-size="14" font-weight="700" fill="#23282b">12 V 60 Ah</text>`, bolts: [[62, 94], [148, 94]], folge: 1, nm: 6, min: 12, preis: 84, fit: 'mm', lager: 1 },
      { id: 'vluefter', name: 'Vorsicherung Kühlerlüfter 60 A', d: (c, j) => streifen(103, '#d9b84a', '60 A', kaputt(j, 'strom.vluefter', 'luefterstrom')), need: ['strom.vdeckel', 'strom.batterie'], bolts: [[228, 103], [328, 103]], nm: 9, min: 8, preis: 7, fit: 'code', lager: 1, wenn: vorsich, hinweis: 'Angeschraubt statt gesteckt: Beim Einschalten zieht der Lüfter so viel Strom, dass Steckfahnen heiß würden.' },
      { id: 'vabs', name: 'Vorsicherung ABS-Pumpe 50 A', d: () => streifen(140, '#cf7a58', '50 A'), need: ['strom.vdeckel', 'strom.batterie'], bolts: [[228, 140], [328, 140]], nm: 9, min: 8, preis: 7, fit: 'code', lager: 1, wenn: vorsich, hinweis: 'Sie versorgt die Pumpe im ABS-Block. Brennt sie durch, leuchtet die ABS-Lampe, und die Räder können blockieren.' },
      { id: 'haupt', name: 'Vorsicherung Lichtmaschine 150 A', nenn: (c) => (c.sprit === 'H' ? 'Vorsicherung Spannungswandler 150 A' : 'Vorsicherung Lichtmaschine 150 A'), d: (c, j) => streifen(178, '#8fae9a', '150 A', kaputt(j, 'strom.haupt', 'hauptsicherung')), need: ['strom.vdeckel', 'strom.batterie'], bolts: [[228, 178], [328, 178]], nm: 12, min: 12, preis: 12, fit: 'code', lager: 1, wenn: vorsich, hinweis: 'Durch sie läuft der ganze Ladestrom. Eine Seite hängt direkt an der Batterie, darum muss die vorher ab.' },
      { id: 'vdeckel', name: 'Deckel Vorsicherungen', d: () => box(192, 70, 160, 138, 9, '#262c2f') + '<path d="M204 94H340M204 184H340" stroke="#fff" stroke-width="1.500" opacity=".16"/><path d="M277 104l-20 30h16l-8 26 26 -35h-16l10 -21z" fill="#d9b84a" stroke="#15181a" stroke-width="1.500" stroke-linejoin="round"/><text x="272" y="201" text-anchor="middle" font-size="13" font-weight="700" fill="#aeb8b6">VORSICHERUNGEN</text>' + box(250, 64, 44, 11, 3, '#3a4246'), min: 1, preis: 0, wenn: vorsich, hinweis: 'Darunter sitzen nur die dicken Sicherungen für Lichtmaschine, Lüfter und ABS. Alle kleinen stecken im Sicherungskasten im Innenraum.' },
      { id: 'stecker', name: 'Lampenstecker', d: () => hose('M200 300Q170 250 190 220', 6, '#7a4a2a') + box(188, 290, 30, 24, 4, '#1f2426'), need: ['strom.birne'], min: 20, preis: 9, fit: 'mm', lager: 1 },
      { id: 'birne', name: 'Glühlampe H7', d: () => box(206, 296, 16, 18, 3, 'url(#mStahl)') + P('M222 298h22q8 7 0 14h-22z', '#dcebf0') + L('M230 305h8', '#d9a520', 2), need: ['strom.scheinwerfer'], min: 5, preis: 9, fit: 'mm', lager: 1 },
      { id: 'blinkv', name: 'Blinkerlampe vorn PY21W', sorte: ['PY21W, orange', 'P21W, klar'], d: () => box(304, 295, 14, 20, 3, 'url(#mStahl)') + '<circle cx="325" cy="305" r="11" fill="#f3a13c" stroke="#23282b" stroke-width="1.400"/>', need: ['strom.scheinwerfer'], min: 6, preis: 3, lager: 1 },
      { id: 'scheinwerfer', name: 'Scheinwerfer', d: () => P('M150 270Q250 240 338 282Q346 330 300 342Q200 352 146 330Q138 300 150 270Z', '#dfe9ea') + disc(210, 304, 28, '#b8c8cd') + disc(210, 304, 16, '#eef6f6') + disc(278, 306, 22, '#c4d2d6') + disc(278, 306, 12, '#eef6f6') + P('M306 268Q330 274 338 282Q345 326 308 340Q316 304 306 268Z', '#ee9a34'), bolts: [[158, 276], [330, 288], [156, 326]], nm: 5, min: 14, preis: 160, fit: 'fin' },
    ],
  };
  /** Ölfilter als Dose zum Anschrauben. Die übrigen Autos haben einen Papiereinsatz unter einem Deckel mit O-Ring. */
  const dose = (c) => /^(golf2|golf7|fiat500|twingo|focus|a4|mx5|ptcruiser|c300|voyager|mustang|wrangler)$/.test(c.id);
  /** Ölkühler am Filterflansch: Das Kühlwasser nimmt dem Öl die Hitze ab */
  const oelkuehler = (c) => /^(golf7|corsa|focus|a4|e90|w204|octavia|v70|mini|p911|t4|mx5)$/.test(c.id);
  const pleuel = [0, 1, 2, 3].map((i) => [125 + i * 47, i % 3 ? 194 : 218]);
  S.oel = {
    name: 'Unterboden & Öl', lift: 1, wenn: (c) => !E(c),
    // Über der Wanne dreht sich die Kurbelwelle, davor hängt das Ansaugsieb der Ölpumpe
    bg: () => grund('#59625f') + P('M30 40H330V300L290 330H70L30 300Z', 'url(#mGuss)') + P('M102 138H290V288L272 306H120L102 288Z', '#1c2123') + box(102, 199, 188, 14, 3, 'url(#mStahl)') + pleuel.map(([x, y]) => P(`M${x - 19} ${y < 200 ? 176 : 184}h8v${y < 200 ? 52 : 52}h-8zM${x + 11} ${y < 200 ? 176 : 184}h8v52h-8z`, 'url(#mGuss)', 1.200) + box(x - 11, y - 9, 22, 18, 3, '#dfe5e7')).join('') + L('M196 284V252H258', O, 13) + L('M196 284V252H258', '#8d979b', 10) + disc(196, 282, 19, '#aab4b8') + vf(182, 270, 28, 24, 8) + fins(182, 270, 28, 24, 6) + [343, 353].map((x) => L(`M${x} -5V405`, O, 7) + L(`M${x} -5V405`, '#8d979b', 4.400)).join('') + [60, 128, 262, 340].map((y) => box(337, y, 22, 8, 2, '#1f2426')).join(''),
    teile: [
      { id: 'kfilter', name: 'Kraftstofffilter', d: () => box(318, 150, 32, 86, 12, 'url(#mAlu)') + L('M334 150V120M334 236V266', '#c0392f', 5), need: ['oel.schutz'], bolts: [[334, 144], [334, 242]], min: 20, preis: 24, fit: 'code', lager: 1 },
      { id: 'simmer', name: 'Kurbelwellen-Simmerring', d: () => disc(62, 170, 26, '#2a2f32') + disc(62, 170, 15, 'url(#mStahl)'), need: ['oel.schutz', 'riemen.riemen'], min: 60, preis: 12, fit: 'mm', tool: 'eintreiber' },
      { id: 'schalter', name: 'Öldruckschalter', d: () => box(300, 78, 14, 30, 4, 'url(#mKup)') + hose('M307 78Q310 56 296 40', 4, '#1f2426'), need: ['oel.schutz'], bolts: [[307, 92]], nm: 20, min: 12, preis: 15, fit: 'code', lager: 1 },
      { id: 'lager', name: 'Pleuellagerschalen (Satz)', d: (c, j) => { const rot = j && j.fehler === 'oelspaene' && !j.neu['oel.lager']; return pleuel.map(([x, y]) => box(x - 13, y - 21, 26, 42, 5, 'url(#mStahl)') + `<path d="M${x - 13} ${y - 5}h26M${x - 13} ${y + 5}h26" stroke="${rot ? '#c0703a' : '#cfc7b4'}" stroke-width="3"/>`).join(''); }, need: ['oel.wanne'], bolts: pleuel.flatMap(([x, y]) => [[x, y - 14], [x, y + 14]]), nm: 30, winkel: [90], min: 110, preis: 62, tool: 'winkel', art: 'Ausführung', sorte: ['Standardmaß', 'Untermaß 0,25 mm'], hinweis: 'Dünne Schalen zwischen Pleuel und Kurbelwelle. Im Betrieb trennt nur ein Ölfilm die beiden.' },
      { id: 'wanne', name: 'Ölwanne mit Dichtung', d: () => P('M96 130H296V290L276 312H116L96 290Z', 'url(#mAlu)') + vf(116, 156, 160, 110, 9), need: ['oel.ablass'], bolts: [[106, 140], [196, 140], [286, 140], [106, 280], [286, 280], [196, 302]], nm: 12, min: 50, preis: 62, fit: 'code', tun: { id: 'reinigen', label: 'Ölsieb und Wanne auswaschen', min: 30 } },
      { id: 'gewinde', name: 'Gewinde in der Ölwanne', bleibt: 1, wenn: (c, j) => !j || !j.raus.includes('oel.wanne'), d: (c, j) => disc(196, 270, 19, '#8b959a') + (j && j.done.includes('c:oel.gewinde') ? disc(196, 270, 15, 'url(#mStahl)') : '') + disc(196, 270, 11.500, '#15181a') + [9.500, 7].map((r) => ring(196, 270, r, 1.100, '#59646a')).join(''), need: ['oel.ablass'], tun: { id: 'einsatz', label: 'Gewindeeinsatz setzen', min: 35, tool: 'gewinde', danach: 'Ein Stahleinsatz sitzt drin, haltbarer als das Alugewinde ab Werk.' } },
      { id: 'flansch', name: 'Flansch vom Ölfilter', bleibt: 1, wenn: dose, d: (c, j) => disc(214, 92, 31, 'url(#mAlu)') + ring(214, 92, 25, 1.200, '#7c888d') + (j && j.fehler === 'doppeldicht' && !j.done.includes('c:oel.flansch') ? ring(214, 92, 26, 5, '#1b1f21') + L('M196 74q6 -6 14 -7', '#5d686c', 1.600) : '') + rays(214, 92, 6, () => '<circle cy="-17" r="3" fill="#2b3236"/>') + disc(214, 92, 9, 'url(#mStahl)') + disc(214, 92, 5, '#23282b', 1), need: ['oel.filter'], tun: { id: 'reinigen', label: 'Dichtfläche reinigen', min: 4, danach: 'Blank und glatt, hier klebt nichts mehr.' } },
      { id: 'waerme', name: 'Ölkühler (Wärmetauscher)', wenn: oelkuehler, d: () => hose('M122 70Q104 60 100 44', 10, '#262c2f') + hose('M122 112Q92 116 84 92', 10, '#262c2f') + box(116, 58, 66, 66, 6, 'url(#mAlu)') + fins(122, 66, 54, 50, 7) + L('M182 92h6', '#8d979b', 14), need: ['oel.filter'], bolts: [[126, 66], [172, 116]], nm: 10, min: 35, preis: 118, fit: 'code', nass: 'kuehl', hinweis: 'Innen fließen Öl und Kühlwasser aneinander vorbei, getrennt durch dünnes Aluminium.' },
      { id: 'filter', name: 'Ölfilter', nenn: (c) => (dose(c) ? 'Ölfilter' : 'Ölfiltereinsatz mit O-Ring'), d: (c) => (dose(c) ? disc(214, 92, 34, '#d9822b') + disc(214, 92, 22, '#b9661a') + rays(214, 92, 10, () => '<path d="M0 -33v9" stroke="#7a4210" stroke-width="3"/>') : disc(214, 92, 34, '#30373a') + rays(214, 92, 16, () => '<path d="M0 -33v8" stroke="#15181a" stroke-width="3.500"/>') + disc(214, 92, 21, '#3d464a') + P('M204 75h20l10 17l-10 17h-20l-10 -17z', '#252b2e', 1.400)), need: ['oel.ablass'], bolts: [[214, 92]], nm: 20, min: 10, preis: 9, fit: 'code', lager: 1, tool: 'oelset' },
      { id: 'ablass', name: 'Ölablassschraube', d: () => disc(196, 270, 15, 'url(#mStahl)') + ring(196, 270, 15, 3, '#b5763c'), need: ['oel.schutz'], bolts: [[196, 270]], nm: 30, min: 15, preis: 2, klein: 1, fit: 'mm', lager: 1, nass: 'oel', tool: 'oelset', hinweis: 'Unter ihrem Kopf sitzt ein weicher Kupferring. Er verformt sich beim Anziehen und dichtet nur einmal.', tun: { id: 'ring', label: 'Neuen Dichtring aufziehen', min: 2, stoff: 'ringe', lose: 1, danach: 'Mit neuem Kupferring.' } },
      { id: 'schutz', name: 'Unterfahrschutz', d: () => P('M20 30H340V340L310 372H50L20 340Z', '#30373a') + vf(50, 70, 260, 90, 12) + vf(50, 200, 260, 110, 12), bolts: [[34, 46], [326, 46], [34, 330], [326, 330], [180, 362]], nm: 6, min: 10, preis: 0 },
    ],
  };
  S.riemen = {
    name: 'Riementrieb', wenn: (c) => !E(c),
    bg: () => grund('#4d5654') + block(70, 30, 220, 340) + pulley(180, 300, 52),
    teile: [
      { id: 'lima', name: 'Lichtmaschine', d: () => disc(92, 128, 50, 'url(#mAlu)') + rays(92, 128, 12, () => '<path d="M0 -44v14" stroke="#23282b" stroke-width="4"/>') + pulley(92, 128, 25), need: ['riemen.riemen'], bolts: [[58, 90], [58, 166]], nm: 23, min: 35, preis: 185, fit: 'code' },
      { id: 'freilauf', name: 'Generator-Freilauf', d: () => pulley(92, 128, 26, 'url(#mGuss)'), need: ['riemen.riemen'], bolts: [[92, 128]], nm: 80, min: 20, preis: 34, fit: 'code' },
      { id: 'klima', name: 'Klimakompressor', d: () => box(222, 160, 96, 78, 16, 'url(#mAlu)') + pulley(270, 200, 34), need: ['riemen.riemen'], bolts: [[232, 172], [308, 172], [270, 232]], nm: 25, min: 45, preis: 260, fit: 'code', nass: 'klima' },
      { id: 'spanner', name: 'Riemenspanner', d: () => P('M196 98l60 -30l14 22l-62 34z', 'url(#mGuss)') + pulley(206, 112, 24), need: ['riemen.riemen'], bolts: [[258, 82]], nm: 40, min: 15, preis: 46, fit: 'code' },
      { id: 'riemen', name: 'Keilrippenriemen', d: () => { const d = 'M66 128A26 26 0 0 1 108 107L182 128Q206 144 230 124L292 172A34 34 0 0 1 296 222L230 316A52 52 0 0 1 134 326Z'; return L(d, O, 14) + L(d, '#30373a', 11) + L(d, '#5a6468', 1.2) + L(d, '#5a6468', 6) + L(d, '#30373a', 4); }, min: 12, preis: 19, fit: 'mm', lager: 1 },
    ],
  };
  S.zahn = {
    name: 'Zahnriemen & Steuerzeiten', wenn: (c) => belt(c),
    bg: () => grund('#4d5654') + block(66, 24, 228, 350) + gear(180, 312, 28, 18),
    teile: [
      { id: 'wapu', name: 'Wasserpumpe', d: () => disc(246, 236, 36, 'url(#mAlu)') + gear(246, 236, 24, 18), need: ['zahn.zriemen'], bolts: circle(246, 236, 31, 3), nm: 12, min: 25, preis: 58, fit: 'code', nass: 'kuehl' },
      { id: 'zspanner', name: 'Spannrolle', d: () => pulley(122, 234, 24) + box(116, 228, 12, 12, 3, '#3a4145'), need: ['zahn.zriemen'], bolts: [[122, 234]], nm: 25, min: 12, preis: 39, fit: 'code' },
      { id: 'nockenrad', name: 'Nockenwellenrad', d: () => gear(180, 104, 58, 36) + rays(180, 104, 5, () => '<ellipse cy="-32" rx="8" ry="12" fill="#4d5654" stroke="#23282b"/>') + P('M180 46l-5 -9h10z', '#c0392f'), need: ['zahn.zriemen'], bolts: [[180, 104]], nm: 100, min: 20, preis: 88, fit: 'code', tool: 'abzieher' },
      { id: 'zriemen', name: 'Zahnriemen', d: () => { const d = 'M122 104A58 58 0 0 1 238 104L282 230A36 36 0 0 1 262 268L206 326A30 30 0 0 1 152 322L146 246Q148 226 142 216Z'; return L(d, O, 13) + L(d, '#2a3033', 10) + `<path d="${d}" fill="none" stroke="#6b767a" stroke-width="4" stroke-dasharray="3 4"/>`; }, need: ['zahn.deckel', 'riemen.riemen'], min: 45, preis: 49, fit: 'code', tool: 'arret', steuern: 1 },
      { id: 'deckel', name: 'Zahnriemendeckel', d: () => P('M104 100A76 76 0 0 1 256 100L300 226Q302 262 276 288L214 352H146L96 300V210Z', '#2f3639') + vf(140, 140, 90, 140, 7), need: ['riemen.riemen'], bolts: [[116, 88], [244, 88], [288, 236], [108, 290], [180, 342]], nm: 8, min: 15, preis: 0 },
    ],
  };
  S.kette = {
    name: 'Steuerkette', wenn: (c) => kette(c),
    bg: () => grund('#4d5654') + block(66, 24, 228, 350) + gear(180, 316, 28, 18),
    teile: [
      { id: 'schienen', name: 'Gleitschienen', d: () => P('M108 120q-14 80 14 170l14 -4q-26 -90 -12 -164z', '#caa36a') + P('M252 120q14 80 -14 170l-14 -4q26 -90 12 -164z', '#caa36a'), need: ['kette.kette'], bolts: [[118, 126], [244, 126]], nm: 18, min: 20, preis: 48, fit: 'code' },
      { id: 'spanner', name: 'Kettenspanner', d: () => box(62, 190, 48, 26, 5, 'url(#mAlu)') + box(106, 197, 14, 12, 2, 'url(#mStahl)'), need: ['kette.deckel'], bolts: [[74, 203]], nm: 65, min: 15, preis: 42, fit: 'code' },
      { id: 'kette', name: 'Steuerkette', d: () => { const d = 'M126 104A28 28 0 0 1 176 92L184 92A28 28 0 0 1 234 104L208 322A28 28 0 0 1 152 322Z'; return gear(150, 100, 34, 22) + gear(210, 100, 34, 22) + L(d, O, 11) + `<path d="${d}" fill="none" stroke="#c2cacd" stroke-width="7" stroke-dasharray="7 3" stroke-linecap="butt"/>`; }, need: ['kette.spanner'], min: 90, preis: 110, fit: 'code', tool: 'arret', steuern: 1 },
      { id: 'deckel', name: 'Steuerdeckel', d: () => P('M96 90Q100 50 180 46T264 90L272 220L240 356H120L88 220Z', 'url(#mAlu)') + vf(124, 120, 112, 190, 6) + disc(180, 316, 20, '#2a2f32'), need: (c) => (c.id === 'e90' ? ['kupplung.schwung'] : ['riemen.riemen']), bolts: [[106, 84], [180, 58], [254, 84], [264, 210], [96, 210], [126, 344], [234, 344]], nm: 10, min: 55, preis: 0, nass: 'oel' },
    ],
  };
  S.kuehl = {
    name: 'Kühlung & Klima', wenn: () => 1,
    bg: () => grund('#4d5654') + L('M0 380H360', '#2b3032', 10),
    teile: [
      { id: 'kondensator', name: 'Klimakondensator', d: () => box(40, 74, 280, 230, 6, '#a9b3b7', fins(48, 82, 264, 214, 34)) + L('M320 100H346V40', '#8f999d', 7), need: ['kuehl.kuehler'], bolts: [[52, 80], [308, 80]], nm: 8, min: 40, preis: 128, fit: 'fin', nass: 'klima' },
      { id: 'kuehler', name: 'Wasserkühler', d: () => box(26, 86, 26, 236, 6, '#2a3033') + box(308, 86, 26, 236, 6, '#2a3033') + box(50, 92, 260, 224, 3, '#7f8b90', vf(52, 94, 256, 220, 44)), need: ['kuehl.luefter', 'kuehl.schlauch'], bolts: [[39, 96], [321, 96]], nm: 8, min: 35, preis: 115, fit: 'fin', nass: 'kuehl' },
      { id: 'luefter', name: 'Lüftermotor', d: () => box(66, 104, 228, 200, 12, '#30373a') + disc(180, 204, 88, '#1c2123') + rays(180, 204, 7, () => '<path d="M-6 -22Q-26 -52 -14 -82Q14 -84 20 -74Q0 -50 8 -20Z" fill="#4c565a" stroke="#23282b"/>') + disc(180, 204, 25, '#5d686c'), bolts: [[78, 116], [282, 116], [78, 292], [282, 292]], nm: 6, min: 22, preis: 98, fit: 'fin' },
      { id: 'thermostat', name: 'Thermostat', d: () => P('M240 20h56l12 18l-12 20h-56l-12 -20z', 'url(#mAlu)') + disc(268, 39, 11, '#c9a24a'), need: ['kuehl.schlauch'], bolts: [[244, 39], [292, 39]], nm: 10, min: 18, preis: 27, fit: 'code', lager: 1 },
      { id: 'schlauch', name: 'Oberer Kühlerschlauch', d: () => hose('M258 38Q170 20 110 50T40 106', 22, '#262c2f'), bolts: [[232, 32], [44, 96]], min: 12, preis: 21, fit: 'code', nass: 'kuehl' },
      { id: 'deckel', name: 'Ausgleichsbehälter-Deckel', d: () => box(8, 10, 70, 46, 12, '#e6ebe6') + L('M12 42h62', '#d06fa0', 9, .7) + disc(43, 14, 17, '#2f6fa8') + rays(43, 14, 10, () => '<path d="M0 -16v5" stroke="#173a5a" stroke-width="2.4"/>'), min: 2, preis: 11, fit: 'code', lager: 1 },
    ],
  };
  S.abgas = {
    name: 'Turbo & Abgas', lift: 1, wenn: (c) => !E(c),
    bg: () => grund('#4d5654') + block(16, 20, 200, 130),
    teile: [
      { id: 'rohr', name: 'Mittelrohr', d: () => hose('M330 271H340Q352 271 352 300Q352 348 318 348H244', 17, '#8f8a80') + box(306, 260, 12, 22, 2, 'url(#mStahl)') + L('M282 340v16', '#6a5a48', 5), need: ['abgas.endtopf'], bolts: [[312, 256], [312, 288]], nm: 25, min: 25, preis: 86, fit: 'bau', tun: { id: 'schweissen', label: 'Riss schweißen', min: 30, tool: 'schweiss' } },
      { id: 'endtopf', name: 'Endschalldämpfer', d: () => box(8, 340, 60, 14, 4, 'url(#mStahl)') + P('M62 330q0 -14 16 -14h140q16 0 16 14v36q0 14 -16 14H78q-16 0 -16 -14z', 'url(#mGuss)') + fins(80, 322, 136, 52, 6) + box(232, 338, 16, 20, 3, 'url(#mStahl)'), bolts: [[240, 332], [240, 364]], nm: 25, min: 25, preis: 118, fit: 'fin' },
      { id: 'kat', name: 'Katalysator', nenn: (c) => (/e90|octavia/.test(c.id) ? 'Kat und Partikelfilter' : 'Katalysator'), d: () => P('M170 236h110l22 18v34l-22 18H170l-22 -18v-34z', 'url(#mStahl)') + fins(172, 246, 106, 50, 5) + box(302, 260, 58, 22, 4, 'url(#mStahl)'), need: ['abgas.flex', 'abgas.sonde2'], bolts: [[156, 246], [156, 296], [306, 252], [306, 290]], nm: 25, min: 40, preis: 340, fit: 'code', tun: { id: 'freibrennen', label: 'Partikelfilter freibrennen', min: 35, tool: 'obd2', immer: 1, muss: 'laufen', wenn: (c) => /e90|octavia/.test(c.id), danach: 'Freigebrannt, 5 % Ruß.' } },
      { id: 'sonde2', name: 'Lambdasonde nach Kat', d: () => box(318, 232, 12, 30, 3, 'url(#mStahl)') + hose('M324 232Q330 190 350 170', 4, '#1f2426'), bolts: [[324, 254]], nm: 45, min: 15, preis: 62, fit: 'code', tool: 'sondennuss' },
      { id: 'flex', name: 'Flexrohr', d: () => box(76, 260, 74, 24, 4, 'url(#mStahl)', vf(80, 262, 66, 20, 16)), need: ['abgas.schild'], min: 35, preis: 48, fit: 'mm', lager: 1, tool: 'schweiss' },
      { id: 'kruemmer', name: 'Krümmerdichtung mit Bolzen', d: () => [0, 1, 2, 3].map((i) => hose(`M${44 + i * 46} 108Q${44 + i * 46} 150 90 176`, 15, '#8d7a68')).join('') + box(24, 96, 186, 16, 4, '#8d7a68'), need: ['abgas.schild'], bolts: [[32, 104], [90, 104], [136, 104], [202, 104]], nm: 25, min: 50, preis: 34, fit: 'code' },
      { id: 'turbo', name: 'Turbolader', d: () => disc(92, 200, 44, '#8d7a68') + disc(92, 200, 16, '#4a4038') + disc(156, 200, 38, 'url(#mAlu)') + disc(156, 200, 15, '#3a4145') + rays(156, 200, 8, () => '<path d="M0 -14L4 -4" stroke="#cfd6d8" stroke-width="2"/>'), need: ['abgas.schild', 'abgas.oelleitung', 'abgas.ladeschlauch', 'abgas.flex'], bolts: [[66, 172], [66, 228], [118, 172], [118, 228]], nm: 25, min: 70, preis: 520, fit: 'code', wenn: (c) => c.turbo },
      { id: 'oelleitung', name: 'Öldruckleitung Turbo', d: () => L('M124 198Q126 160 170 150T222 90', O, 7) + L('M124 198Q126 160 170 150T222 90', '#b08a4a', 4.5), need: ['abgas.schild'], bolts: [[124, 180], [220, 92]], nm: 30, min: 20, preis: 39, fit: 'code', wenn: (c) => c.turbo },
      { id: 'suv', name: 'Schubumluftventil', d: () => box(186, 176, 34, 30, 6, '#2a3033') + box(196, 166, 14, 12, 3, '#4a5458'), bolts: [[192, 200], [214, 200]], nm: 10, min: 15, preis: 47, fit: 'code', wenn: (c) => c.turbo && c.sprit === 'B' },
      { id: 'ladeschlauch', name: 'Ladeluftschlauch', d: () => hose('M168 214Q230 250 262 200T330 70', 26, '#30373a') + L('M300 130l28 12', '#9aa4a8', 4) + L('M186 214l10 22', '#9aa4a8', 4), bolts: [[190, 226], [314, 136]], min: 18, preis: 44, fit: 'code', wenn: (c) => c.turbo },
      { id: 'sonde1', name: 'Lambdasonde vor Kat', d: () => box(108, 238, 12, 26, 3, 'url(#mStahl)') + hose('M114 238Q100 220 60 224', 4, '#1f2426'), bolts: [[114, 256]], nm: 45, min: 15, preis: 78, fit: 'code', tool: 'sondennuss' },
      { id: 'schild', name: 'Hitzeschild', d: () => P('M30 128Q90 116 128 132L136 236Q90 252 36 238Z', '#b9c2c6') + fins(42, 140, 84, 90, 7), bolts: [[42, 138], [122, 142], [46, 230], [126, 230]], nm: 10, min: 12, preis: 0 },
    ],
  };
  S.kupplung = {
    name: 'Kupplung & Schaltgetriebe', lift: 1, wenn: (c) => /-Gang$/.test(c.getriebe) && !E(c),
    bg: () => grund('#59625f') + block(10, 70, 100, 230) + disc(110, 190, 20, '#33393c'),
    teile: [
      { id: 'kwring', name: 'Kurbelwellen-Dichtring hinten', d: () => disc(118, 190, 30, '#2a2f32') + disc(118, 190, 18, 'url(#mStahl)'), need: ['kupplung.schwung'], min: 25, preis: 16, fit: 'code', tool: 'eintreiber' },
      { id: 'schwung', name: 'Zweimassenschwungrad', d: () => gear(136, 190, 88, 60, 'url(#mGuss)', .2) + ring(136, 190, 60, 2, '#30373a') + rays(136, 190, 6, () => '<circle cy="-24" r="4" fill="#23282b"/>'), need: ['kupplung.scheibe'], bolts: circle(136, 190, 26, 6), nm: 60, winkel: [90], kreuz: 1, min: 30, preis: 290, fit: 'code', tool: 'dreh' },
      { id: 'scheibe', name: 'Kupplungssatz', d: () => disc(150, 190, 72, '#8a6a50') + rays(150, 190, 16, () => '<path d="M0 -70v26" stroke="#4d3a2b" stroke-width="2"/>') + disc(150, 190, 40, 'url(#mStahl)') + rays(150, 190, 4, () => '<rect x="-6" y="-34" width="12" height="14" rx="3" fill="#4f7fa8" stroke="#23282b"/>') + disc(150, 190, 11, '#3a4145'), need: ['kupplung.druck'], min: 15, preis: 165, fit: 'code', tool: 'getr' },
      { id: 'druck', name: 'Druckplatte', d: () => disc(166, 190, 78, 'url(#mGuss)') + disc(166, 190, 56, '#aeb7ba') + rays(166, 190, 18, () => '<path d="M0 -54L0 -20" stroke="#4b5357" stroke-width="3"/>') + disc(166, 190, 16, '#33393c'), need: ['kupplung.getriebe'], bolts: circle(166, 190, 69, 6), nm: 22, kreuz: 1, min: 20, preis: 0 },
      { id: 'ausruecker', name: 'Ausrücklager', d: () => disc(222, 190, 22, 'url(#mStahl)') + disc(222, 190, 11, '#2a2f32'), need: ['kupplung.getriebe'], bolts: [[222, 172], [222, 208]], nm: 12, min: 12, preis: 44, fit: 'code' },
      { id: 'getriebe', name: 'Getriebe', d: () => P('M170 94Q200 80 226 108L330 130Q350 140 350 190T330 256L226 276Q200 300 170 288Z', 'url(#mAlu)') + vf(236, 128, 90, 124, 7) + L('M196 100V282', O, 1.4, .4), need: ['kupplung.anlasser', 'kupplung.welle'], bolts: [[182, 104], [182, 278], [212, 112], [212, 268]], nm: 60, min: 120, preis: 0, tool: 'getr' },
      { id: 'welle', name: 'Antriebswellen', d: () => box(250, 300, 110, 14, 6, 'url(#mStahl)') + P('M250 288h-26l-14 12v14l14 12h26z', '#2a2f32'), need: ['rad.rad'], bolts: [[236, 296], [236, 318]], nm: 70, min: 30, preis: 0 },
      { id: 'anlasser', name: 'Anlasser', d: () => box(120, 40, 100, 44, 16, '#3a4246') + box(132, 22, 66, 22, 9, 'url(#mStahl)') + disc(120, 62, 14, 'url(#mGuss)'), bolts: [[132, 74], [210, 74]], nm: 45, min: 30, preis: 135, fit: 'code' },
    ],
  };
  const offen = (j) => !j || j.raus.includes('automatik.wanne'); // ohne Wanne schaut man von unten auf Filter und Schieberkasten
  S.automatik = {
    name: 'Automatikgetriebe', lift: 1, wenn: (c) => c.automatik,
    bg: () => grund('#59625f') + P('M70 60H300Q330 70 330 180T300 306H70Z', 'url(#mGuss)') + P('M86 76H290Q314 86 314 180T290 290H86Z', '#3a4145') + box(60, 172, 270, 18, 5, 'url(#mStahl)'),
    teile: [
      { id: 'lamellen', name: 'Kupplungslamellen Underdrive', d: () => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => box(178 + i * 12, 106, 8, 150, 3, i % 2 ? 'url(#mStahl)' : '#8a5f3c')).join(''), need: ['automatik.pumpe'], min: 70, preis: 146, fit: 'fin', tool: 'lamelle' },
      { id: 'pumpe', name: 'Ölpumpe', d: () => box(140, 92, 30, 178, 6, 'url(#mAlu)') + gear(155, 181, 24, 14), need: ['automatik.wandler'], bolts: [[155, 100], [155, 262], [155, 136], [155, 226]], nm: 27, min: 30, preis: 0 },
      { id: 'wandler', name: 'Drehmomentwandler', d: () => P('M56 112Q120 100 132 140V222Q120 262 56 250Z', '#c2a24a') + L('M76 112V250M100 116V246', O, 1.4, .4), need: ['automatik.ausbau'], min: 15, preis: 310, fit: 'fin' },
      { id: 'ausbau', name: 'Getriebe (Ausbau)', d: (c, j) => P('M44 70Q70 40 130 48L300 60Q336 74 338 180T300 312L130 318Q70 326 44 296Z', 'url(#mAlu)') + vf(150, 74, 150, 160, 9) + L('M126 50V316', O, 1.6, .5) + (offen(j) ? P('M96 224H304V304L292 312H108L96 304Z', '#262c2f') : ''), need: ['rad.rad', 'automatik.wanne', 'automatik.schieber'], bolts: [[60, 90], [60, 276], [110, 60], [110, 308]], nm: 95, min: 170, preis: 0, tool: 'getr' },
      { id: 'schieber', name: 'Schieberkasten', d: (c, j) => (offen(j) ? box(106, 232, 188, 44, 5, 'url(#mAlu)') + [0, 1, 2, 3].map((i) => box(122 + i * 44, 240, 30, 10, 3, '#6b7478')).join('') : ''), need: ['automatik.filter'], bolts: [[118, 262], [200, 266], [282, 262]], nm: 5, min: 40, preis: 240, fit: 'fin' },
      { id: 'filter', name: 'ATF-Filter & ATF+4', d: (c, j) => (offen(j) ? box(140, 262, 120, 38, 9, '#e2e2d8') + fins(148, 267, 104, 28, 4) : ''), need: ['automatik.wanne'], min: 12, preis: 58, fit: 'fin' },
      { id: 'wanne', name: 'ATF-Wanne', d: () => P('M90 268H310V308L292 326H108L90 308Z', 'url(#mStahl)') + fins(110, 286, 180, 30, 3), bolts: [[100, 276], [200, 276], [300, 276], [140, 318], [260, 318]], nm: 19, min: 25, preis: 0, nass: 'atf' },
      { id: 'magnet', name: 'Magnetventilblock', d: () => box(214, 30, 88, 44, 6, '#2a3033') + [0, 1, 2, 3].map((i) => disc(228 + i * 20, 44, 7, '#8f999d')).join(''), bolts: [[222, 66], [258, 66], [294, 66]], nm: 13, min: 45, preis: 138, fit: 'fin' },
      { id: 'sensor', name: 'Eingangsdrehzahlsensor', d: () => box(150, 26, 20, 40, 4, '#1f2426') + hose('M160 26Q164 6 200 4', 4, '#1f2426'), bolts: [[160, 58]], nm: 27, min: 15, preis: 26, fit: 'fin' },
    ],
  };
  S.kopf = {
    name: 'Zylinderkopf', wenn: (c) => !E(c),
    bg: () => grund('#4d5654') + P('M20 230H340V390H20Z', 'url(#mGuss)') + zyl.map((n) => disc(68 + (n - 1) * 75, 268, 30, '#2b3134') + disc(68 + (n - 1) * 75, 268, 25, '#8c9599')).join(''),
    teile: [
      { id: 'dichtung', name: 'Zylinderkopfdichtung & Schrauben', d: () => `<path fill-rule="evenodd" d="M22 232H338V306H22Z${zyl.map((n) => { const x = 68 + (n - 1) * 75; return `M${x - 30} 268a30 30 0 1 0 60 0a30 30 0 1 0 -60 0Z`; }).join('')}" fill="#7f6a52" stroke="${O}" stroke-width="1.4"/>`, need: ['kopf.kopf'], min: 40, preis: 78, fit: 'code' },
      { id: 'kopf', name: 'Zylinderkopf', d: () => box(18, 150, 324, 90, 6, 'url(#mAlu)') + zyl.map((n) => disc(68 + (n - 1) * 75, 200, 18, '#6b7478') + disc(68 + (n - 1) * 75, 200, 10, '#3a4145')).join(''), need: (c) => ['kopf.nocken', 'abgas.schild', 'kuehl.schlauch', belt(c) ? 'zahn.zriemen' : 'kette.kette'], bolts: [[180, 164], [180, 226], [104, 164], [104, 226], [256, 164], [256, 226], [32, 164], [32, 226], [328, 164], [328, 226]], nm: 40, winkel: [90, 90], innen: 1, min: 90, preis: 480, fit: 'code', nass: 'kuehl', tool: 'winkel', tun: { id: 'planen', label: 'Beim Motorenbauer planen lassen (90 €)', min: 60, kosten: 90 } },
      { id: 'stoessel', name: 'Stößel (Satz)', d: () => zyl.map((n) => box(50 + (n - 1) * 75, 128, 14, 26, 4, 'url(#mStahl)') + box(72 + (n - 1) * 75, 128, 14, 26, 4, 'url(#mStahl)')).join(''), need: ['kopf.nocken'], min: 40, preis: 160, fit: 'code' },
      { id: 'nocken', name: 'Nockenwelle', d: () => box(16, 98, 328, 16, 7, 'url(#mStahl)') + zyl.map((n) => P(`M${46 + (n - 1) * 75} 88h20q8 18 0 38h-20q-6 -18 0 -38z`, 'url(#mGuss)') + P(`M${76 + (n - 1) * 75} 84h16q6 16 0 36h-16q-6 -16 0 -36z`, 'url(#mGuss)')).join(''), need: (c) => ['kopf.deckel', belt(c) ? 'zahn.zriemen' : 'kette.kette'], bolts: [[30, 122], [106, 122], [181, 122], [256, 122], [332, 122]], nm: 10, min: 45, preis: 210, fit: 'code' },
      { id: 'deckel', name: 'Ventildeckel mit Entlüftung', d: () => P('M18 66q0 -20 20 -20H322q20 0 20 20V148H18Z', '#30373a') + vf(40, 64, 280, 70, 14) + disc(290, 58, 18, '#d9b23c') + L('M280 58h20', O, 3), need: ['motor.abdeckung', 'motor.spule1'], bolts: [[34, 138], [126, 138], [234, 138], [326, 138]], nm: 10, min: 25, preis: 86, fit: 'code' },
    ],
  };
  S.hv = {
    name: 'Hochvolt-System', lift: 1, wenn: (c) => c.hv,
    bg: () => grund('#59625f') + box(20, 60, 320, 290, 14, '#3a4246'),
    teile: [
      ...zyl.map((n) => ({ id: 'modul' + n, name: `Batteriemodul ${n}`, d: (c, j) => box(40 + ((n - 1) % 2) * 144, 150 + Math.floor((n - 1) / 2) * 92, 134, 82, 6, '#5f7480', vf(46 + ((n - 1) % 2) * 144, 178 + Math.floor((n - 1) / 2) * 92, 122, 46, 12)) + `<text x="${107 + ((n - 1) % 2) * 144}" y="${171 + Math.floor((n - 1) / 2) * 92}" text-anchor="middle" font-size="15" font-weight="700" fill="#e8ece9">MODUL ${n}</text>` + marke(j, 'hv.modul' + n, 150 + ((n - 1) % 2) * 144, 218 + Math.floor((n - 1) / 2) * 92), need: ['hv.schutz'], bolts: [[48 + ((n - 1) % 2) * 144, 158 + Math.floor((n - 1) / 2) * 92], [166 + ((n - 1) % 2) * 144, 158 + Math.floor((n - 1) / 2) * 92]], nm: 9, min: 50, preis: 640, fit: 'fin', tool: 'hv' })),
      { id: 'schuetz', name: 'Hauptschütz', d: () => box(44, 82, 62, 54, 6, '#2a3033') + disc(62, 96, 6, 'url(#mKup)') + disc(88, 96, 6, 'url(#mKup)'), need: ['hv.schutz'], bolts: [[62, 96], [88, 96]], nm: 9, min: 25, preis: 130, fit: 'fin', tool: 'hv' },
      { id: 'kabel', name: 'HV-Leitung zum Klimakompressor', d: () => hose('M110 110Q190 70 220 118T330 100', 12, '#ee7a1c') + box(206, 96, 28, 30, 5, '#d9640c'), need: ['hv.schutz'], bolts: [[212, 102], [228, 120]], nm: 9, min: 30, preis: 110, fit: 'fin', tool: 'hv' },
      { id: 'luefter', name: 'Batteriekühlung', d: () => box(252, 76, 74, 62, 8, '#2f3639') + disc(289, 107, 24, '#1c2123') + rays(289, 107, 6, () => '<path d="M-3 -6Q-8 -14 -2 -22L6 -18Z" fill="#6b7478"/>'), need: ['hv.schutz'], bolts: [[260, 84], [318, 84]], nm: 6, min: 20, preis: 145, fit: 'fin', tun: { id: 'reinigen', label: 'Lüfter und Filtermatte reinigen', min: 30 } },
      { id: 'schutz', name: 'Batterieabdeckung', d: () => box(16, 56, 328, 300, 16, '#8d9693') + fins(40, 90, 280, 230, 10) + P('M180 150l34 58h-68z', '#f2b632') + `<text x="180" y="200" text-anchor="middle" font-size="30" font-weight="700" fill="#23282b">⚡</text>`, need: ['hv.stecker'], bolts: [[32, 72], [328, 72], [32, 340], [328, 340], [180, 72], [180, 340]], nm: 20, min: 35, preis: 0, tool: 'hv' },
      { id: 'stecker', name: 'Service-Trennstecker', d: () => box(150, 10, 60, 40, 8, '#ee7a1c') + box(166, 2, 28, 20, 5, '#d9640c'), min: 25, preis: 0, tool: 'hv', hinweis: 'Freischalten, gegen Wiedereinschalten sichern, Entladezeit abwarten, Spannungsfreiheit zweipolig messen. Erst dann anfassen.' },
    ],
  };

  window.SCENES = S;
  window.Zeichne = { box, disc, ring, P, L, hose, rays, gear, pulley, fins, vf, circle, grund, block };
  /** Teil über seine Kennung holen: 'rad.belag' */
  window.teil = (key) => { const [s, t] = key.split('.'); return S[s] && S[s].teile.find((p) => p.id === t); };
  /** Schicht ohne eigenes Teil, die mitten im Bild liegt, etwa das Türblech vor der Scheibe: ebene = { vor: Teil, d } */
  window.schicht = (sid, pid, c, j) => { const e = S[sid].ebene; return e && e.vor === pid ? e.d(c, j) : ''; };
  window.teile = (sid, car, j) => S[sid].teile.filter((p) => !p.wenn || p.wenn(car, j));
  window.DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<linearGradient id="mAlu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dde3e5"/><stop offset=".5" stop-color="#b9c2c5"/><stop offset="1" stop-color="#929da1"/></linearGradient>
<linearGradient id="mStahl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d3dadc"/><stop offset=".5" stop-color="#9ba6aa"/><stop offset="1" stop-color="#77838a"/></linearGradient>
<linearGradient id="mGuss" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7c888d"/><stop offset="1" stop-color="#586368"/></linearGradient>
<linearGradient id="mKup" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d99a5c"/><stop offset="1" stop-color="#a8652c"/></linearGradient>
<radialGradient id="mScheibe"><stop offset=".4" stop-color="#8f9a9e"/><stop offset=".7" stop-color="#cbd3d5"/><stop offset="1" stop-color="#a7b1b5"/></radialGradient>
</defs></svg>`;
})();
