/* Die Nähmaschine: Finger halten, dann läuft sie. Der Stoff hängt am Finger, die Kreidelinie soll unter der Nadel bleiben. */
(() => {
  const TEMPO = { heft: 150, garn: 175, gummi: 180, gold: 180, zwirn: 230 }, LANG = 540, SAUBER = 7, GEHT = 16;
  const el = () => document.querySelector('#maschine');

  /** o: { garn, haelt, farbe, stoff:[a, b], titel }. Liefert { guete, linie } oder null beim Abbrechen. */
  function starte(o) {
    return new Promise((fertig) => {
      const E = el();
      E.hidden = false;
      E.innerHTML = `<canvas></canvas><button class="rund zu" aria-label="Doch nicht nähen">${Zeichen.zurueck}</button><p class="hinweis"><b>Halten und lenken</b>Die Linie bleibt unter der Nadel.</p>`;
      const cv = E.querySelector('canvas'), c = cv.getContext('2d'), hin = E.querySelector('.hinweis'), zu = E.querySelector('.zu');
      let W, H, dpr;
      const mass = () => { dpr = Math.min(2.5, devicePixelRatio || 1); W = E.clientWidth; H = E.clientHeight; cv.width = W * dpr; cv.height = H * dpr; };
      mass(); addEventListener('resize', mass);
      const r = Math.random, a = 34 + r() * 16, l1 = 72 + r() * 20, l2 = 38 + r() * 10, p1 = r() * 7, p2 = r() * 7, vz = r() < 0.5 ? 1 : -1;
      const roh = (s) => a * Math.sin(s / l1 + p1) + a * 0.42 * Math.sin(s / l2 + p2);
      const pfad = (s) => vz * roh(s) * Math.min(1, Math.max(0, s) / 90);
      let s = 0, stoff = 0, halt = null, letzt = 0, ende = false, rad = 0, pause = false; const stiche = [];
      const nadelY = () => H * 0.56, abw = () => pfad(s) + stoff;
      const runter = (e) => { if (ende || e.target.closest('.zu')) return; e.preventDefault(); halt = { id: e.pointerId, x: e.clientX }; hin.classList.add('weg'); Ton.wecke(); try { E.setPointerCapture(e.pointerId); } catch (_) { /* egal */ } };
      const ruck = (e) => { if (!halt || e.pointerId !== halt.id) return; stoff += (e.clientX - halt.x) * 1.15; stoff = Math.max(-120, Math.min(120, stoff)); halt.x = e.clientX; };
      const hoch = (e) => { if (halt && e.pointerId === halt.id) halt = null; };
      const sperr = (e) => { if (!e.target.closest('.zu')) e.preventDefault(); };
      const weg = (erg) => { ende = true; Ton.maschine(0); E.removeEventListener('pointerdown', runter); E.removeEventListener('pointermove', ruck); E.removeEventListener('pointerup', hoch); E.removeEventListener('pointercancel', hoch); E.removeEventListener('touchstart', sperr); removeEventListener('resize', mass); api.stand = null; E.hidden = true; E.innerHTML = ''; fertig(erg); };
      E.addEventListener('pointerdown', runter); E.addEventListener('pointermove', ruck); E.addEventListener('pointerup', hoch); E.addEventListener('pointercancel', hoch); E.addEventListener('touchstart', sperr, { passive: false });
      zu.onclick = () => { if (!ende) weg(null); };
      const v = TEMPO[o.garn];
      api.stand = { get s() { return s; }, get abw() { return abw(); }, lang: LANG };
      api.halte = (x) => { pause = x; halt = null; };

      function schluss() {
        ende = true; Ton.maschine(0);
        const m = stiche.reduce((n, x) => n + Math.abs(x.d), 0) / stiche.length, guete = m <= SAUBER ? 'sauber' : m <= GEHT ? 'geht' : 'krumm', linie = Array.from({ length: 12 }, (_, i) => { const x = stiche[Math.floor((i * stiche.length) / 12)]; return Math.max(-1, Math.min(1, Math.round((x.d / 26) * 100) / 100)); });
        const h = o.haelt + Regeln.NAHTGUETE[guete];
        hin.className = 'hinweis urteil ' + guete; hin.innerHTML = `<b>${{ sauber: 'Saubere Naht', geht: 'Geht so', krumm: 'Krumm und schief' }[guete]}</b>Hält ${h}${{ sauber: ', eins mehr als üblich', geht: '', krumm: ', eins weniger als üblich' }[guete]}`;
        Ton.spiel(guete === 'krumm' ? 'krumm' : 'naht');
        api.stand = null;
        setTimeout(() => weg({ guete, linie }), 950 * (window.TEMPO || 1));
      }
      function bild(t) {
        if (E.hidden || !cv.isConnected) return;
        const dt = Math.min(0.04, (t - (letzt || t)) / 1000); letzt = t;
        if (halt && !ende && !pause) {
          const an = Math.min(1, 0.45 + s / 220), ds = v * an * dt; s += ds; rad += ds;
          stoff += Math.sin(s / 61 + p2) * 26 * dt;
          if (!stiche.length || s - stiche[stiche.length - 1].s >= 11) stiche.push({ s, d: abw() });
          Ton.maschine(v);
          if (s >= LANG) schluss();
        } else Ton.maschine(0);
        zeichne(); requestAnimationFrame(bild);
      }
      function zeichne() {
        const y0 = nadelY(), cx = W / 2 + stoff, y = (q) => y0 - (q - s), linie = (auf) => { c.beginPath(); for (let q = s - (H - y0) - 20; q <= s + y0 + 20; q += 8) { const x = cx + pfad(q); if (auf) c.lineTo(x, y(q)); } };
        c.setTransform(dpr, 0, 0, dpr, 0, 0);
        c.fillStyle = o.stoff[0]; c.fillRect(0, 0, W, H);
        c.fillStyle = o.stoff[1]; linie(true); c.lineTo(W + 200, -20); c.lineTo(W + 200, H + 20); c.closePath(); c.fill();
        // Webkanten wandern mit, damit man das Tempo spürt
        c.strokeStyle = 'rgba(43,17,69,.10)'; c.lineWidth = 2; c.beginPath(); for (let k = -((-s % 46) + 46) % 46; k < H + 46; k += 46) { c.moveTo(0, k); c.lineTo(W, k); } for (let k = ((stoff % 46) + 46) % 46; k < W; k += 46) { c.moveTo(k, 0); c.lineTo(k, H); } c.stroke();
        c.lineCap = c.lineJoin = 'round'; linie(true); c.strokeStyle = 'rgba(22,32,60,.5)'; c.lineWidth = 11; c.stroke();
        c.setLineDash([15, 12]); c.lineDashOffset = 0; linie(true); c.strokeStyle = '#fff'; c.lineWidth = 6; c.stroke(); c.setLineDash([]);
        // Anfang und Ende der Naht
        for (const q of [0, LANG]) { const yy = y(q); if (yy > -20 && yy < H + 20) { const x = cx + pfad(q); c.fillStyle = '#fff'; c.fillRect(x - 30, yy - 3, 60, 6); } }
        for (const [b, f] of [[10, Bild.TINTE], [5.5, o.farbe]]) { c.strokeStyle = f; c.lineWidth = b; c.beginPath(); for (const x of stiche) { const px = cx + pfad(x.s) - x.d, py = y(x.s); if (py < H + 20) { c.moveTo(px - 8, py + 3); c.lineTo(px + 8, py - 3); } } c.stroke(); }
        // Nähfuß und Nadel
        const nx = W / 2, hub = halt && !ende ? Math.abs(Math.sin(rad / 7)) * 16 : 16;
        c.fillStyle = 'rgba(22,32,60,.28)'; c.beginPath(); c.roundRect(nx - 25, y0 - 30, 58, 58, 12); c.fill();
        c.fillStyle = '#dfe6f2'; c.beginPath(); c.roundRect(nx - 30, y0 - 36, 20, 56, 8); c.roundRect(nx + 10, y0 - 36, 20, 56, 8); c.roundRect(nx - 30, y0 - 46, 60, 18, 8); c.fill();
        c.fillStyle = '#f4f7ff'; c.beginPath(); c.moveTo(nx - 4, y0 - 34 - hub); c.lineTo(nx + 4, y0 - 34 - hub); c.lineTo(nx + 3, y0 - hub - 6); c.lineTo(nx, y0 - hub + 4); c.lineTo(nx - 3, y0 - hub - 6); c.closePath(); c.fill(); c.strokeStyle = Bild.TINTE; c.lineWidth = 1.5; c.stroke();
        // Der Arm kommt von rechts, damit die Linie davor frei bleibt
        c.fillStyle = '#aeb9cf'; c.beginPath(); c.roundRect(nx - 11, y0 - 60 - hub * 0.4, 22, 28, 6); c.fill(); c.fillStyle = '#dfe6f2'; c.beginPath(); c.roundRect(nx + 2, y0 - 56 - hub * 0.4, W, 15, 7); c.fill();
        c.strokeStyle = o.farbe; c.lineWidth = 3; c.beginPath(); c.moveTo(W, y0 - 92); c.quadraticCurveTo(nx + 46, y0 - 70, nx + 1, y0 - 22 - hub); c.stroke();
        // Fortschritt als Maßband
        const mb = W - 32; c.fillStyle = 'rgba(22,32,60,.55)'; c.beginPath(); c.roundRect(16, H - 26, mb, 12, 6); c.fill(); c.fillStyle = o.farbe; c.beginPath(); c.roundRect(16, H - 26, Math.max(12, mb * Math.min(1, s / LANG)), 12, 6); c.fill();
      }
      requestAnimationFrame(bild);
    });
  }
  const api = window.Maschine = { starte, stand: null, halte() {} };
})();
