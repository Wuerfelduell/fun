/* Sturmnacht: Oberfläche zu nacht.js. Alle halten gemeinsam ein Dach dicht, bis es hell wird. Allein führt man zwei Leute. */
(() => {
  const { Ton, ruck, enge } = Hand, { F, text, kasten, linie, kreis, flaeche, verlauf } = Hand.zeichen, { ziegel } = Hand.bild, N = Nacht;
  const $ = (q) => document.querySelector(q), alle = (q, f) => document.querySelectorAll(q).forEach(f);
  const FARBE = Bande.colors, SCHRIFT = ['#fff', '#fff', '#2b1145', '#2b1145', '#2b1145', '#2b1145'], ORT = 'dachschaden.nacht.v1';
  let s = null, stoss = null, satz = '', sperre = false, leute = 2, stufe = 0;
  const name = (p) => (s.allein ? N.ROLLE[p.rolle].n : Bande.names[p.i]), reihe = (y) => ['unten an der Traufe', 'in der zweiten Reihe', 'in der dritten Reihe', 'oben am First'][y], sichern = () => { try { if (s && !s.ende) localStorage.setItem(ORT, JSON.stringify(s)); else localStorage.removeItem(ORT); } catch (e) { /* ohne Speicher */ } };
  const holen = () => { try { const x = JSON.parse(localStorage.getItem(ORT)); return x && x.v === 1 && Array.isArray(x.L) && x.L.length ? x : null; } catch (e) { return null; } };
  const zeige = (html) => { $('#kopf').hidden = $('#nav').hidden = true; $('#buehne').innerHTML = html; };

  function start(n) {
    $('#modal').hidden = true; const fest = n || (Bande.players > 1 ? Bande.players : 0); if (fest) leute = fest; const alt = holen(); s = null;
    const mal = () => {
      zeige(`<div class="duell"><h1>Sturmnacht</h1><p>Der Wind reißt Ziegel los, der Regen läuft in die Kübel. Ihr seid reihum dran und haltet das Dach gemeinsam dicht, bis es hell wird.</p>${alt ? `<button class="knopf gelb ganz" id="weiter">Angefangene Nacht fortsetzen<small>${alt.allein ? 'allein' : `zu ${alt.L.length}`}, noch ${alt.zuege - alt.vorbei} Böen</small></button>` : ''}<h3>Wie viele Leute?</h3><div class="zahlen">${[1, 2, 3, 4, 5, 6].map((k) => `<button class="knopf ${k === leute ? 'gelb' : 'hell'}" data-n="${k}">${k}</button>`).join('')}</div>${leute === 1 ? '<p class="leise">Allein führst du zwei Leute.</p>' : ''}<h3>Wie schlimm wird es?</h3>${N.STUFE.map((x, i) => `<button class="wahl ${i === stufe ? 'an' : ''}" data-s="${i}"><b>${x.n}</b><small>${x.z}</small></button>`).join('')}<button class="knopf haupt" id="los">Aufs Dach</button><button class="knopf hell" id="zurueck">Zurück</button></div>`);
      alle('[data-n]', (b) => { b.onclick = () => { leute = Number(b.dataset.n); Ton.raste(); mal(); }; }); alle('[data-s]', (b) => { b.onclick = () => { stufe = Number(b.dataset.s); Ton.raste(); mal(); }; }); if ($('#weiter')) $('#weiter').onclick = () => { s = alt; spiel(); };
      $('#los').onclick = () => { s = N.neu(Math.max(2, leute), stufe, leute === 1 ? [0, 0] : null); s.allein = leute === 1; crew(); }; $('#zurueck').onclick = () => (Bande.players > 1 ? Wahl() : UI.start());
    }; mal();
  }
  /** Wer kann was? Steht einmal vor dem Start da, danach auch im Menü. */
  const rollen = () => s.L.map((p) => `<p><span class="wer" style="background:${FARBE[p.i]};color:${SCHRIFT[p.i]}">${s.allein ? N.ROLLE[p.rolle].n : `${Bande.names[p.i]}: ${N.ROLLE[p.rolle].n}`}</span> ${N.ROLLE[p.rolle].z}</p>`).join('');
  const REGELN = '<p>Wer dran ist, hat drei Taten. Ein Schritt ist eine Tat, tippt dazu aufs Dach. Schräge Ziegel sind locker, die nächste Böe trägt sie fort. Durch Löcher regnet es in den Kübel darunter. Ist der voll, läuft das Wasser ins Haus.</p><p>Die Pfeile am Rand zeigen die nächsten zwei Böen. In dieser Reihe reißt jede etwas los und wirft jeden um, der nicht am Seil hängt. Wer umfällt, hat danach eine Tat weniger.</p><p>Aufzug mit Ziegeln: unten ganz links und ganz rechts. Dachluken: unten in der zweiten und fünften Spalte. Eine Plane fängt eine Böe ab, danach ist sie wieder unten.</p>';
  function crew() { UI.fenster(`<h2>Eure Leute</h2>${rollen()}${REGELN}`, [['Los', spiel, 'haupt']]); }
  function menue() { UI.fenster(`<h2>Pause</h2>${rollen()}<details><summary>Regeln</summary>${REGELN}</details>`, [['Nacht abbrechen', () => { sichern(); start(); }], ['Zur Spielauswahl', () => { sichern(); Bande.home(); }], ['Weiter', null, 'haupt']]); }

  // ---------- Zeichnen ----------
  const RX = 28, CW = 304 / N.NX, HIM = 26, BODEN = 78; let H = 320, K = 1, OX = 0;
  /** Hochformat: volle Breite. Quer: ganz hinein, seitlich mittig. */
  const mass = (w, h) => { K = Math.min(w / 360, h / 268); H = h / K; OX = (w / K - 360) / 2; };
  const RH = () => (H - HIM - BODEN) / N.NY, feldOrt = (x, y) => (y < 0 ? [RX + (x + 0.5) * CW, H - 26] : [RX + (x + 0.5) * CW, HIM + (N.NY - y - 0.5) * RH()]);
  function figur(c, x, y, p, t, liegt, an) {
    const g = FARBE[p.i]; c.save(); c.translate(x, y); if (an) { c.beginPath(); c.ellipse(0, 13, 17 + Math.sin(t * 5) * 1.5, 7, 0, 0, 7); c.fillStyle = '#fff'; c.fill(); } if (liegt) { c.translate(0, 6); c.rotate(1.35); }
    if (p.seil) linie(c, [[0, -4], [6, -24], [2, -46]], '#ffcf33', 2.5); kasten(c, -8, 4, 6, 11, '#22303f', 2); kasten(c, 2, 4, 6, 11, '#22303f', 2); kasten(c, -11, -9, 22, 16, g, 6); kasten(c, -11, -3, 22, 3, 'rgba(255,255,255,.75)'); kreis(c, 0, -15, 8, '#e5b48f'); c.beginPath(); c.arc(0, -17, 9.5, Math.PI, 0); c.fillStyle = g; c.fill(); kasten(c, -12, -18, 24, 3.5, g, 2); kreis(c, -3, -13, 1.3, '#2b1145'); kreis(c, 3, -13, 1.3, '#2b1145');
    text(c, s.allein ? String(p.i + 1) : Bande.names[p.i].slice(0, 2), 0, 1.5, 12, SCHRIFT[p.i], 'center', 1); for (let i = 0; i < p.ziegel; i++) kasten(c, 11, 3 - i * 4, 11, 3.2, i % 2 ? '#e07f55' : '#c75a35', 1); c.restore();
  }
  function pfeil(c, K, erste, t) {
    const y = HIM + (N.NY - K.y - 0.5) * RH() + (erste ? -9 : 12), li = K.von === 'W', d = li ? 1 : -1, x0 = li ? 3 : 357, sch = erste ? Math.sin(t * 6) * 1.5 : 0, f = erste ? '#ffcf33' : '#8fb0c8'; flaeche(c, [[x0 + sch * d, y - 6], [x0 + (12 + sch) * d, y - 6], [x0 + (12 + sch) * d, y - 11], [x0 + (23 + sch) * d, y], [x0 + (12 + sch) * d, y + 11], [x0 + (12 + sch) * d, y + 6], [x0 + sch * d, y + 6]], f); text(c, String(K.k), x0 + (9 + sch) * d, y + 0.5, 12, '#17222d', 'center', 1);
  }
  function mal(c, w, h, t) {
    if (!s) return; mass(w, h); c.scale(K, K); kasten(c, 0, 0, w / K, H, '#0f1a26'); c.translate(OX, 0); const rh = RH(), jetzt = performance.now(), e = stoss && jetzt - stoss.t < 1300 ? stoss : null, a = e ? (jetzt - e.t) / 1300 : 1, hell = s.ende === 'gewonnen' ? 1 : s.vorbei / s.zuege * 0.5;
    kasten(c, 0, 0, 360, H, verlauf(c, 0, 0, 0, H * 0.6, hell === 1 ? '#8fc4de' : '#0f1a26', hell === 1 ? '#ffd9a0' : `hsl(212 32% ${17 + hell * 26}%)`)); if (e && e.b.karte.r === 2 && a < 0.12) kasten(c, 0, 0, 360, H, 'rgba(255,255,255,.55)');
    flaeche(c, [[RX - 10, HIM - 5], [360 - RX + 10, HIM - 5], [360 - RX + 6, H - BODEN + 5], [RX - 6, H - BODEN + 5]], '#3a2c22'); kasten(c, RX - 10, HIM - 9, 380 - RX * 2, 7, '#96391d', 3);
    const ziele = sperre ? [] : N.ziele(s);
    for (let y = N.NY - 1; y >= 0; y--) for (let x = 0; x < N.NX; x++) {
      const i = N.id(x, y), X = RX + x * CW, Y = HIM + (N.NY - 1 - y) * rh; let f = s.feld[i]; if (e && a < 0.45) { if (e.b.loch.some(([p, q]) => p === x && q === y)) f = 1; if (e.b.los.some(([p, q]) => p === x && q === y)) f = 0; }
      kasten(c, X, Y, CW, rh, '#241b16'); for (let l = 0; l < 3; l++) kasten(c, X, Y + 6 + l * rh / 3, CW, 4, '#7d5a35');
      if (f < 2) for (let r = 0; r < 2; r++) for (let q = 0; q < 2; q++) { const wk = f === 1 && r + q === 1, fx = X + q * CW / 2, fy = Y + r * rh / 2; c.save(); c.translate(fx + CW / 4, fy + rh / 4); if (wk) { c.rotate((q ? 0.32 : -0.3) + Math.sin(t * 7 + x) * 0.05); c.translate(0, 4); } ziegel(c, -CW / 4, -rh / 4, CW / 2 - 0.5, rh / 2 + 3, (x + y + q) % 2 ? '#b9502d' : '#c75a35'); c.restore(); }
      else if (!s.plane[i]) for (let q = 0; q < 3; q++) { const v = (t * 2.2 + q * 0.33 + x * 0.17) % 1; linie(c, [[X + 13 + q * 13, Y + v * rh], [X + 11 + q * 13, Y + Math.min(rh, v * rh + 9)]], '#8fd0f5', 2); }
      if (s.plane[i]) { flaeche(c, [[X + 1, Y + 4], [X + CW - 1, Y + 2], [X + CW - 1, Y + rh - 3], [X + 1, Y + rh - 5]], 'rgba(47,127,191,.93)'); linie(c, [[X + 6, Y + 8], [X + CW - 9, Y + rh - 10]], '#6fb4e4', 2); kreis(c, X + 6, Y + 8, 2.3, '#ffcf33'); kreis(c, X + CW - 6, Y + rh - 8, 2.3, '#ffcf33'); }
      if (ziele.some(([p, q]) => p === x && q === y)) { c.strokeStyle = 'rgba(255,255,255,.62)'; c.lineWidth = 1.6; c.setLineDash([5, 5]); c.strokeRect(X + 3, Y + 3, CW - 6, rh - 6); c.setLineDash([]); }
    }
    const bo = H - BODEN; kasten(c, RX - 14, bo + 1, 388 - RX * 2, 6, F.zink, 3); kasten(c, RX - 6, bo + 7, 372 - RX * 2, BODEN - 7, '#4b382a'); kasten(c, RX - 6, H - 8, 372 - RX * 2, 8, '#a87a45');
    N.LIFT.forEach((x) => { const X = x ? 360 - RX + 1 : RX - 13; kasten(c, X, bo - rh, 12, H - bo + rh, '#76868f'); for (let q = 0; q < 6; q++) kasten(c, X + 2, bo - rh + 6 + q * 17, 8, 3, '#dbe4e8'); kasten(c, X - 2, bo - rh + 14, 16, 9, '#c75a35', 2); });
    N.LUKE.forEach((x) => { const X = RX + (x + 0.5) * CW; kasten(c, X - 15, bo + 5, 30, 5, '#ffcf33', 2); linie(c, [[X - 7, bo + 10], [X - 12, H - 8]], '#dcb27c', 2.5); linie(c, [[X + 7, bo + 10], [X + 12, H - 8]], '#dcb27c', 2.5); for (let q = 1; q < 5; q++) linie(c, [[X - 7 - q, bo + 8 + q * 12], [X + 7 + q, bo + 8 + q * 12]], '#dcb27c', 2); });
    for (let x = 0; x < N.NX; x++) { const X = RX + (x + 0.5) * CW, v = s.kuebel[x], y0 = bo + 16, hh = 26; c.save(); c.beginPath(); c.moveTo(X - 15, y0); c.lineTo(X + 15, y0); c.lineTo(X + 11, y0 + hh); c.lineTo(X - 11, y0 + hh); c.closePath(); c.fillStyle = '#c9d6de'; c.fill(); c.clip(); kasten(c, X - 16, y0 + hh * (1 - v / N.KUEBEL), 32, hh, v >= N.KUEBEL ? '#e4502e' : '#3f9ad6'); c.restore(); linie(c, [[X - 15, y0], [X + 15, y0]], '#f4f7f9', 2.5); text(c, String(v), X, y0 + 14, 14, v >= N.KUEBEL / 2 ? '#fff' : '#17222d', 'center', 1); if (ziele.some(([p, q]) => p === x && q < 0)) { c.strokeStyle = 'rgba(255,255,255,.62)'; c.lineWidth = 1.6; c.setLineDash([5, 5]); c.strokeRect(X - CW / 2 + 3, bo + 11, CW - 6, BODEN - 22); c.setLineDash([]); } if (e && e.b.rein && a > 0.6 && v >= N.KUEBEL) kreis(c, X, H - 9, 5 + a * 8, 'rgba(88,180,232,.7)'); }
    const da = {}; s.L.forEach((p) => { const q = `${p.x},${p.y}`; (da[q] = da[q] || []).push(p); }); Object.values(da).forEach((l) => l.forEach((p, i) => { let [x, y] = feldOrt(p.x, p.y); x += (i - (l.length - 1) / 2) * Math.min(17, 40 / l.length); if (e && e.b.um.includes(p.i) && a < 0.6) { const [ax] = e.alt[p.i]; x = ax + (x - ax) * enge((a - 0.15) / 0.4, 0, 1); } figur(c, x, y + (p.y < 0 ? 0 : 3), p, t, p.liegt && a > 0.2, p.i === s.am && !sperre && !s.ende); }));
    for (let i = 0; i < 46; i++) { const x = ((i * 83 + t * 260) % 400) - 20, y = (i * 59 + t * 540) % H; linie(c, [[x, y], [x - 5, y - 11]], 'rgba(190,215,232,.28)', 1.2); }
    if (e) { const K = e.b.karte, d = K.von === 'W' ? 1 : -1, y = HIM + (N.NY - K.y - 0.5) * rh; for (let i = 0; i < 12; i++) { const v = (a * 1.7 + i * 0.13) % 1.25, x = d > 0 ? v * 420 - 70 : 430 - v * 420; linie(c, [[x, y - rh / 2 + i * rh / 12], [x - 60 * d, y - rh / 2 + i * rh / 12 + 2]], 'rgba(255,255,255,.6)', 2.5); } e.b.loch.forEach(([x, q], i) => { if (a < 0.4) return; const z = (a - 0.4) / 0.6, [X, Y] = feldOrt(x, q); c.save(); c.translate(X + d * z * 170, Y - Math.sin(z * 3) * 60 + z * 60); c.rotate(z * 9 * d + i); ziegel(c, -13, -12, 26, 24, '#c75a35'); c.restore(); }); }
    else if (!s.ende) { s.karten.slice(0, 2).reverse().forEach((K, i) => pfeil(c, K, i === 1, t)); }
    text(c, s.ende ? (s.ende === 'gewonnen' ? 'Es wird hell' : 'Land unter') : e ? '' : `Nächster Regen: ${s.karten[0].r === 2 ? 'Wolkenbruch' : 'normal'}`, 180, 9, 12.5, s.karten[0].r === 2 && !s.ende ? '#ffcf33' : hell === 1 ? '#17222d' : '#dce8f0', 'center', 1);
  }

  // ---------- Zug ----------
  const TAT = [['flicken', 'Festnageln', 'dreimal treffen'], ['seil', 'Anseilen', 'bis zum nächsten Schritt'], ['plane', 'Plane', ''], ['kuebel', 'Kübel leeren', ''], ['ziegel', 'Ziegel holen', '']];
  function leiste() {
    const p = N.ich(s), n = s.L.length; $('.plaetze').innerHTML = s.L.map((q) => `<div class="${q.i === s.am ? 'dran' : ''} ${SCHRIFT[q.i] === '#fff' ? 'hell' : ''}" style="--f:${FARBE[q.i]}"><b><i></i>${name(q)}</b>${s.allein ? '' : `${N.ROLLE[q.rolle].n}`}${s.allein ? `${q.ziegel} Ziegel` : ''}</div>`).join(''); $('.plaetze').style.gridTemplateColumns = `repeat(${n === 4 ? 4 : Math.min(3, n)},1fr)`;
    $('#wasser').style.width = `${Math.min(100, s.wasser / s.limit * 100)}%`; $('.bar').classList.toggle('voll', s.wasser > s.limit * 0.65); $('#wzahl').textContent = `Wasser im Haus ${s.wasser} von ${s.limit}`; $('#rest').textContent = s.zuege - s.vorbei === 1 ? 'letzte Böe' : `noch ${s.zuege - s.vorbei} Böen`;
    $('.ansage').innerHTML = satz || `<b>${name(p)}</b>: ${s.taten} ${s.taten === 1 ? 'Tat' : 'Taten'} übrig, ${p.ziegel} Ziegel dabei.`;
    const l = TAT.map(([id, t, z]) => { const f = sperre ? ' ' : N.geht(s, id), nn = id === 'flicken' && p.y >= 0 && s.feld[N.id(p.x, p.y)] === 2 ? 'Loch decken' : t, zz = id === 'plane' && !f ? `noch ${s.planen}, zwei Felder` : z; return `<button class="knopf hell" data-t="${id}" ${f ? 'disabled' : ''}>${nn}<small>${f.trim() || zz || '1 Tat'}</small></button>`; }).join('');
    $('.taten').innerHTML = `${l}<button class="knopf" data-t="ende" ${sperre ? 'disabled' : ''} style="background:${FARBE[p.i]};color:${SCHRIFT[p.i]}">Zug beenden<small>dann kommt die Böe</small></button>`; alle('[data-t]', (b) => { b.onclick = () => tat(b.dataset.t); });
  }
  function spiel() {
    satz = ''; sperre = false; stoss = null; sichern(); zeige(`<div class="nacht"><div class="nkopf"><button class="menue" aria-label="Menü">${Zeichen.menue}</button><div class="plaetze"></div></div><div class="pegel"><div class="bar"><em id="wasser"></em></div><span id="wzahl"></span><span id="rest"></span></div><canvas id="dach"></canvas><p class="ansage" aria-live="polite"></p><div class="taten"></div></div>`);
    $('.menue').onclick = menue; const cv = $('#dach'); UI.laufbild(cv, mal);
    cv.onclick = (ev) => { if (sperre || s.ende) return; const r = cv.getBoundingClientRect(); mass(r.width, r.height); const x = Math.floor(((ev.clientX - r.left) / K - OX - RX) / CW), Y = (ev.clientY - r.top) / K, y = Y > H - BODEN + 4 ? -1 : N.NY - 1 - Math.floor((Y - HIM) / RH()); if (x < 0 || x >= N.NX || y >= N.NY) return; const p = N.ich(s); if (p.x === x && p.y === y) return; if (N.gehen(s, x, y)) { satz = ''; Ton.klopf(); sichern(); leiste(); } else { satz = s.taten < 1 ? 'Keine Tat übrig. Zug beenden.' : y < 0 && p.y >= 0 ? 'Auf den Dachboden geht es nur durch eine Luke.' : 'So weit kommst du mit einem Schritt nicht.'; Ton.nein(); leiste(); } }; leiste();
  }
  function tat(id) {
    if (sperre || s.ende) return; const p = N.ich(s); if (id === 'ende') return boe(); if (N.geht(s, id)) return;
    if (id === 'flicken') { const loch = s.feld[N.id(p.x, p.y)] === 2; sperre = true; Hand.start('schlag', { fest: true, titel: loch ? 'Loch decken' : 'Festnageln', wind: p.rolle === 3 ? 0.05 : 0.25 + s.stufe * 0.2, wer: { name: name(p), farbe: FARBE[p.i], schrift: SCHRIFT[p.i] } }, (r) => { sperre = false; const e = N.flicken(s, r.tr); satz = { fest: 'Sitzt fest.', locker: 'Der Ziegel liegt, ist aber noch locker.', bruch: 'Der Ziegel ist zerbrochen, das Loch bleibt.', daneben: 'Daneben, der Ziegel bleibt locker.' }[e]; if (e === 'fest') Ton.hell(); sichern(); leiste(); }); return; }
    N.tun(s, id); satz = ''; ({ seil: Ton.klick, plane: () => Ton.ton(300, 0.3, 'sawtooth', 0.05, 0, 700), kuebel: () => Ton.ton(900, 0.4, 'sine', 0.1, 0, 200), ziegel: Ton.klong })[id](); sichern(); leiste();
  }
  function boe() {
    const alt = {}; s.L.forEach((p) => { alt[p.i] = feldOrt(p.x, p.y); }); const b = N.boe(s); stoss = { b, alt, t: performance.now() }; sperre = true; Ton.rausch(500 + b.karte.k * 260, 0.11); ruck(60); if (b.karte.r === 2) Ton.krach();
    const teile = [`Böe aus ${b.karte.von === 'W' ? 'Westen' : 'Osten'}, ${reihe(b.karte.y)}.`]; if (b.weg.length) teile.push('Die Plane hat sie abgefangen.'); if (b.loch.length) teile.push(b.loch.length === 1 ? 'Ein neues Loch.' : `${b.loch.length} neue Löcher.`); if (b.um.length) teile.push(`${b.um.map((i) => name(s.L[i])).join(' und ')} hat es umgeworfen.`); if (b.rein) teile.push(`${b.rein} Liter laufen ins Haus.`); satz = teile.join(' '); leiste(); sichern();
    setTimeout(() => { Ton.rausch(0); if (!$('#dach')) return; if (s.ende) return schluss(); sperre = false; satz = `${satz} <b>Jetzt ${name(N.ich(s))}.</b>`; leiste(); }, 1350);
  }
  function schluss() {
    const g = s.ende === 'gewonnen'; if (g) { Ton.fertig(); [...new Set(s.L.map((p) => p.wer))].forEach((i) => Bande.win(i)); } else Ton.krach(); const best = (k) => { const m = Math.max(...s.L.map((p) => p[k])); return m ? s.L.filter((p) => p[k] === m).map(name).join(' und ') + ` (${m})` : 'niemand'; }; satz = ''; leiste(); $('.taten').innerHTML = '';
    UI.fenster(`<h2>${g ? 'Es wird hell, das Haus steht' : 'Das Wasser steht im Haus'}</h2><p>${g ? `Nur ${s.wasser} von ${s.limit} Litern sind hineingelaufen. Alle haben gewonnen.` : s.zuege - s.vorbei > 0 ? `${s.zuege - s.vorbei === 1 ? 'Eine Böe hat' : `${s.zuege - s.vorbei} Böen haben`} noch gefehlt.` : 'Die allerletzte Böe war zu viel.'}</p><table><tr><td>Meiste Stellen geflickt</td><td>${best('geflickt')}</td></tr><tr><td>Meiste Liter hinausgetragen</td><td>${best('geleert')}</td></tr></table>`, [['Noch eine Nacht', () => { const n = s.L.length, a = s.allein; s = N.neu(n, s.stufe, a ? [0, 0] : null); s.allein = a; crew(); }, 'haupt'], ['Anderes Wetter', () => start(s.allein ? 1 : s.L.length)], ['Zur Spielauswahl', () => Bande.home()]]);
  }
  /** Aus der App mit mehreren Leuten: zuerst wählen, ob miteinander oder gegeneinander. */
  function Wahl() { const n = Bande.players; zeige(`<div class="start"><canvas id="titelbild"></canvas><h1>Dachschaden</h1><p>Zu ${['', '', 'zweit', 'dritt', 'viert', 'fünft', 'sechst'][n]} an einem Handy, reihum.</p><button class="knopf gelb" id="sturm">Sturmnacht<small>Miteinander: ein Dach dicht halten</small></button><button class="knopf blau" id="wett">Dachgleiche<small>Gegeneinander: Handgriffe um die Wette</small></button><button class="knopf hell" id="heim">Zur Spielauswahl</button></div>`); $('#sturm').onclick = () => start(n); $('#wett').onclick = () => Wette.start(n); $('#heim').onclick = () => Bande.home(); UI.laufbild($('#titelbild'), Bilder.kopf); }
  window.Sturm = { start, wahl: Wahl, FARBE, SCHRIFT, get s() { return s; } };
})();
