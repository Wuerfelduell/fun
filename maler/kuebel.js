/* Ein Kübel für alle: gemeinsam einen Farbton treffen. Jeder hat nur seine Pasten und sieht nur die nasse Farbe.
   Fünf Kunden, je bis zu drei Sterne. Zwischendurch steigt der Kater hinein. */
(() => {
  const { ri, wahl, misch: mischen, Ton, ruck, enge } = Hand, { kasten, kreis, linie, text } = Hand.zeichen, P = Farbe.PASTE;
  const REIHE = ['rot', 'blau', 'gelb', 'schwarz', 'pink', 'ocker'], KUNDEN = 5;
  const NAMEN = ['Müdes Krokodil', 'Montagmorgen', 'Omas Badehaube', 'Nasser Hund', 'Fast noch Banane', 'Verliebter Flamingo', 'Donau bei Regen', 'Sonnenbrand am Neusiedler See', 'Vergessener Tee', 'Schlumpf in Pension', 'Leberkäs, Tag drei', 'Radler im Schatten', 'Marillenknödel innen', 'Der gute Teppich', 'Frosch mit Matura', 'Kaugummi unterm Tisch', 'Schwiegermutters Vorhang', 'Karottenkuchen', 'Regenwurm im Smoking', 'Gewitter über Linz'];
  const STUFE = [['Gemütlich', 8], ['Ordentlich', 10], ['Streng', 12]];
  let lauf = 0;
  const verteile = (n) => { const l = Array.from({ length: n }, () => []); REIHE.forEach((p, i) => l[i % n].push(p)); return l; };
  const zuege = (n) => Math.max(9, n * 2);
  /** Wunschton, der sich mit den Zügen ausgeht. */
  function wunsch(n, alt) { for (;;) { const r = {}, k = ri(2, 3); mischen(Object.keys(P)).slice(0, k).forEach((p) => { r[p] = p === 'schwarz' ? ri(1, 2) : ri(1, 4); }); const f = Farbe.misch(r); if (alt.every((a) => Farbe.abstand(a, f) > 16) && Farbe.lab(f)[0] > 32) return { r, f }; } }
  const wertung = (de) => (de <= 4.5 ? 3 : de <= 10 ? 2 : de <= 18 ? 1 : 0);

  function neu(n, stufe) {
    if (stufe === undefined) { UI.mehr(n); UI.fenster('<h2>Wie streng sind die Kunden?</h2><p>Fünf Kunden, jeder vergibt bis zu drei Sterne.</p>', [...STUFE.map(([t, z], i) => [`${t}<small>${z} von 15 Sternen reichen</small>`, () => { Bild.halt(); neu(n, i); }, i === 0 ? 'gelb' : '']), ['Zurück', null]]); return; }
    const ich = ++lauf, b = UI.leer(), hat = verteile(n), S = { n, stufe, kunde: 0, sterne: [], zug: 0, wer: ri(0, n - 1), alt: [], namen: mischen(NAMEN).slice(0, KUNDEN) };
    b.innerHTML = `<div class="runde" style="background:var(--nacht)"><div class="rkopf"><div class="plaetze"></div><button class="menue" aria-label="Menü">${Zeichen.menue}</button></div><div class="ansage" aria-live="polite"></div><canvas></canvas><div class="taten"></div><div class="taten"></div></div>`;
    const cv = b.querySelector('canvas'), c = cv.getContext('2d'), an = b.querySelector('.ansage'), [t1, t2] = b.querySelectorAll('.taten'), max = zuege(n);
    let sc = 1, ox = 0, H = 300, spr = [], dreh = 0, zeig = null, menge = 1, kater = 0, ruhe = false;
    const mass = () => { const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); if (!r.width) return; cv.width = r.width * d; cv.height = r.height * d; const k = Math.min(r.width / 360, r.height / 260); H = r.height / k; ox = (r.width / k - 360) / 2; sc = k * d; };
    const beob = new ResizeObserver(mass); beob.observe(cv); mass();
    const schrift = (i) => (i === 2 || i === 4 || i === 5 ? '#2b1145' : '#fff'), nassf = () => Farbe.misch(S.r, S.weiss, true);
    function kunde() { const w = wunsch(n, S.alt); S.ziel = w.f; S.loesung = w.r; S.alt.push(w.f); S.r = {}; Object.keys(P).forEach((p) => { S.r[p] = 0; }); S.weiss = 1; S.weissNoch = 3; S.zug = 0; S.probe = null; S.foehn = 1; S.kater = S.kunde % 2 ? ri(3, max - 3) : -1; zeig = nassf(); runde(); }
    function kopf() { b.querySelector('.plaetze').innerHTML = Array.from({ length: n }, (_, i) => `<div class="${i === S.wer ? 'dran' : ''}" style="--f:${Bande.colors[i]};--s:${schrift(i)}">${Bande.names[i]}<b>${hat[i].map((p) => `<i style="display:inline-block;width:11px;height:11px;border-radius:50%;margin:3px 1px 0;border:1.5px solid ${i === S.wer ? schrift(i) : '#fff'};background:${P[p].zeig}"></i>`).join('')}</b></div>`).join(''); }
    function runde(t) {
      menge = 1; ruhe = false; kopf(); an.innerHTML = t || `${Bande.names[S.wer]} ist dran. Noch ${max - S.zug} ${max - S.zug === 1 ? 'Zug' : 'Züge'}, dann holt der Kunde den Kübel.`; knoepfe();
    }
    function knoepfe() {
      const i = S.wer;
      t1.classList.toggle('viele', hat[i].length > 3);
      t1.innerHTML = [...hat[i], 'weiss'].map((p) => `<button class="knopf" data-p="${p}" ${p === 'weiss' && !S.weissNoch ? 'disabled' : ''} style="background:${p === 'weiss' ? '#fff' : P[p].zeig};color:${p === 'weiss' || p === 'gelb' || p === 'ocker' ? '#1c2540' : '#fff'}">${p === 'weiss' ? 'Weiß' : P[p].name}</button>`).join('');
      t2.innerHTML = `<button class="knopf" data-m>${menge} ${menge === 1 ? 'Spritzer' : 'Spritzer'}<small>tippen für mehr</small></button><button class="knopf" data-n>Nichts dazu</button><button class="knopf" data-f ${S.foehn ? '' : 'disabled'}>Föhnen<small>${S.foehn ? 'einmal' : 'verbraucht'}</small></button><button class="knopf gelb" data-x>Passt!</button>`;
      t1.querySelectorAll('[data-p]').forEach((k) => { k.onclick = () => { if (ruhe) return; dazu(k.dataset.p, k.dataset.p === 'weiss' ? 1 : menge); weiter(); }; });
      t2.querySelector('[data-m]').onclick = () => { menge = menge % 3 + 1; knoepfe(); Ton.raste(); };
      t2.querySelector('[data-n]').onclick = () => { if (!ruhe) weiter(); };
      t2.querySelector('[data-f]').onclick = () => { S.foehn = 0; S.probe = Farbe.misch(S.r, S.weiss); Ton.rausch(1500, 0.05); setTimeout(() => Ton.rausch(0), 350); knoepfe(); an.textContent = 'Unten auf der Karte klebt jetzt eure trockene Probe.'; };
      t2.querySelector('[data-x]').onclick = () => { if (!ruhe) abgabe(); };
    }
    function dazu(p, m) { if (p === 'weiss') { S.weiss += 0.25; S.weissNoch--; } else S.r[p] += m; for (let i = 0; i < m; i++) spr.push({ f: p === 'weiss' ? '#fff' : P[p].zeig, t: -i * 0.18, x: ri(-26, 26), y: ri(-16, 16) }); Ton.platsch(); ruck(15); }
    function weiter() {
      ruhe = true; S.zug++;
      setTimeout(() => {
        if (ich !== lauf) return;
        if (S.zug >= max) { abgabe(true); return; }
        S.wer = (S.wer + 1) % n;
        if (S.zug === S.kater) { const p = wahl(Object.keys(P).filter((q) => q !== 'schwarz')); kater = 1.6; dazu(p, 1); Ton.ton(620, 0.4, 'sawtooth', 0.05, 0.1, 380); runde(`Der Kater ist mit ${P[p].name} an den Pfoten in den Kübel gestiegen! ${Bande.names[S.wer]} ist dran.`); } else runde();
      }, 420);
    }
    function abgabe(zeit) {
      ruhe = true; const f = Farbe.misch(S.r, S.weiss), de = Farbe.abstand(f, S.ziel), st = wertung(de), soll = Object.entries(S.loesung).map(([p, m]) => `${m} ${P[p].name}`).join(', '); S.sterne.push(st); S.probe = f;
      const summe = S.sterne.reduce((a, q) => a + q, 0), aus = S.kunde === KUNDEN - 1, ziel = STUFE[stufe][1], gew = summe >= ziel; (st > 1 ? Ton.fertig : Ton.dumpf)();
      const karte = `<div class="wahl2"><div class="karte"><span class="feld" style="--f:${Farbe.css(S.ziel)};min-height:74px"></span><span class="schrift"><b>Bestellt</b></span></div><div class="karte"><span class="feld" style="--f:${Farbe.css(f)};min-height:74px"></span><span class="schrift"><b>Geliefert</b></span></div></div>`;
      UI.fenster(`<h2>${zeit ? 'Der Kunde nimmt den Kübel mit' : ['Das ist eine andere Farbe', 'Mit viel gutem Willen', 'Fast nicht zu unterscheiden', 'Genau getroffen'][st]}</h2><div class="sterne">${'★'.repeat(st)}<i>${'★'.repeat(3 - st)}</i></div>${karte}<p>Abstand ${Hand.zahl(de)}. So ging es auf: ${soll}.</p><p><b>${summe} ${summe === 1 ? 'Stern' : 'Sterne'} bisher, ihr braucht ${ziel}.</b></p>`, [[aus ? 'Zum Ergebnis' : 'Nächster Kunde', () => { if (!aus) { S.kunde++; S.wer = (S.wer + 1) % n; kunde(); return; } if (gew) for (let i = 0; i < n; i++) Bande.win(i); UI.fenster(`<h2>${gew ? 'Geschafft, alle Kunden sind versorgt' : 'Die Kunden gehen zum Baumarkt'}</h2><div class="sterne">${S.sterne.map((q) => '★'.repeat(q)).join('')}</div><p>${summe} von 15 Sternen, gebraucht hättet ihr ${ziel}.</p>`.replace('gebraucht hättet ihr', gew ? 'nötig waren' : 'gebraucht hättet ihr'), [['Noch einmal', () => neu(n, stufe), 'blau'], ['Anderes Spiel wählen', () => { lauf++; UI.mehr(n); }], ['Andere Spiele', () => Bande.home()]]); }, 'blau']]);
    }
    b.querySelector('.menue').onclick = () => UI.fenster('<h2>Ein Kübel für alle</h2><p>Trefft zusammen den Ton auf der Karte. Wer dran ist, gibt von seinen Pasten etwas dazu oder lässt es bleiben.</p><p>Im Kübel ist die Farbe nass und wirkt dunkler. Den Föhn habt ihr je Kunde nur einmal. Weiß reicht für dreimal aufhellen. Wer meint, dass es stimmt, sagt „Passt!“.</p>', [['Weiter', null, 'gelb'], ['Spiel beenden', () => { lauf++; UI.mehr(n); }], ['Andere Spiele', () => Bande.home()]]);
    let t0 = performance.now();
    const bild = (t) => {
      if (ich !== lauf || !cv.isConnected) { beob.disconnect(); return; }
      const dt = enge((t - t0) / 1000, 0, 0.05); t0 = t; dreh += dt * (1 + spr.length); zeig = Farbe.mitte(zeig, nassf(), Math.min(1, dt * 3));
      c.setTransform(sc, 0, 0, sc, ox * sc, 0); kasten(c, -200, 0, 760, H, '#dfe8f3'); kasten(c, -200, H - 34, 760, 34, '#b98a58'); kasten(c, -200, H - 34, 760, 5, '#d3a773');
      const kh = enge(H - 28, 200, 330), kb = 136; kasten(c, 14, 18, kb, kh, 'rgba(38,50,79,.2)', 6); kasten(c, 10, 14, kb, kh, '#fff', 6); const f1 = kh * 0.44, f2 = kh * 0.3;
      kasten(c, 18, 22, kb - 16, f1, Farbe.css(S.ziel)); kasten(c, 18, 22 + f1, kb - 16, f2, S.probe ? Farbe.css(S.probe) : '#eef1f5'); if (!S.probe) text(c, 'trockene Probe', 10 + kb / 2, 22 + f1 + f2 / 2, 14, '#54627f', 'center');
      const w = S.namen[S.kunde].split(' '), z = ['']; c.font = '700 14px "Familjen Grotesk Variable",sans-serif'; w.forEach((q) => { const v = z[z.length - 1]; if (v && c.measureText(`${v} ${q}`).width > kb - 18) z.push(q); else z[z.length - 1] = v ? `${v} ${q}` : q; }); z.slice(0, 2).forEach((q, i) => text(c, q, 18, 22 + f1 + f2 + 14 + i * 16, 14, '#1c2540', 'left', 1));
      for (let i = 0; i < KUNDEN; i++) { const q = S.sterne[i]; kreis(c, 180 + i * 38, 24, 14, i === S.kunde ? '#ffc93c' : q === undefined ? '#c3d2e4' : '#fff'); text(c, q === undefined ? i + 1 : `${q}★`, 180 + i * 38, 25, 13.5, '#1c2540', 'center', 1); }
      const x = 254, y = 44 + (H - 60) / 2, r = Math.min(92, (H - 74) / 2); kreis(c, x + 4, y + 6, r + 8, 'rgba(38,50,79,.18)'); kreis(c, x, y, r + 8, '#f5f7fa'); kreis(c, x, y, r + 3, '#c3ccd8'); kreis(c, x, y, r, Farbe.css(zeig.map(Math.round)));
      c.save(); c.beginPath(); c.arc(x, y, r, 0, 7); c.clip(); for (let i = spr.length - 1; i >= 0; i--) { const s = spr[i]; s.t += dt; if (s.t < 0) continue; if (s.t > 1.5) { spr.splice(i, 1); continue; } const k = 1 - s.t / 1.5; c.globalAlpha = k; for (let j = 0; j < 14; j++) { const v = dreh * 2 - j * 0.24 * s.t * 2, rr = 14 + Math.hypot(s.x, s.y) + j * 1.6; kreis(c, x + s.x * k + Math.cos(v) * rr * s.t, y + s.y * k + Math.sin(v) * rr * s.t, (9 - j * 0.45) * k + 1, s.f); } } c.globalAlpha = 0.2; c.strokeStyle = '#fff'; c.lineWidth = 5; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(x, y, r * (0.25 + i * 0.26), dreh + i, dreh + i + 1.4); c.stroke(); } c.restore();
      if (kater > 0) { kater -= dt; const a = Math.sin(Math.min(1, (1.6 - kater) * 1.6) * Math.PI / 2) * (kater < 0.4 ? kater / 0.4 : 1); c.save(); c.translate(x, y + r + 60 - a * (r + 50)); kasten(c, -30, 0, 60, 120, '#e59a45', 26); kreis(c, 0, -8, 32, '#e59a45'); Hand.zeichen.flaeche(c, [[-30, -20], [-26, -50], [-6, -36]], '#e59a45'); Hand.zeichen.flaeche(c, [[30, -20], [26, -50], [6, -36]], '#e59a45'); kreis(c, -12, -12, 6, '#1c2540'); kreis(c, 12, -12, 6, '#1c2540'); kreis(c, 0, 0, 3.5, '#d6287f'); linie(c, [[-14, 6], [-38, 2]], '#fff', 1.6); linie(c, [[14, 6], [38, 2]], '#fff', 1.6); c.restore(); }
      requestAnimationFrame(bild);
    };
    kunde(); requestAnimationFrame(bild); Kuebel.test = S;
  }
  window.Kuebel = { neu, wunsch, wertung, verteile, zuege };
})();
