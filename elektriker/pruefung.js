/* Die Abnahme: Der Prüfer schaltet jeden Schalter, steckt jedes Gerät an und misst nach, alles an einer Kopie der Anlage.
   Pruefung.alles(S) liefert { m: [{ id, ort, wert, laie }], n } mit n = Zahl der Prüfungen.
   laie ist das, was auch der Kunde merkt. Fehlt es, sieht man den Mangel nur mit dem Messgerät. */
(() => {
  const { ruhe, rechne, ohm, kopie, LOSE } = Netz;
  const z = (x, n = 1) => x.toFixed(n).replace('.', ',');
  const megaohm = (r) => (r >= 1e6 ? `${z(r / 1e6)} MΩ` : r >= 1000 ? `${z(r / 1000)} kΩ` : `${z(r, r < 10 ? 2 : 0)} Ω`);

  const strom = (I) => (I < 1 ? `${z(I * 1000, 0)} mA` : `${z(I, 0)} A`);

  /** Art, Überschrift und Erklärung jedes Mangels. */
  const MANGEL = {
    fi: ['FI löst aus', 'Ein FI vergleicht den Strom, der hinfließt, mit dem, der zurückkommt. Fehlen etwa 20 mA, nimmt der Rest einen anderen Weg, meist über den Schutzleiter zur Erde. Oder der Neutralleiter gehört zu einem anderen FI.'],
    ls: ['Leitungsschutzschalter löst aus', 'Ein Kurzschluss löst sofort magnetisch aus, eine Überlast nach einiger Zeit durch Wärme.'],
    dunkel: ['Licht geht gar nicht', 'Eine Lampe braucht Außenleiter und Neutralleiter. Misst man nur gegen den Schutzleiter, merkt man einen fehlenden Neutralleiter nicht.'],
    dauer: ['Licht lässt sich nicht ausschalten', 'Der Lampendraht hängt am Dauerstrom statt am geschalteten Ausgang.'],
    logik: ['Die Schalter arbeiten falsch zusammen', 'Jeder Schalter muss das Licht aus jeder Stellung umschalten können. Klappt das nur manchmal, liegt eine Ader auf der falschen Klemme oder eine Korrespondierende ist unterbrochen.'],
    glimmt: ['LED glimmt im ausgeschalteten Zustand', 'Liegt am Lampendraht noch der Außenleiter oder läuft er lange neben einer spannungsführenden Ader, fließen winzige Ströme. Einer LED genügt das.'],
    nschalt: ['Der Schalter unterbricht den Neutralleiter', 'Das Licht geht aus, aber die Fassung steht weiter unter Spannung. Wer dann die Lampe wechselt, bekommt eine gewischt. Geschaltet wird immer der Außenleiter.'],
    tot: ['Steckdose ohne Spannung', 'Zwischen L und N müssen 230 V anliegen.'],
    falschu: ['Falsche Spannung', 'Erlaubt sind 207 bis 253 V.'],
    pe: ['Schutzleiter fehlt', 'Man merkt es nicht, bis ein Gerät defekt wird: Dann steht sein Gehäuse unter Spannung und kein Strom fließt zur Erde ab. Zum Verteiler darf der Schutzleiter höchstens etwa 1 Ω haben.'],
    peu: ['Schutzleiter unter Spannung', 'Lebensgefahr. Das Gehäuse steht unter Spannung, sobald jemand hingreift, fließt der Strom durch ihn.'],
    last: ['Unter Last bricht die Spannung ein', 'Im Leerlauf ist alles in Ordnung, weil ohne Strom kein Spannungsfall entsteht. Erst unter Last zeigt sich der schlechte Übergang. Dort wird es heiß.'],
    platte: ['Kochplatte bekommt nicht 230 V', 'Fehlt der Neutralleiter am Herd, hängen zwei Platten hintereinander an 400 V. Allein geht keine, zu zweit gehen sie halbwegs.'],
    laedt: ['Wallbox lädt nicht mit allen drei Phasen', '11 kW gibt es nur mit drei Außenleitern zu je 16 A.'],
    steht: ['Motor läuft nicht an', 'Der Schütz zieht nur an, wenn der Steuerkreis über Stopp, Start und Spule geschlossen ist.'],
    haelt: ['Motor läuft nur, solange man Start drückt', 'Die Selbsthaltung fehlt: Der Hilfskontakt 13/14 muss den Starttaster überbrücken, sobald der Schütz angezogen hat.'],
    links: ['Motor läuft verkehrt herum', 'Zwei beliebige Außenleiter tauschen dreht das Drehfeld um.'],
    brummt: ['Motor brummt auf zwei Phasen', 'Mit nur zwei Außenleitern entsteht kein Drehfeld. Der Motor zieht hohen Strom und verbrennt.'],
    stopp: ['Stopp hält den Motor nicht an', 'Der Austaster muss den Steuerkreis samt Selbsthaltung unterbrechen.'],
    kaputt: ['Gerät ist durchgebrannt', 'Zu viel Spannung hat die Elektronik zerstört.'],
    ableit: ['Gerät leitet Strom zum Schutzleiter ab', 'Mehr als 3,5 mA sind für ein einzelnes Gerät zu viel. Solange der Schutzleiter gut ist, merkt man nichts, der FI zählt den Strom aber mit.'],
    fitot: ['FI löst bei 30 mA nicht aus', 'Der FI ist der letzte Schutz für Menschen. Darum gehört mindestens alle sechs Monate die Prüftaste gedrückt, im Stall jeden Monat, und bei jeder Prüfung gemessen.'],
    fizart: ['FI löst zu früh aus', 'Ein 30-mA-FI darf erst über 15 mA auslösen.'],
    iso: ['Isolationsfehler', 'Zwischen spannungsführenden Adern und Schutzleiter muss es mindestens 1 MΩ sein, gemessen mit 500 V Gleichspannung und ausgesteckten Geräten.'],
    warm: ['Klemme mit schlechtem Kontakt', 'An jedem Zehntelohm entsteht unter Last Wärme, die Leistung wächst mit dem Quadrat des Stroms. So entstehen Brände.'],
    blank: ['Zu weit abisoliert', 'Vor der Klemme schaut blankes Kupfer heraus. Eine Berührung genügt.'],
    dick: ['Absicherung zu groß für die Leitung', 'Der Automat schützt die Leitung, nicht das Gerät. 1,5 mm² verträgt höchstens 16 A, 2,5 mm² höchstens 20 A, in gedämmten Wänden noch weniger.'],
    schalt: ['Absicherung zu groß für den Schalter', 'Lichtschalter und Taster sind meist für 10 A gebaut. In Österreich darf ihr Stromkreis dann auch nur mit höchstens 10 A abgesichert sein, selbst wenn die Leitung mehr verträgt.'],
    farbe: ['Schutzleiterfarbe unter Spannung', 'Grün-gelb ist nur für den Schutzleiter da, ohne Ausnahme. Der Nächste verlässt sich darauf.'],
    lose: ['Offene Ader unter Spannung', 'Jedes Aderende gehört in eine Klemme, auch wenn es gerade nicht gebraucht wird.'],
    erder: ['Erdungswiderstand zu hoch', 'Im TT-Netz fließt der Fehlerstrom nur über den eigenen Erder zurück. Rechnerisch genügen bei einem 30-mA-FI rund 1.670 Ω (50 V durch 30 mA), aber trockener Boden und Rost treiben den Wert hoch. Dieses Spiel verlangt darum höchstens 100 Ω.'],
  };

  /** Helligkeit einer Lampe von 0 bis 1 (über 1 bei Überspannung). LEDs glimmen schon bei einem halben Milliampere. */
  function licht(b, st, sim) {
    if (st.d.tot) return 0;
    const u = sim.U(`${b.id}:L`, `${b.id}:N`), I = sim.I(`${b.id}.last`);
    if (u < 60) return I > 1.5e-4 && b.P < 30 ? 0.06 : 0;
    return Math.min(1.5, (u / 230) ** 2);
  }

  function grundstellung(S) {
    const T = kopie(S), A = Anlagen[S.anl];
    A.boxen.forEach((b) => {
      const st = T.b[b.id];
      if (b.art === 'uv') b.geraete.forEach((g) => { st[g.id] = g.art === 'FI' || g.art === 'LS' ? 1 : st[g.id]; });
      ['a', 'b', 'p', 'p0', 'p1', 'p2', 'p3', 'mel'].forEach((q) => { if (q in st) st[q] = 0; });
      if (b.art === 'steck') { st.stk = 1; st.an = 0; }
      if (b.art === 'wallbox') st.an = 0;
    });
    return T;
  }

  function alles(S) {
    const A = Anlagen[S.anl], uv = A.box.UV, m = [];
    let n = 0;
    const name = (id) => A.box[id].name;
    const pr = (ok, id, ort, wert, laie) => { n++; if (!ok && !m.some((x) => x.id === id && x.ort === ort)) m.push({ id, ort, wert: wert || '', laie: laie || '' }); return ok; };
    const lsName = (id) => { const g = uv.geraete.find((x) => x.id === id); return g.fuer || g.id; };
    const G = grundstellung(S);
    const start = ruhe(G), leer = rechne(G, { ohneC: true });
    const aus = start.meld.filter((x) => x.t === 'FI' || x.t === 'LS');
    aus.forEach((x) => pr(false, x.t === 'FI' ? 'fi' : 'ls', x.t === 'FI' ? x.id : `${x.id} ${lsName(x.id)}`, x.t === 'FI' ? `${strom(x.wert)}, obwohl alles ausgeschaltet ist` : `${z(x.wert, 0)} A, obwohl alles ausgeschaltet ist`, x.t === 'FI' ? `Der ${x.id} fliegt sofort wieder, auch wenn nichts eingeschaltet ist.` : `Der Automat ${x.id} (${lsName(x.id)}) fliegt sofort wieder.`));
    if (!aus.length) n += uv.geraete.length;
    const ausgeloest = (sim, was) => {
      const e = sim.meld.find((x) => x.t === 'FI' || x.t === 'LS');
      if (!e) return false;
      const w = e.t === 'FI' ? `${strom(e.wert)} Fehlerstrom` : `${z(e.wert, 0)} A`;
      pr(false, e.t === 'FI' ? 'fi' : 'ls', e.t === 'FI' ? e.id : `${e.id} ${lsName(e.id)}`, `${w}, ${was}`, `Der ${e.id} fliegt, ${was}.`);
      return true;
    };
    const rauch = (sim) => sim.meld.filter((x) => x.t === 'rauch').forEach((x) => pr(false, 'kaputt', x.n, 'über 285 V', `${x.n}: Es riecht verbrannt.`));

    // Licht
    (A.soll.licht || []).forEach((L) => {
      const lamp = L.l.map((id) => A.box[id]);
      const zeig = (T) => { const s = ruhe(T); return { s, h: lamp.map((b) => licht(b, T.b[b.id], s)) }; };
      const urteil = (muster, was) => lamp.forEach((b, j) => {
        const an = muster.map((q) => q.h[j] > 0.5);
        if (!pr(an.some(Boolean), 'dunkel', b.name, '', `${b.name}: bleibt dunkel, egal was man schaltet.`)) return;
        if (!pr(!an.every(Boolean), 'dauer', b.name, '', `${b.name}: brennt immer.`)) return;
        if (!pr(muster.every((q, i) => muster.every((r, k) => !q.nach(k, i) || an[i] !== an[k])), 'logik', b.name, was, `${b.name}: reagiert nicht auf jeden Schalter, oft muss man zu einem anderen laufen.`)) return;
        const off = muster[an.indexOf(false)];
        pr(muster.every((q, i) => !an[i] || q.h[j] > 0.82), 'last', b.name, '', `${b.name}: leuchtet zu schwach.`);
        pr(!(off.h[j] > 0), 'glimmt', b.name, '', `${b.name}: glimmt weiter, wenn ausgeschaltet ist.`);
        const c = rechne(off.T, { ohneC: true }), v = c.U(`${b.id}:L`);
        pr(v < 60, 'nschalt', b.name, `${z(v, 0)} V an der ausgeschalteten Lampe`);
      });
      if (L.s) {
        const mu = [];
        for (let c = 0; c < 1 << L.s.length; c++) {
          const T = kopie(G);
          L.s.forEach(([b, q], i) => { T.b[b][q] = c >> i & 1; });
          const e = zeig(T);
          ausgeloest(e.s, 'wenn man Licht macht');
          mu.push({ ...e, T, nach: (k, i) => { const d = k ^ i; return d > 0 && (d & (d - 1)) === 0; } });
        }
        urteil(mu, 'nicht in jeder Stellung');
      } else if (L.t) {
        const T = kopie(G), mu = [{ ...zeig(T), T: kopie(T) }];
        for (const t of [...L.t, ...L.t]) {
          T.b[t].p = 1;
          const s = ruhe(T);
          ausgeloest(s, `wenn man den ${name(t)} drückt`);
          T.b[t].p = 0;
          mu.push({ ...zeig(T), T: kopie(T) });
        }
        mu.forEach((q) => { q.nach = (k, i) => k === i + 1; });
        urteil(mu, 'nicht bei jedem Tastendruck');
      } else {
        const mu = [0, 1].map((x) => { const T = kopie(G); T.b[L.bm].mel = x; const e = zeig(T); ausgeloest(e.s, 'wenn der Bewegungsmelder schaltet'); return { ...e, T, nach: (k, i) => k !== i }; });
        urteil(mu, '');
      }
    });

    // Steckdosen und Geräte
    A.boxen.filter((b) => b.art === 'steck').forEach((b) => {
      const id = b.id, u = leer.U(`${id}:L`, `${id}:N`), gd = S.b[id].gd;
      if (gd.koerper && !A.alt) pr(230 / gd.koerper < 0.0035, 'ableit', b.g.n, `${z(230000 / gd.koerper, 0)} mA über den Schutzleiter`);
      if (!aus.length) {
        if (!pr(u > 60, 'tot', b.name, `${z(u, 0)} V`, `${b.name}: nichts geht, was man ansteckt.`)) return;
        pr(u > 207 && u < 253, 'falschu', b.name, `${z(u, 0)} V`, `${b.name}: Geräte laufen komisch.`);
        const T = kopie(G);
        T.b[id].an = 1;
        const s = ruhe(T);
        rauch(s);
        if (!ausgeloest(s, `sobald ${b.g.d} läuft`)) {
          const v = s.U(`${id}:L`, `${id}:N`);
          if (S.b[id].gd.vorher) n++;
          else if (T.b[id].gd.tot) pr(false, 'kaputt', b.g.n, '', `${b.g.n}: geht nicht mehr.`);
          else pr(v > 207 && v < 253, v > 253 ? 'falschu' : 'last', b.name, `${z(v, 0)} V, wenn ${b.g.d} läuft`, `${b.g.n}: läuft schwach, das Licht wird dabei dunkler.`);
        }
      }
    });
    if (A.soll.herd && !aus.length) [1, 2, 3].forEach((i) => {
      const T = kopie(G);
      T.b.HD[`p${i}`] = 1;
      const s = ruhe(T);
      if (!ausgeloest(s, `wenn Platte ${i} heizt`)) { const v = s.U(`HD:L${i}`, 'HD:N'); pr(v > 207 && v < 253, 'platte', 'Herdanschluss', `Platte ${i}: ${z(v, 0)} V`, 'Der Herd heizt nicht richtig, manche Platten bleiben kalt.'); }
    });
    if (A.soll.herd && !aus.length) { const T = kopie(G); T.b.HD.p1 = T.b.HD.p2 = T.b.HD.p3 = 1; ausgeloest(ruhe(T), 'wenn alle Platten heizen'); n++; }
    if (A.soll.wallbox && !aus.length) {
      const T = kopie(G);
      T.b.WB.an = 1;
      const s = ruhe(T);
      if (!ausgeloest(s, 'wenn das Auto lädt')) { const I = [1, 2, 3].map((i) => s.I(`WB.p${i}`)); pr(Math.min(...I) > 14.4, 'laedt', 'Wallbox', I.map((i) => `${z(i)} A`).join(', '), 'Das Auto lädt viel zu langsam.'); }
    }
    if (A.soll.motor && !aus.length) {
      const T = kopie(G), ph = (s) => ['U', 'V', 'W'].map((p) => s.I(`M1.${p}`)), M = A.box.M1;
      T.b.TK.p1 = 1;
      let s = ruhe(T);
      const lief = ph(s), r = TEILE.motor.dreht(M, s);
      if (!ausgeloest(s, 'wenn man Start drückt') && pr(Math.max(...lief) > 0.3, 'steht', M.name, '', 'Beim Drücken auf Start passiert nichts.')) {
        if (pr(r !== 0, 'brummt', M.name, lief.map((i) => `${z(i)} A`).join(', '), 'Der Motor brummt nur und wird heiß.')) pr(r > 0, 'links', M.name, 'Drehfeld links', 'Die Absaugung bläst, statt zu saugen.');
        T.b.TK.p1 = 0;
        s = ruhe(T);
        if (pr(Math.max(...ph(s)) > 0.3, 'haelt', M.name, '', 'Der Motor läuft nur, solange man den Finger auf Start hat.')) { T.b.TK.p0 = 1; s = ruhe(T); T.b.TK.p0 = 0; s = ruhe(T); pr(Math.max(...ph(s)) < 0.3, 'stopp', M.name, '', 'Stopp hält den Motor nicht an.'); }
      }
    }
    if (A.alle && !aus.length) { const T = kopie(G); A.boxen.forEach((b) => { if (b.art === 'steck') T.b[b.id].an = 1; }); ausgeloest(ruhe(T), 'wenn alle gleichzeitig arbeiten'); n++; }

    // Schutzmaßnahmen, jetzt mit dem Messgerät
    const an = kopie(G);
    A.boxen.forEach((b) => { const st = an.b[b.id]; if (['aus', 'serie', 'wechsel', 'kreuz'].includes(b.art)) { st.a = 1; st.b = 1; } if (b.art === 'steck') st.an = 1; if (b.art === 'bm') st.mel = 1; });
    ruhe(an);
    A.boxen.forEach((b) => { if (b.art === 'uv') b.geraete.forEach((g) => { if (g.art === 'FI' || g.art === 'LS') an.b[b.id][g.id] = 1; }); });
    const live = aus.some((x) => x.t === 'LS') ? [leer] : [leer, rechne(an, { ohneC: true })], volt = (kn) => Math.max(...live.map((s) => s.U(kn)));
    A.boxen.filter((b) => ['steck', 'lampe', 'herd', 'wallbox', 'motor', 'bm'].includes(b.art)).forEach((b) => {
      const v = volt(`${b.id}:PE`);
      if (!pr(v < 50, 'peu', b.name, `${z(v, 0)} V gegen Erde`, `${b.name}: Man bekommt eine gewischt.`) || A.alt) return;
      const r = ohm(G, `${b.id}:PE`, 'UV:PE');
      pr(r < 1, 'pe', b.name, r > 1e6 ? 'keine Verbindung zum Verteiler' : megaohm(r));
    });
    uv.geraete.filter((g) => g.art === 'FI').forEach((f) => {
      const ls = uv.geraete.find((g) => g.art === 'LS' && Fabrik.fi(S.b.UV, g) === f.id);
      if (!ls || aus.length) return;
      const an1 = ls.pol === 3 ? `UV:${ls.id}.1` : `UV:${ls.id}`, probe = (mA) => { const T = kopie(G); return ruhe(T, { extra: [[an1, 'UV:PE', 230000 / mA]] }).meld.some((x) => x.t === 'FI' && x.id === f.id); };
      if (pr(probe(30), 'fitot', f.id, 'kein Auslösen bei 30 mA')) pr(!probe(14), 'fizart', f.id, 'löst schon unter 15 mA aus');
    });
    const T = kopie(an);
    uv.geraete.forEach((g) => { T.b.UV[g.id] = 0; });
    const iso = (kn, ort) => { const r = ohm(T, kn, 'UV:PE', { ohneLast: true }); pr(r > 1e6, 'iso', ort, megaohm(r)); };
    uv.geraete.forEach((g) => { if (g.art === 'LS') (g.pol === 3 ? [1, 2, 3].map((i) => `UV:${g.id}.${i}`) : [`UV:${g.id}`]).forEach((q) => iso(q, `Stromkreis ${g.fuer}`)); if (g.art === 'SR') iso(`UV:${g.id}.2`, 'Lampendraht'); if (g.art === 'SCH') [1, 2, 3].forEach((i) => iso(`UV:${g.id}.T${i}`, 'Motorleitung')); });
    if (!A.alt) Fabrik.schienen(uv).forEach((s) => iso(`UV:${s}`, `Neutralleiter ${s}`));
    if (uv.tt) { const r = S.b.UV.re || uv.re; pr(r <= 100, 'erder', 'Erder', `${z(r, 0)} Ω`); }

    // Leitungen und Klemmen ansehen
    Object.values(S.k).forEach((k) => {
      if (k.fehlt) return;
      const nach = `Leitung ${name(k.von)} – ${name(k.nach)}`;
      Object.entries(k.adern).forEach(([f, a]) => {
        ['a', 'b'].forEach((e) => {
          const wo = name(e === 'a' ? k.von : k.nach), r = a[`r${e}`];
          if (a[e] && r > LOSE && r < 1e6) pr(false, 'warm', wo, `${z(r, 2)} Ω, bei 10 A sind das ${z(r * 100, 0)} W Wärme`);
          if (a[e] && a[`bl${e}`]) pr(false, 'blank', wo, `${a[`bl${e}`]} mm blankes Kupfer`);
          if (!a[e]) { const v = volt(Netz.ende(k, f, e)); pr(v < 50, 'lose', wo, `${z(v, 0)} V`); }
        });
        if (f === 'gg' || f === 'rt') { const v = Math.max(volt(Netz.ende(k, f, 'a')), volt(Netz.ende(k, f, 'b'))); pr(v < 50 || m.some((x) => x.id === 'peu'), 'farbe', nach, `${f === 'gg' ? 'grün-gelb' : 'rot'} führt ${z(v, 0)} V`); }
      });
    });
    const fest = { 1.5: 16, 2.5: 20, 4: 25, 6: 35 }; // PVC, Kupfer, im Rohr auf oder in der Wand, drei belastete Adern, 25 °C
    uv.geraete.filter((g) => g.art === 'LS').forEach((g) => {
      const { q, schalter } = hinter(S, g), [c, a] = Fabrik.c(uv, S.b.UV, g);
      if (q && pr(a <= fest[q], 'dick', `${g.id} ${g.fuer}`, `${c}${a} vor ${z(q)} mm²`) && schalter && !A.alt) pr(a <= 10, 'schalt', `${g.id} ${g.fuer}`, `${c}${a} vor einem Schalter für 10 A`);
    });
    if (S.b.UV.nz > LOSE) pr(false, 'warm', name('UV'), 'Neutralleiter der Zuleitung sitzt lose', 'Mal wird das Licht heller, mal dunkler.');
    return { m, n };
  }

  /** Was am Automaten hängt: dünnster Querschnitt q und ob ein Lichtschalter oder Taster dabei ist. */
  function hinter(S, g) {
    const A = Anlagen[S.anl], offen = g.pol === 3 ? [1, 2, 3].map((i) => `UV:${g.id}.${i}`) : [`UV:${g.id}`], weg = new Set(offen);
    let q = 0, schalter = false;
    const kontakt = ['aus', 'serie', 'wechsel', 'kreuz', 'taster', 'tk', 'bm'];
    while (offen.length) {
      const kn = offen.pop(), box = kn.split(':')[0];
      const neu = (x) => { if (!weg.has(x) && !/:(N\d?|PE|E)$/.test(x)) { weg.add(x); offen.push(x); } };
      if (['aus', 'serie', 'wechsel', 'kreuz', 'taster'].includes(A.box[box].art)) schalter = true;
      if (kontakt.includes(A.box[box].art)) TEILE[A.box[box].art].klemmen(A.box[box], S.b[box], 300).forEach((x) => neu(`${box}:${x.id}`));
      Object.values(S.k).forEach((k) => Object.values(k.adern).forEach((a) => {
        if (!a.a || !a.b) return;
        const x = `${k.von}:${a.a}`, y = `${k.nach}:${a.b}`;
        if (x === kn || y === kn) { q = q ? Math.min(q, k.q) : k.q; neu(x === kn ? y : x); }
      }));
    }
    return { q, schalter };
  }
  window.Pruefung = { MANGEL, alles, licht, megaohm, z };
})();
