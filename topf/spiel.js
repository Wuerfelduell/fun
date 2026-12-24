/* Tonstörung: Ablauf, Finger, Menüs. Die Regeln stehen in regeln.js, der Ton in topf.js. */
(() => {
  const T = Topf, R = Regeln, A = Auftraege, M = Malen, Z = T.Z, $ = (s) => document.querySelector(s);
  const bild = $('#bild'), c = bild.getContext('2d'), kopf = $('#kopf'), unten = $('#unten'), blatt = $('#blatt'), zettel = $('#zettel'), ruf = $('#ruf');
  const UEBER = 2.1, TEMPO = 2.3, BOTTEMPO = 1.5, GNADE = 0.65;   // Fingerweg je Tonweg, cm je Sekunde, Sekunden bis zum Zusammensacken
  const DUNKEL = [2, 4, 5];                                       // Plätze mit dunkler Schrift
  const schrift = (i) => (DUNKEL.includes(i) ? '#2b1145' : '#fff'), farbe = (i) => `--f:${Bande.colors[i]};--s:${schrift(i)}`;

  /* ---------- Speicher ---------- */
  const KEY = 'tonstoerung.v1';
  let S = { sterne: {}, toepfe: {}, tag: null, ton: true, menschen: 1, bots: 2, staerke: 2, gespielt: 0, partie: null };
  try { Object.assign(S, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { /* ohne Speicher */ }
  const merke = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ohne Speicher */ } };
  if (Bande.players) { S.menschen = Bande.players; S.bots = S.menschen === 1 ? Math.max(1, S.bots) : 0; }
  Klang.aus = !S.ton;

  const G = { art: 'menue', phase: 'bereit', t: null, w: 0, zeit: 0, m: 0, not: 0, wo: 0, q: 0, blick: [0, 0], brocken: [], plus: [], nr: 0, u: 0 };
  let W = 0, H = 0, dpr = 1, wand = null, halt = false, warte = [];

  function groesse() {
    const r = bild.getBoundingClientRect(); if (!r.width || !r.height) return;
    if (W === r.width && H === r.height) return;
    W = r.width; H = r.height; dpr = Math.min(2.5, devicePixelRatio || 1); bild.width = W * dpr; bild.height = H * dpr; wand = M.grund(W, H, dpr); G.m = 0; male(0);
  }
  new ResizeObserver(groesse).observe(bild);
  /** Später erledigen, in Spielzeit: hält mit der App an und verfällt, wenn inzwischen etwas Neues begonnen hat */
  const nach = (s, f) => warte.push({ t: G.zeit + s, f, nr: G.nr });
  const neuerLauf = () => { G.nr++; warte = []; G.griff = null; G.brocken = []; G.plus = []; G.u = 0; Klang.summen(null); };

  /* ---------- Bild ---------- */
  const mitte = () => (G.art === 'gericht' ? (W - 46) / 2 : G.art === 'menue' && G.quer ? G.quer / 2 : W / 2);
  const boden = () => (G.art === 'menue' ? G.boden || H * 0.55 : H - 40);
  function zielmass() {
    const t = G.t, z = G.ziel; let h = T.hoehe(t), r = 8.2; for (let i = 0; i < T.N; i++) r = Math.max(r, T.aussen(t, i));
    if (z) { h = Math.max(h, z.h); r = Math.max(r, ...z.r); }
    const oben = G.art === 'menue' ? 96 : 84;
    return Math.min((boden() - oben) / Math.max(h + 1.6, 12.5), (mitte() - 30) / (r + 1.2));
  }
  const aktiv = () => (G.art === 'gericht' ? G.P.leute[G.P.dran].sitz : G.art === 'auftrag' ? G.dran : 0);

  function male(dt) {
    if (!W || !G.t) return;
    const zm = zielmass(); G.m = G.m && !G.griff ? G.m + (zm - G.m) * Math.min(1, dt * 6) : G.m || zm;
    const m = G.m, x = mitte(), y = boden(), t = G.t;
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.drawImage(wand, 0, 0, W, H);
    M.scheibe(c, x, y, Math.min(x - 8, Math.max(9.5 * m, 96)), G.w, H + 400);
    const q = G.not, stark = Math.max(0, q - 0.5) ** 1.4, ho = Math.max(0.1, T.hoehe(t)), px = Math.min(m, 16);
    const wackel = (i, h) => { const kipp = G.phase === 'sackt' ? G.richtung * G.u * G.u * (h / ho) * 3.4 * m : 0; return kipp + px * (Math.sin(G.w * 1.6 + h * 0.12) * stark * 0.95 * (h / ho) ** 1.3 + Math.sin(G.zeit * 31) * stark * 0.34 * Math.exp(-(((i - G.wo) / 4) ** 2))); };
    if (G.phase === 'fertig') {
      M.glasiert(c, G.fertig, x, y, m, G.farben, Math.min(1, G.u / 0.8));
      if (G.ziel) M.vorlage(c, G.ziel, x, y, m, 2.4);
    } else if (!G.weg) {
      const p = M.nass(c, t, x, y, m, G.w, wackel, G.phase === 'sackt' ? 1.2 : q, G.blick, G.zeit, G.phase !== 'sackt' || G.u < 0.55);
      if (G.ziel && !G.vergessen) M.vorlage(c, G.ziel, x, y, m);
      if (G.griff && G.phase !== 'sackt') { const g = G.griff, s = p[g.k + 1], f = Bande.colors[aktiv()], gr = Math.max(0.62, Math.min(1, m / 15)); for (const d of [-1, 1]) M.hand(c, x + s.s + d * (s.x - 5), y - s.y, d, f, gr); }
    }
    c.fillStyle = M.F.ton[1]; for (const b of G.brocken) M.klecks(c, b.x, b.y, b.r, b.s);
    if (G.art === 'gericht') leiste();
    for (const p of G.plus) { c.globalAlpha = Math.max(0, 1 - p.t); c.font = '700 34px Corben'; c.textAlign = 'center'; c.lineWidth = 7; c.strokeStyle = M.F.glasur; c.lineJoin = 'round'; c.strokeText(p.text, p.x, p.y - p.t * 40); c.fillStyle = M.F.tusche; c.fillText(p.text, p.x, p.y - p.t * 40); c.globalAlpha = 1; }
  }

  /** Das Kerbholz am rechten Rand: 20 Kerben, je weiter oben, desto mehr wert */
  function leiste() {
    const P = G.P, o = 16, u = H - 16, h = (u - o) / R.KERBEN, r = W - 8, live = G.phase === 'zug' ? R.kerbeBei(P.art, T.mass[P.art](G.t)) : 0;
    c.fillStyle = M.F.glasur; c.strokeStyle = M.F.tusche; c.lineWidth = 2.5; c.beginPath(); c.roundRect(r - 38, o - 5, 42, u - o + 10, 9); c.fill(); c.stroke();
    c.font = '800 12px Karla'; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let k = 0; k < R.KERBEN; k++) {
      const w = R.wert(k), b = 14 + w * 6, yy = u - (k + 1) * h, wer = k < P.kerben.length ? P.leute[P.kerben[k]].sitz : k < live ? aktiv() : -1;
      c.fillStyle = wer >= 0 ? Bande.colors[wer] : '#16281f1c'; c.globalAlpha = wer >= 0 && k >= P.kerben.length ? 0.55 + 0.3 * Math.sin(G.zeit * 12) : 1;
      c.beginPath(); c.roundRect(r - b, yy + 1, b, h - 2, 3); c.fill(); c.globalAlpha = 1;
      if (h > 12) { c.fillStyle = wer >= 0 ? schrift(wer) : M.F.tusche; c.fillText(w, r - b / 2, yy + h / 2 + 0.5); }
    }
    const yn = u - R.NIMMT * h; c.strokeStyle = M.F.tusche; c.lineWidth = 3; c.beginPath(); c.moveTo(r - 46, yn); c.lineTo(r + 2, yn); c.stroke();
    c.save(); c.translate(r - 51, yn); c.textAlign = 'right'; c.font = '800 13px Karla'; c.lineWidth = 5; c.strokeStyle = M.F.glasur; c.lineJoin = 'round'; if (P.kerben.length < R.NIMMT) { c.strokeText('ab hier fertig', 0, -8); c.fillStyle = M.F.tusche; c.fillText('ab hier fertig', 0, -8); } c.restore();
    const w = R.WUNSCH[P.art], f = Math.max(0, Math.min(R.KERBEN, (T.mass[P.art](G.t) - w.ab) / w.schritt + 1)), yp = u - f * h;
    if (G.phase !== 'fertig' && !G.weg) { c.fillStyle = M.F.tusche; c.beginPath(); c.moveTo(r - 36, yp); c.lineTo(r - 47, yp - 7); c.lineTo(r - 47, yp + 7); c.fill(); }
    c.textBaseline = 'alphabetic';
  }

  /* ---------- Takt ---------- */
  let zuletzt = 0;
  function takt(jetzt) {
    requestAnimationFrame(takt);
    let dt = Math.min(0.05, (jetzt - zuletzt) / 1000); zuletzt = jetzt; if (halt) return;
    dt *= Ts.mal; for (let i = Math.ceil(dt / 0.05), d = dt / i; i > 0; i--) schritt(d);
    male(dt);
  }
  function schritt(dt) {
    G.zeit += dt; G.w += dt * (G.phase === 'fertig' ? 1.5 : 5.2);
    const jetzt = warte.filter((x) => x.t <= G.zeit); if (jetzt.length) { warte = warte.filter((x) => x.t > G.zeit); for (const x of jetzt) if (x.nr === G.nr) x.f(); }
    if (G.griff) ziehen(dt);
    if (G.phase === 'sackt' && !G.weg) sacken(dt);
    if (G.phase === 'fertig') { const v = G.u; G.u = Math.min(1.2, G.u + dt / 1.5); const n = (G.farben || [1, 1, 1, 1, 1]).length; for (let i = 0; i < n; i++) if (v < (i + 1) / n * 0.8 && G.u >= (i + 1) / n * 0.8) Klang.spiel('kling', i); }
    for (const b of G.brocken) { if (b.klebt) { b.y += dt * 7; continue; } b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 900 * dt; b.r += b.wachs * dt; if (b.t !== undefined && (b.t -= dt) < 0) b.klebt = true; }
    for (const p of G.plus) p.t += dt * 0.8; G.plus = G.plus.filter((p) => p.t < 1);
    if (G.t && !G.weg && G.phase !== 'sackt') { const n = T.not(G.t), ziel = n.q / (G.phase === 'bereit' && G.art !== 'menue' ? nassWert() : 1); G.q = n.q; G.wo += (n.wo - G.wo) * Math.min(1, dt * 8); G.not += (ziel - G.not) * Math.min(1, dt * 14); }
    if (!G.griff) { G.blick[0] += (Math.sin(G.zeit * 0.7) * 0.6 - G.blick[0]) * dt * 3; G.blick[1] += (Math.sin(G.zeit * 0.43) * 0.3 - G.blick[1]) * dt * 3; }
  }
  const nassWert = () => (G.art === 'gericht' ? R.NASS[G.P.leute.length] : G.art === 'auftrag' ? A.nass(G.n) : 1);

  /* ---------- Greifen und ziehen ---------- */
  function greif(k, seite) { G.griff = { k, seite, x: 0, z: 0, zx: 0, zz: 0, weg: 0, los: false, gnade: GNADE }; }
  function ziehen(dt) {
    const g = G.griff;
    if (!g.los) {
      if (Math.hypot(g.zx, g.zz) < 0.09) return;
      g.los = true; g.x = g.z = 0;                                    // jetzt zählt der Griff: Hände nass, Ton weicher
      if (G.art === 'gericht') R.nass(G.P); else if (G.art === 'auftrag') { G.t.fest *= A.nass(G.n); if (G.a.kopf) { G.vergessen = true; zeigeKopf(); } }
      if (G.art !== 'menue') { G.phase = 'zug'; fuss(); }
    }
    let rest = Math.min((g.bot ? BOTTEMPO : TEMPO) * dt, Z.griff - g.weg);
    while (rest > 1e-6) {
      const dx = g.zx - g.x, dz = g.zz - g.z, d = Math.hypot(dx, dz); if (d < 0.004) break;
      const s = Math.min(rest, d, 0.025); T.zieh(G.t, g.k, dx / d * s, dz / d * s); g.x += dx / d * s; g.z += dz / d * s; g.weg += s; rest -= s;
    }
    const q = T.not(G.t).q; Klang.summen(T.hoehe(G.t), q); wasser(1 - g.weg / Z.griff);
    G.blick[0] = g.seite * 0.9; G.blick[1] = 0.2;
    if (G.art === 'auftrag') prozent();
    if (q >= 1) { g.gnade -= dt; if (g.gnade < 0 || q > 1.3) return kippt(); } else g.gnade = Math.min(GNADE, g.gnade + dt * 0.4);
    if (g.weg >= Z.griff - 1e-4 || (g.bot && Math.hypot(g.zx - g.x, g.zz - g.z) < 0.01)) { if (q < 1) lass(); }
  }
  /** Loslassen. Wer kaum gezogen hat, darf noch einmal. */
  function lass() {
    const g = G.griff; if (!g) return; G.griff = null; Klang.summen(null);
    if (!g.los) return;
    if (T.not(G.t).q >= 1) return kippt();
    if (G.art === 'menue') { T.ordne(G.t); G.t.fest = 1; return; }
    if (G.art === 'gericht') nachGriff(); else nachGriffAuftrag();
  }
  function kippt() {
    G.griff = null; Klang.summen(null); G.phase = 'sackt'; G.u = 0; G.richtung = Math.random() < 0.5 ? -1 : 1; G.alt = T.kopie(G.t); fuss();
  }
  function sacken(dt) {
    G.u = Math.min(1, G.u + dt / 0.75); const u = G.u * G.u, a = G.alt, wo = Math.round(G.wo);
    for (let i = 0; i < T.N; i++) { const d = Math.exp(-(((i - wo) / 5) ** 2)); G.t.h[i] = a.h[i] * (1 - 0.86 * u); G.t.r[i] = Math.max(1.6, a.r[i] + u * (3.2 * d + (6.5 - a.r[i]) * 0.55 + Math.sin(i * 1.3) * 0.7)); }
    if (G.u < 1) return;
    G.weg = true; Klang.spiel('platsch'); if (navigator.vibrate) navigator.vibrate(90);
    const x = mitte(), y = boden();
    for (let i = 0; i < 26; i++) { const v = i < 6; G.brocken.push({ x: x + (Math.random() - 0.5) * 120, y: y - 20 - Math.random() * 30, vx: (Math.random() - 0.5) * (v ? 520 : 460), vy: -260 - Math.random() * 480, r: 5 + Math.random() * 9, wachs: v ? 45 : 0, s: i, t: v ? 0.35 + Math.random() * 0.25 : undefined }); }
    for (let i = 0; i < 7; i++) G.brocken.push({ x: x + (i - 3) * 21, y: y - 4 - Math.abs(i % 3) * 4, r: 24 - Math.abs(i - 3) * 3, s: i * 2, klebt: true, vx: 0, vy: 0 });
    if (G.art === 'menue') return nach(1.6, menuetopf);
    nach(1.7, () => (G.art === 'gericht' ? topfEnde(G.P.dran) : auftragKaputt()));
  }

  const stelle = (e) => { const r = bild.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  let finger = null;
  bild.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
  bild.addEventListener('pointerdown', (e) => {
    if (finger !== null || halt || G.phase !== 'bereit' || G.griff || G.sperre > G.zeit || (G.art === 'gericht' && G.P.leute[G.P.dran].bot)) return;
    const [px, py] = stelle(e), y = (boden() - py) / G.m, h = T.hoehe(G.t); if (y < -4 || y > h + 5) return;
    finger = e.pointerId; try { bild.setPointerCapture(finger); } catch (x) { /* schon weg */ }
    greif(T.ring(G.t, Math.max(h * 0.03, Math.min(h * 0.97, y))), px < mitte() ? -1 : 1); G.griff.p = [px, py];
  });
  bild.addEventListener('pointermove', (e) => {
    const g = G.griff; if (e.pointerId !== finger || !g || g.bot) return; const [px, py] = stelle(e), f = G.m * UEBER;
    let x = g.seite * (px - g.p[0]) / f, z = (g.p[1] - py) / f;
    if (G.art === 'auftrag') { const d = G.hand; if (d === 'h') x = 0; else if (d !== '*') { z = 0; if (d === 'w') x = Math.max(g.x, x); if (d === 'e') x = Math.min(g.x, x); } }
    g.zx = x; g.zz = z;
  });
  const los = (e) => { if (e.pointerId !== finger) return; finger = null; if (G.griff && !G.griff.bot) lass(); };
  bild.addEventListener('pointerup', los); bild.addEventListener('pointercancel', los);

  /* ---------- Leisten ---------- */
  const IKON = { menue: '<svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg>', weg: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>', frage: '<svg viewBox="0 0 24 24"><path d="M8.500 9a3.500 3.500 0 1 1 5 3.200c-1 .5-1.500 1.200-1.500 2.300M12 18.500v.1"/></svg>' };
  const name = (i) => Bande.names[i], ich = () => G.P.leute[G.P.dran];
  const rufe = (x) => { ruf.textContent = x; ruf.classList.remove('an'); void ruf.offsetWidth; ruf.classList.add('an'); };
  const wasser = (f) => { const e = unten.querySelector('.wasser i'); if (e) e.style.transform = `scaleX(${Math.max(0, f)})`; };

  function zeigeKopf() {
    const mn = `<button class="menue" aria-label="Menü">${IKON.menue}</button>`;
    if (G.art === 'gericht') kopf.innerHTML = mn + G.P.leute.map((l, i) => `<div class="platz${i === G.P.dran ? ' dran' : ''}" style="${farbe(l.sitz)}">${Array.from({ length: Math.min(4, l.scherben) }, (_, j) => `<i style="left:${[-5, 34, 12, 26][j]}px;top:${[30, -7, 38, 36][j]}px"></i>`).join('')}${l.name}<b>${l.punkte + (G.phase === 'fertig' || G.gebucht ? 0 : R.imTopf(G.P, i))}</b>${l.bot ? '<small>PC</small>' : ''}</div>`).join('');
    else kopf.innerHTML = `${mn}<div class="auftrag"><b>${G.a.name}</b><span>Griffe<b>${G.rest}</b></span><span>passt<b id="pz">${G.vergessen ? '?' : Math.floor(G.passt) + '%'}</b></span></div>`;
    kopf.querySelector('.menue').onclick = pause;
  }
  function prozent() { G.passt = T.deckung(T.umriss(G.t), G.ziel); const e = $('#pz'); if (e) e.textContent = G.vergessen ? '?' : Math.floor(G.passt) + '%'; }

  function fuss() {
    const s = aktiv(), st = document.body.style; st.setProperty('--dran', G.art === 'auftrag' && G.n === 1 ? '#1f5a40' : Bande.colors[s]); st.setProperty('--aufdran', G.art === 'auftrag' && G.n === 1 ? '#fff' : schrift(s));
    const frei = G.phase === 'bereit', wackelt = T.not(G.t).q / nassWert();
    let text, reihe;
    if (G.art === 'gericht') {
      const l = ich(), fehlt = R.NIMMT - G.P.kerben.length, w = R.WUNSCH[G.P.art];
      if (G.phase === 'sackt') text = 'Neiiin!';
      else if (G.phase === 'pause') text = '';
      else if (l.bot) text = `${l.name} überlegt …`;
      else if (G.phase === 'zug') text = 'Loslassen beendet den Griff.';
      else if (wackelt >= 1) text = fehlt > 0 ? 'Er hält kaum noch! Zusammendrücken oder föhnen.' : 'Er hält kaum noch! Abschneiden wäre sicher.';
      else if (G.P.griffe < G.P.leute.length && G.P.nr === 0) text = `${l.name}: Fass den Topf an und zieh. ${w.will}`;
      else if (wackelt > 0.85) text = `${l.name}, vorsichtig. Er wackelt schon.`;
      else text = `${l.name}: ein Griff!`;
      const kann = frei && !l.bot;
      reihe = `<button class="knopf" id="kF" ${kann && l.foehn && G.t.fest < 0.985 ? '' : 'disabled'}>Föhnen<small>macht fest, noch ${l.foehn}×</small></button><button class="knopf" id="kS" ${kann && fehlt <= 0 ? '' : 'disabled'}>Abschneiden<small>${fehlt > 0 ? `noch ${fehlt} ${fehlt === 1 ? 'Kerbe' : 'Kerben'}` : 'alle kassieren'}</small></button>`;
    } else {
      const hd = A.HAND[G.hand];
      if (G.phase === 'sackt') text = 'Neiiin!';
      else if (G.phase === 'zug') text = 'Loslassen beendet den Griff.';
      else if (G.phase === 'pause') text = '';
      else if (G.n > 1) text = `${name(s)} zieht ${hd}.`;
      else if (wackelt >= 1) text = 'Er hält kaum noch! Zusammendrücken oder abgeben.';
      else if (G.a.kopf && !G.vergessen) text = 'Gut hinschauen! Beim ersten Griff ist die Vorlage weg.';
      else text = G.griffe ? 'Zieh den Topf in die Vorlage.' : 'Fass die Wand an und zieh sie zur Linie.';
      reihe = `${G.n > 1 ? `<button class="knopf" id="kP" ${frei ? '' : 'disabled'}>Passen<small>kostet keinen Griff</small></button>` : ''}<button class="knopf" id="kA" ${frei && G.griffe ? '' : 'disabled'}>Abgeben<small>so lassen</small></button>`;
    }
    unten.innerHTML = `<p>${text}</p><div class="wasser" aria-hidden="true"><i></i></div><div class="reihe">${reihe}</div>`;
    const an = (id, f) => { const e = unten.querySelector(id); if (e) e.onclick = () => { if (G.phase === 'bereit' && !G.griff && G.sperre <= G.zeit) f(); }; };
    an('#kF', foehn); an('#kS', schneide); an('#kP', passe); an('#kA', gibAb);
  }

  /* ---------- Scherbengericht ---------- */
  function neuePartie() {
    const l = []; for (let i = 0; i < S.menschen + S.bots; i++) l.push({ name: name(i), sitz: i, bot: i < S.menschen ? 0 : S.staerke });
    G.P = R.partie(l, (Date.now() ^ (Math.random() * 1e9)) >>> 0); naechsterTopf();
  }
  function buehne(art) { neuerLauf(); G.art = art; G.phase = 'bereit'; G.weg = false; G.not = 0; G.ziel = null; G.vergessen = false; G.farben = null; G.gebucht = false; G.m = 0; G.sperre = 0; blatt.hidden = true; const s = $('#start'); if (s) s.remove(); document.body.className = art === 'menue' ? '' : 'spiel'; }
  function naechsterTopf() {
    buehne('gericht'); R.naechster(G.P); G.t = G.P.topf;
    auftritt(); zug();
  }
  function auftritt() {
    const w = R.WUNSCH[G.P.art]; zettel.innerHTML = `<div><b>${w.name}</b><span>${w.will}<br>Topf ${G.P.nr + 1} von ${G.P.arten.length}</span></div>`;
  }
  function zug() {
    G.phase = 'bereit'; G.sperre = G.zeit + 0.35; S.partie = JSON.parse(JSON.stringify(G.P)); merke();
    zeigeKopf(); fuss(); rufe(ich().name + '!'); if (!ich().bot) Klang.spiel('dran');
    if (ich().bot) nach(0.95, botZug);
  }
  function botZug() {
    const g = R.bot(G.P, Math.random);
    if (g.schneiden) return schneide(); if (g.foehn) return foehn();
    greif(g.k, Math.random() < 0.5 ? -1 : 1); Object.assign(G.griff, { bot: true, zx: g.dr * g.weg, zz: g.dz * g.weg });
  }
  function nachGriff() {
    const neu = R.kerben(G.P), pt = neu.reduce((s, k) => s + R.wert(k), 0);
    if (pt) { G.plus.push({ x: mitte(), y: Math.max(120, boden() - T.hoehe(G.t) * G.m - 26), t: 0, text: '+' + pt }); neu.forEach((k, i) => nach(i * 0.07, () => Klang.spiel('kerbe', k))); }
    if (R.voll(G.P)) { G.phase = 'pause'; zeigeKopf(); rufe('Meisterstück!'); return nach(1, topfFertig); }
    weiter();
  }
  function weiter() { G.phase = 'pause'; zeigeKopf(); fuss(); nach(0.45, () => { R.weiter(G.P); zug(); }); }
  function foehn() { R.foehnen(G.P); Klang.spiel('foehn'); rufe('Fffffft!'); G.phase = 'pause'; fuss(); nach(1.1, weiter); }
  function schneide() { G.phase = 'pause'; fuss(); Klang.spiel('schneid'); rufe('Schnitt!'); nach(0.8, topfFertig); }
  function topfFertig() { G.fertig = T.umriss(G.t, 24); G.farben = G.P.kerben.map((i) => G.P.leute[i].sitz); G.phase = 'fertig'; G.u = 0; nach(2.1, () => topfEnde(-1)); }

  const SPRUECHE = { hoehe: ['„Da passt ja ein ganzer Baum rein!“', '„Die stell ich vor die Nachbarn.“'], inhalt: ['„Endlich ein kleines Bier.“', '„Den kann ich nicht heben. Perfekt.“'], breite: ['„Da liegen die Bananen endlich quer.“', '„Und der Kürbis passt auch!“'], bauch: ['„Der Bauch kommt mir bekannt vor.“', '„Eine Blume rein, nie wieder raus.“'], taille: ['„So eine Figur hätt ich auch gern.“', '„Und wo kommt jetzt der Sand rein?“'], mund: ['„Mein Kaktus will sofort umziehen.“', '„Da spring ich selber rein.“'] };
  function topfEnde(schuld) {
    const P = G.P, plus = R.abrechnen(P, schuld), ende = R.vorbei(P); G.gebucht = true; zeigeKopf(); S.partie = null;
    if (!ende) { S.partie = { ...JSON.parse(JSON.stringify(P)), topf: null }; } merke();
    const w = R.WUNSCH[P.art], wer = schuld >= 0 ? P.leute[schuld].name : '';
    const zeilen = P.leute.map((l, i) => { const k = P.kerben.filter((x) => x === i).length; return `<div><span class="marke" style="${farbe(l.sitz)}">${l.name}</span><span>${i === schuld ? 'Scherben' : k === 1 ? '1 Kerbe' : k + ' Kerben'}</span><em>${plus[i] > 0 ? '+' : ''}${String(plus[i]).replace('-', '−')}</em><b>${l.punkte}</b></div>`; }).join('');
    zeige(`<h2>${schuld >= 0 ? `${wer} hat ihn ruiniert!` : `${w.name} verkauft`}</h2><p>${schuld >= 0 ? `Die Kerben von ${wer} sind weg, dazu ${R.STRAFE} Punkte Strafe. Die anderen behalten ihre.` : SPRUECHE[P.art][P.nr % 2]}</p>
      <div class="stand"><div class="kopfz"><span></span><span></span><span>Topf</span><span>gesamt</span></div>${zeilen}</div>
      <button class="knopf haupt" id="b1">${ende ? 'Zum Endstand' : `Nächster Topf: ${R.WUNSCH[P.arten[P.nr + 1]].name}`}</button>`, { b1: () => (ende ? endstand() : naechsterTopf()) });
  }
  function endstand() {
    const P = G.P, s = R.sieger(P), n = s.map((i) => P.leute[i].name); S.partie = null; merke();
    for (const i of s) if (!P.leute[i].bot) Bande.win(P.leute[i].sitz);
    Klang.spiel(s.some((i) => !P.leute[i].bot) ? 'ende' : 'oje');
    const rang = P.leute.map((l, i) => i).sort((a, b) => P.leute[b].punkte - P.leute[a].punkte || P.leute[a].scherben - P.leute[b].scherben);
    zeige(`<h2>${n.length > 1 ? n.slice(0, -1).join(', ') + ' und ' + n[n.length - 1] + ' gewinnen' : n[0] + ' gewinnt!'}</h2><canvas id="brett" style="aspect-ratio:2.5"></canvas>
      <div class="stand">${rang.map((i) => { const l = P.leute[i]; return `<div><span class="marke" style="${farbe(l.sitz)}">${l.name}</span><span>${l.scherben ? `${l.scherben}× Scherben` : 'kein Topf kaputt'}</span><em></em><b>${l.punkte}</b></div>`; }).join('')}</div>
      <button class="knopf haupt" id="b1">Noch eine Partie</button><div class="reihe"><button class="knopf" id="b2">Hauptmenü</button><button class="knopf" id="b3">Andere Spiele</button></div>`, { b1: neuePartie, b2: menue, b3: Bande.home });
    brett($('#brett'), P.fertig);
  }
  function leinwand(e) { const r = e.getBoundingClientRect(), d = Math.min(2.5, devicePixelRatio || 1); e.width = r.width * d; e.height = r.height * d; const k = e.getContext('2d'); k.scale(d, d); return [k, r.width, r.height]; }
  /** Alle Töpfe einer Partie auf einem Brett, zerstörte als Häufchen */
  function brett(e, liste) {
    const [k, b, h] = leinwand(e), n = liste.length, y = h - 22; k.fillStyle = M.F.gruen; k.beginPath(); k.roundRect(0, y, b, 12, 4); k.fill();
    liste.forEach((f, i) => { const x = b * (i + 0.5) / n; if (!f.topf) { k.fillStyle = M.F.ton[1]; for (let j = 0; j < 5; j++) M.klecks(k, x + (j - 2) * 9, y - 6 + Math.abs(j - 2) * 2, 12 - Math.abs(j - 2) * 2, i + j * 2); return; } M.glasiert(k, f.topf, x, y - 3, Math.min((h - 40) / Math.max(14, f.topf.h), b / n / 2 / (Math.max(...f.topf.r) + 1.2)), f.topf.farben); });
  }

  /* ---------- Aufträge ---------- */
  const TAG = () => { const d = new Date(); return Math.floor((d - d.getTimezoneOffset() * 6e4) / 864e5); };
  function auftrag(a) {
    buehne('auftrag'); G.a = a; G.n = S.menschen; G.ziel = A.ziel(a); G.t = A.start(a); G.rest = A.griffe(a, G.n); G.griffe = 0; G.zugnr = -1;
    zettel.innerHTML = `<div><b>${a.wer}</b><span>„${a.sagt}“</span></div>`; prozent(); naechsteHand();
  }
  function naechsteHand() {
    G.zugnr++; G.dran = G.zugnr % G.n; G.hand = A.HAENDE[G.n][G.dran]; G.phase = 'bereit'; G.sperre = G.zeit + (G.n > 1 ? 0.35 : 0);
    if (G.griffe === 2) zettel.innerHTML = '';
    zeigeKopf(); fuss(); if (G.n > 1) rufe(name(G.dran) + '!');
  }
  function nachGriffAuftrag() {
    T.ordne(G.t); G.griffe++; G.rest--; G.passe = 0; prozent(); zeigeKopf();
    if (G.rest <= 0) { G.phase = 'pause'; fuss(); return nach(0.7, gibAb); }
    G.phase = 'pause'; nach(G.n > 1 ? 0.35 : 0.05, naechsteHand);
  }
  function passe() { G.passe = (G.passe || 0) + 1; Klang.spiel('tipp'); naechsteHand(); }
  function gibAb() { G.phase = 'pause'; fuss(); Klang.spiel('schneid'); G.vergessen = false; prozent(); G.fertig = T.umriss(G.t, 24); nach(0.35, () => { G.phase = 'fertig'; G.u = 0; zeigeKopf(); nach(1.9, auftragEnde); }); }
  const sterne = (n) => `<span class="sterne" aria-label="${n} von 3 Sternen">${'★'.repeat(n)}<u>${'★'.repeat(3 - n)}</u></span>`;
  function auftragEnde() {
    const a = G.a, p = Math.floor(G.passt), n = a.sterne.filter((x) => p >= x).length, runde = (x) => +x.toFixed(2), topf = { h: runde(G.fertig.h), r: G.fertig.r.map(runde), p };
    if (a.nr >= 0) { if (n > (S.sterne[a.nr] || 0)) S.sterne[a.nr] = n; if (n && p >= ((S.toepfe[a.nr] || {}).p || 0)) S.toepfe[a.nr] = topf; } else if (n && (!S.tag || S.tag.tag !== TAG() || S.tag.n < n)) S.tag = { tag: TAG(), n, topf };
    merke(); for (let i = 0; i < n; i++) nach(0.15 + i * 0.28, () => Klang.spiel('stern', i)); if (!n) Klang.spiel('oje');
    const nx = a.nr >= 0 && A.liste[a.nr + 1] && offen(a.nr + 1) ? A.liste[a.nr + 1] : null, naechst = a.sterne[n];
    zeige(`<h2>${['Der ist es nicht', 'Geht als Topf durch', 'Sauber gedreht', 'Wie gemalt!'][n]}</h2><div class="gross">${sterne(n)}</div>
      <p style="text-align:center">Passt zu ${p} Prozent.${naechst ? ` Ab ${naechst} gibt es ${n ? 'den nächsten' : 'den ersten'} Stern.` : ''}</p>
      ${nx && n ? `<button class="knopf haupt" id="b1">Weiter: ${nx.name}</button>` : '<button class="knopf haupt" id="b2">Noch einmal</button>'}
      <div class="reihe">${nx && n ? '<button class="knopf" id="b2">Noch einmal</button>' : ''}<button class="knopf" id="b3">Zum Regal</button></div>`, { b1: () => auftrag(nx), b2: () => auftrag(a), b3: regal });
  }
  function auftragKaputt() { Klang.spiel('oje'); zeige('<h2>Zusammengesackt!</h2><p>Blasse Stellen sind dünn. Drück sie von oben zusammen oder zieh sie enger, dann werden sie wieder dick.</p><button class="knopf haupt" id="b1">Neuer Klumpen</button><button class="knopf" id="b2">Zum Regal</button>', { b1: () => auftrag(G.a), b2: regal }); }
  const geschafft = () => Object.keys(S.sterne).length, offen = (i) => i < geschafft() + 3 || S.sterne[i] > 0;
  function regal() {
    if (G.art !== 'menue') menue(); const tag = A.heute(TAG()), heute = S.tag && S.tag.tag === TAG() ? S.tag : null, su = Object.values(S.sterne).reduce((a, b) => a + b, 0);
    zeige(`<h2>${S.menschen > 1 ? `Aufträge zu ${['', '', 'zweit', 'dritt', 'viert', 'fünft', 'sechst'][S.menschen]}` : 'Aufträge'}</h2><p>${su} von ${A.liste.length * 3} Sternen. ${S.menschen > 1 ? 'Ein Topf für alle, aber jede Hand kann nur eine Richtung.' : 'Dreh die Töpfe nach Vorlage.'}</p>
      <div class="regal"><button class="fach tag" id="f-1"><canvas style="aspect-ratio:1.1"></canvas><span><b>Topf des Tages</b>${heute ? sterne(heute.n) : 'Jeden Tag eine neue Form'}</span></button>
      ${A.liste.map((a, i) => `<button class="fach" id="f${i}" ${offen(i) ? '' : 'disabled'}><canvas style="aspect-ratio:1.05"></canvas><span>${offen(i) ? a.name : 'zu'}</span>${sterne(S.sterne[i] || 0)}</button>`).join('')}</div><button class="knopf" id="b1">Zurück</button>`,
    { b1: () => { blatt.hidden = true; }, 'f-1': () => auftrag(tag), ...Object.fromEntries(A.liste.map((a, i) => ['f' + i, () => auftrag(a)])) });
    const fach = (e, z, t) => { const [k, b, h] = leinwand(e), u = t || z, m = Math.min((h - 14) / Math.max(12, u.h + 1.4), b / 2 / (Math.max(...u.r) + 1.4)); if (t) M.glasiert(k, t, b / 2, h - 6, m, null); else { k.globalAlpha = 0.75; M.vorlage(k, z, b / 2, h - 6, m, 1.7); } };
    fach($('#f-1 canvas'), A.ziel(tag), heute && heute.topf); A.liste.forEach((a, i) => { if (offen(i)) fach($(`#f${i} canvas`), A.ziel(a), S.toepfe[i]); });
  }

  /* ---------- Blätter und Menü ---------- */
  function zeige(html, k) { blatt.innerHTML = `<div class="seite" role="dialog">${html}</div>`; blatt.hidden = false; for (const [id, f] of Object.entries(k)) { const e = document.getElementById(id); if (e) e.onclick = () => { Klang.spiel('tipp'); f(); }; } }
  const zu = () => { blatt.hidden = true; halt = false; };
  function pause() {
    if (!blatt.hidden || G.griff) return; halt = true;
    zeige(`<h2>Pause</h2><button class="knopf haupt" id="b1">Weiterspielen</button><button class="knopf" id="b2">So geht’s</button><button class="knopf" id="b3">Ton ist ${S.ton ? 'an' : 'aus'}</button>${G.art === 'auftrag' ? '<button class="knopf" id="b4">Neuer Klumpen</button>' : ''}<div class="reihe"><button class="knopf" id="b5">Hauptmenü</button><button class="knopf" id="b6">Andere Spiele</button></div>`,
      { b1: zu, b2: () => hilfe(() => { blatt.hidden = true; pause(); }), b3: () => { tonUm(); blatt.hidden = true; pause(); }, b4: () => { zu(); auftrag(G.a); }, b5: () => { zu(); menue(); }, b6: Bande.home });
  }
  function tonUm() { S.ton = !S.ton; Klang.aus = !S.ton; merke(); }
  function hilfe(zurueck) {
    zeige(`<h2>So geht’s</h2><div class="regeln"><p><b>Ein Griff pro Zug.</b> Fass die Wand an und zieh: hoch, weiter, enger oder zusammen. Loslassen beendet den Griff.</p><p><b>Der Ton wird nicht mehr.</b> Was du höher oder weiter ziehst, wird dünner. Blasse Stellen sind dünn, dunkle dick.</p><p><b>Schau ihm ins Gesicht.</b> Je mehr er schwitzt und wackelt, desto näher ist das Ende. Jeder Griff macht den Ton außerdem ein bisschen weicher.</p>
      <p><b>Scherbengericht:</b> Jede neue Kerbe am rechten Rand gehört dir. Ab der Linie darf man abschneiden, dann kassieren alle. Sackt er bei dir zusammen, sind deine Kerben weg und du zahlst ${R.STRAFE} Punkte.</p><p><b>Föhn:</b> ${R.FOEHN}-mal pro Partie statt eines Griffs. Der Ton wird wieder fester.</p><p><b>Aufträge:</b> Triff die gestrichelte Vorlage mit wenigen Griffen. Zu mehrt kann jede Hand nur eine Richtung.</p></div><button class="knopf haupt" id="b1">Alles klar</button>`, { b1: zurueck });
  }
  function menuetopf() { neuerLauf(); G.weg = false; G.phase = 'bereit'; G.t = T.neu(380, 5, 7); for (const [k, x, z] of [[22, 0.2, 1.4], [14, 1.7, 0.4], [32, -1.4, 0.5], [38, 0.8, 0.1]]) for (let i = 0; i < 20; i++) T.zieh(G.t, k, x / 20, z / 20); T.ordne(G.t); G.not = 0; }
  function menue() {
    buehne('menue'); document.body.style.setProperty('--dran', '#1f5a40'); kopf.innerHTML = ''; unten.innerHTML = ''; zettel.innerHTML = ''; ruf.classList.remove('an'); menuetopf();
    const s = document.createElement('div'); s.id = 'start'; document.body.append(s); s.style.pointerEvents = 'none'; malMenue();
  }
  function malMenue() {
    const n = S.menschen, b = S.bots = Math.max(n === 1 ? 1 : 0, Math.min(6 - n, S.bots)), s = $('#start');
    const zaehl = (id, x, mn, mx) => `<div class="zaehl"><button id="${id}m" aria-label="weniger" ${x <= mn ? 'disabled' : ''}>−</button><b>${x}</b><button id="${id}p" aria-label="mehr" ${x >= mx ? 'disabled' : ''}>+</button></div>`;
    s.innerHTML = `<header><h1>Tonstörung</h1><button class="rund" id="mH" aria-label="So geht’s">${IKON.frage}</button></header>
      <div class="wahl"><div class="zeile">Leute am Handy ${zaehl('n', n, 1, 6)}</div><div class="zeile">Computer dazu ${zaehl('c', b, n === 1 ? 1 : 0, 6 - n)}</div>
      ${b ? `<div class="staerke" role="group" aria-label="Stärke der Computer">${['Lehrling', 'Geselle', 'Meister'].map((x, i) => `<button data-s="${i + 1}" class="${S.staerke === i + 1 ? 'an' : ''}" style="flex:1">${x}</button>`).join('')}</div>` : ''}
      ${S.partie ? '<button class="knopf haupt" id="mW">Partie weiterspielen</button><button class="knopf zweit" id="mG">Neues Scherbengericht</button>' : '<button class="knopf haupt" id="mG">Scherbengericht</button>'}
      <button class="knopf zweit" id="mA">${n > 1 ? 'Aufträge, alle zusammen' : 'Aufträge nach Vorlage'}</button><button class="knopf zweit" id="mZ">Andere Spiele</button></div>`;
    const an = (id, f) => { const e = document.getElementById(id); if (e) e.onclick = () => { Klang.spiel('tipp'); f(); }; }, um = (k, d) => () => { S[k] += d; merke(); malMenue(); };
    an('nm', um('menschen', -1)); an('np', um('menschen', 1)); an('cm', um('bots', -1)); an('cp', um('bots', 1)); an('mG', neuePartie); an('mA', regal); an('mZ', Bande.home); an('mH', () => hilfe(zu)); an('mW', weiterspielen);
    for (const e of s.querySelectorAll('[data-s]')) e.onclick = () => { S.staerke = +e.dataset.s; merke(); malMenue(); };
    const r = s.querySelector('.wahl').getBoundingClientRect(), q = bild.getBoundingClientRect(); G.quer = r.left > 200 ? r.left : 0; G.boden = G.quer ? innerHeight - 40 : Math.max(150, r.top - q.top - 26); G.m = 0;
  }
  function weiterspielen() {
    const P = S.partie; if (!P) return; G.P = P; if (!P.topf) return naechsterTopf();
    buehne('gericht'); G.t = P.topf; auftritt(); zug();
  }

  Bande.onPause((an) => { if (an) { halt = true; Klang.summen(null); } else if (blatt.hidden || !blatt.querySelector('#b6')) halt = false; });
  addEventListener('visibilitychange', () => { if (document.hidden) { Klang.summen(null); if (G.griff && !G.griff.bot) { finger = null; lass(); } } });
  window.Ts = { G, S, mal: 1, mitte, boden, auftrag, get halt() { return halt; } };
  groesse(); menue(); requestAnimationFrame(takt);
  if (document.fonts) document.fonts.ready.then(() => { if (G.art === 'menue') malMenue(); });
})();
