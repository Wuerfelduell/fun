/* Zwei bis sechs an einem Handy, immer der Reihe nach.
   Reihum:   Alle suchen denselben Fehler. Jeder hat je Zug ein paar Minuten, wer die Anlage heil übergibt, bekommt den Punkt.
   Sabotage: Einer baut heimlich einen Fehler ein, der Nächste muss ihn finden. Übrige Minuten sind Punkte. */
(() => {
  const { brich, beschreibe, zufall } = Faelle;
  const ALLES = Object.fromEntries(['stift', 'duspol', 'mm', 'iso', 'zange', 'inst', 'waerme', 'sucher', 'mantel', 'abiso', 'dreh'].map((k) => [k, 1]));
  const ZEIT = 60;
  let D = null;
  const farbe = (i) => Bande.colors[i], name = (i) => Bande.names[i];
  const wer = (i) => `<span class="wer" style="--f:${farbe(i)}">${name(i)}</span>`;
  const mass = { zeit: 0, material: 0, umsonst: 0, schlag: 0, offen: {} };
  const anlagen = () => Hand.misch(Object.keys(Anlagen).filter((a) => a !== 'altbau'));

  function start(modus, n) {
    D = { modus, n, pkt: new Array(n).fill(0), runde: 0, dran: Math.floor(Math.random() * n), liste: anlagen(), log: [] };
    if (modus === 'reihum') reihumNeu(); else sabotageNeu();
  }
  const stand = () => `<div class="stand${D.n > 4 ? ' sechs' : ''}">${D.pkt.map((p, i) => `<div style="--f:${farbe(i)}"><b>${name(i)}</b><span>${p}</span></div>`).join('')}</div>`;
  const ende = (fn) => UI.frage('<h2>Spiel abbrechen?</h2>', [['Weiterspielen', () => {}, 'blau'], ['Abbrechen', fn || (() => { Stelle.zu(); UI.start(); })]], 1);
  function sieger() {
    const max = Math.max(...D.pkt), s = D.pkt.map((p, i) => (p === max ? i : -1)).filter((i) => i >= 0);
    Stelle.zu();
    if (s.length === 1) Bande.win(s[0]);
    Hand.Ton.fertig();
    UI.frage(`<h2>${s.length > 1 ? 'Unentschieden' : `${wer(s[0])} gewinnt`}</h2>${stand()}`, [['Noch einmal', () => start(D.modus, D.n), 'blau'], ['Zum Anfang', () => UI.start()]]);
  }

  // ---------- Reihum ----------
  /** Minuten je Zug: zu fünft und sechst kürzer, weil man länger wartet. */
  const zug = () => (D.n > 4 ? 6 : 8);
  const ziel = () => (D.n === 2 ? 3 : 2);
  function reihumNeu() {
    const z = zufall(D.liste[D.runde % D.liste.length]);
    D.z = z;
    D.S = Object.assign(z.S, { auf: 'duell', ...mass, offen: {} });
    D.rest = zug();
    D.schuld = new Array(D.n).fill(0);
    D.runde++;
    D.log = [];
    D.wechsel = 0;
    Stelle.auf(D.S, {
      wz: ALLES, auto: true, zettel: `<b>${z.n}</b><p>„${z.klage}“</p><small>Jeder Zug dauert ${zug()} Minuten. Alle sehen zu und lernen mit. Wer übergibt und es ist heil, bekommt den Punkt. Ist es das nicht, ist der Zug vorbei.</small>`,
      kopf: () => `<button class="zurueck" aria-label="Abbrechen">${Zeichen.zurueck}</button><div>${wer(D.dran)}<small>noch ${Math.max(0, Math.ceil(D.rest))} min</small></div><button class="knopf an" id="ueb">Übergeben</button>`,
      kopfTat: () => { document.querySelector('#kopf .zurueck').onclick = () => UI.frage(`<h2>Pause</h2>${stand()}<p>Wer zuerst ${ziel()} Fehler behoben hat, gewinnt.</p>`, [['Weiter', () => {}, 'blau'], ['Keiner kommt drauf, auflösen', () => aufloesen(-1)], ['Spiel abbrechen', () => { Stelle.zu(); UI.start(); }]], 1); document.querySelector('#ueb').onclick = reihumAb; },
      zeit: (m) => { D.rest -= m; if (D.rest <= 0 && !D.wechsel) { D.wechsel = 1; setTimeout(() => naechster(), 1700); } },
    });
    dran(`<p>Neuer Fehler, ${z.n}.</p><p class="klage">„${z.klage}“</p>`);
  }
  function dran(vor) { UI.frage(`<h2>${wer(D.dran)} ist dran</h2>${vor || ''}${stand()}`, [['Handy ist da', () => {}, 'blau']]); }
  function naechster(vor) {
    if (!D || !Stelle.S) return;
    if (Hand.jetzt) { setTimeout(() => naechster(vor), 500); return; }
    D.schuld[D.dran] = Math.min(zug() - 2, Math.max(0, -D.rest));
    D.dran = (D.dran + 1) % D.n;
    D.rest = zug() - D.schuld[D.dran];
    D.schuld[D.dran] = 0;
    D.wechsel = 0;
    Stelle.kopf();
    dran(vor);
  }
  function reihumAb() {
    if (D.wechsel) return;
    const P = Pruefung.alles(D.S);
    if (P.m.length) {
      Hand.Ton.nein();
      const l = [...new Set(P.m.map((x) => x.laie).filter(Boolean))];
      D.wechsel = 1;
      naechster(`<p>Die Abnahme ist durchgefallen: ${P.m.length} ${P.m.length === 1 ? 'Mangel' : 'Mängel'}.</p>${l.length ? `<p class="klage">„${l[0]}“</p>` : '<p>Der Kunde merkt nichts mehr, der Prüfer schon.</p>'}`);
      return;
    }
    D.pkt[D.dran]++;
    aufloesen(D.dran);
  }
  function aufloesen(i) {
    if (i >= 0) Hand.Ton.fertig();
    const fertig = D.pkt.some((p) => p >= ziel());
    UI.frage(`<h2>${i >= 0 ? `${wer(i)} hat ihn gefunden` : 'Das war es'}</h2><p>${D.z.warum}</p>${stand()}`, [[fertig ? 'Ergebnis' : 'Nächster Fehler', () => { if (fertig) sieger(); else { D.dran = (D.dran + 1) % D.n; reihumNeu(); } }, 'blau']]);
  }

  // ---------- Sabotage ----------
  /** Zu fünft und sechst baut und sucht jeder nur einmal, sonst zweimal. */
  const runden = () => (D.n > 4 ? 1 : 2);
  function sabotageNeu() {
    D.zug = (D.zug || 0);
    if (D.zug >= D.n * runden()) { sieger(); return; }
    D.such = (D.zug + 1) % D.n;
    D.sab = D.zug % D.n;
    D.anl = D.liste[Math.floor(D.zug / D.n)];
    D.f = null;
    UI.frage(`<h2>Handy zu ${wer(D.sab)}</h2><p>${wer(D.such)} schaut weg. ${name(D.sab)} baut jetzt einen Fehler ein: ${Anlagen[D.anl].n}.</p>${stand()}`, [['Keiner schaut zu', einbauen, 'blau'], ['Spiel abbrechen', () => { Stelle.zu(); UI.start(); }]]);
  }
  function einbauen() {
    D.S = Object.assign(neueAnlage(D.anl), { auf: 'duell', ...mass, offen: {} });
    D.f = null;
    Stelle.auf(D.S, {
      wz: ALLES, auto: true, zugSabotage: ziehen, sabotage: streiche,
      zettel: `<b>Ein Streich ist erlaubt</b><p>Öffne einen Kasten. Zieh eine Ader auf eine andere Klemme, oder tippe eine Ader an und such dir unten etwas aus.</p><small>Es muss jemandem auffallen, sonst zählt es nicht.</small>`,
      kopf: () => `<button class="zurueck" aria-label="Abbrechen">${Zeichen.zurueck}</button><div>${wer(D.sab)}<small>sabotiert</small></div><button class="knopf an" id="ueb"${D.f ? '' : ' disabled'}>Weitergeben</button>`,
      kopfTat: () => { document.querySelector('#kopf .zurueck').onclick = () => ende(); document.querySelector('#ueb').onclick = weitergeben; },
    });
  }
  function versuch(f) {
    const S = Object.assign(neueAnlage(D.anl), { auf: 'duell', ...mass, offen: {} });
    f.forEach((x) => brich(S, x));
    const m = Pruefung.alles(S).m, laie = [...new Set(m.map((x) => x.laie).filter(Boolean))];
    if (!laie.length) { Hand.Ton.nein(); Stelle.sag(m.length ? 'Das würde nur ein Prüfer merken. Der Kunde ruft da nicht an.' : 'Das merkt keiner, alles funktioniert noch. Nimm etwas anderes.'); return; }
    D.f = f; D.klage = laie.slice(0, 2).join(' '); D.S = S;
    Hand.Ton.klong();
    Stelle.neu(Netz.kopie(S));
    Stelle.sag(`Sitzt. Der Kunde wird sagen: „${laie[0]}“`);
  }
  function ziehen(x, t) {
    if (D.f) { Stelle.sag('Ein Streich reicht. Mit „Zurücknehmen“ fängst du neu an.'); return; }
    if (x.kl === (t && t.id)) return;
    const f = [['leg', x.k.id, x.f, x.e, t ? t.id : null]];
    if (t && !t.wago && !t.schiene) Stelle.L.enden.filter((y) => y.kl === t.id).slice(0, 1).forEach((y) => f.push(['leg', y.k.id, y.f, y.e, x.kl]));
    versuch(f);
  }
  function streiche(S, b, w) {
    if (D.f) return [['Zurücknehmen', () => { D.f = null; Stelle.neu(Object.assign(neueAnlage(D.anl), { auf: 'duell', ...mass, offen: {} })); }]];
    if (w && w.f && S.k[w.k]) {
      const k = S.k[w.k], a = k.adern[w.f], g = Object.keys(k.adern).filter((x) => x !== w.f && k.adern[x].a && k.adern[x].b), e = w.e || (k.von === b.id ? 'a' : 'b'), l = [];
      if (a[e]) l.push(['Nur scheinbar geklemmt', () => versuch([['ab', w.k, w.f, e]])], ['In der Wand abreißen', () => versuch([['bruch', w.k, w.f]])]);
      g.forEach((x) => l.push([`Nagel: ${Faelle.ADER[w.f]} an ${Faelle.ADER[x]}`, () => versuch([['iso', w.k, w.f, x, x === 'gg' || w.f === 'gg' ? 1500 : 0.5]])]));
      return l;
    }
    const d = { aus: { auf: 1 }, serie: { auf: 1 }, wechsel: { auf: 1 }, taster: { zu: 1 }, lampe: { tot: 1 }, bm: { tot: 1 }, motor: { koerper: 3000 }, herd: { koerper: 3500 } }[b.art], l = [];
    if (d) l.push([`${b.name} kaputtmachen`, () => versuch([['d', b.id, d]])]);
    if (b.art === 'steck') l.push(['Wasser hineinschütten', () => versuch([['d', b.id, { nass: 4000 }]])], ['N und PE zusammenbiegen', () => versuch([['d', b.id, { npe: 0.3 }]])], [`${b.g.n} beschädigen`, () => versuch([['gd', b.id, { koerper: 4000 }]])]);
    if (b.art === 'uv') b.geraete.forEach((g) => l.push([`${g.id} kaputtmachen`, () => versuch([['uv', g.id, { LS: { pol: 1 }, FI: { ia: 6 }, SR: { tot: 1 }, SCH: { hilf: 1 } }[g.art]]])]));
    return l;
  }
  function weitergeben() {
    if (!D.f) return;
    Stelle.zu();
    UI.frage(`<h2>Handy zu ${wer(D.such)}</h2><p class="klage">„${D.klage}“</p><p>Du hast ${ZEIT} Minuten. Was übrig bleibt, sind deine Punkte. Findest du nichts, bekommt ${name(D.sab)} 30.</p>`, [['Los', suchen, 'blau']]);
  }
  function suchen() {
    D.S = Object.assign(Netz.kopie(D.S), mass, { offen: {} });
    D.wechsel = 0;
    const rest = () => Math.max(0, Math.ceil(ZEIT - D.S.zeit));
    Stelle.auf(D.S, {
      wz: ALLES, auto: true, zettel: `<b>${Anlagen[D.anl].n}</b><p>„${D.klage}“</p>`,
      kopf: () => `<button class="zurueck" aria-label="Abbrechen">${Zeichen.zurueck}</button><div>${wer(D.such)}<small>noch ${rest()} min</small></div><button class="knopf an" id="ueb">Übergeben</button>`,
      kopfTat: () => {
        document.querySelector('#kopf .zurueck').onclick = () => UI.frage('<h2>Pause</h2>', [['Weitersuchen', () => {}, 'blau'], ['Aufgeben', () => gefunden(false)], ['Spiel abbrechen', () => { Stelle.zu(); UI.start(); }]], 1);
        document.querySelector('#ueb').onclick = () => { const P = Pruefung.alles(D.S); if (!P.m.length) { gefunden(true); return; } Hand.Ton.nein(); D.S.zeit += 8; Stelle.kopf(); Stelle.sag(`Noch nicht in Ordnung. Die Abnahme hat 8 Minuten gekostet.`, 1); aus(); };
      },
      zeit: () => aus(),
    });
    const aus = () => { if (!rest() && !D.wechsel) { D.wechsel = 1; setTimeout(() => gefunden(false), 1500); } };
  }
  function gefunden(ja) {
    const p = Math.max(0, Math.ceil(ZEIT - D.S.zeit));
    if (ja) { D.pkt[D.such] += p; Hand.Ton.fertig(); } else D.pkt[D.sab] += 30;
    D.zug++;
    UI.frage(`<h2>${ja ? `${wer(D.such)} bekommt ${p}` : `${wer(D.sab)} bekommt 30`}</h2><p>${D.f.map((x) => beschreibe(x, D.anl)).join(' ')}</p>${stand()}`, [['Weiter', () => { Stelle.zu(); sabotageNeu(); }, 'blau']]);
  }
  window.Duell = { start, get D() { return D; } };
})();
