/* Rahmen für alle Handgriffe: Leinwand, Finger, Knöpfe, Geräusche, Zeichenhilfen.
   Übernommen aus tischlerei/hand.js, mit eigenen Farben und Klängen.
   Hand.start(name, p, fertig) öffnet einen Handgriff im Blatt #spiel. fertig(erg) bekommt
   { werte: [[Name, Wert]], m: [{ id, wert }], ... } oder null, wenn abgebrochen wurde.
   m sind Mängel, die dabei entstanden sind. Der Handgriff verrät sie nicht.
   g ist die Güte von 0 bis 1, sie zählt im Duell. Jeder Handgriff hat schluss(): fertig, so wie es gerade ist.
   Gezeichnet wird in 360 Einheiten Breite, die Höhe H ist mindestens 400. */
(() => {
  const enge = (x, a, b) => Math.max(a, Math.min(b, x));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const ri = (a, b) => Math.floor(rnd(a, b + 1));
  const wahl = (l) => l[Math.floor(Math.random() * l.length)];
  const misch = (l) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const k = ri(0, i); [a[i], a[k]] = [a[k], a[i]]; } return a; };
  const zahl = (x, n = 1) => x.toFixed(n).replace('.', ',').replace(/^-/, '−');
  const mm = (x, n = 1) => `${Math.abs(x) < 0.5 / 10 ** n ? '±' : x > 0 ? '+' : '−'}${zahl(Math.abs(x), n)} mm`;

  // ---------- Geräusche ----------
  let ac = null;
  let brumm = null;
  const stumm = () => window.Betrieb && Betrieb.G && Betrieb.G.stumm;
  function kontext() {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
    return ac;
  }
  function ton(f, d, typ = 'triangle', v = 0.06, nach = 0, ziel) {
    if (stumm()) return;
    try {
      kontext();
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + nach;
      o.type = typ;
      o.frequency.setValueAtTime(f, t);
      if (ziel) o.frequency.exponentialRampToValueAtTime(ziel, t + d);
      g.gain.setValueAtTime(v, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g).connect(ac.destination);
      o.start(t);
      o.stop(t + d);
    } catch (e) { /* kein Ton */ }
  }
  /** Dauergeräusch (Säge, Hobel, Fräse): rausch(Frequenz) an, rausch(0) aus. */
  function rausch(f, v = 0.05) {
    if (stumm()) f = 0;
    try {
      if (!f) {
        if (!brumm) return;
        const b = brumm;
        brumm = null;
        b.g.gain.setTargetAtTime(0, ac.currentTime, 0.03);
        setTimeout(() => b.q.stop(), 200);
        return;
      }
      kontext();
      if (!brumm) {
        const b = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = b.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        const q = ac.createBufferSource(), k = ac.createBiquadFilter(), g = ac.createGain();
        q.buffer = b;
        q.loop = true;
        k.type = 'bandpass';
        k.Q.value = 0.9;
        g.gain.value = 0;
        q.connect(k).connect(g).connect(ac.destination);
        q.start();
        brumm = { q, k, g };
      }
      brumm.k.frequency.value = f;
      brumm.g.gain.setTargetAtTime(v, ac.currentTime, 0.02);
    } catch (e) { brumm = null; }
  }
  const Ton = {
    ton,
    rausch,
    klick: () => { ton(2100, 0.03, 'square', 0.06); ton(800, 0.05, 'triangle', 0.08, 0.03); },
    raste: () => ton(1700, 0.015, 'square', 0.02),
    klopf: () => { ton(420, 0.07, 'triangle', 0.13, 0, 210); },
    /** Hammer auf Eisen: heiß dumpf, kalt hell. */
    schlag: (T, v = 1) => { const k = Math.max(0, Math.min(1, (1100 - T) / 700)); ton(240 + 900 * k, 0.09 + 0.22 * k, 'triangle', 0.17 * v, 0, 150 + 850 * k); ton(1900 + 900 * k, 0.05 + 0.3 * k, 'sine', 0.035 * v); },
    zisch: () => { rausch(3200, 0.12); setTimeout(() => rausch(0), 900); },
    hell: () => ton(1350, 0.12, 'sine', 0.11, 0, 1200),
    dumpf: () => ton(190, 0.13, 'triangle', 0.2, 0, 110),
    krach: () => { ton(130, 0.3, 'sawtooth', 0.09, 0, 50); ton(320, 0.12, 'square', 0.05, 0.03, 90); },
    klong: () => ton(330, 0.25, 'triangle', 0.13, 0, 165),
    nein: () => ton(190, 0.2, 'square', 0.05, 0, 120),
    kasse: () => { ton(1250, 0.09, 'sine', 0.08); ton(1870, 0.28, 'sine', 0.08, 0.09); },
    fertig: () => [523, 659, 784].forEach((f, i) => ton(f, 0.22, 'triangle', 0.08, i * 0.1)),
  };
  const ruck = (ms) => { if (navigator.vibrate) navigator.vibrate(ms); };

  // ---------- Zeichenhilfen ----------
  const F = {
    nacht: '#1b2036', tafel: '#2b3354', linie: '#4d5784', hell: '#f2effa', leise: '#aeb5d6', lime: '#c9f24b', rot: '#ff7a6b',
    kreide: '#dfe4f5', stein: '#59618a', steinD: '#3a4167', eisen: '#687080', stahl: '#ced4da', holz: '#a5714a', holzD: '#7a4e33', dunkel: '#12162a',
  };
  const SCHRIFT = 'Grenze,Georgia,serif';
  function text(c, s, x, y, g = 15, f = F.hell, wo = 'left', dick) {
    c.font = `${dick ? 700 : 500} ${g}px ${SCHRIFT}`;
    c.fillStyle = f;
    c.textAlign = wo;
    c.textBaseline = 'middle';
    c.fillText(s, x, y);
  }
  function kasten(c, x, y, w, h, f, r = 0) {
    c.fillStyle = f;
    if (r) { c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); } else c.fillRect(x, y, w, h);
  }
  function pfad(c, p) { c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); }
  function linie(c, p, f, b = 2, strich) {
    pfad(c, p);
    c.strokeStyle = f;
    c.lineWidth = b;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.setLineDash(strich || []);
    c.stroke();
    c.setLineDash([]);
  }
  const kreis = (c, x, y, r, f) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = f; c.fill(); };
  const flaeche = (c, p, f) => { pfad(c, p); c.closePath(); c.fillStyle = f; c.fill(); };
  function verlauf(c, x0, y0, x1, y1, ...f) {
    const g = c.createLinearGradient(x0, y0, x1, y1);
    f.forEach((q, i) => g.addColorStop(i / (f.length - 1), q));
    return g;
  }
  /** Schild mit einem oder mehreren Messwerten am unteren oder oberen Rand. */
  function anzeige(c, y, paare) {
    kasten(c, 8, y, 344, 46, F.nacht, 8);
    const b = 344 / paare.length;
    paare.forEach(([n, w], i) => {
      text(c, n, 20 + i * b, y + 14, 12.5, F.leise);
      text(c, w, 20 + i * b, y + 32, 17, F.hell, 'left', 1);
    });
  }
  /** Wasserwaage, v = Abweichung, bei |v| = voll steht die Blase am Rand. */
  function libelle(c, x, y, b, v, voll, senkrecht) {
    c.save();
    c.translate(x, y);
    if (senkrecht) c.rotate(Math.PI / 2);
    kasten(c, -b / 2, -11, b, 22, F.lime, 5);
    kasten(c, -26, -7, 52, 14, '#c5e86c', 7);
    kreis(c, enge(v / voll, -1, 1) * 17, 0, 5.5, '#f7ffd8');
    linie(c, [[-8, -7], [-8, 7]], '#33401a', 1.5);
    linie(c, [[8, -7], [8, 7]], '#33401a', 1.5);
    c.restore();
  }
  /** Staub und Brocken. */
  function staub() {
    const l = [];
    return {
      neu(x, y, n, f = '#cbbfae', k = 1) { for (let i = 0; i < n && l.length < 140; i++) l.push([x + rnd(-8, 8), y + rnd(-6, 6), rnd(-70, 70) * k, rnd(-130, 10) * k, rnd(0.3, 0.8), rnd(1.5, 4.5), f]); },
      mal(c, dt) {
        for (let i = l.length - 1; i >= 0; i--) {
          const s = l[i];
          s[4] -= dt;
          if (s[4] < 0) { l.splice(i, 1); continue; }
          s[3] += 480 * dt;
          s[0] += s[2] * dt;
          s[1] += s[3] * dt;
          kasten(c, s[0], s[1], s[5], s[5], s[6]);
        }
      },
    };
  }

  // ---------- Rahmen ----------
  const SPIELE = {};
  let lauf = null;
  function start(name, p, fertig) {
    const box = document.querySelector('#spiel');
    document.querySelector('#meldung').className = '';
    box.hidden = false;
    box.innerHTML = `<div class="spielkopf"><button class="zurueck" aria-label="Abbrechen">${window.Zeichen ? Zeichen.zurueck : '‹'}</button>${p.wer ? `<span class="wer" style="background:${p.wer.farbe};color:${p.wer.schrift}">${p.wer.name}</span>` : ''}<h2>${p.titel || ''}</h2><span class="hast"></span></div><p class="spielinfo"></p><canvas></canvas><div class="spielknoepfe"></div>`;
    const cv = box.querySelector('canvas'), c = cv.getContext('2d'), info = box.querySelector('.spielinfo'), leiste = box.querySelector('.spielknoepfe');
    const ich = { name };
    let sc = 1, ox = 0, H = 480, t0 = performance.now(), finger = null, letzt = null;

    const faktor = (r) => Math.min(r.width / 360, r.height / 400);
    const mass = () => {
      const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
      if (!r.width || !r.height) return;
      cv.width = r.width * d;
      cv.height = r.height * d;
      const s = faktor(r);
      H = r.height / s;
      ox = (r.width / s - 360) / 2;
      sc = s * d;
    };
    const beob = new ResizeObserver(mass);
    const ende = (erg) => {
      if (lauf !== ich) return;
      lauf = null;
      Hand.jetzt = null;
      rausch(0);
      beob.disconnect();
      box.hidden = true;
      box.innerHTML = '';
      fertig(erg);
    };
    const api = {
      get H() { return H; },
      /** Schärfe der Klinge, 0 bis 1. */
      scharf: p.scharf === undefined ? 1 : p.scharf,
      info: (s) => { if (info.innerHTML !== s) info.innerHTML = s; },
      /** [[Text, Funktion, Klasse, haltenFunktion]]; mit haltenFunktion gilt gedrückt halten. */
      knoepfe: (l) => {
        leiste.innerHTML = l.map(([s, , k]) => `<button class="knopf ${k || 'hell'}">${s}</button>`).join('');
        [...leiste.children].forEach((b, i) => {
          const halten = l[i][3];
          if (!halten) { b.onclick = l[i][1]; return; }
          b.addEventListener('pointerdown', (ev) => { ev.preventDefault(); try { b.setPointerCapture(ev.pointerId); } catch (x) { /* egal */ } halten(true); });
          ['pointerup', 'pointercancel'].forEach((n) => b.addEventListener(n, () => halten(false)));
          b.addEventListener('contextmenu', (ev) => ev.preventDefault());
        });
      },
      /** Fragebogen vor der Arbeit. gruppen: [{ id, name, opt: [[wert, Titel, Zusatz]] }], cb bekommt { id: wert }. */
      frage: (kopf, gruppen, cb, knopf = 'Los') => {
        const d = document.createElement('div'), a = {};
        d.className = 'vorwahl';
        d.innerHTML = `${kopf ? `<div class="zettel">${kopf}</div>` : ''}${gruppen.map((g) => `<fieldset><legend>${g.name}</legend>${g.opt.map(([w, t, z]) => `<button class="wahl" data-g="${g.id}" data-w="${w}"><b>${t}</b>${z ? `<small>${z}</small>` : ''}</button>`).join('')}</fieldset>`).join('')}<button class="knopf haupt ganz" disabled>${knopf}</button>`;
        const los = d.lastElementChild;
        d.querySelectorAll('.wahl').forEach((b) => {
          b.onclick = () => {
            a[b.dataset.g] = b.dataset.w;
            d.querySelectorAll(`[data-g="${b.dataset.g}"]`).forEach((x) => x.classList.toggle('an', x === b));
            los.disabled = gruppen.some((g) => !(g.id in a));
            Ton.raste();
          };
        });
        los.onclick = () => { d.remove(); cb(a); };
        box.append(d);
      },
      fertig: (erg) => { Ton.klong(); ende({ werte: [], m: [], g: 1, ...erg }); },
    };
    const zurueck = box.querySelector('.zurueck'), uhr = box.querySelector('.hast');
    if (p.fest) zurueck.remove(); else zurueck.onclick = () => ende(null);
    let rest = p.hast || 0;
    lauf = ich;
    mass();
    beob.observe(cv);
    const s = SPIELE[name](p, api);
    ich.spiel = s;
    Hand.jetzt = ich;

    const ort = (e) => { const r = cv.getBoundingClientRect(), k = faktor(r); return [(e.clientX - r.left) / k - ox, (e.clientY - r.top) / k]; };
    cv.addEventListener('pointerdown', (e) => {
      if (finger !== null) return;
      e.preventDefault();
      finger = e.pointerId;
      try { cv.setPointerCapture(finger); } catch (x) { /* egal */ }
      letzt = ort(e);
      if (s.ab) s.ab(letzt);
    });
    cv.addEventListener('pointermove', (e) => {
      if (e.pointerId !== finger) return;
      if (!s.zug) { letzt = ort(e); return; }
      // Schnelle Finger springen weit: Zwischenpunkte vom Browser holen und lange Stücke teilen, sonst bleiben Lücken
      const l = !s.grob && e.getCoalescedEvents ? e.getCoalescedEvents() : [];
      for (const x of l.length ? l : [e]) {
        const z = ort(x), w = Math.hypot(z[0] - letzt[0], z[1] - letzt[1]), n = s.grob ? 1 : Math.max(1, Math.min(40, Math.ceil(w / 12))), a = letzt;
        for (let i = 1; i <= n && lauf === ich; i++) {
          const q = [a[0] + (z[0] - a[0]) * i / n, a[1] + (z[1] - a[1]) * i / n], d = [q[0] - letzt[0], q[1] - letzt[1]];
          letzt = q;
          s.zug(q, d);
        }
      }
    });
    const los = (e) => { if (e.pointerId !== finger) return; finger = null; if (s.auf) s.auf(letzt); };
    cv.addEventListener('pointerup', los);
    cv.addEventListener('pointercancel', los);

    /** Umrechnung für Tests: Punkt der Zeichnung in Bildschirmpunkte. */
    ich.punkt = (x, y) => { const r = cv.getBoundingClientRect(), k = faktor(r); return [r.left + (x + ox) * k, r.top + y * k]; };
    const bild = (t) => {
      if (lauf !== ich) return;
      const dt = enge((t - t0) / 1000, 0, 0.05);
      t0 = t;
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.fillStyle = F.nacht;
      c.fillRect(0, 0, cv.width, cv.height);
      c.setTransform(sc, 0, 0, sc, ox * sc, 0);
      // Gemeinheiten aus dem Duell: wackelige Bank und Zeitdruck
      if (p.wackel) c.translate(Math.sin(t / 310) * 9 + Math.sin(t / 127) * 4, Math.sin(t / 260) * 7);
      s.zeichne(c, dt, t / 1000, H);
      if (rest && !box.querySelector('.vorwahl')) {
        const alt = Math.ceil(rest);
        rest = Math.max(0, rest - dt);
        if (Math.ceil(rest) !== alt) { uhr.textContent = `${Math.ceil(rest)} s`; if (rest < 6) Ton.raste(); }
        if (!rest) s.schluss();
      }
      if (lauf === ich) requestAnimationFrame(bild);
    };
    requestAnimationFrame(bild);
  }

  window.Hand = { SPIELE, start, Ton, ruck, enge, rnd, ri, wahl, misch, zahl, mm, jetzt: null, zeichen: { F, text, kasten, pfad, linie, kreis, flaeche, verlauf, anzeige, libelle, staub } };
})();
