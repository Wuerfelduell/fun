/* Die drei Anlagen: Heizung, Wasser, Abfluss. Druck, Durchfluss und Temperatur werden gerechnet, nicht abgelesen.
   s.F sind die Defekte. Wer einen behebt, löscht ihn dort, dann stimmen auch alle Werte wieder.
   Ein Teil hat mess (kostet Minuten, liefert Text), stell (umschalten, geht sofort) und tun (Arbeiten aus TUN in faelle.js). */
(() => {
  const { enge, zahl } = Hand;
  const bar = (x) => `${zahl(Math.max(0, x))} bar`, grad = (x) => `${Math.round(x)} °C`;

  // ================= Heizung =================
  const HK = ['Küche', 'Wohnzimmer', 'Bad', 'Schlafzimmer'];
  // Druckverlust der Wege. eben: so weit sind die Rücklaufventile gedrosselt, dass alle gleich viel bekommen.
  const WEG = [0.05, 0.4, 0.7, 1.7], EBEN = 1.75;
  const heizung = {
    n: 'Heizung',
    neu(F = {}, o = {}) {
      const s = { sys: 'heizung', F: { ...F }, an: 1, aussen: 0, stufe: 2, v: { vv: 1, kwv: 1 }, luft: [0, 0, 0, 0], ven: F.abgleich ? [1, 1, 1, 1] : null, w: 0, T: 48, sp: 60, lad: 0, min: 0, kuebel: 0, tropft: 0, tuch: 0, vor: F.vordruck ? 0 : 1, fuell: 'zwei Mal im Jahr', ...o };
      if (F.luft) s.luft[3] = 1;
      s.w = heizung.speicher(s, F.mag || F.kappe ? 1.0 : F.svheiz ? 0.7 : F.spirale ? 1.3 : F.vordruck ? 2 : 1.45);
      if (s.kalt) s.T = 20;
      if (F.mag || F.vordruck || F.kappe || F.svheiz) s.fuell = 'jede Woche, zuletzt gestern'; if (F.spirale) s.fuell = 'seit Jahren nie, eher ablassen';
      heizung.lauf(s, 1);
      return s;
    },
    /** Gespeichertes Wasser bei Druck p: Gefäß (wenn es arbeitet) und ein wenig Luft und Dehnung. */
    speicher: (s, p) => (s.F.mag || s.F.kappe ? 0 : p > s.vor ? 18 * (1 - (s.vor + 1) / (p + 1)) : 0) + 0.7 * p,
    druck(s) { const x = s.w + 0.1 * (s.T - 20); if (x <= 0) return 0; let a = 0, b = 9; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (heizung.speicher(s, m) < x) a = m; else b = m; } return a; },
    soll: (s) => enge((s.F.kurve ? 32 : 44) + (s.F.kurve ? 0.62 : 1.05) * (10 - s.aussen), 25, 75),
    /** Durchfluss je Heizkörper in l/h, Vorlauf, Rückläufe. */
    strom(s) {
      const p = heizung.druck(s), laeuft = s.an && !s.sommer && !s.F.pumpe && s.v.vv && p > 0.2, H = [0, 1.5, 2.5, 4][s.stufe], r0 = s.F.sieb ? 26 : s.alt ? 2.5 : 0.3;
      const wi = WEG.map((w, i) => (s.ven ? w + 0.05 / s.ven[i] ** 2 : EBEN)), g = wi.map((w, i) => (s.F.stift && i === 1 ? 0 : s.luft[i] ? 0.12 : i > 1 && p < 0.7 ? 0.08 : 1) / Math.sqrt(w)), G = g.reduce((a, b) => a + b, 0), Q = laeuft ? 100 * Math.sqrt(H / (r0 + 1 / G ** 2)) * 1.62 : 0;
      const tv = s.an && !s.sommer ? (Q > 20 ? heizung.soll(s) : 76) : s.sommer && s.an ? 24 : 22, q = g.map((x) => (G ? Q * x / G : 0));
      const schwer = s.sommer && s.an && s.F.klappe && s.v.vv ? 41 : 0;
      const hk = q.map((x, i) => { const v = schwer ? (i < 2 ? schwer : 33) : x > 4 ? tv : s.sommer ? 24 : 21, r = x > 4 ? 20 + (v - 20) * Math.exp(-40 / (x * 1.163)) : schwer ? 29 : s.sommer ? 24 : 21; return { v, r, q: x }; });
      return { p, Q, tv, hk, schwer };
    },
    raum: (s, i) => { const x = heizung.strom(s).hk[i], P = Math.max(0, (x.v + x.r) / 2 - 20) * 1.3, voll = Math.max(1, ((44 + 1.05 * (10 - s.aussen)) * 0.86 + 4 - 20) * 1.3); return s.sommer ? 26 + (x.v > 30 ? 2 : 0) : enge(s.aussen + (20.7 - s.aussen) * enge(0.62 + 0.38 * P / voll, 0.4, 1.03) + (s.ven && x.q > 4 ? (x.r - 33) * 0.27 : 0), 8, 25); },
    lauf(s, min) {
      for (let i = 0; i < min; i++) {
        const S = heizung.strom(s), ziel = s.an ? (s.sommer ? 34 : S.Q > 20 ? (S.tv + S.hk.reduce((a, x) => a + x.r * x.q, 0) / Math.max(1, S.Q)) / 2 : 42) : 20;
        s.T += (ziel - s.T) * (s.an ? 0.09 : 0.022);
        let p = heizung.druck(s); s.tropft = 0;
        if (s.F.spirale && s.v.kwv && p < 4) { s.w += 0.035 * (4 - p); }
        if (s.F.svheiz && p > 0.6) { s.w -= 0.05; s.kuebel += 0.05; s.tropft = 1; }
        p = heizung.druck(s); if (p > 3) { const vor = s.w; for (let k = 0; k < 60 && heizung.druck(s) > 2.9; k++) s.w -= 0.05; s.kuebel += vor - s.w; s.tropft = 1; }
        s.min++;
      }
    },
    /** Was immer sichtbar ist: Zeiger und Lampen. */
    zeiger(s) { const S = heizung.strom(s); return { druck: S.p, vor: s.an ? (s.sommer ? 72 : S.tv) : Math.max(20, s.T), rueck: s.an && !s.sommer && S.Q > 20 ? S.hk.reduce((a, x) => a + x.r * x.q, 0) / S.Q : Math.max(20, Math.min(s.T, 30)), tropft: s.tropft, an: s.an }; },
  };
  const hkTeil = (i) => ({
    n: `Heizkörper ${HK[i]}`, t: i > 1 ? 'Obergeschoss. Ventil links oben, Rücklaufventil unten, Entlüfter rechts oben.' : 'Erdgeschoss. Ventil links oben, Rücklaufventil unten, Entlüfter rechts oben.',
    mess: [
      { id: `hkf${i}`, n: 'Oben und unten angreifen', min: 2, w: (s) => { const x = heizung.strom(s).hk[i]; return s.luft[i] ? `oben ${grad(22)}, unten ${grad(34)}` : x.v - x.r > 15 ? `oben ${grad(x.v - 3)}, unten ${grad(x.r)}` : `oben ${grad(x.v - (x.v > 30 ? 2 : 0))}, unten ${grad(x.r)}`; } },
      { id: `hkt${i}`, n: 'Vorlauf- und Rücklaufrohr messen', min: 3, w: (s) => { const x = heizung.strom(s).hk[i]; return s.F.stift && i === 1 ? `vor dem Ventil ${grad(heizung.strom(s).tv - 1)}, Rücklauf 21 °C` : `hin ${grad(x.v)}, zurück ${grad(x.r)}`; } },
      { id: `hkr${i}`, n: 'Raumtemperatur', min: 2, w: (s) => `${zahl(heizung.raum(s, i))} °C` },
      { id: `hks${i}`, n: 'Thermostatkopf ab, Stift drücken', min: 4, w: (s) => (s.F.stift && i === 1 ? 'sitzt tief drin und rührt sich nicht' : 'federt leicht zurück') },
    ],
    tun: [`entl${i}`, `stift${i}`, `hkv${i}`],
  });
  heizung.teile = {
    hk0: hkTeil(0), hk1: hkTeil(1), hk2: hkTeil(2), hk3: hkTeil(3),
    kessel: { n: 'Gas-Brennwertkessel', t: 'Heizt das Heizungswasser. Regler und Außenfühler sind eingebaut. Die Gasseite ist frisch gewartet, mit Pickerl.', stell: [{ n: (s) => (s.an ? 'Ausschalten' : 'Einschalten'), f: (s) => { s.an = s.an ? 0 : 1; } }], mess: [
      { id: 'disp', n: 'Anzeige ablesen', min: 1, w: (s) => { if (!s.an) return 'aus'; if (s.sommer) return 'Sommerbetrieb, lädt den Speicher, Vorlauf 72 °C'; const S = heizung.strom(s); return S.Q > 20 ? `Vorlauf soll ${grad(heizung.soll(s))}, ist ${grad(S.tv)}${S.Q < 130 ? ', Brenner taktet' : ', läuft durch'}` : `Vorlauf soll ${grad(heizung.soll(s))}, ist 76 °C, Brenner geht alle zwei Minuten an und aus`; } },
      { id: 'kennl', n: 'Heizkurve und Außenfühler ablesen', min: 2, w: (s) => `Außenfühler ${s.aussen} °C, Neigung ${s.F.kurve ? '0,6' : '1,2'}` },
      { id: 'fuellb', n: 'Kunden fragen, wie oft nachgefüllt wird', min: 1, w: (s) => s.fuell }], tun: ['kurve'] },
    mano: { n: 'Manometer', t: 'Zeigt den Druck im Heizungswasser. Kalt sollen es hier etwa 1,3 bis 1,5 bar sein.', mess: [], tun: [] },
    sv: { n: 'Sicherheitsventil', t: 'Macht bei 3 bar auf, bevor etwas platzt.', mess: [{ id: 'svab', n: 'Ablauf und Kübel ansehen', min: 1, w: (s) => `${s.tropft ? 'es tropft gerade' : 'tropft gerade nicht'}, ${s.kuebel > 0.15 || s.F.svheiz || s.F.mag || s.F.kappe || s.F.vordruck ? 'Kübel darunter ist nass' : 'Kübel ist trocken'}` }], tun: ['svheiz'] },
    mag: { n: 'Ausdehnungsgefäß, 18 Liter', t: 'Warmes Wasser braucht mehr Platz. Hier drückt es gegen ein Luftpolster hinter einer Gummimembran.', mess: [
      { id: 'magv', n: 'Luftventil kurz antippen', min: 1, w: (s) => (s.F.mag ? 'es spritzt Wasser heraus' : s.vor < 0.3 && s.F.vordruck ? 'es kommt gar nichts' : 'trockene Luft zischt') },
      { id: 'magk', n: 'Abklopfen', min: 1, w: (s) => (s.F.mag ? 'überall dumpf, randvoll' : s.F.kappe ? 'überall hohl' : s.F.vordruck ? 'fast überall dumpf' : 'eine Seite hohl, eine dumpf') },
      { id: 'magp', n: 'Absperren, leeren, Vordruck messen', min: 15, w: (s) => (s.F.mag ? 'Wasser statt Luft' : bar(s.vor)) }], tun: ['mag', 'vordruck'] },
    kappe: { n: 'Kappenventil', t: 'Trennt das Gefäß zur Wartung ab. Eine Plombe soll verhindern, dass es wer aus Versehen zudreht.', mess: [{ id: 'kapp', n: 'Kappe abnehmen, Stellung ansehen', min: 2, w: (s) => (s.F.kappe ? 'Spindel ganz drinnen, Plombe fehlt' : 'Spindel heraußen, Plombe ganz') }], tun: ['kappe'] },
    pumpe: { n: 'Heizungspumpe', t: 'Treibt das warme Wasser durchs Haus.', stell: [{ n: (s) => `Stufe ${s.stufe}, umschalten`, f: (s) => { s.stufe = s.stufe % 3 + 1; } }], mess: [
      { id: 'pumd', n: 'Anzeige der Pumpe ablesen', min: 1, w: (s) => { const S = heizung.strom(s); return !s.an ? 'aus' : s.sommer ? 'steht, Sommerbetrieb' : s.F.pumpe ? '4 Watt, 0,0 m³/h, blinkt rot' : `${[0, 14, 25, 42][s.stufe]} Watt, ${zahl(S.Q / 1000, 2)} m³/h`; } },
      { id: 'pumh', n: 'Horchen und angreifen', min: 1, w: (s) => (!s.an || s.sommer ? 'still' : s.F.pumpe ? 'brummt, aber nichts dreht sich' : s.F.sieb ? 'surrt gleichmäßig' : 'surrt leise') }], tun: ['pumpel', 'pumpe'] },
    vv: { n: 'Absperrhahn Vorlauf', t: 'Kugelhahn im Vorlauf zu den Heizkörpern.', stell: [{ n: (s) => (s.v.vv ? 'Zudrehen' : 'Aufdrehen'), f: (s) => { s.v.vv = s.v.vv ? 0 : 1; } }], mess: [{ id: 'vvt', n: 'Rohr dahinter angreifen', min: 1, w: (s) => { const S = heizung.strom(s); return S.schwer ? '41 °C' : S.Q > 4 ? grad(S.tv - 1) : s.sommer ? '24 °C' : 'lauwarm, 26 °C'; } }], tun: [] },
    bremse: { n: 'Schwerkraftbremse', t: 'Eine Klappe mit Feder. Ohne Pumpe soll hier nichts von selbst hochsteigen.', mess: [{ id: 'brem', n: 'Stellung ansehen', min: 2, w: (s) => (s.F.klappe ? 'Rändelschraube steht auf „auf“, die Klappe hängt' : 'Rändelschraube steht auf „Betrieb“') }], tun: ['bremse'] },
    sieb: { n: 'Schmutzfänger im Rücklauf', t: 'Ein feines Sieb vor dem Kessel.', mess: [{ id: 'siebp', n: 'Druck davor und dahinter messen', min: 6, w: (s) => { const S = heizung.strom(s); return S.Q < 4 ? 'kein Unterschied' : s.F.sieb ? 'Unterschied 0,23 bar' : 'Unterschied 0,01 bar'; } }], tun: ['sieb', 'abgleich'] },
    fuell: { n: 'Füllhahn', t: 'Hier kommt Heizungswasser nach oder heraus.', mess: [], tun: ['fuellen', 'ablass'] },
    speicher: { n: 'Warmwasserspeicher', t: 'Heizungswasser fließt innen durch eine Rohrschlange und wärmt das Trinkwasser rundherum.', mess: [{ id: 'spt', n: 'Temperatur ablesen', min: 1, w: () => '60 °C' }], tun: ['speicher'] },
    kwv: { n: 'Kaltwasserhahn zum Speicher', t: 'Trinkwasser, 4 bar. Zu heißt: kein Druck mehr auf dem Speicher.', stell: [{ n: (s) => (s.v.kwv ? 'Zudrehen' : 'Aufdrehen'), f: (s) => { s.v.kwv = s.v.kwv ? 0 : 1; } }], mess: [], tun: [] },
  };

  // ================= Trinkwasser =================
  const KZ = { wt: 3, du: 4.5, ku: 5, ga: 7 };
  const wasser = {
    n: 'Wasser',
    neu(F = {}, o = {}) { return { sys: 'wasser', F: { ...F }, v: { haupt: 1, spv: 1, wc: 1, dv: 1, gv: 1, ku: 1 }, z: {}, strasse: 6.8, soll: F.lauwarm ? 45 : 60, lad: 0, sp: F.lauwarm ? 45 : 60, min: 0, ...o }; },
    zapf(s) { let K = 0; for (const [k, a] of Object.entries(s.z)) if (a) K += wasser.weite(s, k, a); return K; },
    weite: (s, k, a) => KZ[k] * (k === 'wt' && s.F.perl ? 0.18 : 1) * (k === 'wt' && a === 'w' && s.F.eck ? 0.14 : 1) * (a === 'w' && !s.v.spv ? 0 : 1) * (k === 'du' && !s.v.dv ? 0 : 1) * (k === 'ga' && !s.v.gv ? 0 : 1),
    leck(s) { return !s.v.haupt ? 0 : (s.v.wc && (s.F.glocke || s.F.fuellv) ? 0.45 : 0) + (s.F.rohrw && s.v.spv ? 0.3 : 0) + (s.F.garten && s.v.gv ? 1.2 : 0) + wasser.sv(s) * 0.05; },
    druck(s) { if (!s.v.haupt) return { p: 0, q: 0 }; const K = wasser.zapf(s), p0 = s.F.druckm && K < 0.1 ? s.strasse : 4, r = s.F.filter ? 0.055 : 0.0009; return { p: p0 / (1 + r * K * K), q: K * Math.sqrt(p0 / (1 + r * K * K)) }; },
    /** Tropft das Ventil am Speicher? */
    sv(s) { if (!s.v.haupt || !s.v.spv) return 0; const p = wasser.druck(s).p; return s.F.svw || p > 5.9 || (s.lad && wasser.zapf(s) < 0.1) ? 1 : 0; },
    kalt: (s) => (s.F.kreuz && s.v.dv ? 31 : 11),
    lauf(s, min) { for (let i = 0; i < min; i++) { s.min++; const wz = Object.values(s.z).includes('w'); if (wz) s.sp = Math.max(s.F.tauch ? 32 : 40, s.sp - (s.F.tauch ? 4 : 0.35)); else s.sp += (s.soll - s.sp) * 0.05; s.lad = s.sp < s.soll - 4 || s.ladAn > 0 ? 1 : 0; if (s.ladAn > 0) s.ladAn--; } },
    zeiger(s) { const D = wasser.druck(s); return { druck: D.p, vor: s.v.haupt ? s.strasse : s.strasse, liter: D.q + wasser.leck(s), sp: s.F.tauch ? 60 : s.sp, tropft: wasser.sv(s) }; },
  };
  const zapfe = (k) => (a) => ({ n: (s) => `${a === 'w' ? 'Warm' : 'Kalt'} ${s.z[k] === a ? 'zudrehen' : 'aufdrehen'}`, f: (s) => { s.z[k] = s.z[k] === a ? 0 : a; } });
  const strahl = (id, k, n) => [
    { id: `${id}l`, n: 'Kübel und Uhr: Durchfluss', min: 3, w: (s) => { const f = (a) => { const z = { ...s, z: { [k]: a } }, D = wasser.druck(z); return zahl(wasser.weite(z, k, a) * Math.sqrt(D.p)); }; return k === 'ga' ? `${f('k')} Liter je Minute` : `kalt ${f('k')}, warm ${f('w')} Liter je Minute`; } },
  ];
  const warmMess = (id, weit) => [
    { id: `${id}z`, n: 'Stoppen, wann warmes Wasser kommt', min: 3, w: (s) => (!s.v.spv ? 'kommt nie' : s.F.zirk ? `nach ${weit} Sekunden` : 'nach 6 Sekunden') },
    { id: `${id}w`, n: 'Warm zehn Minuten laufen lassen, messen', min: 10, w: (s) => (!s.v.spv ? 'kein Warmwasser' : s.F.tauch ? 'am Anfang 58 °C, nach drei Minuten 33 °C' : `am Anfang ${s.soll - 2} °C, am Ende ${s.soll - 4} °C`) },
    { id: `${id}k`, n: 'Kalt laufen lassen, messen', min: 3, w: (s) => grad(wasser.kalt(s)) },
  ];
  wasser.teile = {
    haupt: { n: 'Haupthahn', t: 'Alles im Haus hängt dahinter.', stell: [{ n: (s) => (s.v.haupt ? 'Zudrehen' : 'Aufdrehen'), f: (s) => { s.v.haupt = s.v.haupt ? 0 : 1; } }], mess: [{ id: 'str', n: 'Druck in der Straße messen', min: 4, w: (s) => bar(s.strasse) }], tun: [] },
    uhr: { n: 'Wasserzähler', t: 'Das kleine Rad dreht sich schon bei ein paar Tropfen.', mess: [{ id: 'uhr', n: 'Fünf Minuten beobachten', min: 5, w: (s) => { const l = wasser.zeiger(s).liter; return l < 0.02 ? 'steht still' : `${zahl(l, l < 1 ? 2 : 1)} Liter je Minute`; } }], tun: [] },
    filter: { n: 'Hauswasserfilter', t: 'Hält Sand und Rost zurück, bevor das Wasser ins Haus geht.', mess: [{ id: 'fili', n: 'Schauglas ansehen', min: 1, w: (s) => (s.F.filter ? 'braun, man sieht nicht durch' : 'klar') }], tun: ['filter'] },
    druckm: { n: 'Druckminderer', t: 'Soll aus dem Straßendruck gleichmäßige 4 bar machen, auch in der Nacht, wenn niemand zapft.', mess: [{ id: 'drr', n: 'Alles zu, zehn Minuten Manometer beobachten', min: 10, w: (s) => { const z = { ...s, z: {} }, p = wasser.druck(z).p; return !s.v.haupt ? '0 bar' : s.F.druckm ? `steigt von 4,0 auf ${bar(p)}` : 'bleibt auf 4,0 bar'; } }, { id: 'drf', n: 'Küche voll auf, Manometer ablesen', min: 2, w: (s) => bar(wasser.druck({ ...s, z: { ku: 'k' } }).p) }], tun: ['druckm'] },
    spv: { n: 'Kaltwasserhahn zum Speicher', t: 'Zu heißt: kein Druck auf Speicher und Warmwasserleitungen.', stell: [{ n: (s) => (s.v.spv ? 'Zudrehen' : 'Aufdrehen'), f: (s) => { s.v.spv = s.v.spv ? 0 : 1; } }], mess: [], tun: [] },
    svw: { n: 'Sicherheitsventil am Speicher', t: 'Öffnet bei 6 bar. Davor sitzt ein Rückflussverhinderer, zurück in die Leitung kann das Wasser also nicht.', mess: [{ id: 'svw', n: 'Ablauf ansehen, Speicher heizt nicht', min: 2, w: (s) => (wasser.sv({ ...s, lad: 0, z: {} }) ? 'tropft' : 'trocken') }, { id: 'svh', n: 'Ablauf ansehen, während der Speicher aufheizt', min: 20, w: (s) => (wasser.sv({ ...s, lad: 1, z: {} }) ? 'tropft' : 'trocken') }], tun: ['svw', 'erklaer'] },
    speicher: { n: 'Warmwasserspeicher, 150 Liter', t: 'Kaltes Wasser soll unten hinein, warmes wird oben entnommen.', mess: [{ id: 'spo', n: 'Thermometer ablesen', min: 1, w: (s) => `oben ${grad(s.F.tauch ? 60 : s.sp)}` }, { id: 'spu', n: 'Oben und unten messen, während warm läuft', min: 8, w: (s) => (s.F.tauch ? 'oben fällt auf 38 °C, unten noch 55 °C' : `oben ${grad(s.soll)}, unten fällt auf 18 °C`) }, { id: 'sps', n: 'Reglereinstellung ablesen', min: 1, w: (s) => grad(s.soll) }], tun: ['heiss', 'tauch', 'entkalk'] },
    zirk: { n: 'Zirkulationspumpe', t: 'Hält das Warmwasser in der Leitung in Bewegung, damit es oben gleich warm kommt.', mess: [{ id: 'zir', n: 'Horchen und angreifen', min: 1, w: (s) => (s.F.zirk ? 'still, Gehäuse kalt' : 'surrt, Gehäuse warm') }, { id: 'zit', n: 'Rücklauf messen', min: 2, w: (s) => (s.F.zirk ? '23 °C' : grad(s.soll - 4)) }], tun: ['zirk'] },
    tot: { n: 'Verschlossener Abzweig', t: 'Hier hing bis 2009 eine Waschküche.', mess: [{ id: 'tot', n: 'Länge verfolgen, angreifen', min: 5, w: (s) => (s.F.tot ? '4 Meter Rohr, 24 °C, seit Jahren steht das Wasser darin' : 'nur ein Stopfen, 5 cm hinter der Leitung') }], tun: ['tot'] },
    ww: { n: 'Warmwasserleitung in der Wand', t: 'Kupfer, 1986, unter Putz.', mess: [{ id: 'wwf', n: 'Wand mit dem Feuchtemesser absuchen', min: 8, w: (s) => (s.F.rohrw ? 'neben der Küche deutlich nass' : 'überall trocken') }], tun: ['rohrw'] },
    wt: { n: 'Waschtisch', t: 'Einhebelmischer mit zwei Eckventilen und einem Perlator vorn am Auslauf.', stell: [zapfe('wt')('k'), zapfe('wt')('w')], mess: [...strahl('wt', 'wt'), ...warmMess('wt', 95), { id: 'wte', n: 'Eckventile: Schlauch ab, in den Kübel', min: 5, w: (s) => `kalt schießt heraus, warm ${s.F.eck ? 'rinnt nur' : 'schießt heraus'}` }], tun: ['perl', 'eck', 'kartwt'] },
    wc: { n: 'WC mit Spülkasten', t: 'Eckventil sitzt im Kasten.', stell: [{ n: (s) => (s.v.wc ? 'Eckventil zudrehen' : 'Eckventil aufdrehen'), f: (s) => { s.v.wc = s.v.wc ? 0 : 1; } }], mess: [{ id: 'wcf', n: 'Farbe in den Kasten, zehn Minuten warten', min: 10, w: (s) => (s.F.glocke || (s.F.fuellv && s.v.wc) ? 'Schüssel wird langsam bunt' : 'Schüssel bleibt klar') }, { id: 'wcw', n: 'Deckel ab, Wasserstand ansehen', min: 2, w: (s) => (s.F.fuellv && s.v.wc ? 'randvoll, rinnt oben in den Überlauf' : s.F.glocke ? 'drei Finger unter dem Überlauf, Zulauf geht immer wieder kurz an' : 'drei Finger unter dem Überlauf, Zulauf ist zu') }], tun: ['glocke', 'fuellv'] },
    du: { n: 'Dusche mit Thermostat', t: 'Der Thermostatmischer hängt an kalt und warm. Rückflussverhinderer sollen verhindern, dass beides ineinander läuft.', stell: [zapfe('du')('k'), zapfe('du')('w'), { n: (s) => (s.v.dv ? 'Vorabsperrung zu' : 'Vorabsperrung auf'), f: (s) => { s.v.dv = s.v.dv ? 0 : 1; } }], mess: strahl('du', 'du'), tun: ['kartdu'] },
    ku: { n: 'Küchenspüle', t: 'Einhebelmischer.', stell: [zapfe('ku')('k'), zapfe('ku')('w')], mess: [...strahl('ku', 'ku'), ...warmMess('ku', 40)], tun: ['kartku'] },
    ga: { n: 'Außenhahn', t: 'Leitung durch die Außenwand. Der Winter war streng.', stell: [zapfe('ga')('k')], mess: [...strahl('ga', 'ga'), { id: 'gaw', n: 'Wand innen neben dem Durchgang ansehen', min: 3, w: (s) => (s.F.garten ? 'nasser Fleck, Putz weich' : 'trocken') }], tun: ['garten'] },
    gv: { n: 'Absperrhahn Garten', t: 'Mit Entleerung. Im Herbst gehört er zu.', stell: [{ n: (s) => (s.v.gv ? 'Zudrehen' : 'Aufdrehen'), f: (s) => { s.v.gv = s.v.gv ? 0 : 1; } }], mess: [], tun: [] },
  };

  // ================= Abfluss =================
  // Weg jedes Ablaufs nach unten. Steckt irgendwo etwas, staut es sich beim tiefsten Ablauf davor.
  const WEGE = { wt: ['wt', 'og', 'fall', 'grund', 'klappe'], du: ['du', 'og', 'fall', 'grund', 'klappe'], wc: ['wc', 'fall', 'grund', 'klappe'], ku: ['ku', 'kl', 'grund', 'klappe'], wm: ['wm', 'grund', 'klappe'], bod: ['bod', 'grund', 'klappe'] };
  const TIEF = ['bod', 'wm', 'ku', 'du', 'wt', 'wc'], AN = { bod: 'Bodenablauf im Keller', wm: 'Standrohr der Waschmaschine', ku: 'Küchenspüle', du: 'Dusche', wt: 'Waschtisch', wc: 'WC' };
  const abfluss = {
    n: 'Abfluss',
    neu(F = {}, o = {}) { return { sys: 'abfluss', F: { ...F }, min: 0, bodenvoll: F.trocken ? 0 : 1, ...o }; },
    zu: (s) => (s.F.siphku ? 'ku' : s.F.siphwt ? 'wt' : s.F.fall ? 'fall' : s.F.grund ? 'grund' : s.F.rueck ? 'klappe' : null),
    lauf(s, min) { s.min += min; },
    zeiger: (s) => ({ gelb: 0 }),
    laufen(s, k) {
      const z = abfluss.zu(s);
      if (z && WEGE[k].includes(z)) { const t = TIEF.find((x) => WEGE[x].includes(z)); return t === k ? 'steigt gleich wieder hoch' : `läuft ein Stück, dann kommt es hier herauf: ${AN[t]}`; }
      if (s.F.sack && k === 'ku') return 'läuft ab, aber träge und mit Schluckauf';
      if (s.F.dachzu && (k === 'wc' || k === 'du')) return 'läuft ab, dabei gurgelt es laut im Waschtisch';
      return 'läuft zügig ab';
    },
    siphon(s, k) { if (k === 'bod') return s.F.trocken ? 'leer, man hört den Kanal' : 'steht voll Wasser'; if (s.F.dachzu && k === 'wt') return 'halb leer gesaugt'; if (abfluss.zu(s) === k) return 'dicker Pfropfen aus Fett und Haaren'; return 'steht voll, sauber'; },
  };
  const ab = (k, n, t, mehr = [], tun = []) => ({ n, t, mess: [{ id: `l${k}`, n: k === 'wc' ? 'Spülen und zuhören' : k === 'wm' ? 'Maschine abpumpen lassen' : k === 'bod' ? 'Zwei Kübel Wasser hinein' : 'Volles Becken ablassen', min: 4, w: (s) => abfluss.laufen(s, k) }, ...(k === 'wc' ? [] : [{ id: `s${k}`, n: k === 'wm' ? 'In den Geruchsverschluss leuchten' : 'Geruchsverschluss ansehen', min: 3, w: (s) => abfluss.siphon(s, k) }]), { id: `r${k}`, n: 'Riechen', min: 1, w: (s) => (s.F.dachzu && k === 'wt') || (s.F.trocken && k === 'bod') || (s.F.manschette && k === 'wc') ? 'Kanal, eindeutig' : 'nichts' }, ...mehr], tun });
  abfluss.teile = {
    du: ab('du', 'Dusche', 'Bodengleich, Siphon unter dem Rost.', [], ['siphdu']),
    wt: ab('wt', 'Waschtisch', 'Flaschensiphon.', [], ['siphwt', 'chemwt']),
    wc: ab('wc', 'WC', 'Hängt mit einer Gummimanschette am Rohr.', [{ id: 'wcd', n: 'Mit gefärbtem Wasser spülen, dahinter leuchten', min: 5, w: (s) => (s.F.manschette ? 'hinten rinnt es bunt die Wand hinunter' : 'hinten trocken') }], ['manschette']),
    ku: ab('ku', 'Küchenspüle', 'Flaschensiphon, daneben der Geschirrspüler.', [], ['siphku', 'chemku']),
    kl: { n: 'Leitung von der Küche', t: 'DN 50, drei Meter bis zum Sammelrohr, an Schellen unter der Kellerdecke.', mess: [{ id: 'klw', n: 'Wasserwaage auflegen', min: 4, w: (s) => (s.F.sack ? 'in der Mitte 2 % in die falsche Richtung' : 'durchgehend 2 % Gefälle') }], tun: ['sack', 'spiralk'] },
    fall: { n: 'Fallstrang', t: 'DN 100 vom Bad bis in den Keller, oben geht er als Lüftung übers Dach hinaus.', mess: [{ id: 'fak', n: 'Abklopfen', min: 2, w: (s) => (s.F.fall ? 'im Erdgeschoss dumpf, darunter hohl' : 'überall hohl') }], tun: ['spiralf'] },
    dach: { n: 'Lüftung über Dach', t: 'Lässt Luft nach, wenn Wasser hinunterstürzt.', mess: [{ id: 'dac', n: 'Hinaufsteigen und hineinleuchten', min: 15, w: (s) => (s.F.dachzu ? 'ein Vogelnest, bummfest' : 'frei') }], tun: ['dach'] },
    wm: ab('wm', 'Waschmaschine', 'Pumpt in ein Standrohr.', [{ id: 'wms', n: 'Ablaufschlauch ansehen', min: 2, w: (s) => (s.F.schlauch ? 'liegt am Boden und steckt einen halben Meter tief luftdicht im Rohr' : 'hängt oben im Bügel, 15 cm im Rohr') }, { id: 'wmz', n: 'Einen Waschgang lang zuschauen', min: 45, w: (s) => (s.F.schlauch ? 'füllt sich und wird dabei gleich wieder leer' : 'füllt sich, wäscht, pumpt') }], ['schlauch']),
    bod: ab('bod', 'Bodenablauf im Keller', 'Der tiefste Punkt im Haus. Benutzt wird er fast nie.', [], ['voll']),
    rev: { n: 'Putzöffnung', t: 'Deckel mit vier Schrauben, am Fuß vom Fallstrang.', mess: [{ id: 'rev', n: 'Langsam öffnen', min: 6, w: (s) => (s.F.grund || s.F.rueck ? 'voll, es drückt braunes Wasser heraus' : 'trocken und leer') }, { id: 'kam', n: 'Kamera Richtung Straße schieben', min: 12, wz: 'kamera', w: (s) => (s.F.grund ? 'nach 5 m Wurzeln und Papier, dahinter frei' : s.F.rueck ? 'frei bis zur Rückstauklappe, die ist zu' : 'frei bis zum Kanal') }], tun: ['spiralg'] },
    rueck: { n: 'Rückstauklappe', t: 'Lässt Wasser hinaus, aber keines vom Kanal herein.', mess: [{ id: 'rue', n: 'Deckel abnehmen', min: 8, w: (s) => (s.F.rueck ? 'Klappe hängt fest, davor steht es, dahinter trocken' : s.F.grund ? 'bewegt sich leicht, alles trocken' : 'bewegt sich leicht') }], tun: ['rueck'] },
  };

  window.Anlage = { heizung, wasser, abfluss, HK, WEGE, von: (s) => window.Anlage[s.sys] };
})();
