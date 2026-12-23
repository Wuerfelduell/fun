/* Wandstreit: 2 bis 6 Leute, eine Wand. Reihum rollt jeder mit einer Ladung Farbe, von der eigenen Fläche aus.
   Regeln.* rechnet ohne Bild, darunter die Oberfläche. Nasse fremde Farbe wird Matsch, trockene fremde wird deine, doppelt Gestrichenes hält einmal stand. */
(() => {
  const GB = 116, GH = 134, N = GB * GH, HB = 6, HH = 2, LADUNG = 980, MATSCH = 9, RUNDEN = { 2: 7, 3: 6, 4: 5, 5: 4, 6: 4 };
  const { ri, rnd, wahl, enge, Ton, ruck } = Hand, { kasten, linie, kreis, text, flaeche, F } = Hand.zeichen;
  let S = null, lauf = 0;

  // ---------- Regeln ----------
  function partie(menschen) {
    const n = menschen === 1 ? 3 : menschen, fx = ri(20, 62), fy = ri(24, 66), s = { n, menschen, wer: new Int8Array(N).fill(-1), dick: new Uint8Array(N), nass: new Int16Array(N).fill(-99), zugz: new Int16Array(N).fill(-1), folie: new Int16Array(N).fill(-1), sperre: new Uint8Array(N), zug: 0, runden: RUNDEN[n], last: LADUNG, extra: Array.from({ length: n }, () => ({ beutel: 1, folie: 1, voll: 1 })), rahmen: [], frei: 0, fenster: [fx, fy, 34, 42] };
    for (let y = fy; y < fy + 42; y++) for (let x = fx; x < fx + 34; x++) s.sperre[y * GB + x] = 1;
    for (let v = 0; s.rahmen.length < 3 && v < 900; v++) { const b = ri(18, 24), h = ri(16, 24), x = ri(5, GB - b - 5), y = ri(5, GH - h - 5); const frei = (a) => x > a[0] + a[2] + 3 || x + b + 3 < a[0] || y > a[1] + a[3] + 3 || y + h + 3 < a[1]; if (frei(s.fenster) && s.rahmen.every(frei)) s.rahmen.push([x, y, b, h]); }
    for (let c = 0; c < N; c++) if (!s.sperre[c]) s.frei++;
    return s;
  }
  const dran = (s) => s.zug % s.n;
  /** Wer am Schluss drankommt, hat das letzte Wort. Dafür ist die letzte Ladung hinten kleiner und die erste vorne größer. */
  const ladung = (s) => { const i = dran(s) / (s.n - 1); return LADUNG * (s.zug < s.n ? 1.3 - 0.3 * i : s.zug >= s.n * (s.runden - 1) ? 1.15 - 0.4 * i : 1); };
  const istNass = (s, c) => s.zug - s.nass[c] < s.n;
  /** Eine Zelle anmalen, gibt die Kosten zurück. */
  function zelle(s, c, i) {
    if (s.sperre[c] || s.zugz[c] === s.zug) return 0;
    const w = s.wer[c];
    if (w === i) { if (s.dick[c] > 1) return 0; s.dick[c] = 2; s.nass[c] = s.zug; s.zugz[c] = s.zug; return 0.6; }
    if (s.folie[c] >= s.zug) return 0.3;
    s.zugz[c] = s.zug;
    if (w >= 0 && w !== MATSCH && istNass(s, c)) { s.wer[c] = MATSCH; s.dick[c] = 1; s.nass[c] = s.zug; return 1; }
    if (w === MATSCH && istNass(s, c)) return 0.5;
    if (w >= 0 && w !== MATSCH && s.dick[c] > 1) { s.dick[c] = 1; return 1.5; }
    s.wer[c] = i; s.dick[c] = 1; s.nass[c] = s.zug;
    return w >= 0 && w !== MATSCH ? 1.4 : 1;
  }
  function rolle(s, x, y, i) {
    for (let b = Math.max(0, Math.round(y - HH)); b < Math.min(GH, y + HH); b++) for (let a = Math.max(0, Math.round(x - HB)); a < Math.min(GB, x + HB); a++) { if (s.last <= 0) return; s.last -= zelle(s, b * GB + a, i); }
  }
  const hatFlaeche = (s, i) => { for (let c = 0; c < N; c++) if (s.wer[c] === i) return true; return false; };
  function darf(s, x, y, i) {
    if (!hatFlaeche(s, i)) return true;
    for (let b = Math.max(0, Math.round(y - HH - 2)); b < Math.min(GH, y + HH + 2); b++) for (let a = Math.max(0, Math.round(x - HB - 1)); a < Math.min(GB, x + HB + 1); a++) if (s.wer[b * GB + a] === i) return true;
    return false;
  }
  function platsch(s, x, y, i) {
    const form = Array.from({ length: 12 }, () => rnd(0.62, 1.15)), l = [[x, y, 10.5, form]];
    for (let k = 0; k < 7; k++) { const w = rnd(0, 6.3), r = rnd(11, 20); l.push([x + Math.cos(w) * r, y + Math.sin(w) * r, rnd(1, 2.6), null]); }
    l.forEach(([a, b, r, f]) => { for (let q = Math.floor(b - r * 1.2); q <= b + r * 1.2; q++) for (let p = Math.floor(a - r * 1.2); p <= a + r * 1.2; p++) { if (p < 0 || q < 0 || p >= GB || q >= GH) continue; const w = (Math.atan2(q - b, p - a) / 6.2832 + 1) % 1 * 12, k = Math.floor(w), g = f ? f[k % 12] + (f[(k + 1) % 12] - f[k % 12]) * (w - k) : 1, c = q * GB + p; if (Math.hypot(p - a, q - b) > r * g || s.sperre[c] || (s.folie[c] >= s.zug && s.wer[c] !== i)) continue; s.wer[c] = i; s.dick[c] = Math.max(1, s.wer[c] === i ? s.dick[c] : 1); s.nass[c] = s.zug; s.zugz[c] = s.zug; } });
  }
  function folie(s, x, y, i) { let n = 0; for (let b = Math.floor(y - 15); b < y + 15; b++) for (let a = Math.floor(x - 15); a < x + 15; a++) { if (a < 0 || b < 0 || a >= GB || b >= GH) continue; const c = b * GB + a; if (s.wer[c] === i) { s.folie[c] = s.zug + s.n * 2; n++; } } return n; }
  function stand(s) {
    const f = new Array(s.n).fill(0), pl = new Array(s.n).fill(0), ra = [];
    for (let c = 0; c < N; c++) { const w = s.wer[c]; if (w >= 0 && w < s.n) f[w]++; }
    s.rahmen.forEach(([x, y, b, h]) => { const z = new Array(s.n).fill(0); for (let q = y; q < y + h; q++) for (let p = x; p < x + b; p++) { const w = s.wer[q * GB + p]; if (w >= 0 && w < s.n) z[w]++; } const m = Math.max(...z), i = z.indexOf(m); if (m > 0 && z.filter((v) => v === m).length === 1) { pl[i] += 5; ra.push(i); } else ra.push(-1); });
    return { flaeche: f.map((v) => v / s.frei * 100), bonus: pl, punkte: f.map((v, i) => v / s.frei * 100 + pl[i]), rahmen: ra };
  }
  /** Computer: probiert Striche in Gedanken und nimmt den ergiebigsten. */
  function denke(s, i) {
    const eigen = []; for (let c = 0; c < N; c += 3) if (s.wer[c] === i) eigen.push(c);
    let best = null;
    for (let v = 0; v < 46; v++) {
      const c = eigen.length ? wahl(eigen) : ri(0, N - 1), p = [[c % GB, Math.floor(c / GB)]]; if (s.sperre[c]) continue;
      let w = rnd(0, 6.3), last = s.last, g = 0; const seh = new Set();
      for (let k = 0; k < 90 && last > 0; k++) {
        let [x, y] = p[p.length - 1]; x += Math.cos(w) * 3; y += Math.sin(w) * 3;
        if (x < HB - 1 || x > GB - HB + 1 || y < 2 || y > GH - 2) { w += rnd(1.2, 2.2); continue; }
        w += rnd(-0.08, 0.08); p.push([x, y]);
        for (let b = Math.max(0, Math.round(y - HH)); b < Math.min(GH, y + HH); b++) for (let a = Math.max(0, Math.round(x - HB)); a < Math.min(GB, x + HB); a++) { const q = b * GB + a; if (seh.has(q) || s.sperre[q]) continue; seh.add(q); const o = s.wer[q]; if (o === i) { if (s.dick[q] < 2) { last -= 0.6; g += 0.15; } } else if (o < 0 || (o === MATSCH && !istNass(s, q))) { last -= 1; g += 1; } else if (o === MATSCH) last -= 0.5; else if (istNass(s, q)) { last -= 1; g += 0.25; } else if (s.dick[q] > 1) { last -= 1.5; g += 0.3; } else { last -= 1.4; g += 1.5; } }
      }
      if (!best || g > best.g) best = { g, p };
    }
    return best ? best.p : [[58, 100], [58, 60]];
  }

  // ---------- Bild ----------
  const X = 6, Y = 6, K = 3, bl = document.createElement('canvas'), bc = bl.getContext('2d'); bl.width = GB; bl.height = GH;
  const bi = bc.createImageData(GB, GH), RGB = Bande.colors.map(Farbe.hex), DUNKEL = '#2b1145';
  // Jede Farbe hat zusätzlich ihr eigenes Muster, damit man sie auch ohne Farbensehen auseinanderhält
  const MU = [() => 0, (x, y) => ((x + y) % 8 < 2 ? 1 : 0), (x, y) => ((x % 7 - 3) ** 2 + (y % 7 - 3) ** 2 < 3 ? 1 : 0), (x) => (x % 7 < 2 ? 1 : 0), (x, y) => (((x >> 2) + (y >> 2)) % 2 ? 1 : 0), (x, y) => ((y + Math.round(Math.sin(x * 0.6) * 1.6) + 70) % 7 < 2 ? 1 : 0)];
  const schrift = (i) => (i === 2 || i === 4 || i === 5 ? DUNKEL : '#fff');
  function mal(c, s, t, H, o = {}) {
    kasten(c, -200, -50, 760, H + 100, '#26324f');
    const d = bi.data;
    for (let q = 0, z = 0; q < N; q++, z += 4) {
      const w = s.wer[q], x = q % GB, y = (q / GB) | 0; let R = 240, G = 237, B2 = 228; const k = Wand.korn[q % Wand.N] * 2.4;
      if (w === MATSCH) { R = 122 + k * 3; G = 104 + k * 3; B2 = 84 + k * 2; if (istNass(s, q) && !o.ende) { R -= 18; G -= 18; B2 -= 14; } } else if (w >= 0) {
        const f = RGB[w], m = MU[w](x, y) * -26, di = s.dick[q] > 1 ? 0 : 0.2;
        R = f[0] + (240 - f[0]) * di + m; G = f[1] + (237 - f[1]) * di + m; B2 = f[2] + (228 - f[2]) * di + m;
        if (!o.ende && istNass(s, q) && (x * 2 + y) % 22 < 5) { R += 46; G += 46; B2 += 46; }
      }
      d[z] = R + k; d[z + 1] = G + k; d[z + 2] = B2 + k; d[z + 3] = 255;
    }
    bc.putImageData(bi, 0, 0); c.imageSmoothingEnabled = true; c.drawImage(bl, X, Y, GB * K, GH * K);
    // Folie
    c.fillStyle = 'rgba(255,255,255,.42)'; if (!o.ende) for (let y = 0; y < GH; y += 2) for (let x = 0; x < GB; x += 2) if (s.folie[y * GB + x] >= s.zug && (x - y + 200) % 8 < 3) c.fillRect(X + x * K, Y + y * K, 6, 6);
    const [a, b, e, f] = s.fenster; Szene.malMaske(c, 'fenster', X + a * K, Y + b * K, e * K, f * K);
    const st = o.stand; s.rahmen.forEach((r, i) => { const u = X + r[0] * K, v = Y + r[1] * K, w = r[2] * K, h = r[3] * K, l = st ? st.rahmen[i] : -1; c.lineWidth = 9; c.strokeStyle = '#8a5a24'; c.strokeRect(u, v, w, h); c.lineWidth = 4.5; c.strokeStyle = '#d9a441'; c.strokeRect(u, v, w, h); kasten(c, u + w / 2 - 17, v - 11, 34, 22, l >= 0 ? Bande.colors[l] : '#fff', 4); c.lineWidth = 1.5; c.strokeStyle = '#26324f'; c.beginPath(); c.roundRect(u + w / 2 - 17, v - 11, 34, 22, 4); c.stroke(); text(c, '+5', u + w / 2, v + 1, 15, l >= 0 ? schrift(l) : '#26324f', 'center', 1); });
  }

  // ---------- Oberfläche ----------
  function neu(menschen) {
    S = partie(menschen); const b = UI.leer(), ich = ++lauf;
    b.innerHTML = `<div class="runde" style="background:var(--nacht)"><div class="rkopf"><div class="plaetze"></div><button class="menue" aria-label="Menü">${Zeichen.menue}</button></div><div class="ansage" aria-live="polite"></div><canvas></canvas><div class="taten"></div></div>`;
    const cv = b.querySelector('canvas'), c = cv.getContext('2d'), an = b.querySelector('.ansage'), ta = b.querySelector('.taten');
    let sc = 1, ox = 0, H = 420, finger = null, q0 = null, art = 'rolle', bot = null, wurf = null, pause = 0, tk = 0, angesetzt = false, st = stand(S), aus = false, gerollt = false;
    const mass = () => { const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); if (!r.width) return; cv.width = r.width * d; cv.height = r.height * d; const k = Math.min(r.width / 360, r.height / 414); H = r.height / k; ox = (r.width / k - 360) / 2; sc = k * d; };
    const beob = new ResizeObserver(mass); beob.observe(cv); mass();
    const name = (i) => (i >= menschen ? 'Computer ' + (i - menschen + 1) : Bande.names[i]);
    const ort = (e) => { const r = cv.getBoundingClientRect(), k = sc * r.width / cv.width; return [((e.clientX - r.left) / k - ox - X) / K, ((e.clientY - r.top) / k - Y) / K]; };
    const kopf = () => { b.querySelector('.plaetze').innerHTML = Array.from({ length: S.n }, (_, i) => `<div class="${!aus && i === dran(S) ? 'dran' : ''}" style="--f:${Bande.colors[i]};--s:${schrift(i)}">${i >= menschen ? 'Comp.' : Bande.names[i]}<b>${Math.round(st.punkte[i])}</b></div>`).join(''); };
    const sag = (t) => { an.textContent = t; };
    function knoepfe() {
      const i = dran(S), e = S.extra[i];
      if (i >= menschen || aus) { ta.innerHTML = '<button class="knopf" disabled>Der Computer rollt</button>'; return; }
      ta.innerHTML = [['beutel', 'Farbbeutel'], ['folie', 'Folie'], ['voll', 'Volle Wanne']].map(([k, t]) => `<button class="knopf ${art === k ? 'an' : ''}" data-k="${k}" ${e[k] ? '' : 'disabled'}>${t}<small>${e[k] ? 'einmal' : 'verbraucht'}</small></button>`).join('') + `<button class="knopf" data-k="ende" style="background:${Bande.colors[i]};color:${schrift(i)}">Fertig</button>`;
      ta.querySelectorAll('[data-k]').forEach((x) => { x.onclick = () => { const k = x.dataset.k; if (k === 'ende') { if (!gerollt) { sag('Einmal rollen musst du schon.'); return; } weiter(); return; } if (k === 'voll') { e.voll = 0; S.last += LADUNG; art = 'rolle'; sag('Doppelte Ladung. Los geht’s.'); Ton.schmatz(); } else { art = art === k ? 'rolle' : k; sag(art === 'beutel' ? 'Tipp hin, wo er zerplatzen soll. Ganz genau trifft man nie.' : art === 'folie' ? 'Tipp auf deine Fläche. Dort kommt zwei Runden lang niemand hin.' : 'Weiterrollen.'); } knoepfe(); }; });
    }
    function anfang() {
      const i = dran(S), r = Math.floor(S.zug / S.n) + 1; S.last = ladung(S); art = 'rolle'; gerollt = false; st = stand(S);
      sag(S.zug < S.n ? `${name(i)}: Setz irgendwo an und roll los.` : `${name(i)}, Runde ${r} von ${S.runden}. ${r === S.runden ? 'Letzte Ladung!' : 'Von deiner Farbe aus weiterrollen.'}`); kopf(); knoepfe();
      if (i >= menschen) { const p = denke(S, i); bot = { p, k: 0, t: 0 }; } else { bot = null; ruck(25); }
    }
    function weiter() { finger = null; S.zug++; st = stand(S); if (S.zug >= S.n * S.runden) { fertig(); return; } anfang(); }
    function fertig() {
      aus = true; bot = null; st = stand(S); kopf(); ta.innerHTML = ''; const l = st.punkte.map((p, i) => [p, i]).sort((a, z) => z[0] - a[0]), sieger = l.filter((q) => Hand.zahl(q[0]) === Hand.zahl(l[0][0]));
      sag('Die Farbe ist trocken. Gezählt wird …'); Ton.fertig();
      setTimeout(() => {
        if (ich !== lauf) return; sieger.forEach(([, i]) => { if (i < menschen) Bande.win(i); });
        ta.innerHTML = '<button class="knopf gelb">Ergebnis</button>'; const zeig = () => UI.fenster(`<h2>${sieger.length > 1 ? 'Unentschieden' : `${name(l[0][1])} gewinnt die Wand`}</h2><div class="rang">${l.map(([p, i]) => `<div style="--f:${Bande.colors[i]}"><span class="wer" style="background:${Bande.colors[i]};color:${schrift(i)}">${name(i)}</span><span class="bar"><em style="width:${Math.min(100, p / Math.max(1, l[0][0]) * 100)}%"></em></span><b>${Hand.zahl(p)}</b></div>`).join('')}</div><p class="leise">Prozent der Wand, dazu 5 für jeden Bilderrahmen, in dem man vorne liegt.</p>`, [['Noch einmal', () => neu(menschen), 'blau'], ['Wand anschauen', null], ['Anderes Spiel wählen', () => { lauf++; UI.mehr(menschen); }]]);
        ta.firstChild.onclick = zeig; zeig();
      }, 1700);
    }
    b.querySelector('.menue').onclick = () => { UI.fenster('<h2>Wandstreit</h2><p>Reihum hat jeder eine Rolle voll Farbe und setzt an der eigenen Fläche an.</p><p>Glänzende Streifen heißen nass: Wer da hineinrollt, macht Matsch, der niemandem gehört. Trockene fremde Farbe übermalst du. Zweimal Gestrichenes ist satter und hält einmal stand.</p><p>Bilderrahmen zählen 5 Punkte für den, der darin am meisten hat. In der ersten und letzten Runde ist die Ladung für die Hinteren kleiner, weil sie das letzte Wort haben.</p>', [['Weiter', null, 'gelb'], ['Neu anfangen', () => neu(menschen)], ['Spiel beenden', () => { lauf++; UI.mehr(menschen); }], ['Andere Spiele', () => Bande.home()]]); };
    const heb = 9; // Rolle sitzt über dem Finger
    cv.addEventListener('pointerdown', (e) => {
      if (finger !== null || aus || pause > 0 || dran(S) >= menschen) return; e.preventDefault(); const [x, y] = ort(e), i = dran(S);
      if (art === 'beutel') { const wx = rnd(0, 6.3), r = rnd(0, 8); S.extra[i].beutel = 0; art = 'rolle'; wurf = { x: enge(x + Math.cos(wx) * r, 0, GB), y: enge(y + Math.sin(wx) * r, 0, GH), t: 0, i }; pause = 0.9; knoepfe(); return; }
      if (art === 'folie') { if (folie(S, x, y, i)) { S.extra[i].folie = 0; art = 'rolle'; sag('Abgedeckt. Jetzt noch rollen.'); Ton.klick(); } else sag('Da ist nichts von dir.'); knoepfe(); return; }
      finger = e.pointerId; try { cv.setPointerCapture(finger); } catch (x2) { /* egal */ } q0 = [x, y - heb]; angesetzt = darf(S, x, y - heb, i); if (!angesetzt) sag('Setz an deiner eigenen Farbe an.'); else { gerollt = true; rolle(S, x, y - heb, i); }
    });
    cv.addEventListener('pointermove', (e) => {
      if (e.pointerId !== finger || aus) return; const [x, yy] = ort(e), y = yy - heb, i = dran(S);
      if (!angesetzt) { q0 = [x, y]; if (darf(S, x, y, i)) { angesetzt = true; gerollt = true; } return; }
      zieh(x, y, i);
    });
    function zieh(x, y, i) { const w = Math.hypot(x - q0[0], y - q0[1]), n = Math.max(1, Math.ceil(w / 1.5)); for (let k = 1; k <= n && S.last > 0; k++) rolle(S, q0[0] + (x - q0[0]) * k / n, q0[1] + (y - q0[1]) * k / n, i); q0 = [x, y]; Ton.rausch(700, 0.02); tk = 0; if (S.last <= 0) { finger = null; pause = 0.75; Ton.rausch(0); Ton.dumpf(); } }
    const los = (e) => { if (e.pointerId === finger) { finger = null; Ton.rausch(0); if (angesetzt && S.last > 0) sag('Die Rolle ist noch nicht leer.'); } }; cv.addEventListener('pointerup', los); cv.addEventListener('pointercancel', los);
    let t0 = performance.now();
    const bild = (t) => {
      if (ich !== lauf || !cv.isConnected) { beob.disconnect(); Ton.rausch(0); return; }
      const dt = enge((t - t0) / 1000, 0, 0.05); t0 = t; if ((tk += dt) > 0.15) Ton.rausch(0);
      if (wurf) { wurf.t += dt; if (wurf.t > 0.45 && !wurf.da) { wurf.da = 1; platsch(S, wurf.x, wurf.y, wurf.i); Ton.platsch(); ruck(40); st = stand(S); kopf(); } if (wurf.t > 0.8) wurf = null; }
      if (pause > 0) { pause -= dt; if (pause <= 0 && S.last <= 0) weiter(); } else if (bot && !document.querySelector('.fenster')) { bot.t += dt; if (bot.t > 0.7) { const i = dran(S); if (!bot.k) q0 = bot.p[0]; for (let z = 0; z < 2 && bot && S.last > 0; z++) { const p = bot.p[bot.k++]; if (!p) { bot = null; pause = 0; S.last = 0; pause = 0.5; break; } zieh(p[0], p[1], i); } } }
      c.setTransform(1, 0, 0, 1, 0, 0); c.setTransform(sc, 0, 0, sc, ox * sc, 0);
      mal(c, S, t, H, { stand: st, ende: aus });
      if (!aus) { const i = dran(S), voll = S.last / LADUNG, z = (finger !== null || bot) && q0 ? [X + q0[0] * K, Y + q0[1] * K] : null; if (z) Werk.rolle(c, z[0], z[1], HB * 2 * K, enge(voll, 0, 1), Bande.colors[i], z[1] * 2); if (z || voll < 1) { kasten(c, 110, Y + GH * K - 15, 140, 11, 'rgba(38,50,79,.75)', 5); kasten(c, 112, Y + GH * K - 13, 136 * enge(voll, 0, 1), 7, Bande.colors[i], 3); } }
      if (wurf && !wurf.da) { const k = wurf.t / 0.45, x = 180 + (X + wurf.x * K - 180) * k, y = 420 + (Y + wurf.y * K - 420) * k; kreis(c, x, y, 26 - 14 * k, Bande.colors[wurf.i]); kreis(c, x - 5, y - 5, 5 - 2 * k, 'rgba(255,255,255,.6)'); }
      requestAnimationFrame(bild);
    };
    requestAnimationFrame(bild); anfang();
    Streit.test = { S, ort: (x, y) => { const r = cv.getBoundingClientRect(), k = sc * r.width / cv.width; return [r.left + (x * K + X + ox) * k, r.top + ((y + heb) * K + Y) * k]; }, denke: () => denke(S, dran(S)) };
  }
  window.Streit = { neu, Regeln: { partie, ladung, dran, rolle, zelle, darf, platsch, folie, stand, denke, istNass, N, GB, GH, MATSCH } };
})();
