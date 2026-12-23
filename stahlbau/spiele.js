/* Handgriffe: jedes Handspiel läuft auf einer Leinwand im Blatt #spiel.
   Hand.start(name, p, fertig) öffnet es. fertig(erg) bekommt { werte: [[Name, Wert]], m: [{ id, wo, wert }], ... } oder null, wenn abgebrochen wurde.
   m sind die Mängel, die dabei entstanden sind. Das Spiel verrät sie nicht, man findet sie beim Prüfen oder bei der Abnahme. */
(() => {
  const $ = (q) => document.querySelector(q);
  const enge = (x, a, b) => Math.max(a, Math.min(b, x)), rnd = (a, b) => a + Math.random() * (b - a), ri = (a, b) => Math.floor(rnd(a, b + 1)), wahl = (l) => l[Math.floor(Math.random() * l.length)];
  const mm = (x, n = 1) => `${Math.abs(x) < .5 / 10 ** n ? '±' : x > 0 ? '+' : '−'}${Math.abs(x).toFixed(n).replace('.', ',')} mm`, zahl = (x, n = 1) => x.toFixed(n).replace('.', ',');

  // ---------- Geräusche ----------
  let ac = null, brumm = null;
  const stumm = () => window.Bau && Bau.G && Bau.G.stumm;
  const kontext = () => { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); return ac; };
  function ton(f, d, typ = 'square', v = .05, nach = 0, ziel) {
    if (stumm()) return;
    try { kontext(); const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + nach; o.type = typ; o.frequency.setValueAtTime(f, t); if (ziel) o.frequency.exponentialRampToValueAtTime(ziel, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d); } catch (e) { /* kein Ton */ }
  }
  /** Dauergeräusch (Lichtbogen, Flamme, Schleifer): rausch(Frequenz) an, rausch(0) aus. */
  function rausch(f, v = .05) {
    if (stumm()) f = 0;
    try {
      if (!f) { if (brumm) { const b = brumm; brumm = null; b.g.gain.setTargetAtTime(0, ac.currentTime, .03); setTimeout(() => b.q.stop(), 200); } return; }
      kontext();
      if (!brumm) { const b = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const q = ac.createBufferSource(), k = ac.createBiquadFilter(), g = ac.createGain(); q.buffer = b; q.loop = true; k.type = 'bandpass'; k.Q.value = .8; g.gain.value = 0; q.connect(k).connect(g).connect(ac.destination); q.start(); brumm = { q, k, g }; }
      brumm.k.frequency.value = f; brumm.g.gain.setTargetAtTime(v, ac.currentTime, .02);
    } catch (e) { brumm = null; }
  }
  const Ton = { ton, rausch, klick: () => { ton(2300, .03, 'square', .08); ton(900, .05, 'triangle', .08, .03); }, raste: () => ton(1800, .015, 'square', .02), klong: () => ton(300, .25, 'triangle', .14, 0, 140), hieb: () => { ton(480, .08, 'triangle', .13, 0, 220); ton(1500, .03, 'square', .03); }, nein: () => ton(190, .2, 'square', .05, 0, 120), kasse: () => { ton(1250, .09, 'sine', .08); ton(1870, .28, 'sine', .08, .09); }, fertig: () => [523, 659, 784].forEach((f, i) => ton(f, .22, 'triangle', .08, i * .1)) };
  const ruck = (ms) => { if (navigator.vibrate) navigator.vibrate(ms); };

  // ---------- Zeichenhilfen ----------
  const F = { nacht: '#1d2830', tafel: '#26343d', linie: '#3d4f5a', kreide: '#dfe8ea', leise: '#93a6ae', gelb: '#f4b400', rot: '#e2563d', gut: '#5cc28a', mennige: '#9b4a35', mennigeD: '#74342a', mennigeH: '#b8604a', zink: '#aebbc0', stahl: '#8b999f', stahlD: '#5d6b72', stahlH: '#cbd5d8', beton: '#a5a69e', betonD: '#85877f' };
  const SCHRIFT = '"Saira Semi Condensed",sans-serif';
  function text(c, s, x, y, g = 15, f = F.kreide, wo = 'left', dick) { c.font = `${dick ? 700 : 500} ${g}px ${SCHRIFT}`; c.fillStyle = f; c.textAlign = wo; c.textBaseline = 'middle'; c.fillText(s, x, y); }
  const kasten = (c, x, y, w, h, f, r = 0) => { c.fillStyle = f; if (r) { c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); } else c.fillRect(x, y, w, h); };
  function linie(c, p, f, b = 2, strich) { c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.strokeStyle = f; c.lineWidth = b; c.lineCap = 'round'; c.lineJoin = 'round'; c.setLineDash(strich || []); c.stroke(); c.setLineDash([]); }
  const kreis = (c, x, y, r, f) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = f; c.fill(); };
  const flaeche = (c, p, f) => { c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fillStyle = f; c.fill(); };
  function verlauf(c, x0, y0, x1, y1, ...f) { const g = c.createLinearGradient(x0, y0, x1, y1); f.forEach((q, i) => g.addColorStop(i / (f.length - 1), q)); return g; }
  /** Funken, die Schwerkraft macht den Rest. */
  function funkenwerk() { const l = []; return { neu(x, y, n, k = 1) { for (let i = 0; i < n && l.length < 160; i++) l.push([x, y, rnd(-90, 90) * k, rnd(-150, -20) * k, rnd(.2, .6)]); }, mal(c, dt) { for (let i = l.length - 1; i >= 0; i--) { const f = l[i]; f[4] -= dt; if (f[4] < 0) { l.splice(i, 1); continue; } f[3] += 420 * dt; linie(c, [[f[0], f[1]], [f[0] - f[2] * .03, f[1] - f[3] * .03]], f[4] > .3 ? '#fff3c4' : '#ff9d2e', 1.6); f[0] += f[2] * dt; f[1] += f[3] * dt; } } }; }

  // ---------- Rahmen ----------
  const SPIELE = {}; let lauf = null;
  function start(name, p, fertig) {
    const box = $('#spiel'); box.hidden = false;
    box.innerHTML = `<div class="spielkopf"><button class="zurueck" aria-label="Abbrechen">${window.Zeichen ? Zeichen.zurueck : '‹'}</button><h2>${p.titel || ''}</h2></div><p class="spielinfo"></p><canvas></canvas><div class="spielknoepfe"></div>`;
    const cv = box.querySelector('canvas'), c = cv.getContext('2d'), ich = {}; let sc = 1, ox = 0, H = 480, t0 = performance.now(), id = null, l = null;
    const mass = () => { const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); if (!r.width || !r.height) return; cv.width = r.width * d; cv.height = r.height * d; const s = Math.min(r.width / 360, r.height / 400); H = r.height / s; ox = (r.width / s - 360) / 2; sc = s * d; };
    const ende = (erg) => { if (lauf !== ich) return; lauf = null; rausch(0); ro.disconnect(); box.hidden = true; box.innerHTML = ''; fertig(erg); };
    const api = {
      get H() { return H; }, info: (s) => { const e = box.querySelector('.spielinfo'); if (e && e.innerHTML !== s) { e.innerHTML = s; } },
      knoepfe: (l2) => { const e = box.querySelector('.spielknoepfe'); e.innerHTML = l2.map(([s, , k], i) => `<button data-i="${i}" class="knopf ${k || 'hell'}">${s}</button>`).join(''); [...e.children].forEach((b, i) => { if (l2[i][3]) { b.addEventListener('pointerdown', (ev) => { ev.preventDefault(); try { b.setPointerCapture(ev.pointerId); } catch (x) { /* egal */ } l2[i][3](true); }); ['pointerup', 'pointercancel'].forEach((n) => b.addEventListener(n, () => l2[i][3](false))); b.addEventListener('contextmenu', (ev) => ev.preventDefault()); } else b.onclick = l2[i][1]; }); },
      /** Fragebogen vor der Arbeit. gruppen: [{ id, name, opt: [[wert, Titel, Zusatz]] }], cb bekommt { id: wert }. */
      frage: (kopf, gruppen, cb, knopf = 'Los') => {
        const d = document.createElement('div'), a = {}; d.className = 'vorwahl';
        d.innerHTML = `${kopf}${gruppen.map((g) => `<fieldset><legend>${g.name}</legend>${g.opt.map(([w, t, z]) => `<button class="wahl" data-g="${g.id}" data-w="${w}"><b>${t}</b>${z ? `<small>${z}</small>` : ''}</button>`).join('')}</fieldset>`).join('')}<button class="knopf gelb ganz" disabled>${knopf}</button>`;
        const los = d.lastElementChild; d.querySelectorAll('.wahl').forEach((b) => { b.onclick = () => { a[b.dataset.g] = b.dataset.w; d.querySelectorAll(`[data-g="${b.dataset.g}"]`).forEach((x) => x.classList.toggle('an', x === b)); los.disabled = gruppen.some((g) => !(g.id in a)); Ton.raste(); }; });
        los.onclick = () => { d.remove(); cb(a); }; box.append(d);
      },
      fertig: (erg) => { Ton.klong(); ende({ werte: [], m: [], ...erg }); },
    };
    box.querySelector('.zurueck').onclick = () => ende(null);
    const ro = new ResizeObserver(mass); lauf = ich; mass(); ro.observe(cv);
    const s = SPIELE[name](p, api); ich.spiel = s; ich.name = name; Hand.jetzt = ich;
    const ort = (e) => { const r = cv.getBoundingClientRect(), k = Math.min(r.width / 360, r.height / 400); return [(e.clientX - r.left) / k - ox, (e.clientY - r.top) / k]; };
    cv.addEventListener('pointerdown', (e) => { if (id !== null) return; e.preventDefault(); id = e.pointerId; try { cv.setPointerCapture(id); } catch (x) { /* egal */ } l = ort(e); if (s.ab) s.ab(l); });
    cv.addEventListener('pointermove', (e) => { if (e.pointerId !== id) return; const q = ort(e), d = [q[0] - l[0], q[1] - l[1]]; l = q; if (s.zug) s.zug(q, d); });
    const weg = (e) => { if (e.pointerId !== id) return; id = null; if (s.auf) s.auf(l); }; cv.addEventListener('pointerup', weg); cv.addEventListener('pointercancel', weg);
    const bild = (t) => { if (lauf !== ich) return; const dt = enge((t - t0) / 1000, 0, .05); t0 = t; c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = F.nacht; c.fillRect(0, 0, cv.width, cv.height); c.setTransform(sc, 0, 0, sc, ox * sc, 0); s.zeichne(c, dt, t / 1000, H); requestAnimationFrame(bild); };
    ich.mass = mass; ich.punkt = (x, y) => { const r = cv.getBoundingClientRect(), k = Math.min(r.width / 360, r.height / 400); return [r.left + (x + ox) * k, r.top + y * k]; };
    requestAnimationFrame(bild);
  }

  // ---------- 1. Heben: Kran und Kette wählen, dann ohne Pendeln absetzen ----------
  const KETTEN = [[8, 2.8, 2.0], [10, 4.25, 3.15], [13, 7.5, 5.3], [16, 11.2, 8.0]];
  const KRANE = [['35', 'Mobilkran 35 t', { 8: 9.5, 12: 5.6, 16: 3.4, 20: 2.2, 24: 1.5 }, 850], ['60', 'Mobilkran 60 t', { 8: 18.5, 12: 11.0, 16: 7.2, 20: 5.0, 24: 3.6 }, 1300], ['100', 'Mobilkran 100 t', { 8: 34, 12: 21.5, 16: 14.8, 20: 10.8, 24: 8.1 }, 2100]];
  SPIELE.heben = (p, api) => {
    const last = p.t + .45, steil = 45; let ph = 'wahl', kr = null, x = 60, v = 0, soll = 0, L = 70, th = p.wind * .012 + .05, om = 0, rempler = 0, senk = false, heb = false, steht = 0, t = 0, hart = 0, sperr = 0, extra = 0, kette = null; const ziel = rnd(215, 275), m = [];
    api.info(`${p.was}: ${zahl(p.t, 1)} t`);
    const waehlen = (hinweis) => api.frage(`<div class="zettel">${hinweis || ''}<b>${p.was}</b><br>Eigengewicht ${zahl(p.t, 1)} t, Unterflasche und Anschlagmittel zusammen 0,45 t<br>Ausladung ${p.aus} m, Neigungswinkel der Kette 50°</div>`, [
      { id: 'k', name: 'Autokran (Traglast in t bei Ausladung in m)', opt: KRANE.map(([i, n, r, eu]) => [i, `${n}, ${eu} € am Tag`, Object.entries(r).map(([a, b]) => `${a} m: ${zahl(b, 1)}`).join(' · ')]) },
      { id: 'c', name: 'Zweisträngige Kette, Güteklasse 8 (Tragfähigkeit)', opt: KETTEN.map(([d, a, b]) => [d, `${d} mm`, `bis 45°: ${zahl(a, 2)} t · 45 bis 60°: ${zahl(b, 2)} t`]) },
    ], (a) => {
      kr = KRANE.find((k) => k[0] === a.k); kette = KETTEN.find((k) => k[0] === Number(a.c)); extra += kr[3];
      if (kr[2][p.aus] < last) { Ton.nein(); return waehlen(`<b class="rot">Die Lastmomentbegrenzung schaltet ab.</b> ${zahl(last, 2)} t bei ${p.aus} m sind zu viel für den Kran. Er fährt wieder, die Miete bleibt.<br><br>`); }
      if (kette[2] < p.t) m.push({ id: 'kette', wert: `${zahl(p.t, 1)} t an ${kette[0]} mm bei ${steil + 5}°, erlaubt ${zahl(kette[2], 2)} t` });
      ph = 'flug'; api.info('Schieb den Ausleger. Senken, wenn die Last ruhig hängt.'); api.knoepfe([['Heben', 0, 'hell', (an) => { heb = an; }], ['Senken', 0, 'gelb', (an) => { senk = an; }]]);
    }, 'Anschlagen');
    waehlen();
    const boden = () => api.H - 110;
    return {
      stand: () => ({ x, L, th, om, ziel, boden: boden(), ph, v }), zug: (q, d) => { soll = enge(soll + d[0] * 2.2, -110, 110); }, ab: () => { soll = v; }, auf: () => { soll = 0; },
      zeichne(c, dt, zt, H) {
        const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#6f95a8'); g.addColorStop(1, '#cfdcdc'); c.fillStyle = g; c.fillRect(-900, 0, 2200, H); kasten(c, -900, H - 40, 2200, 40, '#94907f');
        if (ph === 'flug') {
          t += dt; sperr -= dt; const n = 4, h = dt / n;
          for (let i = 0; i < n; i++) { const a = enge(soll - v, -1, 1) * 150; v += a * h; if (x < 20 && v < 0) v = 0; if (x > 340 && v > 0) v = 0; x += v * h; const wind = p.wind * (Math.sin(t * .9) + .6 * Math.sin(t * 2.3)) * .035; const seil = Math.cos(th) * L + 34 > boden() - 58 - 95; if (seil && Math.abs(x + Math.sin(th) * L - ziel) < 26) x += (ziel - x) * .5 * h; om += (-(560 / L) * Math.sin(th) - (Math.abs(soll - v) > 1 ? a : 0) / L * Math.cos(th) + wind) * h - om * (seil ? 2.2 : .6) * h; th += om * h; }
          const bx = x + Math.sin(th) * L, by = Math.cos(th) * L + 34, unten = boden() - 58; L = Math.max(60, L + ((senk ? 62 : 0) - (heb ? 70 : 0)) * dt);
          if (by > unten) {
            const ab = Math.abs(bx - ziel), sch = Math.abs(om * L);
            if (ab < 13 && sch < 36) { ph = 'steht'; Ton.klong(); ruck(40); steht = 1.1; hart = sch; x = ziel; th = 0; om = 0; }
            else { L = Math.max(60, L - 26); if (sperr <= 0) { rempler++; sperr = 1.2; Ton.hieb(); ruck(70); om *= -.4; api.info(ab >= 13 ? 'Daneben. Die Bohrungen fluchten nicht.' : 'Zu viel Schwung, der Monteur springt zur Seite.'); } }
          }
        }
        if (ph === 'steht') { steht -= dt; if (steht < 0) { ph = 'aus'; if (rempler >= 3) m.push({ id: 'delle', wert: `${rempler} Stöße beim Absetzen` }); return api.fertig({ werte: [['Kran', kr[1]], ['Kette', `${kette[0]} mm`], ['Stöße', String(rempler)]], m, extra }); } }
        // Ziel und Bild
        const b = boden(); [ziel - 74, ziel + 62].forEach((q) => { kasten(c, q, b, 12, H - 40 - b, F.mennige); kasten(c, q - 6, b - 6, 24, 7, F.mennigeH); linie(c, [[q + 6, b - 6], [q + 6, b - 15]], '#dfe5e7', 3); });
        linie(c, [[ziel, b - 70], [ziel, b + 14]], 'rgba(255,255,255,.65)', 1.5, [4, 5]);
        kreis(c, ziel - 98, H - 78, 7, '#e5b48f'); kasten(c, ziel - 106, H - 86, 16, 6, F.gelb, 3); kasten(c, ziel - 105, H - 71, 14, 20, '#ea6a2a', 3); kasten(c, ziel - 104, H - 52, 5, 13, '#2b3b46'); kasten(c, ziel - 96, H - 52, 5, 13, '#2b3b46');
        const bx = x + Math.sin(th) * L, by = Math.cos(th) * L + 34; if (ph === 'flug' && by > b - 58 - 95) linie(c, [[ziel - 92, H - 66], [bx - 70, by + 46]], '#f3e3b8', 2); linie(c, [[x - 420, H - 40], [x, 14]], '#d79e00', 13); linie(c, [[x - 420, H - 40], [x, 14]], F.gelb, 8); kreis(c, x, 16, 9, '#3a464d'); linie(c, [[x, 20], [bx, by]], '#28333a', 2.5); kasten(c, bx - 8, by - 10, 16, 18, F.gelb, 4);
        c.save(); c.translate(bx, by); c.rotate(-th * .7); linie(c, [[-44, 40], [0, 4], [44, 40]], '#40505a', 2.5);
        if (p.stehend) { kasten(c, -78, 40, 156, 5, F.mennigeH); kasten(c, -78, 45, 156, 9, F.mennige); kasten(c, -78, 54, 156, 5, F.mennigeD); } else { kasten(c, -78, 40, 156, 5, F.mennigeH); kasten(c, -78, 45, 156, 9, F.mennige); kasten(c, -78, 54, 156, 5, F.mennigeD); } c.restore();
        text(c, `Wind ${zahl(p.wind, 0)} m/s`, 350, 18, 14, '#22313a', 'right');
      },
    };
  };

  // ---------- 2. Stütze loten: vier Muttern, zwei Richtungen ----------
  SPIELE.loten = (p, api) => {
    const h = p.h * 1000, n = [rnd(-3, 3), rnd(-3, 3), rnd(-3, 3), rnd(-3, 3)], b = 300, fein = p.fein; let an = -1, zeit = 0, rest = 0; // Mutterhöhen in mm: links, rechts, vorn, hinten
    n[0] += 2.2; n[2] -= 2.4;
    const neig = () => [(n[0] - n[1]) / b * h, (n[2] - n[3]) / b * h], hoch = () => (n[0] + n[1] + n[2] + n[3]) / 4;
    const anz = (x) => (fein ? mm(x, 1) : `${mm(Math.round(x / 3) * 3, 0)} (Lot, auf 3 mm genau)`);
    api.info(`Stütze ${zahl(p.h, 1)} m. Zieh eine Mutter nach oben oder unten.`);
    api.knoepfe([['Muttern fest, fertig', () => { const [x, y] = neig(), g = h / 1000, m = []; if (Math.abs(x) > g || Math.abs(y) > g) m.push({ id: 'schief', wert: `${mm(x)} und ${mm(y)} auf ${zahl(p.h, 1)} m, erlaubt ±${zahl(g, 1)} mm` }); if (Math.abs(hoch()) > 2.5) m.push({ id: 'hoehe', wert: mm(hoch()) }); api.fertig({ werte: [['Schiefstellung längs', anz(x)], ['Schiefstellung quer', anz(y)], ['Höhe Fußplatte', mm(hoch())]], m }); }, 'gelb']]);
    const orte = () => { const y = api.H - 105; return [[108, y], [252, y], [180, y + 62], [180, y - 62]]; };
    return {
      stand: () => ({ n, neig: neig(), orte: orte() }), ab: (q) => { an = -1; let d = 44; orte().forEach((o, i) => { const e = Math.hypot(q[0] - o[0], q[1] - o[1]); if (e < d) { d = e; an = i; } }); }, auf: () => { an = -1; },
      zug: (q, d) => { if (an < 0) return; rest += Math.abs(d[1]); if (rest > 9) { rest = 0; Ton.raste(); } n[an] = enge(n[an] - d[1] * .022, -8, 8); },
      zeichne(c, dt, t, H) {
        zeit += dt; const [nx, ny] = neig(), top = 58, bot = H - 242;
        [[90, nx, 'Blick längs'], [270, ny, 'Blick quer']].forEach(([mx, v, s]) => { kasten(c, mx - 82, 10, 164, bot - 2, F.tafel, 8); text(c, s, mx, 28, 14, F.leise, 'center'); const o = enge(v * 1.6, -46, 46); linie(c, [[mx, top - 8], [mx, bot]], F.gelb, 1.5, [5, 5]); flaeche(c, [[mx - 13, bot - 8], [mx + 13, bot - 8], [mx + 13 + o, top], [mx - 13 + o, top]], F.mennige); flaeche(c, [[mx - 13, bot - 8], [mx - 9, bot - 8], [mx - 9 + o, top], [mx - 13 + o, top]], F.mennigeH); flaeche(c, [[mx + 9, bot - 8], [mx + 13, bot - 8], [mx + 13 + o, top], [mx + 9 + o, top]], F.mennigeD); kasten(c, mx - 26, bot - 8, 52, 7, F.stahl); });
        text(c, anz(nx).replace(' (Lot, auf 3 mm genau)', ''), 90, H - 216, 21, F.kreide, 'center', 1); text(c, anz(ny).replace(' (Lot, auf 3 mm genau)', ''), 270, H - 216, 21, F.kreide, 'center', 1);
        const y = H - 105; kasten(c, 88, y - 82, 184, 164, F.beton, 5); kasten(c, 98, y - 74, 164, 148, F.stahl, 3); kasten(c, 150, y - 28, 60, 8, F.mennige); kasten(c, 150, y + 20, 60, 8, F.mennige); kasten(c, 176, y - 20, 8, 40, F.mennigeD);
        orte().forEach(([ox, oy], i) => { c.save(); c.translate(ox, oy); if (i === an) kreis(c, 0, 0, 25, 'rgba(244,180,0,.35)'); c.rotate(n[i] * 1.4); c.beginPath(); for (let k = 0; k < 6; k++) c.lineTo(Math.cos(k * 1.0472) * 16, Math.sin(k * 1.0472) * 16); c.closePath(); c.fillStyle = F.stahlH; c.fill(); c.strokeStyle = '#46545b'; c.lineWidth = 2; c.stroke(); kreis(c, 0, 0, 8, '#69787f'); c.restore(); });
        text(c, 'Höhe', 44, H - 116, 14, F.leise, 'center'); text(c, mm(hoch()), 44, H - 96, 15, F.kreide, 'center', 1); if (!fein) text(c, 'nur Lot', 350, H - 105, 14, F.leise, 'right');
      },
    };
  };

  // ---------- 3. Bleche unterlegen: man kann nur anheben ----------
  SPIELE.bleche = (p, api) => {
    const D = [1, 2, 3, 5, 10], pk = p.punkte.map((q) => ({ ...q, l: [] })); let an = 0; const s = (q) => q.l.reduce((a, b) => a + b, 0), ist = (q) => q.z + s(q);
    const y0 = 58, zeile = () => Math.min(56, (api.H - 150) / pk.length);
    api.info(p.info || 'Punkt antippen, Bleche drunterlegen. Tiefer geht es nicht mehr.');
    api.knoepfe([['Fertig', () => { const m = [], l = pk.map(ist); if (p.werte(l).length) m.push(...p.werte(l)); const dick = pk.filter((q) => q.l.length > 4); if (dick.length) m.push({ id: 'paket', wert: `${Math.max(...dick.map((q) => q.l.length))} lose Bleche übereinander` }); api.fertig({ werte: pk.map((q) => [q.n, p.gemessen ? mm(ist(q)) : 'nicht gemessen']), m, z: l }); }, 'gelb']]);
    return {
      stand: () => ({ pk, ist: pk.map(ist), an, y0, zeile: zeile() }),
      ab: (q) => { const i = Math.floor((q[1] - y0) / zeile()); if (i >= 0 && i < pk.length) { if (q[0] > 292 && pk[i].l.length) { pk[i].l.pop(); Ton.hieb(); } an = i; return; } const y = api.H - 70; if (q[1] > y - 12) { const k = Math.floor((q[0] - 12) / 68); if (D[k]) { if (pk[an].l.length < 6) { pk[an].l.push(D[k]); Ton.hieb(); } } } },
      zeichne(c, dt, t, H) {
        const z = zeile(); text(c, 'Höhe zum Sollmaß', 14, 24, 14, F.leise); text(c, 'letztes Blech raus', 350, 24, 14, F.leise, 'right');
        pk.forEach((q, i) => { const y = y0 + i * z; kasten(c, 8, y + 2, 344, z - 5, i === an ? '#3a4d58' : F.tafel, 7); text(c, q.n, 20, y + z / 2, 16, F.kreide, 'left', 1); text(c, p.gemessen ? mm(ist(q)) : '?', 150, y + z / 2, 18, p.gemessen ? F.kreide : F.leise, 'right', 1); let u = y + z - 9; kasten(c, 168, y + z - 8, 104, 3, F.beton); q.l.forEach((b) => { const d = Math.max(2, b * 1.7); u -= d; kasten(c, 178, u, 84, d - .8, F.stahlH); }); if (q.l.length) { kasten(c, 300, y + z / 2 - 15, 42, 30, F.linie, 6); linie(c, [[313, y + z / 2], [329, y + z / 2]], F.kreide, 3); } });
        const y = H - 70; D.forEach((d, i) => { kasten(c, 12 + i * 68, y, 62, 52, F.stahl, 6); kasten(c, 20 + i * 68, y + 30 - d, 46, d + 2, F.stahlH, 1); text(c, `${d} mm`, 43 + i * 68, y + 42, 14, '#15202a', 'center', 1); });
      },
    };
  };

  // ---------- 4. HV-Verbindung vorspannen ----------
  SPIELE.hv = (p, api) => {
    const G = p.g, sp = 2, re = p.n / 2, B = [], strom = p.hydraulisch; for (let r = 0; r < re; r++) for (let s = 0; s < sp; s++) B.push({ r, s, nm: 0, f: 0, um: Math.random() < .22 }); if (!B.some((b) => b.um)) B[ri(0, B.length - 1)].um = true;
    const spalt = B.length ? Array.from({ length: re }, () => rnd(1.4, 2.6)) : []; let an = -1, stell = 100, alt = 0, sw = 0, hin = 0, geprueft = 0, halt = false, wink = 0;
    const ort = (b) => [118 + b.s * 124, 70 + (b.r + .5) * ((api.H - 210) / re)];
    const kn = () => api.knoepfe([['−50', () => { stell = Math.max(50, stell - 50); kn(); }], [`${stell} Nm`, () => {}, 'anzeige'], ['+50', () => { stell = Math.min(3000, stell + 50); kn(); }], [an >= 0 ? 'Scheibe drehen' : 'Scheibe', () => { if (an >= 0) { const b = B[an]; if (b.nm > 0) { api.info('Die Mutter sitzt schon fest drauf.'); Ton.nein(); return; } b.um = !b.um; Ton.klick(); } }], ['Fertig', schluss, 'gelb']]);
    /** Anziehen schließt den Spalt in der Nähe; dabei verlieren Nachbarn Kraft, die schon gespannt waren. */
    const zieh = (i, soll) => {
      const b = B[i], vor = b.f; b.nm = Math.max(b.nm, soll); b.f = soll / p.ma; const zu = Math.min(1, b.f * 1.5);
      B.forEach((q, k) => { const e = Math.abs(q.r - b.r); if (k !== i && e <= 1 && q.f > 0 && b.f > vor + .02) q.f *= 1 - .22 * enge(spalt[q.r] / 2, 0, 1) * (b.f - vor) - .015 * (b.f - vor); });
      for (let r = 0; r < re; r++) { const e = Math.abs(r - b.r), aussenzu = r > 0 && r < re - 1 && spalt[r - 1] < .3 && spalt[r + 1] < .3 && spalt[r] > .8; if (e <= 1) spalt[r] *= 1 - zu * (e ? .25 : .62) * (aussenzu ? .35 : 1); }
    };
    function schluss() {
      const m = [], F2 = B.map((b) => b.f), min = Math.min(...F2), max = Math.max(...F2), lose = F2.filter((f) => f < .93).length, zuviel = B.filter((b) => b.nm > p.ma * 1.1).length, kl = Math.max(...spalt), um = B.filter((b) => b.um).length;
      if (lose) m.push({ id: 'vorspann', wert: `${lose} von ${B.length} unter Fp,C* = ${p.fp} kN, die schwächste ${Math.round(min * p.fp)} kN` });
      if (zuviel) m.push({ id: 'ueberzogen', wert: `${zuviel} Schrauben mit bis zu ${Math.round(max * p.ma)} Nm, richtig sind ${p.ma} Nm` });
      if (kl > .6) m.push({ id: 'klaff', wert: `${zahl(kl)} mm Spalt` }); if (um) m.push({ id: 'scheibe', wert: `${um} Stück mit der Fase zum Blech` });
      api.fertig({ werte: [['Schrauben', `${B.length} × ${G} 10.9`], ['Zuletzt eingestellt', `${stell} Nm`]], m });
    }
    kn(); api.info(`${B.length} HV-Schrauben ${G}, 10.9. Schraube antippen, dann ${strom ? 'gedrückt halten' : 'den Schlüssel hin und her ziehen'}.`);
    const dreh = (d) => { const b = B[an]; if (b.f * p.ma >= stell - 1) { if (alt < performance.now() - 400) { alt = performance.now(); Ton.klick(); ruck(15); } return; } const nm = Math.min(stell, b.f * p.ma + d); hin += d; if (hin > 26) { hin = 0; Ton.raste(); } zieh(an, nm); if (nm >= stell) { alt = performance.now(); Ton.klick(); ruck(35); } };
    return {
      stand: () => ({ B, ort: B.map(ort), stell, spalt, ma: p.ma }), auf: () => { halt = false; sw *= .5; },
      ab: (q) => { let k = -1, d = 34; B.forEach((b, i) => { const o = ort(b), e = Math.hypot(q[0] - o[0], q[1] - o[1]); if (e < d) { d = e; k = i; } }); if (k >= 0 && k !== an) { an = k; sw = 0; kn(); Ton.raste(); } halt = an >= 0; },
      zug: (q, d) => { if (an < 0 || strom) return; const w = Math.abs(d[0]) > Math.abs(d[1]) ? d[0] : d[1]; const n = enge(sw + w * .4, -32, 32); if (n > sw) dreh((n - sw) * stell / 55); sw = n; },
      zeichne(c, dt, t, H) {
        if (strom && halt && an >= 0) { dreh(dt * stell * 1.5); wink += dt * 200; }
        const oy = 40, hh = H - 180; kasten(c, 50, oy, 260, hh, verlauf(c, 50, 0, 310, 0, '#a4543d', '#8a3f2d'), 4); kasten(c, 172, oy, 16, hh, 'rgba(40,14,10,.35)');
        B.forEach((b, i) => { const [x, y] = ort(b); if (i === an) kreis(c, x, y, 29, 'rgba(244,180,0,.4)'); kreis(c, x, y, 21, '#b5c0c4'); c.beginPath(); c.arc(x, y, 18.5, 0, 7); c.strokeStyle = b.um ? '#b5c0c4' : '#7d8b91'; c.lineWidth = 2; c.stroke(); c.save(); c.translate(x, y); c.rotate(b.nm * .004 + i); c.beginPath(); for (let k = 0; k < 6; k++) c.lineTo(Math.cos(k * 1.0472) * 14, Math.sin(k * 1.0472) * 14); c.closePath(); c.fillStyle = b.nm > 0 ? '#e4eaec' : '#c4ced1'; c.fill(); c.strokeStyle = '#4a585f'; c.lineWidth = 1.6; c.stroke(); kreis(c, 0, 0, 7, '#66757c'); c.restore(); });
        // Seitenansicht: Spalt je Reihe und die Scheibe der gewählten Schraube
        kasten(c, 326, oy, 7, hh, F.mennigeH); for (let r = 0; r < re; r++) { const y = oy + r * hh / re; kasten(c, 333 + spalt[r] * 3.4, y, 7, hh / re + 1, F.mennige); }
        text(c, 'Seite', 334, 24, 13, F.leise, 'center');
        const y = H - 96; kasten(c, 8, y, 344, 88, F.tafel, 8); if (an < 0) { text(c, 'Keine Schraube gewählt', 180, y + 44, 16, F.leise, 'center'); return; } const b = B[an];
        text(c, `Schraube ${an + 1}`, 20, y + 20, 15, F.leise); text(c, b.nm > 0 ? `zuletzt ${Math.round(b.nm)} Nm` : 'nur handfest', 20, y + 46, 19, F.kreide, 'left', 1); text(c, 'Scheibe unter der Mutter:', 176, y + 18, 13, F.leise);
        kasten(c, 180, y + 60, 150, 14, F.mennige); const s0 = y + 52, f = 6; flaeche(c, b.um ? [[205, s0], [305, s0], [305, s0 + 4], [299, s0 + 8], [211, s0 + 8], [205, s0 + 4]] : [[211, s0], [299, s0], [305, s0 + 4], [305, s0 + 8], [205, s0 + 8], [205, s0 + 4]], '#dbe3e5'); kasten(c, 226, y + 32, 58, 20, F.zink, 2); kasten(c, 243, y + 27, 24, 5, F.stahl); void f;
        c.save(); const [bx, by] = ort(b); c.translate(bx, by); c.rotate((strom ? 0 : sw / 57) + (b.r >= re / 2 ? Math.PI : 0)); if (strom) { c.rotate(Math.sin(wink) * .01); kasten(c, -12, 14, 24, 66, '#c9512f', 7); } else { kasten(c, -5, 12, 10, 120, '#d5dee0', 5); kasten(c, -8, 92, 16, 52, '#c9512f', 6); } c.beginPath(); c.arc(0, 0, 18, 0, 7); c.strokeStyle = '#d5dee0'; c.lineWidth = 6; c.stroke(); c.restore();
      },
    };
  };

  // ---------- 5. Schweißen ----------
  /** Drei Schweißanweisungen, von denen genau eine auf die Naht passt. */
  function wpsBlatt(p) {
    const gut = { proz: p.proz, naht: p.naht, wst: p.wst, von: Math.max(3, Math.round(p.t * .5)), bis: p.t * 2, pos: p.pos, i: p.strom }, l = [gut];
    const falsch = [{ ...gut, von: p.t > 12 ? 3 : p.t * 3, bis: p.t > 12 ? Math.round(p.t * .7) : p.t * 6 }, { ...gut, naht: p.naht === 'FW' ? 'BW' : 'FW' }, { ...gut, wst: p.wst === 'S355J2' ? 'S235JR' : 'S355J2' }, { ...gut, pos: p.pos === 'PB' ? 'PF' : 'PB' }].sort(() => Math.random() - .5).slice(0, 2);
    falsch.forEach((f, i) => { const d = i ? 28 : -26; l.push({ ...f, i: [f.i[0] + d, f.i[1] + d] }); }); l.forEach((w, i) => { w.ok = i === 0; }); l.sort(() => Math.random() - .5); l.forEach((w, i) => { w.nr = `WPS ${ri(10, 39)}${i}`; }); return l;
  }
  const NAHT = { FW: 'Kehlnaht (FW)', BW: 'Stumpfnaht (BW)' }, POS = { PA: 'PA, Wannenlage', PB: 'PB, horizontal', PF: 'PF, steigend' }, PROZ = { 111: '111, Stabelektrode', 135: '135, MAG' };
  SPIELE.schweissen = (p, api) => {
    const N = 80, x0 = 24, x1 = 336, lagen = p.lagen || 1, teile = p.unterbrochen ? [[0, .2], [.4, .6], [.8, 1]] : [[0, 1]], m = [], fw = funkenwerk(); let halb = false, L = [], E = true, offen = false, ph = 'wahl', lage = 0, amp = 0, w = null, ein = null, sol = [], dev = [], tempo = [], schl = [], an = false, fx = 0, fy = 0, vx = 0, lz = 0, krater = null, glut = [], rest = [], q = 0;
    const leer = () => { sol = Array(N).fill(0); dev = Array(N).fill(0); tempo = Array(N).fill(0); schl = Array(N).fill(0); glut = Array(N).fill(0); krater = null; };
    const my = (i) => api.H * .5 + Math.sin(i / N * 3.1 + p.t) * 9, inT = (u) => teile.some(([a, b]) => u >= a && u <= b), V0 = 30;
    leer(); api.info(p.was);
    const mappe = (proz) => { E = proz === 111; offen = p.draussen && p.wind > (E ? 8 : 2); L = wpsBlatt({ ...p, proz, strom: E ? p.strom : p.strom.map((v) => Math.round(v * 1.35 / 5) * 5) }); api.frage(`<div class="zettel"><b>${p.was}</b><br>${NAHT[p.naht]}, ${p.naht === 'FW' ? `a = ${p.a} mm, ` : ''}Blechdicke ${p.t} mm<br>Werkstoff ${p.wst}, Position ${POS[p.pos]}<br>${p.draussen ? `Draußen: Wind ${zahl(p.wind, 0)} m/s, ${p.regen ? 'es regnet' : 'trocken'}` : 'In der Halle, windstill'}</div>`, [
      { id: 'w', name: 'Schweißanweisung aus dem Ordner', opt: L.map((s, i) => [i, `${s.nr}: ${PROZ[s.proz]}`, `${NAHT[s.naht]} · ${s.wst} · t ${s.von} bis ${s.bis} mm · ${s.pos} · ${s.i[0]} bis ${s.i[1]} A`]) },
      ...(E ? [{ id: 'e', name: 'Basische Stabelektroden', opt: [['karton', 'Angebrochener Karton', 'liegt seit gestern in der Baubude'], ['koecher', 'Aus dem beheizten Köcher', 'heute früh rückgetrocknet, kostet 30 €']].sort(() => Math.random() - .5) }] : []),
      ...(p.draussen ? [{ id: 'z', name: 'Schutz', opt: [['nein', 'So schweißen', 'spart Zeit'], ['zelt', 'Schweißzelt aufstellen', p.zelt ? 'eigenes Zelt' : 'geliehen, 160 €']] }] : []),
    ], (a) => { ein = a; w = L[a.w]; amp = Math.round((w.i[0] + w.i[1]) / 2 / 5) * 5 + wahl([-25, 20, 30]); ph = 'naht'; kn(); }); };
    if (p.mag) setTimeout(() => api.frage(`<div class="zettel"><b>${p.was}</b></div>`, [{ id: 'v', name: 'Verfahren', opt: [[111, 'Stabelektrode (111)', 'windfest bis etwa 8 m/s, jede Lage gibt Schlacke'], [135, 'MAG (135)', 'schneller und ohne Schlacke, aber das Schutzgas verträgt kaum 2 m/s Wind']] }], (a) => mappe(Number(a.v)), 'Gerät holen'), 0); else mappe(p.proz);
    const kn = () => api.knoepfe([['−5', () => { amp -= 5; kn(); }], [`${amp} A`, () => {}, 'anzeige'], ['+5', () => { amp += 5; kn(); }], [lage + 1 < lagen ? 'Nächste Lage' : 'Fertig', weiter, 'gelb']]);
    const teil = (fn, ab2 = .07) => { let n = 0, g = 0, erst = -1; for (let i = 0; i < N; i++) { if (!inT((i + .5) / N)) continue; g++; if (fn(i)) { n++; if (erst < 0) erst = i; } } return n / g > ab2 ? { x: (erst + n / 2) / N, n: Math.round(n / g * 100) } : null; };
    const rein = (id, o, wert) => { if (o && !m.some((k) => k.id === id)) m.push({ id, wo: enge(o.x, .05, .95), wert: wert || `auf ${o.n} % der Länge${lagen > 1 ? ` in Lage ${lage + 1}` : ''}` }); };
    function weiter() {
      const alle = sol.filter((s, i) => inT((i + .5) / N)).length, da = sol.filter((s, i) => s > .3 && inT((i + .5) / N)).length; if (!da) { api.info('Da ist noch keine Naht.'); Ton.nein(); return; } if (da < alle * .85 && !halb) { halb = true; api.info('Die Naht ist nicht durchgezogen. Noch einmal tippen, wenn sie so bleiben soll.'); Ton.nein(); return; } halb = false;
      rein('duenn', teil((i) => sol[i] < .56, .1)); rein('wulst', teil((i) => sol[i] > 2.1, .12)); rein('kerbe', teil((i) => sol[i] > .1 && tempo[i] > 1.9, .14)); rein('binde', teil((i) => dev[i] > 9 && sol[i] > .1));
      if (krater && krater[1] < .12) rein('krater', { x: krater[0], n: 1 }, 'am Nahtende'); if (E && lage + 1 < lagen && schl.filter((s) => s > .4).length > N * .12) rein('schlacke', { x: schl.findIndex((s) => s > .4) / N + .06, n: 1 }, `zwischen Lage ${lage + 1} und ${lage + 2}`);
      rest = sol; if (++lage < lagen) { leer(); kn(); api.info('Weiter mit der nächsten Lage.'); return; }
      if (!w.ok) m.push({ id: 'wps', wert: `${w.nr} gilt nicht für diese Naht` }); const mitte = (w.i[0] + w.i[1]) / 2; if (amp < w.i[0]) rein('binde', { x: .3, n: 1 }, `${amp} A, laut WPS mindestens ${w.i[0]} A`); if (amp > w.i[1]) rein('kerbe', { x: .6, n: 1 }, `${amp} A, laut WPS höchstens ${w.i[1]} A`); void mitte;
      if (ein.e === 'karton') m.push({ id: 'feucht', wo: .72, wert: 'nicht rückgetrocknet' }); if ((offen || (p.draussen && p.regen)) && ein.z !== 'zelt') m.push({ id: 'pore', wo: .45, wert: p.regen ? 'im Regen geschweißt' : `bei ${zahl(p.wind, 0)} m/s Wind ohne Zelt` });
      if (p.kalt) m.push({ id: 'kalt', wo: .5, wert: `Schiene hatte ${Math.round(p.temp)} °C` });
      api.fertig({ werte: [['Schweißanweisung', w.nr], ['Strom', `${amp} A`], ['Lagen', String(lagen)]], m, extra: (ein.e === 'koecher' ? 30 : 0) + (ein.z === 'zelt' && !p.zelt ? 160 : 0) });
    }
    setTimeout(() => api.info('Zieh von links nach rechts. Das Bad soll die Fuge gerade füllen.'), 60);
    return {
      stand: () => ({ my: (u) => my(u * N) + 46, x0, x1, V0, sol, ph, lage, L, amp, w, teile, schl }),
      ab: (o) => { if (ph !== 'naht') return; fx = o[0]; fy = o[1] - 46; const i = Math.floor((fx - x0) / (x1 - x0) * N); q = E && schl[enge(i, 0, N - 1)] > .3 && Math.abs(fy - my(enge(i, 0, N - 1))) < 60 ? 2 : 1; an = true; lz = 0; vx = 0; if (q === 1) rausch(E ? 2600 : 1900, .05); },
      zug: (o, d) => { if (!an) return; fx = o[0]; fy = o[1] - 46; if (q === 2) { const i = Math.floor((fx - x0) / (x1 - x0) * N); for (let k = i - 3; k <= i + 3; k++) if (schl[k] > 0) { schl[k] = Math.max(0, schl[k] - Math.hypot(...d) * .035); if (Math.random() < .12) { fw.neu(x0 + k / N * (x1 - x0), my(k), 1, .4); Ton.raste(); } } } },
      auf: () => { if (an && q === 1) { rausch(0); const i = (fx - x0) / (x1 - x0); if (i > .1 && inT(enge(i, 0, 1))) krater = [enge(i, 0, 1), lz]; } an = false; },
      zeichne(c, dt, t, H) {
        const ym = H * .5; if (p.naht === 'FW') { kasten(c, -900, 0, 2200, ym, verlauf(c, 0, 0, 0, ym, '#7e4030', '#5a2b21')); kasten(c, -900, ym, 2200, H - ym, verlauf(c, 0, ym, 0, H, '#8a939a', '#5c666d')); kasten(c, -900, ym - 26, 2200, 26, '#77848b'); } else { kasten(c, -900, 0, 2200, H, verlauf(c, 0, 0, 0, H, '#5b666d', '#87949b', '#5b666d')); }
        const X = (i) => x0 + (i + .5) / N * (x1 - x0), brt = p.naht === 'FW' ? 13 : 17;
        for (let i = 0; i < N; i++) if (inT((i + .5) / N)) kasten(c, X(i) - 2.3, my(i) - (p.naht === 'FW' ? 2 : 9), 4.6, p.naht === 'FW' ? 4 : 18, '#141b20'); [-1, 1].forEach((s) => teile.forEach(([a, b]) => { const pt = []; for (let i = Math.floor(a * N); i < b * N; i++) pt.push([X(i), my(i) + s * brt]); linie(c, pt, 'rgba(255,255,255,.4)', 1.3, [4, 5]); }));
        if (lage) for (let i = 0; i < N; i++) if (rest[i] > .1) kreis(c, X(i), my(i), brt * .7, '#4d585e');
        if (an && q === 1 && ph === 'naht') {
          const i = Math.floor((fx - x0) / (x1 - x0) * N); vx += (Math.abs(fx - (this.lx ?? fx)) / Math.max(dt, .008) - vx) * (1 - Math.exp(-dt * 12)); this.lx = fx; lz = vx < 14 ? lz + dt : 0;
          if (i >= -1 && i <= N) { if (Math.random() < .3) Ton.rausch((E ? 2600 : 1900) * enge(1.25 - vx / V0 * .25, .6, 1.25), .05); const r = dt * (E ? 1.12 : 1.4) * V0 * N / (x1 - x0) * enge(amp / ((w.i[0] + w.i[1]) / 2), .6, 1.5); for (let k = i - 3; k <= i + 3; k++) if (k >= 0 && k < N) { const g = [.24, .19, .13, .06][Math.abs(k - i)]; sol[k] += r * g; glut[k] = 1; if (E) schl[k] = 1; const a = Math.abs(fy - my(k)); if (k === i) { dev[k] = Math.max(dev[k] * .97, a); tempo[k] = vx / V0; } } fw.neu(fx, fy, 2, .8); }
        } else this.lx = undefined;
        for (let i = 0; i < N; i++) { if (sol[i] < .05) continue; const b = brt * Math.min(1.7, Math.sqrt(sol[i])), y = my(i); glut[i] = Math.max(0, glut[i] - dt * .5); const g = glut[i]; c.beginPath(); c.ellipse(X(i), y, 5, b, 0, 0, 7); c.fillStyle = g > .6 ? '#ffd27a' : g > .25 ? '#e2702c' : E && schl[i] > .3 ? '#33302d' : i % 2 ? '#9fadb3' : '#c2ced2'; c.fill(); }
        fw.mal(c, dt);
        if (an && q === 1) { const g = c.createRadialGradient(fx, fy, 2, fx, fy, 95); g.addColorStop(0, '#fff'); g.addColorStop(.12, 'rgba(200,235,255,.95)'); g.addColorStop(.4, 'rgba(120,190,255,.28)'); g.addColorStop(1, 'rgba(120,190,255,0)'); c.fillStyle = g; c.fillRect(fx - 100, fy - 100, 200, 200); }
        if (ph === 'naht' && (an ? q === 1 : true)) { const a = an ? [fx, fy] : [x0 - 4, my(0)]; linie(c, [[a[0] + 2, a[1] + 5], [a[0] + 34, a[1] + 100]], E ? '#8d8378' : '#c98b3b', E ? 6 : 11); linie(c, [[a[0] + 24, a[1] + 72], [a[0] + 48, a[1] + 140]], '#20292f', 17); }
        text(c, lagen > 1 ? `Lage ${lage + 1} von ${lagen}${p.namen ? `: ${p.namen[lage]}` : ''}` : '', 14, 22, 15, '#fff'); if (E && schl.some((s) => s > .3) && !an) text(c, 'Schlacke liegt auf der Naht', 346, 22, 14, '#fff', 'right');
      },
    };
  };

  // ---------- 6. Vorwärmen: zwei Schienenenden, eine Flamme ----------
  SPIELE.vorwaermen = (p, api) => {
    const NX = 24, NY = 9, T = Array.from({ length: NY }, () => Array(NX).fill(p.luft)); let an = false, fx = 180, fy = 200, mess = null, tm = 0, zeit = 0;
    const X = (i) => 30 + i * 12.6, Yo = () => api.H * .5 - 78, Y = (j) => Yo() + j * 17.5, luecke = (i) => i === 11 || i === 12, fest = (i, j) => !luecke(i) && (j < 3 || j > 6 || true);
    const wert = () => { const f = (a, b, c1, d) => { let s = 0, n = 0; for (let j = c1; j <= d; j++) for (let i = a; i <= b; i++) { s += T[j][i]; n++; } return s / n; }; return { 'Kopf links': f(6, 9, 0, 2), 'Kopf rechts': f(14, 17, 0, 2), 'Fuß links': f(6, 9, 6, 8), 'Fuß rechts': f(14, 17, 6, 8) }; };
    api.info('Flamme mit dem Finger führen, beide Enden durchwärmen.');
    api.knoepfe([['Temperatur messen', () => { mess = wert(); tm = 4; Ton.klick(); }], ['Fertig, schweißen', () => { const w = Object.values(wert()), mi = Math.min(...w), ma = Math.max(...w), m = []; if (ma > 420) m.push({ id: 'ueberhitzt', wert: `bis ${Math.round(ma)} °C` }); api.fertig({ werte: Object.entries(wert()).map(([a, b]) => [a, `${Math.round(b)} °C`]), m, temp: mi, tempmax: ma }); }, 'gelb']]);
    return {
      stand: () => ({ T, wert: wert(), X, Y }), ab: (q) => { an = true; fx = q[0]; fy = q[1] - 40; rausch(700, .06); }, zug: (q) => { fx = q[0]; fy = q[1] - 40; }, auf: () => { an = false; rausch(0); },
      zeichne(c, dt, t, H) {
        zeit += dt; tm -= dt; const D = Math.min(.24, dt * 5);
        if (an) for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const d = Math.hypot(X(i) - fx, Y(j) - fy); if (d < 48) T[j][i] += dt * 240 * (1 - d / 48); }
        for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { if (luecke(i)) { T[j][i] = p.luft; continue; } let s = 0, n = 0; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => { const q = T[j + b] && T[j + b][i + a]; if (q !== undefined && !luecke(i + a)) { s += q; n++; } }); T[j][i] += (s / n - T[j][i]) * D - (T[j][i] - p.luft) * .006 * dt; }
        kasten(c, -900, Yo() + 158, 2200, 26, '#2c2a28'); kasten(c, -900, Yo() + 184, 2200, 10, F.mennigeH); kasten(c, -900, Yo() + 194, 2200, H, F.mennige);
        // Seitenansicht der Schiene: Kopf, Steg, Fuß
        [[-900, 11], [13, 200]].forEach(([a, b]) => { const l = Math.max(-900, X(a) - 6), r = X(b) - 6.3 + (a < 0 ? 0 : 0); kasten(c, l, Yo() - 9, r - l, 52, '#93a1a7'); kasten(c, l, Yo() - 9, r - l, 9, '#d4dddf'); kasten(c, l, Yo() + 43, r - l, 64, '#6f7d84'); kasten(c, l, Yo() + 107, r - l, 51, '#87959b'); });
        for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { if (!fest(i, j)) continue; const q = T[j][i]; if (q < 90) continue; const a = enge((q - 90) / 420, 0, .85); kasten(c, X(i) - 6.4, Y(j) - 9, 12.8, 17.7, q > 430 ? `rgba(196,60,34,${a})` : q > 300 ? `rgba(70,84,150,${a})` : `rgba(176,128,60,${a})`); }
        if (an) { for (let k = 0; k < 9; k++) { const a = k * .7 + t * 3, r = 14 + 9 * Math.sin(t * 17 + k); linie(c, [[fx, fy], [fx + Math.cos(a) * r, fy + Math.sin(a) * r]], k % 3 ? '#6db7ff' : '#ffce6b', 5); } linie(c, [[fx, fy + 6], [fx + 26, fy + 92]], '#b98638', 8); }
        text(c, 'Schienenende links', 20, Yo() - 28, 14, F.leise); text(c, 'rechts', 340, Yo() - 28, 14, F.leise, 'right');
        if (mess && tm > 0) { kasten(c, 14, 12, 332, 62, F.tafel, 8); Object.entries(mess).forEach(([n, v], i) => { const x = 26 + (i % 2) * 166, y = 30 + Math.floor(i / 2) * 26; text(c, n, x, y, 14, F.leise); text(c, `${Math.round(v)} °C`, x + 144, y, 17, F.kreide, 'right', 1); }); }
      },
    };
  };

  // ---------- 7. Schienenstoß setzen: Lücke, Überhöhung, Versatz ----------
  SPIELE.setzen = (p, api) => {
    let gap = rnd(8, 13), peak = rnd(-.8, .2), seit = rnd(1.4, 2.6) * wahl([-1, 1]), an = 0;
    const mitte = () => api.H * .36, reg = () => [['Lücke', gap, 4, 32, 0], ['Überhöhung', peak, -2, 5, 1], ['Seitlicher Versatz', seit, -4, 4, 1]], ry = (i) => api.H - 158 + i * 52;
    api.info(`Plan: Lücke ${p.lu[0]} bis ${p.lu[1]} mm, Enden ${zahl(p.ue[0])} bis ${zahl(p.ue[1])} mm überhöht, damit die Schrumpfung sie gerade zieht.`);
    api.knoepfe([['Heften', () => { const m = []; if (gap < p.lu[0] - .5 || gap > p.lu[1] + .5) m.push({ id: 'luecke', wo: .5, wert: `${zahl(gap)} mm, Plan ${p.lu[0]} bis ${p.lu[1]} mm` }); if (Math.abs(seit) > .5) m.push({ id: 'versatz', wert: mm(seit) }); api.fertig({ werte: [['Lücke', `${zahl(gap)} mm`], ['Überhöhung', mm(peak)], ['Seitenversatz', mm(seit)]], m, peak }); }, 'gelb']]);
    return {
      stand: () => ({ gap, peak, seit, ry: [0, 1, 2].map(ry) }), ab: (q) => { an = -1; [0, 1, 2].forEach((i) => { if (Math.abs(q[1] - ry(i)) < 26) an = i; }); },
      zug: (q, d) => { const v = d[0]; if (an === 0) gap = enge(gap + v * .05, 4, 32); if (an === 1) peak = enge(peak + v * .015, -2, 5); if (an === 2) seit = enge(seit + v * .016, -4, 4); if (Math.random() < .12) Ton.raste(); }, auf: () => { an = -1; },
      zeichne(c, dt, t, H) {
        const y = mitte(), g = gap * 1.5, k = peak * 7; kasten(c, -900, y + 62, 2200, 30, F.mennige); kasten(c, -900, y + 62, 2200, 7, F.mennigeH);
        const sch = (sx) => { c.save(); c.translate(180 + sx * g / 2, y - k + (sx > 0 ? 0 : 0)); c.rotate(sx * Math.atan(k / 190)); const x = sx < 0 ? -500 : 0; kasten(c, x, -30, 500, 26, '#93a1a7'); kasten(c, x, -30, 500, 5, '#dbe3e5'); kasten(c, x, -4, 500, 40, '#6f7d84'); kasten(c, x, 36, 500, 22, '#87959b'); c.restore(); }; sch(-1); sch(1);
        flaeche(c, [[120, y + 62], [168, y + 62 - k - 3], [168, y + 62]], F.gelb); flaeche(c, [[240, y + 62], [192, y + 62 - k - 3], [192, y + 62]], F.gelb);
        linie(c, [[60, y - 34 - k], [300, y - 34 - k]], F.gelb, 3); text(c, 'Haarlineal, 1 m', 180, y - 52 - Math.max(0, k), 14, F.leise, 'center');
        const o = y + 118; kasten(c, 40, o, 138 - g / 2, 22, '#93a1a7'); kasten(c, 182 + g / 2, o + seit * 4, 138 - g / 2, 22, '#93a1a7'); text(c, 'von oben gesehen', 180, o - 12, 13, F.leise, 'center');
        reg().forEach(([n, v, a, b, vz], i) => { const yy = ry(i); kasten(c, 8, yy - 23, 344, 46, i === an ? '#3a4d58' : F.tafel, 8); text(c, n, 20, yy - 8, 14, F.leise); text(c, vz ? mm(v) : `${zahl(v)} mm`, 340, yy - 8, 17, F.kreide, 'right', 1); linie(c, [[24, yy + 11], [336, yy + 11]], F.linie, 4); kreis(c, 24 + (v - a) / (b - a) * 312, yy + 11, 9, F.gelb); });
      },
    };
  };

  // ---------- 8. Schienenkopf schleifen ----------
  SPIELE.schleifen = (p, api) => {
    const N = 90, h = p.h ? [...p.h] : Array.from({ length: N }, (_, i) => { const d = Math.abs(i - 45), knick = (p.rest || 0) * Math.max(0, 1 - d / 40); return knick + (d < 9 ? 2.4 * Math.cos(d / 9 * 1.5) + rnd(0, .25) : 0); }), heiss = Array(N).fill(0); let an = false, fx = 180, lin = 0, blau = 0; const fw = funkenwerk(), X = (i) => 14 + i * 3.73, K = 26;
    api.info('Schleifer über die Naht hin und her führen. Weg ist weg.');
    api.knoepfe([['Haarlineal anlegen', () => { lin = 4; Ton.klick(); }], ['Fertig', () => { const ma = Math.max(...h), mi = Math.min(...h), m = [], g = p.grenze || .5; if (ma > g) m.push({ id: 'buckel', wert: mm(ma) }); if (mi < -g) m.push({ id: 'delle2', wert: mm(mi) }); if (blau > .5) m.push({ id: 'blau', wert: 'blau angelaufen' }); api.fertig({ werte: [['Höchste Stelle', mm(ma)], ['Tiefste Stelle', mm(mi)]], m, h }); }, 'gelb']]);
    return {
      stand: () => ({ h, X, y: api.H * .5 }), ab: (q) => { an = true; fx = q[0]; rausch(3300, .05); }, zug: (q, d) => { fx = q[0]; const w = Math.abs(d[0]); for (let i = 0; i < N; i++) { const e = Math.abs(X(i) - fx); if (e < 20) { const hoch = Math.max(...h.slice(Math.max(0, i - 6), i + 7)); const druck = h[i] > hoch - .35 ? 1 : .25; h[i] -= w * .0042 * druck * (1 - e / 26); } } if (w > 1) fw.neu(fx + 14, api.H * .5 - 6, 2); }, auf: () => { an = false; rausch(0); },
      zeichne(c, dt, t, H) {
        lin -= dt; const y = H * .5; for (let i = 0; i < N; i++) { const e = Math.abs(X(i) - fx); heiss[i] = enge(heiss[i] + (an && e < 18 ? dt * .5 : -dt * .33), 0, 1.4); if (heiss[i] > 1.2) blau += dt * .06; }
        kasten(c, -900, y + 60, 2200, 80, '#6f7d84'); kasten(c, -900, y + 140, 2200, 40, '#87959b'); kasten(c, -900, y + 180, 2200, H, F.mennige);
        flaeche(c, [[-900, y], [X(0), y - h[0] * K * 0], ...h.map((v, i) => [X(i), y - v * K]), [X(N - 1), y], [1300, y], [1300, y + 62], [-900, y + 62]], '#a3b0b5'); linie(c, h.map((v, i) => [X(i), y - v * K]), '#e4eaec', 2.5);
        for (let i = 0; i < N; i++) if (heiss[i] > .4) { c.fillStyle = heiss[i] > 1.1 ? 'rgba(62,72,170,.8)' : `rgba(226,140,50,${(heiss[i] - .4) * .8})`; c.fillRect(X(i) - 2, y - h[i] * K, 4, 12); }
        if (lin > 0) { const ma = Math.max(0, ...h); linie(c, [[10, y - ma * K - 2], [350, y - ma * K - 2]], F.gelb, 4); text(c, `Höchste Stelle ${mm(Math.max(...h), 2)}, tiefste ${mm(Math.min(...h), 2)}`, 180, 30, 17, F.kreide, 'center', 1); }
        text(c, 'Höhe stark vergrößert', 180, y + 104, 13, '#26323a', 'center'); fw.mal(c, dt);
        if (an) { const i = enge(Math.round((fx - 14) / 3.73), 0, N - 1), yy = y - h[i] * K; c.save(); c.translate(fx, yy - 18); kreis(c, 0, 0, 18, '#4a3b34'); c.rotate(t * 40); linie(c, [[-14, 0], [14, 0]], '#6e5a50', 3); c.restore(); kasten(c, fx - 16, yy - 74, 32, 46, '#1f8a70', 8); }
      },
    };
  };

  // ---------- 9. Schiene ausrichten und klemmen ----------
  SPIELE.klemmen = (p, api) => {
    const N = 9, x = Array.from({ length: N }, (_, i) => Math.sin(i * .8 + rnd(0, 5)) * rnd(4, 8) + rnd(-2, 2)), steg = Array.from({ length: N }, (_, i) => p.stegfehler * Math.sin(i / (N - 1) * 3.14)), zu = Array(N).fill(false); let an = -1, weg = 0, festp = -1, setz = false;
    if (p.lagealt) { p.lagealt.x.forEach((v, i) => { x[i] = v; }); p.lagealt.zu.forEach((v, i) => { zu[i] = v; }); festp = p.lagealt.festp; }
    const merk = () => { if (p.merk) p.merk({ x: [...x], zu: [...zu], festp }, urteil()); }; const K = 6.4;
    const Y = (i) => 44 + i * ((api.H - 70) / (N - 1)) * .98, lx = 128;
    const kn = () => api.knoepfe([[setz ? 'Klemme antippen' : festp < 0 ? 'Festpunkt setzen' : `Festpunkt an ${festp + 1}`, () => { setz = !setz; kn(); }], ...(zu.some(Boolean) ? [['Alle lösen', () => { zu.fill(false); Ton.klick(); merk(); kn(); }]] : []), ['Fertig', () => { merk(); api.fertig(urteil()); }, 'gelb']]);
    function urteil() {
      const m = [], a = Math.max(...x.map(Math.abs)), st = x.map((v, i) => Math.abs(v - steg[i])), e = Math.max(...st), l = Math.max(...x.slice(1).map((v, i) => Math.abs(v - x[i]) / .7 * 2 / 3)); const lose = zu.filter((z) => !z).length;
      if (a > p.lage) m.push({ id: 'lage', wert: `bis ${zahl(a)} mm neben der Sollachse, erlaubt ±${p.lage} mm` }); if (e > p.steg) m.push({ id: 'steg', wert: `${zahl(e)} mm neben der Stegachse, erlaubt ${p.steg} mm` }); if (lose) m.push({ id: 'klemme', wert: lose === 1 ? 'eine Klemme lose' : `${lose} Klemmen lose` });
      if (festp < 0) m.push({ id: 'festpunkt', wert: 'kein Festpunkt' }); else if (festp < 2 || festp > N - 3) m.push({ id: 'festende', wert: `Festpunkt an Klemme ${festp + 1} von ${N}` });
      void l; return { werte: [['Größte Abweichung zur Achse', `${zahl(a)} mm`], ['Größte Abweichung zum Steg', `${zahl(e)} mm`], ['Klemmen fest', `${N - lose} von ${N}`]], m };
    }
    kn(); api.info('Schiene seitlich schieben, Klemme antippen zum Festziehen.');
    return {
      stand: () => ({ x, steg, zu, Y, lx, K, festp }), ab: (q) => { an = -1; for (let i = 0; i < N; i++) if (Math.abs(q[1] - Y(i)) < (Y(1) - Y(0)) / 2) an = i; weg = 0; },
      zug: (q, d) => { if (an < 0) return; weg += Math.abs(d[0]) + Math.abs(d[1]); if (weg < 8) return; if (zu[an]) { if (weg < 30) return; api.info(`Klemme ${an + 1} ist fest.`); return; } const s = d[0] / K * .5; [1, .42, .12].forEach((f, k) => { (k ? [an - k, an + k] : [an]).forEach((i) => { if (i < 0 || i >= N || zu[i]) return; const z = k === 2 && zu[(an + i) / 2]; if (!z) x[i] = enge(x[i] + s * f, -14, 14); }); }); if (Math.random() < .1) Ton.hieb(); },
      auf: () => { if (an >= 0 && weg < 8) { if (setz) { festp = festp === an ? -1 : an; setz = false; kn(); Ton.klong(); } else { zu[an] = !zu[an]; kn(); Ton.klick(); ruck(20); } } if (an >= 0) merk(); an = -1; },
      zeichne(c, dt, t, H) {
        kasten(c, lx - 78, 0, 156, H, verlauf(c, lx - 78, 0, lx + 78, 0, '#8c4331', '#a9583f', '#8c4331')); const y0 = Y(0) - 60, y1 = Y(N - 1) + 60; kasten(c, lx - 40, 0, 0, H, '#222');
        const pt = (f) => { const l = [[lx + f[0] * K, y0]]; for (let i = 0; i < N - 1; i++) for (let k = 0; k < 8; k++) { const u = k / 8, w = (1 - Math.cos(u * Math.PI)) / 2; l.push([lx + (f[i] * (1 - w) + f[i + 1] * w) * K, Y(i) + (Y(i + 1) - Y(i)) * u]); } l.push([lx + f[N - 1] * K, Y(N - 1)], [lx + f[N - 1] * K, y1]); return l; }; linie(c, pt(x), '#1d1f20', 66); linie(c, pt(x), '#7f8d93', 56); linie(c, pt(x), '#cdd7da', 30); linie(c, pt(x), '#eef3f4', 3);
        linie(c, pt(steg), '#ffdca0', 2, [3, 6]); linie(c, [[lx, 0], [lx, H]], '#ff3b30', 2);
        for (let i = 0; i < N; i++) { const mx = lx + x[i] * K, y = Y(i); [-1, 1].forEach((s) => { const o = zu[i] ? 26 : 34; kasten(c, s < 0 ? mx - o - 26 : mx + o, y - 9, 26, 18, zu[i] ? '#dfe6e8' : '#9aa7ac', 4); kreis(c, mx + s * (o + 14), y, 5.5, '#46545b'); }); if (festp === i) { kasten(c, mx - 28, y - 13, 56, 4, F.gelb); kasten(c, mx - 28, y + 9, 56, 4, F.gelb); }
          if (i === an) linie(c, [[lx - 84, y], [lx + 84, y]], 'rgba(244,180,0,.5)', 2); text(c, `${i + 1}`, 214, y, 14, F.leise); text(c, mm(x[i]), 288, y, 16, F.kreide, 'right', 1); text(c, zahl(x[i] - steg[i]), 350, y, 15, '#ffdca0', 'right'); }
        kasten(c, 208, 0, 700, 26, F.nacht); text(c, 'zur Achse', 288, 14, 13, '#ff8a80', 'right'); text(c, 'zum Steg', 352, 14, 13, '#ffdca0', 'right');
      },
    };
  };

  // ---------- 10. Untergießen ----------
  SPIELE.giessen = (p, api) => {
    const N = 40; let w = 0, ph = 'mix', an = false, f = Array(N).fill(0), seite = -1, seiten = new Set(), px = 40, voll = 0, luft = null; const lo = 3.0, hi = 3.3;
    api.info(`Vergussmörtel, 25 kg. Auf dem Sack steht: ${zahl(lo)} bis ${zahl(hi)} l Wasser.`);
    const mix = () => api.knoepfe([['Wasser laufen lassen', 0, 'hell', (a) => { an = a; if (a) rausch(1200, .03); else rausch(0); }], ['Mischen', () => { if (w < .5) { api.info('Trocken fließt nichts.'); return; } ph = 'guss'; an = false; rausch(0); api.info('Eimer an eine Seite halten und gießen.'); api.knoepfe([['Fertig', schluss, 'gelb']]); }, 'gelb']]);
    mix();
    function schluss() { const m = []; if (w > hi + .08) m.push({ id: 'waessrig', wert: `${zahl(w)} l auf 25 kg` }); if (w < lo - .08) m.push({ id: 'steif', wert: `${zahl(w)} l auf 25 kg` }); const hohl = f.filter((v) => v < .9).length / N; if (hohl > .05 || luft !== null) m.push({ id: 'hohl', wert: luft !== null ? 'Luftblase in der Mitte' : `${Math.round(hohl * 100)} % nicht gefüllt` }); if (p.luft < 5) m.push({ id: 'frost', wert: `${Math.round(p.luft)} °C beim Vergießen` }); api.fertig({ werte: [['Wasser', `${zahl(w)} l je Sack`]], m }); }
    return {
      stand: () => ({ w, f, ph }), ab: (q) => { if (ph === 'guss') { an = true; px = q[0]; rausch(500, .04); } }, zug: (q) => { if (ph === 'guss') px = q[0]; }, auf: () => { if (ph === 'guss') { an = false; rausch(0); } },
      zeichne(c, dt, t, H) {
        if (ph === 'mix') {
          if (an) w = Math.min(4.6, w + dt * .62); const x = 110, y = H * .22, h = 230; kasten(c, x, y, 140, h, F.tafel, 10); const s = w / 4.6 * h; kasten(c, x + 5, y + h - s, 130, s, '#5aa3c4', 6); for (let k = 1; k <= 9; k++) { const yy = y + h - k * .5 / 4.6 * h; linie(c, [[x, yy], [x + (k % 2 ? 14 : 26), yy]], F.kreide, 2); if (!(k % 2)) text(c, `${k / 2} l`, x + 34, yy, 15); } if (an) { kasten(c, 176, y - 50, 8, h + 50 - s, '#8cc6de'); } text(c, `${zahl(w)} l`, 180, y + h + 30, 24, F.kreide, 'center', 1); return;
        }
        const y = H * .52, x0 = 70, d = 220 / N, links = px < 180, z = w > hi ? 1.7 : w < lo - .3 ? .35 : 1; if (an) { seite = links ? 0 : 1; seiten.add(seite); const k0 = links ? 0 : N - 1; f[k0] += dt * 11 * z; }
        for (let r = 0; r < 3; r++) for (let i = 0; i < N - 1; i++) { const u = (f[i] - f[i + 1]) * .28 * Math.min(1, z); f[i] -= u; f[i + 1] += u; } f = f.map((v) => Math.min(v, 1.15)); if (w < lo - .3) f = f.map((v, i) => (i > 14 && i < 26 ? Math.min(v, .5) : v)); if (seiten.size > 1 && luft === null && f[0] > .5 && f[N - 1] > .5 && f[20] < .75) luft = f.indexOf(Math.min(...f)); voll = Math.min(...f);
        kasten(c, -900, y + 42, 2200, H, F.beton); kasten(c, -900, y + 42, 2200, 6, F.betonD); f.forEach((v, i) => kasten(c, x0 + i * d, y + 42 - Math.min(1, v) * 32, d + .5, Math.min(1, v) * 32, '#6f7470')); if (luft !== null) { c.beginPath(); c.ellipse(x0 + luft * d, y + 17, 20, 6, 0, 0, 7); c.fillStyle = '#1a2024'; c.fill(); }
        kasten(c, x0 - 14, y + 6, 8, 36, '#c59a5b'); kasten(c, x0 + 226, y + 6, 8, 36, '#c59a5b'); kasten(c, x0 + 4, y - 4, 212, 14, F.stahl); kasten(c, 152, y - 190, 12, 186, F.mennige); kasten(c, 196, y - 190, 12, 186, F.mennige); kasten(c, 164, y - 190, 32, 186, F.mennigeD); [94, 266].forEach((x) => { kasten(c, x - 4, y - 24, 8, 66, F.zink); kasten(c, x - 9, y - 14, 18, 10, F.stahlH, 2); });
        const ex = links ? x0 - 18 : x0 + 238; c.save(); c.translate(ex, y - 60); c.rotate((links ? 1 : -1) * (an ? .9 : .2)); flaeche(c, [[-24, -26], [24, -26], [18, 24], [-18, 24]], '#2f3a40'); c.restore(); if (an) kasten(c, links ? x0 - 5 : x0 + 220, y - 46, 6, 70, '#6f7470', 3);
        text(c, voll > .95 ? 'Mörtel steht rundum an der Platte' : an && f[N - 1] + f[0] > 1.8 ? 'Es läuft durch' : '', 180, 30, 15, F.leise, 'center');
      },
    };
  };

  // ---------- 11. Auflage säubern und Unterlage legen ----------
  SPIELE.putzen = (p, api) => {
    const NX = 24, NY = 10, d = Array.from({ length: NX * NY }, () => rnd(.6, 1)); let fx = -99, fy = 0, gelegt = 0, ph = 0; const y0 = () => api.H * .3, hh = 170, sum = () => d.filter((v) => v > .25).length / d.length;
    api.info(p.info || 'Rost, Walzhaut und Späne vom Obergurt bürsten.');
    api.knoepfe([[p.knopf || 'Unterlage auflegen', () => { ph = 1; api.knoepfe([]); Ton.klong(); }, 'gelb']]);
    return {
      stand: () => ({ d, y0: y0(), hh }), zug: (q, v) => { if (ph) return; fx = q[0]; fy = q[1]; const w = Math.hypot(...v); for (let i = 0; i < d.length; i++) { const x = (i % NX + .5) * 15, y = y0() + (Math.floor(i / NX) + .5) * hh / NY; if (Math.hypot(x - fx, y - fy) < 27) d[i] = Math.max(0, d[i] - w * .012); } if (Math.random() < .2) Ton.ton(rnd(600, 1100), .03, 'sawtooth', .012); }, auf: () => { fx = -99; },
      zeichne(c, dt, t, H) {
        const y = y0(); kasten(c, -900, y - 14, 2200, hh + 28, F.mennigeD); kasten(c, -900, y, 2200, hh, '#a9583f'); d.forEach((v, i) => { if (v < .05) return; const x = i % NX * 15, yy = y + Math.floor(i / NX) * hh / NY; c.globalAlpha = v; kasten(c, x, yy, 15.5, hh / NY + .5, (i * 7) % 5 > 2 ? '#6b4a2f' : '#8a5a2c'); kreis(c, x + (i * 5) % 13, yy + (i * 3) % 15, 1.8, '#2c2622'); c.globalAlpha = 1; });
        if (ph) { gelegt += dt * 1.1; const w = enge(gelegt, 0, 1) * 1300; kasten(c, -500, y + 26, w, hh - 52, p.knopf ? '#8b999f' : '#22272a'); if (!p.knopf) for (let i = 0; i < 6; i++) kasten(c, -500, y + 38 + i * 19, w, 3, '#3a4247'); if (gelegt > 1.25) { const s = sum(); api.fertig({ werte: [['Auflagefläche sauber', `${Math.round((1 - s) * 100)} %`]], m: s > .12 ? [{ id: 'dreck', wert: `${Math.round(s * 100)} % der Fläche` }] : [] }); } } else if (fx > 0) { kasten(c, fx - 22, fy - 12, 44, 24, '#caa06a', 4); for (let i = 0; i < 9; i++) linie(c, [[fx - 18 + i * 4.5, fy + 12], [fx - 19 + i * 4.8, fy + 21]], '#d9dfe0', 1.4); }
      },
    };
  };

  // ---------- 12. Zerstörungsfrei prüfen: MT mit Joch, UT mit Prüfkopf ----------
  /** p.fehler: [{ wo: 0..1, id, laengs }], die wirklich in der Naht stecken. erg.gefunden sind die richtig markierten. */
  const OBER = ['krater', 'kerbe', 'kalt', 'abgeschreckt', 'pore'], INNEN = ['binde', 'schlacke', 'pore', 'kalt', 'abgeschreckt', 'luecke', 'feucht'];
  SPIELE.pruefen = (p, api) => {
    const mt = p.art === 'MT', alle = p.fehler.filter((f) => (mt ? OBER : INNEN).includes(f.id)).map((f) => ({ ...f, quer: f.id === 'krater' || f.id === 'kalt' || f.id === 'abgeschreckt' || f.id === 'feucht', da: 0, wo: f.wo ?? .5 })); const falsch = mt ? [] : [rnd(.1, .9)], mk = []; let dreh = 0, fx = 180, weiss = Array(40).fill(0), modus = mt ? 'weiss' : 'ut', an = false; const X = (u) => 24 + u * 312, y = () => (mt ? api.H * .45 : api.H * .68), wo = (q) => enge((q - 24) / 312, 0, 1);
    const kn = () => api.knoepfe(mt ? [['Weiß sprühen', () => { modus = 'weiss'; kn(); }, modus === 'weiss' ? 'an' : 'hell'], [`Joch ${dreh ? 'längs' : 'quer'}`, () => { if (modus === 'joch') dreh = 1 - dreh; modus = 'joch'; kn(); }, modus === 'joch' ? 'an' : 'hell'], ['Anzeichnen', () => { modus = 'mark'; kn(); }, modus === 'mark' ? 'an' : 'hell'], ['Fertig', schluss, 'gelb']] : [['Hier anzeichnen', () => { mk.push(wo(fx)); Ton.klick(); }], ['Fertig', schluss, 'gelb']]);
    function schluss() { const gef = alle.filter((f) => mk.some((k) => Math.abs(k - f.wo) < .09)), blind = mk.filter((k) => !alle.some((f) => Math.abs(k - f.wo) < .09)).length; api.fertig({ werte: [['Verfahren', mt ? 'Magnetpulver (MT)' : 'Ultraschall (UT)'], ['Anzeigen', mk.length ? `${mk.length} angezeichnet` : 'keine']], m: [], gefunden: gef.map((f) => f.id), blind }); }
    kn(); api.info(mt ? 'Sprühen, Joch über die Naht führen, Anzeigen anzeichnen.' : 'Prüfkopf über die Schiene führen, Echo beobachten.');
    return {
      stand: () => ({ alle, X, y: y(), modus }), ab(q) { an = true; fx = q[0]; if (mt && modus === 'mark') { const k = wo(q[0]), i = mk.findIndex((v) => Math.abs(v - k) < .05); if (i >= 0) mk.splice(i, 1); else mk.push(k); Ton.klick(); } this.zug(q); }, auf: () => { an = false; },
      zug: (q) => { fx = enge(q[0], 24, 336); if (modus === 'weiss') { const i = Math.floor(wo(fx) * 40); for (let k = i - 3; k <= i + 3; k++) if (weiss[k] !== undefined) weiss[k] = Math.min(1, weiss[k] + .12); } },
      zeichne(c, dt, t, H) {
        const Y = y();
        if (mt) {
          kasten(c, -900, 0, 2200, H, verlauf(c, 0, 0, 0, H, '#5b666d', '#83919a', '#5b666d')); for (let i = 0; i < 78; i++) { c.beginPath(); c.ellipse(24 + i * 4, Y, 5, 17, 0, 0, 7); c.fillStyle = i % 2 ? '#9fadb3' : '#b8c5c9'; c.fill(); }
          weiss.forEach((v, i) => { if (v > 0) { c.globalAlpha = v * .82; kasten(c, 24 + i * 7.8, Y - 58, 8.2, 116, '#f4f5f0'); c.globalAlpha = 1; } });
          alle.forEach((f) => { const nah = Math.abs(X(f.wo) - fx) < 46, w = weiss[Math.floor(f.wo * 39.9)]; if (an && modus === 'joch' && nah && w > .4 && (f.id === 'pore' || (f.quer ? dreh === 1 : dreh === 0))) f.da = Math.min(1, f.da + dt * 1.1); if (f.da > .02) { c.globalAlpha = f.da; const x = X(f.wo); if (f.id === 'pore') [[0, 0], [5, 6], [-6, 4], [3, -7]].forEach(([a, b]) => kreis(c, x + a, Y + b, 2.2, '#111')); else if (f.quer) linie(c, [[x - 2, Y - 15], [x + 1, Y - 5], [x - 1, Y + 4], [x + 3, Y + 16]], '#111', 2.4); else linie(c, [[x - 22, Y + 17], [x - 6, Y + 18], [x + 8, Y + 16.5], [x + 24, Y + 18]], '#111', 2.4); c.globalAlpha = 1; } });
          if (modus === 'joch') { const x = fx, yy = Y; [-1, 1].forEach((s) => { const [a, b] = dreh ? [s * 52, 0] : [0, s * 52]; kasten(c, x + a - 10, yy + b - 10, 20, 20, '#2b3237', 4); linie(c, [[x + a, yy + b], [x + a * .9 + 46, yy + b * .9 - 74]], '#2b3237', 10); }); kasten(c, x + 6, yy - 104, 80, 30, '#d3582f', 8); }
          if (modus === 'weiss' && an) { kasten(c, fx - 10, Y + 74, 20, 58, '#e9ebe6', 5); }
          mk.forEach((k) => { c.beginPath(); c.arc(X(k), Y, 28, 0, 7); c.strokeStyle = F.gelb; c.lineWidth = 3; c.stroke(); });
        } else {
          kasten(c, 14, 16, 332, H * .42, '#10201c', 8); const bx = 26, by = 16 + H * .42 - 16, bw = 306; for (let i = 1; i < 6; i++) linie(c, [[bx + i * 51, 24], [bx + i * 51, by]], '#1f3d34', 1); const gr = by - 74; linie(c, [[bx, gr], [bx + bw, gr]], F.rot, 1.5, [6, 5]); text(c, 'Registriergrenze', bx + bw, gr - 9, 12, F.rot, 'right');
          const u = wo(fx), ec = [[.03, .95]]; if (an) { alle.forEach((f) => { const a = Math.exp(-Math.pow((f.wo - u) / .045, 2)); ec.push([.32 + (f.wo * 7 % 1) * .3, a * .92]); }); falsch.forEach((q) => ec.push([.5, .36 * Math.exp(-Math.pow((q - u) / .05, 2))])); ec.push([.88, .8 - .5 * Math.max(0, ...ec.slice(1).map((e) => e[1]))]); }
          const pt = []; for (let i = 0; i <= 150; i++) { const s = i / 150; let v = Math.random() * .035; ec.forEach(([a, b]) => { v += b * Math.exp(-Math.pow((s - a) / .013, 2)); }); pt.push([bx + s * bw, by - v * (H * .42 - 34)]); } linie(c, pt, '#7df0b8', 1.8);
          kasten(c, -900, Y, 2200, 26, '#a3b0b5'); kasten(c, -900, Y + 26, 2200, 36, '#6f7d84'); kasten(c, -900, Y + 62, 2200, 22, '#87959b'); kasten(c, 24, Y, 312, 84, 'rgba(255,255,255,.07)'); kasten(c, fx - 15, Y - 22, 30, 22, '#d3582f', 4); linie(c, [[fx, Y - 22], [fx + 14, Y - 50], [fx + 60, Y - 60]], '#1a2226', 4); mk.forEach((k) => { flaeche(c, [[X(k) - 7, Y - 34], [X(k) + 7, Y - 34], [X(k), Y - 24]], F.gelb); }); text(c, 'Schweißnaht, Schallfeld von oben', 180, Y + 104, 13, F.leise, 'center');
        }
      },
    };
  };

  // ---------- 13. Wareneingang ----------
  SPIELE.ware = (p, api) => {
    const T = p.teile.map((n, i) => { const ch = String(ri(410000, 799999)); return { n, prof: p.profile[i % p.profile.length], gut: 'S355J2', ch, z: { prof: p.profile[i % p.profile.length], gut: 'S355J2', ch, art: '3.1' }, f: null }; }), fehl = ri(1, 2), wer = T.map((_, i) => i).sort(() => Math.random() - .5).slice(0, fehl);
    wer.forEach((i) => { const t = T[i], a = wahl(['ch', 'gut', 'art', 'prof']); t.f = a; if (a === 'ch') { const s = t.ch.split(''), k = ri(2, 4);[s[k], s[k + 1]] = s[k] === s[k + 1] ? [s[k], String((Number(s[k]) + 3) % 10)] : [s[k + 1], s[k]]; t.ch = s.join(''); } if (a === 'gut') t.z.gut = 'S235JR'; if (a === 'art') t.z.art = '2.1'; if (a === 'prof') t.prof = t.prof.replace(/(\d+)$/, (x) => ({ 25: 20, 360: 330, 400: 360 }[t.prof.startsWith('HEB') ? 0 : x] || Number(x) - 20)); });
    api.info('Stempel am Träger gegen Bestellung und Zeugnis halten.');
    setTimeout(() => api.frage(`<div class="zettel"><b>Bestellt:</b> ${T.map((t) => `${t.n}: ${t.z.prof}`).join(', ')}<br>Alles S355J2, Abnahmeprüfzeugnis 3.1 nach EN 10204</div>`, T.map((t, i) => ({ id: `t${i}`, name: t.n, opt: [['ja', 'Annehmen', `Am Träger: ${t.prof}, ${t.gut}, Schmelze ${t.ch}<br>Zeugnis: ${t.z.prof}, ${t.z.gut}, Schmelze ${t.z.ch}, Art ${t.z.art}`], ['nein', 'Zurückschicken', 'Ersatz kommt noch heute, zwei Stunden']] })), (a) => { const m = [], rein = T.filter((t, i) => t.f && a[`t${i}`] === 'ja'), um = T.filter((t, i) => !t.f && a[`t${i}`] === 'nein').length, zur = Object.values(a).filter((v) => v === 'nein').length; if (rein.length) m.push({ id: 'zeugnis', wert: rein.map((t) => `${t.n}: ${{ ch: 'Schmelzennummer passt nicht', gut: 'Zeugnis über S235JR', art: 'nur Werksbescheinigung 2.1', prof: `${t.prof} statt ${t.z.prof}` }[t.f]}`).join(', ') }); api.fertig({ werte: [['Geprüft', `${T.length} Teile`], ['Zurückgeschickt', String(zur)]], m, std: zur * 2, um }); }, 'Lieferschein abzeichnen'), 0);
    return { stand: () => ({ T }), zeichne: (c, dt, t, H) => { kasten(c, -900, H * .6, 2200, H, '#4b4a42'); for (let i = 0; i < 4; i++) { kasten(c, 40, H * .6 - 34 - i * 32, 280, 24, F.mennige); kasten(c, 40, H * .6 - 34 - i * 32, 280, 5, F.mennigeH); } } };
  };

  window.Hand = { zeichen: { F, text, kasten, linie, kreis, flaeche, verlauf, funkenwerk }, ruck, start, Ton, SPIELE, mm, zahl, enge, rnd, ri, wahl, KRANE, KETTEN, jetzt: null };
})();
