/* Ablauf und Oberfläche. */
(() => {
  const R = window.Regeln, W = window.Wanne, $ = (s) => document.querySelector(s), app = $('#app'), blatt = $('#blatt');
  const lies = (k, v) => { try { return JSON.parse(localStorage.getItem(k)) ?? v; } catch (e) { return v; } };
  const merk = (k, v) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* dann eben nicht */ } };
  const TYP = { mensch: ['', ''], lappen: ['Waschlappen', 'leicht'], schwamm: ['Schwamm', 'mittel'], buerste: ['Klobürste', 'schwer'] };
  const WAFFE = {
    kanone: ['Kanone', 'Tipp ein Feld an. Triffst du, bist du nochmal dran.'],
    salve: ['Salve', 'Vier Kugeln prasseln zufällig in 3 × 3 Felder.'],
    torpedo: ['Torpedo', 'Tipp an einen Rand. Er fährt geradeaus, bis er trifft.'],
    radar: ['Radar', 'Zählt Schiffsteile in 3 × 3 Feldern. Danach darfst du noch schießen.'],
    umparken: ['Umparken', 'Versteck ein heiles Schiff neu. Danach darfst du noch schießen.'],
    bombe: ['Bombe', 'Die Badebombe trifft sicher ein Kreuz aus 5 Feldern.'],
    aal: ['Aal', 'Der Zitteraal: Trifft er, springt der Strom ein Feld weiter.'],
    brause: ['Brause', 'Spült rundum Schaum weg, bis sie an ein Schiff stößt. Danach noch schießen.'],
    ring: ['Ring', 'Der nächste Schuss auf dieses Schiff prallt ab. Danach noch schießen.'],
  };

  // Kurz, für die Auswahl beim Aufstellen
  const KURZ = { salve: '4 Kugeln, zufällig auf 3 × 3', bombe: 'sicher ein Kreuz aus 5 Feldern', torpedo: 'fährt vom Rand, bis er trifft', aal: 'ein Treffer zählt doppelt', radar: 'zählt Teile in 3 × 3', brause: 'spült Schaum weg bis zum Schiff', umparken: 'versteckt ein heiles Schiff neu', ring: 'der nächste Schuss prallt ab' };
  const EREIGNIS = {
    hahn: ['Hahn auf!', 'Neuer Schaum verdeckt alte Löcher.'], salz: ['Badesalz!', 'Alle kriegen 2 Dampf.'], blase: ['Plopp!', 'In jeder Wanne blitzt ein Stück Schiff auf.'],
    strudel: ['Stöpsel raus!', 'Der Strudel zieht heile Schiffe ein Feld weiter.'], rabatt: ['Rabatt!', 'Alle Waffen kosten diese Runde 1 weniger.'],
  };
  const STAND = 'blubb.stand2'; // 1 war vor der Waffenwahl
  let extras = lies('blubb.extras', true), schnell = lies('blubb.schnell', false), sterne = lies('blubb.liga', []); W.schnell = schnell;
  const zittern = (m) => { try { if (navigator.vibrate) navigator.vibrate(m); } catch (e) { /* nicht erlaubt */ } };
  let ton = lies('blubb.ton', true); Ton.an(ton);
  let sitze = lies(`blubb.sitze${Bande.players || ''}`, null);
  let G = null, lauf = 0, halt = false, warte = false, waffe = 'kanone', ziel = -1, letzte = [], bauen = null;
  Bande.onPause((v) => { halt = v; });
  document.addEventListener('pointerdown', Ton.wecke);

  const bot = (i) => G.sitze[i].typ !== 'mensch';
  const menschen = () => G.sitze.filter((s) => s && s.typ === 'mensch').length;
  const allein = () => menschen() === 1;
  const figur = (i, m) => Bild.kapitaen(G.sitze[i].fig || G.sitze[i].typ, i, m);
  const name = (i) => (G.sitze[i].name ? G.sitze[i].name : bot(i) ? TYP[G.sitze[i].typ][0] + (G.sitze.some((s, k) => s && k !== i && s.typ === G.sitze[i].typ) ? ` ${Bande.names[i]}` : '') : allein() ? 'Du' : Bande.names[i]);
  const du = (i) => name(i) === 'Du';
  const wand = (i) => document.documentElement.style.setProperty('--w', i < 0 ? '#ff9db8' : Bande.colors[i]);
  async function pause(ms) { const L = lauf; let r = ms * (window.TESTLAUF || (schnell ? 0.55 : 1)); while ((r > 0 || halt) && L === lauf) { await new Promise((f) => setTimeout(f, Math.min(50, Math.max(r, 5)))); if (!halt) r -= 50; } return L === lauf; }

  // ---------- Start ----------
  // Bis vier Leute bleibt es bei vier Plätzen, sonst träte man gegen einen Haufen Bots an
  const plaetze = () => (Bande.players && Bande.players < 5 ? 4 : 6);
  function vorgabe() { const n = Bande.players || 2; return [0, 1, 2, 3, 4, 5].slice(0, plaetze()).map((i) => (i < n ? 'mensch' : i === 1 ? 'schwamm' : null)); }
  function start() {
    lauf++; G = null; bauen = null; wand(-1); W.peil = null; R.groesse(null);
    if (Array.isArray(sitze) && sitze.length === 4 && plaetze() === 6) sitze = sitze.concat(null, null);
    if (!Array.isArray(sitze) || sitze.length !== plaetze() || sitze.filter(Boolean).length < 2 || (Bande.players && sitze.filter((t) => t === 'mensch').length !== Bande.players)) sitze = vorgabe();
    const alt = lies(STAND, null), geht = alt && alt.G && (!Bande.players || alt.G.sitze.filter((s) => s && s.typ === 'mensch').length === Bande.players);
    const eins = sitze.filter((t) => t === 'mensch').length === 1;
    app.innerHTML = `<div class="schirm start"><div class="kopf"><button class="rund" data-a="heim" aria-label="Zurück zur Spielauswahl">${Bild.zeichen('heim')}</button><h2></h2><button class="rund" data-a="menue" aria-label="Menü">${Bild.zeichen('menue')}</button></div>
      <h1>Blubb</h1><p><span>Schiffe versenken in der Wanne</span></p>
      <div class="badewanne"><div class="wasser ${sitze.length > 4 ? 'sechs' : ''}">${sitze.map((t, i) => {
    const fest = i === 0 || (Bande.players && i < Bande.players), k = fest ? 'div' : 'button';
    return `<${k} class="sitz" ${fest ? '' : `data-a="sitz" data-i="${i}"`}>${t ? `${Bild.kapitaen(t, i)}<strong>${t === 'mensch' ? (eins ? 'Du' : Bande.names[i]) : sitze.length > 4 ? TYP[t][0].replace('Waschlappen', 'Lappen').replace('Klobürste', 'Bürste') : TYP[t][0]}</strong>${t === 'mensch' ? '' : `<small>${TYP[t][1]}</small>`}` : '<span class="plus">+</span><strong>frei</strong>'}</${k}>`;
  }).join('')}</div></div>
      <button class="schalter" data-a="extras" role="switch" aria-checked="${extras}"><span><b>Überraschungen</b> alle zwei Runden</span><i></i></button>
      <div class="knopf">${geht ? '<div class="zwei"><button class="gross" data-a="weiterspielen">Weiterspielen</button><button class="gross hell" data-a="los">Neues Spiel</button></div>' : '<button class="gross" data-a="los">Leinen los!</button>'}<div class="zwei">${eins ? `<button class="gross hell" data-a="liga">${Bild.zeichen('pokal')}Liga</button>` : ''}<button class="gross hell" data-a="regeln">So geht’s</button></div></div></div>`;
  }
  function liga() {
    wand(-1); const offen = sterne.filter(Boolean).length;
    app.innerHTML = `<div class="schirm"><div class="kopf"><button class="rund" data-a="start" aria-label="Zurück">${Bild.zeichen('heim')}</button><h2>Wannen-Liga</h2><b class="summe">${Bild.zeichen('stern')}${sterne.reduce((a, b) => a + (b || 0), 0)}</b></div>
      <div class="liste">${Bot.LIGA.map((l, i) => { const zu2 = i > offen; return `<button class="gegnerin ${i === offen ? 'jetzt' : ''}" data-a="ligaspiel" data-i="${i}" ${zu2 ? 'disabled' : ''}><span class="kopfbild">${zu2 ? Bild.zeichen('schloss') : l.b.slice(0, 3).map((b, k) => Bild.kapitaen(l.fig || b, k + 1)).join('')}</span><span><b>${l.name}</b>${zu2 ? 'Erst den davor versenken.' : l.text}</span><span class="sterne">${[0, 1, 2].map((k) => `<i class="${k < (sterne[i] || 0) ? 'an' : ''}">${Bild.zeichen('stern')}</i>`).join('')}</span></button>`; }).join('')}</div></div>`;
    const j = $('.jetzt'); if (j) j.scrollIntoView({ block: 'center' });
  }
  function sitzWechseln(i) {
    const folge = (Bande.players ? [] : ['mensch']).concat('lappen', 'schwamm', 'buerste', null);
    let k = folge.indexOf(sitze[i]);
    do { k = (k + 1) % folge.length; sitze[i] = folge[k]; } while (sitze.filter(Boolean).length < 2);
    merk(`blubb.sitze${Bande.players || ''}`, sitze); Ton.spiel('tick'); start();
  }

  // ---------- Aufstellen ----------
  function neuesSpiel(nr) {
    lauf++; letzte = []; G = nr >= 0 ? Bot.ligaspiel(nr) : R.neu(sitze, extras); merk(STAND, null);
    G.sitze.forEach((s, i) => { if (s && s.typ === 'mensch') { const w = { dampfer: 'salve', uboot: 'torpedo', faehre: 'radar', schlepper: 'umparken', ...lies(`blubb.wahl${i}`, {}) }; for (const id in s.wahl) s.wahl[id] = w[id]; } });
    naechsterBau(-1);
  }
  function naechsterBau(nach) {
    const i = G.sitze.findIndex((s, k) => k > nach && s && s.typ === 'mensch');
    if (i < 0) { R.weiter(G); if (G.liga) Bot.ligastart(G); sichern(true); zug(); } else if (allein()) bau(i); else gib(i, `Versteck deine Flotte. ${menschen() > 2 ? 'Die anderen schauen' : 'Der andere schaut'} weg!`, () => bau(i));
  }
  let dann = null;
  function gib(i, text, fn) {
    wand(i); dann = fn;
    app.innerHTML = `<div class="schirm gib"><div class="wolke">${Bild.kapitaen('mensch', i)}</div><h2>Handy zu ${name(i)}</h2><div class="zettel">${text}</div><button class="gross" data-a="bin">Ich bin ${name(i)}</button></div>`;
  }
  /** umzug: mitten im Spiel ein heiles Schiff verlegen */
  function bau(i, umzug) {
    wand(i);
    const S = G.sitze[i];
    bauen = { i, flotte: S.schiffe.map((s) => ({ ...s })), umzug, frei: umzug ? R.umparkbar(S).map((s) => s.id) : R.IDS, bewegt: null };
    app.innerHTML = `<div class="schirm"><div class="kopf"><button class="rund" data-a="${umzug ? 'abbruch' : 'menue'}" aria-label="${umzug ? 'Abbrechen' : 'Menü'}">${Bild.zeichen(umzug ? 'heim' : 'menue')}</button><h2>${umzug ? 'Umparken' : 'Versteck sie'}</h2>${umzug ? '<span style="width:44px"></span>' : `<button class="rund" data-a="mischen" aria-label="Zufällig verteilen">${Bild.zeichen('mischen')}</button>`}</div>
      <div class="zettel">${umzug ? 'Zieh <b>ein</b> heiles Schiff dahin, wo noch Schaum ist. Antippen dreht.' : 'Ziehen verschiebt, Antippen dreht. Schiffe dürfen sich nicht berühren.'}</div><div class="wanne"></div>
      ${umzug ? '' : '<div class="ruesten"></div>'}
      <button class="gross" data-a="baufertig" ${umzug ? 'disabled' : ''}>${umzug ? 'Hier parken' : 'Gut versteckt'}</button></div>`;
    if (!umzug) ruesten();
    W.einbau($('.wanne')); bauBild();
  }
  /** Je Schiff eine von zwei Waffen */
  function ruesten() {
    const S = G.sitze[bauen.i];
    $('.ruesten').innerHTML = Object.keys(S.wahl).map((id) => { const w = S.wahl[id]; return `<button data-a="tauschen" data-i="${id}" aria-label="${R.SCHIFFE[id].name}: ${WAFFE[w][0]}, antippen zum Tauschen">${Bild.zeichen(w)}<span><b>${WAFFE[w][0]}</b>${KURZ[w]}</span><em>${Bild.schiff(id, bauen.i)}${Bild.zeichen('tausch')}</em></button>`; }).join('');
  }
  function ringBau(i) {
    wand(i); const S = G.sitze[i];
    bauen = { i, ring: true, flotte: S.schiffe.map((s) => ({ ...s })), bewegt: null };
    app.innerHTML = `<div class="schirm"><div class="kopf"><button class="rund" data-a="abbruch" aria-label="Abbrechen">${Bild.zeichen('heim')}</button><h2>Schwimmring</h2><span style="width:44px"></span></div>
      <div class="zettel">Welches Schiff kriegt den Ring? Der nächste Schuss darauf prallt ab.</div><div class="wanne"></div><button class="gross" data-a="baufertig" disabled>Ring anlegen</button></div>`;
    W.einbau($('.wanne')); bauBild();
  }
  function bauBild() {
    const S = G.sitze[bauen.i], um = bauen.umzug || bauen.ring;
    W.zeig({ modus: um ? 'eigen' : 'bau', sitz: bauen.i, feld: um ? bauFeld() : S.feld, schiffe: bauen.flotte, weg: new Set(bauen.flotte.filter(R.versenkt).map((s) => s.id)) });
  }
  // Verpetzte Stellen des Schiffs, das umzieht, gelten wieder als Schaum
  const bauFeld = (id = bauen.bewegt) => { const S = G.sitze[bauen.i], a = !bauen.ring && id && R.felder(R.kahn(S, id)); return S.feld.map((f, c) => (f === 'g' && a && a.includes(c) ? '.' : f)); };
  function bauGeht(s) {
    let fl = bauen.flotte;
    if (bauen.umzug && bauen.bewegt && bauen.bewegt !== s.id) fl = fl.map((q) => (q.id === bauen.bewegt ? R.kahn(G.sitze[bauen.i], q.id) : q));
    return R.passt(fl, s, bauen.umzug ? bauFeld(s.id) : null);
  }
  function bauSetz(s) {
    if (bauen.umzug) {
      if (bauen.bewegt && bauen.bewegt !== s.id) bauen.flotte = bauen.flotte.map((q) => (q.id === bauen.bewegt ? { ...R.kahn(G.sitze[bauen.i], q.id) } : q));
      const o = R.kahn(G.sitze[bauen.i], s.id); bauen.bewegt = o.x === s.x && o.y === s.y && o.quer === s.quer ? null : s.id;
      $('[data-a=baufertig]').disabled = !bauen.bewegt;
    }
    bauen.flotte = bauen.flotte.map((q) => (q.id === s.id ? { id: s.id, x: s.x, y: s.y, quer: s.quer, treffer: q.treffer } : q)); bauBild(); Ton.spiel('wasser');
  }
  function drehen(s, o) {
    const l = R.SCHIFFE[s.id].l, k = s.quer ? Math.floor(o.x) - s.x : Math.floor(o.y) - s.y, n = { ...s, quer: !s.quer };
    n.x = s.quer ? s.x + k : s.x - k; n.y = s.quer ? s.y - k : s.y + k;
    // der nächste Platz in der neuen Richtung, an dem es passt
    let b = null, w = 9;
    for (let d = 0; d < R.N * R.N; d++) { const q = { ...n, x: R.X(d), y: R.Y(d) }, e = Math.hypot(q.x - n.x, q.y - n.y); if (e < w && e <= 3 && bauGeht(q)) { b = q; w = e; } }
    if (b && l > 1) bauSetz(b); else Ton.spiel(l > 1 ? 'nein' : 'ente');
  }

  let griff = null, peilZeit = 0;
  W.el.addEventListener('pointerdown', (e) => {
    const o = W.ort(e);
    if (bauen) {
      const c = Math.floor(o.y) * R.N + Math.floor(o.x), s = o.x >= 0 && o.x < R.N && bauen.flotte.find((q) => R.felder(q).includes(c));
      if (!s) return;
      if (bauen.ring) {
        if (s.id === 'ente' || R.versenkt(s)) { Ton.spiel('nein'); return; }
        bauen.bewegt = s.id; bauen.flotte.forEach((q) => { q.ring = q.id === s.id; }); $('[data-a=baufertig]').disabled = false; Ton.spiel('tick'); bauBild(); return;
      }
      if (!bauen.frei.includes(s.id)) { Ton.spiel('nein'); return; }
      griff = { s, o, weg: false }; try { W.el.setPointerCapture(e.pointerId); } catch (x) { /* synthetischer Finger */ }
    } else if (warte) { griff = { peilen: true }; peilen(o, false); }
  });
  W.el.addEventListener('pointermove', (e) => {
    if (!griff) return; const o = W.ort(e);
    if (griff.peilen) { if (warte) peilen(o, true); return; }
    const dx = o.x - griff.o.x, dy = o.y - griff.o.y;
    if (!griff.weg && Math.hypot(dx, dy) < 0.3) return;
    griff.weg = true;
    const s = { ...griff.s, x: griff.s.x + dx, y: griff.s.y + dy }; s.geht = bauGeht({ ...s, x: Math.round(s.x), y: Math.round(s.y) }); W.zieh = s;
  });
  const los = (e) => {
    const h = griff; griff = null; if (!h || h.peilen) return;
    const s = W.zieh; W.zieh = null;
    if (!bauen || e.type === 'pointercancel') return;
    if (!h.weg) drehen(h.s, h.o); else if (s && s.geht) bauSetz({ ...s, x: Math.round(s.x), y: Math.round(s.y) }); else Ton.spiel('nein');
  };
  W.el.addEventListener('pointerup', los); W.el.addEventListener('pointercancel', los);

  // ---------- Kampf ----------
  /** offen: der Spieler ist noch dran */
  const sichern = (offen) => merk(STAND, { G, offen });
  const weg = (S) => new Set(S.schiffe.filter(R.versenkt).map((s) => s.id));
  function zeigWanne(i, eigen) { const S = G.sitze[i]; W.zeig({ modus: eigen || (allein() && !bot(i)) ? 'eigen' : 'feind', sitz: i, feld: S.feld.slice(), schiffe: S.schiffe, weg: weg(S), radar: S.radar, frisch: eigen ? S.frisch : [] }); }
  function gegner() {
    const l = G.sitze.map((s, i) => i).filter((i) => G.sitze[i] && i !== G.dran), e = l.length === 1;
    return l.map((i) => { const w = weg(G.sitze[i]); return `<button class="tafel ${i === ziel ? 'an' : ''} ${G.sitze[i].raus ? 'raus' : ''} ${e ? 'allein' : ''}" data-a="ziel" data-i="${i}" ${G.sitze[i].raus ? 'disabled' : ''}><b>${l.length < 3 ? `<i style="background:${Bande.colors[i]}"></i>` : ''}${l.length > 2 && bot(i) ? name(i).replace('Waschlappen', 'Lappen').replace('Klobürste', 'Bürste').replace(/ .*/, '') : name(i)}</b><span class="flotte">${G.sitze[i].schiffe.map((q) => q.id).map((id) => `<span class="${w.has(id) ? 'weg' : ''}" style="--l:${R.SCHIFFE[id].l}">${Bild.schiff(id, i)}</span>`).join('')}</span></button>`; }).join('');
  }
  function kampf() {
    app.innerHTML = `<div class="schirm kampf"><div class="kopf"><button class="rund" data-a="heim" aria-label="Zurück zur Spielauswahl">${Bild.zeichen('heim')}</button><h2 id="wer"></h2><button class="rund" data-a="menue" aria-label="Menü">${Bild.zeichen('menue')}</button></div>
      <div class="gegner"></div><div class="wanne"></div><div class="zettel hinweis" aria-live="polite"></div>
      <div class="feuer"><div class="dampf" aria-label="Dampf"></div><button class="gross" data-a="feuer" disabled>Feuer!</button><button class="spick" aria-label="Eigene Wanne zeigen, solange du hältst">${Bild.zeichen('auge')}halten</button></div><div class="waffen"></div></div>`;
    const sp = $('.spick'), zu = () => { if (sp.auf) { sp.auf = false; zeigWanne(ziel); W.peil = sp.peil; hinweis(sp.text); } };
    sp.addEventListener('pointerdown', (e) => { if (!warte) return; sp.setPointerCapture(e.pointerId); sp.auf = true; sp.peil = W.peil; sp.text = $('.hinweis').innerHTML; W.peil = null; zeigWanne(G.dran, true); hinweis(allein() ? 'Das ist deine Wanne.' : `Das ist deine Wanne. Nur ${name(G.dran)} darf schauen!`); });
    sp.addEventListener('pointerup', zu); sp.addEventListener('pointercancel', zu); sp.addEventListener('contextmenu', (e) => e.preventDefault());
    W.einbau($('.wanne'));
  }
  const hinweis = (h) => { const e = $('.hinweis'); if (e) e.innerHTML = h; };
  function leiste() {
    if (!$('.kampf')) return;
    const i = G.dran, S = G.sitze[i];
    $('#wer').textContent = du(i) ? 'Du bist dran' : `${name(i)} ist dran`; $('#wer').style.fontSize = name(i).length > 9 ? '23px' : '';
    $('.gegner').innerHTML = gegner(); $('.gegner').classList.toggle('viele', $('.gegner').children.length > 4);
    $('.kampf').classList.toggle('ruht', !warte);
    $('.dampf').innerHTML = `${Bild.zeichen('dampf')}${S.dampf}`;
    $('.waffen').innerHTML = R.waffen(S).map((w) => { const sp = R.sperre(G, i, w); return `<button class="waffe ${w === waffe ? 'an' : ''} ${sp ? 'zu' : ''}" data-a="waffe" data-w="${w}">${Bild.zeichen(w)}${WAFFE[w][0]}<small>${sp === 'versenkt' ? 'weg' : R.preis(G, w) ? `<i></i>${R.preis(G, w)}` : 'gratis'}</small></button>`; }).join('');
    const f = $('[data-a=feuer]'); f.textContent = { radar: 'Peilen!', brause: 'Brausen!', umparken: 'Umparken', ring: 'Anlegen' }[waffe] || 'Feuer!'; f.disabled = !warte || (!R.HEIMLICH.includes(waffe) && !W.peil);
  }
  function waehle(w) {
    const sp = R.sperre(G, G.dran, w), id = R.TRAEGER[w];
    if (sp) {
      Ton.spiel('nein');
      hinweis({ versenkt: `${{ faehre: 'Deine', }[id] || 'Dein'} ${R.SCHIFFE[id]?.name} ist versenkt, damit ist ${WAFFE[w][0]} weg.`, dampf: `${WAFFE[w][0]} kostet ${R.preis(G, w)} Dampf. Du kriegst 1 je Zug und 1 für jeden Treffer, den du einsteckst.`, gepeilt: `${WAFFE[w][0]} geht nur einmal je Zug.`, geparkt: `${WAFFE[w][0]} geht nur einmal je Zug.`, ringda: 'Eines deiner Schiffe trägt noch einen Ring.', eng: 'Kein heiles Schiff hat noch Platz zum Umparken.' }[sp]);
      return;
    }
    Ton.spiel('tick'); waffe = w; W.peil = null; hinweis(WAFFE[w][1]); leiste();
  }
  function peilen(o, zieht) {
    if (R.HEIMLICH.includes(waffe)) return;
    const x = Math.max(0, Math.min(R.N - 1, Math.floor(o.x))), y = Math.max(0, Math.min(R.N - 1, Math.floor(o.y))), alt = W.peil;
    let p = { art: waffe, c: y * R.N + x };
    if (waffe === 'torpedo') { const [, von] = [[o.x, 'l'], [R.N - o.x, 'r'], [o.y, 'o'], [R.N - o.y, 'u']].sort((a, b) => a[0] - b[0])[0]; p = { art: waffe, von, k: von === 'l' || von === 'r' ? y : x }; }
    const F = G.sitze[ziel].feld, sinnlos = ['kanone', 'aal', 'brause'].includes(waffe) ? !R.offen(F[p.c]) : waffe === 'torpedo' ? false : !(waffe === 'bombe' ? R.kreuz : R.quadrat)(p.c).some((c) => R.offen(F[c]));
    if (sinnlos) { if (!zieht) Ton.spiel('nein'); return; }
    if (alt && alt.c === p.c && alt.von === p.von && alt.k === p.k) { if (!zieht && performance.now() - peilZeit > 250) feuer(); return; } // zweiter Tipp aufs selbe Feld schießt
    W.peil = p; peilZeit = performance.now(); Ton.spiel('tick'); leiste();
  }
  function feuer() {
    if (!warte) return;
    if (R.HEIMLICH.includes(waffe)) {
      const i = G.dran, S = G.sitze[i], los2 = () => { blatt.hidden = true; warte = false; if (waffe === 'ring') ringBau(i); else bau(i, true); };
      if (R.sperre(G, i, waffe)) return;
      if (allein()) los2(); else { zettel(`<h2>Wegschauen!</h2><p style="text-align:center">Nur ${name(i)} darf jetzt aufs Handy schauen.</p><button class="gross" data-a="schaut">Keiner schaut</button><button class="gross hell" data-a="zu">Doch nicht</button>`); dann = los2; }
      return;
    }
    if (!W.peil) return;
    const p = W.peil; W.peil = null; ausfuehren({ ...p, ziel });
  }

  async function zeigEreignis(e) {
    const L = ++lauf, [t, u] = EREIGNIS[e.art]; warte = false; bauen = null; W.peil = null;
    if (!$('.kampf')) { ziel = R.lebt(G).find((k) => k !== G.dran); kampf(); zeigWanne(ziel); leiste(); }
    const b = document.createElement('div'); b.className = 'banner ereignis'; b.innerHTML = `<div><h2>${t}</h2><p>${u}</p></div>`; $('.wanne').append(b); hinweis('Überraschung in der Wanne!');
    Ton.spiel(e.art === 'strudel' ? 'strudel' : e.art === 'hahn' ? 'brause' : 'ereignis');
    if (e.art === 'strudel') await W.strudel();
    if (e.art === 'hahn' && e.felder[ziel]) W.wachsen(e.felder[ziel]);
    if (e.art === 'blase' && e.felder[ziel]) W.setzen(e.felder[ziel][0], 'g');
    const S = G.sitze[ziel]; W.bild.radar = S.radar; W.neu();
    if (!await pause(e.art === 'strudel' ? 900 : 2000) || L !== lauf) return;
    b.remove(); zug();
  }
  async function zug() {
    const L = ++lauf; bauen = null; warte = false; waffe = 'kanone'; W.peil = null; griff = null;
    const i = G.dran, l = R.lebt(G).filter((k) => k !== i);
    ziel = l.includes(letzte[i]) ? letzte[i] : l.find((k) => k > i) ?? l[0];
    wand(i); if (!$('.kampf')) kampf();
    zeigWanne(ziel); hinweis(bot(i) ? `${name(i)} überlegt.` : WAFFE.kanone[1]); leiste(); Ton.spiel('dran');
    const b = document.createElement('div'); b.className = `banner ${name(i).length > 9 ? 'lang' : ''}`; b.innerHTML = `<div>${figur(i)}<h2>${du(i) ? 'Du!' : name(i)}</h2></div>`; $('.wanne').append(b);
    const ok = await pause(bot(i) ? 800 : 1000); b.remove(); if (!ok || L !== lauf) return;
    if (bot(i)) botZug(); else {
      warte = true; leiste();
      const n = G.sitze[i].frisch.length, t = G.sitze[i].frisch.filter((c) => G.sitze[i].feld[c] === 'x').length;
      if (!allein() && n) hinweis(`Bei dir: ${n === 1 ? '1 Schuss' : `${n} Schüsse`}, ${t === 1 ? '1 Treffer' : `${t || 'kein'} Treffer`}. Halt das Auge zum Nachschauen.`);
    }
  }
  async function botZug() {
    if (!await pause(350)) return;
    const a = Bot.denken(G);
    if (!R.HEIMLICH.includes(a.art)) {
      if (a.ziel !== ziel) { ziel = a.ziel; zeigWanne(ziel); leiste(); if (!await pause(450)) return; }
      waffe = a.art; leiste(); W.peil = a; if (!await pause(a.art === 'kanone' ? 420 : 800)) return; W.peil = null;
    }
    ausfuehren(a);
  }

  const TEXT = {
    wasser: ['Blubb. Nur Wasser.', 'Daneben!', 'Platsch. Nichts.', 'Da war nur Schaum.'],
    treffer: ['Treffer! Nochmal!', 'Rumms! Nochmal!', 'Das saß! Nochmal!'],
  };
  const eins = (l) => l[R.zufall(l.length)];
  async function ausfuehren(a) {
    const L = lauf, i = G.dran; warte = false; if (a.ziel !== undefined) letzte[i] = a.ziel;
    const { ev, nochmal } = R.tu(G, a);
    if (G.sieger === null && !(menschenTot())) sichern(nochmal); else merk(STAND, null);
    const b = W.bild; b.feld = b.feld.slice(); let text = '', vor = null;
    leiste();
    for (const e of ev) {
      if (L !== lauf) return;
      if (e.t === 'lauf') { if (vor !== null) await W.torpedoAuf(vor, e.c, a.von); vor = e.c; Ton.spiel('lauf'); continue; }
      if (e.t === 'blitz') { Ton.spiel('blitz'); await W.funken(e.von, e.c); }
      if (e.t === 'spuelt') { if (e.l.length) Ton.spiel('brause'); await W.strahl(a.c, ev.indexOf(e)); e.l.forEach((c) => W.setzen(c, 'w')); text = 'Schaum weg, kein Schiff weit und breit.'; }
      if (e.t === 'stopp') { if (!e.d) { W.setzen(e.c, 'g'); Ton.spiel('petzt'); } text = e.d ? 'Der Strahl stößt an! <b>Direkt daneben</b> liegt etwas.' : '<b>Da liegt etwas,</b> genau hier!'; if (!bot(i)) text += ' Jetzt schießen!'; }
      if (e.t === 'boing') { if (a.art !== 'torpedo' && !ev.some((q) => q.t === 'blitz' && q.c === e.c)) { Ton.spiel('wurf'); await W.kugel(e.c); } W.setzen(e.c, 'g'); W.boing(e.c); Ton.spiel('boing'); zittern(40); text = '<b>Boing!</b> Ein Schwimmring hat den Schuss abgefangen.'; hinweis(text); await pause(900); }
      if (e.t === 'beringt') { text = `${du(i) ? 'Du hast' : `${name(i)} hat`} einem Schiff einen Schwimmring verpasst.`; if (!bot(i)) text += ' Jetzt schießen!'; }
      if (e.t === 'wasser' || e.t === 'treffer') {
        if (a.art !== 'torpedo' && !(a.art === 'aal' && e.c !== a.c)) { Ton.spiel('wurf'); await W.kugel(e.c); }
        W.setzen(e.c, e.t === 'wasser' ? 'w' : 'x');
        if (e.t === 'wasser') { W.platsch(e.c); if (a.art !== 'torpedo') Ton.spiel('wasser'); text ||= eins(TEXT.wasser); } else { W.knall(e.c); zittern(e.ente ? [30, 60, 30] : 60); Ton.spiel(e.ente ? 'ente' : 'treffer'); if (!e.ente) text = eins(TEXT.treffer); await pause(260); }
      }
      if (e.t === 'versenkt') {
        const s = b.schiffe.find((q) => q.id === e.id);
        await pause(120); if (e.id !== 'ente') Ton.spiel('versenkt'); await W.sinken(s); if (L !== lauf) return; zittern([80, 50, 140]); b.weg.add(e.id); e.frei.forEach((c) => W.setzen(c, 'w')); W.neu(); W.blubb(R.felder(s));
        if (e.id === 'ente') text = 'Quaak! Eine Ente. Du bist nicht nochmal dran.'; else text = `<b>${R.SCHIFFE[e.id].name} versenkt!</b> ${WAFFE[G.sitze[a.ziel].wahl[e.id]][0]} ist weg.`;
        if (bot(i) && e.id === 'ente') text = `Quaak! ${name(i)} hat die Ente erwischt.`;
        hinweis(text); $('.gegner').innerHTML = gegner(); await pause(900);
      }
      if (e.t === 'petzt') {
        hinweis(du(i) ? 'Die Ente petzt! Alle sehen jetzt ein Stück von deinem Schiff.' : `Die Ente petzt! Da liegt ein Schiff von ${name(i)}.`); await pause(700); if (L !== lauf) return;
        W.zeig({ modus: allein() && !bot(i) ? 'eigen' : 'feind', sitz: i, feld: G.sitze[i].feld.map((f, c) => (c === e.c ? '.' : f)), schiffe: G.sitze[i].schiffe, weg: weg(G.sitze[i]), radar: G.sitze[i].radar });
        await pause(300); Ton.spiel('petzt'); W.setzen(e.c, 'g'); await pause(1500); text = '';
      }
      if (e.t === 'raus' && G.sieger === null) { hinweis(`<b>${du(e.sitz) ? 'Du bist' : `${name(e.sitz)} ist`} abgesoffen!</b>`); Ton.spiel('versenkt'); await pause(1500); text = ''; }
      if (e.t === 'radar') { Ton.spiel('radar'); await W.welle(e.c); b.radar = G.sitze[a.ziel].radar; W.neu(); text = e.n ? `Da ${e.n === 1 ? 'steckt <b>1</b> Schiffsteil' : `stecken <b>${e.n}</b> Schiffsteile`} drin.` : 'Nichts da, nur Wasser.'; if (!bot(i)) text += ' Jetzt schießen!'; }
      if (e.t === 'umgeparkt') { text = `${du(i) ? 'Du hast' : `${name(i)} hat`} heimlich ein Schiff umgeparkt.`; if (!bot(i)) text += ' Jetzt schießen!'; }
    }
    if (L !== lauf) return;
    if (text) hinweis(text);
    waffe = 'kanone';
    if (G.sieger !== null || menschenTot()) { if (await pause(1100)) ende(); return; }
    if (nochmal) {
      if (!R.lebt(G).includes(ziel)) ziel = R.lebt(G).find((k) => k !== i);
      if (bot(i)) { if (await pause(R.HEIMLICH.includes(a.art) || a.art === 'brause' ? 1200 : 500)) { zeigWanne(ziel); botZug(); } } else { zeigWanne(ziel); warte = true; leiste(); }
      return;
    }
    if (!await pause(1100)) return;
    const e = R.weiter(G); sichern(true); if (e) zeigEreignis(e); else zug();
  }
  const menschenTot = () => G.sitze.every((s) => !s || s.typ !== 'mensch' || s.raus);

  // ---------- Ende ----------
  function ende() {
    lauf++; warte = false; W.peil = null; merk(STAND, null);
    const heil = (i) => R.TRAEGER && G.sitze[i].schiffe.reduce((a, s) => a + (s.id === 'ente' ? 0 : R.SCHIFFE[s.id].l - s.treffer.length), 0);
    const s = G.sieger ?? R.lebt(G).sort((a, b) => heil(b) - heil(a))[0], S = G.sitze[s];
    wand(s); if (!bot(s)) Bande.win(s);
    let knoepfe = '<button class="gross hell" data-a="start">Neue Runde</button><button class="gross" data-a="los">Revanche</button>', lohn = '';
    if (G.liga) {
      const nr = G.liga.nr, n = s ? 0 : Math.min(3, S.schiffe.filter((q) => q.id !== 'ente' && !R.versenkt(q)).length); sterne[nr] = Math.max(sterne[nr] || 0, n); merk('blubb.liga', sterne);
      const letzter = nr === Bot.LIGA.length - 1;
      knoepfe = `<button class="gross hell" data-a="liga">Liga</button><button class="gross" data-a="ligaspiel" data-i="${n && !letzter ? nr + 1 : nr}">${n && !letzter ? 'Nächster Gegner' : 'Nochmal'}</button>`;
      lohn = n ? `<span class="sterne">${[0, 1, 2].map((k) => `<i class="${k < n ? 'an' : ''}">${Bild.zeichen('stern')}</i>`).join('')}</span>${n < 3 ? 'Drei Sterne gibt es, wenn drei Schiffe überleben.' : letzter ? 'Die ganze Liga ist versenkt!' : 'Volle Punktzahl!'}` : 'Knapp vorbei. Andere Waffen helfen oft.';
    }
    Ton.spiel(allein() && bot(s) ? 'versenkt' : 'sieg');
    const quote = (q) => (q.schuss ? Math.round((100 * q.treffer) / q.schuss) : 0);
    ziel = G.sitze.findIndex((q, i) => q && i !== s); G.dran = -1;
    const l6 = G.sitze.filter(Boolean).length, ziele = G.sitze.map((q, i) => i).filter((i) => G.sitze[i]).sort((a, b) => quote(G.sitze[b]) - quote(G.sitze[a]))[0];
    app.innerHTML = `<div class="schirm ende"><div class="oben">${figur(s)}<h2>${du(s) ? 'Du gewinnst!' : `${name(s)} gewinnt!`}</h2></div>
      <div class="zettel">${lohn || (l6 > 4 ? `Am besten gezielt: <b>${name(ziele)}</b> mit ${quote(G.sitze[ziele])} %` : '') || G.sitze.map((q, i) => q && `<b>${name(i)}</b> traf ${quote(q)} %`).filter(Boolean).join(' · ')}</div>
      <div class="gegner"></div><div class="wanne"></div><div class="zwei">${knoepfe}</div></div>`;
    W.einbau($('.wanne')); endeBild();
  }
  function endeBild() { $('.gegner').innerHTML = gegner().replaceAll('disabled', '').replaceAll('raus', ''); $('.gegner').classList.toggle('viele', $('.gegner').children.length > 4); const S = G.sitze[ziel]; W.zeig({ modus: 'eigen', sitz: ziel, feld: S.feld.slice(), schiffe: S.schiffe, weg: weg(S) }); }

  // ---------- Blatt ----------
  function zettel(h) { blatt.innerHTML = `<div class="innen">${h}</div>`; blatt.hidden = false; halt = true; }
  const regeln = () => zettel(`<h2>So geht’s</h2><p>Versteckt eure Flotten im Schaum und schießt reihum. <b>Wer trifft, ist nochmal dran.</b> Wer zuletzt noch ein Schiff hat, gewinnt. Jedes Schiff trägt eine von zwei Waffen. Sinkt es, ist sie weg.</p>
    <ul>${R.IDS.filter((id) => R.SCHIFFE[id].waffen.length && (!G || G.sitze.some((s) => s && s.wahl[id]))).map((id) => `<li>${Bild.schiff(id, 0)}<span>${R.SCHIFFE[id].waffen.map((w) => `<b>${WAFFE[w][0]}</b> (${R.PREIS[w]}) ${KURZ[w]}`).join('<br>')}</span></li>`).join('')}
    <li>${Bild.zeichen('dampf').replace(/#fff/g, '#8fb0f5')}<span><b>Dampf</b> bezahlt die Waffen (Zahl in Klammern). Es gibt 1 je Zug und 1 für jeden Treffer, den du einsteckst.</span></li>
    <li>${Bild.schiff('ente', 0)}<span><b>Die Ente</b> ist eine Falle: Wer sie trifft, der ist nicht nochmal dran und wird verpetzt.</span></li></ul><button class="gross" data-a="zu">Alles klar</button>`);
  const menue = () => zettel(`<h2>Blubb</h2><button class="gross" data-a="zu">Weiter</button><button class="gross hell" data-a="regeln">So geht’s</button><div class="zwei"><button class="gross hell" data-a="ton">Ton: ${ton ? 'an' : 'aus'}</button><button class="gross hell" data-a="tempo">Tempo: ${schnell ? 'flott' : 'normal'}</button></div>${G ? '<button class="gross hell" data-a="start">Zum Start</button>' : ''}<button class="gross hell" data-a="heim">Zur Spielauswahl</button>`);
  const zu = () => { blatt.hidden = true; halt = false; };

  const TU = {
    heim: () => Bande.home(), menue, regeln, zu,
    ton: () => { ton = !ton; merk('blubb.ton', ton); Ton.an(ton); menue(); },
    start: () => { zu(); start(); }, los: () => neuesSpiel(G && G.liga ? G.liga.nr : -1), liga, ligaspiel: (d) => neuesSpiel(+d.i),
    extras: () => { extras = !extras; merk('blubb.extras', extras); Ton.spiel('tick'); start(); },
    tempo: () => { schnell = !schnell; W.schnell = schnell; merk('blubb.schnell', schnell); menue(); },
    tauschen: (d) => { const S = G.sitze[bauen.i], p = R.SCHIFFE[d.i].waffen; S.wahl[d.i] = p[1 - p.indexOf(S.wahl[d.i])]; merk(`blubb.wahl${bauen.i}`, { ...lies(`blubb.wahl${bauen.i}`, {}), ...S.wahl }); Ton.spiel('tick'); ruesten(); },
    sitz: (d) => sitzWechseln(+d.i),
    weiterspielen: () => { const a = lies(STAND, null); if (!a) return start(); G = a.G; R.groesse(G); letzte = []; if (!a.offen) { R.weiter(G); sichern(true); } zug(); },
    bin: () => { const f = dann; dann = null; if (f) f(); }, schaut: () => { zu(); const f = dann; dann = null; if (f) f(); },
    mischen: () => { bauen.flotte = R.zufallsflotte(); Ton.spiel('wasser'); bauBild(); },
    baufertig: () => {
      const b = bauen; if (b.ring) { if (b.bewegt) { zurueck(); ausfuehren({ art: 'ring', id: b.bewegt }); } return; }
      if (!b.umzug) { G.sitze[b.i].schiffe = b.flotte; bauen = null; Ton.spiel('dran'); naechsterBau(b.i); return; }
      const s = b.flotte.find((q) => q.id === b.bewegt); if (!s) return;
      zurueck(); ausfuehren({ art: 'umparken', schiff: { id: s.id, x: s.x, y: s.y, quer: s.quer } });
    },
    abbruch: () => { zurueck(); warte = true; leiste(); hinweis(WAFFE.kanone[1]); },
    waffe: (d) => warte && waehle(d.w), feuer,
    ziel: (d) => { if (G.dran < 0) { ziel = +d.i; endeBild(); } else if (warte && +d.i !== ziel) { ziel = +d.i; W.peil = null; Ton.spiel('tick'); zeigWanne(ziel); leiste(); } },
  };
  function zurueck() { bauen = null; waffe = 'kanone'; kampf(); zeigWanne(ziel); leiste(); }
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) TU[b.dataset.a](b.dataset); });
  document.fonts.load('800 20px "Baloo 2"').then(() => W.neu());
  window.Spiel = { get G() { return G; }, get warte() { return warte; }, get bauen() { return bauen; }, get ziel() { return ziel; } };
  start();
})();
