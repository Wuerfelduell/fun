/* Das Brett: zeichnet auf eine Leinwand über den ganzen Bildschirm und spielt die Schritte aus regeln.js als Bewegung ab.
   Maße in Feldern: Die Mitte von Feld (0, 0) liegt bei x = 0, y = 0. */
(() => {
  const R = window.Regeln, FARBE = window.Bande.colors, DUNKEL = ['#c4212d', '#1a4fd0', '#e09a00', '#0b8f52', '#d6479a', '#3bb9c6'];
  const TINTE = '#2b1145', LOCH = '#50337c', RAND = 0.36, FALL = 62;
  const LEIM = '#fff3c4', LEIMRAND = '#e3c25a';
  /** Augen je Farbe: Rot eines, Blau zwei, Gelb drei, Grün vier, Pink ein großes und ein kleines, Türkis drei nebeneinander. So sind die Steine auch ohne Farbe zu unterscheiden. */
  const AUGEN = [
    [[0, -0.02, 0.25]],
    [[-0.17, -0.03, 0.155], [0.17, -0.03, 0.155]],
    [[-0.17, -0.1, 0.14], [0.17, -0.1, 0.14], [0, 0.17, 0.14]],
    [[-0.145, -0.145, 0.125], [0.145, -0.145, 0.125], [-0.145, 0.145, 0.125], [0.145, 0.145, 0.125]],
    [[-0.13, -0.04, 0.21], [0.22, 0.08, 0.115]],
    [[-0.265, 0, 0.12], [0, 0, 0.12], [0.265, 0, 0.12]],
  ];
  const leinwand = document.getElementById('brett'), c = leinwand.getContext('2d');
  let B = 0, H = 0, dpr = 1, n = 7, naegel = [], farben = [0, 1, 2, 3, 4, 5], platte = null;
  let feld = { x: 0, y: 0, k: 40 }; // Mitte des Bretts und Feldgröße in Pixeln
  let steine = new Map(), lose = [], funken = [], texte = [];
  let winkel = 0, lehne = 0, lehneV = 0, lehneZiel = 0, gedreht = 0, drehung = null, beben = 0;
  let letzter = null, bummZeit = -1, bummOrt = null, wahl = null, joker = null, leuchten = null, uhr = 0, wach = 1, pause = false, warten = [];
  let amZug = null, beiWahl = () => {}, beiVoll = () => {};

  // ---- Maße
  function einpassen() {
    const platz = document.querySelector('.platz');
    B = innerWidth; H = innerHeight; dpr = Math.min(3, devicePixelRatio || 1);
    if (leinwand.width !== Math.round(B * dpr) || leinwand.height !== Math.round(H * dpr)) { leinwand.width = Math.round(B * dpr); leinwand.height = Math.round(H * dpr); }
    if (platz) {
      const r = platz.getBoundingClientRect(), seite = n + 2 * RAND, k = Math.max(8, Math.min(r.width / seite, r.height / (seite + 1.06)));
      feld = { k, x: r.left + r.width / 2, y: r.top + r.height / 2 + k * 0.53 };
    }
    platteMalen(); wecken();
  }
  /** Die Vorderplatte mit den Löchern, einmal gemalt und dann nur noch gedreht. */
  function platteMalen() {
    const k = feld.k * dpr, s = (n + 2 * RAND) * k; platte = document.createElement('canvas'); platte.width = platte.height = Math.ceil(s);
    const p = platte.getContext('2d'); p.fillStyle = TINTE; p.beginPath(); p.roundRect(0, 0, s, s, k * 0.42); p.fill();
    p.globalCompositeOperation = 'destination-out';
    for (let z = 0; z < n; z++) for (let x = 0; x < n; x++) { if (naegel.includes(z * n + x)) continue; p.beginPath(); p.arc((x + 0.5 + RAND) * k, (z + 0.5 + RAND) * k, k * 0.425, 0, 7); p.fill(); }
    p.globalCompositeOperation = 'source-over';
    for (const i of naegel) {
      const x = (i % n + 0.5 + RAND) * k, y = (Math.floor(i / n) + 0.5 + RAND) * k;
      p.fillStyle = '#b9a9d6'; p.beginPath(); p.arc(x, y, k * 0.33, 0, 7); p.fill(); p.fillStyle = '#efe7ff'; p.beginPath(); p.arc(x, y - k * 0.03, k * 0.29, 0, 7); p.fill();
      p.strokeStyle = TINTE; p.lineWidth = k * 0.09; p.lineCap = 'round'; p.beginPath(); p.moveTo(x - k * 0.15, y - k * 0.12); p.lineTo(x + k * 0.15, y + k * 0.06); p.moveTo(x + k * 0.09, y - k * 0.18); p.lineTo(x - k * 0.09, y + k * 0.12); p.stroke();
    }
    p.fillStyle = '#c9b4ff'; p.font = `${k * 0.27}px "Rammetto One", sans-serif`; p.textAlign = 'center'; p.textBaseline = 'middle'; p.fillText('OBEN', s / 2, k * RAND * 0.55);
  }

  // ---- Steine
  const stein = (v, x, y) => ({ v, x, y, vy: 0, ziel: y, a: 0, gross: 1, pu: [0, 1], pv: [0, 0] });
  const farbe = (v) => ((v & R.SORTE) === R.JOKER ? -1 : farben[(v & R.SORTE) - 1]);
  function setzen(stand, plaetze) {
    n = stand.n; farben = plaetze; naegel = []; steine = new Map(); lose = []; funken = []; texte = []; warten = [];
    winkel = lehne = lehneV = lehneZiel = gedreht = beben = 0; drehung = wahl = joker = leuchten = amZug = letzter = bummOrt = null;
    stand.feld.forEach((v, i) => { if (v === R.NAGEL) naegel.push(i); else if (v) steine.set(i, stein(v, i % n, Math.floor(i / n))); });
    waechter.disconnect(); waechter.observe(document.querySelector('.platz')); einpassen();
  }

  // ---- Zeit
  const wecken = (s = 0.7) => { wach = Math.max(wach, s); };
  const bis = (fertig) => new Promise((ok) => { warten.push({ fertig, ok }); wecken(); });
  const nach = (ms) => { const e = uhr + ms / 1000; return bis(() => uhr >= e); };
  const alleLiegen = () => [...steine.values()].every((s) => s.y === s.ziel && !s.vy);

  function rechnen(dt) {
    uhr += dt; let dreh = 0;
    if (drehung) {
      drehung.t += dt; const p = Math.min(1, drehung.t / drehung.dauer), e = p < 0.5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2, neu = drehung.von + (drehung.nach - drehung.von) * e;
      dreh = neu - winkel; winkel = neu; if (p >= 1) { const d = drehung; drehung = null; d.ok(); }
    }
    const lv = lehne; lehneV += ((lehneZiel - lehne) * 260 - lehneV * 17) * dt; lehne += lehneV * dt; dreh += lehne - lv;
    beben *= Math.exp(-9 * dt);
    for (const s of [...steine.values(), ...lose]) {
      let wurf = false;
      if (s.y !== s.ziel || s.vy) {
        wurf = true; s.vy += FALL * dt; s.y += s.vy * dt;
        if (s.y >= s.ziel) {
          const w = s.vy; s.y = s.ziel;
          if (w > 5) { s.vy = -w * 0.2; Ton.spiel('klack', Math.min(1, w / 26)); beben = Math.min(0.09, beben + w * 0.0016); s.pv[1] += w * 0.5; s.pv[0] += (Math.random() - 0.5) * w; } else s.vy = 0;
        }
      }
      if (s.a) { s.a *= Math.exp(-11 * dt); if (Math.abs(s.a) < 0.01) s.a = 0; }
      // Wackelaugen: Die Pupille wird vom Auge mitgenommen und fällt dann wieder nach unten.
      const [x, y] = s.pu, co = Math.cos(dreh * 0.9), si = Math.sin(dreh * 0.9);
      s.pv[1] += (wurf ? -14 : 42) * dt; if (wahl) s.pv[0] += Math.max(-1, Math.min(1, (wahl.spalte - s.x) / 2)) * 20 * dt;
      let px = x * co - y * si + s.pv[0] * dt, py = x * si + y * co + s.pv[1] * dt; const l = Math.hypot(px, py);
      if (l > 1) { px /= l; py /= l; const q = s.pv[0] * px + s.pv[1] * py; if (q > 0) { s.pv[0] -= q * px * 1.25; s.pv[1] -= q * py * 1.25; } }
      const d = Math.exp(-2.6 * dt); s.pv[0] *= d; s.pv[1] *= d; s.pu = [px, py];
    }
    lose = lose.filter((s) => s.y < n + 25);
    for (const f of funken) { f.t += dt; f.vy += 1500 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.a += f.va * dt; }
    funken = funken.filter((f) => f.t < 0.8);
    for (const t of texte) t.t += dt; texte = texte.filter((t) => t.t < 1.1);
    if (leuchten) leuchten.t += dt;
    if (warten.length) { const jetzt = warten; warten = []; for (const w of jetzt) if (w.fertig()) w.ok(); else warten.push(w); }
    if (!(warten.length || drehung || funken.length || texte.length || lose.length || wahl || lehneZiel || Math.abs(lehneV) > 0.01)) wach -= dt; else wecken();
  }

  // ---- Malen
  const kreis = (x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
  /** Kugelbombe mit brennender Lunte */
  function bombeMalen(k) {
    c.strokeStyle = '#fff'; c.lineWidth = k * 0.09; c.lineCap = 'round'; c.beginPath(); c.moveTo(k * 0.14, -k * 0.3); c.quadraticCurveTo(k * 0.2, -k * 0.48, k * 0.36, -k * 0.42); c.stroke();
    c.fillStyle = '#fff'; kreis(0, k * 0.04, k * 0.43); c.fillStyle = TINTE; kreis(0, k * 0.04, k * 0.35); c.fillStyle = '#c9b4ff'; kreis(-k * 0.12, -k * 0.09, k * 0.08);
    c.fillStyle = '#ffc400'; kreis(k * 0.37, -k * 0.42, k * (0.09 + 0.04 * Math.sin(uhr * 40))); c.fillStyle = '#fff'; kreis(k * 0.37, -k * 0.42, k * 0.045);
  }
  /** Leimkleckse hinter einem Klebestein */
  function leimMalen(k) {
    for (const [f, g] of [[LEIMRAND, 1.08], [LEIM, 1]]) { c.fillStyle = f; for (let i = 0; i < 7; i++) { const w = i * 0.9 + 0.3; kreis(Math.cos(w) * k * 0.38, Math.sin(w) * k * 0.38, k * (i % 2 ? 0.13 : 0.17) * g); } }
  }
  function steinMalen(s, k, dreh) {
    const f = farbe(s.v), r = k * 0.45 * s.gross * (s.v & R.KLEBT ? 0.86 : 1);
    c.save(); c.translate(s.x * k, s.y * k);
    if (s.bombe) { c.rotate(-dreh); bombeMalen(k); c.restore(); return; }
    if (s.v & R.KLEBT) leimMalen(k * s.gross);
    c.rotate(-dreh); // ab hier aufrecht zum Bildschirm
    if (f < 0) {
      FARBE.slice(0, 4).forEach((x, i) => { c.fillStyle = x; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r, i * Math.PI / 2 + s.a + dreh, (i + 1) * Math.PI / 2 + s.a + dreh); c.fill(); });
      c.fillStyle = '#fff'; kreis(0, 0, r * 0.66); stern(s.pu[0] * r * 0.24, s.pu[1] * r * 0.24, r * 0.4);
    } else {
      c.fillStyle = DUNKEL[f]; kreis(0, 0, r); c.fillStyle = FARBE[f]; c.beginPath(); c.arc(0, 0, r, 0, 7); c.save(); c.clip(); kreis(-r * 0.08, -r * 0.13, r); c.restore();
      const co = Math.cos(dreh + s.a), si = Math.sin(dreh + s.a);
      for (const [ax, ay, ar] of AUGEN[f]) {
        const x = (ax * co - ay * si) * k * s.gross, y = (ax * si + ay * co) * k * s.gross, g = ar * k * s.gross;
        c.fillStyle = '#fff'; kreis(x, y, g); c.fillStyle = TINTE; kreis(x + s.pu[0] * g * 0.42, y + s.pu[1] * g * 0.42, g * 0.55);
      }
    }
    c.restore();
  }
  function stern(x, y, r) {
    c.fillStyle = TINTE; c.beginPath();
    for (let i = 0; i < 10; i++) { const w = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.46 : r; c.lineTo(x + Math.cos(w) * q, y + Math.sin(w) * q); }
    c.fill();
  }
  function malen() {
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, B, H);
    if (!document.querySelector('.platz')) return;
    const k = feld.k, w = winkel + lehne, seite = n + 2 * RAND, ecke = (Math.abs(Math.cos(w)) + Math.abs(Math.sin(w))) * seite * k;
    const mass = Math.abs(winkel) > 0.001 ? Math.min(1, (B - 6) / ecke) : 1, m = (n - 1) / 2;
    c.save(); c.translate(feld.x, feld.y + beben * k); c.scale(mass, mass); c.rotate(w);
    const p = seite * k;
    c.fillStyle = LOCH; c.beginPath(); c.roundRect(-p / 2 + 2, -p / 2 + 2, p - 4, p - 4, k * 0.4); c.fill();
    c.translate(-m * k, -m * k);
    if (wahl && wahl.zeile >= 0) { // Zielfeld und Spalte
      c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect((wahl.spalte - 0.5) * k, -0.5 * k, k, n * k);
    }
    for (const s of lose) steinMalen(s, k, w);
    for (const s of steine.values()) steinMalen(s, k, w);
    c.save(); c.translate(m * k, m * k); c.rotate(gedreht); c.drawImage(platte, -p / 2, -p / 2, p, p); c.restore();
    if (wahl && wahl.zeile >= 0) { c.strokeStyle = FARBE[farbe(wahl.v)]; c.lineWidth = k * 0.09; c.setLineDash([k * 0.2, k * 0.14]); c.beginPath(); if (wahl.extra === 'B') { const [x, y] = [wahl.spalte, wahl.zeile].map((q) => Math.max(0, q - 1)), [x2, y2] = [wahl.spalte, wahl.zeile].map((q) => Math.min(n - 1, q + 1)); c.roundRect((x - 0.5) * k, (y - 0.5) * k, (x2 - x + 1) * k, (y2 - y + 1) * k, k * 0.4); } else c.arc(wahl.spalte * k, wahl.zeile * k, k * 0.35, 0, 7); c.stroke(); c.setLineDash([]); }
    // Klebesteine und die Markierung am letzten Stein liegen auf der Platte
    for (const s of steine.values()) if (s.v & R.KLEBT && s.y === s.ziel) steinMalen(s, k, w);
    if (letzter && !drehung && letzter.y === letzter.ziel && !leuchten) { c.strokeStyle = '#fff'; c.lineWidth = k * 0.055; c.beginPath(); c.arc(letzter.x * k, letzter.y * k, k * 0.455, 0, 7); c.stroke(); }
    if (leuchten) {
      c.lineCap = 'round'; const e = Math.min(1, leuchten.t / 0.28);
      for (const r of leuchten.reihen) {
        const a = r.felder[0], b = r.felder[r.felder.length - 1], x = a % n, y = Math.floor(a / n), dx = b % n - x, dy = Math.floor(b / n) - y;
        c.strokeStyle = '#fff'; c.lineWidth = k * 0.16; c.beginPath(); c.moveTo(x * k, y * k); c.lineTo((x + dx * e) * k, (y + dy * e) * k); c.stroke();
        for (const i of r.felder) { c.lineWidth = k * 0.08; c.beginPath(); c.arc((i % n) * k, Math.floor(i / n) * k, k * 0.45, 0, 7); c.stroke(); }
      }
    }
    c.restore();
    // Über dem Brett: der angesagte Joker und der Stein in der Hand
    if (!drehung && Math.abs(winkel) < 0.001) {
      const ort = (s) => [feld.x + (s - m) * k, feld.y - (m + 1 + RAND + 0.04) * k];
      if (joker && joker.spalte >= 0) {
        const [x, y] = ort(joker.spalte), belegt = wahl && wahl.spalte === joker.spalte; c.save(); c.translate(x, y); c.globalAlpha = belegt ? 0.25 : 1;
        steinMalen({ v: R.JOKER, x: 0, y: 0, a: 0, gross: 0.78, pu: [0, 0] }, k, 0);
        c.fillStyle = TINTE; kreis(k * 0.3, -k * 0.26, k * 0.23); c.fillStyle = '#fff'; c.font = `800 ${k * 0.32}px Rubik, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(joker.in, k * 0.3, -k * 0.245);
        c.restore();
      }
      if (wahl) { const [x, y] = ort(wahl.spalte); c.save(); c.translate(x, y); steinMalen({ v: wahl.v, bombe: wahl.extra === 'B', x: 0, y: 0, a: Math.sin(uhr * 9) * 0.12, gross: 1, pu: [Math.sin(uhr * 7) * 0.7, 0.72] }, k, 0); c.restore(); }
    }
    if (bummOrt && uhr - bummZeit < 0.3) { const p3 = (uhr - bummZeit) / 0.3; c.globalAlpha = 1 - p3; c.fillStyle = '#fff'; kreis(...bummOrt, k * (0.6 + p3 * 1.6)); c.globalAlpha = 1; }
    for (const f of funken) { c.save(); c.translate(f.x, f.y); c.rotate(f.a); c.globalAlpha = Math.min(1, (0.8 - f.t) * 4); c.fillStyle = f.farbe; const g = f.g; c.fillRect(-g / 2, -g / 2, g, g * 0.7); c.restore(); }
    for (const t of texte) {
      const p2 = Math.min(1, t.t / 0.18), g = k * 1.15 * (p2 < 1 ? 0.5 + p2 * 0.7 : 1.2 - Math.min(0.2, (t.t - 0.18) * 2));
      c.save(); c.translate(t.x, t.y - t.t * k * 0.5); c.rotate(-0.08); c.globalAlpha = Math.min(1, (1.1 - t.t) * 4); c.font = `${g}px "Rammetto One", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.lineJoin = 'round'; c.lineWidth = g * 0.26; c.strokeStyle = TINTE; c.strokeText('+1', 0, 0); c.fillStyle = FARBE[t.f]; c.fillText('+1', 0, 0); c.restore();
    }
  }
  let zuletzt = 0;
  function takt(t) {
    requestAnimationFrame(takt);
    const dt = Math.min(0.05, (t - zuletzt) / 1000); zuletzt = t;
    if (pause || wach <= 0 || dt <= 0) return;
    const teile = Math.ceil(dt / 0.009); for (let i = 0; i < teile; i++) rechnen(dt / teile);
    malen();
  }

  // ---- Abspielen
  const drehen = (nachW, dauer) => new Promise((ok) => { drehung = { von: winkel + lehne, nach: nachW, t: 0, dauer, ok }; winkel += lehne; lehne = lehneV = lehneZiel = 0; wecken(); });
  /** Nach der Drehung bekommen alle Steine die Felder, auf denen man sie jetzt sieht. */
  function umrechnen(viertel) {
    let alt = steine;
    for (let q = 0; q < Math.abs(viertel); q++) { const neu = new Map(); for (const [i, s] of alt) neu.set(R.gedreht(n, i, viertel < 0 ? 'L' : 'R'), s); alt = neu; }
    steine = alt; for (const [i, s] of steine) { s.x = i % n; s.y = s.ziel = Math.floor(i / n); s.a += viertel * Math.PI / 2; }
    gedreht += viertel * Math.PI / 2; winkel = 0;
  }
  const mitteVon = (i) => [feld.x + (i % n - (n - 1) / 2) * feld.k, feld.y + (Math.floor(i / n) - (n - 1) / 2) * feld.k];

  function splittern(i, f) {
    const [x, y] = mitteVon(i);
    for (let j = 0; j < 9; j++) { const w = Math.random() * 7, v = 120 + Math.random() * 330; funken.push({ x, y, vx: Math.cos(w) * v, vy: Math.sin(w) * v - 260, a: w, va: (Math.random() - 0.5) * 20, t: Math.random() * 0.2, g: feld.k * (0.12 + Math.random() * 0.16), farbe: j % 4 === 0 ? '#fff' : FARBE[f < 0 ? j % 4 : f] }); }
  }

  const SPIELE = {
    async einwurf({ wer, spalte, zeile, klebt }) { wahl = null; const s = letzter = stein(wer + 1 + (klebt ? R.KLEBT : 0), spalte, -1 - RAND); s.ziel = zeile; s.vy = 3; steine.set(zeile * n + spalte, s); await bis(alleLiegen); if (klebt) { Ton.spiel('platsch'); await nach(160); } },
    async bombe({ spalte, zeile, weg }) {
      wahl = letzter = null; const s = stein(1, spalte, -1 - RAND); s.bombe = true; s.ziel = zeile; s.vy = 3; const i = zeile * n + spalte; steine.set(i, s);
      await bis(alleLiegen); await nach(260); steine.delete(i); Ton.spiel('bumm'); beben = 0.35; lehneV = (spalte < n / 2 ? -1 : 1) * 1.5; bummZeit = uhr; bummOrt = mitteVon(i);
      for (const j of [i, ...weg]) { const f = steine.has(j) ? farbe(steine.get(j).v) : 2; steine.delete(j); splittern(j, f); }
      await nach(420);
    },
    async joker({ spalte, zeile }) { joker = null; Ton.spiel('joker'); const s = stein(R.JOKER, spalte, -1 - RAND); s.ziel = zeile; s.vy = 1; s.a = -6; steine.set(zeile * n + spalte, s); await bis(alleLiegen); await nach(150); },
    async kippen({ wohin }) { wahl = letzter = null; Ton.spiel('kippen'); const v = wohin === 'L' ? -1 : 1; await drehen(v * Math.PI / 2, 0.46); umrechnen(v); },
    async fallen({ wege }) {
      const neu = wege.map(([a, b]) => { const s = steine.get(a); steine.delete(a); s.ziel = Math.floor(b / n); return [b, s]; });
      for (const [b, s] of neu) steine.set(b, s);
      await bis(alleLiegen); if (wege.length) await nach(120);
    },
    async vierer({ reihen, kette }) {
      leuchten = { reihen, t: 0 }; Ton.spiel('vierer', kette); await nach(720); leuchten = null; Ton.spiel('platzen'); letzter = null;
      for (const r of reihen) { const [x, y] = r.felder.reduce(([a, b], i) => { const [p, q] = mitteVon(i); return [a + p / r.felder.length, b + q / r.felder.length]; }, [0, 0]); texte.push({ x, y, f: farben[r.wer], t: 0 }); }
      for (const i of new Set(reihen.flatMap((r) => r.felder))) {
        const f = farbe(steine.get(i).v); steine.delete(i); splittern(i, f);
      }
      await nach(260);
    },
    async auskippen() {
      letzter = null;
      Ton.spiel('kippen'); await drehen(Math.PI, 0.8); umrechnen(2);
      for (const s of steine.values()) { s.ziel = n + 30; s.vy = Math.random() * 4; lose.push(s); } steine = new Map(); await nach(900);
    },
  };

  // ---- Eingabe
  const spalteBei = (e) => Math.max(0, Math.min(n - 1, Math.round((e.clientX - feld.x) / feld.k + (n - 1) / 2)));
  const nahe = (e) => { const h = (n / 2 + RAND) * feld.k; return e.clientY > feld.y - h - feld.k * 1.4 && e.clientY < feld.y + h + 34 && Math.abs(e.clientX - feld.x) < h + 30; };
  let finger = null, extra = null;
  function zeigen(e) {
    const spalte = spalteBei(e), zeile = R.landung(amZug, spalte);
    if (!wahl || wahl.spalte !== spalte) { Ton.spiel('tick'); wahl = { spalte, zeile, extra, v: amZug.dran + 1 + (extra === 'K' ? R.KLEBT : 0) }; wecken(); }
  }
  leinwand.addEventListener('pointerdown', (e) => { if (!amZug || finger !== null || !nahe(e)) return; finger = e.pointerId; try { leinwand.setPointerCapture(finger); } catch (x) { /* künstliche Ereignisse */ } zeigen(e); });
  leinwand.addEventListener('pointermove', (e) => { if (e.pointerId !== finger || !amZug) return; if (nahe(e)) zeigen(e); else { wahl = null; wecken(); } });
  leinwand.addEventListener('pointerup', (e) => {
    if (e.pointerId !== finger) return; finger = null; const w = wahl; wahl = null; wecken();
    if (!amZug || !w) return;
    if (w.zeile < 0) { Ton.spiel('nein'); lehneV = 1.6; beiVoll(); } else beiWahl(extra ? extra + w.spalte : w.spalte);
  });
  leinwand.addEventListener('pointercancel', (e) => { if (e.pointerId === finger) { finger = null; wahl = null; wecken(); } });
  addEventListener('resize', einpassen);
  const waechter = new ResizeObserver(einpassen); // auch wenn erst die Schrift lädt und der Platz sich ändert
  document.fonts.ready.then(einpassen); requestAnimationFrame(takt);

  window.Brett = {
    setzen, einpassen, nach, FARBE, DUNKEL, AUGEN,
    spiele: (schritt) => SPIELE[schritt.art](schritt),
    /** Schaltet die Eingabe für den Stand frei, null sperrt sie. */
    freigeben(stand, fn, voll) { amZug = stand; extra = null; if (stand) { beiWahl = fn; beiVoll = voll; } else { wahl = null; finger = null; } wecken(); },
    /** Nimmt ein Extra in die Hand: 'B', 'K' oder null. */
    extra(e) { extra = e; },
    /** Zeigt den Stein eines Bots oder eines Tipps über der Spalte. */
    zeige(stand, spalte, e) { wahl = spalte === null ? null : { spalte, zeile: R.landung(stand, spalte), extra: e, v: stand.dran + 1 + (e === 'K' ? R.KLEBT : 0) }; wecken(); },
    lehnen(w) { lehneZiel = w; wecken(); },
    joker(stand) { joker = stand ? { spalte: stand.jokerSpalte, in: stand.jokerIn } : null; wecken(); },
    halten(an) { pause = an; wecken(); },
    /** true, wenn ein Mensch ziehen darf. */
    get offen() { return !!amZug; },
    get mass() { return { ...feld, n }; },
  };
})();
