/* Handspiele rund ums Blech. Hageldellen und Hohlraumwachs laufen am Lackplatz direkt auf der Bühne (o.platz),
   Scharnier, Rostschnitt und Lochpunkte in einem Fenster wie in handspiele.js.
   Patzer wie dort: 0 = sauber, 1 = geht noch, ab 2 = Pfusch. */
(() => {
  const { enge, brumm, takt, halten, finger, kreisen, rahmen, schluss, vorbei, sag, tx, taste, reihe, balken, fort, at, drehe } = Griff, { box, disc, P, L } = Zeichne, { mix } = CarArt;
  const $ = (q) => document.querySelector(q), O = '#23282b', rnd = (a, b) => a + Math.random() * (b - a), f1 = (x) => x.toFixed(1);

  // ---------- Hagel: wo die Dellen sitzen und was dahinter im Weg ist ----------
  /** Verstrebungen auf der Innenseite von Haube, Dach und Klappe: [x1, y1, x2, y2, Breite] in cm, wie Karo.form das Blech legt */
  function streben(c, id) {
    const o = Aufsicht.OBEN[c.id], w = o.w, beide = (l) => l.flatMap(([a, b, x, y, d]) => [[w - a, b, w - x, y, d], [w + a, b, w + x, y, d]]);
    if (id === 'haube') { const q = o.haube; return [...beide([[7, -(q[0] + 9), q[5] * .66, -(q[3] - 4), 8]]), [w - q[2] * .82, -(q[0] + 8), w + q[2] * .82, -(q[0] + 8), 9]]; }
    if (id === 'dach') { const q = o.dach, lang = q[3] - q[0]; return (lang > 190 ? [.22, .48, .74] : lang > 120 ? [.32, .68] : [.5]).map((t) => { const x = q[0] + lang * t, b = q[2] + (q[5] - q[2]) * t - 4; return [x, -w - b, x, -w + b, 8]; }); }
    const h = o.hinten, u = h[h.length - 1][1], ob = h[0][1];
    if (o.loch) { const y = -(o.loch2 || o.loch)[1][1] + 6; return [[w - h[1][0] + 5, y, w + h[1][0] - 5, y, 9], ...beide([[21, y, 24, -u - 5, 7]])]; }
    return beide([[h[0][0] * .55, -ob + 5, 10, -(o.knick || u) - 6, 8]]);
  }
  const abstand = ([x, y], [a, b, c, d]) => { const l = (c - a) ** 2 + (d - b) ** 2, t = l ? enge(((x - a) * (c - a) + (y - b) * (d - b)) / l, 0, 1) : 0; return Math.hypot(x - a - t * (c - a), y - b - t * (d - b)); };
  const drin = ([x, y], p) => { let i = false; for (let a = 0, b = p.length - 1; a < p.length; b = a++) { const [xa, ya] = p[a], [xb, yb] = p[b]; if (ya > y !== yb > y && x < (xb - xa) * (y - ya) / (yb - ya) + xa) i = !i; } return i; };
  const merk = {};
  /** Dellen eines Hagelschadens: [x, y, Tiefe in mm, sitzt sie auf einer Strebe?]. Die ersten zwei liegen dort, wo das Blech sonst seinen Schaden hat */
  function koerner(c, id, saat) {
    const k = `${c.id}|${id}|${saat}`; if (merk[k]) return merk[k];
    const z = Spiel.hash(k), p = Aufsicht.form(c, id), loecher = id === 'klappe' ? Aufsicht.luecken(c) : [], st = streben(c, id), o = Aufsicht.OBEN[c.id], xs = p.map((q) => q[0]), ys = p.map((q) => q[1]), b = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)], aus = [];
    const [, gy, gb] = id === 'klappe' ? Karo.griffmulde(c) : [0, 0, 0], tabu = (x, y) => id === 'klappe' && ((Math.abs(y + gy) < 11 && Math.abs(x - o.w) < gb / 2 + 6) || (o.knick && y > -o.knick - 6));
    const frei = (x, y, r) => Array.from({ length: 10 }, (_, i) => [x + Math.cos(i * .628) * r, y + Math.sin(i * .628) * r]).every((q) => drin(q, p) && !loecher.some((l) => drin(q, l)));
    const dazu = (x, y) => aus.push([x, y, .85 + z() * .7, st.some((s) => abstand([x, y], s) < s[4] / 2 + 1)]), q = Karo.fleck(c, id, 'mitte');
    dazu(q.x - q.r * .52, q.y - q.r * .3); dazu(q.x + q.r * .56, q.y + q.r * .34);
    for (let v = 0, weit = 19; aus.length < 9 && v < 1200; v++) {
      if (v % 200 === 199) weit -= 2; const x = b[0] + z() * (b[1] - b[0]), y = b[2] + z() * (b[3] - b[2]);
      if (!frei(x, y, 7) || tabu(x, y) || aus.some((a) => Math.hypot(a[0] - x, a[1] - y) < weit) || (aus.filter((a) => a[3]).length > 3 && st.some((s) => abstand([x, y], s) < s[4] / 2 + 1))) continue;
      dazu(x, y);
    }
    return (merk[k] = aus);
  }
  const SIG = 6.5; // Halbmesser einer Hageldelle auf der Bühne
  /** Die Dellen in die Höhenkarte drücken. offen = Nummern der Dellen, die noch drin sind */
  const praegen = (l, offen) => { const { T, F } = Buehne; offen.forEach((i) => { const [x, y] = T.ort(l[i][0], l[i][1]); LackSpiel.gauss(T, F.h, x, y, -l[i][2], SIG); }); };

  /** Dellen drücken ohne Lackieren: von hinten hebeln, wo man hinkommt, sonst Klebezug, und Buckel wieder zurückklopfen */
  function hagel(o, fertig) {
    const B = Buehne, { T, F, H, W, Z, st: buehne } = B, vor = B.merke(), h = F.h, alu = Aussen.alu(o.key, o.c), st = streben(o.c, o.id), HEB = 52, D = o.offen.map((i) => ({ i, p: T.ort(o.dellen[i][0], o.dellen[i][1]), tal: 0, berg: 0 })), N = D.length;
    let art = 'hebel', fp = null, an = false, kr = 0, blitz = 0, tz = 1, hart = 0, schl = 0, erg = null, aus = 0;
    const mass = (d) => { let a = 0, b = 0; const [cx, cy] = d.p; for (let y = Math.floor((cy - 9) / Z); y * Z <= cy + 9; y++) for (let x = Math.floor((cx - 9) / Z); x * Z <= cx + 9; x++) { const i = y * T.nx + x; if (x >= 0 && x < T.nx && T.drin[i]) { a = Math.min(a, h[i]); b = Math.max(b, h[i]); } } d.tal = -a; d.berg = b; return Math.max(-a, b); };
    const krumm = () => D.filter((d) => mass(d) > .3); let rest = krumm();
    const ende = () => { buehne.streif = 0; B.bild(); }, dach = o.id === 'dach' ? 'Der Dachhimmel hängt ein Stück herunter, so kommst du dahinter. ' : '';
    const el = rahmen('hagel', { titel: 'Hageldellen drücken', text: `${dach}Wo sich die Streifen kringeln, sitzt eine Delle. Halten baut Kraft auf, loslassen drückt. ${alu ? 'Alu federt zurück und reißt früher als Stahl, also in kleinen Schritten.' : 'Zu viel, und es steht ein Buckel heraus.'}`, ...o, leinwand: [W, H], ab: () => { ende(); B.zurueck(vor); o.ab(); }, fertig: (f) => { ende(); fertig(f, erg || { hagel: rest.map((d) => d.i) }); } }, '', reihe(taste('Hebel<small>von hinten</small>', 'g0'), taste('Klebezug<small>von außen</small>', 'g1', 'hell'), taste('Hammer<small>von außen</small>', 'g2', 'hell')) + reihe(taste('Passt so', 'gk', 'hell')));
    const x = el.getContext('2d'), bild = { hebel: LackSpiel.werkzeug('hebel'), hammer: LackSpiel.werkzeug('hammer') }, ARTEN = ['hebel', 'zug', 'hammer'], wahl = (a) => { art = a; ARTEN.forEach((q, i) => { $(`#g${i}`).className = `knopf ${q === a ? 'gelb' : 'hell'} breit`; }); }; ARTEN.forEach((a, i) => { $(`#g${i}`).onclick = () => wahl(a); });
    const druck = (px, py, a, s) => B.steigung(...LackSpiel.gauss(T, h, px, py, a, s));
    /** Der Hammer trifft zuerst, was heraussteht. Erst ein zu harter Schlag treibt auch glattes Blech hinein */
    const klopf = (px, py, a) => {
      const s = SIG * .72, r = s * 3, zu = (v, n) => enge(v, 1, n - 2), x0 = zu(Math.floor((px - r) / Z), T.nx), x1 = zu(Math.ceil((px + r) / Z), T.nx), y0 = zu(Math.floor((py - r) / Z), T.ny), y1 = zu(Math.ceil((py + r) / Z), T.ny);
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * T.nx + x, v = a * Math.exp(-(((x + .5) * Z - px) ** 2 + ((y + .5) * Z - py) ** 2) / (2 * s * s)), tiefer = Math.max(0, v - Math.max(0, h[i]) - .5); h[i] = (h[i] > 0 ? Math.max(0, h[i] - v) : h[i]) - tiefer; }
      B.steigung(x0 - 1, y0 - 1, x1 + 1, y1 + 1);
    };
    /** Der Finger muss nicht auf den Millimeter treffen: Nah an einer Delle rutscht das Werkzeug von selbst hinein */
    const ziel = () => { const q = [fp[0], fp[1] - HEB], n = D.map((d) => [Math.hypot(d.p[0] - q[0], d.p[1] - q[1]), d]).sort((a, b) => a[0] - b[0])[0]; return n && n[0] < 17 ? [q[0] + (n[1].p[0] - q[0]) * .8, q[1] + (n[1].p[1] - q[1]) * .8] : q; };
    finger(el, { ab: (p) => { if (vorbei()) return; fp = p; an = true; kr = 0; }, zug: (p) => { if (!(an && art === 'zug' && kr > .3)) fp = p; }, auf: () => {
      if (!an || vorbei()) return; an = false; const q = ziel(), k = kr; kr = 0; if (k < .1) return; const [cx, cy] = T.cm(...q);
      if (art === 'hebel' && st.some((s) => abstand([cx, cy], s) < s[4] / 2 + .5)) { Ton.nein(); return sag('Dahinter sitzt eine Verstrebung. Der Hebel kommt nicht bis ans Blech.', 'rot'); }
      if (art === 'zug' && k < .34) return sag('Der Kleber hat noch gar nicht angezogen, der Adapter fällt ab.');
      const feder = alu ? .64 : 1; schl++; blitz = .18; brumm(12 + k * 25);
      if (art === 'hammer') { Ton.tack(.35 + k * .5); klopf(...q, k * .95); } else if (art === 'hebel') { Ton.tack(.5 + k * .5); druck(...q, k * 1.95 * feder, SIG); } else { Ton.klack(); druck(...q, (k - .26) * 2.3 * feder, SIG); druck(...q, .42, SIG * .42); }
      if (alu && k > .9) { hart++; Ton.nein(); sag(hart > 2 ? 'Da ist der Lack gesprungen. Alu verzeiht keinen Ruck.' : 'Zu viel auf einmal! So reißt Alu.', 'rot'); }
      const alt = rest.length; rest = krumm(); const b = Math.max(0, ...rest.map((d) => d.berg)); if (rest.length < alt) { Ton.pling(); if (!(alu && k > .9)) sag(rest.length ? 'Die Streifen laufen dort wieder gerade.' : 'Kein Streifen kringelt sich mehr.', 'gut'); } else if (art === 'zug' && b > .3) sag('Dort steht jetzt ein kleiner spitzer Buckel.'); else if (b > .55) sag('Zu weit. Dort steht jetzt ein Buckel heraus.');
    } });
    const fertigMachen = () => { if (vorbei()) return; rest = krumm(); if (rest.length === N) return sag('Da hast du noch gar nichts geschafft.', 'rot'); erg = { hagel: rest.map((d) => d.i), riss: hart > 2 ? 1 : 0 }; schluss(Math.min(3, (rest.length ? 1 : 0) + (rest.length > N / 2 ? 1 : 0) + (hart > 2 ? 2 : schl > N * 4 ? 1 : 0)), rest.length ? `${rest.length} von ${N} sind noch da.` : hart > 2 ? 'Glatt, aber der Lack ist gesprungen.' : 'Kein Streifen kringelt sich mehr.'); };
    $('#gk').onclick = fertigMachen;
    takt(el, (dt) => {
      B.flott(dt); if (an) kr = Math.min(1, kr + dt * (art === 'zug' ? .85 : 1)); blitz -= dt; buehne.streif += ((vorbei() ? 0 : 1) - buehne.streif) * Math.min(1, dt * 7); B.zeichne(); x.clearRect(0, 0, W, H);
      if (art === 'hebel' && !vorbei()) { x.save(); x.setLineDash([7, 6]); x.lineCap = 'butt'; for (const s of st) { const [a, b] = [T.ort(s[0], s[1]), T.ort(s[2], s[3])]; x.lineWidth = s[4] * T.s; x.strokeStyle = 'rgba(36,49,43,.3)'; x.beginPath(); x.moveTo(...a); x.lineTo(...b); x.stroke(); } x.restore(); }
      if (fp && !vorbei()) {
        const [a, b] = ziel(), stoss = blitz > 0 ? -blitz * 30 : 0, farbe = { hebel: '#f2b632', zug: '#5b9bd0', hammer: '#e0503f' }[art]; x.globalAlpha = .26; x.fillStyle = farbe; x.beginPath(); x.arc(a, b, 9 + kr * 13, 0, 7); x.fill(); x.globalAlpha = 1; x.strokeStyle = O; x.lineWidth = 5; x.stroke(); x.strokeStyle = farbe; x.lineWidth = 3; x.stroke();
        if (bild[art]) LackSpiel.stell(x, bild[art], a, b + 14 + (an ? kr * 7 : 0) + stoss);
        else { const zieh = an ? Math.max(0, kr - .3) * 22 : 0; x.lineWidth = 7; x.strokeStyle = O; x.beginPath(); x.moveTo(a, b); x.lineTo(a, b + 40 + zieh); x.moveTo(a - 17, b + 40 + zieh); x.lineTo(a + 17, b + 40 + zieh); x.stroke(); x.lineWidth = 4; x.strokeStyle = '#c3cbce'; x.stroke(); x.fillStyle = an && kr < .34 ? '#f8f9f4' : '#5b9bd0'; x.beginPath(); x.arc(a, b, 6.5, 0, 7); x.fill(); x.lineWidth = 1.6; x.strokeStyle = O; x.stroke(); }
      }
      if ((tz += dt) > .15) { tz = 0; o.platz.marke(`${N - rest.length} von ${N} Dellen glatt`); o.platz.fort(1 - rest.length / N); }
      if (!rest.length && !vorbei() && (aus += dt) > .7) fertigMachen(); return true;
    });
    el.probe = { D, HEB, wahl, st, T, mass };
  }

  // ---------- Hohlraumwachs: Abläufe öffnen, dann die Sonde gleichmäßig herausziehen ----------
  /** o.zu = die Abläufe sind noch verstopft. Läuft am Lackplatz und im Fenster */
  function wachs(o, fertig) {
    const N = 32, X0 = 22, X1 = 278, c = new Array(N).fill(0), loch = [70, 150, 230].map((x) => ({ x, zu: o.zu ? 1 : 0 })), alle = () => loch.every((l) => l.zu <= 0); let x = 262, letzte = 0, weg = 0, war = false, gemault = false;
    const text = () => (alle() ? 'Schieb die Sonde ganz hinein. Beim Herausziehen sprüht sie rundherum, also ruhig und gleichmäßig zurück.' : 'Unten im Falz sitzen drei Löcher, alle voll Dreck. Reib mit dem Finger darüber, bis sie offen sind.');
    const svg = rahmen('wachs', { titel: 'Hohlraumwachs einsprühen', text: text(), ...o, fertig: (f) => fertig(f, {}) }, '<rect x="-90" y="-170" width="480" height="580" fill="#dfe4da"/>' + tx(150, 44, o.zu ? 'Falz, innen gesehen' : 'Hohlraum, aufgeschnitten', 16, '#5b6862')
      + P('M10 66H290V154H10Z', '#aab3b7') + '<path d="M18 74H290V146H18Z" fill="#2f3639"/>' + `<g id="wf"></g>` + Array.from({ length: 8 }, (_, i) => `<circle cx="${30 + i * 35}" cy="70" r="2" fill="#6f797d"/><circle cx="${30 + i * 35}" cy="150" r="2" fill="#6f797d"/>`).join('')
      + loch.map((l, i) => `<rect x="${l.x - 9}" y="145" width="18" height="10" fill="#dfe4da"/>${o.zu ? `<path id="wl${i}" d="M${l.x - 9} 143h18v12q-9 5 -18 0z" fill="#5b4a34"/>` : ''}<path id="wt${i}" d="M${l.x} 158q-5 9 0 13q5 -4 0 -13z" fill="#c98a12" opacity="0"/>`).join('')
      + `<g id="ws"><path d="M0 110H330" stroke="${O}" stroke-width="9"/><path d="M0 110H330" stroke="#5b676c" stroke-width="5.500"/><path d="M-9 103h15v14h-15z" fill="#d8a93a" stroke="${O}" stroke-width="1.500"/><g id="wn" stroke="#e2ab38" stroke-width="2.600" opacity="0"><path d="M-6 101L-16 80M0 101V77M6 101L14 80M-6 119L-16 140M0 119V143M6 119L14 140"/></g></g>` + balken, reihe(taste(o.zu ? 'Fertig' : 'Reicht so', 'gk', 'hell')));
    const mal = () => { drehe('#ws', `translate(${f1(x)} 0)`); at('#ws', { opacity: alle() ? 1 : .25 }); $('#wf').innerHTML = c.map((q, i) => (q > .04 ? `<rect x="${f1(X0 + i * 8)}" y="74" width="8.300" height="${f1(4 + Math.min(1.8, q) * 5)}" fill="#c98a12" opacity="${f1(Math.min(.95, .25 + q * .6))}"/><rect x="${f1(X0 + i * 8)}" y="${f1(146 - 4 - Math.min(1.8, q) * 7)}" width="8.300" height="${f1(4 + Math.min(1.8, q) * 7)}" fill="#c98a12" opacity="${f1(Math.min(.95, .25 + q * .6))}"/>` : '')).join(''); };
    const luecken = () => c.filter((q) => q < .45).length / N, satt = () => c.filter((q) => q > 2.1).length / N;
    const aus = () => { if (vorbei()) return; if (!alle()) return schluss(2, 'Unten steht noch das Wasser. Das Wachs schwimmt darauf.'); const l = luecken(), s = satt(); schluss(l > .3 ? 2 : l > .08 || s > .35 ? 1 : 0, l > .08 ? `Auf ${Math.round(l * 100)} % der Länge liegt kein Wachs.` : s > .35 ? 'Überall Wachs, und ein halber Liter auf dem Boden.' : o.gut || 'Innen liegt überall ein dünner Film.'); };
    $('#gk').onclick = aus; mal();
    finger(svg, { zug: (p, d) => {
      if (vorbei()) return;
      if (!alle()) { const i = loch.findIndex((l) => l.zu > 0 && Math.abs(l.x - p[0]) < 24 && Math.abs(149 - p[1]) < 30); if (i < 0) return; const l = loch[i]; l.zu -= Math.hypot(...d) / 90; if (Math.random() < .15) Ton.wisch(); at(`#wl${i}`, { opacity: enge(l.zu, 0, 1) }); if (l.zu <= 0) { Ton.blubb(); brumm(20); svg.insertAdjacentHTML('beforeend', `<path class="weg" d="M${l.x - 5} 156q-3 26 -1 50h12q3 -26 -1 -50z" fill="#7d9aa6" opacity=".8"/>`); setTimeout(() => { const e = svg.querySelector('.weg'); if (e) e.remove(); }, 700); if (alle()) { sag(text(), 'gut'); mal(); } } return; }
      x = enge(x + d[0], X0, 300); if (d[0] > 0 && war) { weg += d[0]; letzte = performance.now(); } if (x < X0 + 10) war = true; mal();
    } });
    takt(svg, (dt) => {
      if (vorbei()) return false; const spr = performance.now() - letzte < 130 && x < X1 + 8; at('#wn', { opacity: spr ? 1 : 0 });
      if (spr) { const m = Math.round((x - X0) / 8); for (let i = m - 2; i <= m + 2; i++) if (i >= 0 && i < N) c[i] += dt * 1.75; if (Math.random() < dt * 14) Ton.pfff(); loch.forEach((l, i) => at(`#wt${i}`, { opacity: c[Math.round((l.x - X0) / 8)] > 1 ? 1 : 0 })); mal(); }
      fort(1 - luecken()); if (war && x > X1 + 6) { if (luecken() <= .08) { aus(); return false; } if (!gemault) { gemault = true; sag('Da sind noch trockene Stellen. Zu schnell gezogen.', 'rot'); } } else gemault = false; return true;
    });
    svg.probe = { X0, X1, loch, alle, luecken, get x() { return x; } };
  }

  // ---------- Rost ausschneiden: abklopfen, wie weit es wirklich geht ----------
  /** Drei Formen: ein Stück Schweller von der Seite, der Radlauf, oder ein Träger vom Rahmen der Ente. ort(t) gibt für 0 bis 1 den Punkt und die Richtung quer dazu */
  const FORM = {
    schweller: { ort: (t) => [16 + t * 268, 112, 0, -1], cm: 90, bild: (f) => `<rect x="-40" width="380" height="220" fill="#39423f"/><path d="M-40 -6H340V62H-40Z" fill="${mix(f, '#0c1014', .12)}"/><path d="M-40 62H340" stroke="#15191b" stroke-width="5"/>` + P('M-40 72H340V150Q150 156 -40 150Z', f) + L('M-40 82H340', '#fff', 4, .22) + P('M-40 150Q150 156 340 150V160H-40Z', '#4b5357') + '<path d="M-40 166H340V226H-40Z" fill="#59625f"/>', hoch: 30, was: 'Schweller' },
    seite: { ort: (t) => { const w = (t - .5) * 2.25; return [150 + Math.sin(w) * 132, 212 - Math.cos(w) * 132, Math.sin(w), -Math.cos(w)]; }, cm: 80, bild: (f) => P('M-40 -6H340V226H-40Z', f) + L('M10 34Q150 6 290 34', '#fff', 4, .2) + '<path d="M150 98A114 114 0 0 1 264 212V226H36V212A114 114 0 0 1 150 98Z" fill="#15191b"/>' + '<path d="M36 212A114 114 0 0 1 264 212" fill="none" stroke="#7b868b" stroke-width="5"/><circle cx="150" cy="226" r="92" fill="#2a2f32"/><circle cx="150" cy="226" r="58" fill="#aab3b7"/>', hoch: 18, was: 'Radlauf' },
    traeger: { ort: (t) => [16 + t * 268, 116, 0, -1], cm: 80, bild: () => `<rect x="-40" width="380" height="220" fill="#39423f"/><path d="M-40 -6H340V54H-40Z" fill="#59655f"/><path d="M-40 54H340" stroke="#15191b" stroke-width="5"/>` + P('M-40 74H340V158H-40Z', '#4a5358') + L('M-40 82H340', '#fff', 3, .2) + L('M-40 150H340', '#23282b', 3, .5) + '<path d="M-40 170H340V226H-40Z" fill="#59625f"/>', hoch: 28, was: 'Träger' },
  };
  const streifen = (F, a, b, h, n = 18) => { const p = Array.from({ length: n + 1 }, (_, i) => F.ort(a + (b - a) * i / n)); return `M${p.map(([x, y, u, v]) => `${f1(x + u * h)} ${f1(y + v * h)}`).join('L')}L${p.reverse().map(([x, y, u, v]) => `${f1(x - u * h)} ${f1(y - v * h)}`).join('L')}Z`; };
  function rostschnitt(o) {
    const F = FORM[o.form], m = rnd(.44, .56), sicht = .055, rost = [m - rnd(.13, .22), m + rnd(.13, .22)], s = [m - sicht - .02, m + sicht + .02]; let f = 0, griff = -1, klopf = 0;
    const orte = [], lage = (t) => t < rost[0] || t > rost[1], quer = (t, h) => { const [x, y, u, v] = F.ort(t); return `M${f1(x + u * h)} ${f1(y + v * h)}L${f1(x - u * h)} ${f1(y - v * h)}`; };
    const blasen = Array.from({ length: 13 }, (_, i) => { const [x, y, u, v] = F.ort(m + (i / 12 - .5) * sicht * 2), h = Math.sin(i * 5.3) * F.hoch * .7; return `<circle cx="${f1(x + u * h)}" cy="${f1(y + v * h)}" r="${f1(3 + (i * 7 % 4))}" fill="${i % 3 ? '#8a4b26' : '#a5673c'}"/>`; }).join('');
    const svg = rahmen('rostschnitt', { titel: 'Durchgerostetes heraustrennen', text: 'Außen sieht man ein paar Blasen. Klopf das Blech ab und schieb dann die beiden gelben Schnittlinien. Geschnitten wird nur in gesundem Blech.', ...o }, F.bild(o.j.farbe || '#8d9aa3') + `<path id="rs" fill="#f2b632" opacity=".2"/><g>${blasen}</g><g id="rk"></g><path id="rl" stroke="${O}" stroke-width="7"/><path id="rm" stroke="#f2b632" stroke-width="4" stroke-dasharray="8 5"/><g id="r0"></g><g id="r1"></g>`, reihe(taste('Trennscheibe ansetzen')));
    const mal = () => { at('#rs', { d: streifen(F, s[0], s[1], F.hoch) }); const d = quer(s[0], F.hoch + 4) + quer(s[1], F.hoch + 4); at('#rl', { d }); at('#rm', { d }); s.forEach((t, i) => { const [x, y, u, v] = F.ort(t); $(`#r${i}`).innerHTML = disc(x - u * (F.hoch + 16), y - v * (F.hoch + 16), 12, '#f2b632') + tx(x - u * (F.hoch + 16), y - v * (F.hoch + 16) + 6, '↔', 17); }); }; mal();
    const naechst = (p) => { let b = 0, w = 1e9; for (let t = 0; t <= 1; t += .01) { const [x, y] = F.ort(t), d = Math.hypot(x - p[0], y - p[1]); if (d < w) { w = d; b = t; } } return [b, w]; };
    finger(svg, {
      ab: (p) => { if (vorbei()) return; griff = [0, 1].map((i) => { const [x, y, u, v] = F.ort(s[i]); return [Math.min(Math.hypot(p[0] - x + u * (F.hoch + 16), p[1] - y + v * (F.hoch + 16)), Math.abs(naechst(p)[0] - s[i]) < .025 ? 18 : 99), i]; }).filter((q) => q[0] < 24).sort((a, b) => a[0] - b[0]).map((q) => q[1])[0] ?? -1;
        if (griff < 0) { const [t, w] = naechst(p); if (w > F.hoch + 10) return; const [x, y, u, v] = F.ort(t), gut = lage(t); klopf++; (gut ? Ton.klong : Ton.knarz)(); brumm(gut ? 12 : 30); $('#rk').insertAdjacentHTML('beforeend', `<g transform="translate(${f1(x + u * (F.hoch + 15))} ${f1(y + v * (F.hoch + 15))})"><rect x="-22" y="-11" width="44" height="21" rx="6" fill="${gut ? '#2f7a4a' : '#8a4b26'}"/>${tx(0, 5, gut ? 'hell' : 'dumpf', 14, '#fff')}</g><circle cx="${f1(x)}" cy="${f1(y)}" r="4" fill="none" stroke="${gut ? '#bfe3c9' : '#ffd9a0'}" stroke-width="2"/>`); const k = $('#rk'), q = [x + u * (F.hoch + 15), y + v * (F.hoch + 15)]; orte.forEach((a) => { if (a.el.isConnected && Math.hypot(a.q[0] - q[0], a.q[1] - q[1]) < 42) a.el.remove(); }); orte.push({ q, el: k.children[k.children.length - 2] }); while (k.children.length > 18) k.firstChild.remove(); } },
      zug: (p) => { if (griff < 0 || vorbei()) return; s[griff] = griff ? enge(naechst(p)[0], m + sicht, .98) : enge(naechst(p)[0], .02, m - sicht); mal(); }, auf: () => { griff = -1; },
    });
    $('#gk').onclick = () => {
      if (vorbei()) return; const zuKurz = [s[0] > rost[0] - .008, s[1] < rost[1] + .008], weit = [rost[0] - s[0], s[1] - rost[1]].map((q) => Math.max(0, q) * F.cm);
      if (zuKurz[0] || zuKurz[1]) { f++; Ton.nein(); brumm(60); return sag(`${zuKurz[0] && zuKurz[1] ? 'An beiden Kanten' : `An der ${zuKurz[0] ? 'linken' : 'rechten'} Kante`} kommt brauner Blätterteig zum Vorschein. Darauf hält kein Schweißpunkt.`, 'rot'); }
      Ton.schlag(); brumm(80); const [a, b] = weit; svg.insertAdjacentHTML('beforeend', `<path d="${streifen(F, s[0], s[1], F.hoch)}" fill="#0c1014" stroke="#c9d1d4" stroke-width="2.500"/>`); const viel = Math.max(a, b);
      schluss(Math.min(3, f + (viel > 14 ? 1 : 0)), viel > 14 ? `Gesund bis zur Kante. Aber ${Math.round(viel)} cm davon hättest du stehen lassen können.` : f ? 'Jetzt ist die Kante rundherum gesund.' : 'Blanke, gesunde Kanten. Innen reichte der Rost dreimal so weit, wie man außen gesehen hat.');
    };
    svg.probe = { F, rost, s, setz: (i, t) => { s[i] = t; mal(); }, klopfer: () => klopf };
  }

  // ---------- Einschweißen: Lochpunkte, aber nie zwei heiße nebeneinander ----------
  function lochpunkt(o) {
    const F = FORM[o.form], a = .24, b = .76, h = F.hoch - 7, pk = [...[.3, .43, .57, .7].flatMap((t) => [[t, h], [t, -h]]), [.255, 0], [.745, 0]].map(([t, q]) => { const [x, y, u, v] = F.ort(t); return { x: x + u * q, y: y + v * q, s: 0, w: 0, z: 0 }; }); let i = -1, f = 0, verzug = 0, zeit = 0;
    const svg = rahmen('lochpunkt', { titel: 'Blech einschweißen', text: 'Das neue Blech liegt über den Kanten und hat zehn Löcher. Halt den Brenner auf ein Loch, bis es randvoll ist. Und spring herum, sonst wellt sich das Blech vor Hitze.', ...o }, F.bild(o.j.farbe || '#8d9aa3') + `<path d="${streifen(F, a - .012, b + .012, F.hoch + 1)}" fill="#c3cbce" stroke="${O}" stroke-width="1.800"/><g id="lp1"></g><g id="lb1"></g>` + balken);
    const waerme = (w) => (w < .08 ? '' : mix('#c3cbce', w > .8 ? '#e2632d' : '#4f86b8', enge(w, 0, 1)));
    const mal = () => { $('#lp1').innerHTML = pk.map((p) => { const g = waerme(p.w); return `${g ? `<circle cx="${f1(p.x)}" cy="${f1(p.y)}" r="17" fill="${g}" opacity="${f1(enge(p.w, 0, .8))}"/>` : ''}<circle cx="${f1(p.x)}" cy="${f1(p.y)}" r="7.500" fill="${p.s === 1 ? '#8f999d' : p.s === 3 ? '#0c1014' : '#39423f'}" stroke="${p.s > 1 ? '#c23a2d' : O}" stroke-width="${p.s > 1 ? 2.6 : 1.6}"/>${p.s === 1 ? `<path d="M${f1(p.x - 4)} ${f1(p.y - 2)}q4 4 8 0M${f1(p.x - 4)} ${f1(p.y + 2)}q4 4 8 0" stroke="#dfe5e7" stroke-width="1.300" fill="none"/>` : ''}`; }).join(''); }; mal();
    const setzen = () => {
      const p = pk[i], t = zeit; i = -1; $('#lb1').innerHTML = ''; if (t < .12) return;
      if (p.w > .5) { verzug++; Ton.nein(); sag('Das Blech glüht dort noch und wirft eine Welle.', 'rot'); }
      p.w = Math.min(1.3, p.w + .95); pk.forEach((q) => { if (q !== p) { const d = Math.hypot(q.x - p.x, q.y - p.y); if (d < 58) q.w = Math.min(1.2, q.w + .62 * (1 - d / 90)); } });
      if (t < .58) { p.s = 2; f++; sag('Zu kurz. Der Punkt liegt nur obenauf.', 'rot'); Ton.nein(); } else if (t > 1.02) { p.s = 3; f++; sag('Durchgebrannt. Jetzt ist das Loch größer als vorher.', 'rot'); Ton.nein(); } else { p.s = 1; if (p.w < 1) sag('Randvoll und durchgeschmolzen.', 'gut'); }
      mal(); fort(pk.filter((q) => q.s === 1).length / pk.length);
      if (pk.every((q) => q.s === 1)) schluss(Math.min(3, (f > 3 ? 2 : f > 1 ? 1 : 0) + (verzug > 2 ? 2 : verzug ? 1 : 0)), verzug > 2 ? 'Fest, aber das Blech hat sich verzogen.' : f > 1 ? 'Alle Punkte halten, die schlechten hast du nachgesetzt.' : 'Zehn Punkte, kein Verzug. Verschleifen, fertig.');
    };
    svg.addEventListener('pointerdown', (e) => { e.preventDefault(); if (vorbei() || i >= 0) return; const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()), n = pk.map((p, k) => [Math.hypot(p.x - q.x, p.y - q.y), k]).sort((x, y) => x[0] - y[0])[0]; if (n[0] > 26) return; if (pk[n[1]].s === 1) return sag('Der Punkt ist schon voll.'); i = n[1]; zeit = 0; try { svg.setPointerCapture(e.pointerId); } catch (x) { /* egal */ } });
    const los = () => { if (i >= 0 && !vorbei()) setzen(); }; svg.addEventListener('pointerup', los); svg.addEventListener('pointercancel', los); let tz = 0;
    takt(svg, (dt) => {
      if (vorbei()) return false; pk.forEach((p) => { p.w = Math.max(0, p.w - dt * .2); }); if ((tz += dt) > .2) { tz = 0; mal(); } if (i < 0) return true; zeit += dt; const p = pk[i], r = 2 + enge(zeit / .8, 0, 1.35) * 6.5; if (Math.random() < dt * 16) Ton.brzz();
      $('#lb1').innerHTML = `<circle cx="${f1(p.x)}" cy="${f1(p.y)}" r="${f1(r + 8 + Math.random() * 4)}" fill="#cfe6ff" opacity=".45"/><circle cx="${f1(p.x)}" cy="${f1(p.y)}" r="${f1(r)}" fill="${zeit > 1 ? '#fff' : '#ffd98a'}" stroke="${zeit > .58 ? '#57d076' : '#f2b632'}" stroke-width="3"/>${Zeichne.rays(p.x, p.y, 7, () => `<path d="M0 -${f1(r + 4)}V-${f1(r + rnd(9, 24))}" stroke="#ffd98a" stroke-width="2"/>`)}`; if (zeit > 1.25) setzen(); return true;
    });
    svg.probe = { pk };
  }

  // ---------- Scharnier: erst anzeichnen, dann lösen, später wieder auf den Umriss setzen ----------
  const PLATTE = 'M-56 -25H48Q58 -25 58 -15V15Q58 25 48 25H-56Q-62 25 -62 18V-18Q-62 -25 -56 -25Z';
  /** phase 'raus': zwei Schrauben lösen, vorher darf man den Umriss anzeichnen. phase 'rein': das Blech so auflegen, dass das Scharnier wieder dort sitzt */
  function scharnier(o) {
    const { j, key } = o, raus = o.phase === 'raus', f0 = j.farbe || '#8d9aa3', innen = mix(f0, '#0c1014', .16), neu = !!j.neu[key] && !(j.marke || {})[key], alt = !!(j.marke || {})[key], marke = !neu && alt, w0 = [rnd(5, 9) * (Math.random() < .5 ? -1 : 1), rnd(5, 8) * (Math.random() < .5 ? -1 : 1)], M = [168, 104];
    let art = raus ? (alt ? 'loesen' : 'wahl') : 'setzen', dreh = [0, 0], a = 0, dx = raus ? 0 : rnd(30, 44) * (Math.random() < .5 ? -1 : 1), dy = raus ? 0 : rnd(26, 40), i = 0, mist = 0;
    const text = raus && alt ? 'Dein Umriss von vorhin ist noch da. Kreis links herum über den Schrauben, erst die eine, dann die andere.' : raus ? 'Zwei Schrauben in Langlöchern halten das Blech am Scharnier. Wie weit es im Langloch saß, sieht danach niemand mehr.' : neu ? 'Das neue Blech hat noch keinen Abdruck. Schieb es nach Augenmaß auf das Scharnier.' : marke ? 'Schieb das Blech, bis dein angezeichneter Umriss genau um das Scharnier liegt.' : 'Schieb das Blech auf das Scharnier. Im Lack sieht man noch einen schwachen Abdruck.';
    const schraube = (n, x) => `<g transform="translate(${x} 0)"><g id="sb${n}"><circle r="11" fill="url(#mStahl)" stroke="${O}" stroke-width="1.600"/><path d="M-5.200 -3L0 -6L5.200 -3V3L0 6L-5.200 3Z" fill="#4b5357"/></g></g>`;
    const blech = P('M-140 -96H190V96Q60 118 -140 96Z', innen) + L('M-130 -84H180', '#fff', 3, .16) + P('M-110 58Q20 78 176 60V92Q40 110 -110 90Z', mix(innen, '#0c1014', .16)) + (raus || marke ? `<path id="su" d="${PLATTE}" fill="none" stroke="#fff" stroke-width="3" opacity="${marke ? .95 : 0}" transform="scale(1.040 1.080)"/>` : '') + (!raus && !marke && !neu ? `<path d="${PLATTE}" fill="#fff" opacity=".1" transform="translate(${f1(w0[0])} ${f1(w0[1])}) scale(1.100 1.180)"/>` : '') + [-32, 30].map((x) => `<circle cx="${x}" r="6" fill="#0c1014"/>`).join('');
    const arm = P(PLATTE, 'url(#mStahl)') + [-32, 30].map((x) => `<rect x="${x - 15}" y="-7" width="30" height="14" rx="7" fill="#0c1014" stroke="${O}" stroke-width="1.200"/>`).join('') + P('M-62 -14L-112 14L-176 90L-150 104L-92 40L-62 16Z', 'url(#mStahl)') + disc(-104, 26, 8, '#c3cbce');
    const svg = rahmen('scharnier', { titel: raus ? 'Scharnier lösen' : 'Auf das Scharnier setzen', text, neu: 1, ...o }, `<rect x="-40" y="-6" width="380" height="232" fill="#23292b"/><g transform="translate(${M})"><g id="sp">${blech}</g><g>${arm}</g><g id="sc" ${raus ? '' : 'opacity="0"'}>${schraube(0, -32)}${schraube(1, 30)}</g></g><path id="sg" fill="none" stroke="#f2b632" stroke-width="3" stroke-dasharray="7 7"/><circle id="sk" r="9" fill="#f2b632" stroke="${O}" stroke-width="2" opacity="0"/>` + balken, raus && alt ? '' : raus ? reihe(taste('Umriss anzeichnen', 'g0', 'hell'), taste('Gleich lösen', 'g1', 'hell')) : reihe(taste('Schrauben handfest')));
    const legen = () => drehe('#sp', `translate(${f1(dx)} ${f1(dy)})`); legen();
    // Umriss nachfahren
    const q = document.createElementNS('http://www.w3.org/2000/svg', 'path'); q.setAttribute('d', PLATTE); const lang = q.getTotalLength(), N = Math.round(lang / 7), pt = Array.from({ length: N + 1 }, (_, n) => { const p = q.getPointAtLength(n / N * lang); return [M[0] + p.x * 1.04, M[1] + p.y * 1.08]; });
    const zeichen = () => { art = 'zeichen'; sag('Fahr mit dem Stift einmal rund um die Platte. Beginn am gelben Punkt.'); at('#sg', { d: `M${pt.map((p) => `${f1(p[0])} ${f1(p[1])}`).join('L')}` }); at('#sk', { opacity: 1, cx: pt[0][0], cy: pt[0][1] }); knopf(false); }, loesen = () => { art = 'loesen'; sag('Kreis links herum über den Schrauben, erst die eine, dann die andere.'); knopf(false); fort(0); };
    const knopf = (da) => { ['#g0', '#g1'].forEach((k) => { const e = $(k); if (e) e.disabled = !da; }); };
    if (raus) { if (!alt) { $('#g0').onclick = zeichen; $('#g1').onclick = loesen; } } else $('#gk').onclick = () => { if (vorbei()) return; const d = Math.hypot(dx, dy); if (d > 24) { mist++; Ton.nein(); return sag('Die Löcher liegen noch gar nicht hinter den Langlöchern.', 'rot'); } at('#sc', { opacity: 1 }); Ton.klack(); (j.sitz = j.sitz || {})[key] = [dx, dy]; schluss(mist > 2 ? 1 : 0, marke && d < 5 ? 'Genau auf dem Umriss.' : 'Hängt. Ob der Spalt stimmt, sieht man erst, wenn sie zu ist.'); };
    const kr = kreisen((d) => { if (art !== 'loesen' || vorbei()) return; if (d > 0) return; a += -d; const n = a < 330 ? 0 : 1; dreh[n] -= -d; drehe('#sb0', `rotate(${f1(dreh[0])}) scale(${a >= 330 ? 1.1 : 1})`); drehe('#sb1', `rotate(${f1(dreh[1])})`); fort(a / 660); if (Math.random() < .07) Ton.raste(); if (a < 660) return; const da = alt || i >= N; (j.marke = j.marke || {})[key] = da ? 1 : 0; Ton.klong(); schluss(0, da ? 'Lose. Der Umriss bleibt auf dem Blech.' : 'Lose. Hoffentlich merkst du dir, wo es gesessen hat.'); });
    finger(svg, { ab: (p) => { kr.ab(p); }, zug: (p, d) => {
      if (vorbei()) return; if (art === 'loesen') return kr.zug(p); if (art === 'setzen') { dx = enge(dx + d[0], -80, 80); dy = enge(dy + d[1], -70, 70); return legen(); } if (art !== 'zeichen') return;
      const i0 = i; while (i < N && Math.hypot(pt[i][0] - p[0], pt[i][1] - p[1]) < 20) i++; if (i === i0) return; at('#sk', { cx: pt[Math.min(i, N)][0], cy: pt[Math.min(i, N)][1] }); at('#sg', { d: `M${pt.slice(Math.min(i, N - 1)).map((v) => `${f1(v[0])} ${f1(v[1])}`).join('L')}` }); fort(i / N); if (i % 8 === 0) Ton.wisch();
      if (i >= N) { at('#su', { opacity: .95 }); at('#sg', { d: '' }); at('#sk', { opacity: 0 }); Ton.klick(); loesen(); }
    } });
    svg.probe = { pt, lage: () => [dx, dy], art: () => art };
  }
  /** Wie weit der Spalt nach dem Anschrauben danebenliegt: wenig, wenn das Scharnier wieder auf dem Umriss sitzt */
  function spaltstart(j, key) { const s = (j.sitz || {})[key]; if (!s || !(j.marke || {})[key] || Math.hypot(...s) > 9) return null; return s.map((v) => v * 1.6 + rnd(-3, 3)); }

  window.Blech = { koerner, streben, praegen, hagel, wachs, spaltstart };
  Object.assign(Griff, { scharnier, rostschnitt, lochpunkt, wachssonde: (o) => wachs(o, o.fertig) });
})();
