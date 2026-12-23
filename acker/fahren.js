/* Die Handarbeit: übers Feld fahren, Drillmaschine abdrehen, Dreschwerk einstellen.
   Fahr.start(o, fertig): o = {feld, art, maschine, mittel, kultur}; fertig({anteil, doppelt}) oder fertig(null) beim Abbrechen. */
(() => {
  const Fahr = {}, D = window.D;
  const el = () => document.getElementById('spiel');
  const h = (s) => { const t = document.createElement('template'); t.innerHTML = s.trim(); return t.content.firstChild; };
  let lauf = null;

  /* ---------- Ton ---------- */
  let ac = null, motor = null;
  Fahr.ton = () => localStorage.getItem('fruchtfolge.ton') !== '0';
  const klang = () => { if (!Fahr.ton()) return null; try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) { ac = null; } return ac; };
  Fahr.pling = (f = 660, d = .12) => { const a = klang(); if (!a) return; const o = a.createOscillator(), g = a.createGain(); o.frequency.value = f; o.type = 'triangle'; g.gain.setValueAtTime(.09, a.currentTime); g.gain.exponentialRampToValueAtTime(.001, a.currentTime + d); o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + d); };
  function motorAn(tief) { const a = klang(); if (!a) return; const o = a.createOscillator(), p = a.createOscillator(), l = a.createBiquadFilter(), g = a.createGain(); o.type = 'sawtooth'; p.type = 'square'; o.frequency.value = tief; p.frequency.value = tief / 2; l.type = 'lowpass'; l.frequency.value = 210; g.gain.value = 0; o.connect(l); p.connect(l); l.connect(g).connect(a.destination); o.start(); p.start(); motor = { o, p, g, tief }; }
  const motorGas = (v) => { if (!motor || !ac) return; const t = ac.currentTime; motor.g.gain.setTargetAtTime(.022 + v * .028, t, .12); motor.o.frequency.setTargetAtTime(motor.tief * (1 + v * .55), t, .15); motor.p.frequency.setTargetAtTime(motor.tief / 2 * (1 + v * .55), t, .15); };
  const motorAus = () => { if (motor) { try { motor.g.gain.setTargetAtTime(0, ac.currentTime, .05); motor.o.stop(ac.currentTime + .3); motor.p.stop(ac.currentTime + .3); } catch (e) { /* schon aus */ } motor = null; } };

  /* ---------- Übers Feld fahren ---------- */
  const NACH = { pflug: { z: 'pflug' }, grubber: { z: 'grub' }, bett: { z: 'bett' }, tief: { z: 'grub' }, saat: { z: 'bett', art: 'weizen', b: 1, dichte: 1 }, ernte: { z: 'stoppel' } };
  Fahr.start = (o, fertig) => {
    const box = el(); box.hidden = false; box.innerHTML = '';
    const M = o.maschine, art = o.art, dreschen = art === 'ernte', zaehlt = ['saat', 'streuer', 'spritze'].includes(art), s = W.stamm(o.feld), K = W.kult(o.feld);
    const kopf = h(`<div class="fahrkopf"><div><b>${o.titel}</b><small>${s.name}</small></div><div class="stand"><b id="fz">0 %</b><small id="fd">${zaehlt ? 'doppelt 0 %' : dreschen ? 'Tank leer' : 'bearbeitet'}</small></div></div>`);
    const c = document.createElement('canvas'), fuss = h('<div class="fahrfuss"></div>');
    const heben = zaehlt && !W.hat('teil') ? h('<button class="knopf" id="heben">Gerät ausheben</button>') : null, ende = h('<button class="knopf blau" id="fahrende">Fertig</button>');
    if (heben) fuss.append(heben); fuss.append(ende); box.append(kopf, c, fuss);
    let x, bw, bh, form, boden, bx, nach, gitter, zuletzt, gesamt, gz, gs, vorige = null, wagen = null, da = 0, dop = 0, an = true, t = 0, zeit = 0, tank = 0, geladen = 0, ziel = null, tot = false, bahnen = null, vMax, abl = 0;
    const P = { x: 0, y: 0, a: -Math.PI / 2, v: 0 }, teile = [], voegel = [], hasen = [];
    const breite0 = M.px;
    let br = breite0;
    function bauen() {
      bw = c.clientWidth; bh = c.clientHeight; x = B.leinwand(c);
      const p0 = s.form[0], p1 = s.form[1], w = -Math.PI / 2 - Math.atan2(p1[1] - p0[1], p1[0] - p0[0]), cs = Math.cos(w), sn = Math.sin(w);
      form = s.form.map(([a, b]) => [a * cs - b * sn, a * sn + b * cs]);
      const xs = form.map((p) => p[0]), ys = form.map((p) => p[1]), mx = Math.min(...xs), my = Math.min(...ys), fw = Math.max(...xs) - mx, fh = Math.max(...ys) - my;
      const rx = 30, ro = 34, ru = dreschen ? 58 : 40, qx = (bw - 2 * rx) / fw, qy = (bh - ro - ru) / fh; // Seiten leicht strecken, damit das Handy ausgefüllt ist
      const q = Math.min(qx, qy), sx = Math.min(qx, q * 1.6), sy = Math.min(qy, q * 1.6);
      form = form.map(([a, b]) => [(a - mx) * sx + (bw - fw * sx) / 2, (b - my) * sy + ro + (bh - ro - ru - fh * sy) / 2]);
      br = breite0 * Math.max(.85, Math.min(1.25, bw / 390)); vMax = 150 + Math.min(70, W.ps() * .35) + (dreschen ? -45 : 0);
      const d = c.width / bw, neu = () => { const k = document.createElement('canvas'); k.width = c.width; k.height = c.height; const y = k.getContext('2d'); y.setTransform(d, 0, 0, d, 0, 0); return [k, y]; };
      const L = B.look(o.feld), L2 = { ...L, bild: {}, unkraut: 0, lager: 0, tot: 0, ...(NACH[art] || {}) };
      if (NACH[art]) { L2.grundZ = L2.z; if (art !== 'saat') { L2.art = null; L2.dichte = 0; } }
      if (dreschen) L2.vor = o.feld.k.art;
      if (!NACH[art]) Object.assign(L2, { ...L, unkraut: L.unkraut * (art === 'striegel' ? .5 : 1) });
      const [vk, vx] = neu(), [nk, nx] = neu(); nach = nk;
      B.acker(vx, bw, bh, L, 1); B.acker(nx, bw, bh, L2, 1);
      const r = B.rng(3);
      if (art === 'streuer') { nx.fillStyle = o.mittel === 'kalk' ? 'rgba(255,255,255,.55)' : 'rgba(255,255,255,.95)'; if (o.mittel === 'kalk') nx.fillRect(0, 0, bw, bh); for (let i = 0; i < bw * bh / 60; i++) nx.fillRect(r() * bw, r() * bh, 1.7, 1.7); }
      if (art === 'spritze') { nx.fillStyle = 'rgba(28,66,74,.3)'; nx.fillRect(0, 0, bw, bh); nx.fillStyle = 'rgba(220,245,255,.55)'; for (let i = 0; i < bw * bh / 130; i++) nx.fillRect(r() * bw, r() * bh, 1.4, 1.4); }
      if (art === 'walze' || art === 'striegel') { nx.fillStyle = art === 'walze' ? 'rgba(255,240,210,.2)' : 'rgba(60,35,15,.18)'; nx.fillRect(0, 0, bw, bh); nx.strokeStyle = 'rgba(40,25,10,.22)'; for (let i = 0; i < bw; i += 5) { nx.beginPath(); nx.moveTo(i, 0); nx.lineTo(i, bh); nx.stroke(); } }
      [boden, bx] = neu();
      const m = W.monat(), wiese = m > 9 || m < 3 ? '#93a56d' : '#7fae54'; bx.fillStyle = wiese; bx.fillRect(0, 0, bw, bh);
      for (let i = 0; i < bw * bh / 90; i++) { bx.fillStyle = r() < .5 ? B.mix(wiese, '#ffffff', .12) : B.mix(wiese, '#2e4a22', .16); bx.fillRect(r() * bw, r() * bh, 1.4, 2 + r() * 4); }
      const pfad = () => { bx.beginPath(); form.forEach(([a, b], i) => (i ? bx.lineTo(a, b) : bx.moveTo(a, b))); bx.closePath(); };
      bx.save(); pfad(); bx.lineJoin = 'round'; bx.strokeStyle = B.mix(wiese, '#2f4a24', .45); bx.lineWidth = 8; bx.stroke(); pfad(); bx.clip(); bx.setTransform(1, 0, 0, 1, 0, 0); bx.drawImage(vk, 0, 0); bx.restore();
      gz = 5; gs = Math.ceil(bw / gz); const zl = Math.ceil(bh / gz); gitter = new Int8Array(gs * zl).fill(-1); zuletzt = new Float32Array(gs * zl).fill(-9); gesamt = 0;
      for (let j = 0; j < zl; j++) for (let i = 0; i < gs; i++) if (B.innen(form, (i + .5) * gz, (j + .5) * gz)) { gitter[j * gs + i] = 0; gesamt++; }
      da = dop = 0; vorige = null; tank = 0; geladen = 0;
      const fx = form.map((p) => p[0]), fy = form.map((p) => p[1]), li = Math.min(...fx); P.x = Math.max(16, li + br / 2); P.y = Math.min(bh - 24, Math.max(...fy) + (dreschen ? 44 : 30)); P.a = -Math.PI / 2; P.v = 0;
      if (dreschen && M.tank) { const e = [[bw - 40, bh - 24], [bw - 40, 22], [40, 22]].map((p) => [p, Math.min(...form.map((q2) => Math.hypot(q2[0] - p[0], q2[1] - p[1])))]).sort((a, b) => b[1] - a[1])[0][0]; wagen = { x: e[0], y: e[1] }; }
      bahnen = null; if (W.hat('lenk')) { bahnen = []; for (let a = li + br * .48; a < Math.max(...fx) + br * .4; a += br * .95) bahnen.push(a); }
      if (dreschen && o.feld.k.art !== 'raps') for (let i = 0; i < 2; i++) { const i2 = Math.floor(r() * form.length), z1 = form[i2], mitte = [form.reduce((a, p) => a + p[0], 0) / form.length, form.reduce((a, p) => a + p[1], 0) / form.length]; hasen.push({ x: z1[0] * .3 + mitte[0] * .7, y: z1[1] * .3 + mitte[1] * .7, los: 0 }); }
    }
    const kante = () => { const f = dreschen ? 40 : -30, cx = P.x + Math.cos(P.a) * f, cy = P.y + Math.sin(P.a) * f, nx2 = -Math.sin(P.a) * br / 2, ny2 = Math.cos(P.a) * br / 2; return [cx - nx2, cy - ny2, cx + nx2, cy + ny2, cx, cy]; };
    function arbeite() {
      const k = kante(); if (!vorige) { vorige = k; return; }
      const zu = !an || (dreschen && M.tank && tank >= 1); if (zu) { vorige = k; return; }
      const n = Math.ceil(br / 4); let frisch = 0, inne = 0;
      for (let i = 0; i <= n; i++) { const q = i / n, a = k[0] + (k[2] - k[0]) * q, b = k[1] + (k[3] - k[1]) * q; if (a < 0 || b < 0 || a >= bw || b >= bh) continue; const j = Math.floor(b / gz) * gs + Math.floor(a / gz); if (gitter[j] < 0) continue; inne++;
        if (zeit - zuletzt[j] > .9) { if (gitter[j] === 0) { gitter[j] = 1; da++; frisch++; } else if (!W.hat('teil')) { if (gitter[j] === 1) dop++; gitter[j] = 2; } } zuletzt[j] = zeit; }
      if (inne) {
        bx.save(); bx.beginPath(); form.forEach(([a, b], i) => (i ? bx.lineTo(a, b) : bx.moveTo(a, b))); bx.closePath(); bx.clip(); bx.beginPath(); bx.moveTo(vorige[0], vorige[1]); bx.lineTo(vorige[2], vorige[3]); bx.lineTo(k[2], k[3]); bx.lineTo(k[0], k[1]); bx.closePath(); bx.lineWidth = 1.2; bx.clip(); bx.setTransform(1, 0, 0, 1, 0, 0); bx.drawImage(nach, 0, 0); bx.restore();
        if (dreschen && M.tank) tank = Math.min(1, tank + frisch / gesamt / M.tank);
        if (Math.random() < .5 && !['streuer', 'spritze'].includes(art) && teile.length < 70) { const q = Math.random(), staub = dreschen ? '#e7d6a0' : o.feld.ober > 70 ? null : '#c9ae86'; const hx = dreschen ? P.x - Math.cos(P.a) * 40 : k[0] + (k[2] - k[0]) * q, hy = dreschen ? P.y - Math.sin(P.a) * 40 : k[1] + (k[3] - k[1]) * q; if (staub) teile.push({ x: hx, y: hy, vx: (Math.random() - .5) * 16, vy: (Math.random() - .5) * 16 - 5, l: 1, f: staub, g: 3 + Math.random() * 5 }); }
        if (art === 'pflug' && voegel.length < 7 && Math.random() < .01) voegel.push({ x: Math.random() * bw, y: -12, zx: k[4], zy: k[5], z: 0, w: Math.random() * 6 });
      }
      vorige = k;
    }
    function schritt(dt) {
      zeit += dt; t += dt; let gas = 0;
      if (ziel) {
        const dx = ziel.x - P.x, dy = ziel.y - P.y, dist = Math.hypot(dx, dy); let w = Math.atan2(dy, dx);
        if (bahnen) { const quer = Math.abs(Math.cos(P.a)); const bn = bahnen.reduce((a, b) => (Math.abs(b - ziel.x) < Math.abs(a - ziel.x) ? b : a)); if (Math.abs(dy) > 46 && (quer < .75 || Math.abs(dy) > Math.abs(dx))) w = Math.atan2(Math.sign(dy) * 48, bn - P.x); }
        let diff = Math.atan2(Math.sin(w - P.a), Math.cos(w - P.a));
        if (dist > 20) { gas = Math.min(1, (dist - 12) / 60) * (1 - .55 * Math.min(1, Math.abs(diff) / 2)); P.a += Math.max(-4.6 * dt, Math.min(4.6 * dt, diff)) * Math.min(1, .35 + P.v / vMax); }
      }
      const vz = gas * vMax * (dreschen && tank >= 1 ? 1.15 : 1); P.v += (vz - P.v) * Math.min(1, dt * 6);
      const n = Math.max(1, Math.ceil(P.v * dt / 3)); for (let i = 0; i < n; i++) { P.x = Math.max(8, Math.min(bw - 8, P.x + Math.cos(P.a) * P.v * dt / n)); P.y = Math.max(8, Math.min(bh - 8, P.y + Math.sin(P.a) * P.v * dt / n)); arbeite(); }
      motorGas(P.v / vMax);
      if (wagen && tank > 0 && Math.hypot(P.x - wagen.x, P.y - wagen.y) < 72 && P.v < 70) { const q = Math.min(tank, dt * .8); tank -= q; geladen += q * M.tank; abl = .25; if (tank <= 0) Fahr.pling(520); } else abl = Math.max(0, abl - dt);
      for (const p of teile) { p.x += p.vx * dt; p.y += p.vy * dt; p.l -= dt * 1.5; p.g += dt * 7; } while (teile.length && teile[0].l <= 0) teile.shift();
      const k = vorige || kante();
      for (const v of voegel) { v.w += dt * (v.z ? 0 : 14); if (!v.z) { const dx = v.zx - v.x, dy = v.zy - v.y, d = Math.hypot(dx, dy); if (d < 5) { v.z = 1 + Math.random() * 3; } else { v.x += dx / d * 95 * dt; v.y += dy / d * 95 * dt; v.r = Math.atan2(dy, dx); } } else { v.z -= dt; if (v.z <= 0 || Math.hypot(P.x - v.x, P.y - v.y) < 42) { v.z = 0; v.zx = k[4] + (Math.random() - .5) * 90; v.zy = k[5] + (Math.random() - .5) * 90; } } }
      for (const q of hasen) { if (!q.los && Math.hypot(P.x + Math.cos(P.a) * 40 - q.x, P.y + Math.sin(P.a) * 40 - q.y) < 46) { q.los = 1; q.r = Math.atan2(q.y - P.y, q.x - P.x) + (Math.random() - .5); } if (q.los) { q.r += (Math.random() - .5) * dt * 7; q.x += Math.cos(q.r) * 210 * dt; q.y += Math.sin(q.r) * 210 * dt; q.los += dt; } }
    }
    function male() {
      const d = c.width / bw; x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(boden, 0, 0); x.setTransform(d, 0, 0, d, 0, 0);
      if (bahnen) { x.strokeStyle = 'rgba(255,255,255,.4)'; x.lineWidth = 1; x.setLineDash([6, 8]); for (const a of bahnen) { x.beginPath(); x.moveTo(a, 0); x.lineTo(a, bh); x.stroke(); } x.setLineDash([]); }
      if (wagen) { x.save(); x.translate(wagen.x, wagen.y); if (wagen.x < bw / 2) x.rotate(Math.PI); B.wagen(x, geladen, '#e8bf55'); x.restore(); if (abl > 0) { x.strokeStyle = '#efc95c'; x.lineWidth = 4; x.setLineDash([5, 4]); x.lineDashOffset = -zeit * 60; x.beginPath(); x.moveTo(P.x, P.y); x.quadraticCurveTo((P.x + wagen.x) / 2, Math.min(P.y, wagen.y) - 18, wagen.x, wagen.y); x.stroke(); x.setLineDash([]); } }
      for (const q of hasen) if (q.los && q.los < 5) { x.save(); x.translate(q.x, q.y); x.rotate(q.r); const hu = Math.sin(q.los * 22) * 2; x.fillStyle = '#8a6540'; x.beginPath(); x.ellipse(0, 0, 8 + hu, 4.4, 0, 0, 7); x.fill(); x.beginPath(); x.arc(8 + hu, 0, 3.2, 0, 7); x.fill(); x.fillRect(1 + hu, -3.4, 7, 1.8); x.fillRect(1 + hu, 1.6, 7, 1.8); x.fillStyle = '#fff'; x.beginPath(); x.arc(-8 - hu, 0, 1.9, 0, 7); x.fill(); x.restore(); }
      x.save(); x.translate(P.x, P.y); x.rotate(P.a);
      if (dreschen) B.drescher(x, br, P.v > 8 ? t : 0, tank, br > 60 ? 1.1 : 1); else { x.save(); x.translate(-30, 0); x.globalAlpha = an ? 1 : .75; B.geraet(x, art === 'saat' ? M.art : art, br, an && P.v > 8, P.v > 8 ? t : 0); x.restore(); B.traktor(x, W.ps()); }
      x.restore();
      for (const p of teile) { x.globalAlpha = Math.max(0, p.l * .5); x.fillStyle = p.f; x.beginPath(); x.arc(p.x, p.y, p.g, 0, 7); x.fill(); } x.globalAlpha = 1;
      for (const v of voegel) { x.save(); x.translate(v.x, v.y); x.rotate(v.r || 0); x.fillStyle = '#fff'; const fl = v.z ? 1.6 : 4 + Math.sin(v.w) * 4; x.beginPath(); x.ellipse(0, 0, 4.6, 1.9, 0, 0, 7); x.fill(); x.fillStyle = '#cdd6da'; x.beginPath(); x.ellipse(-.5, 0, 1.8, fl + 1, 0, 0, 7); x.fill(); x.restore(); }
      if (ziel) { x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 2; x.beginPath(); x.arc(ziel.x, ziel.y, 17, 0, 7); x.stroke(); }
    }
    let letzt = 0, pause = false;
    function anzeige() { const p = da / gesamt * 100; box.querySelector('#fz').textContent = `${Math.floor(p + .001)} %`; box.querySelector('#fd').textContent = zaehlt ? (W.hat('teil') ? 'Teilbreiten an' : `doppelt ${Math.round(dop / gesamt * 100)} %`) : dreschen ? (M.tank ? (tank >= 1 ? 'Tank voll' : `Tank ${Math.round(tank * 100)} %`) : '') : 'bearbeitet'; box.querySelector('#fd').classList.toggle('voll', tank >= 1); }
    function bild(jetzt) { if (tot) return; requestAnimationFrame(bild); const dt = Math.min(.05, (jetzt - letzt) / 1000 || .016); letzt = jetzt; if (pause) return; schritt(dt); male(); anzeige(); if (da / gesamt > .994) schluss(); }
    function schluss(ab) { if (tot) return; tot = true; motorAus(); lauf = null; ro2.disconnect(); if (!ab) Fahr.pling(780, .25); box.hidden = true; box.innerHTML = ''; fertig(ab || da / gesamt < .03 ? null : { anteil: Math.min(1, da / gesamt * 1.006), doppelt: Math.max(0, dop / gesamt - .06) }); }
    const wo = (e) => { const r = c.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    c.addEventListener('pointerdown', (e) => { try { c.setPointerCapture(e.pointerId); } catch (f) { /* egal */ } ziel = wo(e); if (!motor) motorAn(dreschen ? 46 : 58); });
    c.addEventListener('pointermove', (e) => { if (ziel) ziel = wo(e); });
    for (const n of ['pointerup', 'pointercancel']) c.addEventListener(n, () => { ziel = null; });
    if (heben) heben.addEventListener('click', () => { an = !an; heben.textContent = an ? 'Gerät ausheben' : 'Gerät absenken'; heben.classList.toggle('an', !an); });
    ende.addEventListener('click', () => { const p = da / gesamt; if (p > .03 && p < .9 && !ende.dataset.sicher) { ende.dataset.sicher = 1; ende.textContent = 'So lassen'; setTimeout(() => { if (!tot) { delete ende.dataset.sicher; ende.textContent = 'Fertig'; } }, 3000); return; } schluss(); });
    const ro2 = new ResizeObserver(() => { if (c.clientWidth && (Math.abs(c.clientWidth - bw) > 2 || Math.abs(c.clientHeight - bh) > 2) && da < gesamt * .02) bauen(); });
    bauen(); ro2.observe(c); requestAnimationFrame((z) => { letzt = z; bild(z); });
    lauf = { ab: () => schluss(true), pause: (p) => { pause = p; ziel = null; if (p) motorAus(); }, P, form: () => form, stand: () => ({ da: da / gesamt, dop: dop / gesamt, tank, br, bw, bh, wagen }), ziel: (z) => { ziel = z; }, schritt };
    Fahr.lauf = lauf;
  };
  Fahr.zurueck = () => { if (lauf) { lauf.ab(); return true; } return false; };
  Fahr.pause = (p) => lauf && lauf.pause(p);

  /* ---------- Abdrehprobe ---------- */
  const regler = Fahr.regler = (id, name, min, max, wert, schritt, einheit, n = 0) => `<div class="regler"><label for="${id}">${name}</label><output id="${id}o">${W.zahl(wert, n)} ${einheit}</output><button type="button" data-r="${id}" data-d="-1" aria-label="${name} weniger">−</button><input type="range" id="${id}" min="${min}" max="${max}" step="${schritt}" value="${wert}" data-n="${n}" data-e="${einheit}"><button type="button" data-r="${id}" data-d="1" aria-label="${name} mehr">+</button></div>`;
  Fahr.reglerAn = (box, fn) => {
    box.addEventListener('input', (e) => { const i = e.target; if (i.type !== 'range') return; box.querySelector(`#${i.id}o`).textContent = `${W.zahl(+i.value, +i.dataset.n)} ${i.dataset.e}`; fn && fn(i.id, +i.value); });
    let wdh; const los = (b) => { const i = box.querySelector(`#${b.dataset.r}`); i.value = +i.value + b.dataset.d * i.step; i.dispatchEvent(new Event('input', { bubbles: true })); };
    box.addEventListener('pointerdown', (e) => { const b = e.target.closest('[data-r]'); if (!b) return; los(b); clearInterval(wdh); let n = 0; wdh = setInterval(() => { if (++n > 4) los(b); }, 70); });
    for (const n of ['pointerup', 'pointerleave', 'pointercancel']) box.addEventListener(n, () => clearInterval(wdh));
    box.addEventListener('keydown', (e) => { const b = e.target.closest('[data-r]'); if (b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); los(b); } });
  };
  /* Skala 45 trifft bei durchschnittlichem Saatgut die übliche Menge */
  Fahr.jeSkala = (art) => { const K = D.KULTUR[art], s = W.S.sack[art]; return K.koerner * K.tkm / K.keim / 45 * s.fluss; };
  Fahr.abdrehen = (o, fertig) => {
    const box = el(), K = D.KULTUR[o.kultur], s = W.S.sack[o.kultur], RUND = 8; box.hidden = false; const mm = o.kultur === 'raps' || o.kultur === 'senf' ? 1 : 0;
    box.innerHTML = `<div class="fahrkopf"><button class="zurueck" id="abz" aria-label="Zurück"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><div><b>Drillmaschine abdrehen</b><small>${K.kurz || K.name}: TKM ${W.zahl(s.tkm, mm)} g, Keimfähigkeit ${s.keim} %</small></div></div><canvas id="abc"></canvas><div class="einstell">${regler('skala', 'Skala', 2, 100, 20, 1, '')}${regler('tiefe', 'Ablagetiefe', 1, 10, 3, .5, 'cm', 1)}<div class="reihe"><button class="knopf" id="leeren">Schale leeren</button><button class="knopf blau" id="abl">Losfahren</button></div></div>`;
    const c = box.querySelector('#abc'); let w, hh, x, dreh = 0, gramm = 0, letzt = null, voll = 0, tot = false; const korn = [];
    const skala = () => +box.querySelector('#skala').value, gross = () => { w = c.clientWidth; hh = c.clientHeight; x = B.leinwand(c); };
    const kx = () => w * .74, ky = () => hh * .42, R = () => Math.min(w * .18, hh * .26);
    Fahr.reglerAn(box, (id) => { if (id === 'skala' && gramm) { gramm = 0; dreh = 0; voll = 0; } });
    const dr = (e) => { const r = c.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - ky(), e.clientX - r.left - kx()); };
    c.addEventListener('pointerdown', (e) => { letzt = dr(e); try { c.setPointerCapture(e.pointerId); } catch (f) { /* egal */ } });
    c.addEventListener('pointermove', (e) => { if (letzt === null) return; const a = dr(e), d = Math.atan2(Math.sin(a - letzt), Math.cos(a - letzt)); letzt = a; if (d <= 0 || d > 1.5 || voll) return; dreh += d; gramm = Math.min(1, dreh / (2 * Math.PI * RUND)) * skala() * Fahr.jeSkala(o.kultur) * 25; if (korn.length < 60) korn.push({ x: w * .26 + (Math.random() - .5) * w * .22, y: hh * .5, v: 0 }); if (dreh >= 2 * Math.PI * RUND) { voll = 1; Fahr.pling(720); } });
    for (const n of ['pointerup', 'pointercancel']) c.addEventListener(n, () => { letzt = null; });
    const farbe = { raps: '#3a2f2b', senf: '#e0b84a', bohne: '#b98d5c' }[o.kultur] || '#dba95a';
    const bild = () => { if (tot) return; requestAnimationFrame(bild); if (c.clientWidth !== w || c.clientHeight !== hh) gross(); x.fillStyle = '#d7e3ea'; x.fillRect(0, 0, w, hh); x.fillStyle = '#b9c7cc'; x.fillRect(0, hh * .9, w, hh);
      x.fillStyle = '#c8402f'; x.beginPath(); x.roundRect(w * .06, hh * .1, w * .4, hh * .36, 6); x.fill(); x.fillStyle = '#9b2c20'; x.fillRect(w * .06, hh * .38, w * .4, hh * .08); x.fillStyle = farbe; x.beginPath(); x.moveTo(w * .09, hh * .17); x.quadraticCurveTo(w * .26, hh * .12, w * .43, hh * .18); x.lineTo(w * .43, hh * .23); x.lineTo(w * .09, hh * .23); x.fill(); x.fillStyle = '#6d777c'; for (let i = 0; i < 7; i++) x.fillRect(w * (.09 + i * .052), hh * .46, w * .018, hh * .06);
      for (const k of korn) { k.v += .5; k.y += k.v; x.fillStyle = farbe; x.beginPath(); x.ellipse(k.x, k.y, 2.6, 1.8, 1, 0, 7); x.fill(); } for (let i = korn.length; i--;) if (korn[i].y > hh * .74) korn.splice(i, 1);
      x.fillStyle = farbe; const f = Math.min(1, dreh / (2 * Math.PI * RUND)); if (f > 0) { x.beginPath(); x.ellipse(w * .26, hh * .78, w * .17, hh * .02 + hh * .06 * f, 0, Math.PI, 2 * Math.PI); x.fill(); } x.fillStyle = '#8c979c'; x.beginPath(); x.moveTo(w * .06, hh * .74); x.lineTo(w * .46, hh * .74); x.lineTo(w * .43, hh * .83); x.lineTo(w * .09, hh * .83); x.fill(); x.fillStyle = '#12395b'; x.beginPath(); x.roundRect(w * .1, hh * .83, w * .32, hh * .13, 5); x.fill(); x.fillStyle = '#c8f0d0'; x.font = `700 ${Math.round(Math.min(24, hh * .085))}px "Zilla Slab",serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(`${W.zahl(gramm, gramm < 200 ? 1 : 0)} g`, w * .26, hh * .9);
      const r = R(), a = dreh; x.strokeStyle = '#46535a'; x.lineWidth = 7; x.beginPath(); x.arc(kx(), ky(), r, 0, 7); x.stroke(); x.lineWidth = 9; x.lineCap = 'round'; x.beginPath(); x.moveTo(kx(), ky()); x.lineTo(kx() + Math.cos(a) * r, ky() + Math.sin(a) * r); x.stroke(); x.fillStyle = '#f2c500'; x.beginPath(); x.arc(kx() + Math.cos(a) * r, ky() + Math.sin(a) * r, 16, 0, 7); x.fill(); x.fillStyle = '#46535a'; x.beginPath(); x.arc(kx(), ky(), 11, 0, 7); x.fill();
      x.fillStyle = '#12395b'; x.font = '700 16px "Zilla Slab",serif'; x.fillText(voll ? '1/40 Hektar voll' : `${Math.floor(dreh / 2 / Math.PI)} von ${RUND} Umdrehungen`, kx(), hh * .85); x.textBaseline = 'alphabetic'; x.textAlign = 'left'; };
    const zu = () => { tot = true; box.hidden = true; box.innerHTML = ''; lauf = null; };
    box.querySelector('#leeren').onclick = () => { gramm = dreh = voll = 0; };
    box.querySelector('#abz').onclick = () => { zu(); fertig(null); };
    box.querySelector('#abl').onclick = () => { const kg = skala() * Fahr.jeSkala(o.kultur), t = +box.querySelector('#tiefe').value; zu(); fertig({ kgha: kg, tiefe: t }); };
    lauf = { ab: () => { zu(); fertig(null); }, pause() {} }; bild();
  };

  /* ---------- Dreschwerk ---------- */
  Fahr.dreschwerk = (f, fertig) => {
    const box = el(), K = W.kult(f), start = W.S.dru?.[f.k.art] || [24, 16, 60]; box.hidden = false;
    box.innerHTML = `<div class="fahrkopf"><button class="zurueck" id="abz" aria-label="Zurück"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><div><b>Dreschwerk einstellen</b><small>${K.name}</small></div></div><canvas id="drc"></canvas><div class="einstell"><div id="drw" class="messung">Noch keine Probe gedroschen.</div>${regler('tro', 'Trommel', 8, 38, start[0], .5, 'm/s', 1)}${regler('kor', 'Korbspalt', 4, 36, start[1], 1, 'mm')}${regler('win', 'Wind', 20, 100, start[2], 2, '%')}<div class="reihe"><button class="knopf" id="probe">Probe dreschen</button><button class="knopf blau" id="abl">Losfahren</button></div></div>`;
    const c = box.querySelector('#drc'); let v = null, n = 0; const wert = () => ['tro', 'kor', 'win'].map((i) => +box.querySelector(`#${i}`).value);
    const korn = { raps: ['#3a2f2b', 2.6, 2.6], bohne: ['#b98d5c', 8, 6], mais: ['#eeb52f', 7, 6] }[f.k.art] || ['#d99f49', 5.4, 2.7];
    const male = () => { const w = c.clientWidth, h2 = c.clientHeight, x = B.leinwand(c), r = B.rng(n * 7 + 2); x.fillStyle = '#d7e3ea'; x.fillRect(0, 0, w, h2);
      const schale = (a, b, t, fn) => { x.fillStyle = '#8c979c'; x.beginPath(); x.roundRect(a, h2 * .1, b, h2 * .72, 12); x.fill(); x.fillStyle = '#f0f3f2'; x.beginPath(); x.roundRect(a + 6, h2 * .1 + 6, b - 12, h2 * .72 - 12, 8); x.fill(); x.save(); x.clip(); fn(a + b / 2, h2 * .46, b * .44, h2 * .3); x.restore(); x.fillStyle = '#12395b'; x.font = '700 15px "Zilla Slab",serif'; x.textAlign = 'center'; x.fillText(t, a + b / 2, h2 * .94); x.textAlign = 'left'; };
      const K1 = (px, py, f2) => { x.save(); x.translate(px, py); x.rotate(r() * 6); x.fillStyle = f2 || B.mix(korn[0], '#ffffff', r() * .2); x.beginPath(); x.ellipse(0, 0, korn[1], korn[2], 0, 0, 7); x.fill(); x.restore(); };
      const wo = (cx, cy, a, b) => [cx + (r() - .5) * 2 * a, cy + (r() - .5) * 2 * b];
      schale(w * .03, w * .55, 'Korntank', (cx, cy, a, b) => { if (!v) return; const m = 420 / (korn[1] / 3); for (let i = 0; i < m; i++) { const [px, py] = wo(cx, cy, a, b); if (r() < v.bruch * 2.2) { x.fillStyle = '#fff6dd'; x.beginPath(); x.moveTo(px, py); x.lineTo(px + korn[1] * .9, py + 2); x.lineTo(px + 2, py + korn[1] * .8); x.fill(); } else K1(px, py); } for (let i = 0; i < v.besatz * 900; i++) { const [px, py] = wo(cx, cy, a, b); x.save(); x.translate(px, py); x.rotate(r() * 6); x.fillStyle = r() < .5 ? '#efe0a4' : '#c5b06c'; x.fillRect(0, 0, 6 + r() * 14, 1.8); x.restore(); } });
      schale(w * .61, w * .36, 'Hinter dem Drescher', (cx, cy, a, b) => { x.fillStyle = '#8f6843'; x.fillRect(cx - 200, cy - 200, 400, 400); if (!v) return; for (let i = 0; i < 40; i++) { const [px, py] = wo(cx, cy, a, b); x.save(); x.translate(px, py); x.rotate(r() * 6); x.fillStyle = '#dcc583'; x.fillRect(0, 0, 14 + r() * 24, 2); x.restore(); } for (let i = 0; i < v.hinten * 700; i++) K1(...wo(cx, cy, a, b)); for (let i = 0; i < v.drin * 120; i++) { const [px, py] = wo(cx, cy, a, b); x.save(); x.translate(px, py); x.rotate(r() * 6); for (let j = 0; j < 5; j++) for (const d of [-1, 1]) { x.fillStyle = '#c99233'; x.beginPath(); x.ellipse(j * 5, d * 2.4, 3.4, 2, d * .4, 0, 7); x.fill(); } x.restore(); } }); };
    Fahr.reglerAn(box); const ro = new ResizeObserver(male); ro.observe(c);
    const zu = () => { ro.disconnect(); (W.S.dru ||= {})[f.k.art] = wert(); box.hidden = true; box.innerHTML = ''; lauf = null; };
    box.querySelector('#probe').onclick = () => { v = W.dreschen(f, wert()); n++; Fahr.pling(300, .2); W.S.std = Math.min(21, W.S.std + 1 / 6); const z = (a) => W.zahl(a * 100, 1); box.querySelector('#drw').innerHTML = `<span>Bruchkorn <b>${z(v.bruch)} %</b></span><span>Besatz <b>${z(v.besatz)} %</b></span><span>in den Ähren <b>${z(v.drin)} %</b></span><span>am Boden <b>${z(v.hinten)} %</b></span>`; male(); };
    box.querySelector('#abz').onclick = () => { zu(); fertig(null); }; box.querySelector('#abl').onclick = () => { const e = wert(); zu(); fertig(e); };
    lauf = { ab: () => { zu(); fertig(null); }, pause() {} };
  };
  window.Fahr = Fahr;
})();
