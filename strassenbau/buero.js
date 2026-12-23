/* Das Büro: Aufträge, Tagesbilanz, Unterhalt und Großprojekte. Maut und Material zeichnet game.js in dieselbe Tafel. */
(function (root) {
'use strict';
const { CLS, T } = root.KP, { LEVELS, DAYS, DAY } = root.SIM, { CARE, PROJECTS } = root.BETRIEB;
const TABS = [['jobs', 'Aufträge'], ['bilanz', 'Bilanz'], ['toll', 'Maut'], ['mat', 'Material'], ['care', 'Unterhalt'], ['proj', 'Projekte']];
const LINES = [['maut', 'Maut'], ['auftrag', 'Aufträge'], ['werbung', 'Werbetafeln'], ['blitzer', 'Blitzer'], ['rast', 'Raststätten'], ['rest', 'Zuschüsse und Prämien'], ['bau', 'Bau und Material'], ['unterhalt', 'Straßen und Knoten erhalten'], ['extras', 'Betrieb der Extras'], ['raeumen', 'Unfälle räumen'], ['projekt', 'Großprojekte']];
const days = s => s < DAY * 0.95 ? `noch ${Math.max(1, Math.round(s / DAY * 24))} Stunden` : `noch ${(s / DAY).toFixed(1).replace('.', ',').replace(',0', '')} Tage`;

/* A: Zugang zum laufenden Spiel und zu den Bausteinen der Oberfläche aus game.js */
function make(A) {
  const { el, price, toast } = A, B = () => A.G().biz, btn = (n, k, f, dis) => { const b = el(`<button class="btn ${k}">${n}</button>`); b.disabled = !!dis; b.onclick = f; return b; };
  const sign = n => (n > 0 ? '+' : n < 0 ? '−' : '') + price(Math.abs(n)); let pick = null, seen = 0;
  const income = d => LINES.reduce((a, [k]) => a + Math.max(0, d[k] || 0), 0);

  const draw = {
    jobs(s) {
      const b = B(), g = A.G(); seen = b.uid; if (g.sandbox) { s.append(el('<p class="sub">Im Sandkasten will niemand etwas von dir.</p>')); return; }
      s.append(el(`<p class="sub">Die Bürgermeister zahlen bar und reden danach gut über dich. ${b.done ? `${b.done} ${b.done > 1 ? 'Aufträge' : 'Auftrag'} erledigt.` : ''}</p>`));
      if (!b.jobs.length) s.append(el('<p class="news">Gerade will keiner etwas. Genieß es.</p>'));
      for (const j of b.jobs) {
        const w = b.where(j), p = b.part(j), c = el(`<section class="job"><p>${b.text(j)}</p><div class="bar"><i style="width:${Math.round(p * 100)}%"></i></div><div class="row"><span>${b.state(j)}</span><span>${days(j.until - g.time)}</span></div><div class="btns"><b class="pay">${price(j.pay)}</b></div></section>`), r = c.querySelector('.btns');
        if (j.k === 'typ') r.append(btn('Aussuchen', 'go', () => A.build(j.type))); else if (w) r.append(btn('Zeigen', 'go', () => A.show(w)));
        r.append(btn('Ablehnen', '', () => { b.refuse(j); redraw(); })); s.append(c);
      }
    },
    bilanz(s) {
      const b = B(), L = [...b.days, b.sheet()], n = Math.min(L.length - 1, pick === null ? L.length - 1 : pick), d = L[n], now = n === L.length - 1, top = Math.max(1, ...L.map(income));
      const name = q => DAYS[q.d % 7], c = el(`<div class="chart" role="group" aria-label="Einnahmen je Tag"></div>`);
      L.forEach((q, i) => { const v = income(q), k = el(`<button class="${i === n ? 'on' : ''}" aria-label="${name(q)}: ${price(v)} eingenommen"><i style="height:${Math.max(3, 100 * v / top)}%"></i><span>${name(q).slice(0, 2)}</span></button>`); k.onclick = () => { pick = i === L.length - 1 ? null : i; redraw(); }; c.append(k); });
      s.append(el(`<p class="sub">Einnahmen je Tag. Tippe auf einen Balken.</p>`), c, el(`<h3 class="mid">${name(d)}${now ? ', bis jetzt' : ''}<b>${price(income(d))}</b></h3>`));
      const t = el('<dl></dl>'); for (const [k, x] of LINES) if (Math.abs(d[k] || 0) >= 0.5) t.append(el(`<dt>${x}</dt>`), el(`<dd>${sign(d[k])}</dd>`)); t.append(el(`<dt class="sum">Bleibt übrig</dt>`), el(`<dd class="sum ${d.net < 0 ? 'neg' : ''}">${sign(d.net)}</dd>`)); s.append(t, el(`<p class="sub">${(d.trips || 0).toLocaleString('de-DE')} Fahrten angekommen, Zufriedenheit ${d.sat} %.</p>`));
      const w = b.worst(3); if (w.length) { s.append(el('<h3 class="mid">Hier geht gerade die meiste Zeit verloren</h3>')); const q = el('<div class="towns"></div>'); for (const r of w) { const k = el(`<button><b>Bei ${r.town.name}</b><span>${CLS[r.L.cls].name}, ${Math.round(r.q * 100)} % Tempo ›</span></button>`); k.onclick = () => A.link(r); q.append(k); } s.append(q); }
    },
    care(s) {
      const b = B(), g = A.G(), P = b.perDay(), all = g.net.links.filter(L => b.mine(L)), km = all.reduce((a, L) => a + b.edges(L).filter(e => !b.own.has(e)).length, 0), base = P.road + P.node, f = CARE[b.care].cost;
      s.append(el(`<p class="sub">Haupt- und Autostraßen gehören dir, also flickst du sie auch. Ab 70 % abwärts kommen die Löcher: Alle fahren langsamer, und keiner zahlt mehr die volle Maut. Um die kleinen Straßen kümmern sich die Orte.</p>`));
      CARE.forEach((c, i) => { const k = el(`<button class="care ${i === b.care ? 'on' : ''}" aria-pressed="${i === b.care}"><b>${c.name}</b><span>${g.sandbox ? 'kostenlos' : price(base * c.cost / f) + ' am Tag'}</span><small>${c.text}</small></button>`); k.onclick = () => { b.care = i; A.store(); redraw(); }; s.append(k); });
      const z = all.reduce((a, L) => a + L.cond * L.len, 0) / Math.max(1, all.reduce((a, L) => a + L.len, 0)), bad = all.filter(L => b.fixCost(L) >= 5).sort((p, q) => p.cond - q.cond), sum = bad.reduce((a, L) => a + b.fixCost(L), 0);
      s.append(el(`<dl><dt>Eigene Straßen</dt><dd>${km} km</dd><dt>Zustand im Schnitt</dt><dd>${km ? Math.round(z * 100) + ' %' : 'noch keine'}</dd><dt>Extras am Straßenrand</dt><dd>${price(P.ex)} am Tag</dd></dl>`));
      if (bad.length) { s.append(btn(`Alles neu asphaltieren · ${price(sum)}`, 'go wide', () => { A.spend(() => bad.forEach(L => b.fix(L))); A.sound('bau'); toast('Frischer Asphalt, so weit das Auge reicht'); redraw(); }, !g.can(sum)));
        const q = el('<div class="towns"></div>'); for (const L of bad.slice(0, 4)) { const [x, y] = L.seq[L.seq.length >> 1], k = el(`<button><b>Bei ${b.near(x, y).name}</b><span>${L.seq.length - 1} km, Zustand ${Math.round(L.cond * 100)} % ›</span></button>`); k.onclick = () => A.link({ L, x, y }); q.append(k); } s.append(q); }
    },
    proj(s) {
      const b = B(), g = A.G(); s.append(el('<p class="sub">Für alle, die nicht wissen, wohin mit dem Geld. Großprojekte werden immer pünktlich fertig und kosten nie mehr als geplant.</p>'));
      for (const id in PROJECTS) {
        const p = PROJECTS[id], q = b.proj[id], lock = !g.sandbox && g.level < p.lvl, done = b.has(id), c = el(`<section class="job ${lock ? 'lock' : ''}"><h3>${p.name}</h3><p>${p.text} <b>${p.gain}</b></p><div class="btns"></div></section>`), r = c.querySelector('.btns');
        if (done) r.append(el(`<b class="pay">Fertig${q.paid > p.cost ? ` für ${price(q.paid)} statt ${price(p.cost)}` : ''}</b>`));
        else if (q && q.ask) { c.insertBefore(el(`<p class="err">${q.ask.text}</p>`), r); r.append(btn(`Zahlen · ${price(q.ask.cost)}`, 'go', () => { b.answer(id, true); redraw(); }, !g.can(q.ask.cost)), btn('Aussitzen', '', () => { b.answer(id, false); redraw(); })); }
        else if (q) { c.insertBefore(el(`<div class="bar"><i style="width:${Math.round(100 * (1 - q.left / q.time))}%"></i></div>`), r); r.append(el(`<b class="pay">Wird gebaut, ${days(q.left)}</b>`)); }
        else if (lock) r.append(el(`<b class="pay">Ab Stufe „${LEVELS[p.lvl].name}“</b>`)); else r.append(btn(`Losbauen · ${price(p.cost)}`, 'go', () => { b.startProj(id); A.sound('bau'); A.store(); redraw(); }, !g.can(p.cost)));
        if (done && id === 'gold') r.append(btn('Aufstellen', 'go', A.gold)); s.append(c);
      }
    },
  };
  let tab = 'jobs', sig = '';
  /* was sich ändern kann, ohne dass jemand tippt */
  const state = () => { const b = B(), g = A.G(); return tab === 'jobs' ? b.jobs.map(j => j.id + b.state(j) + days(j.until - g.time)).join() : tab === 'bilanz' ? (g.time / 6 | 0) + '' : tab === 'care' ? (g.time / 12 | 0) + ',' + g.can(100) : tab === 'proj' ? Object.values(b.proj).map(p => [p.left / 4 | 0, !!p.ask]).join('|') + Object.values(PROJECTS).map(p => g.can(p.cost)) + g.level : ''; };
  function open(t = tab) {
    tab = t; const s = A.sheet(t), row = el('<div class="tabs six"></div>'); for (const [k, n] of TABS) { const b = el(`<button class="${k === t ? 'on' : ''}">${n}${k === 'jobs' && B().jobs.length ? ` (${B().jobs.length})` : k === 'proj' && asks() ? ' !' : ''}</button>`); b.onclick = () => { pick = null; open(k); }; row.append(b); }
    s.append(row); if (draw[t]) { draw[t](s); sig = state(); } else A[t](s);
  }
  const asks = () => Object.values(B().proj).some(p => p.ask);
  function redraw() { const s = document.getElementById('sheetc'), y = s.scrollTop; open(tab); s.scrollTop = y; }
  return { open, tabs: TABS.map(t => t[0]), now(on) { if (draw[on] && on === tab && state() !== sig) redraw(); }, tip: () => asks() || B().jobs.some(j => j.id >= seen), reset() { seen = 0; pick = null; tab = 'jobs'; } };
}
root.BUERO = { make };
})(window);
