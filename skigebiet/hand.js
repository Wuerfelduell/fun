/* Handgriffe: kleine Geschicklichkeitsspiele auf einer Leinwand.
   Hand.start(name, p, fertig): fertig(g) mit g von 0 bis 1, null bei Abbruch. */
const Hand = (() => {
  const { klemm, mix, glatt, wuerfel, rausch } = Berg;
  let g, c, W, H, lauf = null, S = null, el;
  const TAU = Math.PI * 2;

  // --- Zeichenhilfen ------------------------------------------------------------------------------
  const kasten = (x, y, w, h, r = 6) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  function metall(x, y, w, h, hell = '#d9e1e8', dunkel = '#8996a3', r = 6) { const f = g.createLinearGradient(0, y, 0, y + h); f.addColorStop(0, hell); f.addColorStop(1, dunkel); g.fillStyle = f; kasten(x, y, w, h, r); g.fill(); }
  function text(t, x, y, gr = 16, f = '#12355b', aus = 'center', fett = 700) { g.font = `${fett} ${gr}px "Barlow Semi Condensed",sans-serif`; g.fillStyle = f; g.textAlign = aus; g.fillText(t, x, y); }
  function kreis(x, y, r, f) { g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
  function schraube(x, y, r, w) {
    const f = g.createLinearGradient(x - r, y - r, x + r, y + r); f.addColorStop(0, '#eef2f5'); f.addColorStop(1, '#7d8a97'); g.fillStyle = f;
    g.beginPath(); for (let i = 0; i < 6; i++) g.lineTo(x + Math.cos(w + i * TAU / 6) * r, y + Math.sin(w + i * TAU / 6) * r); g.closePath(); g.fill();
    g.strokeStyle = '#5e6b78'; g.lineWidth = 1.5; g.stroke(); kreis(x, y, r * .45, '#aab6c1');
  }
  function schluessel(x, y, w, r) {
    g.save(); g.translate(x, y); g.rotate(w); g.fillStyle = 'rgba(18,40,70,.16)'; kasten(-r * 1.2, -r * .25 + 6, r * 6.2, r * .9, 8); g.fill();
    metall(r * .6, -r * .42, r * 4.6, r * .84, '#e9eef2', '#8b98a5', 8); g.strokeStyle = '#96a3b0'; g.lineWidth = r * .6; g.beginPath(); g.arc(0, 0, r * 1.25, .5, TAU - .5); g.stroke(); g.restore();
  }
  function balken(x, y, w, h, wert, von, bis) {
    g.fillStyle = '#d5e0ea'; kasten(x, y, w, h, h / 2); g.fill(); g.fillStyle = '#2f9e62'; kasten(x + w * von, y, w * (bis - von), h, 3); g.fill();
    g.fillStyle = '#12355b'; kasten(x + w * klemm(wert, 0, 1) - 3, y - 6, 6, h + 12, 3); g.fill();
  }
  function eis(x, y, r, n, form) { g.save(); g.globalAlpha = .93; const f = g.createLinearGradient(x, y - r, x, y + r); f.addColorStop(0, '#ffffff'); f.addColorStop(1, '#a9cdea'); g.fillStyle = f; g.beginPath(); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, q = r * (.78 + wuerfel(i, form) * .36); g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fill(); g.strokeStyle = '#6fa3cd'; g.lineWidth = 1.5; for (let k = 0; k < n; k++) { g.beginPath(); const a = k * 2.2 + form; g.moveTo(x, y); g.lineTo(x + Math.cos(a) * r * .45, y + Math.sin(a) * r * .4); g.lineTo(x + Math.cos(a + .3) * r * .85, y + Math.sin(a + .3) * r * .85); g.stroke(); } g.restore(); }

  let ton = null;
  function klang(f, d = .06, art = 'triangle', v = .06) { try { ton = ton || new (window.AudioContext || window.webkitAudioContext)(); if (window.STUMM) return; const o = ton.createOscillator(), a = ton.createGain(); o.type = art; o.frequency.value = f; a.gain.setValueAtTime(v, ton.currentTime); a.gain.exponentialRampToValueAtTime(.0001, ton.currentTime + d); o.connect(a).connect(ton.destination); o.start(); o.stop(ton.currentTime + d); } catch (e) { /* ohne Ton */ } }
  const ruettel = (n) => { try { navigator.vibrate?.(n); } catch (e) { /* egal */ } };

  /** Drehung um einen Mittelpunkt mitzählen. */
  function kurbel(x, y) { let w0 = null; return { runter: (p) => { w0 = Math.atan2(p.y - y(), p.x - x()); }, zieh(p) { const w = Math.atan2(p.y - y(), p.x - x()); let d = w - w0; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; w0 = w; return Math.hypot(p.x - x(), p.y - y()) > 18 ? klemm(d, -.7, .7) : 0; } }; }

  const SPIEL = {
    // Etwas im Kreis auf ein Maß drehen
    stell: {
      text: (p) => p.text, knopf: 'Passt so',
      neu(p) { const k = kurbel(() => W / 2, () => H * .43); return { v: p.von, w: .4, k }; },
      runter(s, q) { s.k.runter(q); s.an = true; }, hoch(s) { s.an = false; },
      zieh(s, q, p) { if (!s.an) return; const d = s.k.zieh(q), alt = s.v; s.w += d; s.v = klemm(s.v + d / TAU * p.gang * 3, 0, p.max); if (Math.floor(alt / p.max * 40) !== Math.floor(s.v / p.max * 40)) { klang(180 + s.v / p.max * 260, .03, 'square', .025); } },
      mal(s, p) {
        const x = W / 2, y = H * .43, r = Math.min(W, H) * .075;
        if (p.bild === 'bremse') {
          const sp = s.v * 38; metall(x - 150, y - 130, 90, 260, '#b9c4ce', '#76838f'); g.fillStyle = '#7a4a32'; kasten(x - 60, y - 108, 16, 216, 3); g.fill();
          metall(x - 44 + sp, y - 150, 20, 300, '#f3f6f8', '#a5b1bc', 3); text('Belag', x - 52, y - 138, 14); text('Scheibe', x - 30 + sp, y + 172, 14);
          metall(x - 24 + sp, y - 26, 26, 52, '#cfd8e0', '#94a1ad', 2);
        } else { metall(x - 120, y - 100, 240, 200, '#6f7f8e', '#495865', 12); metall(x - 74, y - 58, 148, 116, '#dfe6ec', '#a9b5c0', 8); g.strokeStyle = '#c1121f'; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 70, y + 24); g.bezierCurveTo(x - 140, y + 40, x - 110, y + 130, x - 160, y + 160); g.stroke(); }
        schraube(x, y, r * 1.1, s.w); schluessel(x, y, s.w, r * 1.05);
        text(s.v.toFixed(p.max > 3 ? 1 : 2).replace('.', ',') + ' ' + p.einheit, x, H * .82, 34);
        text(`Soll ${String(p.soll[0]).replace('.', ',')} bis ${String(p.soll[1]).replace('.', ',')} ${p.einheit}`, x, H * .82 + 24, 16, '#4b657f', 'center', 500);
      },
      fertig(s, p) { const m = (p.soll[0] + p.soll[1]) / 2, w = (p.soll[1] - p.soll[0]) / 2, d = Math.abs(s.v - m); return d <= w ? 1 : klemm(1 - (d - w) / (w * 5), 0, .8); },
    },

    // Hubzug: hin und her ratschen, am Ende sauber ablegen
    zug: {
      text: () => 'Den Hebel hin und her ziehen. Zu hoch oder zu tief legt sich nichts sauber ab.', knopf: 'Ablassen',
      neu() { return { v: .08, w: -.6, r: 0 }; },
      runter(s, q) { s.an = q; }, hoch(s) { s.an = null; },
      zieh(s, q) { if (!s.an) return; const alt = s.w; s.w = klemm(s.w + (q.x - s.an.x) / 90, -.9, .9); s.an = q; const d = s.w - alt; if (d > 0) { s.v = Math.min(1, s.v + d * .055); s.r += d; if (s.r > .2) { s.r = 0; klang(420, .025, 'square', .03); ruettel(8); } } },
      mal(s, p) {
        const x = W * .44, y0 = H * .13, unten = H * .6, hub = s.v * H * .36;
        g.strokeStyle = '#33414e'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y0); g.lineTo(x, unten - hub); g.stroke();
        if (p.bild === 'seil') {
          const ry = unten - p.soll * H * .36;                      // Rolle auf der richtigen Höhe
          for (const k of [-1, 1]) { const rx = x + k * W * .3; kreis(rx, ry + 34, 36, '#4d5b68'); kreis(rx, ry + 34, 29, '#23292f'); kreis(rx, ry + 34, 12, '#c4ced7'); g.fillStyle = '#ffc93c'; g.fillRect(rx - 40, ry - 8, 5, 26); g.fillRect(rx + 35, ry - 8, 5, 26); }
          g.strokeStyle = '#8c97a2'; g.lineWidth = 13; g.lineCap = 'round'; g.beginPath(); g.moveTo(-10, unten - hub + 24); g.quadraticCurveTo(x, unten - hub - 22, W + 10, unten - hub + 24); g.stroke();
          g.strokeStyle = 'rgba(40,52,64,.55)'; g.lineWidth = 1.5; for (let i = -10; i < W; i += 13) { const t = (i + 10) / (W + 20), yy = (1 - t) * (1 - t) * (unten - hub + 24) + 2 * t * (1 - t) * (unten - hub - 22) + t * t * (unten - hub + 24); g.beginPath(); g.moveTo(i, yy + 6); g.lineTo(i + 7, yy - 6); g.stroke(); }
        } else {
          metall(W * .1, unten + 26, W * .8, 16, '#a7b3be', '#64727f', 3); const wx = W * .16 + s.v * W * .5; metall(wx - 34, unten - 34, 92, 58, '#e23b3b', '#96161c', 8); kreis(wx - 14, unten + 22, 11, '#26313b'); kreis(wx + 38, unten + 22, 11, '#26313b');
          g.fillStyle = '#2f9e62'; g.fillRect(W * .16 + p.soll * W * .5 - 2, unten - 60, 5, 84); text('Marke', W * .16 + p.soll * W * .5, unten - 68, 14);
          g.strokeStyle = '#33414e'; g.lineWidth = 4; g.beginPath(); g.moveTo(wx + 58, unten - 8); g.lineTo(W, unten - 8); g.stroke();
        }
        metall(x - 26, y0 - 16, 52, 66, '#ffcf4a', '#cc8d00', 10); g.save(); g.translate(x, y0 + 16); g.rotate(s.w * .8); metall(-9, 0, 18, H * .24, '#e9eef2', '#8b98a5', 9); kreis(0, H * .24, 17, '#c1121f'); g.restore();
      },
      fertig(s, p) { const d = Math.abs(s.v - p.soll); return d < .05 ? 1 : klemm(1 - (d - .05) * 3.2, 0, .85); },
    },

    // Eis abklopfen, ohne das Teil zu treffen oder zu fest zu schlagen
    klopfen: {
      text: () => 'Kurz antippen löst das Eis. Lang drücken schlägt fest zu und kann das Teil verbeulen.',
      neu(p) { const e = []; for (let i = 0; i < p.n; i++) { const a = i / p.n * TAU + .3; e.push({ x: Math.cos(a) * (.26 + (i % 3) * .08), y: Math.sin(a) * (.17 + (i % 2) * .09), l: 3, r: 25 + (i * 7) % 13, f: i }); } return { e, beule: [], split: [], h: null }; },
      ort: (e) => [W / 2 + e.x * W, H * .46 + e.y * H * 1.05],
      runter(s, q) { s.h = { ...q, t: performance.now() }; },
      hoch(s, p) {
        if (!s.h) return; const lang = performance.now() - s.h.t, kraft = lang < 260 ? 1 : 3, t = s.e.find((e) => { const [x, y] = this.ort(e); return e.l > 0 && Math.hypot(x - s.h.x, y - s.h.y) < e.r + 10; });
        s.schlag = { ...s.h, z: 1 }; s.h = null;
        if (t) { t.l -= kraft; klang(900 + t.l * 120, .05, 'triangle', .08); if (t.l <= 0) { const [x, y] = this.ort(t); for (let i = 0; i < 9; i++) s.split.push({ x, y, vx: (Math.random() - .5) * 240, vy: -Math.random() * 180, r: 3 + Math.random() * 6 }); klang(1400, .12, 'triangle', .06); } if (kraft > 1) { s.beule.push({ x: s.schlag.x, y: s.schlag.y }); klang(110, .15, 'square', .06); ruettel(40); } }
        else if (Math.hypot(s.schlag.x - W / 2, (s.schlag.y - H * .46) * .8) < W * .36) { s.beule.push({ x: s.schlag.x, y: s.schlag.y }); klang(130, .12, 'square', .05); ruettel(25); }
        if (!s.e.some((e) => e.l > 0)) s.ende = (s.ende || 0) || performance.now() + 700;
      },
      mal(s, p, dt) {
        const x = W / 2, y = H * .46;
        if (p.bild === 'scheibe') { kreis(x, y, W * .37, '#5d6b78'); kreis(x, y, W * .335, '#c8d1d9'); kreis(x, y, W * .29, '#f2c230'); for (let i = 0; i < 6; i++) { g.save(); g.translate(x, y); g.rotate(i * TAU / 6); g.fillStyle = '#cf9a00'; g.fillRect(-9, 26, 18, W * .25); g.restore(); } kreis(x, y, 32, '#7a8896'); }
        else if (p.bild === 'wind') { metall(x - 8, y, 16, H * .4, '#dfe6ec', '#98a5b1', 4); for (let i = 0; i < 3; i++) { const a = i * TAU / 3 - .5; g.strokeStyle = '#51606d'; g.lineWidth = 7; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * W * .26, y + Math.sin(a) * W * .26); g.stroke(); kreis(x + Math.cos(a) * W * .28, y + Math.sin(a) * W * .28, 30, '#26313b'); kreis(x + Math.cos(a) * W * .28 - 5, y + Math.sin(a) * W * .28 - 5, 21, '#465563'); } kreis(x, y, 20, '#c1121f'); }
        else if (p.bild === 'rollen') { metall(x - W * .4, y - 14, W * .8, 28, '#f2c230', '#b98200', 8); for (let i = 0; i < 4; i++) { const rx = x - W * .3 + i * W * .2; kreis(rx, y + 6, W * .085, '#4d5b68'); kreis(rx, y + 6, W * .062, '#20262c'); kreis(rx, y + 6, 11, '#c4ced7'); } g.strokeStyle = '#8c97a2'; g.lineWidth = 12; g.beginPath(); g.moveTo(0, y - W * .085); g.lineTo(W, y - W * .085); g.stroke(); }
        else { metall(x - W * .4, y - 20, W * .8, 40, '#e8edf1', '#92a0ac', 5); metall(x - W * .1, y + 20, W * .2, 84, '#d9e1e8', '#7f8c99', 5); metall(x - W * .37, y - 58, W * .16, 40, '#e23b3b', '#96161c', 6); g.strokeStyle = '#26313b'; g.lineWidth = 7; g.beginPath(); g.moveTo(x + W * .1, y + 70); g.quadraticCurveTo(x + W * .3, y + 80, x + W * .32, y + 160); g.stroke(); }
        for (const e of s.e) if (e.l > 0) { const [a, b] = this.ort(e); eis(a, b, e.r, 4 - e.l, e.f); }
        for (const b of s.beule) { kreis(b.x, b.y, 10, 'rgba(20,30,45,.32)'); kreis(b.x + 2, b.y + 2, 6, 'rgba(255,255,255,.35)'); }
        for (const k of s.split) { k.vy += 620 * dt; k.x += k.vx * dt; k.y += k.vy * dt; g.fillStyle = '#cfe5f6'; g.fillRect(k.x, k.y, k.r, k.r); }
        if (s.h) { const l = klemm((performance.now() - s.h.t) / 260, 0, 1); g.strokeStyle = l >= 1 ? '#c1121f' : '#12355b'; g.lineWidth = 4; g.beginPath(); g.arc(s.h.x, s.h.y, 40, -Math.PI / 2, -Math.PI / 2 + TAU * l); g.stroke(); }
        if (s.schlag && s.schlag.z > 0) { s.schlag.z -= dt * 6; g.save(); g.translate(s.schlag.x + 12, s.schlag.y - 12); g.rotate(-.7 + s.schlag.z * .5); g.fillStyle = '#9b6236'; g.fillRect(10, -7, 110, 13); metall(-14, -26, 32, 52, '#4d5a66', '#252e36', 5); g.restore(); }
        text(`Noch ${s.e.filter((e) => e.l > 0).length} Eisstücke${s.beule.length ? `, ${s.beule.length} ${s.beule.length > 1 ? 'Dellen' : 'Delle'}` : ''}`, x, H * .93, 18);
        if (s.ende && performance.now() > s.ende) ende(klemm(1 - s.beule.length * .14, .2, 1));
      },
    },

    // Handpumpe: der Druck läuft nach, also rechtzeitig aufhören
    pumpen: {
      text: () => 'Pumpenhebel auf und ab ziehen. Der Druck läuft nach dem letzten Hub noch nach.', knopf: 'Ventil schließen',
      neu() { return { v: 84, nach: 0, h: 0 }; },
      runter(s, q) { s.an = q; }, hoch(s) { s.an = null; },
      zieh(s, q) { if (!s.an) return; const alt = s.h; s.h = klemm(s.h + (q.y - s.an.y) / (H * .26), 0, 1); s.an = q; const d = s.h - alt; if (d > 0) { s.nach += d * 6.5; if (Math.random() < .3) klang(90, .05, 'sawtooth', .03); } },
      mal(s, p, dt) {
        const d = Math.min(s.nach, dt * (3 + s.nach * 1.3)); s.nach -= d; s.v = Math.min(150, s.v + d);
        const x = W * .5, y = H * .32, r = Math.min(W * .32, H * .24); kreis(x, y, r + 9, '#51606d'); kreis(x, y, r, '#fbfdfe');
        const w = (b) => Math.PI * .75 + (b - 60) / 90 * Math.PI * 1.5; g.lineWidth = 11; g.strokeStyle = '#2f9e62'; g.beginPath(); g.arc(x, y, r - 15, w(115), w(125)); g.stroke(); g.strokeStyle = '#d3222a'; g.beginPath(); g.arc(x, y, r - 15, w(135), w(150)); g.stroke();
        for (let b = 60; b <= 150; b += 5) { const a = w(b), l = b % 15 ? 6 : 13; g.strokeStyle = '#12355b'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + Math.cos(a) * (r - 4), y + Math.sin(a) * (r - 4)); g.lineTo(x + Math.cos(a) * (r - 4 - l), y + Math.sin(a) * (r - 4 - l)); g.stroke(); if (!(b % 15)) text(b, x + Math.cos(a) * (r - 34), y + Math.sin(a) * (r - 34) + 5, 14); }
        g.save(); g.translate(x, y); g.rotate(w(s.v)); g.fillStyle = '#c1121f'; g.beginPath(); g.moveTo(-14, -5); g.lineTo(r - 24, 0); g.lineTo(-14, 5); g.fill(); g.restore(); kreis(x, y, 9, '#12355b'); text('bar', x, y + r * .55, 15);
        const py = H * .7; metall(W * .3, py + 20, W * .22, H * .2, '#e23b3b', '#96161c', 8); g.save(); g.translate(W * .41, py + 24); g.rotate(-.55 + s.h * .75); metall(0, -9, W * .42, 18, '#e9eef2', '#8b98a5', 9); kreis(W * .42, 0, 19, '#26313b'); g.restore();
      },
      fertig(s) { const v = s.v + s.nach, d = Math.abs(v - 120); return d <= 5 ? 1 : klemm(1 - (d - 5) / 22, 0, .85); },
    },

    // Altes Teil abschrauben, neues richtig herum einsetzen, festschrauben
    tausch: {
      text: (p, s) => s.stufe === 0 ? 'Schrauben gegen den Uhrzeigersinn lösen.' : s.stufe === 1 ? 'Altes Teil nach unten wegziehen.' : s.stufe === 2 ? 'Neues Teil hineinziehen. Antippen dreht es.' : 'Schrauben im Uhrzeigersinn festziehen.',
      neu(p) { const n = p.schrauben; return { stufe: 0, sch: Array.from({ length: n }, (_, i) => ({ x: n === 1 ? 0 : i ? 1 : -1, v: 1, w: i })), teil: { x: 0, y: 0 }, neu: { x: 0, y: .36, w: [1, 2, 3][Math.random() * 3 | 0] }, fehl: 0 }; },
      sp: (q) => [W / 2 + q.x * W * .29, H * .3],
      runter(s, q) {
        s.an = q; s.weg = 0; s.dreh = null;
        if (s.stufe === 0 || s.stufe === 3) s.sch.forEach((k) => { const [x, y] = this.sp(k); if (Math.hypot(q.x - x, q.y - y) < 95 && !s.dreh) { s.dreh = k; s.k = kurbel(() => x, () => y); s.k.runter(q); } });
        const t = s.stufe === 1 ? s.teil : s.stufe === 2 ? s.neu : null; if (t && Math.hypot(q.x - (W / 2 + t.x * W), q.y - (H * .3 + t.y * H)) < 90) s.zug = t;
      },
      zieh(s, q) {
        if (!s.an) return; s.weg += Math.hypot(q.x - s.an.x, q.y - s.an.y);
        if (s.dreh) { const d = s.k.zieh(q), k = s.dreh; k.w += d; const alt = k.v; k.v = klemm(k.v + d / TAU * .55, 0, 1); if ((alt * 12 | 0) !== (k.v * 12 | 0)) klang(260 + k.v * 200, .03, 'square', .025); if (s.stufe === 0 && s.sch.every((k) => k.v <= .02)) { s.stufe = 1; s.dreh = null; ruettel(20); } if (s.stufe === 3 && s.sch.every((k) => k.v >= .98)) { klang(660, .2); ende(klemm(1 - s.fehl * .2, .3, 1)); } }
        if (s.zug) { s.zug.x += (q.x - s.an.x) / W; s.zug.y += (q.y - s.an.y) / H; }
        s.an = q;
      },
      hoch(s) {
        if (s.stufe === 1 && s.zug && s.teil.y > .22) { s.stufe = 2; s.teil.weg = true; }
        else if (s.stufe === 2 && s.zug) { if (s.weg < 9) { s.neu.w = (s.neu.w + 1) % 4; klang(500, .04); } else if (Math.hypot(s.neu.x, s.neu.y) < .09) { if (s.neu.w === 0) { s.neu.x = s.neu.y = 0; s.stufe = 3; klang(330, .12); ruettel(25); } else { s.fehl++; s.neu.y = .34; s.neu.x = 0; klang(120, .15, 'square', .05); } } }
        s.an = s.zug = s.dreh = null;
      },
      teil(p, alt) {
        const a = alt;
        if (p.teil === 'filter') { metall(-62, -46, 124, 92, a ? '#8d8a80' : '#f5f7f9', a ? '#5f5a50' : '#b9c6d2', 6); g.strokeStyle = a ? '#4a463e' : '#8fa2b4'; g.lineWidth = 3; for (let i = -48; i < 60; i += 13) { g.beginPath(); g.moveTo(i, -34); g.lineTo(i, 34); g.stroke(); } }
        else if (p.teil === 'rolle') { kreis(0, 0, 58, '#5a6875'); kreis(0, 0, 47, a ? '#6b6660' : '#1f252b'); if (a) { g.fillStyle = '#c9d2da'; g.beginPath(); g.arc(0, 0, 48, -.5, 1); g.lineTo(0, 0); g.fill(); } kreis(0, 0, 20, '#d3dbe2'); }
        else if (p.teil === 'stab') { metall(-70, -8, a ? 58 : 140, 16, '#ffd166', '#c98f00', 4); if (a) { g.save(); g.rotate(.35); metall(8, -14, 58, 16, '#ffd166', '#c98f00', 4); g.restore(); } }
        else if (p.teil === 'patrone') { metall(-26, -58, 52, 116, a ? '#cfc6b4' : '#fbf7ec', a ? '#8b8069' : '#cfc5b0', 8); metall(-28, -62, 56, 24, '#e2b45c', '#a5761e', 5); metall(-28, 38, 56, 24, '#b9c4ce', '#76838f', 5); if (a) kreis(0, 4, 13, '#3a2c22'); else { g.fillStyle = '#c1121f'; g.fillRect(-14, -8, 28, 18); } }
        else if (p.teil === 'feder') { g.lineWidth = 9; g.strokeStyle = a ? '#8a5a3c' : '#4c86c6'; g.beginPath(); for (let i = 0; i <= 12; i++) g.lineTo(-62 + i * 10.3 + (a && i > 6 ? 12 : 0), i % 2 ? -30 : 30); g.stroke(); }
        else if (p.teil === 'schlauch') { g.strokeStyle = a ? '#4b4038' : '#20262c'; g.lineWidth = 19; g.lineCap = 'butt'; g.beginPath(); g.moveTo(-66, 0); g.bezierCurveTo(-30, -44, 30, 44, 66, 0); g.stroke(); metall(-82, -14, 24, 28); metall(58, -14, 24, 28); if (a) { g.strokeStyle = '#d98324'; g.lineWidth = 4; g.beginPath(); g.moveTo(4, -4); g.lineTo(14, 14); g.stroke(); } }
        else if (p.teil === 'topf') { kreis(0, 0, 54, a ? '#7c868f' : '#e23b3b'); kreis(0, 0, 36, a ? '#59636c' : '#b51d25'); g.strokeStyle = '#eef2f5'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i < 40; i++) { const t = i * .4; g.lineTo(Math.cos(t) * (4 + i * .75), Math.sin(t) * (4 + i * .75)); } g.stroke(); }
        else { metall(-20, -52, 40, 72, a ? '#a39d92' : '#eef2f5', a ? '#6d675d' : '#9aa7b3', 8); metall(-10, 20, 20, 36, '#e2b45c', '#a5761e', 3); g.strokeStyle = '#c1121f'; g.lineWidth = 6; g.beginPath(); g.moveTo(0, -52); g.lineTo(0, -66); g.stroke(); }
        g.fillStyle = '#12355b'; g.beginPath(); g.moveTo(0, -78); g.lineTo(9, -64); g.lineTo(-9, -64); g.fill();          // Pfeil: oben
      },
      mal(s, p) {
        const x = W / 2, y = H * .3; metall(x - W * .4, y - H * .17, W * .8, H * .34, '#74879a', '#4b5d6e', 14); g.fillStyle = '#33424f'; kasten(x - 88, y - 84, 176, 168, 10); g.fill(); g.fillStyle = '#ffd166'; g.beginPath(); g.moveTo(x, y - 82); g.lineTo(x + 9, y - 68); g.lineTo(x - 9, y - 68); g.fill();
        g.setLineDash([6, 6]); g.strokeStyle = '#5a6b7a'; g.lineWidth = 2; kasten(x - 70, y - 62, 140, 124, 8); g.stroke(); g.setLineDash([]);
        if (!s.teil.weg) { g.save(); g.translate(x + s.teil.x * W, y + s.teil.y * H); this.teil(p, true); g.restore(); }
        if (s.stufe >= 2) { g.save(); g.translate(x + s.neu.x * W, y + s.neu.y * H); g.rotate(s.neu.w * Math.PI / 2); this.teil(p, false); g.restore(); }
        for (const k of s.sch) { const [a, b] = this.sp(k), ab = (1 - k.v) * 16, zeig = s.stufe !== 1 && s.stufe !== 2; if (zeig) schluessel(a, b - ab, k.w, 13); schraube(a, b - ab, 17 + (1 - k.v) * 3, k.w); }
        text(s.fehl ? `${s.fehl}× falsch herum angesetzt` : '', x, H * .93, 16, '#a3161c');
      },
    },

    // Sicherheitskreis: Spannung an den Klemmen messen
    kette: {
      text: () => 'Klemmen antippen misst die Spannung gegen Masse. Jede Messung kostet eine Minute.', knopf: 'Fertig gemessen',
      neu(p) { return { m: {}, n: 0, p }; },
      ort: (i) => [W * .2, H * .06 + i * H * .093],
      runter(s, q, p) { for (let i = 0; i <= p.k.length; i++) { const [x, y] = this.ort(i); if (Math.abs(q.y - y) < H * .046 && q.x < W * .5) { if (s.m[i] === undefined) { s.m[i] = i <= p.bruch ? 24 : 0; s.n++; } s.jetzt = i; klang(s.m[i] ? 700 : 200, .08); } } },
      mal(s, p) {
        const n = p.k.length, [x, a] = this.ort(0), [, b] = this.ort(n); metall(x - 42, a - 26, 84, b - a + 52, '#e7ecf0', '#b6c2cd', 8); g.strokeStyle = '#d3222a'; g.lineWidth = 4;
        for (let i = 0; i <= n; i++) {
          const [, y] = this.ort(i); if (i < n) { const y2 = this.ort(i + 1)[1], m = (y + y2) / 2; g.strokeStyle = '#c1121f'; g.lineWidth = 3.5; g.beginPath(); g.moveTo(x + 14, y); g.lineTo(W * .4, y); g.lineTo(W * .4, m - 10); g.moveTo(W * .4, m + 10); g.lineTo(W * .4, y2); g.lineTo(x + 14, y2); g.stroke(); g.fillStyle = '#12355b'; kasten(W * .4 - 9, m - 11, 18, 22, 4); g.fill(); text(p.k[i], W * .4 + 18, m + 6, 16, '#12355b', 'left'); }
          kreis(x, y, 15, '#5b6976'); kreis(x, y, 11, s.jetzt === i ? '#ffc93c' : '#d5dde4'); g.strokeStyle = '#5b6976'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 7, y - 3); g.lineTo(x + 7, y + 3); g.stroke();
          if (s.m[i] !== undefined) text(s.m[i] + ' V', x - 24, y + 6, 17, s.m[i] ? '#1d7a49' : '#b3161e', 'right');
        }
        kasten(W * .56, H * .88, W * .38, H * .1, 8); g.fillStyle = '#ffc93c'; g.fill(); kasten(W * .59, H * .895, W * .32, H * .07, 5); g.fillStyle = '#dfe9d8'; g.fill(); text(s.jetzt === undefined ? '--.- V' : s.m[s.jetzt].toFixed(1).replace('.', ',') + ' V', W * .75, H * .945, 24, '#1c2a20');
        text('24 V vom Netzteil', x - 40, a - 32, 13, '#4b657f', 'left', 500);
      },
      fertig: (s) => s,
    },

    // Raupe fahren: Bahnen überlappen, Haufen mitnehmen, dünne Stellen füllen, Hindernissen ausweichen
    raupe: {
      text: () => 'Mit dem Finger lenken. Jede Bahn soll die vorige leicht überlappen.',
      neu(p) {
        const n = 420, B = 40, F = new Uint8Array(n * B), form = p.form, hind = [], haufen = [], loch = [];
        for (let i = 0; i < 5; i++) hind.push({ z: 60 + i * 74 + Math.random() * 30, x: i % 2 ? .035 : .965 });
        for (let i = 0; i < 6; i++) { haufen.push({ z: 40 + i * 62 + Math.random() * 30, x: .15 + Math.random() * .7, m: 1 }); loch.push({ z: 62 + i * 60 + Math.random() * 30, x: .15 + Math.random() * .7, m: 1 }); }
        return { n, B, F, form, hind, haufen, loch, bahn: 0, z: 0, x: .17, soll: .17, last: 0, stoss: 0, schnitt: 0 };
      },
      runter(s, q) { s.an = true; this.zieh(s, q); }, hoch(s) { s.an = false; },
      zieh(s, q) { if (s.an) s.finger = q.x; },
      mitte: (s, z) => { const i = klemm(z / s.n * (s.form.length - 1), 0, s.form.length - 1.001), k = i | 0; return mix(s.form[k], s.form[k + 1], i - k); },
      mal(s, p, dt) {
        const hoch = s.bahn % 2 === 0, sk = H / 62, bw = W * .76, links = (z) => W / 2 - bw / 2 + (this.mitte(s, z) - this.mitte(s, s.z)) * W * .5, yv = (z) => hoch ? H * .7 - (z - s.z) * sk : H * .7 - (s.z - z) * sk;
        if (s.finger !== undefined) s.soll = klemm((s.finger - links(s.z)) / bw, .02, .98);
        const tempo = s.stoss > 0 ? 4 : 34; s.stoss -= dt; s.x += klemm(s.soll - s.x, -dt * .75, dt * .75); const vor = s.z; s.z += (hoch ? 1 : -1) * tempo * dt;
        for (let z = Math.min(vor, s.z) | 0; z <= Math.max(vor, s.z); z++) if (z >= 0 && z < s.n) for (let b = Math.max(0, (s.x - .155) * s.B | 0); b < Math.min(s.B, (s.x + .155) * s.B); b++) s.F[z * s.B + b] = Math.min(3, s.F[z * s.B + b] + 1 || 1);
        for (const h of s.hind) if (Math.abs(h.z - s.z) < 2.2 && Math.abs(h.x - s.x) < .17 && !h.weg) { h.weg = 1; s.schnitt++; s.stoss = .8; klang(80, .3, 'sawtooth', .08); ruettel(90); }
        for (const h of s.haufen) if (h.m && Math.abs(h.z - s.z) < 2 && Math.abs(h.x - s.x) < .16) { h.m = 0; s.last++; klang(150, .15); }
        for (const h of s.loch) if (h.m && s.last > 0 && Math.abs(h.z - s.z) < 2 && Math.abs(h.x - s.x) < .16) { h.m = 0; s.last--; klang(240, .15); }
        // Nachtboden
        g.fillStyle = '#31508a'; g.fillRect(0, 0, W, H);
        const zeilen = Math.ceil(H / sk) + 2;
        for (let i = -20; i < zeilen; i++) {
          const z = Math.floor(s.z) + (hoch ? i : -i) * 1; if (z < -3 || z > s.n + 3) continue; const y = yv(z), l = links(z);
          g.fillStyle = '#8fb0dc'; g.fillRect(l - 3, y - sk, bw + 6, sk + 1);
          if (z >= 0 && z < s.n) for (let b = 0; b < s.B; b++) { const f = s.F[z * s.B + b]; if (f) { g.fillStyle = b % 2 ? '#dfeafa' : '#bcd2ee'; g.fillRect(l + b * bw / s.B, y - sk, bw / s.B + .6, sk + 1); } else if (b % 3 === 0 && z % 2 === 0 && wuerfel(z, b, 3) > .5) { const r = wuerfel(b, z, 4); g.fillStyle = 'rgba(52,86,146,.42)'; g.beginPath(); g.ellipse(l + (b + r) * bw / s.B, y, 6 + r * 9, 3 + r * 3, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(214,230,250,.7)'; g.beginPath(); g.ellipse(l + (b + r) * bw / s.B - 2, y - 3, 5 + r * 7, 2.4, 0, 0, TAU); g.fill(); } }
          if (z % 9 === 0) for (const k of [0, 1]) { const a = l + (k ? bw + 15 : -15) + (wuerfel(z, k) - .5) * 14; g.drawImage(Berg.baumbild(z % 3, true), a - 19, y - 52, 38, 58); }
        }
        const da = (o) => [links(o.z) + o.x * bw, yv(o.z)];
        for (const h of s.loch) if (h.m) { const [a, b] = da(h); g.fillStyle = '#6f7350'; g.beginPath(); g.ellipse(a, b, 23, 14, .2, 0, TAU); g.fill(); g.fillStyle = '#57593c'; g.beginPath(); g.ellipse(a + 5, b + 2, 12, 7, 0, 0, TAU); g.fill(); }
        for (const h of s.haufen) if (h.m) { const [a, b] = da(h); g.fillStyle = 'rgba(30,60,120,.4)'; g.beginPath(); g.ellipse(a + 5, b + 5, 25, 14, 0, 0, TAU); g.fill(); g.fillStyle = '#f7fbff'; g.beginPath(); g.ellipse(a, b, 24, 17, 0, 0, TAU); g.fill(); }
        for (const h of s.hind) { const [a, b] = da(h); g.save(); g.translate(a, b); if (h.weg) g.rotate(1.2); metall(-5, -34, 10, 40, '#ffd166', '#c98f00', 3); metall(-13, -50, 26, 22, '#e23b3b', '#96161c', 8); g.restore(); }
        // Raupe mit Licht
        const [rx, ry] = [links(s.z) + s.x * bw, H * .7], ww = bw * .31; const lk = g.createRadialGradient(rx, ry - 60, 10, rx, ry - 110, 150); lk.addColorStop(0, 'rgba(255,240,190,.55)'); lk.addColorStop(1, 'rgba(255,240,190,0)'); g.fillStyle = lk; g.beginPath(); g.moveTo(rx - ww * .4, ry - 24); g.lineTo(rx - ww * 1.1, ry - 230); g.lineTo(rx + ww * 1.1, ry - 230); g.lineTo(rx + ww * .4, ry - 24); g.fill();
        metall(rx - ww * .5, ry - 34, ww, 9, '#dfe6ec', '#8b98a5', 3); if (s.last) { g.fillStyle = '#f7fbff'; for (let i = 0; i < Math.min(4, s.last) * 3; i++) { g.beginPath(); g.arc(rx - ww * .36 + i * ww * .065, ry - 38 - (i % 3) * 3, 7, 0, TAU); g.fill(); } }
        g.fillStyle = '#1b2229'; kasten(rx - ww * .38, ry - 24, ww * .2, 52, 4); g.fill(); kasten(rx + ww * .18, ry - 24, ww * .2, 52, 4); g.fill(); metall(rx - ww * .22, ry - 20, ww * .44, 42, '#ff5449', '#ad1a20', 7); g.fillStyle = '#bfe3f7'; kasten(rx - ww * .16, ry - 15, ww * .32, 13, 3); g.fill(); metall(rx - ww * .5, ry + 26, ww, 8, '#62707d', '#36424d', 2); kreis(rx, ry + 12, 4, Math.sin(performance.now() / 90) > 0 ? '#ffb703' : '#b57200');
        // kleine Übersicht
        g.fillStyle = 'rgba(9,26,52,.72)'; kasten(8, 8, 128, 48, 8); g.fill(); text(`Bahn ${Math.min(3, s.bahn + 1)} von 3`, 20, 29, 17, '#fff', 'left'); g.fillStyle = '#3e5f96'; kasten(20, 38, 104, 7, 3); g.fill(); g.fillStyle = '#ffc93c'; kasten(20, 38, 104 * klemm(hoch ? s.z / s.n : 1 - s.z / s.n, 0, 1), 7, 3); g.fill();
        if (s.z >= s.n && hoch || s.z <= 0 && !hoch && s.bahn) { s.bahn++; s.z = klemm(s.z, 0, s.n); if (s.bahn === 3) { let d = 0; for (const f of s.F) if (f) d++; const gut = d / s.F.length; ende({ note: klemm((gut - .55) / .4, 0, 1) * .8 + s.loch.filter((h) => !h.m).length / 6 * .2 - s.schnitt * .12, flaeche: gut, loch: s.loch.filter((h) => !h.m).length, schnitt: s.schnitt }); } }
      },
    },

    // Skiabfahrt: mit dem Akia vorsichtig, beim Vorlaufen durch die Tore
    abfahrt: {
      text: (p) => p.art === 'rennen' ? 'Mit dem Finger durch die Tore lenken. Enge Bögen bremsen.' : 'Mit dem Finger lenken. Im Akia liegt jemand: Buckeln und Leuten ausweichen.',
      neu(p) {
        const ziel = p.art === 'rennen' ? 620 : 520, d = []; let seite = Math.random() < .5 ? 1 : -1;
        if (p.art === 'rennen') for (let z = 55; z < ziel - 25; z += 38) { d.push({ a: 'tor', z, x: .5 + seite * (.12 + Math.random() * .2), f: d.length % 2 }); seite = -seite; }
        else for (let z = 45; z < ziel - 20; z += 15) { const x = .1 + Math.random() * .8; d.push(Math.random() < .42 ? { a: 'mensch', z, x, v: (Math.random() - .5) * .16, f: ['#2b6cff', '#ffb703', '#7a3cff', '#0aa678'][z % 4] } : { a: 'buckel', z, x }); }
        return { ziel, d, z: 0, x: .5, vx: 0, v: 9, zeit: 0, fehl: 0, spur: [], stoss: 0 };
      },
      runter(s, q) { s.finger = q.x; }, zieh(s, q) { if (s.finger !== undefined) s.finger = q.x; }, hoch(s) { s.finger = undefined; },
      mal(s, p, dt) {
        const rennen = p.art === 'rennen', bw = W * .86, L = W * .07, sk = H / 46, yv = (z) => H * .24 + (z - s.z) * sk, X = (x) => L + x * bw;
        s.zeit += dt; s.stoss = Math.max(0, s.stoss - dt);
        const soll = s.finger === undefined ? s.x : klemm((s.finger - L) / bw, .02, .98), a = klemm((soll - s.x) * 9, -1.15, 1.15); s.vx += (a - s.vx) * Math.min(1, dt * 7); s.x = klemm(s.x + s.vx * dt, .02, .98);
        s.v += ((rennen ? 34 : 25) - s.v) * dt * .55; s.v *= 1 - Math.abs(s.vx) * dt * .55; const vor = s.z; s.z += (s.stoss ? .55 : 1) * s.v * dt;
        s.spur.push([s.z, s.x]); if (s.spur.length > 160) s.spur.shift();
        for (const o of s.d) {
          if (o.v) { o.x += o.v * dt; if (o.x < .06 || o.x > .94) o.v = -o.v; }
          if (o.a === 'tor') { if (vor < o.z && s.z >= o.z) { o.ok = Math.abs(o.x - s.x) < .115; if (o.ok) klang(880, .05); else { s.fehl++; klang(140, .2, 'square', .05); ruettel(40); } } }
          else if (!o.weg && Math.abs(o.z - s.z) < 1.4 && Math.abs(o.x - s.x) < (o.a === 'mensch' ? .075 : .085)) { o.weg = 1; s.fehl++; s.stoss = .5; klang(100, .2, 'sawtooth', .07); ruettel(70); }
        }
        g.fillStyle = '#eef5fc'; g.fillRect(0, 0, W, H);
        g.strokeStyle = 'rgba(110,150,200,.28)'; g.lineWidth = 1; for (let i = 0; i < 24; i++) { const x = X(i / 23); g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
        for (let z = Math.floor(s.z - 14); z < s.z + 48; z++) { const y = yv(z); if (wuerfel(z, 5) > .4) { g.fillStyle = 'rgba(120,158,205,.3)'; g.fillRect(X(wuerfel(z, 6)), y, 16 + wuerfel(z, 7) * 22, 2); } if (z % 4 === 0) for (const k of [0, 1]) { const x = k ? W - 6 + wuerfel(z, 8) * 12 : -6 + wuerfel(z, 9) * 12; g.drawImage(Berg.baumbild(((z % 3) + 3) % 3, true), x - 22, y - 58, 44, 66); } }
        g.strokeStyle = 'rgba(90,130,185,.6)'; g.lineWidth = 2.5; for (const k of [-4, 4]) { g.beginPath(); for (const [z, x] of s.spur) g.lineTo(X(x) + k, yv(z)); g.stroke(); }
        for (const o of s.d) {
          const x = X(o.x), y = yv(o.z); if (y < -60 || y > H + 40) continue;
          if (o.a === 'buckel') { g.fillStyle = 'rgba(70,110,170,.5)'; g.beginPath(); g.ellipse(x + 3, y + 5, bw * .075, 13, 0, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, y, bw * .07, 12, 0, 0, TAU); g.fill(); }
          else if (o.a === 'mensch') { if (o.weg) continue; g.fillStyle = '#26364a'; g.fillRect(x - 11, y - 2, 22, 3); g.fillStyle = o.f; kasten(x - 8, y - 27, 16, 25, 5); g.fill(); kreis(x, y - 33, 8, '#ffe0bd'); kreis(x, y - 36, 7, '#33414e'); }
          else for (const k of [-1, 1]) { const t = x + k * bw * .115; g.strokeStyle = '#6b7a88'; g.lineWidth = 4; g.beginPath(); g.moveTo(t, y); g.lineTo(t, y - 46); g.stroke(); g.fillStyle = o.ok === false ? '#9aa7b3' : o.ok ? '#2f9e62' : o.f ? '#d3222a' : '#1668c7'; g.beginPath(); g.moveTo(t, y - 46); g.lineTo(t - k * 22, y - 40); g.lineTo(t - k * 22, y - 22); g.lineTo(t, y - 26); g.fill(); }
        }
        const zy = yv(s.ziel); if (zy < H + 40) { for (let i = 0; i < 24; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? '#12355b' : '#fff'; g.fillRect(X(i / 24), zy + j * 9, bw / 24 + 1, 9); } }
        const sx = X(s.x), sy = yv(s.z); g.save(); g.translate(sx, sy); g.rotate(-s.vx * .5);
        if (!rennen) { g.strokeStyle = '#51606d'; g.lineWidth = 3; g.beginPath(); g.moveTo(-6, -8); g.lineTo(-9, -30); g.moveTo(6, -8); g.lineTo(9, -30); g.stroke(); metall(-14, -78, 28, 50, '#ffb347', '#d96b00', 12); g.fillStyle = '#c1121f'; kasten(-10, -68, 20, 34, 6); g.fill(); g.fillStyle = '#fff'; g.fillRect(-2, -60, 4, 16); g.fillRect(-7, -54, 14, 4); }
        g.fillStyle = '#12355b'; g.fillRect(-7, -14, 4, 32); g.fillRect(3, -14, 4, 32); g.fillStyle = rennen ? '#ffc93c' : '#d3222a'; kasten(-10, -20, 20, 26, 7); g.fill(); if (!rennen) { g.fillStyle = '#fff'; g.fillRect(-1.500, -16, 3, 12); g.fillRect(-6, -11.500, 12, 3); } kreis(0, -20, 8, rennen ? '#12355b' : '#fff'); g.restore();
        g.fillStyle = 'rgba(9,26,52,.8)'; kasten(8, 8, 150, 50, 8); g.fill(); text(`${s.zeit.toFixed(1).replace('.', ',')} s`, 20, 32, 21, '#fff', 'left'); text(`${Math.round(s.v * 3.6)} km/h`, 146, 32, 16, '#fff', 'right'); g.fillStyle = '#3e5f96'; kasten(20, 42, 126, 6, 3); g.fill(); g.fillStyle = '#ffc93c'; kasten(20, 42, 126 * klemm(s.z / s.ziel, .02, 1), 6, 3); g.fill();
        if (s.z >= s.ziel + 4) { const par = rennen ? 25 : 27; ende({ note: klemm(1.05 - s.fehl * (rennen ? .11 : .15) - Math.max(0, s.zeit - par) * .05, 0, 1), zeit: s.zeit, fehl: s.fehl }); }
      },
    },

    // Lawine: Ladung ins Anbruchgebiet setzen
    sprengen: {
      text: () => 'Den Hang abfahren und die Neigung ablesen. Dann die Ladung setzen. Zwei Ladungen sind an Bord.', knopf: 'Ladung setzen',
      neu(p) {
        // Profil von rechts oben nach links unten: Grat, Triebschnee im Lee, Steilhang, Auslauf
        const wahr = .24 + Math.random() * .16, N = 100, w = [], s = [], y = [0];
        for (let i = 0; i <= N; i++) { const t = i / N; let n = t < .1 ? 8 : t < wahr - .07 ? 24 : t < wahr + .1 ? 37 : t < .62 ? 31 - (t - wahr) * 10 : t < .78 ? 48 : 12; n += rausch(t * 9, p.saat || 1, 4) * 3; w.push(n); s.push(t < .1 ? .15 : .25 + 1 * Math.exp(-Math.pow((t - wahr) / .09, 2)) + (t > .62 && t < .78 ? -.12 : .1)); if (i) y.push(y[i - 1] + Math.tan(n * Math.PI / 180)); }
        return { wahr, N, w, s, y, x: .7, zahl: 2, fall: null, geloest: 0, spur: [] };
      },
      runter(s, q) { s.an = true; this.zieh(s, q); }, hoch(s) { s.an = false; },
      zieh(s, q) { if (s.an && !s.fall) s.x = klemm(1 - (q.x - W * .04) / (W * .92), .02, .98); },
      px: (s, t) => W * .96 - t * W * .92,
      py(s, t, auf = 0) { const i = klemm(t * s.N, 0, s.N - .001), k = i | 0, y = mix(s.y[k], s.y[k + 1], i - k), sn = mix(s.s[k], s.s[k + 1], i - k); return H * .24 + y / s.y[s.N] * H * .56 - (auf ? sn * 26 * auf : 0); },
      knopfdruck(s) { if (s.fall || !s.zahl) return true; s.zahl--; const d = Math.abs(s.x - s.wahr), i = s.x * s.N | 0; s.fall = { x: s.x, t: 0, gut: d < .055 ? 1 : d < .12 && s.w[i] > 29 ? .5 : 0 }; klang(60, .6, 'sawtooth', .16); ruettel(180); return true; },
      mal(s, p, dt) {
        const h = g.createLinearGradient(0, 0, 0, H); h.addColorStop(0, '#5d9bd3'); h.addColorStop(1, '#dcecf5'); g.fillStyle = h; g.fillRect(0, 0, W, H);
        const linie = (auf) => { g.beginPath(); for (let i = 0; i <= s.N; i++) g.lineTo(this.px(s, i / s.N), this.py(s, i / s.N, auf)); g.lineTo(0, H); g.lineTo(W, H); g.closePath(); };
        const ab = s.geloest; linie(1); g.fillStyle = '#f8fbff'; g.fill(); linie(.45); g.fillStyle = '#cfe0f1'; g.fill(); linie(0); g.fillStyle = '#6a6f7c'; g.fill();
        for (let i = 0; i < 46; i++) { const t = wuerfel(i, 2), y = this.py(s, t) + 12 + wuerfel(i, 3) * 90; g.fillStyle = i % 2 ? '#5b606d' : '#7b808c'; g.beginPath(); const x = this.px(s, t); g.moveTo(x, y); g.lineTo(x + 26, y + 9); g.lineTo(x + 4, y + 16); g.fill(); }
        if (s.fall) {
          s.fall.t += dt; const t = s.fall.t, X = this.px(s, s.fall.x), Y = this.py(s, s.fall.x, 1);
          if (t < .7) { kreis(X, Y, 20 + t * 110, `rgba(255,255,255,${.95 - t})`); kreis(X, Y, 12 + t * 40, `rgba(70,60,60,${.7 - t * .9})`); }
          if (s.fall.gut) for (let i = 0; i < 70 * s.fall.gut; i++) { const q = s.fall.x + (t - .15) * .42 * (1 + wuerfel(i, 7) * .5) - i * .0016; if (q > s.fall.x && q < 1) kreis(this.px(s, q), this.py(s, q, .7) - wuerfel(i, 8) * 26 * Math.min(1, t), 9 + wuerfel(i, 9) * 15, 'rgba(255,255,255,.75)'); }
          if (t > (s.fall.gut ? 2.3 : 1.1)) { s.geloest += s.fall.gut; s.meld = s.fall.gut === 1 ? 'Der Triebschnee ist unten.' : s.fall.gut ? 'Nur ein Teil hat sich gelöst.' : s.w[s.fall.x * s.N | 0] < 30 ? 'Loch im Schnee, sonst nichts. Zu flach.' : 'Hier liegt kaum Schnee, der abgehen könnte.'; if (s.fall.gut) for (let i = 0; i < s.N; i++) { const t = i / s.N; if (t > s.fall.x - .06 && t < .7) s.s[i] *= s.fall.gut === 1 ? .35 : .7; } s.fall = null; if (s.geloest >= 1 || !s.zahl) s.aus = performance.now() + 1500; }
        } else {
          const X = this.px(s, s.x), Y = this.py(s, s.x, 1), i = s.x * s.N | 0, n = s.w[i]; g.strokeStyle = '#12355b'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(X, Y); g.lineTo(X, Y - 74); g.stroke();
          g.fillStyle = '#c1121f'; g.beginPath(); g.ellipse(X, Y - 104, 27, 11, 0, 0, TAU); g.fill(); g.fillStyle = '#bfe3f7'; g.beginPath(); g.ellipse(X - 13, Y - 105, 10, 7, 0, 0, TAU); g.fill(); g.strokeStyle = '#26313b'; g.lineWidth = 4; g.beginPath(); g.moveTo(X + 22, Y - 106); g.lineTo(X + 52, Y - 111); g.stroke(); g.lineWidth = 3; const f = Math.sin(performance.now() / 26) * 44; g.beginPath(); g.moveTo(X - f, Y - 119); g.lineTo(X + f, Y - 119); g.stroke(); g.fillStyle = '#ffb703'; g.fillRect(X - 6, Y - 78, 12, 9);
          g.fillStyle = 'rgba(9,26,52,.82)'; const tx = klemm(X - 62, 8, W - 132); kasten(tx, H * .02, 124, 56, 8); g.fill(); text(`${Math.round(n)}°`, tx + 36, H * .02 + 37, 27, '#fff'); text('Schnee', tx + 91, H * .02 + 22, 13, '#b9cbe0', 'center', 500); text(`${Math.round(s.s[i] * 95)} cm`, tx + 91, H * .02 + 42, 18, '#fff');
        }
        g.strokeStyle = '#12355b'; g.lineWidth = 2.5; for (let i = 0; i < 3; i++) { const x = W * .97 - ((performance.now() / 14 + i * 60) % 170), y = H * .13 + i * 9; g.globalAlpha = .4; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 28, y); g.stroke(); } g.globalAlpha = 1;
        text(s.meld || '', W / 2, H * .92, 18); text(`${s.zahl} ${s.zahl === 1 ? 'Ladung' : 'Ladungen'}`, W - 14, H * .985, 15, '#fff', 'right');
        if (s.aus && performance.now() > s.aus) ende(klemm(s.geloest, 0, 1));
      },
    },
  };

  // --- Ablauf ---------------------------------------------------------------------------------------
  let fertigFn = null, vorher = 0, dran = null;
  function ende(note) { if (!lauf) return; const f = fertigFn; lauf = null; cancelAnimationFrame(dran); el.hidden = true; el.innerHTML = ''; f(note); }
  function start(name, p, fertig, titel) {
    const D = SPIEL[name]; el = document.getElementById('spiel'); el.hidden = false; fertigFn = fertig; lauf = D;
    el.innerHTML = `<header><button class="rund" data-ab aria-label="Abbrechen"><svg class="i" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><b></b></header><p></p><div class="feld"><canvas></canvas></div>${D.knopf ? `<footer><button class="knopf haupt">${D.knopf}</button></footer>` : ''}`;
    el.querySelector('b').textContent = titel || p.titel || ''; const hin = el.querySelector('p');
    c = el.querySelector('canvas'); g = c.getContext('2d');
    const feld = el.querySelector('.feld'), mass = () => { const r = feld.getBoundingClientRect(), d = Math.min(3, devicePixelRatio || 1); W = r.width; H = r.height; c.width = W * d; c.height = H * d; c.style.width = W + 'px'; c.style.height = H + 'px'; g.setTransform(d, 0, 0, d, 0, 0); };
    mass(); new ResizeObserver(() => { if (lauf === D && c.isConnected) mass(); }).observe(feld);
    S = D.neu(p); window.HANDSTAND = S;
    const punkt = (e) => { const r = c.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    c.onpointerdown = (e) => { c.setPointerCapture(e.pointerId); D.runter?.(S, punkt(e), p); }; c.onpointermove = (e) => D.zieh?.(S, punkt(e), p); c.onpointerup = c.onpointercancel = () => D.hoch?.(S, p);
    el.querySelector('[data-ab]').onclick = () => ende(null);
    const k = el.querySelector('.haupt'); if (k) k.onclick = () => { if (D.knopfdruck) D.knopfdruck(S, p); else ende(D.fertig(S, p)); };
    vorher = performance.now(); let alt = '';
    const bild = (t) => { if (lauf !== D) return; const dt = Math.min(.05, Math.max(0, (t - vorher) / 1000)); vorher = t; const h = D.text(p, S); if (h !== alt) hin.textContent = alt = h; g.clearRect(0, 0, W, H); D.mal(S, p, dt); if (lauf === D) dran = requestAnimationFrame(bild); };
    dran = requestAnimationFrame(bild);
  }
  return { start, klang, ruettel, SPIEL };
})();
