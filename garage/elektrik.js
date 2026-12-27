/* Elektrik: Sicherungskasten mit Belegungsplan, Heckleuchte mit ihren Lampen und die Schaltung dahinter.
   Der Plan ist je Auto anders. Extras wie Sitzheizung oder Anhängerdose hat nicht jedes Auto, dann bleibt der Steckplatz leer.
   lichter(j, schalter) rechnet aus, welche Lampe wie hell brennt. Prüfungen und Handspiele fragen nur dort nach. */
(() => {
  const { box, disc, ring, P, L, hose } = Zeichne, { mix } = CarArt, O = '#23282b';
  /** Zufall, der für denselben Namen immer gleich ausfällt */
  const saat = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; return (h >>> 0) / 4294967296; };
  const weg = (j, k) => !!j && j.raus.includes(k);

  // ---------- Stromkreise ----------
  /* Name, mögliche Stärken in Ampere, Klemme: 30 = immer Strom, 15 = nur bei Zündung */
  const KREIS = {
    vorpumpe: ['Vorförderpumpe im Tank', [8], 15], ablinks: ['Abblendlicht links', [10, 15], 15], abrechts: ['Abblendlicht rechts', 'ablinks', 15], fern: ['Fernlicht', [15, 20], 15], standl: ['Stand- und Rücklicht links', [5, 7.5], 30], standr: ['Stand- und Rücklicht rechts', 'standl', 30],
    blink: ['Blinker', [10, 15], 15], warn: ['Warnblinker', [15], 30], brems: ['Bremslicht', [10, 15], 30], rueck: ['Rückfahrlicht', [7.5, 10], 15], nebel: ['Nebelschlusslicht', [7.5, 10], 15], kennz: ['Kennzeichenlicht', [5], 30],
    wisch: ['Scheibenwischer', [20, 25, 30], 15], heck: ['Heckscheibenheizung', [20, 25, 30], 15], geblaese: ['Gebläse', [25, 30, 40], 15], hupe: ['Hupe', [15, 20], 30], radio: ['Radio', [10, 15, 20], 30], innen: ['Innen- und Kofferraumlicht', [7.5, 10], 30], kombi: ['Kombiinstrument', [5, 7.5, 10], 15],
    fenster: ['Fensterheber', [20, 25, 30], 15], zv: ['Zentralverriegelung', [15, 20], 30], airbag: ['Airbag', [7.5, 10], 15], pumpe: ['Kraftstoffpumpe', [15, 20], 15], motor: ['Motorsteuergerät', [10, 15], 15], zuend: ['Zündspulen', [15, 20], 15], gluh: ['Glühanlage', [40], 30], obd: ['Diagnosestecker', [10], 30],
    fahr: ['Fahrsteuergerät', [10, 15], 15], laden: ['Ladesteuerung', [7.5, 10], 30], kmp: ['Kühlmittelpumpe vom Antrieb', [10, 15], 15],
    abs: ['ABS', [25, 30, 40], 30], pbremse: ['Parkbremse', [30], 30], dsg: ['Getriebesteuergerät', [15, 20], 30], luefter: ['Kühlerlüfter', [30, 40], 30], zwp: ['Zusatzwasserpumpe', [7.5, 10], 30], dose: ['12-V-Dose', [15, 20], 30], sitz: ['Sitzheizung', [20, 25], 15], ahk: ['Anhängerdose', [15, 20, 25], 30], dach: ['Schiebedach', [20, 25], 15], klima: ['Klimaanlage', [7.5, 10], 15], spiegel: ['Außenspiegel', [5], 15], alarm: ['Alarmanlage', [5], 30], fernl: ['Fernlicht links', [8], 15], fernr: ['Fernlicht rechts', [8], 15], heizung: ['Standheizung', [20], 30], kamera: ['Rückfahrkamera', [5], 15],
  };
  const FARBE = { 5: '#d8b384', 7.5: '#8a5a36', 10: '#c93a2e', 15: '#3f78b0', 20: '#eec52e', 25: '#e3ebec', 30: '#4a9a58', 40: '#e8862a' };
  const STAERKEN = Object.keys(FARBE).map(Number).sort((a, b) => a - b);
  /* Beim Volvo 240 stehen 16 davon in zwei Reihen, Platz 5 ist frei, und die Scheinwerfer haben keine.
     Käfer und Trabant haben nur zwölf und acht Sicherungen: Stäbchen aus Keramik, über die ein Blechstreifen läuft. Reihenfolge und Stärken nach der Betriebsanleitung, beim Käfer ist Platz 7 frei. Die Ente kommt mit vier aus, ihre Scheinwerfer haben gar keine. */
  const STAEBCHEN = {
    kaefer: ['standl 8', 'standr 8', 'ablinks 8', 'abrechts 8', 'fernl 8', 'fernr 8', ' 0', 'warn 8', 'innen 16', 'wisch 16', 'brems 8', 'blink 8'],
    ente: ['standl 16', 'standr 16', 'blink 16', 'brems 16'],
    v240: ['radio 8', 'wisch 16', 'geblaese 25', 'vorpumpe 8', ' 0', 'pumpe 16', 'brems 8', 'innen 8', 'warn 8', 'fenster 16', 'heck 16', 'rueck 8', 'blink 8', 'nebel 8', 'standl 8', 'standr 8'],
    trabant: ['fernl 8', 'fernr 8', 'ablinks 8', 'abrechts 8', 'standl 8', 'standr 8', 'blink 8', 'brems 8'],
  }, KERAMIK = { 5: '#e8c832', 8: '#f1f2ee', 16: '#c93a2e', 25: '#3f78b0' }, alt12 = (c) => stil(c) === 'staebchen';
  const MIT = {
    kaefer: { standr: 'Stand- und Rücklicht rechts, Kennzeichen', fernl: 'Fernlicht links und blaue Kontrolle', wisch: 'Scheibenwischer und Gebläse', brems: 'Bremslicht und Hupe', blink: 'Blinker, Tankuhr, Lade- und Öldruckkontrolle' },
    ente: { standl: 'Stand- und Rücklicht links, Tacho', standr: 'Stand- und Rücklicht rechts, Kennzeichen', blink: 'Blinker, Scheibenwischer und Tankuhr', brems: 'Bremslicht, Hupe, Warnblinker und Innenlicht' },
    v240: { radio: 'Radio, Anzünder und Heckwischer', wisch: 'Scheibenwischer und Hupe', geblaese: 'Heizungsgebläse', vorpumpe: 'Vorförderpumpe im Tank', pumpe: 'Hauptpumpe', brems: 'Bremslicht und Tempomat', innen: 'Innenlicht, Zentralverriegelung, Uhr', heck: 'Schnellgang, Heckscheibe, Sitzheizung', rueck: 'Rückfahrlicht, Relais der Fensterheber', blink: 'Blinker, Instrumente, Einspritzrelais', standl: 'Stand- und Rücklicht links', standr: 'Stand- und Rücklicht rechts, Instrumentenlicht' },
    trabant: { standr: 'Stand- und Rücklicht rechts, Tacho', fernl: 'Fernlicht links und blaue Kontrolle', brems: 'Bremslicht, Hupe, Innenlicht, Steckdose', blink: 'Blinker, Wischer und Waschpumpe' },
  };
  /** Wie der Stromkreis bei diesem Auto heißt, welche Stärken es zu kaufen gibt und welche Farbe sie haben */
  const kreisname = (c, id) => (alt12(c) && MIT[c.id][id]) || KREIS[id][0], staerken = (c) => (alt12(c) ? Object.keys(KERAMIK).map(Number) : STAERKEN), ton = (c, a) => (alt12(c) ? KERAMIK : FARBE)[a], dunkel = (c, a) => (alt12(c) ? a > 8 : a !== 5 && a < 20);
  const D = (c) => c.sprit === 'D', strom = (c) => c.sprit === 'E', stil = (c) => (STAEBCHEN[c.id] ? 'staebchen' : c.kasten || (c.jahr[0] < 2000 && !/^(v70|ka|yaris)$/.test(c.id)) ? 'alt' : c.jahr[0] < 2008 ? 'mitte' : 'neu');
  /** Elektrische Parkbremse und Doppelkupplungsgetriebe haben eigene Sicherungen. Sie stecken dort, wo sonst welche für Extras wären. */
  const parkt = (c) => Hbremse.motor(c) && !strom(c), extra = (c) => EXTRA[stil(c)].filter((id) => !(parkt(c) && /^(alarm|ahk)$/.test(id)) && !(c.dsg && id === 'sitz'));
  /** Immer da / nur in manchen Autos. Alte Wagen kommen mit halb so vielen Sicherungen aus. */
  const FEST = {
    alt: (c) => ['ablinks', 'abrechts', 'fern', 'standl', 'standr', 'blink', 'warn', 'brems', 'wisch', 'heck', 'geblaese', 'innen', 'zwp', 'hupe', ...(/golf2|w124|puchg/.test(c.id) ? [] : ['pumpe']), ...(D(c) && !Motorbau.B(c).reihe ? ['gluh'] : [])],
    mitte: (c) => ['ablinks', 'abrechts', 'fern', 'standl', 'standr', 'blink', 'brems', 'rueck', 'nebel', 'wisch', 'heck', 'geblaese', 'innen', 'zwp', 'hupe', 'kombi', 'motor', 'obd', 'airbag', D(c) ? 'gluh' : 'pumpe', ...(parkt(c) ? ['pbremse'] : []), ...(c.dsg ? ['dsg'] : [])],
    neu: (c) => ['ablinks', 'abrechts', 'fern', 'standl', 'standr', 'blink', 'brems', 'rueck', 'nebel', 'kennz', 'wisch', 'heck', 'geblaese', 'innen', 'zwp', 'hupe', 'kombi', strom(c) ? 'fahr' : 'motor', 'obd', 'airbag', strom(c) ? 'laden' : D(c) ? 'gluh' : 'zuend', strom(c) ? 'kmp' : 'pumpe', 'fenster', 'zv', 'abs', 'luefter', ...(parkt(c) ? ['pbremse'] : [])],
  };
  const EXTRA = { staebchen: [], alt: ['nebel', 'rueck', 'radio', 'dose', 'dach', 'ahk', 'kombi'], mitte: ['radio', 'sitz', 'ahk', 'klima'], neu: ['radio', 'dose', 'sitz', 'ahk', 'dach', 'alarm'] };
  const kreise = {};
  /** Alle Steckplätze dieses Autos: { id, nr, x, y, quer, a }. id = '' heißt: hier war nie eine Sicherung. */
  function plan(c) {
    if (kreise[c.id]) return kreise[c.id];
    const s = stil(c), ort = [];
    if (s === 'staebchen') return (kreise[c.id] = STAEBCHEN[c.id].map((q, i, l) => { const [id, a] = q.split(' '), eng = l.length > 12; return { id, nr: i + 1, x: eng ? 37 + (i % 8) * 41 : 38 + (12 - l.length) * 12.9 + i * 25.8, y: eng ? 129 + (i > 7) * 96 : 158, quer: 0, a: +a, stab: 1, eng }; }));
    if (s === 'neu') for (let r = 0; r < 8; r++) [52, 114, 252, 314].forEach((x) => ort.push([x, 40 + r * 32.5, 1]));
    else for (let r = 0; r < 3; r++) for (let i = 0; i < 8; i++) ort.push([37 + i * 41, (s === 'alt' ? 136 : 42) + r * 56, 0]);
    const ids = [...FEST[s](c), ...extra(c)].sort((a, b) => saat(c.id + a) - saat(c.id + b));
    while (ids.length < ort.length) ids.splice(Math.floor(saat(c.id + ids.length) * (ids.length + 1)), 0, '');
    const amp = (id) => { const a = KREIS[id][1]; return typeof a === 'string' ? amp(a) : a[Math.floor(saat(`${c.id}/${id}`) * a.length)]; };
    return (kreise[c.id] = ids.map((id, i) => ({ id, nr: i + 1, x: ort[i][0], y: ort[i][1], quer: ort[i][2], a: id ? amp(id) : 0 })));
  }
  const platz = (c, id) => plan(c).find((p) => p.id === id);
  /** Hat dieses Auto den Stromkreis? Extras hängen am einzelnen Wagen. */
  const hat = (c, j, id) => !!platz(c, id) && (!extra(c).includes(id) || !j || saat(`${j.id}|${id}`) < .55);
  /** Gesteckte Sicherungen eines Autos */
  const gesteckt = (c, j) => plan(c).filter((p) => p.id && hat(c, j, p.id) && !weg(j, `sich.${p.id}`));
  /** Welche Sicherung ist gerade durchgebrannt? */
  const durch = (j) => { const v = Spiel.offene(j).find((x) => { const f = FEHLER[x.fehler]; return f.durch && (f.sofort || !j.done.includes(`sich.${f.durch}`)); }); return v ? FEHLER[v.fehler].durch : ''; };
  /** Was an einer heilen Sicherung nicht stimmt, steht als kontakt am Fehler: 'gruen' = ihre Enden leiten nicht mehr, 'leer' = es kommt schon kein Strom bei ihr an */
  const kontakt = (j, id) => { const v = Spiel.offene(j).find((x) => (FEHLER[x.fehler].kontakt || {})[id]), wie = v ? FEHLER[v.fehler].kontakt[id] : ''; return wie === 'gruen' && j.done.includes(`sich.${id}`) ? '' : wie; };
  /** Stärke, die gerade steckt. Manchmal war vor dir schon jemand dran, und dann stimmt sie nicht mit dem Plan überein. */
  const steckt = (c, j, id) => (j && ((j.staerke && j.staerke[id]) || Spiel.probleme(j).map((v) => { const s = FEHLER[v.fehler].staerke; return (typeof s === 'function' ? s(c) : s || {})[id]; }).find(Boolean))) || platz(c, id).a;

  // ---------- Relais ----------
  const RELAIS = [['relais', 'Relais Zusatzwasserpumpe', 'ZWP', '#4a5a66', (c) => !STAEBCHEN[c.id]], ['rblink', 'Blinkrelais', 'BLINK', '#8a8f86', (c) => c.jahr[0] < 2003 || !!c.kasten], ['rpumpe', 'Relais Kraftstoffpumpe', 'PUMPE', '#33393c', (c) => c.sprit === 'B' && c.id !== 'golf2' && !schlicht(c)], ['rluefter', 'Relais Kühlerlüfter', 'LÜFTER', '#33393c', (c) => !schlicht(c) && stromluefter(c)], ['rabblend', 'Abblendrelais', 'LICHT', '#4a5a66', (c) => !!c.luftkuehl], ['odrelais', 'Relais Schnellgang', '5. GANG', '#9a3b30', (c) => !!c.schnellgang]];
  /** Was auf dem Relais steht. Beim Civic versorgt eines die Einspritzung und die Pumpe */
  const relaistext = (c, r) => (r[0] === 'rpumpe' && c.hauptrelais ? 'HAUPT' : r[2]);
  const relaisort = (c) => { const s = stil(c), l = RELAIS.filter((r) => r[4](c)), o = {}; l.forEach((r, i) => { o[r[0]] = s === 'neu' ? [180, 54 + i * 70 + (l.length < 4 ? 30 : 0)] : [68 + i * 75 + (4 - l.length) * 37, s === 'mitte' ? 246 : 56]; }); return o; };
  const relaisbild = (x, y, t, f) => box(x - 30, y - 29, 60, 58, 6, f) + `<path d="M${x - 22} ${y - 20}h44M${x - 22} ${y + 20}h44" stroke="#fff" stroke-width="1.400" opacity=".22"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-size="${t.length > 5 ? 14 : 16}" font-weight="700" fill="#e8ece9">${t}</text>`;

  // ---------- Sicherungen zeichnen ----------
  const zahl1 = (a) => String(a).replace('.', ',');
  /** Stäbchen aus Keramik mit Blechstreifen, an beiden Enden ein spitzer Kontakt. Durchgebrannt fehlt in der Mitte ein Stück vom Streifen. */
  const staebchen = (a, kaputt, g = 1, gruen = 0) => `<g transform="scale(${g})"><path d="M-5 -28L0 -36L5 -28V28L0 36L-5 28Z" fill="${gruen ? '#6fa58a' : 'url(#mKup)'}" stroke="${O}" stroke-width="1.2"/><rect x="-7.500" y="-27" width="15" height="54" rx="4" fill="${KERAMIK[a]}" stroke="${O}" stroke-width="1.4"/>${kaputt ? '<path d="M5 -27V-6M5 7V27" stroke="#b5763c" stroke-width="3"/><path d="M5 -5l-3 3M5 6l-2 -3" stroke="#1a1a1a" stroke-width="2.6"/>' : '<path d="M5 -27V27" stroke="#c98a4a" stroke-width="3"/>'}</g><text x="${-1.5 * g}" y="${5 * g}" text-anchor="middle" font-size="${(a > 9 ? 11 : 14) * g}" font-weight="700" fill="${a > 8 ? '#fff' : O}">${a}</text>`;
  /** Kopf einer gesteckten Sicherung, um den Nullpunkt */
  const kopf = (a, quer, stab) => { if (stab) return staebchen(a); const f = FARBE[a], hell = a === 5 || a >= 20; return `<g ${quer ? 'transform="rotate(90)"' : ''}><path d="M-14.500 -19h29v31q0 4 -4 4h-21q-4 0 -4 -4z" fill="${f}" stroke="${O}" stroke-width="1.600"/><path d="M-14.500 -12h29" stroke="${O}" stroke-width="1" opacity=".5"/><path d="M-10.500 -18h5v5h-5zM5.500 -18h5v5h-5z" fill="#e9eef0" stroke="${O}" stroke-width=".9"/></g><text ${quer ? 'x="-2" y="5.500"' : 'y="8"'} text-anchor="middle" font-size="${a === 7.5 ? 14 : 16}" font-weight="700" fill="${hell ? O : '#fff'}">${zahl1(a)}</text>`; };
  /** Ausgebaute Sicherung von vorn: Steckfahnen und Schmelzdraht hinter dem Kunststoff */
  const ganze = (a, kaputt, stab, gruen) => (stab ? staebchen(a, kaputt, .82, gruen) : `<path d="M-15 8h9v24l-4.500 5l-4.500 -5zM6 8h9v24l-4.500 5l-4.500 -5z" fill="url(#mStahl)" stroke="${O}" stroke-width="1.200"/><path d="M-19 -20h38v28q0 5 -5 5h-28q-5 0 -5 -5z" fill="${FARBE[a]}" stroke="${O}" stroke-width="1.600"/><path d="M-13 -2h26v11h-26z" fill="#fff" opacity=".55"/><path d="${kaputt ? 'M-11 8q0 -8 6 -8M11 8q0 -8 -5 -7' : 'M-11 8q0 -8 6 -8t10 0q6 0 6 8'}" fill="none" stroke="${O}" stroke-width="2.200"/>${kaputt ? '<path d="M-4 1l3 3M5 2l-3 2" stroke="#1a1a1a" stroke-width="3" opacity=".5"/>' : ''}<text y="-7" text-anchor="middle" font-size="14" font-weight="700" fill="${a === 5 || a >= 20 ? O : '#fff'}">${zahl1(a)}</text>`);
  const sockel = (p) => (p.stab ? `<rect x="${p.x - 10}" y="${p.y - (p.eng ? 39 : 44)}" width="20" height="${p.eng ? 78 : 88}" rx="3" fill="#14181a"/><path d="M${p.x - 6} ${p.y - 40}h12v7l-6 5l-6 -5zM${p.x - 6} ${p.y + 40}h12v-7l-6 -5l-6 5z" fill="#a9794a" stroke="${O}" stroke-width="1"/><text x="${p.x}" y="${p.y + (p.eng ? 53 : 62)}" text-anchor="middle" font-size="14" font-weight="600" fill="#c3cdca">${p.nr}</text>` : `<g transform="translate(${p.x} ${p.y})${p.quer ? ' rotate(90)' : ''}"><rect x="-17" y="-22" width="34" height="42" rx="4" fill="#14181a"/><path d="M-9 -8v14M9 -8v14" stroke="#4d585d" stroke-width="3"/></g><text x="${p.quer ? p.x - 30 : p.x}" y="${p.quer ? p.y + 5 : p.y + 33}" text-anchor="middle" font-size="14" font-weight="600" fill="#c3cdca">${p.nr}</text>`);
  const sicherung = (id) => ({
    id, name: `Sicherung ${KREIS[id][0]}`, nenn: (c) => `Sicherung Nr. ${platz(c, id).nr}`, need: ['sich.deckel'], min: 1, preis: 0, kreis: id, wenn: (c, j) => hat(c, j, id),
    d: (c, j) => { const p = platz(c, id), a = steckt(c, j, id); return `<g transform="translate(${p.x} ${p.y})">${weg(j, `sich.${id}`) ? ganze(a, durch(j) === id, p.stab, kontakt(j, id) === 'gruen') : kopf(a, p.quer, p.stab)}</g>`; },
  });

  /** Kasten ohne Deckel, mit leeren Steckplätzen. Auch für die Handspiele. */
  const kasten = (c) => box(6, 6, 348, 292, 12, '#2b3135') + `<rect x="14" y="14" width="332" height="276" rx="8" fill="#363e42"/>` + (stil(c) === 'neu' ? '<path d="M142 20V284M218 20V284" stroke="#23282b" stroke-width="3"/>' : '') + Object.values(relaisort(c)).map(([x, y]) => `<rect x="${x - 32}" y="${y - 31}" width="64" height="62" rx="5" fill="#14181a"/><path d="M${x - 14} ${y - 10}v20M${x + 14} ${y - 10}v20M${x - 6} ${y + 14}h12" stroke="#4d585d" stroke-width="4"/>`).join('') + plan(c).map(sockel).join('');
  /** Kasten mit allem, was gerade steckt */
  const voll = (c, j) => kasten(c) + RELAIS.filter((r) => r[4](c) && !weg(j, `sich.${r[0]}`)).map((r) => relaisbild(...relaisort(c)[r[0]], relaistext(c, r), r[3])).join('') + gesteckt(c, j).map((p) => `<g transform="translate(${p.x} ${p.y})" data-s="${p.id}">${kopf(steckt(c, j, p.id), p.quer, p.stab)}</g>`).join('');

  const RI = '#3a4246';
  SCENES.sich = {
    name: 'Sicherungen & Fußraum', wenn: (c) => c.id !== 'model3', // das Model 3 sichert elektronisch ab, da steckt nichts zum Ziehen
    knopf: (j) => (weg(j, 'sich.deckel') ? ['plan', 'Belegungsplan'] : null),
    bg: (c) => '<rect width="360" height="400" fill="#59625f"/><path d="M0 300H360V400H0Z" fill="#40484a"/><path d="M0 300H360" stroke="#23282b" stroke-width="3"/>' + kasten(c)
      + `<path d="M-20 420A150 150 0 0 1 120 312" fill="none" stroke="#1d2225" stroke-width="17"/><path d="M-20 420A150 150 0 0 1 120 312" fill="none" stroke="#33393c" stroke-width="11"/><path d="M60 400L104 352" stroke="#1d2225" stroke-width="20"/>`
      + (c.luftkuehl ? '<path d="M300 404Q306 366 290 338" fill="none" stroke="#1d2225" stroke-width="14"/><path d="M300 404Q306 366 290 338" fill="none" stroke="#8d979b" stroke-width="9"/>' + box(258, 316, 62, 25, 5, '#23282b') + '<path d="M266 323h46M266 329h46M266 335h46" stroke="#5d686d" stroke-width="2"/>'
        : `<path d="M268 306V352q0 10 8 16l10 8" fill="none" stroke="#1d2225" stroke-width="14"/><path d="M268 306V352q0 10 8 16l10 8" fill="none" stroke="#8d979b" stroke-width="9"/>${box(262, 368, 62, 25, 5, '#23282b')}<path d="M270 375h46M270 381h46M270 387h46" stroke="#5d686d" stroke-width="2"/>`),
    teile: [
      { id: 'bschalter', name: 'Bremslichtschalter', d: () => hose('M330 318Q346 330 352 356', 5, '#1f2426') + box(290, 308, 40, 20, 4, '#e9e7df') + box(276, 313, 16, 10, 2, 'url(#mStahl)') + box(324, 304, 14, 28, 3, '#2a3034'), min: 14, preis: 19, fit: 'fin', lager: 1, hinweis: 'Sitzt oben am Bremspedal. Mit einer Vierteldrehung rastet er aus.' },
      { id: 'zuendventil', name: 'Unterdruckventil am Zündschloss', wenn: (c) => !!Motorbau.B(c).abstell, d: () => hose('M186 350Q178 372 150 404', 3.600, '#6b4a2e') + hose('M206 350Q214 376 196 404', 3.600, '#6b4a2e') + box(178, 312, 36, 13, 4, '#59646a') + box(174, 322, 44, 24, 6, '#e9e7df') + box(181, 344, 9, 9, 2, '#cfcabb') + box(202, 344, 9, 9, 2, '#cfcabb') + L('M181 329H211', '#fff', 1.800, .6), min: 15, preis: 34, fit: 'fin', lager: 1, hinweis: 'Hinten am Zündschloss, mit zwei kleinen Schrauben. Ein brauner Schlauch bringt Unterdruck von der Pumpe, der zweite geht zur Einspritzpumpe. Dreht man den Schlüssel auf Aus, verbindet es die beiden.' },
      { id: 'hebel', name: 'Blinkerhebel mit Lenkstockschalter', d: () => P('M112 336L30 322q-14 -2 -14 8t14 10l80 12z', '#2f363a') + L('M24 330h26M58 334h10', '#aab6b4', 2.4) + box(106, 326, 44, 38, 7, RI) + disc(150, 345, 12, 'url(#mStahl)'), min: 55, preis: 86, fit: 'fin', hinweis: (c) => (c.jahr[0] < 1992 ? 'Dafür muss das Lenkrad herunter.' : 'Dafür müssen Lenkrad und Airbag herunter.') },
      ...RELAIS.map((r) => { const [id, name, , f, wenn] = r; return { id, name, d: (c) => { const [x, y] = relaisort(c)[id] || [180, 200]; return relaisbild(x, y, relaistext(c, r), f); }, need: ['sich.deckel'], min: 4, preis: id === 'rblink' ? 17 : 13, fit: 'code', lager: 1, wenn }; }),
      ...Object.keys(KREIS).map(sicherung),
      { id: 'deckel', name: 'Deckel Sicherungskasten', d: (c, j) => box(4, 4, 352, 296, 14, RI) + `<path d="M22 60H338M22 246H338" stroke="#fff" stroke-width="1.500" opacity=".16"/>${alt12(c) ? '<path d="M172 108L180 92L188 108V172L180 188L172 172ZM168 110h24v60h-24z" fill="none" stroke="#aeb8b6" stroke-width="4" stroke-linejoin="round"/>' : ''}<g transform="translate(180 140) scale(2.300)" opacity="${alt12(c) ? 0 : .9}"><path d="M-15 13h9v14h-9zM6 13h9v14h-9z" fill="#5d686d"/><path d="M-19 -20h38v28q0 5 -5 5h-28q-5 0 -5 -5z" fill="none" stroke="#aeb8b6" stroke-width="2"/><path d="M-11 6q0 -8 6 -8t10 0q6 0 6 8" fill="none" stroke="#aeb8b6" stroke-width="2"/></g>${j && j.raus && j.raus.includes('sich.deckel') ? '' : '<text x="180" y="276" text-anchor="middle" font-size="19" font-weight="700" fill="#aeb8b6">SICHERUNGEN</text>'}` + box(150, 290, 60, 14, 4, '#2a3034'), min: 2, preis: 0 },
    ],
  };

  // ---------- Heckleuchte ----------
  /* Lampen in der linken Heckleuchte. sorte = [richtig, die häufigste Verwechslung] */
  const LAMPE = {
    1: { name: 'Brems- und Rücklichtlampe', typ: 'P21/5W', sorte: ['P21/5W, zwei Fäden', 'P21W, ein Faden'], fassung: 'BAY15d', f: '#c23a2d' }, 2: { name: 'Rückfahrlampe', typ: 'P21W', sorte: ['P21W, ein Faden', 'P21/5W, zwei Fäden'], fassung: 'BA15s', f: '#eef3f2' },
    3: { name: 'Nebelschlusslampe', typ: 'P21W', sorte: ['P21W, ein Faden', 'P21/5W, zwei Fäden'], fassung: 'BA15s', f: '#a82a22' }, 4: { name: 'Blinkerlampe hinten', typ: 'PY21W', sorte: ['PY21W, orange', 'P21W, klar'], fassung: 'BAU15s', f: '#ee8a1c' },
  };
  /* Beim Trabant brennen Bremslicht und Schlusslicht in zwei Lampen, ein Rückfahrlicht gab es nur zum Nachrüsten */
  const TRABI = { 1: { name: 'Bremslichtlampe', typ: 'P21W', sorte: LAMPE[2].sorte, fassung: 'BA15s', f: '#c23a2d' }, 2: { name: 'Schlusslichtlampe', typ: 'C5W', sorte: ['C5W, 36 mm lang', 'C5W, 41 mm lang'], fassung: 'Klemme', f: '#a82a22', rohr: 1 } };
  /* Die Ente hat hinten ein Glas in zwei Farben, darum ist die Blinkerlampe selbst klar. */
  const ENTE = { 4: { ...LAMPE[4], typ: 'P21W', sorte: LAMPE[2].sorte, fassung: 'BA15s' } }, art = (c, n) => (c && ((c.zweitakt && TRABI[n]) || (c.ente && ENTE[n]))) || LAMPE[n];
  const HOCH = /corsa|yaris|wj|puchg|panda|zafira|clio|sprinter|v240|astra|p206|fabia|fiat500|twingo|v70|mini|voyager|ptcruiser|t4|t5|wrangler|ram|forester/, RUND = /smart|ka$|kaefer|fiat500|mini|mx5|p911|ptcruiser/, led = (c) => c.id === 'model3';
  const folgen = {};
  /** Lage der Kammern: hohe Leuchten stapeln vier übereinander, breite haben zwei mal zwei. Die Reihenfolge ist je Auto anders. */
  const geo = (c) => folgen[c.id] || (folgen[c.id] = (() => {
    if (c.zweitakt) return { h: true, deckel: 1, k: { 4: { x: 34, y: 64, w: 100, h: 60 }, 1: { x: 34, y: 130, w: 100, h: 60 }, 2: { x: 34, y: 196, w: 100, h: 50 } }, r: 12, loch: [20, 52, 126, 252], masse: [52, 340], stecker: [106, 338], tafel: [176, 218], schloss: [262, 352] };
    if (c.ente) return { h: true, deckel: 1, k: { 4: { x: 34, y: 92, w: 100, h: 62 }, 1: { x: 34, y: 160, w: 100, h: 84 } }, r: 12, loch: [20, 80, 126, 178], masse: [52, 296], stecker: [106, 294], tafel: [176, 218], schloss: [262, 352] };
    if (c.zelle) return { h: true, drei: 1, k: { 1: { x: 36, y: 64, w: 96, h: 80 }, 4: { x: 36, y: 146, w: 96, h: 80 }, 3: { x: 36, y: 228, w: 96, h: 80 } }, r: 44, loch: [20, 52, 128, 268], masse: [52, 348], stecker: [106, 348], tafel: [176, 226], schloss: [262, 352] };
    if (c.luftkuehl) return { h: false, rund: 1, k: { 4: { x: 40, y: 54, w: 116, h: 48 }, 1: { x: 22, y: 107, w: 152, h: 56 }, 2: { x: 34, y: 168, w: 128, h: 46 } }, r: 88, loch: [10, 44, 176, 226], masse: [58, 242], stecker: [112, 240], tafel: [246, 172], schloss: [322, 324] };
    const h = HOCH.test(c.id), f = [1, 2, 3, 4].sort((a, b) => saat(`${c.id}l${a}`) - saat(`${c.id}l${b}`)), k = {};
    f.forEach((n, i) => { k[n] = h ? { x: 34, y: 74 + i * 62, w: 100, h: 56 } : { x: 28 + (i % 2) * 113, y: 58 + (i > 1) * 76, w: 107, h: 70 }; });
    return { h, k, r: RUND.test(c.id) ? 34 : 9, loch: h ? [20, 60, 126, 316] : [14, 44, 248, 224], masse: h ? [52, 350] : [48, 240], stecker: h ? [106, 350] : [170, 240], tafel: h ? [176, 226] : [92, 316], schloss: h ? [262, 352] : [316, 196] };
  })());
  const mitte = (q) => [q.x + q.w / 2, q.y + q.h / 2];
  /** Sitzt das Kennzeichen an der Klappe? Dann liegt es mit ihr auf der Werkbank */
  const tafelAnKlappe = (c) => geo(c).h || !!geo(c).rund;
  const farbe = (j) => (j && j.farbe) || '#8d9aa3';
  const birnbild = (n, x, y) => disc(x, y, 19, 'url(#mStahl)') + `<path d="M${x - 22} ${y - 3}h5v6h-5zM${x + 17} ${n === '1' ? y - 7 : y - 3}h5v6h-5z" fill="#c9cfd1" stroke="${O}" stroke-width="1"/><circle cx="${x}" cy="${y}" r="14.500" fill="${n === '4' ? '#f3a13c' : '#e6f1f3'}" stroke="${O}" stroke-width="1.300"/><path d="M${x - 7} ${y + 5}l3 -8l4 7l4 -7l3 8" fill="none" stroke="#8a6a20" stroke-width="1.700"/>${n === '1' ? `<path d="M${x - 6} ${y - 8}h12" stroke="#8a6a20" stroke-width="1.600"/>` : ''}<path d="M${x - 9} ${y - 7}q3 -4 7 -4" stroke="#fff" stroke-width="2.200" fill="none" stroke-linecap="round"/>`;
  /** Soffitte: ein Röhrchen aus Glas mit einer Kappe an jedem Ende, zwischen zwei Blechfedern geklemmt */
  const soffitte = (x, y) => box(x - 27, y - 9, 7, 18, 1.5, 'url(#mKup)') + box(x + 20, y - 9, 7, 18, 1.5, 'url(#mKup)') + box(x - 21, y - 8, 9, 16, 4, 'url(#mStahl)') + box(x + 12, y - 8, 9, 16, 4, 'url(#mStahl)') + `<rect x="${x - 13}" y="${y - 7}" width="26" height="14" rx="6" fill="#e6f1f3" stroke="${O}" stroke-width="1.2"/><path d="M${x - 11} ${y}l4 -2l3 4l4 -4l4 4l3 -4l4 2" fill="none" stroke="#8a6a20" stroke-width="1.500"/>`;
  const lampenbild = (c, n) => (art(c, n).rohr ? soffitte(...mitte(geo(c).k[n])) : birnbild(klar(c, n) || art(c, n).typ === 'P21W' ? '2' : n, ...mitte(geo(c).k[n])));
  const traegerbild = (c) => { const g = geo(c), [x, y, w, h] = g.loch, b = h - (g.drei ? 14 : g.h ? 58 : g.rund ? 52 : 62); return box(x + 6, y + 6, w - 12, b, g.rund ? 78 : 8, '#d3d8d4') + Object.values(g.k).map((q) => { const [a, e] = mitte(q); return `<ellipse cx="${a}" cy="${e}" rx="${q.w / 2 - 4}" ry="${q.h / 2 - 2}" fill="url(#mScheibe)" stroke="${O}" stroke-width="1.300"/><circle cx="${a}" cy="${e}" r="22" fill="#4a5458"/><path d="M${a - 9} ${e}h18M${a} ${e - 9}v18" stroke="#d99a5c" stroke-width="3"/>`; }).join('') + (g.rund ? L(`M${x + 40} ${y + 30}V${y + b - 34}`, '#c98a4a', 3) : L(`M${x + 12} ${y + 14}V${y + b - 6}H${x + w - 14}`, '#c98a4a', 3)) + box(g.stecker[0] - 20, y + b, 40, 14, 3, '#2a3034'); };
  /** Leuchtenglas mit Riffelung, deckt den ganzen Ausschnitt ab */
  const glasbild = (c) => {
    const g = geo(c), [x, y, w, h] = g.loch, u = `hl${c.id}`, r = g.r, rand = `M${x - 4 + r} ${y - 4}H${x + w + 4 - r}Q${x + w + 4} ${y - 4} ${x + w + 4} ${y - 4 + r}V${y + h + 4 - r}Q${x + w + 4} ${y + h + 4} ${x + w + 4 - r} ${y + h + 4}H${x - 4 + r}Q${x - 4} ${y + h + 4} ${x - 4} ${y + h + 4 - r}V${y - 4 + r}Q${x - 4} ${y - 4} ${x - 4 + r} ${y - 4}Z`;
    const feld = led(c) ? `<rect x="${x - 4}" y="${y - 4}" width="${w + 8}" height="${h + 8}" fill="#a3201c"/><path d="M${x + 20} ${y + 40}H${x + w - 20}V${y + h - 40}H${x + 20}Z" fill="none" stroke="#ff8a7c" stroke-width="7" stroke-linejoin="round" opacity=".8"/><path d="M${x + 40} ${y + h / 2}h${w - 80}" stroke="#f2b45c" stroke-width="7" stroke-linecap="round"/>`
      : g.rund ? [['4', y - 4, 78], ['1', y + 74, 78], ['2', y + 152, h - 148]].map(([n, t, q]) => `<rect x="${x - 4}" y="${t}" width="${w + 8}" height="${q}" fill="${LAMPE[n].f}" stroke="#5a1512" stroke-width="1.500"/><ellipse cx="${x + w / 2}" cy="${t + q / 2}" rx="${w * .3}" ry="${q * .3}" fill="#fff" opacity=".16"/>`).join('') + [0, 1, 2, 3].map((i) => `<ellipse cx="${x + w / 2}" cy="${y + h / 2}" rx="${20 + i * 20}" ry="${34 + i * 24}" fill="none" stroke="#fff" stroke-width="1.2" opacity=".18"/>`).join('')
      : g.drei ? `<rect x="${x - 4}" y="${y - 4}" width="${w + 8}" height="${h + 8}" fill="#5a1c18"/>` + Object.keys(g.k).map((n) => { const [a, e] = mitte(g.k[n]); return `<circle cx="${a}" cy="${e}" r="39" fill="#c9d2d5" stroke="${O}" stroke-width="1.6"/><circle cx="${a}" cy="${e}" r="34" fill="${LAMPE[n].f}" stroke="#3a1210" stroke-width="1.4"/>${[24, 14].map((q) => `<circle cx="${a}" cy="${e}" r="${q}" fill="none" stroke="#fff" stroke-width="1.4" opacity=".25"/>`).join('')}`; }).join('')
      : g.deckel ? [['4', y - 4, 76], ['1', y + 72, 68], ['2', y + 140, 58], ['3', y + 198, h - 194]].map(([n, t, q]) => `<rect x="${x - 4}" y="${t}" width="${w + 8}" height="${q}" fill="${n === '3' ? '#8a1f18' : art(c, n).f}" stroke="#5a1512" stroke-width="1.500"/>${n === '3' ? Array.from({ length: 12 }, (_, i) => `<path d="M${x + 2 + i * 11} ${t + 6}v${q - 14}" stroke="#fff" stroke-width="1.4" opacity=".28"/>`).join('') : `<ellipse cx="${x + w / 2}" cy="${t + q / 2}" rx="${w * .3}" ry="${q * .3}" fill="#fff" opacity=".16"/>`}`).join('')
      : Object.keys(g.k).map((n) => { const [a, e] = mitte(g.k[n]), k = g.h ? { x: x - 4, y: y - 4 + Math.round((e - 74) / 62 - .4) * (h + 8) / 4, w: w + 8, h: (h + 8) / 4 } : { x: a < x + w / 2 ? x - 4 : x + w / 2, y: e < 130 ? y - 4 : y + h / 2, w: w / 2 + 4, h: h / 2 + 4 }; return `<rect x="${k.x}" y="${k.y}" width="${k.w}" height="${k.h}" fill="${LAMPE[n].f}" stroke="#5a1512" stroke-width="1.500"/><ellipse cx="${k.x + k.w / 2}" cy="${k.y + k.h / 2}" rx="${k.w * .3}" ry="${k.h * .3}" fill="#fff" opacity=".16"/>`; }).join('') + `<path d="${Array.from({ length: Math.floor(w / 9) }, (_, i) => `M${x + 6 + i * 9} ${y - 4}V${y + h + 4}`).join('')}" stroke="#fff" stroke-width="1" opacity=".16"/>`;
    return `<clipPath id="${u}"><path d="${rand}"/></clipPath><g clip-path="url(#${u})">${feld}<path d="M${x + 6} ${y + 12}Q${x + w * .4} ${y + 2} ${x + w - 8} ${y + 16}" stroke="#fff" stroke-width="6" fill="none" opacity=".28" stroke-linecap="round"/></g><path d="${rand}" fill="none" stroke="${O}" stroke-width="2.200"/>`;
  };
  const schrauben = (c) => { const [x, y, w, h] = geo(c).loch; return geo(c).rund ? [[x + w / 2, y + 11], [x + w / 2, y + h - 11], [x + 12, y + h / 2], [x + w - 12, y + h / 2]] : [[x + 12, y + 12], [x + w - 12, y + h - 12], [x + w - 12, y + 12]]; };
  /** Bei Käfer und Trabant ist das Glas vom Blinker orange, darum steckt dahinter eine klare Lampe */
  const klar = (c, n) => schlicht(c) && n === '4';
  const lampe = (n) => ({
    id: `lampe${n}`, name: `${LAMPE[n].name} ${LAMPE[n].typ}`, nenn: (c) => `${art(c, n).name} ${klar(c, n) ? 'P21W' : art(c, n).typ}`, sorte: (c) => (klar(c, n) ? LAMPE[2].sorte : art(c, n).sorte), need: ['leucht.glas'], sitzt: 'leucht.traeger', min: 3, preis: n === '4' ? 3 : 2.5, lager: 1, norm: 1, wenn: (c) => !led(c),
    d: (c, j) => (weg(j, 'leucht.traeger') && !weg(j, `leucht.lampe${n}`) ? '' : lampenbild(c, n)),
  });
  /** Das Kennzeichen mit seinem Rahmen */
  const kennzeichen = (c, j, d) => { const [tx, ty] = geo(c).tafel; return `${box(tx - 6, ty - 6, 184, 72, 6, d)}<rect x="${tx + 2}" y="${ty + 12}" width="168" height="42" rx="4" fill="#f6f7f2" stroke="${O}" stroke-width="1.600"/><rect x="${tx + 2}" y="${ty + 12}" width="16" height="42" rx="4" fill="#2c55a0"/><text x="${tx + 94}" y="${ty + 42}" text-anchor="middle" font-size="27" font-weight="700" fill="${O}" letter-spacing="1">W 57·${String((j && j.id) || 24).padStart(3, '0')}</text>`; };
  /** Heck vom Käfer: links der angeschraubte Kotflügel mit der Leuchte, hinter dem Keder das Schlussblech, rechts der Motordeckel mit dem Kennzeichen */
  const KEDER = 'M214 -5C213 90 209 180 202 262C196 330 188 374 180 405', MOTORDECKEL = 'M240 -5C238 100 234 210 232 296Q232 352 281 352H365V-5Z';
  function kaeferheck(c, j) {
    const f = farbe(j), d = mix(f, '#0c1014', .42), tief = mix(f, '#0c1014', .6), [x, y, w, h] = geo(c).loch;
    const kotfl = weg(j, 'karoh.kotflh')
      ? `<path d="${KEDER}H-5V-5Z" fill="${tief}"/><path d="M-5 104Q74 66 124 150T166 405H-5Z" fill="#1d2325"/>${L('M-5 118Q68 82 112 158T152 405', mix(f, '#0c1014', .74), 5)}<path d="${KEDER}" transform="translate(-8 0)" fill="none" stroke="${f}" stroke-width="17"/>${[[205, 34], [204, 112], [199, 190], [192, 268], [183, 342]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="4" fill="#15181a"/>`).join('')}${L(KEDER, d, 3)}`
      : `<path d="${KEDER}H-5V-5Z" fill="${f}"/><path d="M-5 -5H46C6 90 2 300 26 405H-5Z" fill="${tief}" opacity=".2"/><path d="${KEDER}" transform="translate(-13 0)" fill="none" stroke="${tief}" stroke-width="26" opacity=".34"/>${L(KEDER, '#23282b', 5)}<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${geo(c).r * .8}" fill="${mix(f, '#0c1014', .7)}" stroke="${O}" stroke-width="2"/>`;
    const deckel = weg(j, 'karo.klappe')
      ? `<path d="${MOTORDECKEL}" fill="#1d2325" stroke="#0f1314" stroke-width="9"/>${P('M365 48H300Q276 48 276 72V214Q276 236 300 236H365Z', '#3a4347')}${L('M291 78V206', '#7d898d', 4, .5)}${disc(352, 288, 38, '#59646a')}`
      : `<path d="${MOTORDECKEL}" fill="${mix(f, '#ffffff', .07)}" stroke="${d}" stroke-width="5"/>${kennzeichen(c, j, d)}`;
    return `<rect width="360" height="400" fill="${f}"/><path d="M0 0H360V400H0Z" fill="url(#mAlu)" opacity=".16"/>${kotfl}${deckel}${weg(j, 'karoh.stossh') ? '' : box(-14, 374, 390, 46, 14, 'url(#mStahl)') + L('M-4 383H364', '#fff', 4, .7)}`;
  }
  /** Was in der Klappe steckt, liegt mit ihr auf der Werkbank */
  const inKlappe = (id, d) => (c, j) => (weg(j, 'karo.klappe') && !weg(j, `leucht.${id}`) ? '' : d(c, j));
  SCENES.leucht = {
    name: (c) => (motordeckel(c) ? 'Rückleuchte & Motordeckel' : `Rückleuchte & ${Aufsicht.artKlappe(c) === 'Hecktür' ? 'Hecktür' : 'Heckklappe'}`), wenn: () => 1,
    bg: (c, j) => {
      if (geo(c).rund) return kaeferheck(c, j);
      const g = geo(c), f = farbe(j), d = mix(f, '#0c1014', .42), [x, y, w, h] = g.loch, klappe = g.h ? 'M158 -5H365V405H158Z' : 'M274 -5H365V286H274Z';
      return `<rect width="360" height="400" fill="${f}"/><path d="M0 0H360V400H0Z" fill="url(#mAlu)" opacity=".16"/>${weg(j, 'karo.klappe') ? `<path d="${klappe}" fill="#1d2325" stroke="#0f1314" stroke-width="9"/><path d="${g.h ? 'M176 -5V352H365' : 'M292 -5V268H365'}" fill="none" stroke="#3b4548" stroke-width="3"/><path d="${g.h ? 'M176 352H365V405H158V372Z' : 'M292 268H365V286H274Z'}" fill="#39423f"/>${g.h ? '' : `<path d="M0 290H360" stroke="${d}" stroke-width="4"/>`}` : `<path d="${klappe}" fill="${mix(f, '#ffffff', .07)}" stroke="${d}" stroke-width="5"/>`}${weg(j, 'karo.klappe') || g.deckel ? '' : g.h ? `<path d="M196 -5H365V96H214Q196 96 196 78Z" fill="#33444c" stroke="#1d2226" stroke-width="5"/><path d="M240 -5L212 96" stroke="#fff" stroke-width="10" opacity=".14"/>` : `<path d="M0 290H360" stroke="${d}" stroke-width="4"/>`}
<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${g.r * .8}" fill="${mix(f, '#0c1014', .7)}" stroke="${O}" stroke-width="2"/>
${weg(j, 'karo.klappe') && g.h ? '' : kennzeichen(c, j, d)}`;
    },
    teile: [
      { id: 'tuelle', name: 'Kabel in der Heckklappentülle', nenn: (c) => (Aufsicht.artKlappe(c) === 'Hecktür' ? 'Kabel in der Tülle der Hecktür' : 'Kabel in der Heckklappentülle'), sitzt: 'karo.klappe', d: inKlappe('tuelle', (c) => { const h = geo(c).h, [x, y] = h ? [118, 30] : [232, 22], w = 92; return L(`M${x - 26} ${y + 6}Q${x - 10} ${y} ${x} ${y}`, O, 9) + L(`M${x + w} ${y}Q${x + w + 12} ${y} ${x + w + 22} ${y + 12}`, O, 9) + box(x, y - 14, w, 28, 11, '#2a2f32') + Array.from({ length: 9 }, (_, i) => `<path d="M${x + 11 + i * 9} ${y - 13}v26" stroke="#59646a" stroke-width="2.400"/>`).join(''); }), min: 45, preis: 58, fit: 'fin', tun: { id: 'flicken', label: 'Aufschneiden und Kabel flicken', min: 35, stoff: 'verbinder', danach: 'Neu verbunden, eingeschrumpft und die Tülle wieder drübergezogen.' } },
      { id: 'schloss', name: 'Heckklappenschloss', nenn: (c) => (Aufsicht.artKlappe(c) === 'Hecktür' ? 'Schloss der Hecktür' : 'Heckklappenschloss'), sitzt: 'karo.klappe', d: inKlappe('schloss', (c) => { const [x, y] = geo(c).schloss; return box(x - 26, y - 24, 52, 44, 6, '#3a4145') + P(`M${x - 14} ${y + 20}v-16q0 -12 14 -12t14 12v16h-9v-14q0 -5 -5 -5t-5 5v14z`, 'url(#mStahl)') + box(x + 12, y - 34, 24, 14, 3, '#1f2426'); }), bolts: (c) => { const [x, y] = geo(c).schloss; return [[x - 18, y - 16], [x + 18, y - 8]]; }, nm: 9, min: 14, preis: 46, fit: 'bau' },
      { id: 'kennz', name: 'Kennzeichenlampe', sitzt: (c) => (tafelAnKlappe(c) ? 'karo.klappe' : ''), d: (c, j) => { if (tafelAnKlappe(c) && weg(j, 'karo.klappe') && !weg(j, 'leucht.kennz')) return ''; const [x, y] = geo(c).tafel; return box(x + 62, y - 14, 48, 20, 5, '#2a3034') + `<rect x="${x + 68}" y="${y - 9}" width="36" height="11" rx="4" fill="#f4f1da" stroke="${O}" stroke-width="1"/>`; }, min: 6, preis: 4, sorte: ['C5W, 36 mm lang', 'C5W, 41 mm lang'], lager: 1, norm: 1, wenn: (c) => !led(c) },
      { id: 'masse', name: 'Massepunkt Heck', d: (c) => { const [x, y] = geo(c).masse; return L(`M${x + 4} ${y}Q${x + 22} ${y + 14} ${x + 44} ${y + 4}`, O, 7) + L(`M${x + 4} ${y}Q${x + 22} ${y + 14} ${x + 44} ${y + 4}`, '#7a4a28', 4.6) + disc(x, y, 11, 'url(#mStahl)'); }, need: ['leucht.glas'], bolts: (c) => [geo(c).masse], nm: 9, min: 10, preis: 9, fit: 'mm', lager: 1, norm: 1, tun: { id: 'reinigen', label: 'Massepunkt blank machen', min: 12 } },
      { id: 'kabel', name: 'Kabelstrang der Rückleuchte', d: (c) => { const g = geo(c), [x, y] = g.stecker; return hose(g.rund ? `M${x - 4} ${y + 10}Q${x - 6} ${y + 20} ${x - 22} ${y + 26}` : `M${x + 14} ${y + 4}Q${x + 34} ${y + 16} ${x + (g.h ? 28 : 74)} ${y + (g.h ? 13 : 12)}`, 9, '#1f2426') + ['#7a4a28', '#c23a2d', '#8d979b'].map((f, i) => L(`M${x - 14 + i * 9} ${y - 14}v12`, f, 4)).join('') + box(x - 22, y - 6, 40, 20, 4, '#e9e7df'); }, need: ['leucht.glas'], min: 45, preis: 64, fit: 'fin', tun: { id: 'flicken', label: 'Durchgescheuerte Kabel flicken', min: 25, stoff: 'verbinder', danach: 'Geflickt, eingeschrumpft und mit Gewebeband vom Blechfalz weg verlegt.' }, wenn: (c) => !led(c) },
      { id: 'traeger', name: 'Lampenträger', d: (c, j) => traegerbild(c) + (weg(j, 'leucht.traeger') ? Object.keys(LAMPE).filter((n) => geo(c).k[n] && !weg(j, `leucht.lampe${n}`)).map((n) => lampenbild(c, n)).join('') : ''), need: ['leucht.glas'], min: 8, preis: 34, fit: 'fin', tun: { id: 'reinigen', label: 'Kontakte blank machen', min: 15 }, wenn: (c) => !led(c) },
      ...Object.keys(LAMPE).map(lampe),
      { id: 'glas', name: 'Rückleuchte', d: glasbild, bolts: schrauben, nm: 4, min: 8, preis: 68, fit: 'fin', hinweis: 'Die Dichtung dahinter hält das Wasser draußen. Ist sie gerissen, rosten die Fassungen.' },
    ],
  };

  // ---------- Schaltung ----------
  const LICHT = { al: 'Abblendlicht links', ar: 'Abblendlicht rechts', vl: 'Blinker vorn links', vr: 'Blinker vorn rechts', kl: 'Blinker hinten links', kr: 'Blinker hinten rechts', sl: 'Rücklicht links', sr: 'Rücklicht rechts', bl: 'Bremslicht links', br: 'Bremslicht rechts', d3: 'das dritte Bremslicht', ul: 'Rückfahrlicht links', ur: 'Rückfahrlicht rechts', nl: 'Nebelschlusslicht', kz: 'Kennzeichenlicht', cp: 'die Beleuchtung im Cockpit' };
  const drittes = (c) => !/golf2|w124|v240|kaefer|trabant|ente|e30|puchg/.test(c.id);
  const SCHALTER = { licht: ['Licht', ['al', 'ar', 'sl', 'sr', 'kz', 'cp']], brems: ['Bremse', ['bl', 'br', 'd3']], links: ['Blinker links', ['vl', 'kl']], rechts: ['Blinker rechts', ['vr', 'kr']], warn: ['Warnblinker', ['vl', 'vr', 'kl', 'kr']], rueck: ['Rückwärtsgang', ['ul', 'ur']], nebel: ['Nebelschluss', ['nl']] };
  /** Schalter, die dieses Auto überhaupt hat */
  const schalter = (c) => Object.keys(SCHALTER).filter((s) => !(c.zweitakt ? /nebel|rueck|warn/ : c.ente ? /nebel|rueck/ : c.luftkuehl ? /nebel/ : /^$/).test(s));
  /** s = { licht: 1, brems: 1, … }. Ergebnis: Helligkeit 0 bis 1 je Lampe, takt = Blinktakte je Sekunde */
  function lichter(j, s) {
    const c = CARS[j.car], z = { takt: 1.45 }, d = durch(j), an = (id) => !weg(j, `sich.${id}`) && d !== id; Object.keys(LICHT).forEach((k) => { z[k] = 0; });
    const st = an('standl'), sr = an('standr');
    if (s.licht) { z.al = +an('ablinks'); z.ar = +an('abrechts'); z.sl = st ? .42 : 0; z.sr = sr ? .42 : 0; z.kz = an('kennz') ? .5 : 0; z.cp = .5; }
    if (s.brems && an('brems')) { z.bl = 1; z.br = 1; z.d3 = +drittes(c); }
    if (s.rueck && an('rueck')) { z.ul = .9; z.ur = .9; } if (s.nebel && an('nebel')) z.nl = 1;
    const li = s.links && an('blink'), re = s.rechts && an('blink'), wa = s.warn && an(hat(c, j, 'warn') ? 'warn' : 'blink');
    if (li || wa) { z.vl = 1; z.kl = 1; } if (re || wa) { z.vr = 1; z.kr = 1; }
    const aus = (ks, ...ls) => { if ([].concat(ks).some((k) => weg(j, k))) ls.forEach((l) => { z[l] = 0; }); };
    aus(['strom.scheinwerfer', 'strom.birne', 'strom.stecker'], 'al'); aus(['strom.lschalter', 'strom.lrelais'], 'al', 'ar'); aus('strom.lschalter', 'sl', 'sr', 'kz', 'cp'); aus(['strom.scheinwerfer', 'strom.blinkv'], 'vl'); if (c.zweitakt) { aus('leucht.lampe1', 'bl'); aus('leucht.lampe2', 'sl'); } else { aus('leucht.lampe1', 'sl', 'bl'); aus('leucht.lampe2', 'ul'); } aus('leucht.lampe3', 'nl'); aus('leucht.lampe4', 'kl'); aus(['leucht.traeger', 'leucht.kabel', 'leucht.masse'], 'sl', 'bl', 'ul', 'nl', 'kl'); aus(['leucht.kennz', 'leucht.tuelle', ...(geo(c).h ? ['karo.klappe'] : [])], 'kz'); if (geo(c).h) aus('karo.klappe', 'd3');
    aus(['sich.bschalter', 'hydr.bschalter'], 'bl', 'br', 'd3'); aus('kupplung.rfschalter', 'ul', 'ur'); aus('sich.rblink', 'vl', 'vr', 'kl', 'kr'); if (weg(j, 'sich.hebel') && !wa) ['vl', 'vr', 'kl', 'kr'].forEach((l) => { z[l] = 0; });
    Spiel.offene(j).forEach((v) => { const f = FEHLER[v.fehler]; if (f.licht) f.licht(z, s, v); else if (f.c === 'licht' && f.durch !== 'ablinks') z.al = 0; });
    // Das Relais misst den Strom: Fehlt eine Lampe, blinkt es doppelt so schnell. Beim Warnblinken nicht.
    if (!z.schnell && !s.warn && ((s.links && !z.vl !== !z.kl) || (s.rechts && !z.vr !== !z.kr))) z.schnell = 1; if (z.schnell) z.takt = 2.95;
    return z;
  }
  const reihe = (l) => (l.length > 1 ? `${l.slice(0, -1).join(', ')} und ${l[l.length - 1]}` : l[0]), gross = (t) => t[0].toUpperCase() + t.slice(1);
  /** Was man sieht, wenn man diesen einen Schalter betätigt */
  function befund(j, sch) {
    const c = CARS[j.car], z = lichter(j, { [sch]: 1 }), soll = SCHALTER[sch][1].filter((l) => l !== 'cp' && (l !== 'd3' || drittes(c))), dunkel = soll.filter((l) => !z[l]), immer = lichter(j, {}), mit = Object.keys(LICHT).filter((l) => !SCHALTER[sch][1].includes(l) && z[l] && !immer[l]), matt = soll.filter((l) => z[l] && z[l] < (/[sk]/.test(l[0]) && l !== 'kl' && l !== 'kr' ? .4 : .85)), t = [];
    if (dunkel.length) t.push(dunkel.length === soll.length ? (soll.length > 1 ? 'nichts leuchtet' : 'bleibt dunkel') : `${reihe(dunkel.map((l) => LICHT[l]))} ${dunkel.length > 1 ? 'bleiben' : 'bleibt'} dunkel`);
    if (matt.length) t.push(`${reihe(matt.map((l) => LICHT[l]))} ${matt.length > 1 ? 'glimmen' : 'glimmt'} nur`);
    if (mit.length) t.push(`${reihe(mit.map((l) => LICHT[l]))} ${mit.length > 1 ? 'leuchten' : 'leuchtet'} mit`);
    if (/links|rechts|warn/.test(sch) && dunkel.length < soll.length) { if (z.schnell) t.unshift('blinkt doppelt so schnell wie normal'); else if (!t.length) t.push('ruhiger Takt, alles hell'); }
    return `${SCHALTER[sch][0]}: ${t.length ? t.join(', ') : 'alles hell'}.`;
  }
  const HEIL = /: (alles hell|ruhiger Takt, alles hell)\.$/, auffaellig = (j) => schalter(CARS[j.car]).map((s) => befund(j, s)).filter((t) => !HEIL.test(t));
  /** Ergebnis der Lichtrunde. Was nicht eingeschaltet wurde, weiß man auch nicht. */
  const bericht = (j, liste = schalter(CARS[j.car])) => { const l = liste.map((s) => befund(j, s)), gut = l.filter((t) => HEIL.test(t)), auf = l.filter((t) => !gut.includes(t)); const immer = lichter(j, {}), an = Object.keys(LICHT).filter((l) => immer[l]).map((l) => LICHT[l]); if (an.length) auf.unshift(`Ganz ohne Schalter ${an.length > 1 ? 'leuchten' : 'leuchtet'} schon ${reihe(an)}.`);
    return [...auf, gut.length ? `${gross(reihe(gut.map((t) => t.split(':')[0])))}: ${auf.length ? 'in Ordnung' : 'alles hell, ruhiger Takt'}.` : ''].filter(Boolean).join(' '); };
  const benannt = (c, id) => { const p = platz(c, id); return `Nr. ${p.nr} (${kreisname(c, id)}, ${zahl1(p.a)} A)`; };
  /** Ergebnis mit der Prüflampe. gesehen = geprüfte Sicherungen, ohne Angabe alle */
  function sicherungstext(j, gesehen) {
    const c = CARS[j.car]; if (!SCENES.sich.wenn(c)) return 'Alle ganz.'; const alle = gesteckt(c, j).map((p) => p.id), n = gesehen ? gesehen.length : alle.length, d = durch(j), tot = d && (gesehen || alle).includes(d), mit = (wie) => (gesehen || alle).filter((id) => kontakt(j, id) === wie), gruen = mit('gruen'), leer = mit('leer'), rest = n - (tot ? 1 : 0) - gruen.length - leer.length;
    const fremd = (gesehen || alle).filter((id) => id !== d && steckt(c, j, id) !== platz(c, id).a).map((id) => ` In Nr. ${platz(c, id).nr} steckt eine ${zahl1(steckt(c, j, id))}er, im Plan stehen ${zahl1(platz(c, id).a)} A.`).join('');
    const krank = [tot && `${benannt(c, d)}: nur eine Seite hat Strom, also durchgebrannt.`, ...gruen.map((id) => `${benannt(c, id)}: nur eine Seite hat Strom, dabei ist der Draht ganz. Die Enden sind grün.`), leer.length && `An ${leer.map((id) => `Nr. ${platz(c, id).nr}`).join(' und ')} kommt auf beiden Seiten nichts an, dabei sind die Drähte ganz.`].filter(Boolean).join(' ');
    return `${krank ? `${krank}${rest > 0 ? ` Die anderen ${rest} sind ${gruen.length || leer.length ? 'in Ordnung' : 'ganz'}.` : ''}` : n ? `${n === alle.length ? `Alle ${n}` : n} ganz, auf beiden Seiten Strom.` : 'Keine geprüft.'}${fremd}${n < alle.length ? ` ${alle.length - n} hast du ausgelassen.` : ''}`;
  }
  const zieht = (j) => { const v = Spiel.offene(j).find((x) => FEHLER[x.fehler].ruhe); return v && FEHLER[v.fehler].ruhe; };
  /** Ruhestrom in mA. ab = gezogene Sicherungen und Relais */
  function ruhestrom(j, ab = []) { const r = zieht(j); if (!r) return schlicht(CARS[j.car]) ? 2 : 28; // ohne Uhr und Radio schläft er ganz
    const weg2 = r.kreis && (ab.includes(r.kreis) || (r.relais && ab.includes(r.relais)) || weg(j, `sich.${r.kreis}`) || (r.relais && weg(j, `sich.${r.relais}`))); return weg2 ? r.rest : r.ma; }
  function ruhetext(j, ab) {
    const r = zieht(j), c = CARS[j.car], ma = ruhestrom(j), wie = (id) => (KREIS[id] ? benannt(c, id) : `das ${RELAIS.find((x) => x[0] === id)[1]}`);
    if (!r) return `${ma} mA.`; const los = ab ? ab.filter((id) => ruhestrom(j, [id]) < ma) : r.kreis ? [r.kreis] : [], nix = ab ? ab.filter((id) => !los.includes(id)) : [];
    if (los.length) return `${ma} mA. Zieht man ${los.map(wie).join(' oder ')}, sinkt er auf ${r.rest} mA.`;
    return `${ma} mA. ${ab && !nix.length ? 'Woher, weißt du noch nicht.' : ab && nix.length < gesteckt(c, j).filter((p) => KREIS[p.id][2] === 30).length ? `Gezogen und ohne Wirkung: ${nix.map((id) => (KREIS[id] ? `Nr. ${platz(c, id).nr}` : RELAIS.find((x) => x[0] === id)[1])).join(', ')}.` : 'Keine Sicherung und kein Relais ändert etwas daran.'}`;
  }

  /** Belegungsplan aus dem Deckel. Er führt alles an, was es für dieses Modell gab, auch was dieser Wagen nicht hat. */
  const planliste = (c, j) => `<ol class="plan">${plan(c).filter((p) => p.id).map((p) => `<li class="${hat(c, j, p.id) ? '' : 'leer'}"><b>${p.nr}</b><span>${kreisname(c, p.id)}</span><i style="background:${ton(c, p.a)};color:${dunkel(c, p.a) ? '#fff' : O}">${zahl1(p.a)}</i><small>${KREIS[p.id][2]}</small></li>`).join('')}</ol>`;
  /** Neue Sicherung mit dieser Stärke stecken: 'zuklein' brennt sofort durch, 'zugross' hält, schützt aber das Kabel nicht mehr */
  function stecken(id, j, a) {
    const c = CARS[j.car], soll = platz(c, id).a, k = `sich.${id}`, m = `s:${k}`; if (a < soll) return 'zuklein';
    j.staerke = j.staerke || {}; j.staerke[id] = a; j.mangel = j.mangel.filter((x) => x !== m); if (a > soll) j.mangel.push(m);
    Spiel.rein(k, j, { passt: true, q: 1, art: 'marke', preis: 1 }); j.blick[k] = 'Nagelneu.'; Spiel.save(); return a > soll ? 'zugross' : '';
  }

  window.Elektrik = { art, KREIS, staerken, schalter, klar, LAMPE, SCHALTER, LICHT, RELAIS, plan, platz, hat, gesteckt, durch, kontakt, steckt, stil, kasten, voll, kopf, ganze, relaisort, relaisbild, geo, HOCH, RUND, drittes, lichter, befund, bericht, auffaellig, sicherungstext, ruhestrom, ruhetext, KEDER, MOTORDECKEL, benannt, planliste, stecken, zahl1, birnbild };
})();
