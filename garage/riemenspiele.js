/* Handspiele rund um Riemen und Steuerketten. Alle zeichnen den Trieb genau dieses Autos aus triebe.js.
   Handgriffe: steuern (Marken decken), zweimal (zwei Umdrehungen von Hand), zeiger, verdreh und stramm (Spannung einstellen), scheiben (Unterlegscheiben).
   Prüfungen:  markenblick, kettengrad (Kettenlängung ablesen), horch (abhören oder von Hand drehen), nass (Wasser auf den laufenden Riemen), flucht (Laser auf die Scheiben).
   Was kaputt ist, steht beim Fehler unter trieb: { wo: kranke Scheibe, ohr/hand: was man dort hört oder spürt, still: von Hand unauffällig, nass: 1 lauter | -1 kurz leiser,
   takt: Sekunden zwischen den Tönen, flucht: { Scheibe: mm daneben }, zahn: { Rad: Zähne daneben, minus = zurück } } */
(() => {
  const { enge, brumm, takt, finger, kreisen, rahmen, schluss, vorbei, sag, tx, taste, reihe, balken, fort, at, drehe, grundbild, szene, PRESSEN } = Griff, { box, disc, ring, P, L, hose, vf } = Zeichne;
  const $ = (q) => document.querySelector(q), O = '#23282b', GELB = '#f2b632', GRUEN = '#57d076', BLAU = '#3d5f7d', rnd = (a, b) => a + Math.random() * (b - a), GROSS = '0 0 360 400';
  const lage = (v) => (((v % 360) + 540) % 360) - 180, eins = (v) => String(Math.round(v * 10) / 10).replace('.', ',');
  /** Was dem ersten offenen Riemenfehler fehlt */
  const kaputt = (j) => { const t = Spiel.offene(j).map((v) => FEHLER[v.fehler].trieb).find(Boolean) || {}; return typeof t === 'function' ? t(CARS[j.car], j) : t; };
  const NAME = { kw: 'Kurbelwelle', lima: 'Lichtmaschine', klima: 'Klimakompressor', wapu: 'Wasserpumpe', servo: 'Lenkhilfe', um: 'Umlenkrolle', sp: 'Spannrolle', sp2: 'Spannrolle der Klima', reib: 'Reibrad', luefter: 'Lüfter' };

  // ---------- Steuertrieb, der sich drehen lässt ----------
  /** Alle Räder mit Übersetzung q zur Kurbelwelle. Die mit Marke zuerst, k ist ihr Kürzel in triebe.js. */
  function raeder(c, key) {
    const m = Triebe.MOTOR[c.id], t = m.zahn || m.kette, n = t.kw[3], l = Triebe.marken(c, key).map(([name, x, y, r, z, art, w, k]) => ({ name, x, y, r, z, art, w, k, marke: true, q: k === 'kw' ? 1 : .5 }));
    ['kw', 'zw', 'zw2', 'nw2', 'nl2', 'nr2', 'agl', 'agr', 'wapu'].forEach((k) => { const p = t[k]; if (p && p[3] && !l.some((e) => e.k === k)) l.push({ k, x: p[0], y: p[1], r: p[2], z: p[3], art: p[4] || 'l', w: 0, q: k[0] === 'a' ? 2 : k[0] === 'n' ? (t.dazu ? -.5 : .5) : n / p[3] }); });
    return l;
  }
  /** Kerbe am Gehäuse, auf die eine Marke zeigen muss. Stehen zwei Räder dicht beisammen, ist es ein kurzer Strich dazwischen. */
  function kerbe(e, i, alle) {
    const w = (e.w - 90) / 57.2958, c = Math.cos(w), s = Math.sin(w), luft = Math.min(...alle.filter((q) => q !== e).map((q) => Math.hypot(q.x - e.x - c * (e.r + 6), q.y - e.y - s * (e.r + 6)) - q.r + 6));
    return `<g id="kb${i}" transform="translate(${e.x} ${e.y}) rotate(${e.w})" fill="${GELB}">${luft < 13 ? `<rect x="-3" y="${-e.r - Math.max(5, luft)}" width="6" height="${Math.max(6, luft + 1)}" stroke="${O}" stroke-width="1"/>` : `<path d="M0 ${-e.r - 1}l-7 -13h14z" stroke="${O}" stroke-width="1.600"/>`}</g>`;
  }
  /** Bild vom Steuertrieb. aus = { Rad: Grad daneben }, mitRiemen = Riemen oder Ketten liegen auf. stell(w) dreht alles auf den Kurbelwinkel w. */
  function steuerbild(o, { aus = {}, mitRiemen = true } = {}) {
    const [gruppe] = o.key.split('.'), R = raeder(o.c, o.key), t = Triebe.vom(o.c), zug = ['zriemen2', 'zriemen', 'kette2', 'kette'].filter((k) => { const p = teil(`${gruppe}.${k}`); return p && (!p.wenn || p.wenn(o.c, o.j)) && (o.key === `${gruppe}.${k}` || !o.j.raus.includes(`${gruppe}.${k}`)); });
    const html = szene({ ...o, stil: 'riemen' }, 0, 0) + R.map((e, i) => `<g id="rd${i}">${Triebe.zahnrad(e.x, e.y, e.r, e.z, e.art, e.marke ? e.w || 1 : 0)}</g>`).join('') + zug.map((k) => `<g class="lauf" data-v="${k === 'zriemen2' && t.zw2 ? t.zw[2] * .5 : t.kw[2]}" ${!mitRiemen && o.key === `${gruppe}.${k}` ? 'opacity="0"' : ''}>${teil(`${gruppe}.${k}`).d(o.c, o.j)}</g>`).join('') + R.map((e, i) => (e.marke ? kerbe(e, i, R) : '')).join('');
    const winkel = (e, w) => w * e.q + (aus[e.k] || 0), stell = (w) => { R.forEach((e, i) => drehe(`#rd${i}`, `rotate(${winkel(e, w)} ${e.x} ${e.y})`)); laufe(w); };
    return { html, R, stell, winkel };
  }
  /** Riemen weiterschieben: das Muster wandert mit der Kurbelwelle */
  const laufe = (w) => document.querySelectorAll('#gs .lauf').forEach((g) => g.querySelectorAll('[stroke-dasharray]').forEach((e) => e.setAttribute('stroke-dashoffset', (-w / 57.2958 * +g.dataset.v).toFixed(1))));
  /** Wohin sich die Kurbelwelle dreht, von der Riemenseite gesehen: Vorzeichen und die Wörter für vor und zurück */
  const laufrichtung = (c) => (c.linksrum ? [-1, 'links', 'Rechts'] : [1, 'rechts', 'Links']);
  /** Um wie viel Grad ein Rad bei diesem Auto daneben steht */
  const daneben = (o) => { const R = raeder(o.c, o.key), z = kaputt(o.j).zahn || {}; return Object.fromEntries(R.filter((e) => z[e.k]).map((e) => [e.k, z[e.k] * 360 / e.z])); };

  // ---------- Marken decken ----------
  /* Beim PT Cruiser zieht die Spannrolle das Auslassrad einen halben Zahn mit. Wer es genau auf die Marke stellt, landet daneben. */
  const MITZUG = { ptcruiser: { nw2: -3.75 } };
  function steuern(o) {
    const kette = o.key.startsWith('kette'), was = kette ? 'Kette' : 'Riemen', nur = !!o.wieder, fehlt = daneben(o), zug = o.key === 'zahn.zriemen' ? MITZUG[o.c.id] || {} : {}, aus = {};
    raeder(o.c, o.key).filter((e) => e.marke).forEach((e) => { aus[e.k] = nur ? fehlt[e.k] || 0 : (Math.random() < .5 ? -1 : 1) * rnd(14, 38); });
    const b = steuerbild(o, { aus, mitRiemen: false }), mk = b.R.filter((e) => e.marke); let e = null, lw = 0, f = 0, zieht = 0, w0 = {};
    const svg = rahmen('steuern', { text: `Dreh jedes Rad mit dem Finger, bis seine rote Marke auf die Kerbe zeigt. Je weiter außen du ziehst, desto feiner geht es.${zug.nw2 ? ' Links ist der Riemen noch lose, bis die Rolle ihn spannt.' : ''}`, ...o }, b.html, reihe(taste(`${was} auflegen`)), GROSS);
    const luft = (q) => enge(80 / q.r, 3, 5), passt = (q) => Math.abs(lage(aus[q.k])) <= luft(q), mal = () => { b.stell(0); b.R.forEach((q, i) => { if (q.marke) at(`#kb${i}`, { fill: passt(q) ? GRUEN : GELB }); }); }; mal();
    const rad = (p) => mk.map((q) => [Math.hypot(p[0] - q.x, p[1] - q.y) - q.r, q]).sort((x, y) => x[0] - y[0])[0][1], w = (p) => Math.atan2(p[1] - e.y, p[0] - e.x) * 57.2958;
    finger(svg, {
      ab: (p) => { if (vorbei() || zieht) return; e = rad(p); lw = w(p); sag(`${e.name}: ${e.k === 'kw' ? 'hier zählt jedes Grad doppelt.' : 'Marke auf die Kerbe.'}`); },
      zug: (p) => { if (!e || vorbei() || zieht) return; const n = w(p), d = lage(n - lw), vor = passt(e); lw = n; aus[e.k] += d; if (Math.random() < .08) Ton.raste(); if (passt(e) && !vor) brumm(12); mal(); },
      auf: () => { if (e && Math.abs(lage(aus[e.k])) <= (zug[e.k] ? 1.4 : luft(e) * 1.2) && !vorbei()) { aus[e.k] = 0; Ton.klick(); mal(); } e = null; },
    });
    const pruef = () => {
      const s = mk.map((q) => [Math.abs(lage(aus[q.k])), q]).sort((x, y) => y[0] - x[0])[0]; if (mk.every(passt)) { document.querySelectorAll('#gs .lauf').forEach((g) => g.setAttribute('opacity', 1)); Ton.klack(); return schluss(Math.min(3, f), f ? '' : `Alle Marken stehen. ${was} liegt auf.`); }
      f++; Ton.nein(); brumm(70); sag(zug[s[1].k] && Math.abs(s[0] - Math.abs(zug[s[1].k])) < 1.6 ? `Beim Spannen hat der Riemen das Rad der ${s[1].name} mitgezogen. Seine Marke steht jetzt einen halben Zahn zu hoch.` : `${s[1].name}: Die Marke liegt ${eins(s[0])}° daneben. So trifft Ventil auf Kolben.`, 'rot');
    };
    $('#gk').onclick = () => {
      if (vorbei() || zieht) return; if (!Object.keys(zug).length) return pruef(); let q = 0; zieht = 1; w0 = { ...aus }; Ton.knarz(); sag('Die Rolle spannt …');
      takt(svg, (dt) => { q = Math.min(1, q + dt * 2.2); Object.keys(zug).forEach((k) => { aus[k] = w0[k] + zug[k] * q; }); mal(); if (q < 1) return true; zieht = 0; pruef(); return false; });
    };
  }

  // ---------- Zwei Umdrehungen von Hand ----------
  function zweimal(o) {
    const b = steuerbild(o), kw = b.R.find((e) => e.k === 'kw'), [LR, vor, zurueck] = laufrichtung(o.c); let w = 0, max = 0, f = 0, halb = false;
    const svg = rahmen('zweimal', { titel: 'Zwei Umdrehungen von Hand', text: `Dreh die Kurbelwelle am Schlüssel langsam zweimal ${vor} herum. Mal dazu Kreise. Hakt es irgendwo, sofort aufhören. Danach müssen alle Marken wieder stehen.`, ...o }, b.html + `<g id="zs">${P('M-7 -9h14l5 96q-12 9 -24 0z', 'url(#mStahl)')}${disc(0, 0, 15, 'url(#mStahl)')}${disc(0, 0, 6, O)}</g>` + balken, '', GROSS);
    const mal = () => { b.stell(w * LR); drehe('#zs', `translate(${kw.x} ${kw.y}) rotate(${w * LR})`); fort(enge(w / 720, 0, 1)); }; mal();
    const kr = kreisen((d) => {
      if (vorbei()) return; w = enge(w + d * LR, -60, 720); max = Math.max(max, w); if (Math.random() < .09) Ton.raste();
      if (max - w > 28) { f++; max = w; Ton.nein(); brumm(60); sag(`Falsch herum! ${zurueck} herum wird die gezogene Seite locker, und der Trieb kann überspringen.`, 'rot'); }
      if (w > 360 && !halb) { halb = true; Ton.klack(); sag('Eine Umdrehung. Die Nockenwelle hat sich nur halb gedreht, ihre Marke steht gegenüber.'); }
      mal(); if (w >= 720) { Ton.klong(); brumm(30); schluss(Math.min(3, f), f ? '' : 'Nichts hakt, und alle Marken stehen wieder.'); }
    });
    finger(svg, { ab: kr.ab, zug: kr.zug });
  }

  // ---------- Prüfung: auf OT drehen und die Marken anschauen ----------
  function markenblick(o) {
    const q = { ...o, key: o.key || 'zahn.zriemen' }, zwei = (Triebe.vom(o.c) || {}).zw2, aus = { ...daneben(q), ...(zwei && daneben({ ...q, key: 'zahn.zriemen2' })) }, b = steuerbild(q, { aus }), kw = b.R.find((e) => e.k === 'kw'), [LR, vor] = laufrichtung(o.c); let w = -rnd(110, 330), rueck = 0;
    const svg = rahmen('markenblick', { text: `Dreh die Kurbelwelle ${vor} herum, bis ihre Marke auf der Kerbe steht. Dann schau auf die anderen Räder. Mal dazu Kreise.`, ...q }, b.html + `<g id="zs">${P('M-7 -9h14l5 96q-12 9 -24 0z', 'url(#mStahl)')}${disc(0, 0, 15, 'url(#mStahl)')}${disc(0, 0, 6, O)}</g>`, reihe(taste('Marken ablesen')), GROSS);
    const mal = () => { b.stell(w * LR); drehe('#zs', `translate(${kw.x} ${kw.y}) rotate(${w * LR})`); }; mal();
    const kr = kreisen((g) => { if (vorbei()) return; const d = g * LR; w += d; if (d < 0 && (rueck -= d) > 40) { rueck = 0; Ton.nein(); sag(`Immer nur ${vor} herum drehen, sonst wird die gezogene Seite locker.`, 'rot'); } if (Math.random() < .08) Ton.raste(); mal(); }); finger(svg, { ab: kr.ab, zug: kr.zug });
    $('#gk').onclick = () => {
      if (vorbei()) return; const v = lage(w); if (Math.abs(v) > 5) { Ton.nein(); return sag(`Die Kurbelwelle steht noch ${Math.round(Math.abs(v))}° neben ihrer Kerbe.`, 'rot'); }
      w -= v; mal(); if (Math.round(w / 360) % 2) { Ton.nein(); return sag('Die Kurbelwelle steht, aber die Nockenwelle zeigt zur anderen Seite. Das ist der obere Totpunkt beim Gaswechsel. Noch eine Umdrehung!', 'rot'); }
      b.R.forEach((e, i) => { if (e.marke) at(`#kb${i}`, { fill: Math.abs(aus[e.k] || 0) < 3 ? GRUEN : '#ff5a47' }); }); Ton.klick(); schluss(0, 'Abgelesen.');
    };
  }

  // ---------- Prüfung: Wie weit hinkt die Nockenwelle nach? ----------
  /* Zwei Lupen: links die Marke der Nockenwelle am Lagerdeckel, rechts die Gradteilung am Schwingungsdämpfer. Eine zu lange Kette lässt die Nockenwelle später ankommen.
     Dreht man zurück, wird die andere Seite der Kette straff. Dann bleibt die Nockenwelle zuerst stehen, und die Zahl stimmt erst wieder, wenn man vorwärts weiterdreht. */
  function kettengrad(o) {
    const lang = Messwerte.dehnung(o.j), VORHER = 46, LOSE = 8, GENAU = .6, [NX, KX] = [76, 224], Y = 94, R = 66, NR = 170, KR = 190; let kw = -VORHER, nw = kw - lang;
    const strahl = (x, y, r, w, l, breit, q) => `<path d="M${x} ${y - r}v${l}" transform="rotate(${w.toFixed(2)} ${x} ${y})" stroke="${q}" stroke-width="${breit}"/>`, lupe = (x, id, html) => `<clipPath id="${id}"><circle cx="${x}" cy="${Y}" r="${R}"/></clipPath><g clip-path="url(#${id})">${disc(x, Y, R, '#2b3336', 0)}${html}</g>${ring(x, Y, R + 1, 7, O)}${ring(x, Y, R + 1, 4, BLAU)}`;
    const ny = Y + 6 + NR, ky = Y + 4 + KR, reihum = (von, bis, schritt, f) => Array.from({ length: Math.round((bis - von) / schritt) + 1 }, (_, i) => f(von + i * schritt)).join('');
    const welle = `${P(`M${NX - R - 4} ${Y - R - 4}h${2 * R + 8}V${Y + 4}H${NX - R - 4}Z`, 'url(#mAlu)')}${disc(NX - 34, Y - 30, 13, 'url(#mStahl)')}${disc(NX + 34, Y - 30, 13, 'url(#mStahl)')}<path d="M${NX - 7} ${Y + 5}L${NX} ${Y - 12}L${NX + 7} ${Y + 5}Z" fill="#1f2426" stroke="${O}" stroke-width="1.500"/><g id="kn">${disc(NX, ny, NR, 'url(#mStahl)')}${ring(NX, ny, NR - 30, 2, '#7f8a8f')}${reihum(-80, 80, 16, (w) => (w ? disc(NX + Math.sin(w / 57.2958) * (NR - 44), ny - Math.cos(w / 57.2958) * (NR - 44), 7, '#4b5357') : ''))}${strahl(NX, ny, NR - 1, 0, 26, 4.6, '#c23a2d')}</g>`;
    const scheibe = `${P(`M${KX - R - 4} ${Y - R - 4}h${2 * R + 8}V${Y - 22}H${KX - R - 4}Z`, 'url(#mAlu)')}<g id="kd">${disc(KX, ky, KR, '#3a4246')}${ring(KX, ky, KR - 22, 42, '#59646a')}${reihum(-50, 34, 1, (g) => strahl(KX, ky, KR, -g * 2.11, g % 5 ? 9 : 17, g % 5 ? 1.4 : 2.6, '#f8f9f4'))}${reihum(-50, 30, 5, (g) => `<g transform="rotate(${(-g * 2.11).toFixed(2)} ${KX} ${ky})">${tx(KX, ky - KR + 35, g ? Math.abs(g) : 'OT', 16, g < 0 ? '#93a0a5' : g ? '#fff' : GELB)}</g>`)}</g><path d="M${KX - 11} ${Y - 40}h22l-9 42h-4z" fill="${GELB}" stroke="${O}" stroke-width="1.600" stroke-linejoin="round"/>`;
    const svg = rahmen('kettengrad', { neu: 1, titel: 'Kettenlängung ablesen', text: 'Dreh die Kurbelwelle rechts herum, bis links der rote Strich der Nockenwelle genau unter der Kerbe im Lagerdeckel steht. Dann lies rechts die Grade ab. Mal dazu Kreise.', ...o }, `${grundbild('#4d5654')}${lupe(NX, 'kl1', welle)}${lupe(KX, 'kl2', scheibe)}${tx(NX, 184, 'Nockenwelle', 16, '#fff')}${tx(KX, 184, 'Kurbelwelle', 16, '#fff')}<g id="kg">${P('M-5 -6h10l3 36q-8 6 -16 0z', 'url(#mStahl)')}${disc(0, 0, 11, 'url(#mStahl)')}${disc(0, 0, 5, O)}</g>`, reihe(taste('Ablesen')));
    const mal = () => { drehe('#kn', `rotate(${(nw * 1.35).toFixed(2)} ${NX} ${ny})`); drehe('#kd', `rotate(${(kw * 2.11).toFixed(2)} ${KX} ${ky})`); drehe('#kg', `translate(150 178) rotate(${(kw * 4).toFixed(1)})`); }; mal();
    const kr = kreisen((d) => {
      if (vorbei()) return; const da = Math.abs(nw) <= GENAU; kw = Math.max(-VORHER, kw + d * (Math.abs(nw) < 8 ? .1 : .24)); nw = enge(nw, kw - lang, kw - lang + LOSE); if (Math.random() < .08) Ton.raste();
      if (!da && Math.abs(nw) <= GENAU) brumm(10); if (nw > 21) { kw = -VORHER; nw = kw - lang; Ton.klack(); sag('Zwei Umdrehungen weiter. Gleich kommt der Strich wieder.'); } mal();
    }); finger(svg, { ab: kr.ab, zug: kr.zug });
    $('#gk').onclick = () => {
      if (vorbei()) return; if (Math.abs(nw) > GENAU) { Ton.nein(); return sag(nw < 0 ? 'Links steht der Strich noch vor der Kerbe.' : 'Links ist der Strich schon vorbei. Dreh vorwärts weiter, nach zwei Umdrehungen kommt er wieder.', 'rot'); }
      if (kw - nw < lang - .3) { Ton.nein(); return sag('Du hast zurückgedreht. Jetzt hängt die Kette auf der falschen Seite durch, und rechts steht eine falsche Zahl. Dreh vorwärts weiter, bis der Strich wiederkommt.', 'rot'); }
      const g = Math.round(kw * 2) / 2; o.erg = Messwerte.gradsatz(g); Ton.klick(); schluss(0, `Rechts stehen ${eins(g)} Grad.`);
    };
  }

  // ---------- Einstellen, was von selbst nachgibt: im richtigen Moment festziehen ----------
  /* mal(v) zeichnet den Zustand v zwischen 0 (lose) und 1 (stramm). ziel ± tol ist sauber, ± 2 tol geht noch. weg = wie schnell es zurückwandert. */
  function einstellen(name, o, { bild, mal, ziel, tol, weg, start, zug, art, vb, lose, fest, gut }) {
    let v = start, an = false, f = 0; const svg = rahmen(name, o, bild, reihe(taste('Festziehen')), vb), k = art === 'kreis' ? kreisen((d) => { v = enge(v + d / zug, 0, 1); if (Math.random() < .08) Ton.raste(); }) : { ab() {}, zug: (p, d) => { v = enge(v + d[0] / zug, 0, 1); if (Math.random() < .05) Ton.knarz(); } };
    finger(svg, { ab: (p) => { an = true; k.ab(p); }, zug: (p, d) => { if (!vorbei()) k.zug(p, d); }, auf: () => { an = false; } });
    mal(v); takt(svg, (dt) => { if (vorbei()) return false; if (!an) v = Math.max(0, v - weg * dt * (.4 + v)); mal(v); return true; });
    $('#gk').onclick = () => {
      if (vorbei()) return; const d = v - ziel; Ton.ratsche(); if (Math.abs(d) <= tol) return schluss(Math.min(3, f), f ? '' : gut);
      if (Math.abs(d) <= tol * 2) return schluss(Math.min(3, f + 1), d < 0 ? 'Fest. Ein wenig locker, aber noch im Bereich.' : 'Fest. Ein wenig stramm, aber noch im Bereich.'); f++; Ton.nein(); brumm(50); sag(d < 0 ? lose : fest, 'rot');
    };
  }
  /** Spannrolle mit Exzenter: Der Zeiger muss in die Kerbe */
  function zeiger(o) {
    const cx = 142, cy = 114, warm = o.c.id === 'v70', z = (v) => 180 - 52 + v * 104, strich = (v, t) => { const a = z(v) / 57.2958, c = Math.cos(a), s = Math.sin(a); return L(`M${cx + c * 92} ${cy + s * 92}L${cx + c * 108} ${cy + s * 108}`, O, 7) + L(`M${cx + c * 92} ${cy + s * 92}L${cx + c * 108} ${cy + s * 108}`, t === '20' || !t ? GELB : '#dfe5e7', 4) + (t ? tx(cx + c * 122, cy + s * 122 + 5, `${t}°`, 15, '#fff') : ''); };
    einstellen('zeiger', { titel: 'Riemen spannen', text: `Dreh die Rolle rechts herum, bis der Zeiger ${warm ? 'auf der Marke für die Temperatur steht. In der Halle hat es 20 Grad' : 'in der Kerbe steht'}. Lässt du los, gibt der Riemen langsam nach. Zieh im richtigen Moment fest.`, ...o }, {
      bild: grundbild('#4d5654') + `<path id="zb" fill="none" stroke="#1d2224" stroke-width="22"/><path id="zc" fill="none" stroke="#3a4246" stroke-width="17"/><path id="zd" fill="none" stroke="#10171a" stroke-width="7" stroke-dasharray="6 7"/>` + (warm ? strich(.34, '−20') + strich(.5, '20') + strich(.66, '50') : strich(.5)) + `<g id="zz"><path d="M${cx - 50} ${cy - 12}L${cx - 90} ${cy}L${cx - 50} ${cy + 12}Z" fill="#c23a2d" stroke="${O}" stroke-width="2" stroke-linejoin="round"/></g><g id="zr">${disc(cx, cy, 58, '#30383c')}${ring(cx, cy, 47, 2, '#6b767a')}${disc(cx, cy, 34, 'url(#mStahl)')}</g><g id="zi"><path d="M${cx - 6} ${cy - 6}h12l10 116h-32z" fill="${BLAU}" stroke="${O}" stroke-width="2"/>${disc(cx, cy, 13, '#dfe5e7')}<path d="M${cx - 7} ${cy - 4}L${cx} ${cy - 8}L${cx + 7} ${cy - 4}V${cy + 4}L${cx} ${cy + 8}L${cx - 7} ${cy + 4}Z" fill="#3c4549"/></g>`,
      mal: (v) => { const e = v * 13, b = `M${cx + 116} -12L${cx + 74 + e} ${cy - 22}Q${cx + 69 + e} ${cy} ${cx + 74 + e} ${cy + 22}L${cx + 116} 236`; ['#zb', '#zc', '#zd'].forEach((q) => at(q, { d: b })); drehe('#zr', `translate(${e} 0)`); drehe('#zz', `rotate(${-52 + v * 104} ${cx} ${cy})`); drehe('#zi', `rotate(${-35 + v * 90} ${cx} ${cy})`); },
      start: .08, ziel: .5, tol: .055, weg: .06, zug: 260, art: 'kreis', lose: 'Der Zeiger steht vor der Kerbe: zu locker. Der Riemen kann einen Zahn überspringen.', fest: 'Der Zeiger ist über die Kerbe hinaus: zu stramm. Der Riemen heult, und die Lager laufen sich tot.', gut: 'Zeiger in der Kerbe, und fest.' });
  }
  /** Alte Motoren ohne Zeiger: Der Riemen muss sich zwischen zwei Fingern gerade noch um 90° verdrehen lassen */
  function verdreh(o) {
    const rx = 84, ry = 118, X = 214, N = 40; let alt = 9;
    const finge = (s) => `<path d="M${s * 14} -13q${s * 34} -9 ${s * 92} -4v36q${s * -58} 6 ${s * -92} -6q${s * -9} -13 0 -26z" fill="#e3b48f" stroke="${O}" stroke-width="2"/><path d="M${s * 17} -6q${s * 10} -4 ${s * 15} 1v11q${s * -7} 4 ${s * -15} 0z" fill="#f6d9c4" stroke="${O}" stroke-width="1"/>`;
    einstellen('verdreh', { titel: 'Riemen spannen', text: 'Dreh die Exzenterrolle rechts herum, das spannt. In der Mitte zwischen den Rädern muss sich der Riemen mit Daumen und Zeigefinger gerade noch um 90° verdrehen lassen: Dann siehst du dort nur noch seine Kante.', ...o }, {
      bild: grundbild('#4d5654') + `<g id="vb"></g>${disc(rx, ry, 50, '#30383c')}${ring(rx, ry, 41, 2, '#6b767a')}<g id="vi">${disc(rx + 5, ry - 4, 27, 'url(#mStahl)')}${disc(rx - 6, ry + 10, 4.5, O)}${disc(rx + 16, ry + 8, 4.5, O)}<path d="M${rx} ${ry}l12 -5l34 88h-24z" fill="${BLAU}" stroke="${O}" stroke-width="2"/>${disc(rx + 5, ry - 4, 11, '#dfe5e7')}</g>`,
      mal: (v) => {
        const th = 90 + (.5 - v) * 170; drehe('#vi', `rotate(${-40 + v * 95} ${rx} ${ry})`); if (Math.abs(th - alt) < .6) return; alt = th; const q = Array.from({ length: N + 1 }, (_, i) => { const t = i / N, s = Math.pow(Math.sin(Math.PI * t), 1.6), a = th * s / 57.2958; return [-10 + 240 * t, Math.cos(a)]; }); let h = '';
        for (let i = 0; i < N; i++) { const [y1, a] = q[i], [y2, b] = q[i + 1], w1 = Math.max(1.6, Math.abs(a) * 19), w2 = Math.max(1.6, Math.abs(b) * 19), vorn = a + b > 0; h += `<path d="M${X - w1} ${y1}H${X + w1}L${X + w2} ${y2 + .6}H${X - w2}Z" fill="${vorn ? (i % 2 ? '#2b3336' : '#101415') : '#66737a'}"/>`; }
        $('#vb').innerHTML = `${h}<path d="${['', '-'].map((s) => q.map(([y, a], i) => `${i ? 'L' : 'M'}${X + (s ? -1 : 1) * Math.max(1.6, Math.abs(a) * 19)} ${y}`).join('')).join('')}" fill="none" stroke="${O}" stroke-width="2"/><g transform="translate(${X} 110)">${finge(1)}${finge(-1).replace('<path', '<path opacity="0"')}</g>`;
      },
      start: .05, ziel: .5, tol: .07, weg: .05, zug: 260, art: 'kreis', lose: 'Er lässt sich weiter als 90° verdrehen, du siehst schon seinen Rücken. Zu locker, er kann überspringen.', fest: 'Er lässt sich kaum verdrehen. Zu stramm: Dann heult er, und die Lager laufen sich tot.', gut: 'Genau eine Vierteldrehung. Fest.' });
  }
  /** Keilriemen ohne automatischen Spanner: Lichtmaschine hinausdrücken und die Durchbiegung messen */
  function stramm(o) {
    const was = o.was || 'Lichtmaschine';
    einstellen('stramm', { titel: 'Riemen spannen', text: `Zieh mit dem Finger nach rechts, das drückt ${o.wen || 'die Lichtmaschine'} nach außen. Unter dem Daumen soll der Riemen in der Mitte 8 bis 12 mm nachgeben. Lässt du los, rutscht er langsam zurück.`, ...o }, {
      bild: grundbild('#4d5654') + `<path id="sb" fill="none" stroke="${O}" stroke-width="13"/><path id="sc" fill="none" stroke="#3a4246" stroke-width="9"/>${disc(58, 146, 46, '#454e52')}${disc(58, 146, 38, 'url(#mStahl)')}${disc(58, 146, 10, '#59646a')}<g id="sl">${disc(0, 0, 40, 'url(#mAlu)')}${disc(0, 0, 25, 'url(#mStahl)')}${disc(0, 0, 9, '#59646a')}<path d="M-6 34L22 96" stroke="${O}" stroke-width="15" stroke-linecap="round"/><path d="M-6 34L22 96" stroke="${BLAU}" stroke-width="11" stroke-linecap="round"/></g><g id="sd"><path d="M-17 -8q-3 -52 -12 -76h52q-6 28 -5 76q-17 20 -35 0z" fill="#e3b48f" stroke="${O}" stroke-width="2"/><path d="M-9 -14q9 -9 18 0v15q-9 8 -18 0z" fill="#f6d9c4" stroke="${O}" stroke-width="1"/></g>` + box(168, 62, 24, 96, 3, '#f8f9f4') + Array.from({ length: 8 }, (_, i) => L(`M168 ${72 + i * 11}h${i % 2 ? 7 : 12}`, O, 1.4)).join('') + tx(180, 176, '', 22, '#fff', 'middle', 'id="sm"') + tx(238, 26, was, 17, '#e8ece9'),
      mal: (v) => { const mm = 30 - 26 * v, x = 226 + v * 26, y1 = 101, y2 = 122, m = (y1 + y2) / 2 + mm * 1.6; ['#sb', '#sc'].forEach((q) => at(q, { d: `M52 ${y1}L146 ${m}L${x} ${y2}A26 26 0 0 1 ${x + 6} 172L62 191` })); drehe('#sl', `translate(${x} 147)`); drehe('#sd', `translate(146 ${m - 13})`); $('#sm').textContent = `${Math.round(mm)} mm`; },
      start: .12, ziel: .77, tol: .08, weg: .05, zug: 190, lose: 'Mehr als eine Daumenbreite Luft: zu locker. Beim ersten Regen rutscht er durch und kreischt.', fest: 'Er gibt fast nicht nach: zu stramm. Das ruiniert die Lager von Lichtmaschine und Wasserpumpe.', gut: 'Ein Finger breit. So soll es sein.' });
  }

  // ---------- Riementrieb, der läuft ----------
  /** Alle Scheiben: [Kürzel, x, y, r, Drehzahl zur Kurbelwelle] */
  function scheiben(c) {
    const t = Triebe.MOTOR[c.id].riemen, da = []; ['weg', 'weg2'].forEach((w) => { if (t[w]) t[w].split(' ').forEach((q) => { const k = q.replace('-', ''), [x, y, r] = t[k]; if (!da.some((e) => e.k === k)) da.push({ k, x, y, r, q: t.kw[2] / r * (q[0] === '-' ? -1 : 1) }); }); });
    if (t.reib) [['reib', -1], ['wapu', 1]].forEach(([k, s]) => da.push({ k, x: t[k][0], y: t[k][1], r: t[k][2], q: t.kw[2] / t[k][2] * s })); return da;
  }
  const gesicht = (c, e) => (e.k === 'kw' ? teil('riemen.daempfer').d(c) : Triebe.SCHEIBE[{ lima: Triebe.MOTOR[c.id].riemen.frei ? 'freilauf' : 'lima', klima: 'klima', servo: 'servo', wapu: Motorbau.B(c).guss ? 'wapu' : 'wapuk', reib: 'reib' }[e.k] || 'rolle'](e.x, e.y, e.r));
  function riemenbild(o, mitRiemen = true) {
    if (o.c.zweitakt) return Trabant.riemenbild(o, laufe);
    const q = { ...o, key: 'riemen.riemen', stil: 'riemen' }, S = scheiben(o.c), t = Triebe.MOTOR[o.c.id].riemen, zug = mitRiemen ? ['riemen', ...(t.weg2 ? ['riemen2'] : [])] : [];
    return { S, html: szene(q, 0, 0) + S.map((e, i) => `<g id="rd${i}">${gesicht(o.c, e)}</g>`).join('') + zug.map((k) => `<g class="lauf" data-v="${t.kw[2]}">${teil(`riemen.${k}`).d(o.c, o.j)}</g>`).join(''), stell: (w) => { S.forEach((e, i) => drehe(`#rd${i}`, `rotate(${w * e.q} ${e.x} ${e.y})`)); laufe(w); } };
  }
  const name = (c, k) => (k === 'um' && !c.zweitakt && (Triebe.MOTOR[c.id].riemen.hand === 'rolle' || Triebe.zweit(c, 'um')) ? 'Spannrolle' : NAME[k]);
  /* Lautstärke als Balken, damit man auch ohne Ton spielen kann */
  const pegel = `<rect x="14" y="12" width="332" height="24" rx="8" fill="#1b2224" opacity=".88"/>${tx(26, 30, 'Geräusch', 17, '#dfe5e7', 'start')}<rect x="104" y="19" width="232" height="10" rx="5" fill="#3a4246"/><rect id="lp" x="104" y="19" width="0" height="10" rx="5" fill="${GELB}"/>`, laut = (v) => at('#lp', { width: (enge(v, 0, 1) * 232).toFixed(0), fill: v > .7 ? '#ff5a47' : v > .35 ? GELB : GRUEN });

  // ---------- Prüfung: Stethoskop an jede Scheibe, oder jede Rolle von Hand drehen ----------
  function horch(o) {
    const hand = !!o.hand, k = kaputt(o.j), b = riemenbild(o, !hand), S = b.S.filter((e) => !hand || e.k !== 'kw'), da = {}, dreht = {}, tempo = {}; let w = 0, wo = null, t = 0, p0 = null, la = 0, tick = 0;
    const svg = rahmen(hand ? 'rollendreh' : 'horch', { text: hand ? 'Der Riemen ist unten. Gib jeder Scheibe mit dem Finger einen Schubs und schau, wie sie ausläuft.' : 'Der Motor läuft. Halt die Spitze der Reihe nach an die Mitte jeder Scheibe und horch.', ...o }, b.html + '<g id="hp"></g>' + pegel + `<rect x="14" y="362" width="332" height="28" rx="8" fill="#1b2224" opacity=".88"/>${tx(180, 382, hand ? 'Noch nichts gedreht.' : 'Noch nichts abgehört.', 18, '#fff', 'middle', 'id="ht"')}` + (hand ? '' : `<g id="hs" transform="translate(-90 0)"><path d="M0 0L14 40" stroke="${O}" stroke-width="6" stroke-linecap="round"/><path d="M0 0L14 40" stroke="#e8eef0" stroke-width="3.500" stroke-linecap="round"/>${box(4, 38, 26, 40, 8, BLAU)}</g>`), reihe(taste('Notieren')), GROSS);
    const krank = (e) => k.wo === e.k && !(hand && k.still), sagt = (e) => `${name(o.c, e.k)}: ${krank(e) ? (hand ? k.hand || 'rau, bleibt gleich stehen!' : k.ohr || 'mahlt und heult!') : hand ? 'läuft weich aus.' : 'ruhiges Surren.'}`;
    const merk = (e) => { if (da[e.k]) return; da[e.k] = 1; Ton.klick(); $('#hp').insertAdjacentHTML('beforeend', `<circle cx="${e.x}" cy="${e.y}" r="${e.r + 5}" fill="none" stroke="${krank(e) ? '#ff5a47' : GRUEN}" stroke-width="3.500"/>`); };
    const treff = (p, y) => S.map((e) => [Math.hypot(e.x - p[0], e.y - p[1] + y) - e.r, e]).sort((a, c) => a[0] - c[0]).filter((q) => q[0] < 7).map((q) => q[1])[0];
    const spitze = (p) => { if (vorbei()) return; drehe('#hs', `translate(${p[0]} ${p[1] - 44})`); const e = treff(p, 44); if (e !== wo) { wo = e; t = 0; } };
    finger(svg, hand ? { ab: (p) => { wo = treff(p, 0); p0 = p; if (wo) { tempo[wo.k] = 0; la = Math.atan2(p[1] - wo.y, p[0] - wo.x); } }, zug: (p) => { if (!wo || vorbei()) return; const a = Math.atan2(p[1] - wo.y, p[0] - wo.x), d = lage((a - la) * 57.2958); la = a; dreht[wo.k] = (dreht[wo.k] || 0) + d; tempo[wo.k] = enge((tempo[wo.k] || 0) * .6 + d * 24, -900, 900); if (krank(wo) && Math.random() < .3) { Ton.knarz(); brumm(10); } }, auf: () => { if (wo && p0) { if (Math.abs(tempo[wo.k] || 0) < 60) tempo[wo.k] = 420; $('#ht').textContent = sagt(wo); merk(wo); laut(krank(wo) ? .85 : .12); } wo = null; } } : { ab: spitze, zug: spitze, auf: () => { wo = null; } });
    takt(svg, (dt) => {
      if (vorbei()) return false; tick += dt;
      if (hand) { S.forEach((e) => { const v = tempo[e.k] || 0; if (!v || e === wo) return; dreht[e.k] = (dreht[e.k] || 0) + v * dt * (krank(e) ? .6 + Math.random() * .8 : 1); tempo[e.k] = v * Math.exp(-dt * (krank(e) ? 5.5 : .75)); if (Math.abs(tempo[e.k]) < 12) tempo[e.k] = 0; if (krank(e) && Math.random() < .25) Ton.knarz(); }); b.S.forEach((e, i) => drehe(`#rd${i}`, `rotate(${dreht[e.k] || 0} ${e.x} ${e.y})`)); return true; }
      w += dt * 190; b.stell(w); const l = wo ? (krank(wo) ? .88 : .16) : .4; laut(l + Math.sin(tick * 31) * .04); if (!wo) return true; t += dt; if (tick % .16 < dt) (krank(wo) ? Ton.knarz : () => {})(); if (t > .45 && !da[wo.k]) { merk(wo); $('#ht').textContent = sagt(wo); } else if (da[wo.k]) $('#ht').textContent = sagt(wo); return true;
    });
    $('#gk').onclick = () => {
      if (vorbei()) return; const n = S.filter((e) => da[e.k]), rest = S.filter((e) => !da[e.k]).map((e) => name(o.c, e.k)); if (!n.length) { Ton.nein(); return sag(hand ? 'Du hast noch keine Scheibe gedreht.' : 'Du hast noch nirgends gehorcht.', 'rot'); }
      if (rest.length) { const x = n.find(krank); o.erg = `${x ? `${sagt(x)} ` : ''}${n.length - !!x ? `${Spiel.aufzaehlen(n.filter((e) => e !== x).map((e) => name(o.c, e.k)))}: ${hand ? 'leichtgängig' : 'ruhig'}. ` : ''}Nicht ${hand ? 'gedreht' : 'abgehört'}: ${rest.join(', ')}.`; } schluss(0, 'Notiert.');
    };
  }
  const rollendreh = (o) => horch({ ...o, hand: 1 });

  // ---------- Prüfung: Wasser auf den laufenden Riemen ----------
  function nass(o) {
    const k = kaputt(o.j), b = riemenbild(o); let w = 0, da = 0, seit = -1, fp = null, tick = 0, fertig = false;
    const svg = rahmen('nass', { text: 'Der Motor läuft. Sprüh Wasser auf den Riemen und achte auf das Geräusch. Finger, Ärmel und Lappen bleiben weg.', ...o }, b.html + pegel + `<g id="nf" transform="translate(-120 0)"><path id="ns" d="M0 0L-34 -12V12Z" fill="#dff1f6" opacity="0"/>${box(6, 6, 34, 56, 9, '#6fa3bd')}${P('M4 -9h30v13H22v7h-9V4H4z', '#f8f9f4')}</g>`, reihe(taste('Notieren')), GROSS), weg = svg.querySelector('.lauf path'), L0 = weg.getTotalLength(), pk = Array.from({ length: 90 }, (_, i) => { const q = weg.getPointAtLength(L0 * i / 90); return [q.x, q.y]; });
    const da2 = (p) => { fp = p; drehe('#nf', `translate(${p[0]} ${p[1]})`); }; finger(svg, { ab: da2, zug: da2, auf: () => { fp = null; at('#ns', { opacity: 0 }); } });
    takt(svg, (dt) => {
      if (vorbei()) return false; tick += dt; w += dt * 190; b.stell(w); const trifft = fp && pk.some((q) => Math.hypot(q[0] - fp[0] + 24, q[1] - fp[1]) < 24); if (fp) { at('#ns', { opacity: .7 }); if (tick % .1 < dt) Ton.pfff(); }
      if (trifft) da += dt; if (da > 1.1 && seit < 0) { seit = 0; Ton.klick(); sag({ 1: 'Es wird lauter!', '-1': 'Jetzt ist es leiser. Und nach ein paar Sekunden?' }[k.nass] || 'Der Riemen ist nass. Am Geräusch ändert sich nichts.', 'gut'); } if (seit >= 0) seit += dt;
      const n = k.nass || 0, v = seit < 0 ? .58 : n > 0 ? .95 : n < 0 ? (seit < 3.2 ? .16 : .58) : .58; if (n < 0 && seit > 3.4 && !fertig) { fertig = true; sag('Es zwitschert wieder wie vorher.'); } laut(v + Math.sin(tick * 29) * .05);
      if ((k.wo || k.nass || k.takt) && tick % (k.takt || .34) < dt) (n ? Ton.pfeif : Ton.knarz)(1500 + v * 900, .05 + v * .12, v * .035); return true;
    });
    $('#gk').onclick = () => { if (vorbei()) return; if (seit < 0 || (k.nass < 0 && seit < 3.4)) { Ton.nein(); return sag(seit < 0 ? 'Der Riemen ist noch trocken.' : 'Warte noch ein paar Sekunden.', 'rot'); } schluss(0, 'Notiert.'); };
  }

  // ---------- Prüfung: Laserlinie über alle Scheiben ----------
  function flucht(o) {
    const S = scheiben(o.c).filter((e) => e.k !== 'reib'), v = kaputt(o.j).flucht || {}, H = 300 / S.length, MM = 5, basis = v.kw || 0; let y = rnd(28, 60) * (Math.random() < .5 ? -1 : 1), fest = false; const Y = 104;
    const vier = (e, i) => { const x = H * (i + .5), h = enge(e.r * 1.5, 34, 74), dy = (v[e.k] || 0) * MM, br = Math.min(34, H - 12), glatt = /^(um|sp)/.test(e.k); return `<g transform="translate(${x} ${Y + dy})">${box(-br / 2, -h / 2 - 5, br, h + 10, 4, glatt ? '#30383c' : 'url(#mStahl)')}${glatt ? '' : [-9, -3, 3, 9].map((q) => `<path d="M${-br / 2} ${q * 1.3}H${br / 2}" stroke="${O}" stroke-width="2.400"/>`).join('')}</g><g transform="translate(${x + 5} 256) rotate(-90)">${tx(0, 0, name(o.c, e.k), 16, '#e8ece9', 'start')}</g>`; };
    const svg = rahmen('flucht', { text: 'Alle Scheiben von der Seite. Schieb den Laser mit dem Finger, bis seine Linie genau in der mittleren Rille der Kurbelwelle liegt. Dann siehst du, wer aus der Reihe tanzt.', ...o }, grundbild('#4d5654') + S.map(vier).join('') + `<g id="fl"><path d="M0 0H300" stroke="#ff2f22" stroke-width="2.500"/><path d="M0 0H300" stroke="#ff2f22" stroke-width="7" opacity=".25"/></g><g id="fm"></g>`, reihe(taste('Ablesen')), '-6 0 312 262');
    const mal = () => drehe('#fl', `translate(0 ${Y + basis * MM + y})`); mal(); finger(svg, { zug: (p, d) => { if (fest || vorbei()) return; const a = Math.abs(y); y = enge(y + d[1] * .6, -90, 90); if (Math.abs(y) < 1.6 && a >= 1.6) { Ton.klick(); brumm(12); } mal(); } });
    $('#gk').onclick = () => {
      if (vorbei() || fest) return; if (Math.abs(y) > 2.2) { Ton.nein(); return sag('Die Linie liegt noch nicht in der mittleren Rille der Kurbelwelle.', 'rot'); } y = 0; fest = true; mal();
      $('#fm').innerHTML = S.map((e, i) => { const d = (v[e.k] || 0) - basis, x = H * (i + .5); return `<g>${box(x - 17, 6, 34, 22, 6, d ? '#c23a2d' : '#2f7a4a')}${tx(x, 23, d ? `${d > 0 ? '+' : '−'}${eins(Math.abs(d))}` : '0', 17, '#fff')}</g>`; }).join(''); Ton.klick(); sag('Millimeter gegen die Kurbelwelle. Erlaubt ist etwa 1.', 'gut'); setTimeout(() => { if (!vorbei()) schluss(0, 'Notiert.'); }, 1300);
    };
  }

  // ---------- Lichtmaschine ausrichten: Unterlegscheiben wählen ----------
  function scheiben_(o) {
    const soll = Math.round((kaputt(o.j).flucht || {}).lima || 0) || Math.round(rnd(1, 3)), Y = 108, MM = 9; let d = 0, f = 0;
    const s = (x, h, br, id, t) => `<g id="${id}" transform="translate(${x} ${Y})">${box(-br / 2, -h / 2, br, h, 4, 'url(#mStahl)')}${[-10, -3.500, 3.500, 10].map((q) => `<path d="M${-br / 2} ${q}H${br / 2}" stroke="${O}" stroke-width="2.600"/>`).join('')}</g>${tx(x, 206, t, 16, '#e8ece9')}`;
    rahmen('scheiben', { text: `Der Laser liegt in der mittleren Rille der Kurbelwelle. Die Lichtmaschine steht ${soll} mm daneben. Leg Unterlegscheiben unter ihren Fuß, bis sie in einer Linie steht.`, ...o }, grundbild('#4d5654') + s(62, 96, 44, 'us0', 'Kurbelwelle') + s(222, 62, 40, 'us1', 'Lichtmaschine') + `<g id="uf"></g><path d="M0 ${Y}H300" stroke="#ff2f22" stroke-width="2.500"/><path d="M0 ${Y}H300" stroke="#ff2f22" stroke-width="7" opacity=".25"/>`, reihe(...[.5, 1, 2].map((x) => taste(`${eins(x)} mm`, `us_${x * 10}`, 'hell'))) + reihe(taste('Heraus damit', 'us_0', 'hell'), taste('Festziehen')));
    const mal = () => { drehe('#us1', `translate(222 ${Y + (soll - d) * MM})`); $('#uf').innerHTML = box(206, 168 - d * MM, 32, Math.max(1, d * MM), 1, '#c9a24a') + box(196, 168, 52, 12, 2, '#5d686c'); }; mal();
    [.5, 1, 2].forEach((x) => { $(`#us_${x * 10}`).onclick = () => { if (!vorbei() && d < 5) { d += x; Ton.tack(.6); mal(); } }; }); $('#us_0').onclick = () => { if (!vorbei()) { d = 0; Ton.klick(); mal(); } };
    $('#gk').onclick = () => { if (vorbei()) return; if (Math.abs(d - soll) < .3) { Ton.klack(); return schluss(Math.min(3, f), f ? '' : 'Der Laser liegt in beiden mittleren Rillen.'); } f++; Ton.nein(); sag(d < soll ? 'Der Laser liegt noch neben der mittleren Rille. Sie steht zu weit hinten.' : 'Jetzt steht sie zu weit vorn.', 'rot'); };
  }

  // ---------- Druckbilder: Riemen lockern, Kettenspanner zurückdrücken ----------
  PRESSEN.spanner = {
    bild: (o) => { const [x, y] = o.punkt || Triebe.hebel(o.c, o.an), X = enge(x - 150, 0, 60), Y = enge(y - 110, 0, 180); o.lx = x - X; o.ly = y - Y; return szene(o, X, Y) + `<g id="ph"><path d="M-7 8H7L10 128H-10Z" fill="url(#mStahl)" stroke="${O}" stroke-width="1.600"/>${disc(0, 0, 17, 'url(#mStahl)')}${disc(0, 0, 8, O)}</g>`; },
    mal: (p, v, o) => { drehe('#ph', `translate(${o.lx} ${o.ly}) rotate(${(o.lx > 150 ? 1 : -1) * (24 + v * 40)})`); if (!o.bleibt) at('#gteil', { transform: `translate(${p * -34} ${p * 60})`, opacity: 1 - p * .5 }); },
  };
  PRESSEN.kspanner = {
    bild: () => grundbild() + `<g id="ph">${box(104, 86, 122, 44, 4, 'url(#mStahl)')}${Array.from({ length: 9 }, (_, i) => `<path d="M${122 + i * 11} 86l5 7l5 -7" fill="none" stroke="${O}" stroke-width="1.800"/>`).join('')}</g>` + P('M8 52h128v26h-20v60h20v26H8z', 'url(#mAlu)') + box(22, 66, 60, 84, 6, '#7f8a8f') + disc(124, 65, 5, O) + `<g id="pp">${box(224, 74, 14, 68, 4, BLAU)}${L('M238 108H252', BLAU, 12)}</g><path id="pn" d="M124 20V96" stroke="#c23a2d" stroke-width="5" stroke-linecap="round" opacity="0"/><g id="pt"></g>`,
    mal: (p) => { const x = -p * 60; drehe('#ph', `translate(${x} 0)`); drehe('#pp', `translate(${x} 0)`); $('#pt').innerHTML = p > .03 && p < 1 ? `<ellipse cx="54" cy="${166 + (p * 130) % 34}" rx="4" ry="6" fill="#c98a1c"/>` : ''; at('#pn', { opacity: p >= 1 ? 1 : 0 }); },
  };

  /** Blech neben dem Kurbelwellenrad: Zwischen ihm und dem Riemen muss eine Fühlerlehre mit 1 mm gerade noch durchgehen */
  function fuehrspalt(o) {
    const X = 176, MM = 15, r = 150, cx = X + r, cy = 116, bogen = (q) => `M${(cx - (r + q) * .8).toFixed(1)} ${(cy - (r + q) * .6).toFixed(1)}A${r + q} ${r + q} 0 0 0 ${(cx - (r + q) * .8).toFixed(1)} ${(cy + (r + q) * .6).toFixed(1)}`;
    einstellen('fuehrspalt', { titel: 'Führung auf Abstand bringen', text: 'Schieb das Blech nach rechts an den Riemen heran. Die Fühlerlehre mit 1 mm soll dazwischen gerade noch durchgehen. Dann zieh es fest.', ...o }, {
      bild: grundbild('#4d5654') + disc(cx, cy, r - 24, 'url(#mStahl)') + ring(cx, cy, r - 40, 2, '#7f8a8f') + ring(cx, cy, r - 21, 9, '#8d989d') + ring(cx, cy, r - 8, 18, O) + ring(cx, cy, r - 8, 15, '#262c2f') + Array.from({ length: 13 }, (_, i) => `<path d="M${cx - r + 15} ${cy - 3.500}h9v7h-9z" transform="rotate(${(i - 6) * 9} ${cx} ${cy})" fill="#262c2f"/>`).join('')
        + `<g id="fb"><path d="${bogen(0)}L${cx - r * .8 - 46} ${cy + r * .6 + 14}V${cy - r * .6 - 14}Z" fill="#c6ced1" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>${[-52, 52].map((y) => `<rect x="${X - 34}" y="${cy + y - 9}" width="40" height="18" rx="9" fill="#3c4549" stroke="${O}" stroke-width="1.400"/>`).join('')}</g>${[-52, 52].map((y) => disc(96, cy + y, 12, 'url(#mStahl)') + disc(96, cy + y, 5, '#3c4549', 1)).join('')}<g id="fl"><path d="M${X - MM} -10h${MM}V${cy + 6}q0 9 ${-MM / 2} 9t${-MM / 2} -9z" fill="${GELB}" stroke="${O}" stroke-width="1.400"/><g transform="translate(${X - MM / 2} 46) rotate(-90)">${tx(0, 5, '1,0 mm', 14, O)}</g></g>`,
      mal: (v) => { const s = 4.2 * (1 - v); drehe('#fb', `translate(${(-s * MM).toFixed(1)} 0)`); drehe('#fl', s < .97 ? `translate(0 ${(-90 * (1 - s)).toFixed(1)})` : ''); },
      start: .04, ziel: .762, tol: .06, weg: 0, zug: 190, lose: 'Neben der Lehre ist noch Luft. So kann der Riemen über die Zähne steigen.', fest: 'Die Lehre passt nicht mehr hinein. So streift der Riemen am Blech und franst aus.', gut: 'Ein Millimeter. Der Riemen läuft frei und kann trotzdem nicht springen.' });
  }

  Object.assign(Griff, { fuehrspalt, steuern, zweimal, markenblick, kettengrad, zeiger, verdreh, stramm, horch, rollendreh, nass, flucht, scheiben: scheiben_, einstellen });
})();
