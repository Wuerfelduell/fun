/* Spielregeln: Zeit, Geld, Aufträge, Teile, Rückläufer. Keine Darstellung. */
(() => {
  const KEY = 'schrauberbude.v1', AUF = 480, ZU = 1080;
  const TAGE = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
  const rnd = (n) => Math.floor(Math.random() * n), pick = (a) => a[rnd(a.length)], chance = (p) => Math.random() < p;
  let G = null;
  const horch = [];
  const meld = (text, art = '') => horch.forEach((f) => f(text, art));

  const CODES = { golf2: ['PN', 'RF'], golf7: ['CZCA', 'CHPA'], corsa: ['Z12XEP', 'A12XER'], fiat500: ['169A4', '169A1'], twingo: ['D7F', 'D4F'], focus: ['M1DA', 'M2DA'], a4: ['CDNC', 'CAEB'], e90: ['N47D20A', 'N47D20C'], w204: ['271.820', '271.860'], octavia: ['CKFC', 'CRMB'], v70: ['B5244S2', 'B5244S'], mini: ['N12B16A', 'N16B16A'], mx5: ['B6', 'BP'], p911: ['M96.05', 'M97.01'], prius: ['2ZR-FXE', '5ZR-FXE'], ptcruiser: ['EDZ', 'EDT'], c300: ['EZB', 'EZD'], voyager: ['EGA', 'EGM'], mustang: ['4.6 3V', '4.6 2V'], wrangler: ['ERH', 'ERB'], model3: ['3D1', '3D6'], t4: ['ACV', 'AJT'] };
  const MASS = { scheibe: ['Ø 276 mm', 'Ø 288 mm'], belag: ['für Scheibe Ø 276', 'für Scheibe Ø 288'], halter: ['für Scheibe Ø 276', 'für Scheibe Ø 288'], radlager: ['Außen Ø 80 mm', 'Außen Ø 85 mm'], nabe: ['Flansch 27 mm', 'Flansch 30 mm'], reifen: ['195/65 R15', '205/55 R16'], felge: ['15 Zoll', '16 Zoll'], ventil: ['Loch 11,3 mm', 'Loch 15,7 mm'], batterie: ['Länge 207 mm', 'Länge 242 mm'], riemen: ['6PK1050', '6PK1180'], antrieb: ['27 Zähne', '36 Zähne'], spur: ['Gewinde M14', 'Gewinde M16'], koppel: ['Länge 278 mm', 'Länge 314 mm'], masse: ['Länge 250 mm', 'Länge 400 mm'], simmer: ['35 × 48 mm', '38 × 50 mm'], flex: ['Innen Ø 50 mm', 'Innen Ø 55 mm'], luftfilter: ['285 × 168 mm', '345 × 135 mm'], ablass: ['M14 × 1,5', 'M12 × 1,5'], sicherung: ['10 A', '15 A'], birne: ['H7', 'H4'], stecker: ['H7-Fassung', 'H4-Fassung'] };

  const stufe = () => { let s = 0; STUFEN.forEach((t, i) => { if (G.xp >= t.xp) s = i; }); return s; };
  const lvl = () => stufe() + 1;
  const hat = (id) => G.tools.includes(id) || G.leih[id] === G.tag;
  const deko = (id) => G.deko.includes(id);
  const ruf = () => (G.sterne.length ? G.sterne.reduce((a, b) => a + b, 0) / G.sterne.length : 4);
  const auto = (j) => CARS[j.car];
  const fehler = (j) => FEHLER[j.fehler];
  /** Platzhalter: {n} Zylinder, {m} Tauschpartner, {k} betroffenes Außenteil, {t} sein Name, {an} {der} {den} mit Artikel davor */
  const res = (s, j) => { s = String(s).replace(/\{n\}/g, j.n).replace(/\{m\}/g, j.m); if (!j.k || !s.includes('{')) return s; const t = teil(j.k).name, m = /kotfl/.test(j.k); return s.replace(/\{k\}/g, j.k).replace(/\{t\}/g, t).replace(/\{an\}/g, `${m ? 'am' : 'an der'} ${t}`).replace(/\{der\}/g, `${m ? 'der' : 'die'} ${t}`).replace(/\{den\}/g, `${m ? 'den' : 'die'} ${t}`); };
  const text = (t, j) => res(typeof t === 'function' ? t(auto(j), j) : t, j);
  const tagname = (t) => TAGE[t % 7];
  const uhr = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(Math.floor(m % 60)).padStart(2, '0')}`;

  function neu(name) {
    G = { v: 1, name: name || 'Meine Garage', tag: 1, zeit: AUF, geld: 260, xp: 0, sterne: [], tools: ['ratsche'], leih: {}, stoff: { reiniger: 2 }, plaetze: [{ buehne: 0, job: null }], hof: 1, hofJobs: [], jobs: {}, anfragen: [], bestell: [], leute: [], deko: [], gelernt: [], rueck: [], nr: 1, fertig: 0, schulden: 0, stumm: false, einfuehrung: true };
    G.anfragen.push(anfrage('belag_auf', 'golf7'));
    save(); return G;
  }
  function load() { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1) G = s; } catch (e) { /* neu anfangen */ } return G; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(G)); } catch (e) { /* ohne Speicher spielen */ } }

  // ---------- Kundschaft ----------
  /** Außenteile und Farben, an denen dieser Lackfehler bei diesem Auto vorkommt */
  const stellen = (f, c) => (f.k || []).filter((k) => Karo.lackierbar(k, c)), farben = (f, c) => (f.farbe ? c.farben.filter((h) => f.farbe(h)) : c.farben);
  function anfrage(fid, cid, extra = {}) {
    if (!fid) {
      const L = lvl(), kand = [];
      const autos = Object.values(CARS).filter((c) => c.lvl <= L);
      const offen = [...G.anfragen, ...Object.values(G.jobs)];
      for (const c of autos) for (const id in FEHLER) {
        const f = FEHLER[id], k = KLAGEN[f.c], l = f.lvl || k.lvl;
        if (l > L || !k.nur(c) || (f.nur && !f.nur(c)) || (f.k && !stellen(f, c).length) || !farben(f, c).length) continue;
        if (offen.some((o) => o.fehler === id || o.car === c.id)) continue;
        let w = (l === L ? 3 : l === L - 1 ? 2 : .7) * (G.gelernt.includes(id) ? .35 : 1);
        if (c.id === G.letztesAuto) w *= .1;
        kand.push([id, c.id, w]);
      }
      // Erst das Fehlerbild gleichmäßig wählen, damit nicht die Zahl der passenden Autos entscheidet
      if (!kand.length) return null;
      const je = {}; kand.forEach((k) => { (je[k[0]] = je[k[0]] || []).push(k); });
      const ids = Object.keys(je), g = ids.map((i) => je[i].reduce((a, k) => a + k[2], 0) / je[i].length);
      let r = Math.random() * g.reduce((a, b) => a + b, 0), i = 0;
      while (i < ids.length - 1 && (r -= g[i]) > 0) i++;
      fid = ids[i]; cid = pick(je[fid])[1]; G.letztesAuto = cid;
    }
    const c = CARS[cid], f = FEHLER[fid], k = KLAGEN[f.c], jahr = c.jahr[0] + rnd(c.jahr[1] - c.jahr[0] + 1);
    const n = 1 + rnd(4), m = n === 4 ? 3 : n + 1, grenze = 200000 + rnd(500) * 1000, neuer = chance(.5), mon = 1 + rnd(12);
    return { id: G.nr++, car: cid, farbe: pick(farben(f, c)), k: f.k ? pick(stellen(f, c)) : undefined, jahr, km: Math.round((2026 - jahr) * (9000 + rnd(9000)) / 100) * 100 + rnd(100), kunde: pick(KUNDEN), klage: f.c, fehler: fid, n, m, sagt: pick(k.sagt),
      fin: grenze + (neuer ? 1 : -1) * (1000 + rnd(90000)), finGrenze: grenze, code: rnd(2), bau: mon, bauGrenze: mon > 6 ? 6 : 7, mass: {}, massBekannt: {}, bis: G.tag + 2, raus: [], neu: {}, done: [], tests: {}, blick: {}, leer: {}, fuell: {}, mangel: [], kosten: 0, unnoetig: 0, min: 0, fest: {}, ...extra };
  }
  function kundschaft(morgens) {
    const max = Math.min(5, 1 + Math.ceil(G.plaetze.length * 1.2) + (deko('neon') ? 1 : 0));
    let n = morgens ? 1 + (chance(.5 + ruf() / 12) ? 1 : 0) + (deko('neon') && chance(.6) ? 1 : 0) : (chance(.35) ? 1 : 0);
    if (morgens && ruf() < 2.5) n = 1;
    while (n-- > 0 && G.anfragen.length < max) { const a = anfrage(); if (a) G.anfragen.push(a); }
  }
  const frei = () => G.plaetze.findIndex((p) => !p.job);
  function annehmen(id) {
    const i = G.anfragen.findIndex((a) => a.id === id), j = G.anfragen[i], p = frei();
    if (p < 0 && G.hofJobs.length >= G.hof) return meld('Kein Platz frei. Bau aus oder mach erst ein Auto fertig.', 'warn');
    G.anfragen.splice(i, 1); G.jobs[j.id] = j;
    if (p >= 0) G.plaetze[p].job = j.id; else G.hofJobs.push(j.id);
    const l = fehler(j).lvl || KLAGEN[j.klage].lvl;
    j.frist = G.tag + [2, 4, 6, 9, 11][l - 1] + (deko('radio') ? 1 : 0); j.start = G.tag;
    save(); return j;
  }
  function ablehnen(id) {
    const i = G.anfragen.findIndex((a) => a.id === id), a = G.anfragen[i]; G.anfragen.splice(i, 1);
    if (a.gratis) { stern(1); stern(1); meld(`${a.kunde} schreibt eine böse Bewertung.`, 'warn'); }
    save();
  }
  const stern = (s) => { G.sterne.push(s); if (G.sterne.length > 12) G.sterne.shift(); };
  const platzVon = (j) => G.plaetze.findIndex((p) => p.job === j.id);

  // ---------- Zeit ----------
  const tempo = () => (deko('licht') ? .95 : 1);
  /** Arbeitszeit verbrauchen. false, wenn schon Feierabend ist. */
  function arbeite(min, j) {
    if (G.zeit >= ZU) { meld('Es ist nach 18 Uhr. Mach Feierabend.', 'warn'); return false; }
    min = Math.max(1, Math.round(min * tempo())); if (j) j.min += min; weiter(min); return true;
  }
  function weiter(min) {
    const v = G.zeit; G.zeit += min;
    [720, 900].forEach((t) => { if (v < t && G.zeit >= t) { const n = G.anfragen.length; kundschaft(false); if (G.anfragen.length > n) meld('Neue Kundschaft steht am Tor.'); } });
    lieferung(); leuteFertig(); save();
  }
  function lieferung() {
    G.bestell.forEach((b) => {
      if (!b.da && (b.tag < G.tag || (b.tag === G.tag && b.zeit <= G.zeit))) { b.da = true; meld(`Lieferung: ${b.name}`, 'gut'); }
    });
  }
  function leuteFertig() {
    Object.values(G.jobs).forEach((j) => {
      if (j.helfer && (j.helfer.tag < G.tag || (j.helfer.tag === G.tag && j.helfer.zeit <= G.zeit))) {
        const w = j.helfer.id; delete j.helfer; alleEin(j); meld(`${LEUTE[w].name} hat den ${auto(j).name} zusammengebaut.`, 'gut');
      }
    });
  }
  const miete = () => 18 + (G.plaetze.length - 1) * 16 + G.plaetze.reduce((a, p) => a + p.buehne * 4, 0);
  const loehne = () => G.leute.reduce((a, l) => a + LEUTE[l].lohn, 0);
  function feierabend() {
    const b = { tag: G.tag, miete: miete(), loehne: loehne() };
    G.geld -= b.miete + b.loehne;
    G.tag += tagname(G.tag) === 'Sa' ? 2 : 1; G.zeit = AUF;
    G.anfragen = G.anfragen.filter((a) => a.bis >= G.tag || a.gratis);
    G.rueck.filter((r) => r.tag <= G.tag).forEach((r) => G.anfragen.unshift(r.a)); G.rueck = G.rueck.filter((r) => r.tag > G.tag);
    kundschaft(true); lieferung(); leuteFertig(); save();
    return b;
  }
  /** Nächster Zeitpunkt heute, an dem etwas passiert. */
  function naechstes() {
    const t = [...G.bestell.filter((b) => !b.da && b.tag === G.tag).map((b) => b.zeit), ...Object.values(G.jobs).filter((j) => j.helfer && j.helfer.tag === G.tag).map((j) => j.helfer.zeit)].filter((x) => x > G.zeit && x <= ZU);
    return t.length ? Math.min(...t) : null;
  }

  // ---------- Zerlegen ----------
  const needs = (key, j) => { const [s, t] = key.split('.'), p = teil(key), n = typeof p.need === 'function' ? p.need(auto(j)) : p.need || []; return n.filter((k) => { const q = teil(k), sc = SCENES[k.split('.')[0]]; return q && sc.wenn(auto(j)) && (!q.wenn || q.wenn(auto(j))); }); };
  const istRaus = (key, j) => j.raus.includes(key);
  /** Was muss noch ab, bevor man an dieses Teil kommt? */
  const sperre = (key, j) => needs(key, j).filter((k) => !istRaus(k, j));
  /** Was wurde danach ausgebaut und muss vorher wieder rein? */
  const davor = (key, j) => j.raus.filter((k) => needs(k, j).includes(key));
  const wert = (v, c) => (typeof v === 'function' ? v(c) : v);
  const schrauben = (key, j) => wert(teil(key).bolts, auto(j)) || [];
  const nm = (key, j) => wert(teil(key).nm, auto(j));
  const teilname = (key, j) => { const p = teil(key); return p.gl && auto(j).sprit === 'D' ? p.gl : p.name; };
  function dauer(key, j) {
    const p = teil(key), sc = SCENES[key.split('.')[0]], pl = G.plaetze[platzVon(j)];
    let m = p.min;
    if (schrauben(key, j).length) m *= hat('schlag') ? .6 : hat('akku') ? .76 : 1;
    if (sc.lift) m *= pl && pl.buehne ? BUEHNEN[pl.buehne].tempo * (pl.buehne === 1 && /kupplung|automatik|abgas|oel/.test(key) ? 1.15 : 1) : hat('heber') ? 1.1 : 1.6;
    return Math.max(1, Math.round(m * tempo()));
  }
  /** Rostige Schraube? */
  const rostet = (key, j) => !G.einfuehrung && (nm(key, j) || 0) >= 20 && !(j.rostfrei || []).includes(key) && !j.neu[key] && chance(Math.min(.3, (2026 - j.jahr) / 110));
  /** Nach Arbeiten an der Achse stimmt die Spur nicht mehr. */
  const spurWeg = (j) => { j.spurAuf = true; j.done = j.done.filter((x) => x !== 'c:fahrwerk.spur'); };
  function raus(key, j) {
    j.raus.push(key); delete j.fest[key];
    const p = teil(key); if (p.nass) j.leer[p.nass] = true;
    if (p.steuern) j.steuern = false;
    if (/^fahrwerk\.(querlenker|federbein)$/.test(key)) spurWeg(j);
    save();
  }
  /** Lagerteile für diesen Auftrag und dieses Teil */
  /** Neues Außenteil auspacken: Es ersetzt das alte auf der Werkbank und muss noch lackiert werden */
  function tausch(key, j, b) {
    if (!b.passt) { b.geprueft = true; save(); return false; }
    G.bestell = G.bestell.filter((x) => x !== b); j.neu[key] = { q: b.q, art: b.art, preis: b.preis }; if (!j.done.includes(key)) j.done.push(key);
    j.blick[key] = 'Nagelneu.'; Lack.neuteil(key, j); j.probe = false; save(); return true;
  }
  const vorrat = (key, j) => G.bestell.filter((b) => b.da && b.key === key && b.job === j.id && !b.weg);
  function rein(key, j, b) {
    if (b) {
      if (!b.passt) { b.geprueft = true; save(); return false; }
      b.weg = true; G.bestell = G.bestell.filter((x) => x !== b);
      j.neu[key] = { q: b.q, art: b.art, preis: b.preis };
      if (!j.done.includes(key)) j.done.push(key);
      j.blick[key] = 'Nagelneu.'; if (key === 'fahrwerk.spur') spurWeg(j);
    }
    j.raus = j.raus.filter((k) => k !== key); save(); return true;
  }
  /** Alles Ausgebaute in sinnvoller Reihenfolge wieder einbauen, Neuteile zuerst. */
  function alleEin(j) {
    let k, wache = 60;
    while (j.raus.length && wache--) {
      k = [...j.raus].reverse().find((x) => !davor(x, j).length) || j.raus[j.raus.length - 1];
      const b = Karo.lackierbar(k, auto(j)) ? undefined : vorrat(k, j).find((x) => x.passt);
      rein(k, j, b); if (nm(k, j)) j.fest[k] = 'gut'; if (teil(k).steuern) j.steuern = true;
    }
    save();
  }
  /** Einbauen geht schneller als Ausbauen, mit dem Akku-Drehmomentschlüssel noch schneller: eindrehen und festziehen in einem Zug */
  const reinZeit = (key, j) => dauer(key, j) * (hat('akkudreh') && schrauben(key, j).length ? .62 : .8);
  const reinDauer = (j) => j.raus.reduce((a, k) => a + reinZeit(k, j), 0);
  function helfen(j, id) {
    const min = reinDauer(j) * LEUTE[id].tempo * .8; let t = G.zeit + min, tag = G.tag;
    while (t > ZU) { t -= ZU - AUF; tag += tagname(tag) === 'Sa' ? 2 : 1; }
    j.helfer = { id, tag, zeit: Math.round(t) }; save();
  }
  /** Liegt noch nasser Lack oder ein unlackiertes Neuteil auf der Werkbank? */
  const lackOffen = (j) => j.raus.some((k) => Karo.lackierbar(k, auto(j)) && (Lack.nass(k, j) || vorrat(k, j).length || Lack.roh(k, j)));
  const helferFuer = (j) => (lackOffen(j) ? [] : G.leute).filter((l) => !Object.values(G.jobs).some((x) => x.helfer && x.helfer.id === l) && j.raus.every((k) => LEUTE[l].kann.includes(k.split('.')[0])));
  function tun(key, j) {
    const t = teil(key).tun, k = `c:${key}`; if (t.kosten) { G.geld -= t.kosten; j.kosten += t.kosten; }
    if (!j.done.includes(k)) j.done.push(k); j.blick[key] = t.id === 'einstellen' ? 'Frisch eingestellt und gekontert.' : 'Sauber gemacht, sieht gut aus.'; if (t.id === 'einstellen') { j.spurAuf = false; j.spurOk = true; } save();
  }

  // ---------- Prüfen ----------
  const FAHRT = ['probefahrt', 'achsmessung', 'kurve', 'einschlag', 'ladedruck', 'infraBremse', 'raddreh', 'spiel69', 'spiel612', 'wippen', 'abwuerg', 'felgenblick', 'reifendruck', 'lauf', 'spray', 'profilhand', 'hebeln', 'lagerohr', 'tageslicht'];
  const LAUF = ['abgasohr', 'obd', 'laden', 'trimm', 'sonden', 'kaltstart', 'phase', 'oeldruck', 'warmkalt', 'ventilohr', 'lueftertest', 'schlaeuche', 'kuehlerbild', 'heizung', 'lmmwert', 'spritdruck', 'peilstab', 'oszinw', 'startspannung', 'pedal', 'klimadruck', 'klimafahrt', 'atf', 'cvi', 'abdruecken', 'deckeltest', 'co2', 'zellen', 'hvtemp', 'iso', 'uv', 'getriebecode', 'rauchaus', 'rauchan', 'ladeabdr', 'motormasse', 'kl50', 'ruhestrom', 'klimamenge'];
  const geloest = (j) => fehler(j).fix.some((s) => s.every((x) => j.done.includes(res(x, j))));
  const halb = (j) => !!fehler(j).half && fehler(j).half.every((x) => j.done.includes(res(x, j)));
  /** Warum geht diese Prüfung gerade nicht? */
  function hindernis(pid, j) {
    const p = PROBEN[pid], c = auto(j);
    const fehlt = (p.need || []).filter((k) => { const s = SCENES[k.split('.')[0]]; return s.wenn(c) && !istRaus(k, j); });
    if (fehlt.length) return `Erst ausbauen: ${fehlt.map((k) => teilname(k, j)).join(', ')}`;
    if (FAHRT.includes(pid) && j.raus.length) return 'Dafür muss das Auto zusammengebaut sein.';
    if (LAUF.includes(pid)) {
      if (j.raus.some((k) => !/^(rad|reifen|fahrwerk)\./.test(k) && k !== 'motor.abdeckung')) return 'Dafür muss der Motor zusammengebaut sein.';
      if (Object.keys(j.leer).length && pid !== 'obd') return 'Erst Flüssigkeiten auffüllen.';
    }
    if (platzVon(j) < 0) return 'Hol das Auto zuerst in die Werkstatt.';
    if (j.helfer) return `${LEUTE[j.helfer.id].name} arbeitet gerade daran.`;
    return '';
  }
  function pruefe(pid, j) {
    const f = fehler(j), ab = geloest(j) ? undefined : f.b[pid];
    let t = ab !== undefined ? text(ab, j) : text(PROBEN[pid].ok, j);
    if (geloest(j)) t = pid === 'reifendruck' ? 'Alle vier 2,3 bar.' : t;
    if (pid === 'klimamenge') j.leer.klima = true;
    j.tests[pid] = { t, tag: G.tag, neu: geloest(j) }; save(); return t;
  }
  const TIEF = /^(kopf\.kopf|zahn\.wapu|abgas\.oelleitung|kupplung\.scheibe|automatik\.lamellen|kuehl\.thermostat|abgas\.kat|motor\.kerze.|motor\.duese.|riemen\.lima|abgas\.turbo|kopf\.deckel|kette\.kette|motor\.unterdruck|motor\.spule.|oel\.filter|automatik\.filter|kupplung\.anlasser|strom\.birne|motor\.kwsensor|oel\.wanne)$/;
  function ansehen(key, j) {
    if (TIEF.test(key) && !istRaus(key, j)) return 'Eingebaut sieht man nicht genug. Bau es aus und dreh es um.';
    let t = j.blick[key];
    if (!t) { const f = fehler(j), h = Object.keys(f.t).find((k) => res(k, j) === key); t = h && !j.done.includes(key) ? text(f.t[h], j) : pick(['Unauffällig. Normale Gebrauchsspuren.', 'Sieht gesund aus.', 'Kein Befund. Das hält noch.']); j.blick[key] = t; save(); }
    return t;
  }

  // ---------- Teile-Shop ----------
  const hash = (s) => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h ^= h >>> 13; return ((h >>> 0) % 1000) / 1000; }; };
  function passung(key, j) {
    const p = teil(key), id = p.id.replace(/\d$/, ''), c = auto(j);
    if (p.fit === 'fin') { const n = j.fin > j.finGrenze ? 1 : 0; return { art: 'Fahrgestellnummer', richtig: n, txt: [`bis FIN …${j.finGrenze}`, `ab FIN …${j.finGrenze + 1}`], bekannt: true }; }
    if (p.fit === 'code') return { art: 'Motorkennbuchstabe', richtig: j.code, txt: CODES[c.id].map((x) => `für Motor ${x}`), bekannt: true };
    if (p.fit === 'bau') { const g = j.bauGrenze, g2 = `${String(g).padStart(2, '0')}/${j.jahr}`; return { art: 'Baumonat', richtig: j.bau > g ? 1 : 0, txt: [`bis Bau ${g2}`, `ab Bau ${String(g + 1).padStart(2, '0')}/${j.jahr}`], bekannt: true }; }
    const grup = { belag: 'scheibe', halter: 'scheibe', felge: 'reifen' }[id] || id;
    if (j.mass[grup] === undefined) j.mass[grup] = rnd(2);
    if (id === 'birne' || id === 'stecker') j.mass[grup] = 0;
    return { art: 'Maß', richtig: j.mass[grup], txt: MASS[id] || ['Ausführung A', 'Ausführung B'], bekannt: !!j.massBekannt[grup], grup };
  }
  function messen(key, j) { const p = passung(key, j); j.massBekannt[p.grup] = true; save(); }
  const HAUS = ['Rheinwerk', 'Kolbinger', 'Bremtec', 'Hansa Parts', 'Donauflex'], RAMSCH = ['AutoPowr24', 'TeilXpress', 'MEGA-CAR-DEAL', 'xParts_Outlet'];
  const LOB = ['„Passt fast.“', '„Billig, hält oder auch nicht.“', '„Loch musste ich selbst bohren.“', '„Riecht komisch, funktioniert aber.“'];
  function angebote(key, j) {
    const p = teil(key), c = auto(j), r = hash(`${j.id}|${key}`), f = passung(key, j), us = c.herkunft === 'us', jp = c.herkunft === 'jp';
    const basis = p.preis * (c.teuer || 1) * (us ? 1.15 : 1) * (.94 + r() * .12);
    const eins = r() < .28 ? 1 - f.richtig : f.richtig, zwei = eins !== f.richtig ? f.richtig : r() < .4 ? 1 - f.richtig : f.richtig;
    const L = us ? [6 + Math.floor(r() * 3), 5 + Math.floor(r() * 3), 8 + Math.floor(r() * 4)] : jp ? [4, 2, 6] : [2, 1, 3 + Math.floor(r() * 3)];
    const o = [
      { art: 'oe', shop: `Original ${c.marke}`, v: eins, preis: basis * 1.8, tage: L[0], q: .995, text: `Originalteil. ${f.txt[eins]}.` },
      { art: 'marke', shop: HAUS[Math.floor(r() * 5)], v: zwei, preis: basis, tage: p.lager && !us && !jp ? 0 : L[1], q: .97, text: `Marken-Nachbau. ${f.txt[zwei]}.` },
      { art: 'billig', shop: RAMSCH[Math.floor(r() * 4)], v: r() < .62 ? f.richtig : 1 - f.richtig, preis: basis * .46, tage: L[2], q: .7, text: `Passend für ${c.marke} ${c.name.split(' ')[0]}*. *Alle Angaben ohne Gewähr.`, lob: LOB[Math.floor(r() * 4)] },
    ];
    if (p.fit && r() < .45 && zwei === eins) o.splice(2, 0, { art: 'marke', shop: HAUS[Math.floor(r() * 5)], v: 1 - zwei, preis: basis * .9, tage: L[1], q: .97, text: `Marken-Nachbau. ${f.txt[1 - zwei]}.` });
    const express = us ? { tage: 3, preis: Math.max(65, basis * .35) } : { tage: 1, preis: 16 };
    o.forEach((x, i) => { x.id = i; x.preis = Math.max(1, Math.round(x.preis)); x.passt = x.v === f.richtig; if (x.art !== 'billig' && x.tage > express.tage) x.express = { tage: express.tage, preis: Math.round(express.preis) }; });
    return r() < .5 ? o : [o[o.length - 1], ...o.slice(0, -1)];
  }
  const liefertag = (d) => { let t = G.tag + d; if (tagname(t) === 'So') t++; return t; };
  function bestellen(key, j, o, express) {
    const preis = o.preis + (express ? o.express.preis : 0), d = express ? o.express.tage : o.tage;
    if (G.geld - preis < -1500) { meld('Der Dispo ist ausgereizt.', 'warn'); return false; }
    const b = { id: G.nr++, key, job: j.id, name: `${teilname(key, j)} (${auto(j).name})`, art: o.art, q: o.q, passt: o.passt, preis: o.preis, tag: liefertag(d), zeit: d ? AUF + 30 + rnd(150) : Math.min(ZU, G.zeit + 110), shop: o.shop };
    if (!d && G.zeit + 110 > ZU) { b.tag = liefertag(1); b.zeit = AUF; }
    G.geld -= preis; j.kosten += preis; G.bestell.push(b);
    if (!j.informiert || b.tag > j.frist - 1) { j.informiert = true; j.frist = Math.max(j.frist, b.tag + 2); }
    save(); return b;
  }
  function zurueck(b) {
    const w = b.art === 'billig' ? 0 : Math.round(b.preis * .8); G.geld += w; const j = G.jobs[b.job]; if (j) j.kosten -= w;
    G.bestell = G.bestell.filter((x) => x !== b); save(); return w;
  }
  const kaufStoff = (id) => { const s = STOFFE[id]; if (G.geld - s.preis < -1500) return false; G.geld -= s.preis; G.stoff[id] = (G.stoff[id] || 0) + s.gebinde; save(); return true; };
  const nimmStoff = (id, n) => { if ((G.stoff[id] || 0) < n - .001) return false; G.stoff[id] = Math.round((G.stoff[id] - n) * 100) / 100; save(); return true; };

  // ---------- Abschluss ----------
  function probefahrt(j) {
    if (KLAGEN[j.klage].lack) { const r = Lack.kontrolle(j); if (r.ok) j.probe = true; save(); return r; }
    if (Object.keys(j.leer).length) return { ok: false, text: 'Ohne aufgefüllte Flüssigkeiten fährt hier gar nichts.' };
    if (j.steuern === false) return { ok: false, text: 'Der Motor läuft wie ein Sack Nüsse: Die Steuerzeiten stimmen nicht. Riemen oder Kette noch einmal runter.' };
    if (j.spurAuf) return { ok: false, text: 'Das Lenkrad steht schief, und er läuft nicht geradeaus. Nach Arbeiten an Spurstange, Querlenker oder Federbein gehört die Spur eingestellt.' };
    const los = Object.entries(j.fest).find(([, v]) => v === 'lose');
    if (los) return { ok: false, text: `Es klackert. ${teilname(los[0], j)} ist nicht fest genug. Zieh nach.`, lose: los[0] };
    const roh = Object.keys(j.lack || {}).find((k) => Lack.roh(k, j)); if (roh) return { ok: false, text: `${teilname(roh, j)} ist noch nicht fertig lackiert.` };
    if (geloest(j) || halb(j)) { j.probe = true; save(); return { ok: true, text: geloest(j) ? 'Läuft, wie er soll. Das Problem ist weg.' : text(fehler(j).halfText || '', j).split('. ')[0] + '.' }; }
    return { ok: false, text: `„${KLAGEN[j.klage].kurz}“ ist noch da. Du hast die Ursache noch nicht.` };
  }
  function rechnung(j) {
    const f = fehler(j), satz = STUFEN[stufe()].satz, k = KLAGEN[j.klage], gehen = f.fix.filter((s) => s.every((x) => j.done.includes(res(x, j)))), set = (f.lack ? gehen.sort((a, b) => b.length - a.length) : gehen)[0] || f.half || [];
    const noetig = set.map((x) => res(x, j)).filter((x) => !/^[a-z]:/.test(x)), farbig = set.some((x) => x.startsWith('l:')), makel = Lack.maengel(j);
    let teileE = 0; noetig.forEach((x) => { if (j.neu[x]) teileE += j.neu[x].preis; });
    const extra = Object.keys(j.neu).filter((x) => !noetig.includes(x) && !(f.half || []).includes(x));
    const spaet = Math.max(0, G.tag - j.frist), kosten = Object.values(j.fuell).reduce((a, x) => a + x.wert, 0);
    const r = { zeilen: [], extra, spaet };
    if (j.gratis) { r.summe = 0; r.zeilen.push(['Reklamation, geht auf dich', 0]); } else {
      r.zeilen.push(['Diagnose', 30 + k.lvl * 10], [`Arbeit, ${zahl(f.std)} ${f.std === 1 ? 'Stunde' : 'Stunden'} zu ${satz} €`, Math.round(f.std * satz)]);
      if (teileE) r.zeilen.push(['Teile mit Aufschlag', Math.round(teileE * 1.35)]);
      if (kosten) r.zeilen.push(['Flüssigkeiten', Math.round(kosten * 1.4)]);
      if (j.lackmat && farbig) r.zeilen.push(['Lack und Material', Math.round(j.lackmat * 1.4)]); else if (j.lackmat > 40) r.umsonst = 1;
      if (j.spurOk && (f.vermessen || noetig.some((x) => /^fahrwerk\.(spur|querlenker|federbein)$/.test(x)))) r.zeilen.push(['Achse vermessen und einstellen', 79]);
      let s = r.zeilen.reduce((a, z) => a + z[1], 0);
      if (spaet) { const a = -Math.round(s * Math.min(.4, spaet * .1)); r.zeilen.push([`${spaet} ${spaet === 1 ? 'Tag' : 'Tage'} zu spät`, a]); s += a; }
      r.summe = s;
    }
    r.sterne = Math.max(1, Math.min(5, Math.round((5 - spaet * .7 - j.mangel.length * .6 - makel.length * .5) * 2) / 2)); r.makel = makel;
    if (r.sterne >= 5 && !j.gratis) { const t = Math.round(r.summe * (deko('kaffee') ? .08 : .04)); if (t) { r.zeilen.push(['Trinkgeld', t]); r.summe += t; } }
    r.xp = j.gratis ? 4 : Math.round((8 + 9 * (f.lvl || k.lvl)) * r.sterne / 5) + (extra.length ? 0 : 5) + Math.min(5, Math.floor((j.sauber || 0) / 3));
    return r;
  }
  function uebergabe(j) {
    const r = rechnung(j), vor = stufe(); G.geld += r.summe; G.xp += r.xp; stern(r.sterne); G.fertig++;
    const ganz = geloest(j); r.neu = !G.gelernt.includes(j.fehler) && ganz; if (r.neu) G.gelernt.push(j.fehler);
    r.stufe = stufe() > vor ? STUFEN[stufe()] : null; r.ganz = ganz;
    // Kommt er wieder?
    const kommt = (fid, txt, d, mehr) => { const a = anfrage(fid, j.car, { kunde: j.kunde, farbe: j.farbe, jahr: j.jahr, km: j.km + 400 + rnd(900), fin: j.fin, finGrenze: j.finGrenze, code: j.code, bau: j.bau, bauGrenze: j.bauGrenze, mass: j.mass, massBekannt: j.massBekannt, n: j.n, m: j.m, k: j.k, gratis: true, sagt: txt, ...mehr }); G.rueck.push({ tag: G.tag + d, a }); }, folge = Lack.folgen(j);
    const billig = Object.entries(j.neu).find(([k, v]) => Math.random() > v.q && fehler(j).fix.flat().map((x) => res(x, j)).includes(k));
    const falsch = Object.entries(j.fuell).find(([art, x]) => x.stoff !== richtig(auto(j), art));
    if (ganz && folge) kommt(folge[0], folge[1], folge[2] + rnd(4), { k: folge[3] });
    else if (!ganz) kommt(j.fehler, `Sie haben das doch repariert! ${text(fehler(j).halfText, j)}`, 4 + rnd(3));
    else if (falsch) {
      const [art, x] = falsch, soll = STOFFE[richtig(auto(j), art)].name;
      const fid = art === 'atf' ? 'falschesatf' : art === 'kuehl' && KLAGEN.heiss.nur(auto(j)) ? 'kuehler' : auto(j).sprit !== 'E' ? 'oelwechsel' : null;
      if (fid) kommt(fid, `Mein Motorsport-Cousin hat reingeschaut: Da ist ${STOFFE[x.stoff].name} drin. Da gehört ${soll} rein!`, 5 + rnd(4));
    } else if (j.fuell.kuehl && (j.fuell.kuehl.fehl === 'duenn' || (j.fuell.kuehl.hart && chance(.35))) && KLAGEN.heiss.nur(auto(j))) kommt('kuehler', j.fuell.kuehl.hart ? 'Er wird schon wieder heiß. Mein Neffe sagt, der Kühler ist voller Kalk. War das Leitungswasser?' : 'Nach der ersten kalten Nacht war das Kühlwasser Eisbrei. Jetzt wird er heiß.', 6 + rnd(5));
    else if (billig && teil(billig[0]).lack === 'stahl') kommt(j.fehler, `${teilname(billig[0], j)} rostet schon wieder, dabei war das Teil doch neu! War das so ein Billigding?`, 7 + rnd(6));
    else if (billig) kommt(j.fehler, `Das neue Teil (${teilname(billig[0], j)}) ist schon wieder hin. War das so ein Billigding?`, 5 + rnd(6));
    delete G.jobs[j.id]; G.plaetze.forEach((p) => { if (p.job === j.id) p.job = null; }); G.hofJobs = G.hofJobs.filter((x) => x !== j.id);
    // Übrige Teile gehen zum halben Preis weg
    G.bestell.filter((b) => b.job === j.id).forEach((b) => { G.geld += b.art === 'billig' ? 0 : Math.round(b.preis * .6); }); G.bestell = G.bestell.filter((b) => b.job !== j.id);
    G.einfuehrung = false; save(); return r;
  }
  function abbrechen(j) {
    stern(1.5); delete G.jobs[j.id]; G.plaetze.forEach((p) => { if (p.job === j.id) p.job = null; }); G.hofJobs = G.hofJobs.filter((x) => x !== j.id);
    G.bestell.filter((b) => b.job === j.id).forEach((b) => { G.geld += b.art === 'billig' ? 0 : Math.round(b.preis * .6); }); G.bestell = G.bestell.filter((b) => b.job !== j.id); G.einfuehrung = false; save();
  }
  /** Warum dieses Auto gerade nicht vom Fleck kommt, oder '' */
  const steht = (j) => (j.raus.length ? 'ist zerlegt und rollt nicht' : j.helfer ? `gehört gerade ${LEUTE[j.helfer.id].name}` : '');
  /** Minuten fürs Umparken. Was nicht anspringt, wird geschoben. */
  const parkzeit = (...js) => (js.length > 1 ? 10 : 6) * (js.some((j) => j.klage === 'startetnicht' && !geloest(j)) ? 2 : 1);
  /** Zwei Autos tauschen ihre Plätze, auch wenn Werkstatt und Hof voll sind */
  function platztausch(a, b) {
    const x = [a, b].find(steht); if (x) return meld(`${auto(x).name} ${steht(x)}.`, 'warn');
    const pa = platzVon(a), pb = platzVon(b);
    if (pa >= 0) G.plaetze[pa].job = b.id; if (pb >= 0) G.plaetze[pb].job = a.id;
    G.hofJobs = G.hofJobs.map((id) => (id === a.id ? b.id : id === b.id ? a.id : id));
    weiter(parkzeit(a, b)); return true;
  }
  function schieben(j, ziel) { // ziel: Platznummer oder 'hof'
    if (steht(j)) return meld(`${auto(j).name} ${steht(j)}.`, 'warn');
    if (ziel === 'hof') { if (G.hofJobs.length >= G.hof) return meld('Der Hof ist voll.', 'warn'); G.plaetze[platzVon(j)].job = null; G.hofJobs.push(j.id); } else {
      if (G.plaetze[ziel].job) return; const p = platzVon(j); if (p >= 0) G.plaetze[p].job = null; G.hofJobs = G.hofJobs.filter((x) => x !== j.id); G.plaetze[ziel].job = j.id;
    }
    weiter(parkzeit(j)); return true;
  }
  const horst = (j) => {
    j.horst = (j.horst || 0) + 1; const f = fehler(j), kost = [12, 25, 45][Math.min(j.horst, 3) - 1]; G.geld -= kost; save();
    const p = PROBEN[f.key], fix = f.fix[0].map((x) => { const k = res(x, j); const n = teilname(k.replace(/^[a-z]:/, ''), j); return k.startsWith('c:') ? `${n}: ${teil(k.slice(2)).tun.label.toLowerCase()}` : k.startsWith('l:') ? `${n} lackieren` : k.startsWith('p:') ? `${n}: ${f.lack['{k}'].eisen ? 'kneten' : 'polieren'}, sonst nichts` : k.startsWith('d:') ? `${n}: nur ausbeulen, ganz ohne Farbe` : f.fix[0].includes(`l:${x}`) ? `${n} neu bestellen` : n; }).join(f.lack ? ', dann ' : ' und ');
    return { kost, text: j.horst === 1 ? `Hast du schon „${text(p.name, j)}“ gemacht? Das trennt hier die Spreu vom Weizen. Und dann ins Buch schauen, was normal wäre.` : j.horst === 2 ? (f.b[f.key] ? `Bei der Prüfung „${text(p.name, j)}“ wette ich, da steht: „${text(f.b[f.key], j)}“ Denk nach, was nur das erklärt.` : 'Mess ruhig alles, aber hier geht es um Wartung. Was gleich alt ist, kommt gemeinsam raus.') : `Na gut, bevor du mir das ganze Auto zerlegst: ${fix}.` };
  };

  window.Spiel = { get G() { return G; }, neu, load, save, KEY, AUF, ZU, stufe, lvl, hat, deko, ruf, auto, fehler, res, text, tagname, uhr, annehmen, ablehnen, frei, platzVon, arbeite, weiter, feierabend, naechstes, miete, loehne, sperre, davor, schrauben, nm, teilname, dauer, rostet, raus, vorrat, rein, tausch, lackOffen, alleEin, reinDauer, reinZeit, helfen, helferFuer, tun, geloest, halb, hindernis, pruefe, ansehen, passung, messen, angebote, bestellen, liefertag, zurueck, kaufStoff, nimmStoff, probefahrt, rechnung, uebergabe, abbrechen, schieben, steht, parkzeit, platztausch, horst, istRaus, codes: CODES, anfrage, onMeld: (f) => horch.push(f), meld };
})();
