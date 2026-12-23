/* Handspiele: eine kleine Geschicklichkeitsprüfung je Handgriff.
   Jedes Spiel bekommt { key, j, c, titel, text, …, fertig(patzer), ab() }. Welches Teil welches Spiel hat, steht in griffplan.js.
   Patzer: 0 = sauber (spart Zeit), 1 = geht noch, ab 2 = Pfusch (kostet Zeit und Sterne). */
(() => {
  const { box, disc, ring, P, L, hose, rays, gear, fins, vf } = Zeichne, { enge, brumm, takt, halten, finger, kreisen } = Griff;
  const $ = (q) => document.querySelector(q), O = '#23282b', BOD = '#c9cfca', BLAU = '#3d5f7d', rnd = (a, b) => a + Math.random() * (b - a);
  const tx = (x, y, s, g = 18, f = '#1f2a26', an = 'middle', e = '') => `<text x="${x}" y="${y}" text-anchor="${an}" font-size="${g}" font-family="Barlow Condensed" font-weight="600" fill="${f}" ${e}>${s}</text>`;
  const grund = (f = BOD, h = 220) => `<rect width="360" height="${Math.max(h, 400)}" fill="${f}"/>`;
  const at = (q, o) => { const e = $(q); if (e) for (const k in o) e.setAttribute(k, o[k]); }, dreh = (q, s) => at(q, { transform: s });
  const taste = (t, id = 'gk', art = 'gelb') => `<button class="knopf ${art} breit" id="${id}">${t}</button>`, reihe = (...t) => `<div class="reihe">${t.join('')}</div>`;
  const sag = (t, art = '') => { const e = $('#gt'); if (e) { e.innerHTML = t; e.className = `gt ${art || 'leise'}`; } };
  const balken = `<rect x="8" y="8" width="284" height="7" rx="3.500" fill="#24312b" opacity=".35"/><rect id="gb" x="8" y="8" width="0" height="7" rx="3.500" fill="#f2b632"/>`, fort = (q) => at('#gb', { width: enge(q, 0, 1) * 284 });

  let spiel = null;
  function rahmen(name, o, bild, unten = '', vb = '0 0 300 220') {
    const kann = (Spiel.G.koennen || {})[name] || 0, kenn = kann >= 4 && !o.neu ? taste('Kann ich schon<small>ohne Zeitbonus</small>', 'gkann', 'hell') : ''; spiel = { name, o, ende: false, zu: o.platz ? o.platz.zu : UI.zu };
    // Am Lackplatz läuft das Spiel direkt auf der Bühne statt in einem Fenster
    if (o.platz) o.platz.spiel({ ...o, bild, unten, vb, kenn }); else UI.modal(`<h2>${o.titel}</h2><p class="gt leise" id="gt">${o.text}</p><svg class="bild griff ${name === 'folge' ? 'klein' : vb === '0 0 300 220' ? '' : 'hoch'}" id="gs" viewBox="${vb}">${bild}</svg>${unten}${reihe(taste('Abbrechen', 'gab', 'hell'), kenn)}`, { fest: true });
    if ($('#gab')) $('#gab').onclick = abbruch;
    if (o.leinwand) { const e = $('#gs'), q = Math.min(2, window.devicePixelRatio || 1); e.feld = o.leinwand; e.width = e.feld[0] * q; e.height = e.feld[1] * q; e.getContext('2d').scale(q, q); }
    if ($('#gkann')) $('#gkann').onclick = () => { if (!spiel.ende) { spiel.ende = true; spiel.zu(); o.fertig(1); } };
    return $('#gs');
  }
  function schluss(f, t) {
    const s = spiel; if (!s || s.ende) return; s.ende = true; const g = Spiel.G;
    if (!f) { g.koennen = g.koennen || {}; g.koennen[s.name] = (g.koennen[s.name] || 0) + 1; Ton.sauber(); } else Ton.klack();
    sag(t || (f > 1 ? 'Fertig, aber das war Pfusch.' : f ? 'Fertig. Geht noch sauberer.' : 'Sauber!'), f > 1 ? 'rot' : 'gut');
    setTimeout(() => { s.zu(); s.o.fertig(f); }, f ? 1150 : 700);
  }
  /** Handspiel ohne Ergebnis beenden */
  function abbruch() { if (!spiel || spiel.ende) return; spiel.ende = true; spiel.zu(); spiel.o.ab(); }
  const vorbei = () => !spiel || spiel.ende;

  /** Ausschnitt der Baugruppe ab (x, y): alles, was noch dran ist. Das Teil selbst liegt in #gteil. */
  const szene = (o, x, y) => { const [s, t] = o.key.split('.'), z = (p) => (p.id === t ? (o.ohne || o.stil === 'riemen' ? '' : `<g id="gteil">${p.d(o.c, o.j)}</g>`) : p.d(o.c, o.j)); return `<g transform="translate(${-x} ${-y})">${SCENES[s].bg(o.c, o.j)}${teile(s, o.c, o.j).map((p) => schicht(s, p.id, o.c, o.j) + (p.id === t || !o.j.raus.includes(`${s}.${p.id}`) ? z(p) : '')).join('')}</g>`; };
  const mitte = (x, y) => [enge(x - 150, 0, 60), enge(y - 110, 0, 180)];
  // Senkrechte Kraftanzeige mit grünem Bereich
  const kraft = (x) => `<rect x="${x}" y="22" width="17" height="184" rx="8.500" fill="#24312b"/><rect id="kz" x="${x}" width="17" fill="#57b36a"/><path id="kn" d="M${x - 5} 0h27" stroke="#f2b632" stroke-width="6" stroke-linecap="round"/>`;
  const zeigKraft = (v, m, b) => { at('#kz', { y: 206 - (m + b) * 184, height: b * 368 }); dreh('#kn', `translate(0 ${206 - enge(v, 0, 1) * 184})`); };

  // ---------- Hammer: Halten hebt, Loslassen schlägt ----------
  function hammer(o) {
    const n = o.schlaege || 4, [px, py] = o.punkt, [X, Y] = mitte(px, py + 30), lx = px - X, ly = py - Y, s = lx > 165 ? -1 : 1; let k = 0, gut = 0, f = 0, m = .36, frei = true;
    const svg = rahmen('hammer', { text: 'Leichte Schläge lösen, harte zerstören. Halten hebt den Hammer, loslassen schlägt zu.', ...o }, szene(o, X, Y) + `<g transform="translate(${lx} ${ly}) scale(${s} 1)"><g id="hh"><path d="M6 -44L142 -30v15L6 -28Z" fill="#b98a52" stroke="${O}" stroke-width="1.600"/><rect x="-13" y="-56" width="27" height="56" rx="5" fill="url(#mStahl)" stroke="${O}" stroke-width="1.600"/></g><g id="hb" opacity="0"><path d="M-22 -8L-38 -16M22 -8L38 -16M-24 4L-42 6M24 4L42 6" stroke="#f2b632" stroke-width="5" stroke-linecap="round"/></g></g>${kraft(lx > 165 ? 271 : 12)}`, reihe(taste('Halten, dann loslassen')));
    const heb = (v) => dreh('#hh', `rotate(${v * 58} 142 -22)`); zeigKraft(0, m, .09);
    halten([$('#gk'), svg], (dt) => { if (!frei || vorbei()) return; k = Math.min(1, k + dt * .95); heb(k); zeigKraft(k, m, .09); }, () => {
      if (!frei || vorbei() || k < .08) { k = 0; heb(0); return; } frei = false; const v = k; k = 0; let r = v;
      takt(svg, (dt) => {
        r -= dt * 9; heb(Math.max(0, r)); if (r > 0) return true;
        at('#hb', { opacity: 1 }); setTimeout(() => at('#hb', { opacity: 0 }), 130); brumm(v * 50); Ton.tack(.5 + v); if (v > .6) Ton.klong();
        if (Math.abs(v - m) <= .1) { gut++; at('#gteil', { transform: `translate(0 ${gut * 2.5})` }); if (gut >= n) return schluss(Math.min(3, f), f ? '' : o.gut || 'Sauber gelöst!'), false; sag(gut === n - 1 ? 'Es bewegt sich. Noch einer.' : `Gut. Noch ${n - gut}.`, 'gut'); m = rnd(.26, .52); } else if (v > m) { f++; Ton.nein(); sag(o.fest || 'Zu fest! Du triffst Alu und Gummi, nicht nur Rost.', 'rot'); } else sag('Zu zaghaft, da rührt sich nichts.');
        zeigKraft(0, m, .09); frei = true; return false;
      });
    });
  }

  // ---------- Druck: Anzeige im grünen Bereich halten ----------
  const PRESSEN = {
    kolben: { bild: () => grund() + L('M66 46V60', '#3a4145', 7) + P('M36 12h60v34H36z', '#eef2ec') + '<rect id="pb" x="38" width="56" fill="#d9b23c" opacity=".85"/>' + L('M36 20h60', '#c23a2d', 1.6) + tx(104, 25, 'MAX', 13, '#c23a2d', 'start') + P('M26 58H240V190H214V88H134V94H50V160H134V190H26Z') + '<rect x="50" y="95" width="84" height="64" fill="#d9b23c"/>' + `<g id="pk">${box(96, 95, 64, 64, 4, 'url(#mStahl)') + L('M150 95V159M144 95V159', O, 1.2, .5) + box(160, 100, 8, 54, 2, BLAU)}</g><rect id="ps" y="121" height="12" fill="url(#mStahl)" stroke="${O}"/>` + box(204, 100, 9, 54, 2, BLAU) + `<path d="M240 127h12" stroke="${O}" stroke-width="7"/><path id="pg" d="M254 104V150" stroke="${BLAU}" stroke-width="8" stroke-linecap="round"/>`,
      mal: (p, v) => { dreh('#pk', `translate(${-44 * p} 0)`); at('#ps', { x: 168 - 44 * p, width: 36 + 44 * p }); at('#pb', { y: 44 - 8 - p * 14 - v * 3, height: 8 + p * 14 + v * 3 }); dreh('#pg', `translate(0 127) scale(1 ${Math.cos(p * 40)}) translate(0 -127)`); } },
    presse: { bild: () => grund() + box(26, 20, 214, 18, 4, BLAU) + box(30, 38, 13, 166, 2, BLAU) + box(222, 38, 13, 166, 2, BLAU) + '<rect x="98" y="118" width="72" height="90" fill="#1f2426"/>' + P('M62 118h36v74H62zM170 118h36v74h-36z', 'url(#mGuss)') + box(30, 192, 68, 13, 2, BLAU) + box(170, 192, 65, 13, 2, BLAU) + `<g id="pl">${box(98, 0, 72, 34, 3, 'url(#mStahl)') + '<rect x="112" y="1" width="44" height="32" fill="#4b5357"/>' + disc(111, 17, 7, '#e4e9ea') + disc(157, 17, 7, '#e4e9ea') + box(119, 0, 30, 34, 2, 'url(#mGuss)') + '<rect x="126" y="0" width="16" height="34" fill="#1f2426"/>'}</g><g id="pr">${box(98, -12, 72, 12, 2, '#c9a24a') + box(120, -140, 28, 128, 3, 'url(#mStahl)')}</g>` + box(26, 20, 214, 18, 4, BLAU),
      mal: (p, v, o) => { const y = (o.rein ? 74 : 138) + p * (o.rein ? 64 : 54); dreh('#pl', `translate(0 ${y})`); dreh('#pr', `translate(0 ${y - 4 + v * 4})`); } },
    abzieher: { bild: () => grund() + P('M0 44h46v136H0z', 'url(#mGuss)') + box(20, 101, 124, 22, 3, 'url(#mStahl)') + `<g id="pa">${box(72, 52, 32, 120, 5, 'url(#mGuss)', vf(72, 54, 32, 116, 4)) + P('M62 42h142v12H78v14H62zM62 182h142v-12H78v-14H62z', BLAU) + box(196, 36, 18, 152, 4, BLAU)}</g>` + box(144, 106, 98, 12, 2, 'url(#mStahl)', vf(150, 107, 88, 10, 16)) + `<path id="ph" d="M246 80V144" stroke="${O}" stroke-width="8" stroke-linecap="round"/>`,
      mal: (p, v) => { dreh('#pa', `translate(${p * 46} 0)`); dreh('#ph', `translate(0 112) scale(1 ${Math.cos(p * 40 + v)}) translate(0 -112)`); } },
    gelenk: { bild: () => grund() + `<g id="pp">${box(150, 163, 150, 17, 6, 'url(#mStahl)') + disc(160, 172, 25, 'url(#mGuss)') + P('M144 138h32l9 20h-50z', '#2a2f32') + P('M150 72h20l-3 70h-14z', 'url(#mStahl)') + L('M150 78h20M150 84h20M150 90h20', O, 1, .5)}</g>` + `<path fill-rule="evenodd" d="M0 94h182q26 0 26 21t-26 21H0ZM151 94l2 42h14l2 -42z" fill="url(#mGuss)" stroke="${O}" stroke-width="1.600"/>` + L('M96 146V48H160', BLAU, 15) + box(92, 138, 50, 13, 3, BLAU) + `<g id="ph">${box(153, 24, 14, 46, 2, 'url(#mStahl)', fins(153, 28, 14, 40, 8)) + box(146, 14, 28, 14, 3, '#3a4145')}</g>`,
      mal: (p, v) => { dreh('#pp', `translate(0 ${p >= 1 ? 40 : p * 5})`); dreh('#ph', `translate(0 ${p * 5 + v * 2})`); } },
    clip: { bild: (o) => grund() + P('M0 40H150V180H0Z', 'url(#mGuss)') + box(112, 56, 44, 20, 3, '#2f373b') + box(112, 140, 44, 20, 3, '#2f373b') + `<g id="ph">${P('M150 18Q236 26 244 60V170Q236 200 150 204V182H206V40H150Z', o.farbe || '#8d9aa3') + L('M206 60H168l-10 -7M206 72H168l-10 7M206 144H168l-10 -7M206 156H168l-10 7', O, 7) + L('M160 30Q226 36 232 62', '#fff', 2.5, .4)}</g>` + `<g id="pp">${P('M150 96l70 -8l6 16l-72 8z', '#d8b13a') + box(218, 84, 60, 24, 6, '#d8b13a')}</g>`,
      mal: (p, v) => { dreh('#ph', `translate(${p >= 1 ? 46 : p * 14 + v * 5} 0)`); dreh('#pp', `translate(${-v * 14} 0) rotate(${-v * 7} 156 104)`); } },
    spanner: { bild: (o) => szene(o, 40, 40) + `<g id="ph" transform="translate(166 72)">${`<path d="M-6 10H6V100H-6Z" fill="url(#mStahl)" stroke="${O}" stroke-width="1.600"/>` + disc(0, 0, 15, 'url(#mStahl)') + disc(0, 0, 7, O)}</g>`,
      mal: (p, v) => { dreh('#ph', `translate(166 72) rotate(${-30 - v * 42})`); at('#gteil', { transform: `translate(${p * -34} ${p * 60})`, opacity: 1 - p * .5 }); } },
  };
  function druck(o) {
    const b = PRESSEN[o.bild], zeit = o.dauer || 2.6; let v = 0, p = 0, f = 0, an = false, sperr = 0, m = .52, ph = rnd(0, 6), alt = 0;
    const svg = rahmen('druck', { ...o }, b.bild(o) + kraft(o.bild === 'spanner' ? 12 : 271) + balken, reihe(taste(o.taste || 'Drücken')));
    halten([$('#gk'), svg], () => { an = true; }, () => { an = false; });
    takt(svg, (dt, t) => {
      if (vorbei()) return false; m = .54 + .1 * Math.sin(t * .8 + ph); sperr -= dt; v = enge(v + (an && sperr <= 0 ? .85 : -.7) * dt, 0, 1);
      if (v > m + .24) { f++; sperr = .7; Ton.nein(); brumm(70); sag(o.fest, 'rot'); v = m - .2; } else if (Math.abs(v - m) < .13) { p = Math.min(1, p + dt / zeit); if (p - alt > .09) { alt = p; Ton.knarz(); if (sperr < -1) sag(o.lob || 'Gut so. Langsam weiter.'); } }
      b.mal(p, v, o); zeigKraft(v, m, .12); fort(p); if (p < 1) return true; Ton.klong(); brumm(30); schluss(Math.min(3, f), f ? '' : o.gut); return false;
    });
  }

  // ---------- Gleichmäßig: links und rechts im Wechsel ----------
  function gleich(o) {
    const feder = o.bild === 'feder', n = o.n || (feder ? 9 : 7); let l = 0, r = 0, f = 0;
    rahmen('gleich', { ...o }, grund() + balken + '<g id="gg"></g>', reihe(taste(feder ? '↻ Links' : 'Schlag links', 'gl'), taste(feder ? '↻ Rechts' : 'Schlag rechts', 'gr')));
    const mal = () => {
      let h = ''; const q = (a) => (feder ? 44 + a * 8 : 72 + a * 7), a = q(l), b = q(r);
      if (feder) {
        const u = 192; h += box(140, Math.min(a, b) - 26, 20, u - Math.min(a, b) + 26, 3, 'url(#mStahl)'); let d = '';
        for (let i = 0; i < 6; i++) { const y1 = a + (u - a) * i / 6, y2 = b + (u - b) * (i + .55) / 6, y3 = a + (u - a) * (i + 1) / 6; d += `M92 ${y1 + 8}Q150 ${y1 + 22} 208 ${y2 + 6}`; h += L(`M208 ${y2 + 6}Q150 ${y3 - 2} 92 ${y3 + 6}`, '#2c5c62', 8); }
        h += L(d, O, 12) + L(d, '#4b929a', 9) + box(70, u, 160, 14, 5, '#2a2f32') + `<path d="M74 ${a}L226 ${b}" stroke="${O}" stroke-width="16" stroke-linecap="round"/><path d="M76 ${a}L224 ${b}" stroke="#4d565a" stroke-width="11" stroke-linecap="round"/>`;
        [[52, a], [248, b]].forEach(([x, y]) => { h += box(x - 6, 20, 12, 192, 2, 'url(#mStahl)', fins(x - 6, 22, 12, 188, 30)) + box(x - 13, y - 9, 26, 18, 4, BLAU) + box(x - 13, u - 4, 26, 18, 4, BLAU) + box(x - 10, y - 24, 20, 13, 3, '#c9a24a'); });
      } else {
        h += '<rect x="88" y="112" width="124" height="96" fill="#1f2426"/>' + P('M20 112h68v96H20zM212 112h68v96h-68z', 'url(#mGuss)') + box(132, 92, 36, 116, 3, 'url(#mStahl)') + `<path d="M90 ${a}L210 ${b}v17L90 ${a + 17}Z" fill="#c8502e" stroke="${O}" stroke-width="1.600"/><path d="M92 ${a + 13}L208 ${b + 13}" stroke="#2a2f32" stroke-width="6"/>` + `<path d="M96 ${a - 3}L204 ${b - 3}V${b - 25}L96 ${a - 25}Z" fill="${BLAU}" stroke="${O}" stroke-width="1.600"/>` + `<g transform="translate(150 ${(a + b) / 2 - 24}) rotate(${(b - a) * .5})">${box(-13, -40, 26, 40, 4, 'url(#mStahl)')}</g>`;
      }
      $('#gg').innerHTML = h; fort((l + r) / 2 / n);
    };
    const zu = (links) => {
      if (vorbei()) return; const d = rnd(.7, 1.45); if (links) l = Math.min(n, l + d); else r = Math.min(n, r + d); (feder ? Ton.ratsche : Ton.tack)(); brumm(12);
      const s = Math.abs(l - r); if (s > 2.9) { f++; Ton.nein(); brumm(80); sag(feder ? 'Der Spanner rutscht! Eine Feder mit fünf Zentnern Kraft will nur eines: raus. Immer im Wechsel.' : 'Schief! Der Ring verkantet und würde sofort lecken.', 'rot'); const m = Math.min(l, r); l = m + .3; r = m + .3; } else if (s > 1.7) sag(l > r ? 'Links ist voraus, jetzt rechts.' : 'Rechts ist voraus, jetzt links.'); else if (l + r > 2) sag('Schön gerade.');
      mal(); if (l >= n - .4 && r >= n - .4) schluss(Math.min(3, f), f ? '' : o.gut);
    };
    $('#gl').onclick = () => zu(true); $('#gr').onclick = () => zu(false); mal();
  }

  // ---------- Auffangwanne unter den Strahl schieben ----------
  const SAFT = (art, c) => ({ oel: '#33261a', atf: '#a52a34', kuehl: richtig(c, 'kuehl') === 'g48' ? '#3f86b8' : '#c0508f', klima: '#7fb4c4', getr: richtig(c, 'getr') === 'dex' ? '#a52a34' : '#9a7a2c' }[art] || '#33261a');
  function wanne(o) {
    const art = teil(o.key).nass, fb = SAFT(art, o.c), T = 6; let x = 96, t = 0, neben = 0, offen = false; const pf = {};
    const svg = rahmen('wanne', { text: 'Am Anfang schießt es weit heraus, dann fällt der Strahl zurück. Schieb die Wanne mit dem Finger mit.', ...o }, grund('#8b9591') + '<rect y="196" width="300" height="30" fill="#a7aea7"/><g id="wp"></g><path id="wj" fill="none" stroke-linecap="round"/>' + P('M-5 -5H305V16L250 24L236 54H40L28 24L-5 16Z', 'url(#mAlu)') + vf(60, 24, 160, 24, 12) + box(62, 48, 26, 13, 3, 'url(#mGuss)') + `<g id="wv">${P('M-50 176h100l-9 28h-82z', '#2f6f8f') + '<rect id="wh" x="-38" width="76" y="200" height="0"/>' + L('M-54 176h108', O, 4)}</g>` + balken, reihe(taste('Schraube herausdrehen')));
    at('#wj', { stroke: fb, 'stroke-width': 8 }); at('#wh', { fill: fb }); const stell = () => dreh('#wv', `translate(${x} 0)`); stell();
    finger(svg, { zug: (p, d) => { x = enge(x + d[0], 40, 262); stell(); } });
    $('#gk').onclick = () => { if (offen) return; offen = true; $('#gk').disabled = true; Ton.plopp(); };
    takt(svg, (dt, z) => {
      if (vorbei()) return false; if (!offen) return true; t += dt; const q = enge(1 - t / T, 0, 1), lx = 75 + 176 * Math.pow(q, .85) + Math.sin(z * 9) * 4 * q, drin = Math.abs(lx - x) < 42;
      at('#wj', { d: `M75 58Q${75 + (lx - 75) * .62} ${60} ${lx} ${drin ? 188 : 204}`, 'stroke-width': 3 + q * 6 }); if (Math.random() < dt * 9) Ton.blubb();
      if (!drin) { neben += dt; const k = Math.round(lx / 16); pf[k] = Math.min(24, (pf[k] || 6) + dt * 40); $('#wp').innerHTML = Object.entries(pf).map(([i, r]) => `<ellipse cx="${i * 16}" cy="207" rx="${r}" ry="${r * .24}" fill="${fb}"/>`).join(''); }
      const v = (t - neben) / T * 20; at('#wh', { y: 201 - v, height: v }); fort(t / T); if (t < T) return true;
      const w = Math.round(neben / T * 100); schluss(w > 28 ? 2 : w > 10 ? 1 : 0, w > 10 ? `${w} % sind am Boden. Bindemittel streuen, kehren, entsorgen.` : 'Kaum ein Tropfen daneben.'); return false;
    });
  }

  // ---------- Kühlmittel mischen: Konzentrat und Wasser im richtigen Verhältnis ----------
  const FROST = [[0, 0], [20, -8], [33, -18], [40, -25], [50, -36], [60, -42], [70, -36], [100, -14]];
  const frost = (q) => { for (let i = 1; i < FROST.length; i++) if (q <= FROST[i][0]) { const [a, b] = FROST[i - 1], [x, y] = FROST[i]; return b + (y - b) * (q - a) / (x - a); } return -14; };
  /** fertig(liter Konzentrat, liter Wasser, Leitungswasser?, 'wenig' | 'viel' | 'duenn' | 'dick' | '') */
  function mischen({ st, soll, car, ab }, fertig) {
    const S = Spiel, fb = SAFT('kuehl', car), k0 = S.G.stoff[st]; let k = 0, w = 0, hart = false, gem = null, giesst = 0, dreck = 0; const yL = (l) => 200 - l * 27;
    const o = { titel: 'Kühlmittel mischen', text: `Es gehen ${zahl(soll)} Liter hinein. 40 bis 55 % Konzentrat schützen bis −25 °C oder besser. Mehr ist nicht besser: Über 60 % friert es wieder früher und kühlt schlechter.`, neu: 1, ab, fertig() {} };
    const kanister = (y, f, t) => `<g transform="translate(14 ${y})">${P('M6 14h34l12 12v38H6z', f) + box(12, 2, 14, 12, 2, '#24312b')}${tx(29, 52, t, 14, '#fff')}</g>`;
    const svg = rahmen('mischen', o, grund() + `<g id="mk">${kanister(8, fb, 'Konz.')}</g><g id="mw">${kanister(112, '#6fa3bd', 'Wasser')}</g><path id="ms" fill="none" stroke-width="7" stroke-linecap="round"/><rect x="96" y="26" width="84" height="178" rx="7" fill="#fff" stroke="${O}" stroke-width="2.500"/><rect id="mp" x="98" width="80"/>${[1, 2, 3, 4, 5, 6].map((l) => `<path d="M160 ${yL(l)}h18" stroke="${O}" stroke-width="2"/>` + tx(156, yL(l) + 5, l, 15, O, 'end')).join('')}<path d="M92 ${yL(soll)}h92" stroke="#c23a2d" stroke-width="3" stroke-dasharray="5 4"/>` + `<circle cx="244" cy="92" r="46" fill="#24312b"/><clipPath id="mc"><circle cx="244" cy="92" r="41"/></clipPath><g clip-path="url(#mc)"><rect x="200" y="50" width="90" height="90" fill="#f8f9f4"/><rect id="mf" x="200" y="50" width="90" height="0" fill="#7fb0d6"/>${[0, -10, -20, -30, -40].map((g, i) => `<path d="M236 ${62 + i * 15}h16" stroke="${O}" stroke-width="1.500"/>` + tx(256, 66 + i * 15, g, 12, O, 'start')).join('')}</g>` + tx(244, 162, '', 20, '#1f2a26', 'middle', 'id="mg"'), reihe(taste('Konzentrat', 'm0'), taste('Wasser', 'm1')) + reihe(taste('Messen', 'mm', 'hell'), taste('Weg damit', 'ml', 'hell'), taste('Einfüllen', 'gk')) + '<p class="leise" id="mh"></p>');
    const mal = () => { const v = k + w, q = v ? k / v : 0; at('#mp', { y: yL(v), height: 200 - yL(v), fill: CarArt.mix('#cfe3ea', fb, Math.min(1, q * 1.4)) }); dreh('#mk', giesst === 1 ? 'rotate(24 40 40)' : ''); dreh('#mw', giesst === 2 ? 'rotate(-24 40 140)' : ''); at('#ms', { d: giesst ? (giesst === 1 ? `M66 34Q120 30 124 ${yL(v)}` : `M66 128Q112 60 124 ${yL(v)}`) : '', stroke: giesst === 1 ? fb : '#9cc6d6' }); $('#mh').innerHTML = `${zahl(Math.round(k * 10) / 10)} l Konzentrat, ${zahl(Math.round(w * 10) / 10)} l ${hart ? 'Leitungswasser' : 'destilliertes Wasser'}. <button class="link" id="mt">${hart ? 'Destilliertes nehmen' : 'Leitungswasser nehmen, kostet nichts'}</button>`; $('#mt').onclick = () => { if (w > .1) return sag('Erst den Kanister leeren, dann anderes Wasser nehmen.', 'rot'); hart = !hart; mal(); }; };
    const gib = (n) => [(dt) => { if (k + w >= 6 || (n === 1 && k >= k0 - .01)) return; if (n === 2 && !hart && w >= (S.G.stoff.dest || 0) - .01) { giesst = 0; return wasser(); } giesst = n; gem = null; at('#mf', { height: 0 }); $('#mg').textContent = ''; if (n === 1) k = Math.min(k0, k + dt * .95); else w += dt * .95; if (Math.random() < dt * 8) Ton.blubb(); mal(); }, () => { giesst = 0; mal(); }];
    let gef = 0; const wasser = () => { const t = performance.now(); if (t - gef < 700) return; gef = t; if (S.G.geld > STOFFE.dest.preis - 1500 && S.kaufStoff('dest')) { Ton.kasse(); UI.kopf(); sag(`5 Liter destilliertes Wasser gekauft, ${STOFFE.dest.preis} €.`); } };
    halten($('#m0'), ...gib(1)); halten($('#m1'), ...gib(2));
    $('#mm').onclick = () => { if (k + w < .5) return; if (!S.hat('refrakto')) { sag('Ohne Refraktometer musst du rechnen: Konzentrat geteilt durch Gesamtmenge.', 'rot'); return Ton.nein(); } gem = frost(k / (k + w) * 100); at('#mf', { height: enge(12 - gem * 1.5, 0, 84) }); $('#mg').textContent = `${Math.round(gem)} °C`; Ton.klick(); };
    $('#ml').onclick = () => { dreck += k; k = 0; w = 0; gem = null; at('#mf', { height: 0 }); $('#mg').textContent = ''; mal(); };
    $('#gk').onclick = () => { const v = k + w, q = v ? k / v * 100 : 0; if (v < soll * .85) { Ton.nein(); return sag(`Das sind erst ${zahl(Math.round(v * 10) / 10)} von ${zahl(soll)} Litern.`, 'rot'); } const u = v > soll * 1.13 ? 'viel' : q < 39 ? 'duenn' : q > 60 ? 'dick' : ''; S.nimmStoff(st, Math.min(S.G.stoff[st], k + dreck)); if (!hart) S.nimmStoff('dest', Math.min(S.G.stoff.dest || 0, w)); spiel.o.fertig = () => fertig(k, w, hart, u); schluss(u ? 2 : 0, u === 'duenn' ? `Nur ${Math.round(q)} % Konzentrat: Frostschutz bis ${Math.round(frost(q))} °C. Im ersten strengen Winter friert der Block.` : u === 'dick' ? `${Math.round(q)} % Konzentrat: kühlt schlechter und friert schon bei ${Math.round(frost(q))} °C.` : u === 'viel' ? 'Zu viel. Beim Warmwerden drückt es aus dem Deckel.' : `${Math.round(q)} % Konzentrat, Frostschutz bis ${Math.round(frost(q))} °C. Perfekt.`); };
    mal();
  }

  // ---------- Blank wischen, bürsten, schleifen ----------
  function wisch(o) {
    const [kx, ky, r, ri = 0, hoch = 1] = o.feld, [X, Y] = mitte(kx, ky), fl = Array.from({ length: o.n || 48 }, () => { const a = rnd(0, 6.283), q = Math.sqrt(rnd(ri * ri, r * r)), g = rnd(7, 14); let d = ''; for (let i = 0; i < 8; i++) { const w = i / 8 * 6.283, s = g * rnd(.6, 1.1); d += `${i ? 'L' : 'M'}${(Math.cos(w) * s).toFixed(1)} ${(Math.sin(w) * s).toFixed(1)}`; } return { x: kx - X + Math.cos(a) * q, y: ky - Y + Math.sin(a) * q * hoch, hp: 1, d: d + 'Z' }; });
    const spr = o.tabu, svg = rahmen(spr ? 'sprueh' : 'wisch', { ...o }, szene(o, X, Y) + (spr ? `<circle cx="${kx - X}" cy="${ky - Y}" r="${spr}" fill="none" stroke="#c23a2d" stroke-width="3" stroke-dasharray="6 6"/>` : '') + fl.map((s, i) => `<path id="fl${i}" d="${s.d}" transform="translate(${s.x.toFixed(1)} ${s.y.toFixed(1)})" fill="${o.farbe[i % o.farbe.length]}" opacity=".95"/>`).join('') + `<g id="wb" opacity="0">${spr ? '<path id="wk" fill="#dff1f6" opacity=".55"/>' + disc(0, 0, 9, '#c23a2d') : P('M-15 -36h30v40h-30z', '#b98a52') + vf(-15, 4, 30, 14, 9) + `<path d="M-15 4h30v13h-30z" fill="#6b7478" opacity=".6"/>`}</g>` + balken, reihe(taste('Reicht so', 'gk', 'hell')));
    let f = 0, w = 0, fp = null, tab = 0; const rest = () => fl.reduce((a, s) => a + Math.max(0, s.hp), 0) / fl.length, weg = (s, i, m) => { if (s.hp <= 0) return; s.hp -= m; at(`#fl${i}`, { opacity: Math.max(0, s.hp) * .95 }); };
    const fertig = () => { const q = rest(); schluss(Math.min(3, f + (q > .2 ? 2 : q > .07 ? 1 : 0)), q > .07 ? `${Math.round(q * 100)} % Dreck sind noch drauf.` : f ? '' : o.gut); };
    $('#gk').onclick = fertig;
    const da = (p) => { fp = p; at('#wb', { opacity: 1, transform: `translate(${p})` }); };
    finger(svg, { ab: da, auf: () => { fp = null; at('#wb', { opacity: 0 }); }, zug: (p, d) => { da(p); if (spr || vorbei()) return; const m = Math.hypot(...d); w += m; if (w > 26) { w = 0; Ton.wisch(); } fl.forEach((s, i) => { if (Math.hypot(s.x - p[0], s.y - p[1]) < 25) weg(s, i, m / 46); }); const q = rest(); fort(1 - q); if (q < .035) fertig(); } });
    if (spr) takt(svg, (dt) => { // Sprühen: Abstand halten, rundherum gehen
      if (vorbei()) return false; if (!fp) return true; const cx = kx - X, cy = ky - Y, x = cx - fp[0], y = cy - fp[1], a = Math.hypot(x, y); tab -= dt;
      if (a < spr) { if (tab <= 0) { tab = 1.2; f++; Ton.nein(); brumm(60); sag('Finger weg vom Hitzdraht! Er ist dünner als ein Haar.', 'rot'); } return true; }
      const w1 = Math.atan2(y, x); at('#wk', { d: `M0 0L${Math.cos(w1 - .3) * a} ${Math.sin(w1 - .3) * a}L${Math.cos(w1 + .3) * a} ${Math.sin(w1 + .3) * a}Z` }); if (Math.random() < dt * 14) Ton.pfff();
      fl.forEach((s, i) => { const b = Math.abs(((Math.atan2(s.y - fp[1], s.x - fp[0]) - w1 + 9.425) % 6.283) - 3.1416); if (b < .34 && Math.hypot(s.x - fp[0], s.y - fp[1]) < a + 3) weg(s, i, dt * (a > 120 ? .5 : 1.5)); }); const q = rest(); fort(1 - q); if (q < .04) { fertig(); return false; } return true;
    });
  }

  // ---------- Einer Linie folgen: Dichtraupe, Riemenlauf, Montierkopf ----------
  function naht(o) {
    const stil = o.stil || 'dicht', vb = o.vb || '0 0 360 400', grenze = { dicht: 420, stahl: 340 }[stil];
    const svg = rahmen('naht', { ...o }, (o.bild ? o.bild(o) : szene(o, 0, 0)) + `<path id="np" d="${o.pfad}" fill="none" stroke="#f2b632" stroke-width="3" stroke-dasharray="7 7" opacity=".95"/><g id="nr"></g><path id="nl" fill="none" stroke-linecap="round" stroke-linejoin="round"/><g id="nk"><circle r="17" fill="#f2b632" opacity=".5" class="nz"/><circle r="8" fill="#f2b632" stroke="${O}" stroke-width="2"/><path d="M12 -8L24 0L12 8Z" fill="#f2b632" stroke="${O}" stroke-width="1.500"/></g>`, '', vb);
    const p = $('#np'), N = Math.round(p.getTotalLength() / 6), pt = Array.from({ length: N + 1 }, (_, i) => { const q = p.getPointAtLength(i / N * p.getTotalLength()); return [q.x, q.y]; }); let i = 0, lt = 0, tempo = 0, duenn = 0, warn = 0;
    const kopf = () => { const a = pt[Math.min(i, N - 1)], b = pt[Math.min(i + 1, N)]; dreh('#nk', `translate(${pt[i]}) rotate(${Math.atan2(b[1] - a[1], b[0] - a[0]) * 57.3})`); }; kopf();
    const perle = (q, r) => { if (stil === 'dicht') $('#nr').insertAdjacentHTML('beforeend', `<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="${r.toFixed(1)}" fill="#2a3034"/><circle cx="${(q[0] - 1).toFixed(1)}" cy="${(q[1] - 1.5).toFixed(1)}" r="${(r * .35).toFixed(1)}" fill="#8f9a9e"/>`); else at('#nl', { d: 'M' + pt.slice(0, i + 1).map((q) => q.map((z) => z.toFixed(1)).join(' ')).join('L'), stroke: { riemen: '#22272a', stahl: '#e9eef0', montier: '#dfe5e7', band: '#e3c25c', draht: '#e9eef0', oel: '#e2ab38' }[stil], 'stroke-width': { riemen: 12, stahl: 5, montier: 8, band: 11, draht: 4, oel: 7 }[stil] }); };
    finger(svg, {
      ab: (f) => { lt = performance.now(); tempo = 0; const i0 = i; while (i < N - 2 && Math.hypot(pt[i][0] - f[0], pt[i][1] - f[1]) < 21) i++; for (let q = i0 + 1; q <= i; q++) perle(pt[q], 5.5); kopf(); },
      zug: (f) => {
        if (vorbei()) return; const t = performance.now(), i0 = i; while (i < N && Math.hypot(pt[i][0] - f[0], pt[i][1] - f[1]) < 21) i++; const k = i - i0;
        if (!k) { if (Math.hypot(pt[i][0] - f[0], pt[i][1] - f[1]) > 60 && t - warn > 1500) { warn = t; sag('Zurück zum gelben Punkt und von dort weiter.'); } return; }
        tempo = tempo * .55 + k * 6 / Math.max(10, t - lt) * 1000 * .45; lt = t; const zu = grenze && tempo > grenze; if (zu) { duenn += k; if (t - warn > 900) { warn = t; sag(o.schnell || 'Langsamer! Die Raupe wird zu dünn.', 'rot'); Ton.nein(); } }
        for (let q = i0 + 1; q <= i; q++) perle(pt[q], enge(7 - tempo / 95, 1.6, 6.4)); kopf(); if (i % 9 === 0) (stil === 'dicht' ? Ton.blubb : Ton.wisch)(); if (i < N) return;
        const q = duenn / N; schluss(q > .3 ? 2 : q > .1 ? 1 : 0, q > .1 ? o.duenn || `An ${Math.round(q * 100)} % der Strecke zu dünn. Dort kann es schwitzen.` : o.gut);
      },
    });
  }

  // ---------- Ausrichten: Stifte und Löcher zur Deckung bringen ----------
  function passen(o) {
    const pk = o.punkte, [X, Y] = mitte(pk.reduce((a, p) => a + p[0], 0) / pk.length, pk.reduce((a, p) => a + p[1], 0) / pk.length), ruhig = o.ruhig ? .25 : Spiel.hat('getr') || o.leicht ? .8 : 1.1; let x = 52, y = -30, h = 0;
    const svg = rahmen('passen', { ...o }, szene(o, X, Y) + pk.map((p) => `<g transform="translate(${p[0] - X} ${p[1] - Y})"><circle r="15" fill="none" stroke="#1f2a26" stroke-width="7"/><circle class="pz" r="15" fill="none" stroke="#f2b632" stroke-width="4"/></g>`).join('') + `<g id="pm">${pk.map((p) => `<g transform="translate(${p[0] - X} ${p[1] - Y})">${disc(0, 0, 8, '#e8eef0')}<circle r="3" fill="${O}"/></g>`).join('')}</g>` + balken, o.trick ? reihe(taste(o.trick, 'gk', 'hell')) : '');
    finger(svg, { zug: (p, d) => { x += d[0]; y += d[1]; } });
    if (o.trick) $('#gk').onclick = () => schluss(3, o.trickText);
    takt(svg, (dt, t) => {
      if (vorbei()) return false; const a = x + (Math.sin(t * 1.9) * 9 + Math.sin(t * 3.1) * 4) * ruhig, b = y + Math.cos(t * 1.5) * 8 * ruhig, r = Math.hypot(a, b), ok = r < 8.5; dreh('#gteil', `translate(${a} ${b})`); dreh('#pm', `translate(${a} ${b})`);
      h = enge(h + (ok ? dt : -dt * .6), 0, 1); fort(h); document.querySelectorAll('.pz').forEach((e) => e.setAttribute('stroke', ok ? '#57d076' : '#f2b632')); if (h < 1) return true;
      dreh('#gteil', ''); dreh('#pm', ''); Ton.klack(); brumm(40); schluss(0, o.gut || 'Klack. Sitzt.'); return false;
    });
  }

  // ---------- Schweißen: im richtigen Moment auf den richtigen Punkt ----------
  function schweiss(o) {
    const q = [82, 102, 122, 142], pk = [[0, 0], [1, 3], [0, 3], [1, 0], [0, 1], [1, 2], [0, 2], [1, 1]].map(([s, i]) => ({ x: (s ? 186 : 114) + (s ? 1 : -1) * [0, 7, 7, 0][i], y: q[i], s: 0 })); let i = 0, t = -.5, f = 0, runde = 1, folge = pk.slice();
    const ro = (a, b, y, h) => `<rect x="${a}" y="${y}" width="${b - a}" height="${h}" fill="url(#mStahl)" stroke="${O}" stroke-width="1.600"/>`;
    const svg = rahmen('schweiss', { text: 'Tipp den Punkt an, wenn der Ring genau um ihn liegt. Zu früh hält nichts, zu spät brennst du ein Loch.', ...o }, grund('#39423f') + '<path d="M0 176H300V220H0Z" fill="#59625f"/>' + ro(-5, 116, 82, 60) + '<path d="M8 96q30 -8 50 6t44 -4M20 130q26 -9 60 2" stroke="#8a5a36" stroke-width="5" fill="none" opacity=".55"/>' + ro(184, 305, 82, 60) + ro(112, 188, 76, 72) + fins(118, 82, 64, 60, 9) + '<g id="sp"></g><g id="sr"></g>' + balken);
    const mal = () => { $('#sp').innerHTML = pk.map((p) => (p.s === 0 ? `<circle cx="${p.x}" cy="${p.y}" r="4" fill="#f2b632" opacity=".6"/>` : p.s === 1 ? `<ellipse cx="${p.x}" cy="${p.y}" rx="8" ry="11" fill="#8f7a63" stroke="${O}"/><path d="M${p.x - 5} ${p.y - 4}q5 4 10 0M${p.x - 5} ${p.y + 3}q5 4 10 0" stroke="#d8c4a4" fill="none"/>` : p.s === 2 ? `<circle cx="${p.x}" cy="${p.y}" r="5" fill="#6b7478" stroke="#c23a2d" stroke-width="2.500"/>` : `<circle cx="${p.x}" cy="${p.y}" r="8" fill="#15181a" stroke="#c23a2d" stroke-width="2.500"/>`)).join(''); }; mal();
    const setz = (s, text) => { const p = folge[i]; p.s = s; if (s > 1) { f++; Ton.nein(); sag(text, 'rot'); } else { Ton.brzz(); brumm(30); sag('Schöne Naht.', 'gut'); $('#sr').innerHTML = ''; svg.insertAdjacentHTML('beforeend', `<g class="funke" transform="translate(${p.x} ${p.y})">${rays(0, 0, 9, () => `<path d="M0 -10V-${rnd(18, 40)}" stroke="#ffd98a" stroke-width="2.500"/>`)}<circle r="12" fill="#fff6d8"/></g>`); setTimeout(() => { const e = $('.funke'); if (e) e.remove(); }, 220); } i++; t = -.22; mal(); };
    svg.addEventListener('pointerdown', (e) => { e.preventDefault(); if (vorbei() || i >= folge.length || t < .15) return; const m = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()), p = folge[i]; if (Math.hypot(m.x - p.x, m.y - p.y) > 34) return sag('Daneben gezielt. Der Ring zeigt die Stelle.'); if (t < .74) setz(2, 'Zu früh, kalte Stelle. Da reißt es wieder.'); else setz(1); });
    takt(svg, (dt) => {
      if (vorbei()) return false; if (i >= folge.length) { t += dt; if (t < .4) return true; const s = pk.filter((p) => p.s > 1); if (!s.length) { schluss(f > 3 ? 2 : f > 1 ? 1 : 0, f ? 'Dicht. Die schlechten Punkte hast du nachgesetzt.' : 'Dicht beim ersten Mal!'); return false; } runde++; folge = s; i = 0; t = -.8; sag(`Lecktest: ${s.length} ${s.length === 1 ? 'Punkt bläst' : 'Punkte blasen'} noch. Nachsetzen.`, 'rot'); return true; }
      t += dt * (runde > 1 ? .9 : 1 + i * .035); if (t > 1.14) { setz(3, 'Durchgebrannt! Zu lang draufgehalten.'); return true; } const p = folge[i];
      $('#sr').innerHTML = t < 0 ? '' : `<circle cx="${p.x}" cy="${p.y}" r="${Math.max(10, 46 - t * 38)}" fill="none" stroke="${t > .74 ? '#57d076' : '#f2b632'}" stroke-width="4"/><circle cx="${p.x}" cy="${p.y}" r="10" fill="none" stroke="#fff" stroke-width="2"/>`; fort(pk.filter((x) => x.s === 1).length / pk.length); return true;
    });
  }

  // ---------- Spur einstellen: rechnen, drehen, nachmessen ----------
  function spur(o) {
    const S = Spiel, JE = 12, soll = 5, tol = 4, ist = [Math.round(rnd(-34, -13)), Math.round(rnd(15, 38))]; if (Math.random() < .5) ist.reverse(); const um = [0, 0]; let w = 0, gem = [...ist], mal = 1; const grad = (m) => `${m < 0 ? '−' : '+'}0°${String(Math.abs(Math.round(m))).padStart(2, '0')}′`;
    const rad = (x) => `<rect x="-15" y="-44" width="30" height="88" rx="9" fill="#2a2f32" stroke="${O}" stroke-width="2"/>${[-34, -20, -6, 8, 22, 36].map((y) => `<path d="M-15 ${y}h30" stroke="#15181a" stroke-width="2"/>`).join('')}<path d="M${x} 6L${x * .4} 58" stroke="url(#mStahl)" stroke-width="9" stroke-linecap="round"/><path d="M${x} 6L${x * .4} 58" stroke="#8f9a9e" stroke-width="6" stroke-linecap="round"/>`;
    const svg = rahmen('spur', { text: '', neu: 1, ...o }, grund() + tx(150, 26, '▲ vorne', 16, '#5b6862') + L('M46 88H254', '#8f9a9e', 9) + box(98, 140, 104, 17, 6, 'url(#mAlu)') + '<g id="s0"></g><g id="s1"></g>' + `<g id="sw0" class="sw"></g><g id="sw1" class="sw"></g>` + tx(150, 176, '', 20, '#1f2a26', 'middle', 'id="su"') + '<g id="sm"></g>', reihe(taste('Links', 'g0', 'hell'), taste('Rechts', 'g1', 'hell')) + reihe(taste('Nachmessen<small>5 min</small>', 'gn', 'hell'), taste('Kontern und fertig', 'gk')));
    const zeig = () => {
      [0, 1].forEach((i) => { const v = ist[i] + um[i] * JE, a = (i ? -1 : 1) * v * .3, x = i ? 252 : 48; $(`#sw${i}`).innerHTML = rad(i ? -9 : 9); dreh(`#sw${i}`, `translate(${x} 88) rotate(${a})`); const r = a / 57.3, bx = x + Math.cos(r) * (i ? -3.6 : 3.6) - Math.sin(r) * 58, by = 88 + Math.cos(r) * 58, k = `<path d="M${i ? 200 : 100} 148L${bx} ${by}" stroke="${w === i ? '#f2b632' : O}" stroke-width="${w === i ? 14 : 10}" stroke-linecap="round"/><path d="M${i ? 200 : 100} 148L${bx} ${by}" stroke="#aab4b8" stroke-width="7" stroke-dasharray="3 3"/>`; $(`#s${i}`).innerHTML = k; $(`#g${i}`).className = `knopf breit ${w === i ? '' : 'hell'}`; });
      const u = um[w]; $('#su').textContent = Math.abs(u) < .03 ? '' : `${zahl(Math.abs(Math.round(u * 20) / 20))} Umdr. ${u > 0 ? '↻ rechts' : '↺ links'}`; $('#sm').innerHTML = [0, 1].map((i) => tx(i ? 252 : 48, 212, grad(gem[i]), 24, Math.abs(gem[i] - soll) <= tol ? '#2f7a4a' : '#c23a2d')).join('') + tx(150, 212, `Soll ${grad(soll)} ± ${tol}′`, 16);
    };
    sag(`Eine Umdrehung der Spurstange ändert den Winkel um ${JE} Minuten. Rechts herum geht es Richtung plus, links herum Richtung minus. Rechne aus, wie oft du drehen musst, und mal dann Kreise.`); zeig();
    const kr = kreisen((d) => { um[w] = enge(um[w] + d / 360, -6, 6); if (Math.random() < .08) Ton.raste(); zeig(); }); finger(svg, { ab: kr.ab, zug: kr.zug });
    $('#g0').onclick = () => { w = 0; zeig(); }; $('#g1').onclick = () => { w = 1; zeig(); };
    $('#gn').onclick = () => { mal++; S.arbeite(5, o.j); gem = [0, 1].map((i) => ist[i] + um[i] * JE); [0, 1].forEach((i) => { ist[i] = gem[i]; um[i] = 0; }); Ton.klick(); zeig(); };
    $('#gk').onclick = () => { const e = [0, 1].map((i) => ist[i] + um[i] * JE), gut = e.every((v) => Math.abs(v - soll) <= tol + .5), schief = Math.abs(e[0] - e[1]) > 9; gem = e; zeig(); if (gut) schluss(mal > 3 ? 1 : 0, 'Fährt gerade und das Lenkrad steht mittig.'); else { Ton.nein(); if (o.streng || Math.abs(e[0] + e[1] - 2 * soll) > 24) sag(schief ? 'So steht das Lenkrad schief und die Reifen radieren. Noch einmal rechnen.' : 'Außerhalb der Toleranz. Noch einmal rechnen.', 'rot'); else schluss(2, 'Knapp daneben. Das merkt der Kunde nach 10 000 km am Reifen.'); } };
  }

  // ---------- Richtige Reihenfolge ----------
  function folge(o) {
    let i = 0, f = 0; const m = o.schritte.map((s, k) => [s, k]).sort(() => Math.random() - .5);
    rahmen('folge', { ...o }, (o.bild ? o.bild(o) : szene(o, 30, 0)) + balken, `<div class="folge">${m.map(([s, k]) => `<button class="knopf hell" data-n="${k}">${s}</button>`).join('')}</div>`);
    document.querySelectorAll('.folge button').forEach((b) => { b.onclick = () => { if (vorbei() || b.disabled) return; if (+b.dataset.n === i) { i++; b.disabled = true; b.className = 'knopf fertig'; b.innerHTML = `${i}. ${b.innerHTML}`; Ton.klick(); fort(i / m.length); if (i === m.length) schluss(Math.min(3, f), f ? '' : o.gut); } else { f++; Ton.nein(); brumm(60); sag(o.nein[+b.dataset.n] || 'Noch nicht. Da fehlt vorher etwas.', 'rot'); } }; });
  }

  // ---------- Lamellenpaket: einweichen, schichten, Spiel messen ----------
  function lamellen(o) {
    const st = []; let nass = false, f = 0, ring = 0; const start = rnd(1.9, 2.5), RI = [1.6, 2, 2.4, 2.8];
    rahmen('lamellen', { text: 'Reiblamellen kommen nie trocken hinein. Dann schichten: Reib, Stahl, immer im Wechsel, acht Stück.', neu: 1, ...o }, grund('#59625f') + box(40, 36, 220, 150, 10, '#3a4145') + box(52, 48, 196, 126, 6, '#23282b') + box(30, 104, 240, 14, 4, 'url(#mStahl)') + '<g id="lp"></g>' + balken, '<div id="lt"></div>');
    const mal = () => { $('#lp').innerHTML = st.map((s, i) => box(62 + i * 20, 54, 13, 114, 4, s ? 'url(#mStahl)' : nass ? '#9c4a34' : '#8a5f3c')).join('') + (ring ? box(226, 50, ring * 4, 122, 1, '#c9a24a') : ''); fort((st.length + (ring ? 2 : 0)) / 10); };
    const t1 = () => { $('#lt').innerHTML = `${nass ? '' : reihe(taste('Reiblamellen 30 min in ATF+4 legen', 'ln', 'hell'))}${reihe(taste('Reiblamelle', 'l0'), taste('Stahllamelle', 'l1'))}`; if ($('#ln')) $('#ln').onclick = () => { nass = true; Ton.blubb(); sag('Gut vollgesaugt. Jetzt schichten.', 'gut'); mal(); t1(); }; [0, 1].forEach((s) => { $(`#l${s}`).onclick = () => { if (s !== st.length % 2) { f++; Ton.nein(); return sag(s ? 'Zwei Stahllamellen nebeneinander greifen nicht.' : 'Zwei Reiblamellen nebeneinander rutschen.', 'rot'); } if (!nass && !st.length) { f += 2; sag('Trocken eingebaut! Beim ersten Anfahren verbrennt der Belag.', 'rot'); nass = true; Ton.nein(); } else Ton.klack(); st.push(s); mal(); if (st.length === 8) t2(); else t1(); }; }); };
    const t2 = () => { sag(`Mit dem ${zahl(RI[0])}-mm-Sicherungsring misst du ${zahl(Math.round(start * 100) / 100)} mm Spiel. Richtwert 0,9 bis 1,5 mm. Welcher Ring passt?`); $('#lt').innerHTML = `<div class="reihe">${RI.map((r, i) => `<button class="knopf breit ${i ? '' : 'hell'}" data-r="${r}">${zahl(r)} mm</button>`).join('')}</div>`; document.querySelectorAll('[data-r]').forEach((b) => { b.onclick = () => { if (vorbei()) return; ring = +b.dataset.r; const s = start - (ring - RI[0]); mal(); if (s >= .9 && s <= 1.5) return schluss(Math.min(3, f), `${zahl(Math.round(s * 100) / 100)} mm Spiel. Genau richtig.`); f++; Ton.nein(); sag(`${zahl(Math.round(s * 100) / 100)} mm. ${s > 1.5 ? 'Zu viel Spiel, der Kolben fährt zu weit und die Kupplung rutscht.' : 'Zu wenig Spiel, die Lamellen schleifen und verbrennen.'}`, 'rot'); }; }); };
    mal(); t1();
  }

  // ---------- Rad auswuchten ----------
  function wucht(o) {
    const soll = 5 * Math.round(rnd(4, 13)), ziel = rnd(60, 300); let a = 0, g = 0, f = 0, lw = null, da = false; const cx = 108, cy = 114, kl = [];
    const svg = rahmen('wucht', { text: 'Dreh das Rad, bis der Pfeil grün leuchtet. Dann kleb genau so viel Gewicht an, wie die Maschine verlangt.', ...o }, grund() + box(4, 204, 200, 16, 3, BLAU) + `<g transform="translate(${cx} ${cy})"><g id="ur"><g transform="scale(${(86 / o.c.R).toFixed(3)})">${CarArt.wheel(o.c.R, o.c.rim, false, o.c.bolzen)}</g><g id="uk"></g></g></g><path id="up" d="M${cx - 10} 12h20l-10 14z" fill="#c23a2d" stroke="${O}"/>` + box(212, 50, 80, 112, 8, '#24312b') + tx(252, 92, `${soll}`, 42, '#7dff9a') + tx(252, 112, 'Gramm', 16, '#b7c4b8') + tx(252, 146, '0 g', 20, '#ffd98a', 'middle', 'id="ug"'), reihe(...[5, 10, 20].map((x) => taste(`+${x} g`, `u${x}`, 'hell'))) + reihe(taste('Leeren', 'ul', 'hell'), taste('Ankleben')));
    const mal = () => { const d = Math.abs(((a - ziel + 540) % 360) - 180); da = d < 5; dreh('#ur', `rotate(${a})`); at('#up', { fill: da ? '#57d076' : '#c23a2d' }); $('#ug').textContent = `${g} g`; $('#uk').innerHTML = kl.length ? `<g transform="rotate(${-ziel})">${kl.map((x, i) => `<rect x="${i * 9 - kl.length * 4.500}" y="-60" width="8" height="7" fill="#dfe5e7" stroke="${O}"/>`).join('')}</g>` : ''; };
    finger(svg, { ab: (p) => { lw = Math.atan2(p[1] - cy, p[0] - cx); }, zug: (p) => { if (vorbei()) return; const w = Math.atan2(p[1] - cy, p[0] - cx), v = da; let d = (w - lw) * 57.3; d = ((d + 540) % 360) - 180; lw = w; a = (a + d + 360) % 360; mal(); if (da && !v) { Ton.klick(); brumm(15); } } });
    [5, 10, 20].forEach((x) => { $(`#u${x}`).onclick = () => { g += x; Ton.tack(.5); mal(); }; }); $('#ul').onclick = () => { g = 0; mal(); };
    $('#gk').onclick = () => { if (!da) { f++; Ton.nein(); return sag('Falsche Stelle. Erst drehen, bis der Pfeil grün ist.', 'rot'); } if (g !== soll) { f++; Ton.nein(); return sag(`${g} g statt ${soll} g. Dann flattert das Lenkrad bei 110.`, 'rot'); } for (let i = 0; i < soll / 5; i++) kl.push(1); mal(); schluss(Math.min(3, f), 'Null, null. Läuft rund.'); }; mal();
  }

  // ---------- Bremse entlüften ----------
  function pedal(o) {
    let tritt = false, auf = false, luft = 4, f = 0, dr = 0;
    const svg = rahmen('pedal', { text: 'Druck aufbauen, Nippel öffnen, Nippel schließen, erst dann das Pedal loslassen. So oft, bis keine Blasen mehr kommen.', neu: 1, ...o }, grund() + '<g id="ep"></g><g id="ec"></g>', reihe(taste('Pedal treten', 'e0', 'hell'), taste('Nippel öffnen', 'e1', 'hell')));
    const mal = () => {
      dr += ((tritt ? (auf ? 1 : .45) : 0) - dr) * .35; const y = 60 + dr * 70;
      $('#ep').innerHTML = L('M30 18L58 26', O, 9) + `<path d="M40 20Q${70 + dr * 8} ${40 + dr * 20} ${78} ${y}" stroke="${O}" stroke-width="13" fill="none"/><path d="M40 20Q${70 + dr * 8} ${40 + dr * 20} ${78} ${y}" stroke="#5d686c" stroke-width="9" fill="none"/>` + `<g transform="translate(80 ${y}) rotate(24)">${box(-20, -4, 46, 14, 4, '#2a2f32', vf(-18, -2, 42, 10, 8))}</g>` + '<path d="M10 190H128L112 206H4Z" fill="#59625f"/>';
      $('#ec').innerHTML = P('M150 40h62q18 0 18 18v52q0 18 -18 18h-62z') + disc(182, 84, 26, '#aab2b5') + box(222, 52, 22, 12, 3, auf ? '#57b36a' : '#c9a24a') + L('M244 58Q286 60 262 120T258 160', '#dcebf0', 9, .9) + (auf && tritt ? L('M244 58Q286 60 262 120T258 160', '#d9b23c', 6) : '') + P('M236 150h46v54h-46z', 'rgba(255,255,255,.6)') + `<rect x="238" y="${188 - (4 - luft) * 6}" width="42" height="${14 + (4 - luft) * 6}" fill="#d9b23c" opacity=".85"/>` + (auf && tritt && luft > 0 ? [0, 1, 2].map((i) => `<circle cx="${252 + i * 8}" cy="${rnd(160, 198)}" r="4" fill="#fff" stroke="#8f9a9e"/>`).join('') : '') + tx(188, 160, luft > 0 ? `Luft im System` : 'Keine Blasen', 15) + `<rect x="150" y="168" width="76" height="8" rx="4" fill="#24312b" opacity=".3"/><rect x="150" y="168" width="${76 * (luft / 5)}" height="8" rx="4" fill="#c23a2d"/>`;
    };
    takt(svg, () => { if (!svg.isConnected) return false; mal(); return !vorbei() || Math.random() < .99; });
    const kn = () => { $('#e0').textContent = tritt ? 'Pedal loslassen' : 'Pedal treten'; $('#e1').textContent = auf ? 'Nippel schließen' : 'Nippel öffnen'; $('#e0').classList.toggle('gelb', tritt); $('#e1').classList.toggle('gelb', auf); };
    $('#e0').onclick = () => { if (vorbei()) return; tritt = !tritt; if (tritt) Ton.klong(); else if (auf) { f++; luft = Math.min(5, luft + 2); Ton.nein(); brumm(70); sag('Losgelassen bei offenem Nippel: Jetzt saugt es Luft zurück! Erst schließen.', 'rot'); } else Ton.tack(.6); kn(); if (!tritt && !auf && luft <= 0) schluss(Math.min(3, f), f ? '' : 'Pedal steinhart, wie es sich gehört.'); };
    $('#e1').onclick = () => { if (vorbei()) return; auf = !auf; Ton.klick(); if (auf && tritt) { luft = Math.max(0, luft - 1); Ton.blubb(); if (!f || luft < 3) sag(luft ? 'Blasen kommen. Jetzt schließen.' : 'Nur noch klare Flüssigkeit. Schließen und Pedal loslassen.', 'gut'); } else if (auf) sag('Ohne Druck im Pedal kommt da nichts.'); kn(); };
  }

  // ---------- Reifen füllen ----------
  function luft(o) {
    let v = 0, sitz = 0, f = 0; const s1 = rnd(2.4, 2.9), s2 = s1 + rnd(.2, .5), pos = (x) => { const a = Math.PI * (1.15 - 1.3 * x / 5); return [208 + Math.cos(a) * 66, 112 - Math.sin(a) * 66]; }, bg = (a, b) => `M${pos(a)}A66 66 0 ${(b - a) > 3.8 ? 1 : 0} 1 ${pos(b)}`;
    const svg = rahmen('luft', { text: 'Pump, bis der Reifen zweimal knallt: Dann sitzen beide Wülste. Nie über 4 bar. Danach auf 2,3 bar ablassen.', ...o }, grund() + '<g id="lr"></g>' + `<circle cx="208" cy="112" r="82" fill="#f8f9f4" stroke="${O}" stroke-width="3"/><path d="${bg(0, 5)}" fill="none" stroke="#d3d9cf" stroke-width="12"/><path d="${bg(4, 5)}" fill="none" stroke="#c23a2d" stroke-width="12"/><path d="${bg(2.2, 2.4)}" fill="none" stroke="#2f7a4a" stroke-width="12"/><path id="lz" d="M208 112L208 54" stroke="#c23a2d" stroke-width="5" stroke-linecap="round"/><circle cx="208" cy="112" r="7" fill="${O}"/>` + tx(208, 162, '', 26, '#1f2a26', 'middle', 'id="lw"'), reihe(taste('Luft rein', 'l1'), taste('Ablassen', 'l0', 'hell')) + reihe(taste('Passt', 'gk', 'hell')));
    const mal = () => { dreh('#lz', `rotate(${(v / 5 * 1.3 - .65) * 180} 208 112)`); $('#lw').textContent = `${v.toFixed(1).replace('.', ',')} bar`; const a = sitz > 0 ? 0 : 13, b = sitz > 1 ? 0 : 13; $('#lr').innerHTML = P('M14 60h18v104H14zM88 60h18v104H88z', 'url(#mAlu)') + box(28, 104, 64, 16, 2, 'url(#mAlu)') + `<path d="M${32 + a} 74Q-4 40 18 26H102Q124 40 ${88 - b} 74" fill="none" stroke="${O}" stroke-width="17"/><path d="M${32 + a} 74Q-4 40 18 26H102Q124 40 ${88 - b} 74" fill="none" stroke="#33393c" stroke-width="13"/>` + tx(60, 196, sitz > 1 ? 'Wülste sitzen' : 'Wulst noch lose', 15); };
    halten($('#l1'), (dt) => { v = Math.min(5, v + dt * 1.15); if (Math.random() < dt * 8) Ton.pfff(); if (!sitz && v > s1) { sitz = 1; Ton.klong(); brumm(70); sag('Knall eins! Weiter.', 'gut'); } if (sitz === 1 && v > s2) { sitz = 2; Ton.klong(); brumm(70); sag('Knall zwei. Jetzt auf 2,3 bar ablassen.', 'gut'); } if (v > 4.05) { v = 3.6; f++; Ton.nein(); sag('Über 4 bar kann der Wulstkern reißen. Lebensgefährlich!', 'rot'); } mal(); }, () => {});
    halten($('#l0'), (dt) => { v = Math.max(0, v - dt * .85); if (Math.random() < dt * 14) Ton.pfff(); mal(); }, () => {});
    $('#gk').onclick = () => { if (sitz < 2) { Ton.nein(); return sag('Der Wulst sitzt noch nicht. Mehr Luft.', 'rot'); } if (Math.abs(v - 2.3) > .16) { f++; Ton.nein(); return sag(`${zahl(Math.round(v * 10) / 10)} bar statt 2,3.`, 'rot'); } schluss(Math.min(3, f), 'Dicht und richtig befüllt.'); }; mal();
  }

  // ---------- Glühlampe: nie ans Glas ----------
  function birne(o) {
    let x = 0, y = 0, f = 0, fest = false, glas = false;
    const svg = rahmen('birne', { text: 'Fass die Lampe nur am Metallsockel an und schieb sie in den Scheinwerfer. Fett vom Finger brennt sich ins Quarzglas ein.', ...o }, grund('#4d5654') + P('M196 10Q300 0 330 110T196 210Z', '#dfe9ea') + disc(214, 110, 46, '#b8c8cd') + disc(214, 110, 24, '#23282b') + '<circle cx="214" cy="110" r="30" fill="none" stroke="#f2b632" stroke-width="4" stroke-dasharray="7 6"/>' + `<g id="bi"><g transform="translate(74 110)">${box(-58, -10, 20, 7, 1, 'url(#mStahl)') + box(-58, 3, 20, 7, 1, 'url(#mStahl)') + box(-40, -24, 26, 48, 4, 'url(#mStahl)') + box(-16, -15, 14, 30, 3, '#c9cfd1')}<path d="M-2 -11H44q12 0 12 11t-12 11H-2Z" fill="#e6f3f7" stroke="${O}" stroke-width="1.600"/><path d="M10 0h6l3 -5 4 10 4 -10 4 10 3 -5h8" fill="none" stroke="#d9a520" stroke-width="2"/><path id="bf" d="M20 -8q6 6 0 14M27 -9q7 8 0 17M34 -8q6 7 0 15" stroke="#8a6b3a" fill="none" stroke-width="1.500" opacity="0"/></g></g>`);
    finger(svg, { ab: (p) => { const a = p[0] - 74 - x, b = p[1] - 110 - y; fest = a > -80 && a < 14 && Math.abs(b) < 46; if (a >= 14 && a < 70 && Math.abs(b) < 26) { fest = true; if (!glas) { glas = true; f += 2; at('#bf', { opacity: 1 }); Ton.nein(); sag('Fingerabdruck am Glas! Mit Alkohol abwischen, sonst hält sie ein paar Wochen.', 'rot'); } } }, zug: (p, d) => { if (!fest || vorbei()) return; x += d[0]; y += d[1]; dreh('#bi', `translate(${x} ${y})`); if (Math.hypot(x + 74 + 26 - 214, y) < 15) { dreh('#bi', 'translate(114 0)'); schluss(f, f ? 'Sitzt. Aber mit Fingerabdruck.' : 'Klick. Und das Glas ist blitzsauber.'); } } });
  }

  // ---------- Scheinwerfer einstellen ----------
  function licht(o) {
    let x = rnd(-46, 40), y = rnd(-46, -24), f = 0; const Y0 = 96, Y1 = 122;
    const svg = rahmen('licht', { text: 'Das Auto steht 10 m vor der Wand. Die Hell-Dunkel-Grenze gehört 10 cm unter Scheinwerferhöhe, der Knick genau in die Mitte. Schieb sie mit dem Finger.', ...o }, '<defs><linearGradient id="lig" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff7cf"/><stop offset="1" stop-color="#fff7cf" stop-opacity=".25"/></linearGradient></defs>' + grund('#3b4550') + `<g id="li"><path d="M-200 0H0L240 -62V160H-200Z" fill="url(#lig)" opacity=".92"/></g><path d="M0 ${Y0}H300" stroke="#fff" stroke-width="2" stroke-dasharray="8 6"/><path d="M0 ${Y1}H300M150 40V210" stroke="#c23a2d" stroke-width="2"/>` + tx(294, Y0 - 5, 'Höhe Scheinwerfer', 13, '#fff', 'end') + tx(6, Y1 + 15, '10 cm tiefer', 13, '#7a1f16', 'start'), reihe(taste('Passt so')));
    const mal = () => dreh('#li', `translate(${150 + x} ${Y1 + y})`); mal();
    finger(svg, { zug: (p, d) => { x = enge(x + d[0] * .4, -90, 90); y = enge(y + d[1] * .4, -70, 60); mal(); if (Math.random() < .06) Ton.raste(); } });
    $('#gk').onclick = () => { if (Math.abs(x) < 6 && Math.abs(y) < 5) return schluss(Math.min(3, f), 'Du siehst was, und keiner wird geblendet.'); f++; Ton.nein(); sag(y < -5 ? 'Zu hoch, das blendet den Gegenverkehr.' : y > 5 ? 'Zu tief, da sieht man nur 30 Meter weit.' : x > 0 ? 'Der Knick steht zu weit rechts.' : 'Der Knick steht zu weit links, das blendet.', 'rot'); };
  }

  // ---------- Wandler einsetzen: dreimal klacken ----------
  function wandler(o) {
    let tief = 0, w = 0, ziel = rnd(130, 260), f = 0; const svg = rahmen('wandler', { text: 'Leicht drücken und langsam im Kreis drehen. Der Wandler muss dreimal klacken: Turbinenwelle, Leitradwelle, Pumpe.', neu: 1, ...o }, szene(o, 0, 72) + balken, reihe(taste('Sitzt, weiter', 'gk', 'hell'))), stell = (z = 0) => dreh('#gteil', `translate(${-44 + tief * 14.700 + z} 0)`); stell();
    const kr = kreisen((d) => { if (vorbei()) return; w += Math.abs(d); if (Math.random() < .06) Ton.knarz(); stell(Math.sin(w / 14) * 1.2); if (tief < 3 && w > ziel) { tief++; w = 0; ziel = rnd(120, 330); stell(); Ton.klack(); Ton.klong(); brumm(60); sag(['', 'Klack. Eins.', 'Klack. Zwei.', 'Klack. Drei!'][tief], 'gut'); } }); finger(svg, { ab: kr.ab, zug: kr.zug });
    $('#gk').onclick = () => { if (tief === 3) return schluss(Math.min(3, f), 'Ganz drin. Die Pumpe bleibt heil.'); f += 2; Ton.nein(); sag(`Erst ${tief} von 3 Klacks. Beim Anschrauben hättest du die Ölpumpe zerdrückt.`, 'rot'); };
  }

  // ---------- Thermostat: richtig herum ----------
  function lage(o) {
    let a = rnd(70, 290), lw = 0; const cx = 150, cy = 112, svg = rahmen('lage', { ...o }, grund('#4d5654') + P('M60 30h180l30 82l-30 82H60l-30 -82z') + disc(cx, cy, 74, '#23282b') + tx(150, 24, 'oben', 15, '#e8ece9') + `<g id="la">${disc(cx, cy, 68, 'url(#mStahl)') + disc(cx, cy, 40, '#c9a24a') + rays(cx, cy, 2, () => '<rect x="-7" y="-62" width="14" height="124" rx="4" fill="#9aa5a9" stroke="#23282b"/>') + disc(cx, cy, 17, '#8f6a2a') + disc(cx, cy - 54, 9, '#23282b') + disc(cx, cy - 54, 5, '#f2b632')}</g>`, reihe(taste('Einsetzen')));
    const mal = () => dreh('#la', `rotate(${a} ${cx} ${cy})`); mal();
    finger(svg, { ab: (p) => { lw = Math.atan2(p[1] - cy, p[0] - cx); }, zug: (p) => { const w = Math.atan2(p[1] - cy, p[0] - cx); a += (((w - lw) * 57.3 + 540) % 360) - 180; lw = w; mal(); } });
    $('#gk').onclick = () => { const d = Math.abs(((a % 360) + 540) % 360 - 180); if (d < 14) schluss(0, 'Entlüftung oben. Keine Luftblase, kein Hitzestau.'); else { Ton.nein(); schluss(2, 'Das Entlüftungsventil zeigt nicht nach oben. Dahinter bleibt eine Luftblase stehen.'); } };
  }

  // ---------- Festgerostete Schraube mit Gefühl losbrechen ----------
  function losbrechen(o) {
    let v = 0, th = rnd(.52, .8), knack = 0, an = false, f = 0;
    const svg = rahmen('losbrechen', { titel: 'Mit Gefühl losbrechen', text: 'Bau langsam Kraft auf. Wenn es knackt, sofort loslassen. Wer weiterzieht, reißt den Kopf ab. Kurz nachlassen und neu ansetzen lockert den Rost.', ...o }, grund('#8b9591') + box(20, 128, 220, 70, 6, 'url(#mGuss)') + '<path d="M96 128q12 -9 28 -2t30 2q-10 8 -28 6t-30 -6z" fill="#9a5a30"/>' + `<g id="bo" transform="translate(126 122)">${disc(0, 0, 21, '#a5673c') + '<path d="M-13 -8L0 -15L13 -8V8L0 15L-13 8Z" fill="#6b4024" stroke="#23282b"/>'}</g><g id="ba" transform="translate(126 122)"><rect x="-7" y="-7" width="150" height="14" rx="7" fill="url(#mStahl)" stroke="${O}" stroke-width="1.600"/><rect x="96" y="-10" width="52" height="20" rx="9" fill="#c23a2d" stroke="${O}" stroke-width="1.600"/><circle r="17" fill="url(#mStahl)" stroke="${O}" stroke-width="1.600"/></g>` + kraft(271), reihe(taste('Ziehen')));
    halten([$('#gk'), svg], () => { an = true; }, () => { an = false; });
    takt(svg, (dt) => {
      if (vorbei()) return false; if (an) { v += dt * .42; if (Math.random() < v * .2) Ton.knarz(); if (!knack && v >= th) { knack = 1; Ton.klong(); Ton.klick(); brumm(50); sag('KNACK! Loslassen!', 'gut'); } } else { if (knack) { schluss(f, 'Offen. Der Rost hat verloren.'); return false; } if (v > .2 && v < th) { th = Math.max(.42, th - .06); sag('Noch nicht. Es hat aber schon geknistert, der Rost gibt nach.'); } v = Math.max(0, v - dt * 1.6); if (v > 0 && v < .2) v = 0; }
      const z = knack ? 8 : 0; dreh('#ba', `translate(126 122) rotate(${-v * 13 - z + (an ? Math.sin(v * 200) * v : 0)})`); dreh('#bo', `translate(126 122) rotate(${-z})`); zeigKraft(v, 0, 0); at('#kz', { y: 22, height: 184 * .1, fill: '#c23a2d' });
      if (v > th + .17 || v > .97) { Ton.nein(); brumm(150); sag('Ab! Der Kopf ist weg.', 'rot'); schluss(3, 'Knack, und der Kopf ist ab. Ausbohren kostet 45 Minuten und 12 €.'); return false; } return true;
    });
  }

  // ---------- Turbo vorfüllen ----------
  function pegel(o) {
    let v = 0, f = 0; const svg = rahmen('pegel', { ...o }, grund() + P('M40 60Q40 20 90 20H210Q260 20 260 60V150Q260 196 210 196H90Q40 196 40 150Z', 'url(#mGuss)') + '<path d="M132 18h36v58h54v44H78V76h54z" fill="#1f2426"/>' + '<clipPath id="pgc"><path d="M132 18h36v58h54v44H78V76h54z"/></clipPath><rect id="pv" x="70" width="160" fill="#c98a1c" clip-path="url(#pgc)"/>' + box(60, 88, 180, 20, 6, 'url(#mStahl)') + `<path d="M126 34h48" stroke="#57b36a" stroke-width="4"/>` + tx(182, 40, 'bis hier', 15, '#fff', 'start'), reihe(taste('Öl einträufeln'), taste('Genug', 'gf', 'hell')));
    const mal = () => at('#pv', { y: 120 - v * 100, height: v * 100 }); mal(); halten([$('#gk'), svg], (dt) => { if (vorbei()) return; v += dt * (v > .42 ? .5 : .24); if (Math.random() < dt * 9) Ton.blubb(); if (v > 1) { v = 1; if (!f) sag('Läuft über. Das qualmt nachher ordentlich.', 'rot'); f = 1; } mal(); }, () => {});
    $('#gf').onclick = () => { if (v < .72) { Ton.nein(); schluss(2, 'Zu wenig. In den ersten Sekunden läuft das Lager trocken.'); } else schluss(f, f ? '' : 'Vorgefüllt. So überlebt er den ersten Start.'); };
  }

  Object.assign(Griff, { hammer, druck, gleich, wanne, wisch, naht, passen, schweiss, spur, folge, lamellen, wucht, pedal, luft, birne, licht, wandler, lage, losbrechen, pegel, mischen });
  Object.assign(Griff, { name: () => spiel && spiel.name, rahmen, schluss, abbruch, vorbei, sag, tx, taste, reihe, balken, fort, at, drehe: dreh, grundbild: grund, SAFT, PRESSEN, szene, kraft, zeigKraft });
})();
