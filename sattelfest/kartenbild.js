/* Die Landkarte: Zeichnung, Kamera (ziehen, zoomen), Lkw und Strecken darauf. */
(() => {
  const { STAEDTE, STRASSEN } = window.Karte, L = window.Land, NS = 'http://www.w3.org/2000/svg';
  const XY = {}; for (const id in STAEDTE) XY[id] = L.punkt(STAEDTE[id].nord, STAEDTE[id].ost);
  /* Straße als weiche Linie: Punkte und mitlaufende Länge */
  const LINIE = STRASSEN.map((e) => {
    const p = [XY[e.a], ...e.ueber.map(([n, o]) => L.punkt(n, o)), XY[e.b]], q = [];
    for (let i = 0; i < p.length - 1; i++) { const [a, b, c, d] = [p[i - 1] || p[i], p[i], p[i + 1], p[i + 2] || p[i + 1]]; for (let k = 0; k < 10; k++) { const t = k / 10; q.push([0, 1].map((x) => 0.5 * (2 * b[x] + (c[x] - a[x]) * t + (2 * a[x] - 5 * b[x] + 4 * c[x] - d[x]) * t * t + (3 * b[x] - a[x] - 3 * c[x] + d[x]) * t * t * t))); } }
    q.push(p[p.length - 1]); const l = [0]; for (let i = 1; i < q.length; i++) l.push(l[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1])); return { q, l };
  });
  const d = (q) => 'M' + q.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L');
  function bei(e, anteil) { const { q, l } = LINIE[e], s = anteil * l[l.length - 1]; let i = 1; while (i < l.length - 1 && l[i] < s) i++; const f = (s - l[i - 1]) / (l[i] - l[i - 1] || 1); return [q[i - 1][0] + (q[i][0] - q[i - 1][0]) * f, q[i - 1][1] + (q[i][1] - q[i - 1][1]) * f]; }
  /** Punkt für einen Standort aus den Regeln */
  function punkt(pos) { if (pos.ort) return XY[pos.ort]; const e = STRASSEN[pos.e]; return bei(pos.e, pos.von === e.a ? pos.km / e.km : 1 - pos.km / e.km); }
  function stueck(e, von, a, b) { const E = STRASSEN[e], n = 14, o = []; for (let i = 0; i <= n; i++) { const km = a + (b - a) * i / n; o.push(bei(e, von === E.a ? km / E.km : 1 - km / E.km)); } return d(o); }
  const FLUESSE = [[[48.5, 9.9], [48.75, 11.4], [49.0, 12.1], [48.57, 13.46], [48.3, 14.3], [48.35, 15.4], [48.22, 16.4], [48.14, 17.1], [47.75, 18.2], [47.8, 19.0], [47.3, 18.95], [46.2, 18.9], [45.3, 19.1]], [[47.6, 8.6], [47.55, 7.6], [48.6, 7.8], [49.5, 8.45], [50.0, 8.25], [50.4, 7.6]], [[50.1, 15.7], [50.1, 14.7], [50.65, 14.0], [51.05, 13.74], [51.85, 12.6], [52.15, 11.65], [53.0, 11.0], [53.55, 9.95], [53.9, 9.0]], [[49.9, 18.3], [50.7, 17.9], [51.11, 17.03], [52.05, 14.8], [52.9, 14.2], [53.6, 14.5]], [[45.1, 7.7], [45.05, 9.7], [45.0, 11.2], [44.95, 12.4]]];
  // Alpen, Erzgebirge und Karpaten als kleine Zacken
  const BERGE = [[46.4, 8.2], [46.6, 9.2], [46.9, 9.8], [46.5, 10.3], [46.95, 10.7], [47.0, 11.9], [46.5, 11.7], [47.1, 12.6], [47.3, 13.7], [47.0, 13.4], [47.5, 14.0], [47.35, 14.9], [47.75, 15.3], [46.2, 12.6], [46.4, 13.9], [46.2, 10.7], [46.8, 14.6], [46.1, 9.4], [47.1, 9.3], [47.4, 12.5], [50.5, 13.0], [50.75, 15.5], [49.0, 13.4], [49.3, 18.2], [49.2, 19.7], [48.8, 19.2], [49.1, 20.2], [44.4, 10.4], [44.1, 11.2], [48.0, 8.2], [51.75, 10.6]];
  let svg, box = { x: -10, y: 0, w: 590 }, breit = 360, hoch = 330, ani = 0, tipp = () => {}, gLkw, gRoute, gStadt, marken = {}, U = 1.6;
  const el = (n, a, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (p) p.append(e); return e; };

  function baue(wo, onTipp) {
    tipp = onTipp; wo.innerHTML = ''; svg = el('svg', { class: 'karte', role: 'img', 'aria-label': 'Straßenkarte Mitteleuropa' }, wo);
    let s = `<path class="land" d="${L.land}"/><path class="heim" d="${L.austria}"/>`;
    for (const [n, o] of BERGE) { const [x, y] = L.punkt(n, o); s += `<path class="berg" d="M${x - 9} ${y + 5}l7-13 4 6 3-4 6 11z"/><path class="gipfel" d="M${x - 2} ${y - 8}l4 6-3 2-2-2-2 1z"/>`; }
    s += FLUESSE.map((f) => `<path class="fluss" d="${d(f.map(([n, o]) => L.punkt(n, o)))}"/>`).join('') + `<path class="grenze" d="${L.grenzen}"/>`;
    s += `<g class="str1">${LINIE.map((l) => `<path d="${d(l.q)}"/>`).join('')}</g><g class="str2">${LINIE.map((l, i) => `<path class="${STRASSEN[i].v < 64 ? 'land2' : ''}" d="${d(l.q)}"/>`).join('')}</g>`;
    svg.innerHTML = s; gRoute = el('g', { class: 'route' }, svg); gStadt = el('g', { class: 'orte' }, svg); gLkw = el('g', { class: 'lkws' }, svg);
    for (const id in STAEDTE) { const c = STAEDTE[id], [x, y] = XY[id], g = el('g', { class: 'ort', 'data-o': id, transform: `translate(${x} ${y})` }, gStadt); const lage = { o: [0, -9, 'middle'], u: [0, 18, 'middle'], l: [-9, 4, 'end'], r: [9, 4, 'start'] }[c.seite]; g.innerHTML = `<g class="px"><circle r="5"/><text x="${lage[0]}" y="${lage[1]}" text-anchor="${lage[2]}">${c.name}</text><g class="bad"></g></g>`; }
    mess(); new ResizeObserver(() => { mess(); setz(); }).observe(wo); zeiger();
  }
  const mess = () => { const r = svg.parentNode.getBoundingClientRect(); if (r.width) { breit = r.width; hoch = r.height; } };
  function setz() {
    const h = box.w * hoch / breit; const minX = -60, maxX = L.B + 60, minY = -50, maxY = L.H + 40;
    box.w = Math.min(box.w, Math.max((maxY - minY) * breit / hoch, maxX - minX)); if (box.w < maxX - minX) box.x = Math.max(minX, Math.min(maxX - box.w, box.x)); else box.x = (minX + maxX - box.w) / 2;
    if (h < maxY - minY) box.y = Math.max(minY, Math.min(maxY - h, box.y)); else box.y = (minY + maxY - h) / 2;
    U = box.w / breit; svg.setAttribute('viewBox', `${box.x.toFixed(2)} ${box.y.toFixed(2)} ${box.w.toFixed(2)} ${(box.w * hoch / breit).toFixed(2)}`); svg.style.setProperty('--u', U.toFixed(4)); svg.classList.toggle('weit', U > 1.35);
  }
  /** Kamera auf Punkte richten. weit: mindestens so viele Einheiten breit */
  function zeig(punkte, weit = 230, ms = 450) {
    const x = punkte.map((p) => p[0]), y = punkte.map((p) => p[1]), rand = 46, bw = Math.max(...x) - Math.min(...x), bh = Math.max(...y) - Math.min(...y), f = breit / hoch;
    const w = Math.max(weit, (bw) * breit / Math.max(60, breit - rand * 2), bh * f * hoch / Math.max(60, hoch - rand * 2.2)), z = { w, x: (Math.max(...x) + Math.min(...x) - w) / 2, y: (Math.max(...y) + Math.min(...y) - w / f) / 2 }; gleite(z, ms);
  }
  const ganz = (ms = 450) => gleite({ x: -10, y: -6, w: Math.max(596, 726 * breit / hoch) }, ms);
  function gleite(z, ms) {
    cancelAnimationFrame(ani); if (window.TESTLAUF || !ms) { Object.assign(box, z); setz(); return; } const a = { ...box }, t0 = performance.now();
    const b = (t) => { const k = Math.min(1, (t - t0) / ms), e = 1 - (1 - k) ** 3; for (const i of ['x', 'y', 'w']) box[i] = a[i] + (z[i] - a[i]) * e; setz(); if (k < 1) ani = requestAnimationFrame(b); }; ani = requestAnimationFrame(b);
  }
  function zeiger() {
    const f = new Map(); let start = null, weg = 0;
    const lage = () => { const p = [...f.values()]; return p.length > 1 ? { x: (p[0].x + p[1].x) / 2, y: (p[0].y + p[1].y) / 2, d: Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) } : { ...p[0], d: 0 }; };
    const neu = () => { start = f.size ? { ...lage(), box: { ...box } } : null; };
    svg.addEventListener('pointerdown', (e) => { cancelAnimationFrame(ani); try { svg.setPointerCapture(e.pointerId); } catch (x) { /* schon weg */ } if (!f.size) weg = 0; f.set(e.pointerId, { x: e.offsetX, y: e.offsetY }); neu(); });
    svg.addEventListener('pointermove', (e) => { if (!f.has(e.pointerId)) return; f.set(e.pointerId, { x: e.offsetX, y: e.offsetY }); const l = lage(); weg = Math.max(weg, Math.hypot(l.x - start.x, l.y - start.y), Math.abs(l.d - start.d)); if (weg < 7) return; const k = start.d && l.d ? start.d / l.d : 1, w = Math.max(130, start.box.w * k); const mx = start.box.x + start.x / breit * start.box.w, my = start.box.y + start.y / breit * start.box.w; box.w = w; box.x = mx - l.x / breit * w; box.y = my - l.y / breit * w; setz(); });
    const auf = (e) => { if (!f.has(e.pointerId)) return; f.delete(e.pointerId); if (!f.size && weg < 7 && e.type === 'pointerup') { const x = box.x + e.offsetX * U, y = box.y + e.offsetY * U; let b = null, bd = 30 * U; for (const o in XY) { const q = Math.hypot(XY[o][0] - x, XY[o][1] - y); if (q < bd) { bd = q; b = o; } } if (b) tipp(b); } neu(); };
    svg.addEventListener('pointerup', auf); svg.addEventListener('pointercancel', auf);
    svg.addEventListener('wheel', (e) => { e.preventDefault(); const w = Math.max(130, box.w * (e.deltaY > 0 ? 1.15 : 0.87)), mx = box.x + e.offsetX * U, my = box.y + e.offsetY * U; box.x = mx - (mx - box.x) * w / box.w; box.y = my - (my - box.y) * w / box.w; box.w = w; setz(); }, { passive: false });
  }
  /** badges: { ort: { n, gut } }, wahl: hervorgehobene Orte, heim: { ort: farbe } */
  function orte(badges, wahl = [], heim = {}) {
    for (const g of gStadt.children) { const id = g.dataset.o, b = badges[id]; g.classList.toggle('ziel', wahl.includes(id)); g.classList.toggle('hat', !!b); g.querySelector('circle').style.fill = heim[id] || '';
      const s = STAEDTE[id].seite, [x, y] = { o: [0, 12], u: [0, -13], l: [14, 0], r: [-14, 0] }[s]; g.querySelector('.bad').innerHTML = b ? `<g transform="translate(${x} ${y})"><rect class="${b.gut ? 'gut' : ''}" x="-9.500" y="-8" width="19" height="16" rx="4"/><text class="n" y="4.500" text-anchor="middle">${b.n}</text></g>` : ''; }
  }
  const strecke = (l, farbe) => { gRoute.innerHTML = l.map((s) => `<path class="u" d="${stueck(s.e, s.von, s.a, s.b)}"/>`).join('') + l.map((s) => `<path class="${s.leer ? 'leer' : ''}" stroke="${farbe}" d="${stueck(s.e, s.von, s.a, s.b)}"/>`).join(''); };
  function lkws(liste) { // [{ id, pos, farbe, dunkel, eigen, wahl, voll, z }]
    gLkw.innerHTML = ''; marken = {}; const voll = {};
    for (const l of liste.slice().sort((a, b) => (a.eigen ? 1 : 0) - (b.eigen ? 1 : 0) || (a.wahl ? 1 : 0) - (b.wahl ? 1 : 0))) {
      const [x, y] = punkt(l.pos), k = Math.round(x) + ',' + Math.round(y), n = voll[k] = (voll[k] || 0) + 1; const ab = !l.pos.ort || l.rollt ? [0, 0] : 'ou'.includes(STAEDTE[l.pos.ort].seite) ? [27, 0] : [0, -21], g = el('g', { class: `lkw${l.eigen ? ' eigen' : ''}${l.wahl ? ' wahl' : ''}` }, gLkw);
      g.innerHTML = `<g class="px"><g class="kipp" transform="translate(${ab[0] + (n - 1) * 7} ${ab[1] + (n - 1) * -11})"><path class="rand" d="M-15-9h19v2h7l4 6v8h-30z"/><path d="M-13-7h16V4h-16z" fill="${l.voll ? l.farbe : '#fff'}" stroke="${l.farbe}" stroke-width="2"/><path d="M5-5h5l3 5v5H5z" fill="${l.farbe}"/><path d="M8-3h2l2 3H8z" fill="#fff"/><circle cx="-8" cy="6" r="3"/><circle cx="8" cy="6" r="3"/>${l.z ? `<text x="-5" y="2" text-anchor="middle" fill="${l.voll ? l.dunkel : '#16233a'}">${l.z}</text>` : ''}</g></g>`;
      marken[l.id] = { g, x }; g.setAttribute('transform', `translate(${x} ${y})`);
    }
  }
  function rueck(id, pos) { const m = marken[id]; if (!m) return null; const [x, y] = punkt(pos); if (Math.abs(x - m.x) > 0.05 || !m.los) { m.los = 1; m.g.querySelector('.kipp').setAttribute('transform', x < m.x ? 'scale(-1 1)' : ''); const t = m.g.querySelector('text'); if (t) t.setAttribute('transform', x < m.x ? 'translate(-10 0) scale(-1 1)' : ''); } m.x = x; m.g.setAttribute('transform', `translate(${x} ${y})`); return [x, y]; }
  const schirm = ([x, y]) => [(x - box.x) / U, (y - box.y) / U];
  window.Kartenbild = { baue, zeig, ganz, orte, strecke, lkws, rueck, punkt, schirm, XY };
})();
