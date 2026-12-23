/* Ablauf: Züge, Bedienung, Menüs, Speicher. */
(function () {
  'use strict';
  const R = Regeln, P = Plaene, F = Figuren, $ = id => document.getElementById(id), NAME = Bande.names, SP = 'tiefstapler.v1', { sp } = R;
  let M = { sterne: {}, gr: 'mittel', stufe: 'mittel', leute: 'b1', lauf: null, hilfe: 0 }; try { M = Object.assign(M, JSON.parse(localStorage.getItem(SP) || '{}')); } catch (e) { /* neu */ }
  const merk = () => { try { localStorage.setItem(SP, JSON.stringify(M)); } catch (e) { /* ohne Speicher */ } };
  const JOKER = { ueber: ['Überstunde', 'Nach dem Abladen gleich noch einmal graben.'], band: ['Flatterband', 'Ein offenes Feld sperren, bis du wieder dran bist.'], ruettel: ['Rüttler', 'Alles wackelt. Steile Wände stürzen ein, Fahnen auch.'] };
  const summe = l => l.reduce((a, b) => a + b[1], 0), zahl = (n, e, m) => n + ' ' + (n === 1 ? e : m);
  const S = window.Spiel = { modus: 'demo', phase: 'aus', tempo: 1, sp: [], cur: 0, n: 0, pausiert: false };
  let B = null, k = null, ziel = [6, -1.5], finger = null, strich = null, uhr = 0, frisch = {}, wackel = 0, font = null, dunkel = 0, knopf = '', stoff = 'lose';

  /* ---- Partie ---- */
  const leute = () => { const b = M.leute[0] === 'b', n = Number(M.leute.slice(1)); return b ? { mensch: 1, alle: n + 1 } : { mensch: n, alle: n }; };
  function wett() { const l = leute(); auf(new R.Grube(P.wett(Math.random() * 1e9 | 0, M.gr)), 'wett', Array.from({ length: l.alle }, (_, i) => ({ i, bot: i >= l.mensch, pt: 0, joker: ['ueber', 'band', 'ruettel'] })));
    S.start = Math.random() * S.sp.length | 0; S.cur = S.start; S.max = R.maxZuege(S.g); const a = l.alle; S.regen = a * (a > 3 ? 2 : 3) + 1 + (Math.random() * 3 | 0); if (S.g.plan.boden[1][0] !== 'lehm' || Math.random() < 0.5) { /* es regnet */ } else S.regen = 0; los(); }
  function auftrag(nr) { const a = P.AUFTRAG[nr], n = leute().mensch; auf(new R.Grube(a.plan), 'auftrag', Array.from({ length: n }, (_, i) => ({ i, bot: false, pt: 0, joker: [] }))); S.nr = nr; S.start = S.cur = 0; S.gold = P.ZIEL[nr][0]; S.max = P.ZIEL[nr][1]; S.patzer = 0; S.regen = a.regen; los(); }
  function auf(g, modus, l) { S.g = g; S.modus = modus; S.sp = l; S.n = 0; S.nassBis = 0; dunkel = 0; frisch = {}; font = null; k = null; ueberstunde = false; Bild.leer(); g.t = { x: g.plan.von + 1, y: -1.4, vx: 0, vy: 0 }; B = { i: 0, ger: 'tief', mx: 6, dreh: -1, seite: -1, rolle: 0 }; }
  function los() { zu(); $('kopf').hidden = $('unten').hidden = false; messen(); if (S.modus === 'auftrag') { const a = P.AUFTRAG[S.nr]; sag(a.name, 1500); } dran(); }
  let ueberstunde = false;
  function sichern() { if (S.modus === 'demo') return; M.lauf = { v: 1, modus: S.modus, g: S.g.ab(), sp: S.sp, cur: S.cur, n: S.n, start: S.start, max: S.max, gold: S.gold, nr: S.nr, patzer: S.patzer, regen: S.regen, nassBis: S.nassBis, dunkel, leute: M.leute }; merk(); }
  function weiter() { const o = M.lauf; try { auf(R.Grube.von(o.g), o.modus, o.sp); } catch (e) { M.lauf = null; merk(); return menue(); } M.leute = o.leute; Object.assign(S, { cur: o.cur, n: o.n, start: o.start, max: o.max, gold: o.gold, nr: o.nr, patzer: o.patzer, regen: o.regen, nassBis: o.nassBis }); dunkel = o.dunkel || 0; los(); }

  function dran() {
    const g = S.g, w = S.sp[S.cur]; if (g.band && g.band.wer === S.cur && !ueberstunde) g.band = null;
    if (g.alle || S.n >= S.max) return ende(); if (!ueberstunde) sichern(); S.phase = w.bot ? 'denkt' : 'wahl'; uhr = 0; S.feldwahl = false; B.i = S.cur; B.gef = []; B.rolle = 0; g.neu('tief', S.cur); B.ger = 'tief'; finger = null; ziel = [g.t.x, g.t.y]; bedien();
    if (S.modus !== 'demo') { if (S.sp.length > 1) Ton.hupe(S.cur); if (S.n || S.modus === 'wett') { if (ueberstunde) sag('Überstunde! Noch ein Löffel', 1200); else if (S.sp.length > 1) sag(w.bot ? NAME[S.cur] + ' überlegt' : S.sp.filter(q => !q.bot).length > 1 ? NAME[S.cur] + ' steigt ein' : 'Du bist dran', 1000); } }
  }
  function geraet(q) { if (S.phase !== 'wahl' || S.g.vol > 0.001) return; S.g.neu(q, S.cur); B.ger = q; Ton.tipp(); bedien(); }

  /* Löffel hoch und auf den Kipper */
  function hebe() { const g = S.g; if (S.phase === 'hebt') return; S.phase = 'hebt'; uhr = 0; finger = null; S.lohn = g.lohn(); B.gef = g.gef.slice(); const m = Object.entries(g.misch).sort((a, b) => b[1] - a[1])[0]; stoff = m ? m[0] : 'lose'; S.von = [g.t.x, g.t.y]; S.dumpX = Math.max(1.6, Math.min(10.4, g.t.x)); S.leer = g.vol < 0.01 || g.ger === 'hammer'; if (!S.leer) k = { i: S.cur, x: S.dumpX < 6 ? -4 : 16, von: S.dumpX < 6 ? -4 : 16, stoff: null, fuell: 0 }; g.klemmt = null; bedien(); Bild.kamera(6, 0, 1); }
  function gewertet() {
    const g = S.g, w = S.sp[S.cur], f = g.fahnen(S.cur), l = S.lohn, x = S.von[0], y = Math.min(0, S.von[1]) - 1.2; let nr = 0; const sagt = (s, gut, a, b) => Bild.zahl(a == null ? x : a, b == null ? y : b, s, gut, nr * 0.25, nr++);
    if (S.modus !== 'auftrag') { if (summe(l) <= 0 && !f.neu.length && !g.gef.length) l.push(['Leerfahrt', -1]); w.pt += summe(l); l.forEach(([s, n]) => sagt((n > 0 ? '+' : '') + n + ' ' + s, n > 0)); }
    else { const s = -summe(l.filter(q => q[1] < 0 && q[0] !== R.FUND.zwerg.name)); if (s) { S.patzer += s; } l.forEach(([s, n]) => { if (n < 0 && s !== R.FUND.zwerg.name) sagt(s + '!', false); else if (s !== 'Aushub' && s !== 'Fels geknackt') sagt(s + '!', true); }); }
    f.neu.forEach(q => { frisch[q] = Bild.zeit; sagt(S.modus === 'auftrag' ? 'Passt!' : '+' + g.wert[q], true, g.plan.von + q + 0.5, g.oben(sp(g.plan.von + q + 0.5)) - 1.3); }); gefallen(f.weg); if (f.neu.length) { Ton.fahne(); }
    if (g.gef.length) g.gef[0] === 'zwerg' ? Ton.zwerg() : Ton.fund();
    if (g.treffer.length) { const t = g.treffer[0]; sag({ gas: 'Gasleitung! Alle kurz raus', wasser: 'Wasserrohr! Die Grube läuft voll', strom: 'Stromkabel! Der Nächste gräbt im Dunkeln', kanal: 'Kanalrohr! Bitte nicht tief einatmen' }[t], 2200); if (t === 'strom') dunkel = 2; }
    S.phase = 'wertung'; uhr = -Math.max(0, nr - 1) * 0.3 - (g.treffer.length ? 1 : 0); bedien();
  }
  function gefallen(weg) { weg.forEach(([q, w]) => Bild.zahl(S.g.plan.von + q + 0.5, S.g.oben(sp(S.g.plan.von + q + 0.5)) - 0.9, 'Fahne weg!', false, 0.1)); if (weg.length) Ton.weg(); }
  function naechster() {
    const g = S.g; if (S.modus === 'demo') { if (g.alle || ++S.n > 40) return demo(); return dran(); }
    if (ueberstunde === 1) { ueberstunde = 2; return dran(); } ueberstunde = false; S.n++; if (dunkel) dunkel--; if (g.alle || S.n >= S.max) return ende(); S.cur = (S.cur + 1) % S.sp.length;
    if (g.nass && S.n >= S.nassBis) { g.nass = false; } if (S.regen && S.n === S.regen) { g.nass = true; S.nassBis = S.n + Math.max(2, S.modus === 'auftrag' ? 4 : S.sp.length); S.regen = S.modus === 'auftrag' ? 0 : S.n + S.sp.length * 4 + 1; if (g.wasser != null) g.wasser = Math.max(0.4, g.wasser - 0.25); Ton.donner(); sag('Regen! Alles hält schlechter', 1700); S.phase = 'wetter'; uhr = 0; bedien(); return; }
    dran();
  }
  function ende() {
    S.phase = 'ende'; M.lauf = null; Ton.motor(0, 0, 0); $('unten').hidden = true; const g = S.g; Bild.kamera(6, 0, 1); let titel, text = '', extra = '', h = '';
    if (S.modus === 'auftrag') {
      const fertig = g.alle, st = fertig ? [1, S.n <= S.gold ? 1 : 0, S.patzer === 0 ? 1 : 0] : [0, 0, 0], alt = M.sterne[S.nr] || [0, 0, 0]; M.sterne[S.nr] = st.map((q, i) => q || alt[i]); titel = fertig ? 'Abgenommen!' : 'Feierabend'; if (!fertig) text = zahl(g.fl.filter(q => q < 0).length, 'Feld ist', 'Felder sind') + ' noch offen. Der Bauherr schaut enttäuscht hinein.';
      h = '<ol>' + [['Alles im grünen Band', st[0]], [`Höchstens ${S.gold} Löffel (gebraucht: ${S.n})`, st[1]], [S.patzer ? `Kein Schaden (es waren ${S.patzer} Taler)` : 'Kein Schaden', st[2]]].map(([t, q]) => `<li>${q ? F.stern : F.stern.replace('<svg', '<svg class="leer"')}<span>${t}</span></li>`).join('') + '</ol>'; $('kWeiter').textContent = fertig && S.nr + 1 < P.AUFTRAG.length ? 'Nächster Auftrag' : 'Noch einmal'; $('kAnders').textContent = 'Alle Aufträge'; fertig ? Ton.sieg() : Ton.schade();
    } else {
      const e = S.sp.map(q => ({ ...q, ges: q.pt + g.fahnenwert(q.i), f: g.fl.filter(v => v === q.i).length })).sort((a, b) => b.ges - a.ges || b.f - a.f), top = e.filter(q => q.ges === e[0].ges && q.f === e[0].f), solo = S.sp.filter(q => !q.bot).length === 1;
      titel = top.length > 1 ? 'Gleich tief gestapelt!' : solo ? e[0].bot ? NAME[e[0].i] + ' war besser' : 'Gewonnen!' : NAME[e[0].i] + ' gewinnt!'; if (!g.alle) text = 'Feierabend. Die restlichen Felder gräbt morgen wer anderer.';
      h = e.map(q => `<div style="--c:${F.C[q.i]};--o:${F.schrift(q.i)}">${F.maul(q.i)}<span>${NAME[q.i]}</span><small>${zahl(q.f, 'Fahne', 'Fahnen')}</small><b>${q.ges}</b></div>`).join(''); top.forEach(q => { if (!q.bot) Bande.win(q.i); }); $('kWeiter').textContent = 'Nächste Grube'; $('kAnders').textContent = 'Anders spielen'; solo && e[0].bot ? Ton.schade() : Ton.sieg();
    }
    merk(); $('kTitel').textContent = titel; $('kText').textContent = text; $('kExtra').textContent = extra; $('tafel').innerHTML = h; $('tafel').className = S.modus === 'wett' && S.sp.length > 4 ? 'eng' : ''; setTimeout(() => { if (S.phase === 'ende') { zeig('karte'); messen($('karte').firstElementChild.offsetHeight); } }, 700);
  }

  /* ---- Joker ---- */
  function joker(j, feld) {
    const w = S.sp[S.cur], g = S.g; if (!w.joker.includes(j)) return false; if (j === 'band') { if (g.fl[feld] >= 0) return false; g.band = { k: feld, wer: S.cur }; sag(NAME[S.cur] + ' sperrt ein Feld', 1200); Ton.tipp(); }
    if (j === 'ueber') { ueberstunde = 1; Ton.hupe(S.cur); }
    if (j === 'ruettel') { g.ruettelt = true; Ton.ruettel(); wackel = 0.9; S.zurueck = S.phase; S.phase = 'ruettelt'; uhr = 0; sag('Der Rüttler!', 1000); }
    w.joker = w.joker.filter(q => q !== j); S.feldwahl = false; bedien(); return true;
  }
  function botjoker(z) {
    const g = S.g, w = S.sp[S.cur], r = Math.random; if (S.modus === 'demo' || M.stufe === 'leicht') return false;
    if (w.joker.includes('ruettel') && r() < 0.6) { const q = g.kopie(); q.ruettelt = true; q.ruhe(); const f = q.fahnen(-1).weg; if (f.filter(v => v[1] !== S.cur).length > 2 * f.filter(v => v[1] === S.cur).length) return joker('ruettel'); }
    if (w.joker.includes('ueber') && S.n > S.sp.length && r() < 0.35) joker('ueber');
    if (w.joker.includes('band') && r() < 0.5) { let b = -1, m = 0; g.fl.forEach((f, i) => { if (f >= 0 || (z && g.feld(z.x) === i)) return; const q = g.rest(i); if (q.mittel < 0.45 && q.mittel > 0.1 && g.wert[i] > m) { m = g.wert[i]; b = i; } }); if (b >= 0) joker('band', b); }
    return false;
  }

  /* ---- Takt ---- */
  function schritt(h) {
    const g = S.g; if (!g) return; uhr += h; if (wackel > 0) wackel -= h; let grab = 0;
    if (S.phase === 'wahl' || S.phase === 'gräbt') {
      if (S.phase === 'gräbt') { const q = uhr < 12 && strich(); if (!q) { ziel = null; } else ziel = q; }
      if (!ziel) { hebe(); return; } const vor = g.vol, x0 = g.t.x, y0 = g.t.y, voll = g.tick(ziel[0], ziel[1]); grab = Math.min(1, (g.vol - vor) * 60); const tempo = Math.hypot(g.t.x - x0, g.t.y - y0) * 60;
      B.schlag = g.schlag; if (g.schlag) { Ton.meissel(); if (Math.random() < 0.4) Bild.brocken(g.t.x, g.t.y, 'fels', 2, 3); } else if (grab > 0.05 && Math.random() < 0.5) Bild.brocken(g.t.x, g.oben(sp(g.t.x)) - 0.1, g.l[sp(g.t.x)] > 0.03 ? 'lose' : g.art(sp(g.t.x), g.t.y), 1, 1.6); if (g.stein && g.ger !== 'hammer') { Ton.klonk(); if (S.phase === 'wahl') hinweis('Fels. Da hilft nur der Meißel.'); } if (g.klemmt) { Ton.klonk(); if (S.phase === 'wahl') hinweis(R.FUND[g.klemmt.t].name + '! Dafür muss der Löffel leer sein.'); g.klemmt = null; } if (g.haelt && S.phase === 'wahl') hinweis('Hier ist abgesperrt.');
      if (g.gef.length > B.gef.length) { B.gef = g.gef.slice(); Ton.fund(); Bild.brocken(g.t.x, g.t.y, '#ffd21f', 12, 4); } if (g.treffer.length && !font) { const q = g.rohre.find(q => q.kaputt && q.t === g.treffer[g.treffer.length - 1]); font = { x: q.x, y: q.y, f: { gas: '#fff3a8', wasser: '#5bb4ff', strom: '#ffd21f', kanal: '#8d7a3f' }[q.t], bis: Bild.zeit + 2.4 }; Ton.aua(q.t); wackel = 0.4; hebe(); return; }
      B.last = Math.min(1, grab * 1.5 + tempo * 0.12); if (S.modus !== 'demo') Ton.motor(1, B.last, B.schlag ? 0 : Math.min(1, grab * 1.6), g.imBoden && ['kies', 'fels'].includes(g.art(sp(g.t.x), g.t.y)));
      if (voll) hebe();
    } else if (S.phase === 'denkt') { if (uhr > 0.55 / S.tempo) { const z = Bot.zug(g, S.cur, S.modus === 'demo' ? 'mittel' : M.stufe); if (botjoker(z)) return; if (!z) { S.lohn = []; S.von = [g.t.x, g.t.y]; return gewertet(); } g.neu(z.ger, S.cur); B.ger = z.ger; strich = Bot.strich(g, z); S.phase = 'gräbt'; uhr = 0; bedien(); } }
    else if (S.phase === 'hebt') {
      const d = S.leer ? 0.5 : 1.75, p = Math.min(1, uhr / d), e = q => q < 0 ? 0 : q > 1 ? 1 : q * q * (3 - 2 * q), hoch = e(p / (S.leer ? 1 : 0.42)); g.t.x = S.von[0] + (S.dumpX - S.von[0]) * hoch; g.t.y = S.von[1] + (Math.min(-2.3, g.g[sp(S.dumpX)] - 2.1) - S.von[1]) * hoch; B.rolle = S.leer ? 0 : e(p * 6) * (1 - e((p - 0.5) * 7)); Ton.motor(S.modus !== 'demo', 0.5 * (1 - p), 0);
      if (k) { k.x = k.von + (S.dumpX + 0.55 - k.von) * e(p / 0.42); if (p > 0.55 && !k.stoff) { k.stoff = stoff; k.fuell = 0.2; Ton.kipp(); Bild.brocken(S.dumpX, -1.7, stoff, 26, 2.2); B.gef = []; } if (k.stoff) k.fuell = Math.min(Math.max(0.35, g.vol / 0.6), k.fuell + h * 3); }
      if (p >= 1) { if (k) k.ab = 0; S.phase = 'rutscht'; uhr = 0; S.rutsch = 0; }
    } else if (['rutscht', 'wetter', 'ruettelt'].includes(S.phase)) { const r = g.rutsch(); if (r) { S.rutsch = (S.rutsch || 0) + 1; if (S.rutsch === 9) Ton.rutsch(); } if ((!r && uhr > (S.phase === 'rutscht' ? 0.1 : 1)) || uhr > 5) { S.rutsch = 0; if (S.phase === 'rutscht') gewertet(); else { gefallen(g.fahnen(-1).weg); if (S.phase === 'ruettelt') { g.ruettelt = false; S.phase = S.sp[S.cur].bot ? 'denkt' : 'wahl'; uhr = -0.3; bedien(); } else dran(); } } }
    else if (S.phase === 'wertung') { Ton.motor(S.modus !== 'demo', 0, 0); if (uhr > 0.75) naechster(); }
    if (k && k.ab != null) { k.ab += h * 5; k.x += k.ab * h * (k.von < 0 ? 1 : 1); if (k.x > 17) k = null; }
    if (font && Bild.zeit > font.bis) font = null;
    /* Der Bagger fährt mit, damit der Arm reicht */
    const t = g.t; if (t.x > 6.6) B.seite = 1; else if (t.x < 5.4) B.seite = -1; const soll = Math.max(1.3, Math.min(10.7, t.x - B.seite * Math.max(2, Math.min(3.1, Math.abs(t.x - B.mx))))); B.mx += (soll - B.mx) * Math.min(1, h * 6); B.dreh += (B.seite - B.dreh) * Math.min(1, h * 9); B.x = t.x; B.y = t.y; B.fuell = S.phase === 'hebt' && k && k.stoff ? 0 : ['rutscht', 'wertung', 'denkt'].includes(S.phase) ? 0 : g.vol / R.GERAET[g.ger].voll; if (g.vol && S.phase !== 'hebt') { let a = 0; for (const q in g.misch) if (g.misch[q] > a) { a = g.misch[q]; B.stoff = q; } }
  }
  let alt = 0, rest = 0;
  function bild(t) {
    requestAnimationFrame(bild); const dt = Math.min(0.05, (t - alt) / 1000 || 0); alt = t; if (!S.g) return;
    if (!S.pausiert) { rest += dt * S.tempo * (S.modus !== 'demo' && S.phase !== 'ende' && S.sp[S.cur].bot ? 1.5 : 1); while (rest > 1 / 60) { rest -= 1 / 60; schritt(1 / 60); } }
    const g = S.g, gr = S.phase === 'wahl' || S.phase === 'gräbt'; if (gr && S.modus !== 'demo') { if (finger && finger.weit || g.vol > 0 || S.phase === 'gräbt') Bild.nahe(g.t.x, g.t.y); else Bild.kamera(6, 0, 1); knopfstand(); }
    let tiefe = null; if (S.phase === 'wahl' && !S.feldwahl && g.feld(g.t.x) >= 0 && g.t.y > g.oben(sp(g.t.x)) - 0.12) tiefe = g.p[sp(g.t.x)] - g.t.y;
    Bild.male({ g, b: B, k, leute: S.modus === 'demo' ? [1, 2, 3, 4, 5] : S.sp.map(q => q.i), cur: S.cur, frisch, tiefe, wackel: wackel > 0, dunkel: dunkel === 1 && gr, feldwahl: S.feldwahl, ohneWerte: S.modus === 'auftrag', fontaene: font }, S.pausiert ? 0 : dt);
  }

  /* ---- Finger: der Löffel macht die Bewegung nach, der Finger verdeckt also nichts ---- */
  const cv = $('bild');
  cv.addEventListener('pointerdown', e => {
    Ton.an(); if (S.phase !== 'wahl' || S.pausiert || finger) return; const [x] = Bild.her(e.clientX, e.clientY), g = S.g; if (S.feldwahl) { const q = g.feld(x); if (q >= 0 && !joker('band', q)) sag('Dieses Feld ist schon fertig', 1000); return; }
    finger = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY }; try { cv.setPointerCapture(e.pointerId); } catch (q) { /* egal */ }
    if (g.vol < 0.001 && Math.abs(x - g.t.x) > 0.8) { const q = Math.max(0.4, Math.min(11.6, x)); ziel = [q, Math.min(g.oben(sp(q)), g.oben(sp(g.t.x))) - 0.5]; finger.warte = q; }
  });
  cv.addEventListener('pointermove', e => {
    if (!finger || finger.id !== e.pointerId || S.phase !== 'wahl') return; const g = S.g, s = 0.95 / Bild.S, dx = (e.clientX - finger.x) * s, dy = (e.clientY - finger.y) * s; finger.x = e.clientX; finger.y = e.clientY; if (Math.hypot(e.clientX - finger.x0, e.clientY - finger.y0) > 8) finger.weit = true;
    let x = ziel[0] + dx, y = ziel[1] + dy; const drin = g.t.y > g.oben(sp(g.t.x)) - 0.1, m = drin ? 0.75 : 3, a = x - g.t.x, b = y - g.t.y, l = Math.hypot(a, b); if (l > m) { x = g.t.x + a * m / l; y = g.t.y + b * m / l; } ziel = [Math.max(0.2, Math.min(11.8, x)), Math.max(-3.2, Math.min(5, y))];
  });
  const hoch = e => { if (finger && finger.id === e.pointerId) finger = null; }; cv.addEventListener('pointerup', hoch); cv.addEventListener('pointercancel', hoch);
  for (const t of ['touchstart', 'touchmove']) cv.addEventListener(t, e => e.preventDefault(), { passive: false });

  /* ---- Anzeige ---- */
  let sagT = 0, hinT = 0; function sag(t, ms) { $('sag').innerHTML = '<span></span>'; $('sag').firstChild.textContent = t; $('sag').classList.add('da'); clearTimeout(sagT); sagT = setTimeout(() => $('sag').classList.remove('da'), (ms || 1200) / Math.min(2, S.tempo)); }
  function hinweis(t) { $('tipp').textContent = t; clearTimeout(hinT); hinT = setTimeout(() => { if (S.phase === 'wahl') $('tipp').textContent = tipp(); }, 2200); }
  const tipp = () => S.feldwahl ? 'Tipp auf das Feld, das du sperren willst.' : dunkel === 1 ? 'Kein Strom, kein Licht. Viel Glück.' : B.ger === 'glatt' ? 'Halb so groß, gräbt nie zu tief.' : B.ger === 'hammer' ? 'Macht aus Fels losen Schutt.' : S.n < S.sp.length ? 'Wisch über den Boden.' : 'Ein Löffel voll, dann ist der Nächste dran.';
  function bedien() {
    if (S.modus === 'demo') return; const g = S.g, w = S.sp[S.cur], ich = S.phase === 'wahl', f = S.phase === 'ende';
    document.documentElement.style.setProperty('--wer', F.C[S.cur]); document.documentElement.style.setProperty('--auf', F.schrift(S.cur));
    $('wer').textContent = S.modus === 'auftrag' && S.sp.length === 1 ? P.AUFTRAG[S.nr].name : NAME[S.cur]; $('tipp').textContent = ich ? S.modus === 'auftrag' && !S.n && g.vol < 0.001 ? P.AUFTRAG[S.nr].text : tipp() : w.bot ? 'gräbt gerade' : '';
    $('leiste').className = S.sp.length > 3 ? 'viele' : ''; const u = Math.max(0, S.max - S.n);
    $('leiste').innerHTML = S.modus === 'wett' ? S.sp.map(q => `<div class="wer${q.i === S.cur && !f ? ' dran' : ''}" style="--c:${F.C[q.i]};--o:${F.schrift(q.i)}" aria-label="${NAME[q.i]}: ${q.pt + g.fahnenwert(q.i)}">${F.maul(q.i)}<span>${q.pt + g.fahnenwert(q.i)}</span></div>`).join('') : `<div class="info">${F.maul(S.cur)}<div class="${u < 4 ? 'knapp' : ''}"><b>${u}</b>Löffel übrig</div><div><b>${g.fl.filter(q => q >= 0).length}/${g.fl.length}</b>Felder</div><div class="${S.patzer ? 'knapp' : ''}"><b>${S.patzer}</b>Schaden</div></div>`;
    const bis = S.regen - S.n; $('wetter').hidden = !(g.nass || (S.regen && bis <= Math.max(3, S.sp.length) && bis > 0) || S.modus === 'wett' && u <= 5); $('wetter').textContent = g.nass ? 'Regen, noch ' + zahl(Math.max(1, S.nassBis - S.n), 'Zug', 'Züge') : S.regen && bis <= Math.max(3, S.sp.length) && bis > 0 ? 'Regen in ' + zahl(bis, 'Zug', 'Zügen') : 'Feierabend in ' + zahl(u, 'Zug', 'Zügen');
    const fels = Bot.felsda(g), L = g.plan.boden.some(q => q[0] === 'fels') ? ['tief', 'glatt', 'hammer'] : ['tief', 'glatt'], N = { tief: 'Tief', glatt: 'Glatt', hammer: 'Meißel' };
    $('geraet').innerHTML = L.map(q => `<button role="radio" data-g="${q}" aria-checked="${B.ger === q}" aria-label="${R.GERAET[q].name}" ${!ich || g.vol > 0.001 && B.ger !== q || q === 'hammer' && !fels ? 'disabled' : ''}>${F.ZEICHEN[q]}${N[q]}</button>`).join('');
    $('joker').innerHTML = w.bot || S.modus !== 'wett' ? '' : w.joker.map(j => `<button data-j="${j}" aria-label="${JOKER[j][0]}" aria-pressed="${j === 'band' && S.feldwahl}" ${ich && g.vol < 0.001 && !(j === 'ueber' && ueberstunde) ? '' : 'disabled'}>${F.ZEICHEN[j]}</button>`).join(''); knopf = ''; knopfstand();
  }
  function knopfstand() { const g = S.g, ich = S.phase === 'wahl', l = g.vol > 0.001 ? summe(g.lohn()) : 0, v = Math.round(g.vol / R.GERAET[g.ger].voll * 20) / 20, s = [ich, g.vol > 0.001, l, v].join(); if (s === knopf) return; const erst = knopf.split(',')[1] !== String(g.vol > 0.001) && knopf; knopf = s; const b = $('kAb'); b.disabled = !ich; b.className = g.vol > 0.001 ? '' : 'leer'; b.style.setProperty('--f', v); b.children[1].textContent = g.vol > 0.001 ? 'Abladen' : 'Auslassen'; b.children[2].textContent = g.vol > 0.001 && S.modus === 'wett' ? zahl(l, 'Taler', 'Taler') : ''; if (erst) bedien(); }
  function messen(u) { Bild.lage($('kopf').hidden ? 60 : 58 + $('kopf').firstElementChild.offsetTop - 8, u || ($('unten').hidden ? 0 : $('unten').offsetHeight), Math.max(8.2, Math.min(12, S.g.plan.felder + 2.4))); }
  addEventListener('resize', () => S.g && messen($('menue').classList.contains('da') ? $('menue').lastElementChild.offsetHeight : 0));

  /* ---- Menüs ---- */
  const zu = () => document.querySelectorAll('.lage').forEach(q => q.classList.remove('da')), zeig = id => { zu(); $(id).classList.add('da'); };
  function demo() { auf(new R.Grube(P.wett(Math.random() * 1e9 | 0, 'mittel')), 'demo', [0, 1, 2].map(i => ({ i, bot: true, pt: 0, joker: [] }))); Bild.kamera(6, 0, 1, true); messen($('menue').lastElementChild.offsetHeight || 380); dran(); }
  function menue() { Ton.motor(0, 0, 0); S.pausiert = false; $('kopf').hidden = $('unten').hidden = $('wetter').hidden = true; zeig('menue'); malMenue(); demo(); }
  const W = [['b1', 'Gegen 1 Computer'], ['b3', 'Gegen 3 Computer'], ['m2', 'Zu zweit'], ['m3', 'Zu dritt'], ['m4', 'Zu viert'], ['m5', 'Zu fünft'], ['m6', 'Zu sechst']];
  function malMenue() {
    $('leute').innerHTML = W.map(([w, t]) => `<button role="radio" data-w="${w}" aria-checked="${M.leute === w}">${w[0] === 'm' ? '<u>' + Array.from({ length: +w[1] }, (_, i) => i < 3 || +w[1] < 5 ? F.maul(i) : '').join('') + '</u>' : ''}<span>${w[0] === 'm' ? t.replace('Zu ', 'Zu ') : t}</span></button>`).join('');
    const r = (id, o, f) => { $(id).innerHTML = o.map(([w, t]) => `<button role="radio" data-w="${w}" aria-checked="${M[f] === w}">${t}</button>`).join(''); }; r('groesse', [['klein', 'Klein'], ['mittel', 'Mittel'], ['gross', 'Groß']], 'gr'); r('stufe', [['leicht', 'Lehrling'], ['mittel', 'Geselle'], ['schwer', 'Meister']], 'stufe'); $('stufe').classList.toggle('aus', M.leute[0] !== 'b');
    const s = Object.values(M.sterne).flat().reduce((a, b) => a + b, 0); $('sterne').textContent = (leute().mensch > 1 ? 'Alle gemeinsam, ' : 'Allein, ') + s + ' von ' + P.AUFTRAG.length * 3 + ' Sternen';
  }
  for (const [id, f] of [['leute', 'leute'], ['groesse', 'gr'], ['stufe', 'stufe']]) $(id).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; Ton.an(); Ton.tipp(); M[f] = b.dataset.w; merk(); malMenue(); });
  function liste() {
    const st = P.AUFTRAG.map((_, i) => (M.sterne[i] || []).reduce((a, b) => a + b, 0)); let frei = 3; st.forEach((q, i) => { if (q) frei = Math.max(frei, i + 4); });
    $('aText').textContent = leute().mensch > 1 ? 'Reihum graben, gemeinsam gewinnen.' : 'Du allein gegen die Baugrube.';
    $('gitter').innerHTML = P.AUFTRAG.map((a, i) => { const p = a.plan, f = Bild.FARBE, l = p.form.map(([x, y]) => `L${((x - 0.6) * 10).toFixed(1)} ${(18 + y * 11).toFixed(1)}`).join(''), g = p.gelaende ? p.gelaende.map(([x, y]) => `L${((x - 0.6) * 10).toFixed(1)} ${(18 + y * 11).toFixed(1)}`).join('') : ''; return `<button data-a="${i}" ${i >= frei ? 'disabled' : ''}><svg class="m" viewBox="0 0 108 50" preserveAspectRatio="none"><path d="M0 0h108v50H0z" fill="#ffd2bd"/><path d="M-5 60V18${g}L113 18V60z" fill="${f[p.boden[1][0]]}"/><path d="M-5 60V40H113V60z" fill="${f[p.boden[2][0]]}"/><path d="M${(p.von - 0.6) * 10} 18${l}" fill="none" stroke="#2a1a2e" stroke-width="7" stroke-linejoin="round"/><path d="M${(p.von - 0.6) * 10} 18${l}" fill="none" stroke="#4dff9a" stroke-width="4" stroke-linejoin="round"/></svg><span>${a.name.replace(/(?<=Maulwurfs|Reihenhaus|Plansch)(?=hügel|keller|becken)/, '&shy;')}</span><i>${[0, 1, 2].map(q => q < st[i] ? F.stern : F.stern.replace('<svg', '<svg class="leer"')).join('')}</i></button>`; }).join(''); zeig('auftraege');
  }
  $('gitter').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { Ton.an(); mitHilfe(() => auftrag(+b.dataset.a)); } });
  let nachHilfe = null; function mitHilfe(f) { if (M.hilfe) return f(); M.hilfe = 1; merk(); hilfe(f); }
  function hilfe(f) { nachHilfe = f; zeig('hilfe'); $('hilfe').firstElementChild.scrollTop = 0; }
  $('zeugliste').innerHTML = '<h3>Geräte</h3>' + [['tief', '<b>Tieflöffel:</b> groß und grob. Kann zu tief graben.'], ['glatt', '<b>Glattlöffel:</b> halb so viel, hält aber genau am Band an.'], ['hammer', '<b>Meißel:</b> nur für Fels. Den Schutt darf dann jeder holen.']].map(([z, t]) => `<div><i>${F.ZEICHEN[z]}</i><span>${t}</span></div>`).join('') + '<h3>Einmal pro Wettbaggern</h3>' + Object.entries(JOKER).map(([z, t]) => `<div><i>${F.ZEICHEN[z]}</i><span><b>${t[0]}:</b> ${t[1]}</span></div>`).join('');
  const klick = (id, f) => $(id).addEventListener('click', () => { Ton.an(); f(); });
  klick('kLos', () => mitHilfe(wett)); klick('kAuftraege', liste); klick('kZurueck', menue); klick('kHilfe', () => hilfe(menue)); klick('kHilfeZu', () => { const f = nachHilfe || menue; nachHilfe = null; f(); });
  klick('kAb', () => { if (S.phase === 'wahl') { if (S.g.vol > 0.001) hebe(); else { S.lohn = []; S.von = [S.g.t.x, S.g.t.y]; S.phase = 'rutscht'; uhr = 0; bedien(); } } });
  $('geraet').addEventListener('click', e => { const b = e.target.closest('button'); if (b) geraet(b.dataset.g); });
  $('joker').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || S.phase !== 'wahl' || S.g.vol > 0.001) return; if (b.dataset.j === 'band') { S.feldwahl = !S.feldwahl; Ton.tipp(); bedien(); } else joker(b.dataset.j); });
  klick('kWeiter', () => { if (S.modus === 'auftrag') auftrag(S.g.alle ? (S.nr + 1 < P.AUFTRAG.length ? S.nr + 1 : S.nr) : S.nr); else wett(); }); klick('kAnders', () => S.modus === 'auftrag' ? (menue(), liste()) : menue());
  const halt = q => { if (S.modus === 'demo' || S.phase === 'ende') return; S.pausiert = q; Ton.ruhe(q); if (q) { $('kTon').textContent = Ton.stumm ? 'Ton an' : 'Ton aus'; zeig('pause'); } else zu(); };
  klick('kPause', () => { finger = null; halt(true); }); $('kWeiterspielen').addEventListener('click', () => halt(false)); $('kNeu').addEventListener('click', () => { halt(false); S.modus === 'auftrag' ? auftrag(S.nr) : wett(); }); $('kTon').addEventListener('click', () => { Ton.um(); $('kTon').textContent = Ton.stumm ? 'Ton an' : 'Ton aus'; }); $('kMenue').addEventListener('click', () => { halt(false); menue(); });
  document.querySelectorAll('[data-heim]').forEach(b => b.addEventListener('click', () => Bande.home())); Bande.onPause(q => { S.pausiert = q || $('pause').classList.contains('da'); Ton.ruhe(S.pausiert); finger = null; }); document.addEventListener('visibilitychange', () => { if (document.hidden) { finger = null; Ton.ruhe(true); } else if (!S.pausiert) Ton.ruhe(false); });

  Object.assign(S, { wett, auftrag, joker, menue, liste, M, ziel: (x, y) => { ziel = [x, y]; }, bagger: () => B });
  if (Bande.players) M.leute = Bande.players === 1 ? (M.leute[0] === 'b' ? M.leute : 'b1') : 'm' + Bande.players;
  menue(); requestAnimationFrame(bild);
  if (M.lauf && M.lauf.v === 1 && (!Bande.players || M.lauf.sp.filter(q => !q.bot).length === Bande.players)) { const b = document.createElement('button'); b.className = 'gross'; b.id = 'kForts'; b.textContent = 'Weiterbaggern'; b.addEventListener('click', () => { Ton.an(); b.remove(); weiter(); }); $('menue').lastElementChild.prepend(b); $('kLos').classList.add('zweit'); $('kLos').addEventListener('click', () => b.remove()); messen($('menue').lastElementChild.offsetHeight); }
})();
