/* Ablauf und Bedienung: reihum an einer Mauer, Denkaufgaben, Akkord. */
(function () {
  'use strict';
  const R = Regeln, B = Bild, $ = id => document.getElementById(id), INK = '#12291d';
  B.farben = Bande.colors;
  const NAMEN = Bande.names, AUF = ['#fff', '#fff', INK, INK, INK, INK];
  /* Startkapital je Platz und Trinkgeld für alle, die einen Zug weniger hatten: gleicht den Vorteil der ersten Plätze aus (mit Bots durchgerechnet) */
  const ANFANG = [3, 4, 4, 5, 5, 6], TRINKGELD = 3, VERSATZ = 2;
  const voll = n => '#'.repeat(n), WAENDE = [
    { id: 'garten', name: 'Gartenmauer', min: 6, plaene: [Array(5).fill(voll(16)), ['####........####', voll(16), voll(16), voll(16), voll(16), voll(16)], ['##..####..######', voll(16), voll(16), voll(16), voll(16)]] },
    { id: 'haus', name: 'Hauswand', min: 9, plaene: [[voll(16), voll(16), '#####SSSSSS#####', '######oooo######', '######oooo######', voll(16), voll(16), voll(16)], [voll(16), voll(16), '##SSSSSSSS######', '####oooo########', '####oooo########', '####oooo########', '####oooo########', '####oooo########'], [voll(16), voll(16), '##SSSS####SSSS##', '###oo######oo###', '###oo######oo###', voll(16), voll(16), voll(16)]] },
    { id: 'burg', name: 'Burgmauer', min: 12, plaene: [['####..####..####', voll(16), voll(16), voll(16), '####SSSSSSSS####', '######oooo######', '######oooo######', '######oooo######', '######oooo######'], ['####..####..####', voll(16), '###NN###########', voll(16), voll(16), '###########NN###', voll(16), voll(16), voll(16)]] },
  ];
  const ZEUG = {
    samen: ['Blumensamen', 'Einen fremden Stein antippen: Dort blüht es, das kostet den Besitzer 2 Taler.'], rupfen: ['Gartenschere', 'Schneidet dein jüngstes Blümchen ab, 2 Taler zurück.'],
    kelle: ['Zweite Kelle', 'Du setzt in diesem Zug noch einen Stein.'], schnur: ['Schnur verstellen', 'Der Nächste hat beim Klopfen nur einen einzigen Schlag.'],
  };
  const S = { modus: 'menue', w: null, blumen: [], texte: [], staub: [], zettel: [], sp: [], cur: 0, pal: [], wahl: -1, len: 0, ab: 0, plane: false, geist: null, klopf: null, tempo: 1, uhr: [], t: 0, halt: false };
  let P = { leute: 2, wand: 'garten', stufe: 'mittel', sterne: {}, akkord: 0, hilfe: false }; try { Object.assign(P, JSON.parse(localStorage.getItem('mauer.v1') || '{}')); } catch (e) { /* ohne Speicher */ }
  const merk = () => { try { localStorage.setItem('mauer.v1', JSON.stringify(P)); } catch (e) { /* egal */ } };
  if (Bande.players) P.leute = Bande.players === 1 ? (P.leute < 0 || P.leute === 1 ? P.leute : 1) : Bande.players;

  // ---------- Kleinzeug ----------
  const nach = (ms, fn) => S.uhr.push({ ms, fn }), ich = () => S.sp[S.cur], zieh = () => { const r = Math.random(); return r < 0.4 ? 4 : r < 0.72 ? 3 : r < 0.96 ? 2 : 1; };
  const zeichen = i => `<svg viewBox="0 0 24 24"><path d="${B.MARKEN[i]}"/></svg>`, bildchen = k => `<svg viewBox="0 0 24 24"><path d="${B.ZEUG[k]}"/></svg>`, vz = n => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n);
  let sagT = null; function sag(t, ms = 1700) { $('sag').innerHTML = `<span>${t}</span>`; $('sag').classList.add('da'); clearTimeout(sagT); sagT = setTimeout(() => $('sag').classList.remove('da'), ms); }
  const text = (x, y, t, boese, ab = 0) => S.texte.push({ x, y, text: t, boese, a: -ab });
  const zeig = id => { for (const s of document.querySelectorAll('.lage')) s.classList.toggle('da', s.id === id); };
  function staub(b, n = 8) { for (let i = 0; i < n; i++) S.staub.push({ x: b.x + Math.random() * b.n, y: b.y + 0.05, u: (Math.random() - 0.5) * 4, v: -1.5 - Math.random() * 1.5, a: 0.8, r: 0.06 + Math.random() * 0.09, f: '#e6e1d3' }); }
  const belebe = b => { b.vl = b.l; b.vr = b.r; b.fall = 1; return b; };
  function blume(x, y, p, extra) { S.blumen.push({ x, y, p, g: 0, nr: Math.floor(S.blumen.length * 5 + x + y * 3), ...extra }); Ton.blume(S.blumen.length); }
  const bereich = () => { B.oben = $('kopf').hidden ? 0 : $('kopf').offsetHeight + 6; B.unten = $('unten').hidden ? 0 : $('unten').offsetHeight; };
  function neueWand(plan, u) { S.w = new R.Wand(plan, u); S.w.st.forEach(belebe); S.blumen = []; S.texte = []; S.staub = []; S.zettel = []; S.geist = S.klopf = null; S.wahl = -1; S.plane = false; S.ab = 0; S.uhr = []; S.zeugAn = null; B.groesse(S.w); }

  // ---------- Runde an einer Mauer ----------
  function rundeStart() {
    const bots = P.leute < 0 ? -P.leute : P.leute === 1 ? 1 : 0, n = bots ? bots + 1 : P.leute, wd = WAENDE.find(w => w.id === P.wand);
    S.modus = 'runde'; S.sp = Array.from({ length: n }, (_, i) => ({ i, name: bots ? (i ? (bots > 1 ? 'Bot ' + NAMEN[i] : 'Bot') : 'Du') : NAMEN[i], bot: bots > 0 && i > 0, taler: 0, zeug: [], blumen: 0, schnur: 0, zuege: 0 }));
    zeig(null); $('kopf').hidden = $('unten').hidden = false; S.cur = S.erster = Math.floor(Math.random() * n); for (let i = 0; i < n; i++) S.sp[(S.cur + i) % n].taler = ANFANG[i];
    S.pal = [4, 3, 2, zieh()].sort(() => Math.random() - 0.5); S.phase = 'warte'; leiste(); unten(); bereich();
    neueWand(wd.plaene[Math.floor(Math.random() * wd.plaene.length)], VERSATZ);
    // Zettel: fünf bis sieben Stellen auf dem Plan, nicht in der untersten Schicht
    const frei = []; for (let y = 1; y < S.w.H; y++) for (let x = 0; x < S.w.W; x++) if (S.w.g[y][x] === '#') frei.push([x, y]); const arten = Object.keys(ZEUG);
    for (let i = 0, k = 4 + Math.min(3, n); i < k && frei.length; i++) { const [x, y] = frei.splice(Math.floor(Math.random() * frei.length), 1)[0]; if (S.zettel.some(z => Math.abs(z.x - x) < 3 && Math.abs(z.y - y) < 2)) { i -= 0.8; continue; } S.zettel.push({ x, y, art: arten[S.zettel.length % 4] }); }
    if (n > 1) sag(`${ich().name === 'Du' ? 'Du fängst' : ich().name + ' fängt'} an`); nach(bots && ich().bot ? 900 : 100, zugStart);
  }
  function zugStart() {
    const p = ich(); S.phase = p.bot ? 'bot' : 'wahl'; S.wahl = -1; S.geist = null; S.ab = 0; S.plane = false; S.zeugAn = null; S.nochmal = false; S.planeLen = 0; leiste(); unten(); if (!p.bot) Ton.dran(p.i); else nach(550, botZug);
  }
  function leiste() {
    $('leiste').className = S.sp.length > 3 ? 'viele' : ''; if (S.modus !== 'runde') return;
    $('leiste').innerHTML = S.sp.map(p => `<div class="wer${p.i === S.cur ? ' dran' : ''}" style="--c:${B.farben[p.i]};--o:${AUF[p.i]}" aria-label="${p.name}: ${p.taler} Taler">${zeichen(p.i)}${p.taler < 0 ? '−' : ''}${Math.abs(p.taler)}</div>`).join('');
  }
  function zahl(p, n) { p.taler += n; leiste(); }
  const paletteLen = i => i === 4 ? S.planeLen : S.pal[i];
  function unten() {
    const u = $('unten'), klopft = S.phase === 'klopf';
    if (S.modus === 'runde') {
      const p = ich(); u.style.setProperty('--wer', B.farben[p.i]); u.style.setProperty('--auf', AUF[p.i]); $('wer').textContent = p.name === 'Du' ? 'Du bist dran' : p.name;
      $('tipp').textContent = p.bot ? 'überlegt' : S.phase === 'warte' ? '' : klopft ? klopfTipp() : S.zeugAn === 'samen' ? 'Tipp einen fremden Stein an' : S.geist ? 'Passt’s so? Oder weiterschieben' : S.wahl >= 0 ? (S.orte.length ? 'Zieh ihn auf eine helle Stelle' : 'Passt nirgends. Schlag etwas ab') : 'Zieh einen Stein auf die Mauer';
      $('zeug').innerHTML = p.bot ? '' : p.zeug.map((z, i) => `<button data-z="${i}" aria-label="${ZEUG[z][0]}" aria-pressed="${S.zeugAn === z}" ${klopft || S.zeugWeg || (z === 'rupfen' && !p.blumen) ? 'disabled' : ''}>${bildchen(z)}</button>`).join('');
      const zu = S.phase !== 'wahl'; $('palette').innerHTML = S.pal.map((n, i) => `<button data-p="${i}" aria-label="${['', 'Viertel', 'Halber Stein', 'Dreiviertel', 'Ganzer Stein'][n]}" aria-pressed="${S.wahl === i}" ${zu || S.plane ? 'disabled' : ''}><i style="--n:${S.wahl === i ? n - S.ab : n};--s:${B.farben[p.i]}"></i></button>`).join('') + (S.plane ? `<button data-p="4" aria-label="Stein von unter der Plane" aria-pressed="${S.wahl === 4}" ${zu ? 'disabled' : ''}><i style="--n:${S.planeLen - S.ab};--s:${B.farben[p.i]}"></i></button>` : `<button class="plane" data-p="plane" aria-label="Unter der Plane, zählt doppelt" ${zu ? 'disabled' : ''}><span>?<small>× 2</small></span></button>`);
      const g = S.geist, sum = g ? R.taler(g.pr, g.n, S.ab, S.plane) : 0;
      $('tun').innerHTML = klopft ? `<button data-t="passt">Passt</button>` : `<button class="neben" data-t="ab" ${zu || S.wahl < 0 || S.len < 2 ? 'disabled' : ''}>Abschlagen −2</button><button data-t="setz" ${zu || !g ? 'disabled' : ''}>Setzen${g ? ' ' + vz(sum) : ''}</button>`;
    } else if (S.modus === 'aufgabe') {
      const a = S.auf; u.style.setProperty('--wer', '#1d6b4a'); u.style.setProperty('--auf', '#fff'); $('wer').textContent = a.name; $('tipp').textContent = S.wahl > 0 && S.geist ? 'Loslassen zum Mauern' : a.text; $('zeug').innerHTML = '';
      $('palette').innerHTML = [4, 3, 2, 1].map(n => `<button class="v" data-p="${n}" aria-label="Länge ${n} Viertel, noch ${S.vorrat[n]}" aria-pressed="${S.wahl === n}" ${S.vorrat[n] ? '' : 'disabled'}><i style="--n:${n};--s:#c65b3c"></i><em>${S.vorrat[n]} ×</em></button>`).join('');
      $('tun').innerHTML = `<button class="neben" data-t="zurueck" ${S.folge.length ? '' : 'disabled'}>Zurück</button><button class="neben" data-t="hilf">Tipp holen</button>`;
      $('leiste').innerHTML = `<div class="info"><span>Aufgabe ${S.nr + 1}</span><i>${S.blumen.length ? `${S.blumen.length} Blümchen` : 'nichts blüht'}</i></div>`;
    } else if (S.modus === 'akkord') {
      u.style.setProperty('--wer', '#2a5f94'); u.style.setProperty('--auf', '#fff'); $('wer').textContent = klopft ? 'Klopf ihn auf die Schnur' : 'Nächster Stein'; $('tipp').textContent = klopfTipp(); $('zeug').innerHTML = $('palette').innerHTML = ''; $('tun').innerHTML = `<button data-t="passt" ${klopft ? '' : 'disabled'}>Passt</button>`;
      $('leiste').innerHTML = `<div class="info"><span>${S.zaehl} ${S.zaehl === 1 ? 'Stein' : 'Steine'}</span><i>${S.leben > 1 ? `noch ${S.leben} schiefe erlaubt` : S.leben ? 'noch einer erlaubt' : 'der letzte'}</i></div>`;
    }
    $('palette').hidden = S.modus === 'akkord';
  }
  const klopfTipp = () => S.klopf ? `Halten und loslassen. ${S.klopf.frei === 1 ? 'Ein Schlag' : S.klopf.frei + ' Schläge'}` : '';

  // ---------- Stein wählen und führen ----------
  const probe = g => { g.pr = S.w.probe(g.x, g.y, g.n); return g; };
  function nimm(i) { if (S.modus === 'aufgabe') { S.wahl = i; S.len = i; } else { if (S.wahl !== i) S.ab = 0; S.wahl = i; S.len = paletteLen(i) - S.ab; } S.geist = null; S.zeugAn = null; S.orte = S.w.plaetze(S.len); Ton.nimm(); unten(); }
  function plane() { S.plane = true; S.planeLen = zieh(); S.ab = 0; nimm(4); Ton.kappen(); sag(['', 'Ein Viertel!', 'Ein Halber', 'Ein Dreiviertel', 'Ein Ganzer!'][S.planeLen], 1000); }
  /** Setzt den Geist auf den nächsten erlaubten Platz. (mx, my): Mitte in Mauermaß */
  function fuehr(mx, my) {
    let best = null, d = 1e9; for (const [x, y] of S.orte) { const q = (x + S.len / 2 - mx) ** 2 + ((y + 0.5 - my) * 1.7) ** 2; if (q < d) { d = q; best = [x, y]; } }
    if (!best) return; const g = S.geist; if (g && g.x === best[0] && g.y === best[1]) return; S.geist = probe({ x: best[0], y: best[1], n: S.len, p: S.modus === 'runde' ? S.cur : -1 }); Ton.rast(); unten();
  }
  function kappen() { const g = S.geist; S.ab++; S.len--; S.orte = S.w.plaetze(S.len); S.geist = null; Ton.kappen(); if (g) { if (S.w.geht(g.x, g.y, S.len)) S.geist = probe({ x: g.x, y: g.y, n: S.len, p: g.p }); else fuehr(g.x + g.n / 2, g.y + 0.5); } unten(); }

  // ---------- Setzen, klopfen, abrechnen ----------
  function setzen() {
    const g = S.geist, p = ich(), pr = S.w.probe(g.x, g.y, g.n), f = S.plane ? 2 : 1, neu = S.w.legen(g.x, g.y, g.n, S.cur), b = neu[0]; S.geist = null; S.letzter = b; p.zuege++; R.start(S.w, b); belebe(b); Ton.setz(); staub(b);
    if (S.wahl < 4) { let n = zieh(); S.pal[S.wahl] = 0; while (S.pal.filter(q => q === n).length > 1) n = zieh(); S.pal[S.wahl] = n; } let i = 0;
    pr.boese.forEach(([x, r]) => { const k = (r > 1 ? 4 : 2) * f; p.blumen++; blume(x, g.y, S.cur, { wert: k }); text(x, g.y + 0.4, (r > 1 ? 'Riss ' : '') + vz(-k), true, 0.1 + i++ * 0.25); if (r > 1) S.risse = (S.risse || 0) + 1; });
    S.plus = pr.gut.length * f + (pr.passt ? 2 * f : 0) + (g.n >> 1); zahl(p, R.taler(pr, g.n, S.ab, S.plane) - (pr.schicht ? 3 : 0)); S.schicht = pr.schicht; S.nachKran = neu.slice(1); S.nachKran.forEach(k => { belebe(k); k.ab = true; });
    klopfStart(b, p.schnur ? 1 : 3); if (p.schnur) { sag('Schnur verstellt! Nur ein Schlag.'); p.schnur = 0; } S.phase = p.bot ? 'bot' : 'klopf'; unten();
    if (p.bot) { const l = Bot.schlaege(b, P.stufe, S.klopf.frei); nach(480, function hau() { const z = l.shift(); if (!z) return klopfEnde(); S.klopf.s = z[0]; S.klopf.hub = z[1]; nach(230, () => { schlag(z[0], z[1]); nach(330, hau); }); }); }
    else B.nah(b);
  }
  function klopfStart(b, frei) { S.klopf = { b, frei, hatte: 0, hub: null, s: 0, zeigen: true, zahl: true }; }
  function schlag(s, d) { const k = S.klopf; R.klopf(k.b, k.b.n === 1 ? 0 : s, d); k.frei--; k.hatte++; k.hub = null; Ton.klopf(d); staub(k.b, 3 + d); if (navigator.vibrate) try { navigator.vibrate(8 + d * 2); } catch (e) { /* egal */ } }
  const TAKT = () => S.modus === 'akkord' ? Math.max(0.42, 0.95 - S.zaehl * 0.012) : 0.95;
  const hub = t => { const q = (t / TAKT()) % 2; return Math.max(0.4, 10 * (q > 1 ? 2 - q : q)); };
  function klopfEnde() {
    const k = S.klopf; if (!k || k.fertig) return; k.fertig = true; k.hub = null; const b = k.b, z = R.sitz(b, k.hatte), mitte = b.x + b.n / 2; k.zeigen = false;
    if (S.modus === 'akkord') { akkordWeiter(b, z); return; }
    const p = ich(); S.phase = 'warte'; if (z) { zahl(p, z); } if (z > 0) p.genau = (p.genau || 0) + 1; if (z < 0) p.schief = (p.schief || 0) + 1;
    sag(z === 2 ? 'Ein Schlag, sitzt! +2' : z === 1 ? 'Auf der Schnur +1' : z ? 'Schief −1' : 'Geht so', 1100); z > 0 ? Ton.schnur() : z < 0 ? Ton.schief() : 0; unten();
    if (S.plus) text(mitte, b.y + 1, vz(S.plus), false, 0.25); nach(p.bot ? 250 : 520, () => { S.klopf = null; B.heim(); nach(p.bot ? 150 : 330, () => abrechnen(b)); });
  }
  function abrechnen(b) {
    const p = ich(); let w = 350;
    for (const z of S.zettel) if (z.art && z.y === b.y && z.x >= b.x && z.x < b.x + b.n) { const a = z.art; z.art = null; Ton.zettel(); w += 700; if (p.zeug.length < 2) { p.zeug.push(a); sag(`${ZEUG[a][0]} gefunden`, 1300); } else { zahl(p, 1); text(z.x, z.y + 1, '+1', false); } }
    const kran = () => { if (!S.nachKran.length) return ende(); sag('Der Kran kommt'); Ton.kran(); S.nachKran.forEach(k => { k.ab = false; k.fall = 1; }); S.nachKran = []; nach(950, ende); };
    const ende = () => { if (S.w.voll()) return nach(500, rundeEnde); if (S.nochmal) { sag('Und noch einer', 900); return zugStart(); } S.zeugWeg = false; S.cur = (S.cur + 1) % S.sp.length; zugStart(); };
    if (S.schicht) nach(w, () => { zahl(p, 3); text(b.x + b.n / 2, b.y + 1, '+3', false); Ton.schicht(); const m = S.w.meister(b.y); if (m >= 0) { zahl(S.sp[m], 2); } sag(`Schicht voll!${m >= 0 ? ` Am meisten gemauert: ${S.sp[m].name} +2` : ''}`, 1700); nach(1200, kran); }); else nach(w, kran);
  }

  // ---------- Werkzeug ----------
  function werkzeug(i) {
    const p = ich(), z = p.zeug[i]; if (z === 'samen') { S.zeugAn = S.zeugAn ? null : 'samen'; S.wahl = -1; S.geist = null; if (!S.w.st.some(b => b.p >= 0 && b.p !== S.cur)) { S.zeugAn = null; sag('Noch keine fremden Steine'); } if (S.plane && !S.zeugAn) nimm(4); return unten(); }
    p.zeug.splice(i, 1); S.zeugWeg = true;
    if (z === 'rupfen') { for (let k = S.blumen.length - 1; k >= 0; k--) if (S.blumen[k].p === S.cur) { const [f] = S.blumen.splice(k, 1); text(f.x, f.y + 0.5, '+2'); break; } p.blumen--; zahl(p, 2); Ton.kappen(); }
    if (z === 'kelle') { S.nochmal = true; sag('Nach diesem Stein kommt noch einer'); } if (z === 'schnur') { const q = S.sp[(S.cur + 1) % S.sp.length]; q.schnur = 1; sag(`${q.name === 'Du' ? 'Du hast' : q.name + ' hat'} dann nur einen Schlag`); } unten();
  }
  function saeen(b) { const p = ich(), q = S.sp[b.p]; p.zeug.splice(p.zeug.indexOf('samen'), 1); S.zeugWeg = true; S.zeugAn = null; q.blumen++; zahl(q, -2); blume(b.x + b.n / 2, b.y + 0.3, b.p, { wert: 2 }); text(b.x + b.n / 2, b.y + 1, '−2', true); sag(`Blümchen für ${q.name === 'Du' ? 'dich' : q.name}`, 1200); if (S.plane) nimm(4); unten(); }

  // ---------- Bots ----------
  function botZug() {
    const p = ich(); if (!S.zeugWeg) { const z = p.zeug.findIndex(k => k !== 'rupfen' || p.blumen); if (z >= 0 && Math.random() < 0.7) { const k = p.zeug[z]; if (k === 'samen') { const top = S.sp.filter(q => q !== p).sort((a, b) => b.taler - a.taler)[0], l = S.w.st.filter(b => b.p === top.i); if (l.length) saeen(l[Math.floor(Math.random() * l.length)]); } else werkzeug(z); } }
    const gaben = (x, y, n) => S.zettel.filter(z => z.art && z.y === y && z.x >= x && z.x < x + n).length * 1.5; let z = Bot.zug(S.w, S.pal, P.stufe, gaben), m = z.ab;
    if (z.wert < 0.8 && Math.random() < 0.7) { S.plane = true; S.planeLen = zieh(); z = Bot.zug(S.w, [S.planeLen], P.stufe, gaben, true); z.slot = 4; m = z.ab; sag('Bot greift unter die Plane', 900); }
    S.wahl = z.slot; S.ab = m; S.len = z.n; unten(); nach(350, () => { S.geist = probe({ x: z.x, y: z.y, n: z.n, p: S.cur }); Ton.nimm(); nach(620, setzen); });
  }

  // ---------- Ende ----------
  function rundeEnde() {
    const max = Math.max(...S.sp.map(p => p.zuege)), arm = S.sp.filter(p => p.zuege < max); if (arm.length && arm.length < S.sp.length) arm.forEach(p => { p.taler += TRINKGELD; });
    const l = S.sp.slice().sort((a, b) => b.taler - a.taler), top = l.filter(p => p.taler === l[0].taler); S.modus = 'ende'; S.phase = 'ende'; S.cur = -1; $('unten').hidden = true; $('kopf').hidden = true;
    $('kTitel').textContent = top.length > 1 ? `Gleichstand: ${top.map(p => p.name).join(' und ')}` : top[0].name === 'Du' ? 'Du gewinnst' : `${top[0].name} gewinnt`;
    const st = S.sp.slice().sort((a, b) => b.blumen - a.blumen), h = S.sp.slice().sort((a, b) => (b.genau || 0) - (a.genau || 0));
    $('kText').textContent = S.blumen.length ? `Die Mauer steht. ${S.blumen.length} Mal blüht es heraus.` : 'Die Mauer steht, und nichts blüht. Meisterarbeit!';
    $('tafel').innerHTML = l.map(p => `<div style="--c:${B.farben[p.i]};--o:${AUF[p.i]}">${zeichen(p.i)}<span>${p.name}</span><small>${p.blumen} Blümchen</small><b>${p.taler < 0 ? '−' : ''}${Math.abs(p.taler)}</b></div>`).join('');
    $('kExtra').textContent = [st[0].blumen > (st[1] ? st[1].blumen : 0) ? `Größter Strauß: ${st[0].name}.` : '', (h[0].genau || 0) > (h[1].genau || 0) ? `Ruhigste Hand: ${h[0].name}, ${h[0].genau} Mal auf der Schnur.` : '', arm.length && arm.length < S.sp.length ? `${TRINKGELD} Taler Trinkgeld für alle mit einem Stein weniger.` : ''].filter(Boolean).join(' ');
    $('kWeiter').textContent = 'Nochmal'; S.weiter = rundeStart; if (top.length === 1 && !top[0].bot) Bande.win(top[0].i); top[0].bot ? Ton.schade() : Ton.sieg(); karte();
  }
  function karte() { zeig('karte'); $('sag').classList.remove('da'); $('tafel').classList.toggle('eng', S.sp.length > 4 && S.cur === -1); B.oben = 8; B.unten = $('karte').querySelector('.blatt').offsetHeight; B.groesse(); }

  // ---------- Denkaufgaben ----------
  const STERN = 'M12 2l3 6.700 7.300.8-5.400 5 1.500 7.200L12 18l-6.400 3.700 1.500-7.200-5.400-5 7.300-.8z', sterne = n => [1, 2, 3].map(i => `<svg viewBox="0 0 24 24"${i > n ? ' class="leer"' : ''}><path d="${STERN}"/></svg>`).join('');
  const skizze = (plan, k = '') => { const h = plan.length, b = plan[0].length; let d = ''; plan.forEach((z, y) => { for (let x = 0; x < b; x++) if (z[x] === '#' || z[x] === 'S' || z[x] === 'N') { let n = 1; while (z[x + n] === z[x]) n++; if (z[x] !== 'N') { const o = y % 2 ? 2 : 0; for (let a = x; a < x + n;) { const e = Math.min(x + n, a + 4 - ((a + o) % 4)); d += `M${a + 0.12} ${y * 1.5 + 0.12}h${(e - a - 0.24).toFixed(2)}v1.26h-${(e - a - 0.24).toFixed(2)}z`; a = e; } } x += n - 1; } }); return `<svg ${k} viewBox="0 0 ${b} ${h * 1.5}"><path d="${d}"/></svg>`; };
  function aufgabenListe() { S.modus = 'liste'; zeig('aufgaben'); $('gitter').innerHTML = Aufgaben.map((a, i) => `<button data-a="${i}">${skizze(a.plan, 'class="m"')}<span>${a.name}</span><i aria-label="${P.sterne[i] || 0} von 3 Sternen">${sterne(P.sterne[i] || 0)}</i></button>`).join(''); }
  function aufgabe(i) { S.nr = i; const a = S.auf = Aufgaben[i]; S.modus = 'aufgabe'; S.phase = 'wahl'; S.vorrat = a.v.slice(); S.folge = []; S.sp = []; zeig(null); $('kopf').hidden = $('unten').hidden = false; S.w = null; S.blumen = []; S.wahl = -1; S.geist = null; unten(); leisteKlar(); bereich(); neueWand(a.plan, a.u); unten(); sag(a.u > 1 ? 'Fugen: ein halber Stein Abstand' : 'Fugen: ein Viertelstein Abstand', 2200); }
  const leisteKlar = () => { $('leiste').className = ''; };
  function blumenNeu() { const alt = S.blumen, da = S.w.blumen(); S.blumen = da.map(([x, y]) => alt.find(f => f.x === x && f.y === y) || (Ton.blume(x), { x, y, g: 0, nr: x * 5 + y * 3 })); }
  function mauern(x, y, n) { const neu = S.w.legen(x, y, n, -1); neu.forEach(belebe); S.vorrat[n]--; S.folge.push(neu[0]); S.geist = null; Ton.setz(); staub(neu[0], 6); if (neu.length > 1) Ton.kran(); blumenNeu(); S.orte = S.w.plaetze(S.len); if (!S.vorrat[S.wahl]) S.wahl = -1; unten(); if (S.w.voll()) { S.phase = 'warte'; nach(900, aufgabeEnde); } }
  function herunter(b) { S.w.weg(b); S.vorrat[b.n]++; S.folge = S.folge.filter(q => q !== b); if (S.wahl > 0) S.orte = S.w.plaetze(S.len); S.geist = null; Ton.nimm(); blumenNeu(); unten(); }
  function hilf() { const r = R.loese(S.w, S.vorrat); if (!r) { sag(r === null ? 'So geht es nicht mehr ohne Blümchen auf. Nimm Steine zurück.' : 'Da muss ich selbst grübeln. Nimm ein paar Steine zurück.', 2600); Ton.schade(); return; } const z = r.filter(q => S.w.geht(...q)).sort((a, b) => a[1] - b[1])[0]; if (z) mauern(...z); }
  function aufgabeEnde() {
    S.cur = 0;
    const f = S.blumen.length, n = f ? (f < 3 ? 2 : 1) : 3, weiter = S.nr + 1 < Aufgaben.length; P.sterne[S.nr] = Math.max(P.sterne[S.nr] || 0, n); merk(); S.modus = 'ende'; $('unten').hidden = $('kopf').hidden = true;
    $('kTitel').textContent = f ? (f === 1 ? 'Ein Blümchen' : `${f} Blümchen`) : 'Kein einziges Blümchen'; $('kText').textContent = f ? 'Steht, aber die Mauer blüht. Für drei Sterne darf nichts wachsen.' : 'Sauber gemauert.'; $('tafel').innerHTML = `<div class="st">${sterne(n)}</div>`; $('kExtra').textContent = '';
    $('kWeiter').textContent = f ? 'Nochmal' : weiter ? 'Nächste Aufgabe' : 'Alle Aufgaben'; S.weiter = f ? () => aufgabe(S.nr) : weiter ? () => aufgabe(S.nr + 1) : aufgabenListe; f ? Ton.gut() : Ton.sieg(); karte();
  }

  // ---------- Akkord ----------
  function akkord() { S.modus = 'akkord'; S.sp = []; S.zaehl = 0; S.leben = 2; S.phase = 'warte'; S.klopf = null; zeig(null); $('kopf').hidden = $('unten').hidden = false; leisteKlar(); unten(); bereich(); akkordWand(); nach(300, akkordStein); }
  function akkordWand() { const z = S.zaehl; neueWand(Array(9).fill(voll(12)), 1); S.reihe = []; for (let y = 0; y < 9; y++) { let x = 0; for (const n of y % 2 ? [2, 4, 4, 2] : [4, 4, 4]) { S.reihe.push([x, y, n]); x += n; } } S.zaehl = z; }
  function akkordStein() { if (!S.reihe.length) { sag('Mauer fertig, nächste!'); akkordWand(); } const [b] = S.w.legen(...S.reihe.shift(), -1); R.start(S.w, b); belebe(b); Ton.setz(); staub(b); klopfStart(b, S.zaehl < 8 ? 3 : S.zaehl < 20 ? 2 : 1); S.klopf.zahl = S.zaehl < 30; S.phase = 'klopf'; B.nah(b); if (S.zaehl === 8) sag('Ab jetzt nur noch zwei Schläge'); if (S.zaehl === 20) sag('Und jetzt ein einziger'); unten(); }
  function akkordWeiter(b, z) {
    S.phase = 'warte'; if (z < 0) { S.leben--; Ton.schief(); sag('Schief'); } else { S.zaehl++; z > 0 ? Ton.schnur() : 0; sag(z === 2 ? 'Ein Schlag, sitzt!' : z ? 'Auf der Schnur' : 'Geht so', 800); }
    if (S.leben < 0) { nach(700, () => { S.klopf = null; const neu = S.zaehl > P.akkord; if (neu) { P.akkord = S.zaehl; merk(); } S.modus = 'ende'; $('unten').hidden = $('kopf').hidden = true; $('kTitel').textContent = `${S.zaehl} ${S.zaehl === 1 ? 'Stein' : 'Steine'} im Akkord`; $('kText').textContent = neu ? 'Neuer Rekord!' : `Dein Rekord: ${P.akkord}`; S.cur = 0; $('tafel').innerHTML = ''; $('kExtra').textContent = ''; $('kWeiter').textContent = 'Nochmal'; S.weiter = akkord; neu ? Ton.sieg() : Ton.schade(); B.heim(); karte(); }); return; }
    unten(); nach(z < 0 ? 800 : 480, () => { S.klopf = null; akkordStein(); });
  }

  // ---------- Menü ----------
  const LEUTE = [[1, 'Gegen einen Bot'], [-3, 'Gegen drei Bots'], [2, 'Zu zweit'], [3, 'Zu dritt'], [4, 'Zu viert'], [5, 'Zu fünft'], [6, 'Zu sechst']];
  function menue() {
    S.modus = 'menue'; S.phase = ''; S.uhr = []; $('sag').classList.remove('da'); S.klopf = null; S.w = null; $('kopf').hidden = $('unten').hidden = true; zeig('menue');
    $('leute').innerHTML = LEUTE.map(([n, t]) => `<button role="radio" data-n="${n}" aria-checked="${P.leute === n}">${n > 1 ? `<u>${Bande.colors.slice(0, n).map(c => `<s style="--c:${c}"></s>`).join('')}</u>` : ''}${t}</button>`).join('');
    $('waende').innerHTML = WAENDE.map(w => `<button role="radio" data-w="${w.id}" aria-checked="${P.wand === w.id}">${skizze(w.plaene[w.id === 'garten' ? 1 : 0])}${w.name}<small>${w.min} Minuten</small></button>`).join('');
    $('stufe').hidden = P.leute > 1; $('stufe').innerHTML = [['leicht', 'Lehrling'], ['mittel', 'Geselle'], ['schwer', 'Meister']].map(([k, t]) => `<button role="radio" data-s="${k}" aria-checked="${P.stufe === k}">${t}</button>`).join('');
    $('sterne').textContent = `${Object.values(P.sterne).reduce((a, b) => a + b, 0)} von ${Aufgaben.length * 3} Sternen`; $('rekord').textContent = P.akkord ? `Rekord: ${P.akkord} Steine` : 'Wie viele gerade?'; B.groesse();
  }
  $('zeugliste').innerHTML = Object.entries(ZEUG).map(([k, [n, t]]) => `<div><span>${bildchen(k)}</span><p style="text-align:left;font-size:15px"><b>${n}.</b> ${t}</p></div>`).join('');
  const klick = (id, fn) => $(id).addEventListener('click', e => { Ton.an(); fn(e.target.closest('button'), e); });
  klick('leute', b => { if (b) { P.leute = Number(b.dataset.n); merk(); menue(); } }); klick('waende', b => { if (b) { P.wand = b.dataset.w; merk(); menue(); } }); klick('stufe', b => { if (b) { P.stufe = b.dataset.s; merk(); menue(); } });
  const los = () => { if (!P.hilfe) { P.hilfe = true; merk(); S.danach = rundeStart; zeig('hilfe'); } else rundeStart(); };
  klick('kLos', los); klick('kAufgaben', aufgabenListe); klick('kAkkord', akkord); klick('kHilfe', () => { S.danach = menue; zeig('hilfe'); }); klick('kHilfeZu', () => S.danach()); klick('kZurueck', menue); klick('gitter', b => b && aufgabe(Number(b.dataset.a)));
  klick('kWeiter', () => S.weiter()); klick('kAnders', menue); klick('kMenue', () => { S.halt = false; menue(); }); for (const b of document.querySelectorAll('[data-heim]')) b.addEventListener('click', () => Bande.home());
  const tonKnopf = () => { $('kTon').textContent = Ton.stumm ? 'Ton an' : 'Ton aus'; }; tonKnopf(); klick('kTon', () => { Ton.um(); tonKnopf(); });
  klick('kPause', () => { if (S.modus !== 'aufgabe' && S.modus !== 'akkord' && S.modus !== 'runde') return; S.halt = true; S.druck = null; if (S.klopf) S.klopf.hub = null; zeig('pause'); }); klick('kWeiterspielen', () => { S.halt = false; zeig(null); }); klick('kNeu', () => { S.halt = false; S.modus === 'aufgabe' ? aufgabe(S.nr) : S.modus === 'akkord' ? akkord() : rundeStart(); });
  klick('zeug', b => b && !b.disabled && S.phase === 'wahl' && werkzeug(Number(b.dataset.z)));
  klick('tun', b => { if (!b || b.disabled || S.halt) return; const t = b.dataset.t; if (t === 'passt' && S.phase === 'klopf') klopfEnde(); if (S.phase !== 'wahl') return; if (t === 'ab') kappen(); if (t === 'setz' && S.geist) { S.zeugAn = null; setzen(); } if (t === 'zurueck') herunter(S.folge[S.folge.length - 1]); if (t === 'hilf') hilf(); });

  // ---------- Finger: von der Palette ziehen, auf der Mauer schieben, klopfen ----------
  $('palette').addEventListener('pointerdown', e => {
    const b = e.target.closest('button'); if (!b || b.disabled || S.phase !== 'wahl' || S.halt) return; Ton.an(); e.preventDefault(); try { $('palette').setPointerCapture(e.pointerId); } catch (f) { /* unten() baut die Knöpfe neu, der Finger soll trotzdem gemeldet bleiben */ } if (b.dataset.p === 'plane') return plane(); const i = Number(b.dataset.p); if (S.wahl !== i || !S.geist) nimm(i); S.zug = { id: e.pointerId, y0: e.clientY, x0: e.clientX, hoch: false };
  });
  $('palette').addEventListener('keydown', e => { const b = e.target.closest('button'); if (!b || b.disabled || S.phase !== 'wahl' || (e.key !== 'Enter' && e.key !== ' ')) return; if (b.dataset.p === 'plane') plane(); else { nimm(Number(b.dataset.p)); if (S.orte[0]) fuehr(S.orte[0][0] + S.len / 2, S.orte[0][1] + 0.5); } });
  addEventListener('pointermove', e => {
    if (S.zug && e.pointerId === S.zug.id) { if (S.zug.hoch || e.clientY < S.zug.y0 - 22) { S.zug.hoch = true; const [x, y] = B.zurueck(e.clientX, e.clientY - 46); fuehr(x, y); } return; }
    const d = S.druck; if (!d || e.pointerId !== d.id) return;
    if (d.klopf) { const [x] = B.zurueck(e.clientX, 0); d.s = stelle(x); return; }
    if (d.mitte && (d.zieht || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 7)) { d.zieht = true; fuehr(d.mitte[0] + (e.clientX - d.x) / B.U, d.mitte[1] - (e.clientY - d.y) / B.RH); }
  });
  const stelle = x => { const b = S.klopf.b; return Math.max(-1, Math.min(1, (x - b.x) / b.n * 2 - 1)); };
  $('bild').addEventListener('pointerdown', e => {
    Ton.an(); if (S.halt || S.druck) return; const [x, y] = B.zurueck(e.clientX, e.clientY);
    if (S.phase === 'klopf' && S.klopf && !S.klopf.fertig && S.klopf.frei > 0) { S.druck = { id: e.pointerId, klopf: true, t: S.t, s: stelle(x) }; return; }
    if (S.phase !== 'wahl' || !S.w) return; const b = S.w.stein(Math.floor(x), Math.floor(y));
    if (S.zeugAn === 'samen') { if (b && b.p >= 0 && b.p !== S.cur) saeen(b); return; }
    if (S.modus === 'aufgabe' && b && b.art === '#' && !S.geist) { herunter(b); return; }
    const g = S.geist; S.druck = { id: e.pointerId, x: e.clientX, y: e.clientY, mx: x, my: y, mitte: g ? [g.x + g.n / 2, g.y + 0.5] : S.wahl >= 0 ? [x, y] : null }; if (S.wahl >= 0 && !g) fuehr(x, y); else if (S.wahl < 0 && S.modus === 'runde') sag('Zuerst unten einen Stein nehmen', 1200);
  });
  const los2 = e => {
    if (S.zug && e.pointerId === S.zug.id) { const z = S.zug; S.zug = null; if (z.hoch && e.clientY > innerHeight - B.unten + 8) { S.geist = null; unten(); } else if (z.hoch && S.geist && S.modus === 'aufgabe') mauern(S.geist.x, S.geist.y, S.geist.n); return; }
    const d = S.druck; if (!d || e.pointerId !== d.id) return; S.druck = null;
    if (d.klopf) { if (e.type === 'pointercancel' || !S.klopf || S.klopf.fertig) { if (S.klopf) S.klopf.hub = null; return; } schlag(d.s, hub(S.t - d.t)); unten(); const f = R.fehler(S.klopf.b); if (!S.klopf.frei || f <= 0.6 || Math.max(S.klopf.b.l, S.klopf.b.r) < -1) { S.klopf.frei = 0; nach(420, klopfEnde); } return; }
    if (S.geist && !d.zieht && d.mitte && S.wahl >= 0) fuehr(d.mx, d.my); if (S.modus === 'aufgabe' && S.geist) mauern(S.geist.x, S.geist.y, S.geist.n);
  };
  addEventListener('pointerup', los2); addEventListener('pointercancel', los2); addEventListener('contextmenu', e => e.preventDefault());

  // ---------- Takt ----------
  let alt = 0; function takt(ms) {
    requestAnimationFrame(takt); const roh = Math.min(0.05, (ms - alt) / 1000 || 0); alt = ms; if (S.halt && !S.zeigPause) return; const dt = roh * S.tempo; S.t += dt;
    for (const u of S.uhr.slice()) { u.ms -= dt * 1000; if (u.ms <= 0) { const i = S.uhr.indexOf(u); if (i >= 0) { S.uhr.splice(i, 1); u.fn(); } } }
    if (S.modus === 'menue' || !S.w) { B.titel(S.t, dt, $('menue').querySelector('.blatt').offsetHeight || 0); return; }
    if (S.druck && S.druck.klopf && S.klopf) { S.klopf.hub = hub(S.t - S.druck.t); S.klopf.s = S.klopf.b.n === 1 ? 0 : S.druck.s; }
    S.staub = S.staub.filter(p => p.a > 0); S.texte = S.texte.filter(n => n.a < 1.8); let y = 0; while (y < S.w.H - 1 && S.w.schichtVoll(y)) y++;
    B.bild({ t: S.t, dt, blumen: S.blumen, plaetze: S.phase === 'wahl' && S.wahl >= 0 && !S.geist ? S.orte.map(o => [...o, S.len]) : null, geist: S.geist, klopf: S.klopf, zettel: S.zettel, texte: S.texte, staub: S.staub, schnur: S.w.voll() ? null : y, markiere: S.zeugAn === 'samen' ? b => b.p >= 0 && b.p !== S.cur : null, frech: S.modus === 'ende' });
  }
  addEventListener('resize', () => { if (S.modus === 'ende') { B.unten = $('karte').querySelector('.blatt').offsetHeight; } else bereich(); B.groesse(); if (S.phase === 'klopf' && S.klopf) B.nah(S.klopf.b); });
  Bande.onPause(q => { S.halt = q || $('pause').classList.contains('da'); Ton.ruhe(q); }); document.addEventListener('visibilitychange', () => Ton.ruhe(document.hidden));
  window.Spiel = S; S.aufgabe = aufgabe; S.P = P; menue(); if (document.fonts) document.fonts.ready.then(() => S.modus === 'menue' && B.groesse()); requestAnimationFrame(takt);
})();
