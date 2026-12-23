/* Handgriffe: Geräusche, Fingerhilfen und alles, was direkt im Bild passiert (Schrauben drehen, Teile abziehen und einsetzen),
   dazu Drehmoment, Steuerzeiten und Einfüllen. Die kleinen Geschicklichkeitsspiele je Teil stehen in handspiele.js. */
(() => {
  let ac = null;
  const ton = (f, d, typ = 'square', v = .05, nach = 0, ziel) => {
    if (Spiel.G && Spiel.G.stumm) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + nach; o.type = typ; o.frequency.setValueAtTime(f, t); if (ziel) o.frequency.exponentialRampToValueAtTime(ziel, t + d);
      g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d);
    } catch (e) { /* kein Ton */ }
  };
  /** Dauerrauschen (Spritzpistole, Schleifer). rausch(Frequenz) schaltet ein, rausch(0) aus. */
  let zisch = null;
  function rausch(f, v = .05) {
    if (f && Spiel.G && Spiel.G.stumm) f = 0;
    try {
      if (!f) { if (zisch) { zisch.g.gain.setTargetAtTime(0, ac.currentTime, .03); const z = zisch; zisch = null; setTimeout(() => z.q.stop(), 250); } return; }
      ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
      if (!zisch) {
        const b = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        const q = ac.createBufferSource(), k = ac.createBiquadFilter(), g = ac.createGain(); q.buffer = b; q.loop = true; k.type = 'bandpass'; k.Q.value = .7; g.gain.value = 0; q.connect(k).connect(g).connect(ac.destination); q.start(); zisch = { q, k, g };
      }
      zisch.k.frequency.value = f; zisch.g.gain.setTargetAtTime(v, ac.currentTime, .02);
    } catch (e) { zisch = null; }
  }
  const Ton = {
    rausch,
    ratsche: () => { for (let i = 0; i < 4; i++) ton(1700 - i * 60, .025, 'square', .03, i * .035); }, raste: () => ton(1900 + Math.random() * 200, .018, 'square', .035), knarz: () => ton(150 + Math.random() * 40, .06, 'sawtooth', .025),
    akku: () => ton(140, .22, 'sawtooth', .04, 0, 420), surr: () => ton(260, .11, 'sawtooth', .03, 0, 300), schlag: () => { for (let i = 0; i < 6; i++) ton(190, .04, 'square', .06, i * .045); }, hieb: () => ton(180, .035, 'square', .07),
    klick: () => { ton(2400, .03, 'square', .09); ton(900, .05, 'triangle', .09, .03); }, klong: () => ton(320, .22, 'triangle', .12, 0, 150), klack: () => { ton(520, .05, 'triangle', .13, 0, 240); ton(1300, .03, 'square', .03, .01); }, pling: () => { ton(2100, .14, 'triangle', .06); ton(2800, .1, 'sine', .04, .05); },
    plopp: () => ton(260, .09, 'sine', .14, 0, 720), tack: (v = 1) => { ton(620, .05, 'triangle', .1 * v, 0, 300); ton(1900, .03, 'square', .03 * v); }, brzz: () => { for (let i = 0; i < 6; i++) ton(90 + Math.random() * 60, .05, 'sawtooth', .07, i * .03); }, pfff: () => ton(4200, .12, 'sawtooth', .008, 0, 2600), wisch: () => ton(900 + Math.random() * 500, .03, 'sawtooth', .008),
    kasse: () => { ton(1250, .09, 'sine', .09); ton(1870, .28, 'sine', .09, .09); }, fertig: () => [523, 659, 784].forEach((f, i) => ton(f, .22, 'triangle', .08, i * .1)), sauber: () => [784, 1047].forEach((f, i) => ton(f, .14, 'triangle', .07, i * .08)), nein: () => ton(190, .2, 'square', .05, 0, 120), blubb: () => ton(220 + Math.random() * 120, .07, 'sine', .05),
  };
  const $ = (q) => document.querySelector(q), NS = 'http://www.w3.org/2000/svg';
  const enge = (x, a, b) => Math.max(a, Math.min(b, x)), brumm = (ms) => { if (navigator.vibrate) navigator.vibrate(ms); };

  /** Bild für Bild, solange das Element im Dokument hängt. fn(dt, zeit) hört bei false auf. */
  function takt(el, fn) {
    let t0 = performance.now();
    const lauf = (t) => { if (!el.isConnected) return; const dt = enge((t - t0) / 1000, 0, .05); t0 = t; if (fn(dt, t / 1000) !== false) requestAnimationFrame(lauf); };
    requestAnimationFrame(lauf);
  }
  /** Taste (oder mehrere Elemente) halten; fn(dt) je Bild, ende() beim Loslassen. */
  function halten(ziele, fn, ende) {
    let an = false, t0 = 0; const erst = [].concat(ziele)[0];
    const lauf = (t) => { if (!an) return; if (!erst.isConnected) { an = false; return; } fn(enge((t - t0) / 1000, 0, .05)); t0 = t; requestAnimationFrame(lauf); };
    const start = (e) => { e.preventDefault(); if (an) return; an = true; t0 = performance.now(); requestAnimationFrame(lauf); };
    const stop = () => { if (an) { an = false; ende(); } };
    [].concat(ziele).forEach((b) => {
      b.addEventListener('pointerdown', (e) => { try { b.setPointerCapture(e.pointerId); } catch (x) { /* egal */ } start(e); });
      b.addEventListener('pointerup', stop); b.addEventListener('pointercancel', stop); b.addEventListener('contextmenu', (e) => e.preventDefault());
      b.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') start(e); }); b.addEventListener('keyup', stop);
    });
  }
  /** Finger in Bildkoordinaten: ab(p), zug(p, d), auf(p). d ist der Weg seit dem letzten Aufruf. */
  function finger(svg, { ab, zug, auf }) {
    let id = null, l = null;
    const ort = (e) => { if (svg.feld) { const r = svg.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * svg.feld[0], (e.clientY - r.top) / r.height * svg.feld[1]]; } const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); return [q.x, q.y]; };
    svg.addEventListener('pointerdown', (e) => { if (id !== null) return; e.preventDefault(); id = e.pointerId; try { svg.setPointerCapture(id); } catch (x) { /* egal */ } l = ort(e); if (ab) ab(l); });
    svg.addEventListener('pointermove', (e) => { if (e.pointerId !== id) return; const p = ort(e), d = [p[0] - l[0], p[1] - l[1]]; l = p; if (zug) zug(p, d); });
    const weg = (e) => { if (e.pointerId !== id) return; id = null; if (auf) auf(l); };
    svg.addEventListener('pointerup', weg); svg.addEventListener('pointercancel', weg);
  }
  /** Zählt, wie weit der Finger im Kreis gemalt hat, egal wo: dreh(grad), im Uhrzeigersinn positiv. */
  function kreisen(dreh) {
    let lp = null, lh = null;
    return { ab: (p) => { lp = p; lh = null; }, zug: (p) => { const x = p[0] - lp[0], y = p[1] - lp[1]; if (Math.hypot(x, y) < 6) return; const h = Math.atan2(y, x) * 57.296; if (lh !== null) { const d = ((h - lh + 540) % 360) - 180; if (Math.abs(d) < 120) dreh(d); } lh = h; lp = p; } };
  }

  // ---------- Werkzeug im Bild ----------
  const O = '#23282b', st = `stroke="${O}" stroke-width="1.6" stroke-linejoin="round"`;
  const kopf6 = '<circle r="8.500" fill="#dfe5e7" stroke="#23282b" stroke-width="1.600"/><path d="M-3.800 -2.200L0 -4.400L3.800 -2.200V2.200L0 4.400L-3.800 2.200Z" fill="#4b5357"/>';
  const BILD = {
    ring: `<path fill-rule="evenodd" d="M0 -18a18 18 0 0 1 9 33.500L6.500 84q12 5 12 17a18 18 0 0 1 -9 14V98H-9.500V115a18 18 0 0 1 -9 -14q0 -12 12 -17L-9 15.500A18 18 0 0 1 0 -18ZM0 -10.500a10.500 10.500 0 1 0 .01 0Z" fill="url(#mStahl)" ${st}/><path d="M-2 26V78" stroke="#fff" stroke-width="2" opacity=".45"/>`,
    kreuz: `<path d="M-5.500 -78H5.500V-5.500H78V5.500H5.500V78H-5.500V5.500H-78V-5.500H-5.500Z" fill="#3a4246" ${st}/><path d="M-3 -70V-10M-70 -3H-10M10 -3H70" stroke="#fff" stroke-width="1.500" opacity=".3"/>${[0, 90, 180, 270].map((a) => `<rect x="-8.500" y="-92" width="17" height="20" rx="3" fill="url(#mStahl)" ${st} transform="rotate(${a})"/>`).join('')}<circle r="14" fill="url(#mStahl)" ${st}/><circle r="7" fill="${O}"/>`,
    ratsche: `<path d="M-6 14H6V68H-6Z" fill="url(#mStahl)" ${st}/><rect x="-9.500" y="60" width="19" height="64" rx="8" fill="#c23a2d" ${st}/><path d="M-9.500 76h19M-9.500 108h19" stroke="${O}" stroke-width="5"/><circle r="20" fill="url(#mStahl)" ${st}/><circle r="13" fill="#59646a"/><circle r="7" fill="${O}"/><path d="M8 -12l12 -8" stroke="${O}" stroke-width="6" stroke-linecap="round"/>`,
    akku: `<path d="M-8 12H8L11 30H-11Z" fill="url(#mStahl)" ${st}/><rect x="-14" y="28" width="28" height="70" rx="11" fill="#c23a2d" ${st}/><path d="M-5 44h10v26h-10z" fill="${O}"/><rect x="-17" y="94" width="34" height="34" rx="5" fill="#2a3034" ${st}/><circle r="17" fill="url(#mStahl)" ${st}/><circle r="7" fill="${O}"/>`,
    schlag: `<path d="M-13 40H13L16 112H-16Z" fill="#c23a2d" ${st}/><rect x="-21" y="106" width="42" height="26" rx="5" fill="#2a3034" ${st}/><rect x="-24" y="-20" width="48" height="66" rx="18" fill="#c23a2d" ${st}/><path d="M-14 26H14" stroke="${O}" stroke-width="5"/><circle r="15" fill="url(#mStahl)" ${st}/><circle r="8" fill="${O}"/>`,
    akkudreh: `<path d="M-7 14H7L10 46H-10Z" fill="url(#mStahl)" ${st}/><rect x="-14" y="42" width="28" height="74" rx="10" fill="#2f6f8f" ${st}/><rect x="-9" y="52" width="18" height="26" rx="3" fill="#cfe0b8" stroke="${O}" stroke-width="1.400"/><path d="M-5 72v-5M-1.500 72v-9M2 72v-12M5.500 72v-15" stroke="#33493a" stroke-width="2.200"/><path d="M-8 88h16M-8 96h16" stroke="${O}" stroke-width="3" opacity=".5"/><rect x="-17" y="112" width="34" height="30" rx="5" fill="#2a3034" ${st}/><circle r="17" fill="url(#mStahl)" ${st}/><circle r="11" fill="#59646a"/><circle r="7" fill="${O}"/>`,
  };
  const HILFE = { ring: ['Mal mit dem Finger Kreise', 'links herum löst', 'rechts herum zieht fest'], ratsche: ['Schwenk den Griff hin und her', 'zurück klickt es nur', 'zurück klickt es nur'], akku: ['Finger drauf und halten', 'Schraube für Schraube', 'Schraube für Schraube'] };
  HILFE.kreuz = HILFE.ring; HILFE.schlag = HILFE.akku; HILFE.akkudreh = ['Finger auf die Schraube und halten', '', 'er schaltet von selbst ab'];

  /** Welches Werkzeug nimmt man für diese Schrauben? */
  const werkzeug = (nm, rad) => (Spiel.hat('schlag') ? 'schlag' : Spiel.hat('akku') ? 'akku' : rad ? 'kreuz' : (nm || 0) >= 35 ? 'ratsche' : 'ring');

  /** Schrauben im Bild drehen. dir: -1 lösen, 1 anziehen. darf(i, fertige) gibt einen Einwand zurück, dann wählt der Spieler die Reihenfolge.
      rost: Nummer der festgerosteten Schraube, fest(weiter) wird dort gerufen. rest(n) meldet, wie viele noch fehlen.
      Mit art 'akkudreh' liefert wert() das eingestellte Moment, fertig(werte) bekommt die Momente aller Schrauben. */
  function schrauben({ svg, punkte, art, dir, darf, rost = -1, fest, rest, sag, wert }, fertig) {
    const n = punkte.length, da = new Set(), eb = document.createElementNS(NS, 'g'), kreis = art === 'ring' || art === 'kreuz', dreher = art === 'akkudreh', strom = art === 'akku' || art === 'schlag' || dreher, werte = []; svg.querySelectorAll('.sgr').forEach((e) => e.remove()); eb.setAttribute('class', 'sgr');
    const soll = strom ? 1 : kreis ? [0, 500, 400, 330, 300, 230, 230][n] || 180 : [0, 200, 170, 125, 125, 95, 95][n] || 68, ziel = soll * (dir > 0 && !strom ? .8 : 1);
    let akt = -1, w = 0, a = 0, sw = 0, rk = 0, falsch = 0, pause = false, an = false, ton0 = 0, los = false; svg.append(eb);
    const grund = (i) => { const [x, y] = punkte[i]; return Math.hypot(x - 180, y - 200) < 30 ? 0 : Math.atan2(200 - y, 180 - x) * 57.296 - 90; };
    const pfeil = () => {
      if (los || akt < 0) return ''; const [x, y] = punkte[akt];
      if (strom) return '<circle class="wink puls" r="34" fill="none" stroke="#f2b632" stroke-width="4"/>'.replace('<circle', `<circle cx="${x}" cy="${y}"`);
      if (kreis) { const cx = enge(x, 100, 260), cy = enge(y, 100, 300); return `<g transform="translate(${cx} ${cy}) scale(${dir} 1)"><g class="wink rund"><path d="M0 -78A78 78 0 1 1 -70 -34" fill="none" stroke="#f2b632" stroke-width="7" stroke-linecap="round" opacity=".9"/><path d="M-84 -30l10 -24l16 20z" fill="#f2b632"/></g></g>`; }
      const g = grund(akt); return `<g transform="translate(${x} ${y}) rotate(${g})"><g class="wink schwenk"><path d="M-82 104A132 132 0 0 0 82 104" fill="none" stroke="#f2b632" stroke-width="6" stroke-linecap="round" opacity=".9"/><path d="M-96 92l6 24l18 -16zM96 92l-6 24l-18 -16z" fill="#f2b632"/></g></g>`;
    };
    const mal = () => {
      eb.innerHTML = punkte.map(([x, y], i) => { if (dir < 0 && da.has(i)) return ''; const zu = dir < 0 || da.has(i); return `<g transform="translate(${x} ${y})">${i !== akt && (!zu || (akt < 0 && darf && !da.has(i))) ? '<circle class="z" r="12" fill="#f2b632" opacity=".75"/>' : ''}${zu || i === akt ? `<g ${i === akt ? 'id="sbolz"' : ''}>${kopf6}</g>` : '<circle r="7.500" fill="#1a1f21" stroke="#f2b632" stroke-width="2"/>'}</g>`; }).join('')
        + (akt < 0 ? '' : `<g transform="translate(${punkte[akt]})"><circle r="26" fill="none" stroke="#1f2a26" stroke-width="6" opacity=".55"/><circle id="sfort" r="26" fill="none" stroke="#f2b632" stroke-width="6" stroke-dasharray="0 164" transform="rotate(-90)"/><g id="swz">${BILD[art]}</g></g>`) + pfeil();
      dreh();
    };
    const dreh = () => {
      if (akt < 0) return; const f = $('#sfort'), t = $('#swz'), b = $('#sbolz'); if (!f) return;
      f.setAttribute('stroke-dasharray', `${enge(w / ziel, 0, 1) * 163.4} 164`); t.setAttribute('transform', `rotate(${grund(akt) + (strom ? Math.sin(a) * 1.5 : a + sw)})`); if (b) b.setAttribute('transform', `rotate(${kreis ? a : strom ? a * 40 : dir * w})`);
    };
    const waehle = (i) => { akt = i; w = 0; a = 0; sw = 0; mal(); };
    const naechste = () => { const [x, y] = akt < 0 ? [0, 0] : punkte[akt]; return punkte.map((q, i) => [Math.hypot(q[0] - x, q[1] - y), i]).filter(([, i]) => !da.has(i)).sort((p, q) => p[0] - q[0])[0][1]; };
    const vor = (d) => {
      if (akt < 0 || pause) return; if (!los && w > ziel * .3) { los = true; const e = eb.querySelector('.wink'); if (e) e.remove(); }
      w += d;
      if (akt === rost && w > ziel * .35) { pause = true; an = false; w = ziel * .3; dreh(); Ton.knarz(); Ton.nein(); brumm(60); return fest(() => { pause = false; rost = -1; }); }
      if (w < ziel) return;
      da.add(akt); if (dreher) { werte.push(wert()); Ton.klick(); zeigNm(punkte[akt]); } else if (dir < 0) { Ton.pling(); flieg(punkte[akt]); } else Ton.klack(); brumm(14); if (rest) rest(n - da.size);
      if (da.size === n) { akt = -1; pause = true; mal(); return setTimeout(() => { if (svg.isConnected) fertig(werte); }, dreher ? 420 : 170); }
      if (darf) { akt = -1; if (da.size === n - 1) return waehle(naechste()); mal(); } else waehle(naechste());
    };
    const flieg = ([x, y]) => { const g = document.createElementNS(NS, 'g'); g.setAttribute('transform', `translate(${x} ${y})`); g.innerHTML = `<g class="bflug" style="--x:${Math.round(Math.random() * 120 - 60)}px">${kopf6}</g>`; svg.append(g); setTimeout(() => g.remove(), 520); };
    const zeigNm = ([x, y]) => { const g = document.createElementNS(NS, 'g'); g.setAttribute('transform', `translate(${enge(x, 34, 326)} ${enge(y - 30, 40, 380)})`); g.innerHTML = `<g class="nmflug"><rect x="-32" y="-14" width="64" height="25" rx="5" fill="#24312b"/><text text-anchor="middle" y="5" font-family="Barlow Condensed" font-weight="600" font-size="18" fill="#d6efbd">${wert()} Nm</text></g>`; svg.append(g); setTimeout(() => g.remove(), 900); };
    const kr = kreisen((d) => { if (akt < 0 || pause) return; a += d; if (d * dir > 0) { vor(Math.abs(d)); if (Math.random() < .12) Ton.knarz(); } else { w = Math.max(0, w + d * dir); falsch -= d * dir; if (falsch > 260) { falsch = -900; sag(dir < 0 ? 'Andersrum! Links herum löst.' : 'Andersrum! Rechts herum zieht fest.'); } } dreh(); });
    finger(svg, {
      ab: (p) => {
        if (pause) return; kr.ab(p);
        if (darf && akt < 0) { const i = punkte.map((q, k) => [Math.hypot(q[0] - p[0], q[1] - p[1]), k]).filter(([, k]) => !da.has(k)).sort((x, y) => x[0] - y[0])[0][1], nein = darf(i, [...da]); if (nein) return sag(nein); waehle(i); }
        an = true;
      },
      zug: (p, d) => {
        if (akt < 0 || pause || !an) return; if (kreis) return kr.zug(p); if (strom) return;
        const [bx, by] = punkte[akt], x = p[0] - bx, y = p[1] - by, r = Math.hypot(x, y) || 1, neu = enge(sw + (x * d[1] - y * d[0]) / r / enge(r, 55, 105) * 57.296, -38, 38), echt = neu - sw; sw = neu;
        if (echt * dir > 0) { vor(Math.abs(echt)); if (Math.random() < .1) Ton.knarz(); } else if (echt) { rk += Math.abs(echt); if (rk > 11) { rk = 0; Ton.raste(); brumm(5); } } dreh();
      },
      auf: () => { an = false; },
    });
    if (strom) takt(svg, (dt) => { if (!an || akt < 0 || pause) return; a += dt * 60; ton0 -= dt; if (ton0 <= 0) { ton0 = art === 'schlag' ? .05 : .1; (art === 'schlag' ? Ton.hieb : dreher && w > .62 ? Ton.raste : Ton.surr)(); brumm(6); } vor(dt / (art === 'schlag' ? .17 : dreher ? (w > .62 ? .95 : .5) : .38)); dreh(); });
    // Ohne Finger: Leertaste dreht am gewählten Bolzen weiter
    svg.setAttribute('tabindex', '0'); svg.addEventListener('keydown', (e) => { if (e.key !== ' ' && e.key !== 'Enter') return; e.preventDefault(); e.stopPropagation(); if (akt < 0 && darf && !pause) { const i = punkte.findIndex((q, k) => !da.has(k) && !darf(k, [...da])); if (i >= 0) waehle(i); } if (akt >= 0 && !pause) { a += dir * 40; vor(strom ? .5 : 45); dreh(); } });
    if (rest) rest(n);
    if (darf && n > 1) mal(); else waehle(darf ? 0 : naechste());
  }
  /** Loses Teil mit dem Finger abziehen */
  function ziehen({ svg, el }, fertig) {
    let x = 0, y = 0, los = false, ende = false;
    finger(svg, {
      zug: (p, d) => { if (ende) return; x += d[0]; y += d[1]; const r = Math.hypot(x, y); if (!los && r > 24) { los = true; Ton.plopp(); brumm(12); } const f = los ? 1 : .35; el.setAttribute('transform', `translate(${x * f} ${y * f})`); if (r > 90) { ende = true; fertig(); } },
      auf: () => { if (ende) return; x = 0; y = 0; los = false; el.setAttribute('transform', ''); },
    });
    svg.setAttribute('tabindex', '0'); svg.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !ende) { e.preventDefault(); e.stopPropagation(); ende = true; Ton.plopp(); fertig(); } });
  }
  /** Teil an seinen Platz schieben, rastet ein */
  function legen({ svg, el, tol = 16 }, fertig) {
    const b = el.getBBox(), oben = b.y + b.height / 2 > 235, geist = el.cloneNode(true); geist.removeAttribute('data-a'); geist.removeAttribute('data-k'); geist.setAttribute('class', 'geist'); el.before(geist);
    let x = b.x + b.width / 2 > 180 ? -40 : 40, y = oben ? -125 : 125, ende = false; const mal = () => el.setAttribute('transform', `translate(${x} ${y})`); mal();
    const da = () => { ende = true; geist.remove(); el.setAttribute('transform', ''); Ton.klack(); brumm(18); setTimeout(() => { if (svg.isConnected) fertig(); }, 140); };
    finger(svg, { zug: (p, d) => { if (ende) return; x += d[0]; y += d[1]; mal(); if (Math.hypot(x, y) < tol) da(); } });
    svg.setAttribute('tabindex', '0'); svg.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !ende) { e.preventDefault(); e.stopPropagation(); da(); } });
  }

  /** Stellrad am Akku-Drehmomentschlüssel: Ziehen stellt grob, die Tasten um 1 Nm. Der letzte Wert bleibt stehen, wie am echten Gerät. */
  function stellrad(el) {
    const g = Spiel.G; g.dm = g.dm || 60; let rest = 0;
    el.innerHTML = '<button class="knopf hell" aria-label="1 Nm weniger">−</button><div class="dmlcd" role="img"><b></b><small>Nm</small><i></i></div><button class="knopf hell" aria-label="1 Nm mehr">+</button>';
    const [minus, lcd, plus] = el.children, mal = () => { lcd.children[0].textContent = g.dm; lcd.children[2].style.backgroundPositionX = `calc(50% + ${g.dm * 5}px)`; lcd.setAttribute('aria-label', `Eingestellt: ${g.dm} Nm`); };
    const stell = (d) => { const v = enge(g.dm + d, 4, 250); if (v === g.dm) return; g.dm = v; Ton.raste(); mal(); }; mal();
    [[minus, -1], [plus, 1]].forEach(([b, d]) => { let t = 0, n = 0; b.addEventListener('pointerdown', () => { t = 0; n = 0; stell(d); }); halten(b, (dt) => { t += dt; const z = t < .4 ? 0 : t < 1.2 ? (t - .4) * 12 : 10 + (t - 1.2) * 48; while (n < Math.floor(z)) { n++; stell(d); } }, () => {}); });
    lcd.feld = [1, 1]; finger(lcd, { ab: () => { const r = lcd.getBoundingClientRect(); lcd.feld = [r.width, r.height]; rest = 0; }, zug: (p, d) => { if (Math.abs(d[0]) > 150) return; rest += d[0] * (.16 + Math.min(.7, Math.abs(d[0]) * .05)); const n = Math.trunc(rest); if (n) { rest -= n; stell(n); } } });
  }
  /** Was der Akku-Drehmomentschlüssel angerichtet hat. werte = Moment je Schraube, nochmal() fängt neu an, fertig('gut' | 'fest') */
  function akkuUrteil({ name, soll, werte }, nochmal, fertig) {
    const mx = Math.max(...werte), mn = Math.min(...werte), q = mx / soll, frage = (h, t, b, fn) => { Ton.nein(); UI.modal(`<h2>${h}</h2><p>${t}</p><button class="knopf" id="dmweiter">${b}</button>`, { fest: true }); $('#dmweiter').onclick = () => { UI.zu(); fn(); }; };
    if (q > 1.7) return frage('Abgerissen', `${name}: ${mx} Nm auf eine Schraube, die ${zahl(soll)} Nm verträgt. Der Kopf ist ab, der Rest steckt im Gewinde. Ausbohren, neues Gewinde, neue Schraube.`, 'Ausbohren<small>45 min, 12 €</small>', () => { const G = Spiel.G, j = G.jobs[UI.st.job]; Spiel.arbeite(45, j); G.geld -= 12; if (j) j.kosten += 12; UI.kopf(); nochmal(); });
    if (q > 1.1) return frage('Überdreht', `${name}: ${mx} Nm statt ${zahl(soll)}. Das Gewinde ist gedehnt. So etwas bricht später.`, 'Verstanden', () => fertig('fest'));
    if (mn / soll < .9) return frage('Zu locker', `${name}: ${mn} Nm statt ${zahl(soll)}. Der Schlüssel macht nur, was du einstellst. Zieh nach, bevor es sich löst.`, 'Nachziehen', nochmal);
    fertig('gut');
  }

  /** Festziehen. fertig('gut' | 'lose' | 'fest'). auto = Akku-Drehmomentschlüssel, ab = erste Stufe (1: nur noch die Winkel) */
  function moment({ name, soll, winkel = [], schluessel, auto, ab = 0 }, fertig) {
    const stufen = [{ soll, ein: 'Nm' }, ...winkel.map((w) => ({ soll: w, ein: '°' }))]; let i = ab, wert = 0, geklickt = false, urteil = 'gut';
    const automatisch = () => {
      UI.modal(`<h2>${name} festziehen</h2><p class="leise">Vorgabe ${zahl(soll)} Nm. Stell den Wert ein und halt den Abzug, bis er abschaltet.</p><div class="dm" id="dm"></div><div class="dmfort"><i id="dmf"></i></div><button class="knopf gelb" id="zieh">Abzug halten</button>`, { fest: true }); stellrad($('.dialog .dm')); let w = 0, t = 0;
      halten($('#zieh'), (dt) => { if (w >= 1) return; w = Math.min(1, w + dt / (w > .62 ? .95 : .5)); $('#dmf').style.transform = `scaleX(${w})`; if ((t -= dt) <= 0) { t = .1; (w > .62 ? Ton.raste : Ton.surr)(); } if (w < 1) return; Ton.klick(); brumm(25); setTimeout(() => { UI.zu(); akkuUrteil({ name, soll, werte: [Spiel.G.dm] }, automatisch, (u) => { if (u === 'gut' && winkel.length) { i = 1; return zeig(); } fertig(u); }); }, 320); }, () => {});
    };
    const zeig = () => {
      if (auto && !i) return automatisch();
      const s = stufen[i], sicht = schluessel || s.ein === '°', max = s.soll * 1.5, pos = (v) => { const a = Math.PI * (1 - v / max); return [130 + Math.cos(a) * 100, 122 - Math.sin(a) * 100]; }, bogen = (a, b) => { const p = pos(a), q = pos(b); return `M${p}A100 100 0 0 1 ${q}`; };
      UI.modal(`<h2>${name} festziehen</h2><p class="leise">${s.ein === '°' ? `Stufe ${i + 1}: Jetzt noch ${s.soll}° weiterdrehen.` : sicht ? `Drehmomentschlüssel auf ${zahl(s.soll)} Nm. Loslassen, sobald es klickt.` : `Vorgabe ${zahl(s.soll)} Nm, aber dein Schlüssel zeigt nichts an. Halt nach Gefühl.`}</p>
<svg class="bild" viewBox="0 0 260 140"><path d="${bogen(0, max)}" fill="none" stroke="#d3d9cf" stroke-width="18"/>${sicht ? `<path d="${bogen(s.soll * .93, s.soll * 1.07)}" fill="none" stroke="#2f7a4a" stroke-width="18"/>` : ''}<path id="zeiger" d="M130 122V34" stroke="#c23a2d" stroke-width="5" stroke-linecap="round" transform="rotate(-90 130 122)"/><circle cx="130" cy="122" r="9" fill="#1f2a26"/><text id="mwert" x="130" y="92" text-anchor="middle" font-family="Barlow Condensed" font-weight="600" font-size="30" fill="#1f2a26"></text></svg>
<button class="knopf gelb" id="zieh">Halten zum Anziehen</button>`, { fest: true });
      const z = $('#zeiger'), w = $('#mwert'); if (!sicht) z.style.opacity = 0;
      wert = 0; geklickt = false;
      halten([$('#zieh'), $('.dialog .bild')], (dt) => {
        wert = Math.min(max, wert + s.soll * dt * (.42 + .5 * Math.min(1, wert / s.soll)));
        z.setAttribute('transform', `rotate(${-90 + 180 * wert / max} 130 122)`);
        if (sicht) { w.textContent = `${Math.round(wert)} ${s.ein}`; if (!geklickt && wert >= s.soll * .97) { geklickt = true; Ton.klick(); if (navigator.vibrate) navigator.vibrate(25); } } else { const q = wert / s.soll; w.textContent = q < .3 ? 'locker' : q < .62 ? 'handfest' : q < .86 ? 'fest' : q < 1.13 ? 'schön fest' : q < 1.3 ? 'sehr fest' : 'es knirscht!'; if (Math.random() < dt * 9) Ton.ratsche(); }
      }, () => {
        const q = wert / s.soll, tol = sicht ? .1 : .2;
        if (q < .25) { wert = 0; return zeig(); }
        if (q < 1 - tol) urteil = 'lose'; else if (q > 1 + tol) urteil = 'fest';
        if (++i < stufen.length && urteil === 'gut') return setTimeout(zeig, 250);
        if (urteil === 'gut') Ton.klick(); else Ton.nein();
        const u = urteil, f = () => { UI.zu(); fertig(u); };
        setTimeout(() => { if (u === 'gut') return f(); UI.modal(`<h2>${u === 'lose' ? 'Zu locker' : 'Überdreht'}</h2><p>${u === 'lose' ? `${Math.round(wert)} ${s.ein} statt ${zahl(s.soll)}. Zieh nach, bevor es sich löst.` : `${Math.round(wert)} ${s.ein} statt ${zahl(s.soll)}. Das Gewinde ist gedehnt. So etwas bricht später.`}</p><div class="reihe">${u === 'lose' ? '<button class="knopf breit" id="nochmal">Nachziehen</button>' : '<button class="knopf breit" id="lassen">Verstanden</button>'}</div>`, { fest: true }); if (u === 'lose') $('#nochmal').onclick = () => { i = ab; urteil = 'gut'; zeig(); }; else $('#lassen').onclick = f; }, 300);
      });
    };
    zeig();
  }

  /** Steuerzeiten einstellen: Marken decken */
  function steuern(fertig) {
    const g = (cx, cy, R, n) => { let d = ''; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, s = 6.2832 / n; [[0, R], [.5, R], [.55, R * .9], [.98, R * .9]].forEach(([t, q]) => { d += `${d ? 'L' : 'M'}${(cx + Math.cos(a + t * s) * q).toFixed(1)} ${(cy + Math.sin(a + t * s) * q).toFixed(1)}`; }); } return d + 'Z'; };
    let a = (Math.random() < .5 ? -1 : 1) * (18 + Math.random() * 24), b = (Math.random() < .5 ? -1 : 1) * (14 + Math.random() * 20);
    UI.modal(`<h2>Steuerzeiten einstellen</h2><p class="leise">Dreh Nockenwelle und Kurbelwelle, bis die roten Marken genau an der Kerbe stehen. Ein Zahn daneben, und Ventil trifft Kolben.</p>
<svg class="bild" viewBox="0 0 260 230"><path d="M130 6l-7 -6h14z" fill="#1f2a26" transform="translate(0 6)"/><g id="ra"><path d="${g(130, 74, 58, 36)}" fill="#a9b4b8" stroke="#1f2a26" stroke-width="1.5"/><circle cx="130" cy="74" r="14" fill="#4d5654"/><path d="M130 18l-6 15h12z" fill="#c23a2d"/></g><path d="M130 142l-7 -8h14z" fill="#1f2a26"/><g id="rb"><path d="${g(130, 184, 36, 20)}" fill="#a9b4b8" stroke="#1f2a26" stroke-width="1.5"/><circle cx="130" cy="184" r="9" fill="#4d5654"/><path d="M130 150l-5 11h10z" fill="#c23a2d"/></g></svg>
<label>Nockenwelle<input type="range" id="sa" min="-60" max="60" step=".5" value="${a}"></label><label>Kurbelwelle<input type="range" id="sb" min="-60" max="60" step=".5" value="${b}"></label>
<p id="sinfo" class="leise">Danach zwei Umdrehungen von Hand drehen und nachsehen.</p><button class="knopf gelb" id="spruef">Zwei Umdrehungen drehen und prüfen</button>`, { fest: true });
    const mal = () => { $('#ra').setAttribute('transform', `rotate(${a} 130 74)`); $('#rb').setAttribute('transform', `rotate(${b} 130 184)`); };
    $('#sa').oninput = (e) => { a = +e.target.value; mal(); }; $('#sb').oninput = (e) => { b = +e.target.value; mal(); }; mal();
    $('#spruef').onclick = () => { const f = Math.max(Math.abs(a), Math.abs(b)); if (f <= 2.5) { Ton.klick(); UI.zu(); fertig(); } else { Ton.nein(); $('#sinfo').textContent = `Es hakt! Die Marken liegen ${zahl(f)}° daneben. Zum Glück nur von Hand gedreht.`; } };
  }

  /** Flüssigkeit einfüllen. fertig(stoff, menge, 'wenig' | 'viel' | 'duenn' | 'dick' | '', Leitungswasser?) */
  function fuellen({ art, car }, fertig) {
    const G = Spiel.G, soll = menge(car, art), arten = Object.keys(STOFFE).filter((s) => STOFFE[s].art === art || STOFFE[s].auch === art), titel = { oel: 'Motoröl einfüllen', atf: 'Getriebeöl einfüllen', getr: 'Schaltgetriebe befüllen', kuehl: 'Kühlmittel einfüllen', klima: 'Klimaanlage befüllen' }[art];
    const vorgabe = art === 'oel' ? `Laut Serviceheft: ${car.oelspez}, ${zahl(soll)} Liter mit Filter.` : art === 'atf' ? 'Nach einem Wannenwechsel gehen etwa 4 Liter hinein. Welche Sorte dieses Getriebe verträgt, steht im Buch unter „Autos“.' : art === 'getr' ? `Etwa ${soll} Liter. Voll ist es, wenn das Öl an der Einfüllbohrung wieder herausläuft. Was hineingehört, steht im Buch unter „Autos“.` : art === 'kuehl' ? `Etwa ${soll} Liter Mischung. Vorgabe: ${KUEHLNAME(car)}. Der Kanister ist Konzentrat, das wird mit Wasser gemischt.` : 'Sollmenge laut Aufkleber: 550 g.';
    const wahl = () => {
      UI.modal(`<h2>${titel}</h2><p>${vorgabe}</p>${arten.map((s) => { const v = G.stoff[s] || 0, n = Math.max(0, Math.ceil(((art === 'kuehl' ? soll * .55 : soll) - v) / STOFFE[s].gebinde)); return `<div class="karte ware"><b>${STOFFE[s].name}</b><span class="leise">${STOFFE[s].text} Im Regal: ${zahl(v)} ${STOFFE[s].ein}.</span><div class="reihe">${n ? `<button class="knopf hell" data-kauf="${s}" data-n="${n}">${n > 1 ? n + '× ' : ''}kaufen ${n * STOFFE[s].preis} €</button>` : `<button class="knopf" data-nimm="${s}">Nehmen</button>`}</div></div>`; }).join('')}`);
      document.querySelectorAll('[data-kauf]').forEach((b) => { b.onclick = () => { for (let i = 0; i < +b.dataset.n; i++) if (!Spiel.kaufStoff(b.dataset.kauf)) return Spiel.meld('Dafür reicht das Geld nicht.', 'warn'); Ton.kasse(); UI.kopf(); wahl(); }; });
      document.querySelectorAll('[data-nimm]').forEach((b) => { b.onclick = () => (art === 'kuehl' ? Griff.mischen({ st: b.dataset.nimm, soll, car, ab: () => {} }, (k, w, hart, fehl) => fertig(b.dataset.nimm, k + w, fehl, hart)) : giessen(b.dataset.nimm)); });
    };
    const giessen = (st) => {
      const da = G.stoff[st], farbe = { oel: '#c98a1c', atf: '#b8323a', getr: st === 'dex' ? '#b8323a' : '#c2a03c', kuehl: st === 'g48' ? '#3f86b8' : '#c0508f', klima: '#7fb4c4' }[art]; let v = 0; const H = 150, y = (x) => 170 - x / (soll * 1.4) * H;
      UI.modal(`<h2>${STOFFE[st].name}</h2><p>${vorgabe}</p><svg class="bild" viewBox="0 0 260 190"><rect x="70" y="14" width="76" height="160" rx="9" fill="#fff" stroke="#1f2a26" stroke-width="3"/><rect id="pegel" x="73" width="70" y="170" height="0" fill="${farbe}"/>${art === 'klima' ? '' : `<path d="M146 ${y(soll * 1.07)}h18M146 ${y(soll * .9)}h18" stroke="#1f2a26" stroke-width="3"/><text x="170" y="${y(soll * 1.07) + 5}" font-size="15" font-family="Barlow" font-weight="700" fill="#1f2a26">Max</text><text x="170" y="${y(soll * .9) + 5}" font-size="15" font-family="Barlow" font-weight="700" fill="#1f2a26">Min</text>`}</svg><p style="text-align:center"><b class="k zahl" id="fwert" style="font-size:30px">0,0 ${art === 'klima' ? 'g' : 'l'}</b></p><button class="knopf gelb" id="giess">Halten zum Einfüllen</button><div class="reihe"><button class="knopf hell" id="ablass">Etwas ablassen</button><button class="knopf breit" id="fzu">Zudrehen</button></div>`, { fest: true });
      const mal = () => { $('#pegel').setAttribute('y', Math.max(17, y(v))); $('#pegel').setAttribute('height', Math.max(0, 170 - Math.max(17, y(v)))); $('#fwert').textContent = art === 'klima' ? `${Math.round(v * 1000)} g` : `${v.toFixed(1).replace('.', ',')} l`; };
      halten([$('#giess'), $('.dialog .bild')], (dt) => { v = Math.min(soll * 1.38, da, v + dt * soll * .3); if (Math.random() < dt * 8) Ton.blubb(); mal(); }, () => {});
      $('#ablass').onclick = () => { v = Math.max(0, v - soll * .05); mal(); };
      $('#fzu').onclick = () => { if (v < soll * .5) return Spiel.meld('Da fehlt noch viel.', 'warn'); Spiel.nimmStoff(st, v); UI.zu(); fertig(st, v, v < soll * .88 ? 'wenig' : v > soll * 1.09 ? 'viel' : ''); };
    };
    wahl();
  }
  window.Ton = Ton; window.Griff = { HILFE, enge, brumm, takt, halten, finger, kreisen, werkzeug, schrauben, stellrad, akkuUrteil, ziehen, legen, moment, steuern, fuellen };
})();
