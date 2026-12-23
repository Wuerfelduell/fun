/* Auf der Baustelle: Haus oben, Messgerät in der Mitte, offene Dose unten.
   Stelle.auf(S, o)  o: { wz, auto, schloss, sabotage, knopf: [Text, fn], kopf(), zettel, zeit(min), fertig(), nachTat() }
   Alles, was man tut, läuft über Stelle.tat: Minuten zählen, neu rechnen, Auslöser melden, sichern. */
(() => {
  const { Ton, ruck, enge, zahl } = Hand;
  const { TAUSCH, ADER } = Faelle;
  const $ = (q) => document.querySelector(q);
  const GERAETE = {
    stift: { n: 'Phasenprüfer', wz: 'stift', ein: 1, t: 'Leuchtet, wenn Spannung gegen Erde da ist. Manchmal auch, wenn keine da ist.' },
    duspol: { n: 'Spannungsprüfer', wz: 'duspol', t: 'Zweipolig, belastet die Stelle ein wenig. Er lässt sich nicht täuschen.' },
    volt: { n: 'Multimeter V', wz: 'mm', t: 'Spannung auf ein Volt genau. Hochohmig, zeigt auch eingestreute Spannung.' },
    ohm: { n: 'Multimeter Ω', wz: 'mm', t: 'Widerstand und Durchgang, nur ohne Spannung.' },
    iso: { n: 'Isolationsprüfer', wz: 'iso', min: 2, t: 'Misst mit 500 V. Angesteckte Elektronik überlebt das nicht, wenn man zwischen L und N misst.' },
    zange: { n: 'Stromzange', wz: 'zange', t: 'Auf eine Ader tippen: ihr Strom. Auf den Mantel tippen: die Summe, also der Fehlerstrom.' },
    zs: { n: 'Schleifenwiderstand', wz: 'inst', min: 2, t: 'Rot auf L, schwarz auf PE. Zeigt, wie viel Strom im Kurzschluss fließen kann.' },
    fi: { n: 'FI-Prüfer', wz: 'inst', min: 2, t: 'Rot auf L, schwarz auf PE. Steigert den Fehlerstrom, bis der FI auslöst.' },
    waerme: { n: 'Wärmebild', wz: 'waerme', t: 'Zeigt, wo es unter Last heiß wird.' },
  };
  let S = null, o = null, sim = null, offen = null, sonden = [null, null], naechste = 0, zange = null, art = 'duspol', wahl = null, zieh = null, druck = null, xs = 0, lese = null, L = null, lauf = 0, bild = 0, t0 = 0;

  const box = () => Anlagen[S.anl].box[offen];
  const st = () => S.b[offen];
  function sag(s, rot) {
    const m = $('#meldung');
    m.innerHTML = s;
    m.className = `an${rot ? ' rot' : ''}`;
    clearTimeout(sag.t);
    sag.t = setTimeout(() => { m.className = ''; }, 2200 + s.length * 45);
  }

  // ---------- Rechnen und melden ----------
  function rechne(extra) {
    sim = Netz.ruhe(S, extra);
    melde(sim.meld);
    if (extra) sim = Netz.ruhe(S);
    lies();
  }
  function melde(l) {
    l.forEach((x) => {
      if (x.t === 'FI') { Ton.krach(); ruck(60); sag(`<b>${x.id} hat ausgelöst.</b>`); }
      if (x.t === 'LS') { Ton.krach(); ruck(60); sag(`<b>${x.id} hat ausgelöst</b>, ${x.kurz ? 'sofort' : 'nach ein paar Sekunden'}.`); }
      if (x.t === 'rauch') { Ton.funke(); sag(`<b>${x.n}: Es knallt und riecht verbrannt.</b>`, 1); }
      if (x.t === 'klack') Ton.klick();
    });
  }
  function tat(min, extra) {
    S.zeit += min;
    rechne(extra);
    if (o.schloss) jemand();
    chips();
    kopf();
    if (o.zeit) o.zeit(min);
    if (o.nachTat) o.nachTat();
  }
  /** Wer nicht absperrt, muss damit rechnen, dass jemand wieder einschaltet. */
  function jemand() {
    const u = S.b.UV, aus = Anlagen[S.anl].box.UV.geraete.filter((g) => (g.art === 'FI' || g.art === 'LS') && !u[g.id] && u.hand && u.hand[g.id] && !(u.schloss && u.schloss[g.id]));
    if (!aus.length) { S.frei = 0; return; }
    S.frei = (S.frei || 0) + 1;
    if (S.frei > 5 && Math.random() < 0.06) {
      const g = aus[0];
      u[g.id] = 1; delete u.hand[g.id]; S.frei = 0;
      rechne();
      Ton.klick();
      sag(`Klack. Jemand hat <b>${g.id}</b> wieder eingeschaltet, weil der Fernseher aus war.`);
    }
  }

  // ---------- Messen ----------
  const knoten = (s) => (s.frei ? (S.k[s.k] ? Netz.ende(S.k[s.k], s.f, s.e) : 'E') : `${s.box}:${s.kl}`);
  const teil = (x, e) => ({ w: x, e });
  const ohmText = (r) => (r > 2e7 ? teil('OL', 'MΩ') : r >= 1e6 ? teil((r / 1e6).toFixed(1), 'MΩ') : r >= 1000 ? teil((r / 1000).toFixed(1), 'kΩ') : teil(r < 100 ? (r + 0.03).toFixed(r < 10 ? 2 : 1) : r.toFixed(0), 'Ω'));
  function lies() {
    lese = null;
    const [r, s] = sonden;
    if (art === 'waerme') { lese = { w: '', hinweis: 'Kasten öffnen und unter Last ansehen' }; return zeig(); }
    if (art === 'zange') {
      if (zange && S.k[zange.k]) {
        const k = S.k[zange.k], F = zange.f ? [zange.f] : Object.keys(k.adern), z = F.map((f) => sim.Iz(`${k.id}.${f}`)).reduce((a, b) => [a[0] + b[0], a[1] + b[1]], [0, 0]), I = Math.hypot(...z);
        lese = I < 1 ? teil((I * 1000).toFixed(I < 0.1 ? 1 : 0), 'mA') : teil(I.toFixed(1), 'A');
        lese.hinweis = zange.f ? `Ader ${ADER[zange.f]}` : 'Summe aller Adern';
      } else lese = { w: '', hinweis: 'Ader oder Mantel antippen' };
      return zeig();
    }
    if (art === 'stift') { if (r) lese = { stift: Netz.rechne(S, { extra: [[knoten(r), 'E', 2e6]] }).U(knoten(r)) > 60 }; else lese = { w: '', hinweis: 'Eine Klemme antippen' }; return zeig(); }
    if (!r || !s) { lese = { w: '', hinweis: r || s ? 'Zweite Klemme antippen' : 'Zwei Klemmen antippen' }; return zeig(); }
    const a = knoten(r), b = knoten(s), U = (R) => Netz.rechne(S, { extra: [[a, b, R]] }).U(a, b);
    if (art === 'duspol') lese = { led: U(2e5) };
    if (art === 'volt') lese = teil(U(1e7).toFixed(1), 'V~');
    if (art === 'ohm' || art === 'iso') {
      if (U(1e6) > 5) { lese = { w: 'Err', e: 'Ω', hinweis: 'Hier liegt Spannung an' }; return zeig(); }
      const x = Netz.ohm(S, a, b);
      if (art === 'ohm') lese = ohmText(x);
      else {
        lese = x > 5e8 ? teil('500', 'MΩ') : x >= 1e5 ? teil((x / 1e6).toFixed(x < 1e7 ? 2 : 0), 'MΩ') : teil('0.00', 'MΩ');
        if (x > 5e8) lese.hinweis = 'über Messbereich';
        if (x < 1000) lese.hinweis = 'Prüfspannung bricht zusammen';
      }
    }
    if (art === 'zs') {
      const u0 = Netz.rechne(S).U(a, b), q = Netz.rechne(S, { extra: [[a, b, 20]] }), z = (u0 - q.U(a, b)) / Math.max(1e-6, q.I('x0'));
      lese = u0 < 100 ? { w: '---', e: 'Ω', hinweis: 'keine Spannung' } : { ...teil(z > 1999 ? 'OL' : z.toFixed(z < 100 ? 2 : 0), 'Ω'), hinweis: z < 1999 ? `Kurzschlussstrom ${zahl(230 / z, 0)} A` : '' };
    }
    if (art === 'fi') lese = S.fiwert && S.fiwert.a === a && S.fiwert.b === b ? S.fiwert.l : { w: '---', e: 'mA' };
    zeig();
  }
  /** Der FI-Prüfer löst wirklich aus, darum nur auf Knopfdruck der zweiten Spitze. */
  function fiProbe() {
    const [a, b] = sonden.map(knoten);
    if (Netz.rechne(S).U(a, b) < 100) { S.fiwert = { a, b, l: { w: '---', e: 'mA', hinweis: 'keine Spannung' } }; return; }
    for (let mA = 3; mA <= 45; mA += 1.5) {
      const T = Netz.kopie(S), e = Netz.ruhe(T, { extra: [[a, b, 230000 / mA]] }).meld.find((x) => x.t === 'FI');
      if (e) { S.fiwert = { a, b, l: { ...teil(mA.toFixed(1), 'mA'), hinweis: `${e.id} löst aus` } }; rechne({ extra: [[a, b, 230000 / mA]] }); return; }
    }
    S.fiwert = { a, b, l: { w: 'OL', e: 'mA', hinweis: 'kein FI löst bis 45 mA aus' } };
  }
  const STUFEN = [12, 24, 50, 120, 230, 400];
  function zeig() {
    const g = GERAETE[art], a = $('.anzeige');
    if (!a) return;
    $('.geraetewahl').innerHTML = `<b>${g.n}</b><small>wechseln</small>`;
    if (lese.led !== undefined) a.innerHTML = `<div class="leds">${STUFEN.map((v) => `<i class="${lese.led > v * 0.78 ? 'an' : ''}${v > 50 ? ' heiss' : ''}"></i>`).join('')}</div><div class="ledt">${STUFEN.map((v) => `<span>${v}</span>`).join('')}</div>`;
    else if (lese.stift !== undefined) a.innerHTML = `<div class="stift ${lese.stift ? 'an' : ''}"></div><small>${lese.stift ? 'leuchtet' : 'bleibt dunkel'}</small>`;
    else a.innerHTML = `${lese.w ? `<div class="lcd"><b>${lese.w}</b><i>${lese.e || ''}</i></div>` : ''}${lese.hinweis ? `<small>${lese.hinweis}</small>` : ''}`;
    $('.spitzen').disabled = !(sonden[0] || sonden[1] || zange);
  }
  function setze(s) {
    const g = GERAETE[art];
    if (g.ein) sonden = [s, null];
    else { sonden[naechste] = s; naechste = 1 - naechste; if (sonden[0] && sonden[1] && knoten(sonden[0]) === knoten(sonden[1])) sonden[naechste] = null; }
    Ton.raste();
    if (g.ein || (sonden[0] && sonden[1])) { if (art === 'fi') fiProbe(); if (art === 'iso') isoSchaden(); tat(g.min || 1); if (art === 'ohm' && lese.w && parseFloat(lese.w) < 30 && lese.e === 'Ω') Ton.hell(); } else lies();
  }
  /** 500 V zwischen L und N: Elektronik, die noch steckt, geht kaputt. */
  function isoSchaden() {
    const [a, b] = sonden.map(knoten);
    if (Netz.rechne(S).U(a, b) > 5) return;
    const q = Netz.rechne(S, { gleich: true, quelle: [b, a, 500, 2000] });
    Anlagen[S.anl].boxen.forEach((x) => { const y = S.b[x.id]; if (x.art === 'steck' && x.g.elek && y.stk && !y.gd.tot && q.U(`${x.id}:L`, `${x.id}:N`) > 260) { y.gd.tot = 1; melde([{ t: 'rauch', n: x.g.n }]); } });
  }
  function weg() { sonden = [null, null]; naechste = 0; zange = null; lies(); }

  // ---------- Hand anlegen ----------
  /** Strom durch den Körper. true, wenn es einen erwischt hat. */
  function schlag(kn) {
    if (o.sabotage || Netz.rechne(S, { ohneC: true, extra: [[kn, 'E', 1e5]] }).U(kn) < 50) return false;
    const e = Netz.ruhe(S, { extra: [[kn, 'E', 1200]] }), fi = e.meld.some((x) => x.t === 'FI');
    S.schlag++;
    Ton.funke(); ruck([120, 40, 200]);
    document.body.classList.add('blitz');
    setTimeout(() => document.body.classList.remove('blitz'), 420);
    tat(fi ? 10 : 45);
    sag(fi ? '<b>Stromschlag!</b> Der FI war schneller als dein Herz. Zehn Minuten Zittern.' : '<b>Stromschlag!</b> Kein FI in diesem Kreis. Die Rettung war da, du hattest Glück.', 1);
    return true;
  }
  const entroht = (k, e) => !(k.roh && k.roh[e]);
  function lose(x) {
    const a = x.k.adern[x.f];
    a[x.e] = null; a[`r${x.e}`] = 0; delete a[`bl${x.e}`];
    if (S.offen) S.offen.x = 1;
    sonden = sonden.map((s) => (s && s.frei && s.k === x.k.id && s.f === x.f ? null : s));
  }
  function klemme(x, t) {
    const a = x.k.adern[x.f], fest = (nm) => {
      const len = (a[`l${x.e}`] || 11);
      a[x.e] = t.id;
      a[`r${x.e}`] = Math.max(len < 8.5 ? 0.3 : 0, nm < 1.7 ? 0.45 : nm > 3.6 ? 0.2 : 0);
      if (len > 14) a[`bl${x.e}`] = Math.round(len - 11); else delete a[`bl${x.e}`];
      Ton.klick(); ruck(12);
      tat(1);
    };
    if (t.schraub && !o.auto && !o.wz.dreh) { Hand.start('schraube', { titel: 'Klemme anziehen', f: x.f, kl: t.n || t.id, soll: 2.5 }, (e) => { if (e) fest(e.nm); else tat(0); }); return; }
    fest(2.5);
  }
  function schalte(q, wert) {
    const s = st(), b = box();
    if (b.art === 'uv') {
      const g = b.geraete.find((x) => x.id === q);
      if (g.art === 'SR') { s[q] = s[q] ? 0 : 1; Ton.klick(); tat(1); return; }
      if (g.art === 'SCH') { sag('Den Schütz schaltet nur seine Spule.'); return; }
      if (s.schloss && s.schloss[q]) { sag('Da hängt dein Schloss dran.'); Ton.nein(); return; }
      s[q] = s[q] ? 0 : 1;
      s.hand = s.hand || {};
      if (s[q]) delete s.hand[q]; else s.hand[q] = 1;
      Ton.klick();
      tat(0.5);
      return;
    }
    s[q] = wert === undefined ? (s[q] ? 0 : 1) : wert;
    if (q === 'mel') Ton.klopf(); else Ton.klick();
    if (b.art === 'steck' && q === 'an' && s.an && !s.stk) s.stk = 1;
    tat(wert === undefined ? 0.5 : wert ? 0.5 : 0);
  }
  function kosten(e) { S.material += e; }
  function tausche(was, id) {
    const s = st(), b = box();
    if (was === 'gd') { if (!s.gd.koerper && !s.gd.tot) S.umsonst++; s.gd = {}; tat(20); sag(`Der Kundendienst hat ${b.g.n} geprüft und in Ordnung gebracht.`); return; }
    if (b.art === 'uv') {
      const g = b.geraete.find((x) => x.id === id), T = TAUSCH[g.art === 'LS' && g.pol === 3 ? 'LS3' : g.art];
      if (s[id] && (g.art === 'LS' || g.art === 'FI')) { sag('Zuerst ausschalten.'); Ton.nein(); return; }
      if (!s.d[id] && !(was && was !== 'neu')) S.umsonst++;
      delete s.d[id];
      if (was && was !== 'neu') { s.ls = s.ls || {}; s.ls[id] = was; }
      if (g.art === 'SR' || g.art === 'SCH') { s[id] = 0; s[`${id}sp`] = 0; }
      kosten(T[1]); Ton.klong(); tat(12); sag(`${T[0]} ${id} getauscht.`);
      return;
    }
    const T = TAUSCH[b.art];
    if (TEILE[b.art].klemmen(b, s, 300).some((t) => spannung(`${b.id}:${t.id}`))) { schlag(TEILE[b.art].klemmen(b, s, 300).map((t) => `${b.id}:${t.id}`).find(spannung)); return; }
    if (!Object.keys(s.d).length) S.umsonst++;
    s.d = {};
    kosten(T[1]); Ton.klong(); tat(b.art === 'lampe' ? 4 : 10); sag(`${T[0]} getauscht.`);
  }
  const spannung = (kn) => Netz.rechne(S, { ohneC: true, extra: [[kn, 'E', 1e5]] }).U(kn) > 50;
  const stromlos = (k) => !Object.keys(k.adern).some((f) => spannung(Netz.ende(k, f, 'a')) || spannung(Netz.ende(k, f, 'b')));
  const heil = (k) => { k.iso = []; Object.values(k.adern).forEach((a) => { delete a.bruch; }); };
  const nameK = (k) => `${Anlagen[S.anl].box[k.von].name} – ${Anlagen[S.anl].box[k.nach].name}`;
  function kabelNeu(k) {
    if (!stromlos(k)) { sag('Auf der Leitung ist noch Spannung.'); Ton.nein(); return; }
    const war = k.iso.length || Object.values(k.adern).some((a) => a.bruch), fertig = (e) => { if (!e) return; if (!war) S.umsonst++; heil(k); if (e.schaden) k.iso.push(['bn' in k.adern ? 'bn' : 'sw', Object.keys(k.adern).pop(), 2e5]); kosten(Math.round(k.len * k.q * Object.keys(k.adern).length * 0.35 + 8)); tat(65); sag('Neue Leitung liegt, angeklemmt wie die alte.'); };
    if (o.auto) fertig({}); else Hand.start('einziehen', { titel: 'Neue Leitung einziehen', was: nameK(k), len: k.len }, fertig);
  }
  function orten(k) {
    if (!stromlos(k)) { sag('Auf der Leitung ist noch Spannung.'); Ton.nein(); return; }
    if (!k.iso.length && !Object.values(k.adern).some((a) => a.bruch)) { tat(10); sag('Der Empfänger bleibt überall gleich laut. Diese Leitung hat in der Wand keinen Fehler.'); return; }
    const fertig = (e) => { if (!e) return; heil(k); kosten(14 + (e.loecher - 1) * 25); tat(20 + e.loecher * 8); sag('Stelle freigelegt und geflickt.'); };
    if (o.auto) fertig({ loecher: 1 }); else Hand.start('orten', { titel: 'Schadstelle suchen', ort: k.ort || 0.4, von: Anlagen[S.anl].box[k.von].name, nach: Anlagen[S.anl].box[k.nach].name }, fertig);
  }
  function herrichten(k, e) {
    const F = Object.keys(k.adern), fertig = (r) => {
      if (!r) return;
      delete k.roh[e];
      if (r.len) Object.entries(r.len).forEach(([f, l]) => { k.adern[f][`l${e}`] = l; });
      (r.nick || []).forEach((f) => k.iso.push([f, f === 'gg' ? 'bl' : 'gg', 3e5]));
      if (r.nick && r.nick.length) k.ort = e === 'a' ? 0.03 : 0.97;
      tat(o.wz.mantel && o.wz.abiso ? 2 : 5);
    };
    if (o.auto || (o.wz.mantel && o.wz.abiso)) { Ton.klong(); fertig({}); return; }
    Hand.start('herrichten', { titel: `Leitung ${nameK(k)}`, adern: F, q: k.q, auto1: o.wz.mantel, auto2: o.wz.abiso }, fertig);
  }
  function einzug(k) {
    UI.frage(`<h2>Welche Leitung?</h2><p>${nameK(k)}, ${k.len} m, fünf Adern.</p>`, [[1.5, 38], [2.5, 62], [6, 148]].map(([q, e]) => [`5 × ${zahl(q)} mm², ${e} €`, () => Hand.start('einziehen', { titel: 'Leitung einziehen', was: nameK(k), len: k.len }, (r) => { if (!r) return; k.fehlt = 0; k.q = q; if (r.schaden) k.iso.push(['bn', 'gg', 2e5]); kosten(e); tat(35); })]), 1);
  }
  function erdspiess() {
    const fertig = (r) => { if (!r) return; S.b.UV.re = r.re; kosten(r.staebe * 32); tat(30 + r.staebe * 10); sag('Der neue Erder ist angeschlossen.'); };
    if (o.auto) fertig({ re: 48, staebe: 2 }); else Hand.start('erdspiess', { titel: 'Erdspieß einschlagen' }, fertig);
  }

  // ---------- Knöpfe unter der Dose ----------
  function chips() {
    const n = $('.chips');
    if (!n) return;
    if (!offen) { n.innerHTML = ''; n.hidden = true; return; }
    n.hidden = false;
    const b = box(), s = st(), l = [];
    if (o.sabotage) l.push(...o.sabotage(S, b, wahl));
    else if (wahl && !wahl.f && S.k[wahl.k]) {
      const k = S.k[wahl.k];
      l.push([`Leitung neu einziehen`, () => kabelNeu(k)]);
      if (o.wz.sucher) l.push(['Schadstelle orten', () => orten(k)]);
      l.push(['Zurück', () => { wahl = null; chips(); }]);
    } else {
      Dosen.kabelAn(S, b).filter((q) => !entroht(q.k, q.e)).slice(0, 1).forEach((q) => l.push([`Herrichten: ${Anlagen[S.anl].box[q.zu].name}`, () => herrichten(q.k, q.e), 'an']));
      Object.values(S.k).filter((k) => k.fehlt && (k.von === b.id || k.nach === b.id)).forEach((k) => l.push(['Leitung einziehen', () => einzug(k), 'an']));
      if (b.art === 'taster') l.push([s.p ? 'Kunde lässt los' : 'Kunde hält gedrückt', () => schalte('p', s.p ? 0 : 1)]);
      if (b.art === 'tk') l.push([s.p1 ? 'Kunde lässt Start los' : 'Kunde hält Start', () => schalte('p1', s.p1 ? 0 : 1)]);
      if (b.art === 'steck') {
        l.push([s.stk ? 'Stecker ziehen' : 'Anstecken', () => schalte('stk')]);
        l.push([`${b.g.n} ${s.an ? 'aus' : 'ein'}`, () => schalte('an')]);
        l.push(['Gerät zum Kundendienst', () => tausche('gd')]);
      }
      if (b.art === 'uv') {
        const zu = b.geraete.filter((g) => (g.art === 'FI' || g.art === 'LS') && !s[g.id]), sc = s.schloss && Object.keys(s.schloss).length;
        l.push([sc ? 'Schlösser weg' : 'Schloss und Schild', () => { if (sc) s.schloss = {}; else { if (!zu.length) { sag('Es ist noch alles eingeschaltet.'); return; } s.schloss = Object.fromEntries(zu.map((g) => [g.id, 1])); S.gesperrt = 1; } Ton.klong(); tat(0.5); }]);
        l.push(['Teil tauschen', () => teilwahl(b, s)]);
        l.push(['Zuleitung nachziehen', () => { if (s.nz) delete s.nz; Ton.klick(); tat(6); sag('Alle vier Klemmen der Zuleitung nachgezogen.'); }]);
        if (b.um) l.push(['Kreis umhängen', () => umhaengen(b, s)]);
        if (b.tt) l.push(['Erdspieß setzen', erdspiess]);
      } else if (TAUSCH[b.art]) l.push([`${TAUSCH[b.art][0]} tauschen`, () => tausche('neu')]);
    }
    n.hidden = !l.length;
    n.innerHTML = l.map(([t, , k]) => `<button class="chip ${k || ''}">${t}</button>`).join('');
    [...n.children].forEach((x, i) => { x.onclick = l[i][1]; });
  }
  function teilwahl(b, s) {
    UI.frage('<h2>Was tauschen?</h2>', b.geraete.map((g) => [`${g.id}, ${TAUSCH[g.art === 'LS' && g.pol === 3 ? 'LS3' : g.art][0]} ${g.fuer || ''}`, () => {
      if (g.art !== 'LS') { tausche('neu', g.id); return; }
      const [c, a] = Fabrik.c(b, s, g);
      UI.frage(`<h2>${g.id} gegen welchen?</h2><p>Jetzt sitzt ${c}${a} drin.</p>`, [['B', 10], ['B', 13], ['B', 16], ['B', 20], ['C', 10], ['C', 16], ['C', 20], ['B', 6]].map(([q, w]) => [`${q}${w}`, () => tausche(q === c && w === a ? 'neu' : [q, w], g.id)]), 1, 'drei');
    }]), 1);
  }
  function umhaengen(b, s) {
    UI.frage('<h2>Welchen Kreis an den anderen FI?</h2><p>Umgehängt wird der Außenleiter auf der Sammelschiene.</p>', b.geraete.filter((g) => g.art === 'LS').map((g) => { const f = Fabrik.fi(s, g), z = f === 'F1' ? 'F2' : 'F1'; return [`${g.id} ${g.fuer}: von ${f} auf ${z}`, () => { if (s.F1 || s.F2) { sag('Zuerst beide FI ausschalten.'); Ton.nein(); return; } s.fi = { ...s.fi, [g.id]: z }; Ton.klong(); tat(8); }]; }), 1);
  }

  // ---------- Finger ----------
  const mass = (cv, B, Hmin) => { const r = cv.getBoundingClientRect(), k = Math.min(r.width / B, r.height / Hmin); return { r, k, b: r.width / k, h: r.height / k }; };
  function hausTipp(e) {
    const cv = $('.haus'), m = mass(cv, Bild.BR, Bild.HO), q = [(e.clientX - m.r.left) / m.k - (m.b - Bild.BR) / 2, (e.clientY - m.r.top) / m.k - (m.h - Bild.HO) / 2], b = Bild.treffer(S, q);
    if (b) oeffne(b.id);
  }
  function oeffne(id) {
    offen = id; wahl = null; xs = 0; zieh = null;
    if (S.offen && !S.offen[id]) { S.offen[id] = 1; S.zeit += 1; }
    $('.unten').className = 'unten offen';
    Ton.raste();
    chips(); kopf(); lies();
    if (o.zeit) o.zeit(1);
  }
  const doseM = () => mass($('.dose'), 360, 300);
  const ort = (e) => { const m = doseM(), W = TEILE[box().art].breite(box()); return [(e.clientX - m.r.left) / m.k + (W > m.b ? xs : (W - m.b) / 2), (e.clientY - m.r.top) / m.k]; };
  function ab(e) {
    if (!offen || druck || Hand.jetzt) return;
    e.preventDefault();
    const q = ort(e), H = doseM().h;
    L = Dosen.lage(S, box(), H);
    druck = { id: e.pointerId, q0: q, q, x: art === 'zange' && !o.sabotage ? null : Dosen.griff(L, q), xs, cx: e.clientX, weit: 0 };
    try { $('.dose').setPointerCapture(e.pointerId); } catch (x) { /* egal */ }
    const tk = !druck.x && !Dosen.klemmeBei(L, q) && Dosen.tasten(box(), st(), H).find((t) => q[0] > t[0] && q[0] < t[0] + t[2] && q[1] > t[1] && q[1] < t[1] + t[3]);
    if (tk && ['p', 'p0', 'p1'].includes(tk[4]) && !o.sabotage) { druck.halten = tk[4]; schalte(tk[4], 1); }
  }
  function zug(e) {
    if (!druck || e.pointerId !== druck.id) return;
    const m = doseM();
    druck.weit = Math.max(druck.weit, Math.abs(e.clientX - druck.cx) / m.k, Math.hypot(ort(e)[0] - druck.q0[0], ort(e)[1] - druck.q0[1]));
    if (druck.weit < 9 || druck.halten) return;
    const W = TEILE[box().art].breite(box());
    if (druck.x && !zieh) {
      const x = druck.x;
      if (!entroht(x.k, x.e)) { sag('Da ist noch der Mantel drauf.'); druck = null; return; }
      const kn = Netz.ende(x.k, x.f, x.e);
      if (schlag(kn) || (x.kl && schlag(`${offen}:${x.kl}`))) { druck = null; return; }
      zieh = { x, q: ort(e) };
      wahl = { k: x.k.id, f: x.f };
      info(x);
    }
    if (zieh) { zieh.q = ort(e); const rx = (e.clientX - m.r.left) / m.k; if (W > m.b) { if (rx > m.b - 34) xs = Math.min(W - m.b, xs + 5); if (rx < 34) xs = Math.max(0, xs - 5); } } else if (W > m.b) xs = enge(druck.xs - (e.clientX - druck.cx) / m.k, 0, W - m.b);
  }
  function auf(e) {
    if (!druck || e.pointerId !== druck.id) return;
    const d = druck, H = doseM().h;
    druck = null;
    if (d.halten) { schalte(d.halten, 0); return; }
    L = Dosen.lage(S, box(), H);
    if (zieh) {
      const { x, q } = zieh, t = Dosen.ziel(L, q);
      zieh = null;
      if (t && t.id === x.kl && x.k.adern[x.f][`r${x.e}`] < 0.05) return;
      if (t && t.id !== x.kl && !(o.zugSabotage && !t.wago && !t.schiene) && L.enden.filter((y) => y.kl === t.id).length >= t.max) { sag('In dieser Klemme ist kein Platz mehr.'); Ton.nein(); return; }
      if (o.zugSabotage) { o.zugSabotage(x, t); return; }
      const war = x.kl;
      lose(x);
      if (t) { rechne(); if (schlag(`${offen}:${t.id}`)) return; klemme(x, t); } else { Ton.raste(); tat(war ? 1 : 0); }
      return;
    }
    if (d.weit >= 9) return;
    tipp(d.q0, H);
  }
  const info = (x) => { const k = x.k, von = Anlagen[S.anl].box[x.e === 'a' ? k.nach : k.von].name; sag(`${ADER[x.f]}, ${zahl(k.q)} mm², nach: ${von}`); };
  function tipp(q, H) {
    const m = Dosen.mantelBei(L, q, H), kl = Dosen.klemmeBei(L, q), a = Dosen.aderBei(L, q);
    if (m) { wahl = { k: m.k.id }; if (art === 'zange' && !o.sabotage) { zange = { box: offen, k: m.k.id }; tat(1); } chips(); Ton.raste(); return; }
    if (o.sabotage) { const x = Dosen.griff(L, q) || a; if (x) { wahl = { k: x.k.id, f: x.f, e: x.e }; info(x); chips(); return; } } else {
      if (art === 'zange') { if (a) { zange = { box: offen, k: a.k.id, f: a.f }; tat(1); return; } } else {
        const frei = L.enden.filter((x) => !x.kl && entroht(x.k, x.e)).find((x) => Math.hypot(x.x - q[0], x.y - q[1]) < 20);
        if (frei) { setze({ box: offen, frei: 1, k: frei.k.id, f: frei.f, e: frei.e }); return; }
        if (kl) { setze({ box: offen, kl: kl.id, x: q[0] }); return; }
      }
      if (a) { wahl = { k: a.k.id, f: a.f }; info(a); return; }
    }
    const t = Dosen.tasten(box(), st(), H).find((k) => q[0] > k[0] && q[0] < k[0] + k[2] && q[1] > k[1] && q[1] < k[1] + k[3]);
    if (t) { if (!['p', 'p0', 'p1'].includes(t[4])) schalte(t[4]); return; }
    if (wahl) { wahl = null; chips(); }
  }

  // ---------- Bild ----------
  function groesse(cv) {
    const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1), w = Math.round(r.width * d), h = Math.round(r.height * d);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    return d;
  }
  function male(t) {
    if (++bild % 2 || Hand.jetzt || document.hidden) return;
    const s = (t - t0) / 1000, ch = $('.haus'), cd = $('.dose');
    if (!ch) return;
    let d = groesse(ch), m = mass(ch, Bild.BR, Bild.HO), c = ch.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = '#0e1924';
    c.fillRect(0, 0, ch.width, ch.height);
    c.setTransform(d * m.k, 0, 0, d * m.k, (m.b - Bild.BR) / 2 * d * m.k, (m.h - Bild.HO) / 2 * d * m.k);
    c.save(); c.beginPath(); c.rect(0, 0, Bild.BR, Bild.HO); c.clip();
    Bild.male(c, S, sim, s, { offen, sonden, kabel: wahl && wahl.k });
    c.restore();
    if (!offen || !cd.offsetHeight) return;
    d = groesse(cd); m = mass(cd, 360, 300); c = cd.getContext('2d');
    const W = TEILE[box().art].breite(box()), dx = W > m.b ? -xs : (m.b - W) / 2;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = '#5d6b75';
    c.fillRect(0, 0, cd.width, cd.height);
    c.setTransform(d * m.k, 0, 0, d * m.k, dx * d * m.k, 0);
    L = Dosen.male(c, S, box(), m.h, { sim, t: s, zieh, wahl, sonden: art === 'zange' || art === 'waerme' ? [] : sonden, zange: art === 'zange' ? zange : null, waerme: art === 'waerme' });
    if (W > m.b) { c.setTransform(d * m.k, 0, 0, d * m.k, 0, 0); const p = (x, r) => { c.fillStyle = 'rgba(27,38,48,.72)'; c.beginPath(); c.arc(x, m.h * 0.6, 15, 0, 7); c.fill(); c.beginPath(); c.moveTo(x - 4 * r, m.h * 0.6 - 7); c.lineTo(x + 4 * r, m.h * 0.6); c.lineTo(x - 4 * r, m.h * 0.6 + 7); c.strokeStyle = '#fff'; c.lineWidth = 3; c.stroke(); }; if (xs < W - m.b - 2) p(m.b - 18, 1); if (xs > 2) p(18, -1); }
  }

  function geraetewahl() {
    UI.frage('<h2>Messgerät</h2>', Object.entries(GERAETE).filter(([, g]) => o.wz[g.wz]).map(([id, g]) => [`<b>${g.n}</b><small>${g.t}</small>`, () => { art = id; if (g.ein) sonden[1] = null; if (id !== 'zange') zange = null; if (id === 'fi' || id === 'iso') { sonden = [null, null]; naechste = 0; } lies(); }]), 1, 'lang');
  }
  function kopf() { if (o && o.kopf) $('#kopf').innerHTML = o.kopf(); if (o && o.kopfTat) o.kopfTat(); }

  const Stelle = {
    get S() { return S; }, get sim() { return sim; }, get offen() { return offen; }, get L() { return L; }, get lese() { return lese; },
    auf(z, opt) {
      S = z; o = opt; offen = null; sonden = [null, null]; naechste = 0; zange = null; wahl = null; zieh = null; druck = null;
      if (!o.wz[GERAETE[art].wz]) art = 'duspol';
      $('#nav').hidden = true;
      $('#buehne').innerHTML = `<canvas class="haus" aria-label="Haus"></canvas><div class="mess"${o.sabotage ? ' hidden' : ''}><button class="geraetewahl"></button><div class="anzeige" aria-live="polite"></div><button class="spitzen">Spitzen weg</button></div><div class="unten"><div class="zettel">${o.zettel}</div><canvas class="dose"></canvas></div><div class="chips" hidden></div>`;
      $('#buehne').className = 'arbeit';
      $('.haus').addEventListener('pointerdown', hausTipp);
      const d = $('.dose');
      d.addEventListener('pointerdown', ab); d.addEventListener('pointermove', zug); d.addEventListener('pointerup', auf); d.addEventListener('pointercancel', (e) => { if (druck && druck.halten) schalte(druck.halten, 0); druck = null; zieh = null; });
      $('.geraetewahl').onclick = geraetewahl;
      $('.spitzen').onclick = weg;
      t0 = performance.now(); bild = 0;
      const nr = ++lauf, runde = (t) => { if (nr !== lauf) return; requestAnimationFrame(runde); male(t); };
      rechne(); chips(); kopf();
      requestAnimationFrame(runde);
    },
    zu() { S = null; lauf++; $('#nav').hidden = false; $('#buehne').className = ''; },
    zettel() { offen = null; $('.unten').className = 'unten'; chips(); },
    neu(z) { S = z; rechne(); chips(); kopf(); },
    sag, kopf, chips,
    /** Für Tests: Bildschirmpunkt einer Stelle in der Dose oder im Haus. */
    punkt(x, y) { const m = doseM(), W = TEILE[box().art].breite(box()); return [m.r.left + (x - (W > m.b ? xs : (W - m.b) / 2)) * m.k, m.r.top + y * m.k]; },
    hauspunkt(x, y) { const m = mass($('.haus'), Bild.BR, Bild.HO); return [m.r.left + (x + (m.b - Bild.BR) / 2) * m.k, m.r.top + (y + (m.h - Bild.HO) / 2) * m.k]; },
    rolle(x) { const m = doseM(), W = TEILE[box().art].breite(box()); xs = W > m.b ? enge(x - m.b / 2, 0, W - m.b) : 0; },
    GERAETE,
  };
  window.Stelle = Stelle;
})();
