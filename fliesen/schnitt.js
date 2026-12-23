/* Der Fliesenschneider: Linie wählen, dann mit dem Rad dem gelben Punkt nachfahren. */
(() => {
  const R = window.Regeln, B = window.Bild;
  /** Öffnet das Blatt. o: { stein, nass:Zahl, zeig(html), zu(), fertig(quer, k, guete, nass) } */
  window.Schnitt = function (o) {
    const s = o.stein, f = Math.min(66, Math.floor((Math.min(innerWidth - 60, 408) - 88) / s.w), Math.floor((innerHeight - 330) / s.h)), RAND = 44, w = s.w * f, h = s.h * f;
    let quer = s.h > s.w, k = Math.ceil((quer ? s.h : s.w) / 2), lauf = null, ansatz = null, aus = false; const N = window.TEMPO !== undefined ? 0.02 : 1;
    o.zeig(`<div class="schnitt"><h2>Schneiden</h2><p class="wieviel"></p><canvas></canvas><div class="wahl"><button data-t="schnittzu">Doch nicht</button>${o.nass ? `<button data-s="nass" style="background:#ffd21f">Nassschneider<small>${o.nass} da, schneidet sauber</small></button>` : ''}</div></div>`);
    const root = document.querySelector('.schnitt'), cv = root.querySelector('canvas'), sage = root.querySelector('.wieviel'), d = Math.min(3, devicePixelRatio || 1); cv.width = (w + 2 * RAND) * d; cv.height = (h + 2 * RAND) * d; cv.style.width = w + 2 * RAND + 'px'; const c = cv.getContext('2d'); c.scale(d, d);
    const text = () => { const n = quer ? s.h : s.w, a = Math.max(k, n - k), b = n - a, m = quer ? s.w : s.h; return `Ergibt ${a} × ${m} und ${b} × ${m}. Fahr mit dem Rad dem gelben Punkt nach${n > 2 || (s.w > 1 && s.h > 1) ? ' oder tipp eine andere Linie an' : ''}.`; };
    /* Linie: Anfang, Richtung, Länge. Quer von links nach rechts, sonst von unten nach oben. */
    const bahn = () => (quer ? { x: RAND, y: RAND + k * f, dx: 1, dy: 0, l: w } : { x: RAND + k * f, y: RAND + h, dx: 0, dy: -1, l: h });
    function mal() {
      if (!cv.isConnected) return; c.clearRect(0, 0, w + 2 * RAND, h + 2 * RAND); c.fillStyle = '#d5dde6'; c.fillRect(RAND - 10, RAND - 10, w + 20, h + 20); B.fliese(c, s, RAND, RAND, f, true, s.w * 7 + s.h);
      c.setLineDash([5, 6]); c.lineWidth = 2; const strich = (a, b, q, r) => { c.beginPath(); c.moveTo(a, b); c.lineTo(q, r); c.stroke(); };
      if (!lauf) { c.strokeStyle = 'rgba(255,255,255,.9)'; for (let i = 1; i < s.w; i++) strich(RAND + i * f, RAND, RAND + i * f, RAND + h); for (let i = 1; i < s.h; i++) strich(RAND, RAND + i * f, RAND + w, RAND + i * f); } c.setLineDash([]);
      const b = bahn(), a = (t) => [b.x + b.dx * t, b.y + b.dy * t]; c.lineWidth = 7; c.strokeStyle = '#fff'; strich(...a(-12), ...a(b.l + 12)); c.lineWidth = 3; c.strokeStyle = '#c81e1e'; strich(...a(-12), ...a(b.l + 12));
      if (lauf) { for (const p of lauf.spur) { c.strokeStyle = p[2] ? '#0f8a52' : '#c81e1e'; c.lineWidth = 6; strich(...a(p[0]), ...a(p[1])); } const [x, y] = a(lauf.punkt); c.fillStyle = '#ffd21f'; c.strokeStyle = '#0b2263'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 15, 0, 7); c.fill(); c.stroke(); }
      const [x, y] = a(lauf ? lauf.rad : -20); c.fillStyle = '#0b2263'; c.beginPath(); c.arc(x, y, 17, 0, 7); c.fill(); c.fillStyle = '#dfe7f2'; c.beginPath(); c.arc(x, y, 12, 0, 7); c.fill(); c.fillStyle = '#0b2263'; c.beginPath(); c.arc(x, y, 4, 0, 7); c.fill();
    }
    const ort = (e) => { const r = cv.getBoundingClientRect(), z = (w + 2 * RAND) / r.width; return [(e.clientX - r.left) * z, (e.clientY - r.top) * z]; };
    const entlang = ([x, y]) => { const b = bahn(); return (x - b.x) * b.dx + (y - b.y) * b.dy; };
    function ende(guete, nass) { if (aus) return; aus = true; sage.textContent = guete === 2 ? 'Sauber gebrochen.' : guete === 1 ? 'Knapp daneben: Das kleine Stück hat eine Macke.' : 'Krack. Das kleine Stück ist hin, das große hat eine Macke.'; Ton.spiel(guete === 2 ? 'knack' : guete === 1 ? 'macke' : 'klirr'); setTimeout(() => o.fertig(quer, k, guete, nass), (guete === 2 ? 450 : 1300) * N); }
    function schritt(t) {
      if (!lauf || aus || !cv.isConnected) return; const dt = Math.min(0.05, (t - (lauf.t || t)) / 1000), b = bahn(); lauf.t = t; const v = (70 + b.l * 0.28) * (1 + 0.55 * Math.sin(lauf.ph + lauf.punkt / 26)), alt = lauf.punkt; lauf.punkt = Math.min(b.l, lauf.punkt + v * dt);
      const gut = lauf.halt && Math.abs(lauf.rad - lauf.punkt) < 24; lauf.gut += gut ? lauf.punkt - alt : 0; const z = lauf.spur[lauf.spur.length - 1]; if (z && z[2] === gut) z[1] = lauf.punkt; else lauf.spur.push([alt, lauf.punkt, gut]); if (t - lauf.ton > 80 && lauf.halt) { lauf.ton = t; Ton.spiel('ritz'); }
      mal(); if (lauf.punkt >= b.l || !lauf.halt) { const q = lauf.gut / b.l; ende(q >= 0.72 ? 2 : q >= 0.42 ? 1 : 0); } else requestAnimationFrame(schritt);
    }
    cv.addEventListener('pointerdown', (e) => {
      if (aus || lauf) return; const p = ort(e), b = bahn(), neben = Math.hypot(p[0] - (b.x - b.dx * 20), p[1] - (b.y - b.dy * 20));
      cv.setPointerCapture(e.pointerId); ansatz = { p, a: entlang(p), rad: neben < 44 };
    });
    /* Erst wenn sich der Finger am Rad vorwärts bewegt, geht es los. Bloßes Antippen wählt eine Linie. */
    function waehle(p) {
      let best = null; for (let i = 1; i < s.w; i++) { const q = Math.abs(p[0] - RAND - i * f); if (!best || q < best[0]) best = [q, false, i]; } for (let i = 1; i < s.h; i++) { const q = Math.abs(p[1] - RAND - i * f); if (!best || q < best[0]) best = [q, true, i]; } [, quer, k] = best; Ton.spiel('klick'); sage.textContent = text(); mal();
    }
    cv.addEventListener('pointermove', (e) => { if (ansatz && ansatz.rad && !lauf && !aus && entlang(ort(e)) - ansatz.a > 5) { lauf = { rad: 0, punkt: 0, gut: 0, spur: [], halt: true, t: 0, ton: 0, ph: Math.random() * 6 }; requestAnimationFrame(schritt); } if (lauf) lauf.rad = Math.max(-20, Math.min(bahn().l + 14, entlang(ort(e)))); }); const los = (e) => { if (lauf) lauf.halt = false; else if (ansatz && e.type === 'pointerup' && !aus) waehle(ansatz.p); ansatz = null; }; cv.addEventListener('pointerup', los); cv.addEventListener('pointercancel', los);
    root.addEventListener('click', (e) => { if (e.target.closest('[data-s=nass]') && !aus && !lauf) ende(2, true); });
    sage.textContent = text(); mal(); window.Schnitt.probe = { bahn, cv, lauf: () => lauf };
  };
})();
