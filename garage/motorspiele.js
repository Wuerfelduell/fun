/* Handspiele für Zündung, Ventiltrieb und Einspritzung.
   Prüfungen:  funkenstrecke (Funkentester), kabelmessen und gluehmessen (rote Prüfspitze ziehen), spulenmessen (zwei Türme antippen), spruehdunkel (Wasser auf die Zündkabel),
               ventilspiel (Fühlerlehre), ruecklaufglas (Rücklauf der Injektoren).
   Handgriffe: ventilspiel mit stell = 'schraube' oder 'platte', pdstell (Abstand der Pumpe-Düse-Elemente), zuendfolge (Kabel stecken), zuendzeit (Verteiler verdrehen), leerlauf (Gemisch einstellen), strahlen (Einlasskanäle).
   Was krank ist, steht beim Fehler unter motor, siehe motorfaelle.js. */
(() => {
  const { enge, brumm, takt, finger, halten, kreisen, rahmen, schluss, vorbei, sag, tx, taste, reihe, fort, balken, at, drehe, grundbild, szene, einstellen, wahl, beiWahl, zeigWahl } = Griff, { box, disc, ring, P, L, hose, vf, rays } = Zeichne;
  const { B, BLOCK, verteilerort, spulenort, kabelmitte, plan } = Motorbau, W = Messwerte, $ = (q) => document.querySelector(q), rnd = (a, b) => a + Math.random() * (b - a);
  const O = '#23282b', GELB = '#f2b632', GRUEN = '#57d076', ROT = '#ff5a47', BLAU = '#3d5f7d', STAHL = 'url(#mStahl)', KUPFER = 'url(#mKup)', GUMMI = '#1b1f21', NACHT = '#1b2224';
  const zettel = (x, y, t, w = 84, f = '#fff', id = '') => `<g ${id ? `id="${id}"` : ''}><rect x="${x - w / 2}" y="${y - 13}" width="${w}" height="26" rx="7" fill="${NACHT}" opacity=".93"/>${tx(x, y + 6, t, 18, f)}</g>`;
  const block = (c) => (B(c).guss ? 'url(#mGuss)' : 'url(#mAlu)'), zyl = (c) => Zylinder.bis(c.zyl), fehlend = (l) => Spiel.aufzaehlen(l.map(String));
  /** Steht die Nocke auf dem Ventil? w = Grad zwischen Nockenspitze und Ventil. 0 = Ventil zu, 1 = ganz offen */
  const hub = (w) => { const a = Math.abs((((w % 360) + 540) % 360) - 180); return a > 62 ? 0 : (Math.cos(a / 62 * Math.PI) + 1) / 2; };
  /** Um so viel Grad dreht sich die Nockenwelle nach der Zündung, bis die Nocke genau auf ihr Ventil zeigt */
  const SPITZE = { A: 125, E: 235 }, folge = (c) => [...B(c).folge].map(Number), nockenwinkel = (c, n, q) => (q - 720 * folge(c).indexOf(n) / c.zyl) / 2;

  // ---------- Prüfung: Funkentester ----------
  /** Gezackter Weg eines Funkens */
  const zickzack = (x1, y1, x2, y2, n = 6, s = 9) => `M${x1.toFixed(1)} ${y1.toFixed(1)}${Array.from({ length: n - 1 }, (_, i) => `L${(x1 + (x2 - x1) * (i + 1) / n + rnd(-3, 3)).toFixed(1)} ${(y1 + (y2 - y1) * (i + 1) / n + rnd(-s, s)).toFixed(1)}`).join('')}L${x2.toFixed(1)} ${y2.toFixed(1)}`;
  const funke = (d, stark) => (stark ? L(d, '#4f8dff', 13, .35) + L(d, '#8fbcff', 5, .9) + L(d, '#fff', 2) : L(d, '#ffb04a', 5, .3) + L(d, '#ffd08a', 1.7));
  function funkenstrecke(o) {
    const c = o.c, F = W.zustand(o.j).funke || {}, Z = c.wankel ? [1, 2, 3, 4] : zyl(c), KE = (k) => (c.wankel ? Wankel.KENN[k - 1] : k), wo = c.wankel ? 'Kerze' : 'Zylinder', da = {}, spule = B(c).zuend === 'einzel'; let n = Z[0], t = 0, an = false, warte = .3, licht = 0;
    const svg = rahmen('funkenstrecke', { neu: 1, text: `Der Tester hängt statt der Kerze an ${spule ? 'der Spule' : 'der Zündung'}, die Klammer an Masse. Wähl ${c.wankel ? 'eine Kerze' : 'einen Zylinder'} und halt den Anlasser.`, ...o },
      `${grundbild('#2b3539')}<g transform="translate(-6 0)">${P('M-20 158H330V230H-20Z', block(c))}</g>${L('M224 92Q268 88 262 132', O, 7)}${L('M224 92Q268 88 262 132', '#59646a', 4)}${P('M254 130h16l5 38h-9l-4 -22l-4 22h-9z', '#3a4246')}
      ${spule ? box(12, 42, 46, 84, 9, '#262c2f') + box(18, 32, 30, 14, 4, '#3f7f86') : hose('M-12 30Q34 18 40 60T48 92', 11, '#a5342a') + box(14, 40, 34, 26, 8, GUMMI)}${box(52, 80, 28, 24, 6, GUMMI)}${tx(spule ? 35 : 31, spule ? 92 : 60, KE(n), 24, '#fff', 'middle', 'id="fn"')}
      ${box(74, 68, 18, 48, 5, BLAU)}${box(208, 68, 18, 48, 5, BLAU)}<rect x="90" y="64" width="120" height="56" rx="13" fill="#0d1416"/>${P('M90 87H116L127 92L116 97H90Z', STAHL)}${P('M210 87H184L173 92L184 97H210Z', STAHL)}<g id="ff"></g><rect x="90" y="64" width="120" height="56" rx="13" fill="#cfe3e8" fill-opacity=".1" stroke="#dfe9ec" stroke-width="2.500"/><path d="M100 72h96" stroke="#fff" stroke-width="3" opacity=".22" stroke-linecap="round"/>
      <rect x="14" y="184" width="272" height="28" rx="8" fill="${NACHT}" opacity=".93"/>${tx(150, 204, '', 18, '#fff', 'middle', 'id="ft"')}`,
      wahl('z', Z.map((k) => [k, KE(k)])) + reihe(taste('Halten: Anlasser', 'fa'), taste('Notieren', 'gk', 'hell')));
    const wie = () => (F[n] === undefined ? 2 : F[n]), WORT = ['kein Funke', 'dünn und gelb', 'kräftig blau'], mal = () => { zeigWahl('z', String(n), da); $('#fn').textContent = KE(n); $('#ft').textContent = da[n] ? `${wo} ${KE(n)}: ${WORT[wie()]}` : `${wo} ${KE(n)}`; $('#gk').classList.toggle('hell', Z.some((k) => !da[k])); };
    beiWahl('z', (k) => { n = +k; t = 0; Ton.klack(); mal(); }); mal();
    halten($('#fa'), () => { an = true; }, () => { an = false; });
    takt(svg, (dt) => {
      if (vorbei()) return false; licht -= dt; if (licht <= 0) $('#ff').innerHTML = ''; if (!an) { t = 0; return true; } t += dt; warte -= dt;
      if (warte <= 0) { warte = .3; Ton.knarz(); const s = wie(); if (s) { licht = .13; $('#ff').innerHTML = funke(zickzack(127, 92, 173, 92, 7, s > 1 ? 10 : 6), s > 1); if (s > 1) Ton.tack(.8); else Ton.wisch(); } }
      if (t > 1.15 && !da[n]) { da[n] = wie() > 1 ? 1 : 2; Ton.klick(); brumm(12); mal(); } return true;
    });
    $('#gk').onclick = () => { if (vorbei()) return; const rest = Z.filter((k) => !da[k]); if (!rest.length) return schluss(0, 'Notiert.'); Ton.nein(); sag(`Noch nicht angesehen: Zylinder ${fehlend(rest)}.`, 'rot'); };
  }

  // ---------- Prüfung: mit der roten Prüfspitze von Kontakt zu Kontakt ----------
  const spitze = (id, farbe, dunkel, grad) => `<g id="${id}"><g transform="rotate(${grad})">${box(-1.7, 0, 3.4, 18, 1, '#dfe5e7')}${box(-6.5, 15, 13, 60, 5.5, farbe)}${box(-9, 15, 18, 7, 3, dunkel)}${L('M0 75V130', farbe, 5)}</g></g>`, ROTE = ['#c23a2d', '#8f2620'], SCHWARZE = ['#33393c', '#14181a'];
  const anzeige = (id) => box(92, 184, 116, 33, 8, '#d9b23c') + `<rect x="99" y="189" width="102" height="23" rx="5" fill="#16211b"/>` + tx(150, 207, '', 21, '#9fe8b0', 'middle', `id="${id}"`);
  /** orte = Kontakte für die rote Spitze, masse(i) = wo die schwarze dabei steckt, werte(i) = Platz für den Zettel */
  function messreihe(name, art, o, { bild, orte, masse, werte, text }) {
    const K = W.REIHE[art].von(o.c), da = {}, WEG = [31, 37]; let r = [212, 128], s = masse(0), i = -1, t = 0;
    const svg = rahmen(name, { neu: 1, text, ...o }, `${bild}<g id="mzt"></g>${anzeige('md')}${spitze('ms', ...SCHWARZE, 40)}${spitze('mr', ...ROTE, -40)}`, reihe(taste('Notieren', 'gk', 'hell')));
    const mal = () => { drehe('#mr', `translate(${r.map((v) => v.toFixed(1))})`); drehe('#ms', `translate(${s.map((v) => v.toFixed(1))})`); }; mal();
    const los = (p) => { if (!vorbei()) r = [enge(p[0] - WEG[0], 4, 296), enge(p[1] - WEG[1], 4, 210)]; };
    finger(svg, { ab: los, zug: los });
    takt(svg, (dt) => {
      if (vorbei()) return false; const k = orte.findIndex(([x, y]) => Math.hypot(x - r[0], y - r[1]) < 12); if (k !== i) { i = k; t = 0; if (k >= 0) Ton.tack(.4); }
      const z = masse(Math.max(0, i)); s = s.map((v, q) => v + (z[q] - v) * Math.min(1, dt * 16)); mal(); t += dt; const e = $('#md'); if (i < 0) { e.textContent = '– – –'; return true; }
      const v = W.wert(art, o.j, K[i]); if (t < .42) { if (Math.random() < dt * 18) e.textContent = v === Infinity ? 'OL' : W.komma(v * rnd(.6, 1.7), 1); return true; }
      e.textContent = v === Infinity ? 'OL' : W.zeig(art, K[i], v);
      if (da[K[i]] === undefined) { da[K[i]] = v; Ton.klick(); brumm(12); if (v === Infinity) sag('OL: Das Messgerät findet keinen Weg. Der Widerstand ist unendlich.'); $('#mzt').innerHTML = K.map((q, a) => (da[q] === undefined ? '' : zettel(...werte(a), W.zeig(art, q, da[q])))).join(''); $('#gk').classList.toggle('hell', K.some((q) => da[q] === undefined)); }
      return true;
    });
    $('#gk').onclick = () => { if (vorbei()) return; const rest = K.filter((q) => da[q] === undefined); if (!rest.length) return schluss(0, 'Notiert.'); Ton.nein(); sag(`Noch nicht gemessen: ${W.REIHE[art].name} ${fehlend(rest)}.`, 'rot'); };
  }
  function kabelmessen(o) {
    const K = zyl(o.c), n = K.length, h = Math.min(36, 152 / n), y = (i) => 24 + h * (i + .3), f = Motorbau.KABEL[o.c.id] || '#a5342a';
    const kabel = (i) => { const d = `M58 ${y(i)}q46 -9 88 0t86 0`; return L(d, O, 10) + L(d, f, 7) + L(d, '#fff', 1.3, .3) + box(40, y(i) - 10.5, 32, 21, 6, GUMMI) + box(32, y(i) - 4, 9, 8, 1, '#c9a227') + box(224, y(i) - 7, 32, 14, 5, GUMMI) + box(255, y(i) - 4, 9, 8, 1, '#c9a227') + tx(56, y(i) + 6, K[i], 18, '#fff'); };
    messreihe('kabelmessen', 'kabelohm', o, { text: 'Zieh die rote Spitze an das rechte Ende von jedem Kabel und halt sie kurz still. Die schwarze steckt schon im linken.', bild: grundbild('#d6c6a3') + L('M-10 60H310M-10 118H310M-10 172H310', '#b7a47c', 2, .7) + K.map((_, i) => kabel(i)).join(''), orte: K.map((_, i) => [262, y(i)]), masse: (i) => [34, y(i)], werte: (i) => [145, y(i)] });
  }
  function gluehmessen(o) {
    const K = zyl(o.c), n = K.length, x = (i) => 58 + i * 196 / (n - 1);
    messreihe('gluehmessen', 'gluehohm', o, { text: 'Zieh die rote Spitze oben auf jede Glühkerze und halt sie kurz still. Die schwarze klemmt am Motorblock.',
      bild: grundbild('#aebbb4') + P('M-10 122H310V240H-10Z', block(o.c)) + P('M-10 122H310V134H-10Z', '#8b969b') + K.map((k, i) => box(x(i) - 9, 100, 18, 24, 3, '#59646a') + box(x(i) - 11, 86, 22, 15, 2, '#c9a227') + box(x(i) - 3.5, 62, 7, 25, 2, STAHL) + tx(x(i), 160, k, 22, B(o.c).guss ? '#fff' : O)).join(''),
      orte: K.map((_, i) => [x(i), 63]), masse: () => [16, 124], werte: (i) => [x(i), 32] });
  }

  // ---------- Prüfung: Zündspulen durchmessen ----------
  /** Spulenblock mit Türmen nach oben. Je zwei Türme sitzen auf derselben Spule. */
  function blockbild(c, y) {
    const r = BLOCK[c.id].r, m = r.length / 2, w = 272 / m, ort = r.map((n, i) => [n, 14 + w * (Math.floor(i / 2) + (i % 2 ? .75 : .25)), y]);
    return { ort, bild: Array.from({ length: m }, (_, i) => box(17 + i * w, y + 18, w - 6, 74, 9, '#262c2f') + `<path d="M${30 + i * w} ${y + 30}h${w - 32}" stroke="#fff" stroke-width="2" opacity=".2"/>`).join('') + box(10, y + 84, 280, 14, 4, '#59646a') + ort.map(([n, x]) => box(x - 11, y - 6, 22, 32, 7, '#30383c') + disc(x, y - 4, 6, KUPFER, 1.2) + tx(x, y + 62, n, 26, '#fff')).join('') };
  }
  function spulenmessen(o) {
    const c = o.c, alt = B(c).zuend === 'verteiler', b = alt ? null : blockbild(c, 76), ORT = alt ? [['1', 92, 108], ['4', 150, 108], ['15', 208, 108]] : b.ort, da = {}, K = W.spulen(c); let hand = [], t = 0, fest = true;
    const svg = rahmen('spulenmessen', { neu: 1, text: alt ? 'Tipp nacheinander zwei Klemmen an. Die dünne Wicklung liegt zwischen 1 und 15, die dicke zwischen 4 und einer davon.' : 'Tipp nacheinander zwei Türme an. Nur zwei Türme derselben Spule sind miteinander verbunden.', ...o },
      `${grundbild('#aebbb4')}${alt ? disc(150, 108, 74, '#30383c') + ring(150, 108, 62, 2, '#59646a') + disc(150, 108, 23, GUMMI) + disc(150, 108, 9, KUPFER) + [[92, '1'], [208, '15']].map(([x, k]) => disc(x, 108, 9, KUPFER) + tx(x, 142, k, 20, '#fff')).join('') + tx(150, 156, '4', 20, '#fff') : b.bild}<g id="mzt"></g>${anzeige('md')}<g id="pa"></g>`, reihe(taste('Notieren', 'gk', 'hell')));
    const paar = () => { const [p, q] = hand.map((i) => ORT[i][0]); if (alt) return p !== '4' && q !== '4' ? 'prim' : 'sek'; return +W.partner(c, +p) === +q ? [p, q].sort().join('') : ''; };
    const mal = () => { $('#pa').innerHTML = hand.map((i, n) => `<g transform="translate(${ORT[i][1]} ${ORT[i][2] - 6})">${spitze('', ...(n ? ROTE : SCHWARZE), n === (hand.length > 1 && ORT[hand[0]][1] > ORT[hand[1]][1] ? 1 : 0) ? 158 : 202)}</g>`).join(''); };
    finger(svg, { ab: ([x, y]) => {
      if (vorbei()) return; let k = -1, d = alt ? 30 : 34; ORT.forEach(([, a, e], i) => { const q = alt ? Math.hypot(a - x, e - y) : y < 176 ? Math.abs(a - x) : 99; if (q < d) { d = q; k = i; } }); if (k < 0) return;
      hand = hand.length > 1 || hand.includes(k) ? [k] : [...hand, k]; t = 0; fest = hand.length < 2; Ton.tack(.5); if (fest) $('#md').textContent = '– – –'; mal();
    } });
    $('#md').textContent = '– – –';
    takt(svg, (dt) => {
      if (vorbei()) return false; if (fest) return true; t += dt; if (t < .5) { if (Math.random() < dt * 18) $('#md').textContent = W.komma(rnd(1, 9), 1); return true; } fest = true; const k = paar(), v = k ? W.wert('spulohm', o.j, k) : Infinity; $('#md').textContent = v === Infinity ? 'OL' : W.zeig('spulohm', k, v); Ton.klick();
      if (!k) { sag('OL. Das sind zwei verschiedene Spulen, dazwischen gibt es nie eine Verbindung.'); return true; } da[k] = v; brumm(12);
      sag(v === Infinity ? 'OL, und das zwischen zwei Türmen derselben Spule. Der Widerstand ist unendlich.' : alt ? `${W.wozu(k)}: ${W.zeig('spulohm', k, v)}.` : `Zylinder ${[...k].join(' und ')} hängen an derselben Spule: ${W.zeig('spulohm', k, v)}.`, v === Infinity ? '' : 'gut'); $('#gk').classList.toggle('hell', K.some((q) => da[q] === undefined)); return true;
    });
    $('#gk').onclick = () => { if (vorbei()) return; const rest = K.filter((q) => da[q] === undefined); if (!rest.length) return schluss(0, 'Notiert.'); Ton.nein(); sag(alt ? `Noch nicht gemessen: ${rest.map(W.wozu).join(' und ')}.` : `Der Block hat ${Zylinder.wort(K.length)} Spulen. ${rest.length === K.length ? 'Du hast noch keine gemessen' : `Gemessen hast du erst ${K.length - rest.length}`}.`, 'rot'); };
  }

  // ---------- Prüfung: im Dunkeln Wasser auf die Zündung sprühen ----------
  function spruehdunkel(o) {
    const c = o.c, krank = W.zustand(o.j).nass, block = () => { const k = BLOCK[c.id].k; return [['block', k[0] + k[2] / 2, plan(c).E.y(k[1] + k[3] / 2)]]; };
    /** Das andere Ende der Kabel: Verteilerkappe und Spule, zwei einzelne Spulen, eine Spule samt Unterbrecher hinter dem Lüfter oder ein Spulenblock */
    const ENDEN = { verteiler: () => [['kappe', ...verteilerort(c)], ['spule', ...spulenort(c)]], zwei: () => [1, 2].map((n) => [`spule${n}`, ...Trabant.SPULE[n]]), funken2: () => [['spule', ...Ente.SPULE], ['kasten', ...Ente.LUEFTER]] }[B(c).zuend] || block, vorn = B(c).zuend === 'funken2';
    const ZIEL = [...ENDEN(), ...zyl(c).map((n) => [n, ...kabelmitte(c, n)])].map(([id, x, y]) => ({ id, x, y, nass: 0 })); let fp = null, warte = 0, licht = 0, lang = 0, fertig = 0, u = 850, tick = 0, zisch = 0;
    const svg = rahmen('spruehdunkel', { neu: 1, text: `Licht aus, Motor an. Zieh die Sprühflasche langsam über ${vorn ? 'beide Zündkabel, über die Spule und vorn über den Lüfter' : 'alle Zündkabel und über ihr anderes Ende'}. Nur schauen, nichts anfassen.`, ...o },
      `<rect x="-60" width="480" height="400" fill="#59625f"/><g id="sm">${szene({ ...o, key: 'motor.abdeckung', ohne: 1 }, 0, 0)}</g><rect x="-60" width="480" height="400" fill="#081014" opacity=".68"/><g id="st"></g><g id="sf"></g><g id="sw" opacity="0"><path d="M0 0L-15 -46M0 0L0 -50M0 0L15 -46" stroke="#cfe6ee" stroke-width="3" stroke-dasharray="3 7" stroke-linecap="round"/><g transform="translate(6 4)">${box(-14, 14, 34, 52, 8, '#4f9bb5')}${box(-8, 4, 20, 12, 3, '#dfe5e7')}${box(-14, -6, 34, 12, 4, '#c23a2d')}</g></g>
      <rect x="86" y="8" width="188" height="28" rx="8" fill="${NACHT}" opacity=".95"/>${tx(180, 28, '', 19, '#fff', 'middle', 'id="su"')}`, '', '0 0 360 400');
    const da = (p) => { fp = [p[0], p[1] - 34]; at('#sw', { opacity: 1, transform: `translate(${fp[0].toFixed(1)} ${(fp[1] + 24).toFixed(1)})` }); };
    finger(svg, { ab: da, zug: da, auf: () => { fp = null; at('#sw', { opacity: 0 }); } });
    takt(svg, (dt) => {
      if (vorbei()) return false; tick += dt; licht -= dt; zisch -= dt; if (licht <= 0) $('#sf').innerHTML = '';
      if (fp) { if (zisch <= 0) { zisch = .22; Ton.pfff(); $('#st').insertAdjacentHTML('beforeend', `<circle cx="${(fp[0] + rnd(-26, 26)).toFixed(1)}" cy="${(fp[1] + rnd(-26, 26)).toFixed(1)}" r="${rnd(1.6, 3.4).toFixed(1)}" fill="#bfe0ea" opacity=".75"/>`); } ZIEL.forEach((q) => { if (Math.hypot(q.x - fp[0], q.y - fp[1]) < 40) q.nass = Math.min(1, q.nass + dt / .45); }); }
      const q = ZIEL.find((x) => String(x.id) === String(krank)), an = q && q.nass >= 1, stirbt = an && q.id === 'kasten'; u += ((stirbt ? -90 : an ? 520 + Math.sin(tick * 23) * 170 : 850 + Math.sin(tick * 3) * 8) - u) * Math.min(1, dt * (stirbt ? 2.2 : 9)); if (stirbt && u < 0) u = 0; $('#su').textContent = `${Math.round(u / 10) * 10} U/min`; drehe('#sm', `translate(0 ${(Math.sin(tick * (an ? 31 : 60)) * (an ? 1.6 : .35)).toFixed(2)})`);
      if (stirbt) { if (u > 0) return true; schluss(0, 'Kaum ist es dort nass, geht der Motor aus.'); return false; }
      if (an) { lang += dt; warte -= dt; if (warte <= 0) { warte = rnd(.1, .24); licht = .1; const w = rnd(0, 6.283), z = rnd(24, 34); $('#sf').innerHTML = `<circle cx="${q.x}" cy="${q.y}" r="34" fill="#4f8dff" opacity=".22"/>` + funke(zickzack(q.x, q.y, q.x + Math.cos(w) * z, q.y + Math.sin(w) * z, 5, 6), true); Ton.brzz(); brumm(14); } if (lang > 1.6) { schluss(0, 'Da springt er über, und der Motor stottert.'); return false; } return true; }
      if (ZIEL.every((x) => x.nass >= 1)) { fertig += dt; if (fertig > .7) { schluss(0, 'Alles ist nass, und es bleibt dunkel.'); return false; } } return true;
    });
  }

  // ---------- Prüfung: Rücklauf der Injektoren ----------
  function ruecklaufglas(o) {
    const K = zyl(o.c), x = (i) => 66 + i * 66, ziel = K.map((k) => W.wert('ruecklauf', o.j, k)), D = '#d9a93c'; let t = 0, an = false, tick = 0;
    const svg = rahmen('ruecklaufglas', { neu: 1, text: 'Jeder Injektor läuft in ein eigenes Glas. Lass den Motor zwei Minuten im Leerlauf laufen, dann vergleich.', ...o },
      grundbild('#aebbb4') + `<rect y="190" width="300" height="40" fill="#8b9591"/>` + [10, 20, 30, 40, 50].map((v) => L(`M28 ${184 - v * 2.2}H294`, '#24312b', 1.2, .35) + tx(20, 184 - v * 2.2 + 5, v, 15)).join('') + tx(20, 26, 'ml', 15) + K.map((k, i) => hose(`M${x(i)} -8V46`, 7, '#cfe3e8') + `<rect id="rg${i}" x="${x(i) - 19}" y="184" width="38" height="0" fill="${D}"/><path id="rt${i}" d="M${x(i)} 48V182" stroke="${D}" stroke-width="3" stroke-dasharray="7 9" opacity="0"/><path d="M${x(i) - 22} 52V180q0 6 6 6h32q6 0 6 -6V52" fill="#fff" fill-opacity=".16" stroke="${O}" stroke-width="2.200"/>` + tx(x(i), 210, k, 22)).join('') + `<g id="mzt"></g><rect x="216" y="6" width="76" height="26" rx="7" fill="${NACHT}"/>${tx(254, 25, '0:00', 19, '#fff', 'middle', 'id="ru"')}`, reihe(taste('Halten: Motor läuft', 'ra'), taste('Notieren', 'gk', 'hell')));
    halten($('#ra'), () => { an = true; }, () => { an = false; });
    takt(svg, (dt) => {
      if (vorbei()) return false; tick += dt; const war = t; if (an && t < 1) { t = Math.min(1, t + dt / 3.6); if (Math.floor(t * 14) !== Math.floor(war * 14)) Ton.blubb(); } K.forEach((_, i) => { const h = ziel[i] * t * 2.2; at(`#rg${i}`, { y: (184 - h).toFixed(1), height: h.toFixed(1) }); at(`#rt${i}`, { opacity: an && t < 1 ? .9 : 0, 'stroke-dashoffset': (-tick * 90 % 16).toFixed(1) }); });
      const s = Math.floor(t * 120); $('#ru').textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; if (t >= 1 && war < 1) { Ton.klick(); $('#gk').classList.remove('hell'); $('#mzt').innerHTML = K.map((_, i) => zettel(x(i), Math.max(74, 184 - ziel[i] * 2.2 - 18), `${Math.round(ziel[i])}`, 40)).join(''); sag('Zwei Minuten sind um.'); } return true;
    });
    $('#gk').onclick = () => { if (vorbei()) return; if (t >= 1) return schluss(0, 'Notiert.'); Ton.nein(); sag('Erst nach zwei Minuten kann man vergleichen.', 'rot'); };
  }

  // ---------- Ventilspiel: messen, einstellen oder mit Plättchen ausgleichen ----------
  /* Schlüssel: E = Einlass, A = Auslass, dazu der Zylinder. Gemessen wird nur, wenn die Nocke wegzeigt.
     stell fehlt = Prüfung, 'schraube' = Kipphebel mit Stellschraube, 'platte' = Plättchen auf der Tasse. */
  const NOCKE = (r) => `M${-r} 0A${r} ${r} 0 1 0 ${r} 0Q${r * .8} ${-r * 1.1} ${r * .3} ${-r * 1.75}Q0 ${-r * 1.95} ${-r * .3} ${-r * 1.75}Q${-r * .8} ${-r * 1.1} ${-r} 0Z`;
  function ventilspiel(o) {
    const c = o.c, j = o.j, schlepp = /^vtec/.test(B(c).vt), stoss = !!B(c).stell, exz = !!B(c).exz, kipp = schlepp || stoss || /^kipp/.test(B(c).vt), schraube = o.stell === 'schraube', platte = o.stell === 'platte', SOLL = W.SPIEL[c.id], PX = 40, ALLE = zyl(c).flatMap((k) => [`E${k}`, `A${k}`]), sagt = (k) => `${k[0] === 'E' ? 'Einlass' : 'Auslass'} ${k.slice(1)}`, mm = (v) => `${W.komma(v, 2)} mm`;
    const wahr = Object.fromEntries(ALLE.map((k) => [k, W.luft(j, k)])), da = o.stell && j.tests.ventilspiel ? { ...wahr } : {}, blatt = { E: Math.round((SOLL.E[0] + SOLL.E[1]) * 10) / 20, A: Math.round((SOLL.A[0] + SOLL.A[1]) * 10) / 20 }, dicke = Object.fromEntries(ALLE.map((k) => [k, ({ jimny: 2.3, duster: 7.6 }[c.id] || 3.6) + Math.floor(Spiel.hash(`${j.id}|platte|${k}`)() * 9) * .05]));
    const START = 62, VOLL = kipp ? 98 : 120, tief = { E: 0, A: 0 }; let n = 1, q = rnd(0, 720), a = 'E', an = false, modus = 'blatt', warn = 0, f = 0, motor = false, wahlk = '', raste = 0;
    const ok = (k) => da[k] !== undefined && da[k] >= SOLL[k[0]][0] - .004 && da[k] <= SOLL[k[0]][1] + .004, druck = (s) => hub(nockenwinkel(c, n, q) - SPITZE[s]), fertig = () => ALLE.every((k) => (o.stell ? ok(k) : da[k] !== undefined));
    const svg = rahmen(o.stell ? 'ventilstell' : 'ventilspiel', { ...(o.stell ? {} : { neu: 1 }), text: schraube ? `Schieb das richtige Blatt hinein und dreh dann ${exz ? 'den Exzenter' : 'die Stellschraube'}, bis es leicht klemmt. Geht nur, wenn die Nocke wegzeigt.` : platte ? 'Miss nach. Wo das Spiel nicht stimmt, kommt ein anderes Plättchen auf die Tasse. Geht nur, wenn die Nocke wegzeigt.' : 'Dreh den Motor durch, bis die Nocke vom Ventil wegzeigt. Dann zieh das Blatt in den Spalt. Richtig ist das dickste, das noch hineingeht.', ...o }, `<g id="vb"></g>`,
      wahl('z', zyl(c).map((k) => [k, k])) + `<div class="gangwahl fuehler${schraube ? ' vier' : ''}" id="vf"><button class="knopf hell" id="vm" aria-label="Dünneres Blatt">−</button><b id="vw"></b><button class="knopf hell" id="vp" aria-label="Dickeres Blatt">+</button>${schraube ? `<button class="knopf hell" id="vs">${exz ? 'Exzenter' : 'Schraube'}</button>` : ''}</div><div class="gangwahl" id="vl" hidden></div>` + reihe(taste('Durchdrehen<small>halten</small>', 'vd', 'hell'), taste(o.stell ? 'Fertig' : 'Notieren', 'gk', 'hell')));
    /** Mit Stößelstange sitzt die Nocke unten im Block und die Stellschraube innen am Hebel, mit Exzenter dreht sich außen eine Scheibe */
    const stosswerk = (h, w, aktiv) => `<g transform="translate(131 199) rotate(${(-w).toFixed(1)})">${P(NOCKE(11), '#c3cbce')}${disc(0, 0, 4, '#59646a')}</g>` + box(121, 176 - h * 6.3, 20, 12, 3, '#8b969b') + box(128, 112 - h * 6.3, 6, 65, 2, '#dfe5e7') + `<g transform="rotate(${(-h * 15).toFixed(1)} 107 96)">${box(126, 70, 10, 42, 2, aktiv ? GELB : '#c6ced1')}${box(121, 77, 20, 9, 2, '#59646a')}${P('M70 97Q88 82 107 82L141 89V104H111L93 108V118H70Z', '#aab4b8')}${disc(107, 96, 8, '#59646a')}</g>`;
    const exzenter = (h, w, aktiv, sp) => { const u = .8 + sp / 9; return `<g transform="translate(131 126) rotate(${(-w).toFixed(1)})">${P(NOCKE(15), '#c3cbce')}${disc(0, 0, 5.5, '#59646a')}</g><g transform="rotate(${(-h * 21).toFixed(1)} 107 96)">${P('M67 102Q68 91 81 89L107 81L139 95V110H111L93 108Z', '#aab4b8')}${disc(81, 104, 14, aktiv ? GELB : '#c6ced1')}${disc(81 + Math.cos(u) * 9, 104 + Math.sin(u) * 9, 2.6, NACHT)}${disc(81, 104, 4.5, '#59646a')}${disc(107, 96, 8, '#59646a')}</g>`; };
    // Eine Seite wird immer als Einlass gezeichnet, der Auslass ist ihr Spiegelbild
    const seite = (s) => {
      const k = s + n, h = druck(s), sp = wahr[k] * PX, w = nockenwinkel(c, n, q) - SPITZE[s], aktiv = modus === 'schraube' && a === s;
      if (kipp) { const y = 118 + Math.max(sp, h * (schlepp ? 16 : stoss ? 6.7 : 9.5)); return box(74, y, 14, 90, 2, '#dfe5e7') + box(65, y + 9, 32, 8, 2, '#8b969b') + Array.from({ length: 5 }, (_, i) => L(`M66 ${y + 24 + i * (196 - y) / 6}h30`, i % 2 ? '#8b969b' : '#c6ced1', 5)).join('') + (schlepp ? `<g transform="translate(112 60) rotate(${(180 - w).toFixed(1)})">${P(NOCKE(11), '#c3cbce')}${disc(0, 0, 4.5, '#59646a')}</g><g transform="rotate(${(-h * 16).toFixed(1)} 142 100)">${box(76, 66, 10, 52, 2, aktiv ? GELB : '#c6ced1')}${box(71, 77, 20, 10, 2, '#59646a')}${P('M69 90H92Q100 73 112 73T131 86L150 90V110H69Z', '#aab4b8')}${disc(142, 100, 8, '#59646a')}</g>` : stoss ? stosswerk(h, w, aktiv) : exz ? exzenter(h, w, aktiv, sp) : `<g transform="translate(131 126) rotate(${(-w).toFixed(1)})">${P(NOCKE(15), '#c3cbce')}${disc(0, 0, 5.5, '#59646a')}</g><g transform="rotate(${(-h * 21).toFixed(1)} 107 96)">${box(76, 62, 10, 56, 2, aktiv ? GELB : '#c6ced1')}${box(71, 75, 20, 10, 2, '#59646a')}${P('M69 88H91L107 81L139 95V110L111 110L93 104H69Z', '#aab4b8')}${disc(107, 96, 8, '#59646a')}</g>`); }
      const y = 94 + Math.max(sp, h * 18.7), pl = platte ? 6 : 0;
      return box(95, y + 44, 10, 70, 1, '#dfe5e7') + P(`M74 ${y + pl}h52v${44 - pl}h-52z`, STAHL) + L(`M80 ${y + 38}h40`, '#59646a', 2, .6) + (pl ? box(80, y, 40, 7, 1.5, '#c9a227') : '') + `<g transform="translate(100 72) rotate(${(180 - w).toFixed(1)})">${P(NOCKE(22), '#c3cbce')}${disc(0, 0, 8, '#59646a')}</g>`;
    };
    const lehre = (s) => { const b = Math.max(1.8, blatt[s] * PX), y = (kipp ? 118 : 94) + wahr[s + n] * PX, x = START + tief[s]; return `<rect x="${x - 26}" y="${(y - b).toFixed(1)}" width="26" height="${b.toFixed(1)}" fill="#eef3f4" stroke="${O}" stroke-width="1.100"/>` + box(x - 62, y - 17, 38, 32, 7, a === s && modus === 'blatt' ? BLAU : '#59646a'); };
    const mal = () => {
      const wort = (s) => { const k = s + n, v = da[k]; return v === undefined ? '' : zettel(s === 'E' ? 44 : 256, 204, mm(v), 78, !o.stell || ok(k) ? GRUEN : '#ffb3a8'); }, zahl = (s) => { const x = START + tief[s] - 43, y = (kipp ? 118 : 94) + wahr[s + n] * PX; return tx(s === 'E' ? x : 300 - x, y + 5, W.komma(blatt[s], 2), 16, '#fff'); };
      $('#vb').innerHTML = `${grundbild('#b9c3bd')}${kipp ? '' : P('M-10 138H70V230H130V138H170V230H230V138H310V240H-10Z', '#a9b3b7')}${kipp ? P(stoss ? 'M-10 206H106V240H-10ZM194 206H310V240H194Z' : 'M-10 206H310V240H-10Z', '#a9b3b7') : ''}<g>${seite('E')}${lehre('E')}</g><g transform="translate(300 0) scale(-1 1)">${seite('A')}${lehre('A')}</g>${zahl('E')}${zahl('A')}
        ${tx(8, 24, 'Einlass', 18, '#2c5778', 'start')}${tx(292, 24, 'Auslass', 18, '#7a3f1c', 'end')}<rect x="110" y="7" width="80" height="26" rx="7" fill="${NACHT}"/>${tx(150, 26, `Zyl. ${n}`, 19, '#fff')}<g transform="translate(150 ${stoss ? 152 : kipp ? 182 : 194}) rotate(${(q % 360).toFixed(1)})${stoss ? ' scale(.65)' : ''}">${disc(0, 0, 20, '#59646a')}${disc(0, 0, 7, '#c6ced1')}<path d="M0 -18V-9" stroke="${GELB}" stroke-width="4" stroke-linecap="round"/></g>${wort('E')}${wort('A')}`;
    };
    const tafel = () => { $('#vw').textContent = mm(blatt[a]); zeigWahl('z', String(n), Object.fromEntries(zyl(c).map((k) => [k, da[`E${k}`] === undefined || da[`A${k}`] === undefined ? 0 : !o.stell || (ok(`E${k}`) && ok(`A${k}`)) ? 1 : 2]))); $('#gk').classList.toggle('hell', !fertig()); if (schraube) $('#vs').className = `knopf ${modus === 'schraube' ? 'gelb' : 'hell'}`; if (platte) auswahl(); mal(); };
    const zurueck = () => { tief.E = tief.A = 0; };
    beiWahl('z', (k) => { n = +k; zurueck(); wahlk = ''; Ton.klack(); tafel(); });
    const stelle = (d) => () => { if (vorbei()) return; blatt[a] = enge(Math.round((blatt[a] + d) * 20) / 20, .05, .7); tief[a] = 0; modus = 'blatt'; Ton.raste(); tafel(); }; $('#vm').onclick = stelle(-.05); $('#vp').onclick = stelle(.05);
    const merk = (k, v, text, art) => { da[k] = v; Ton.klick(); brumm(15); sag(text, art); tafel(); };
    if (schraube) $('#vs').onclick = () => { if (vorbei()) return; modus = modus === 'schraube' ? 'blatt' : 'schraube'; Ton.ratsche(); if (modus === 'schraube') sag(`Dreh am Bild im Kreis. Rechts herum wird das Spiel kleiner. Du stellst: ${sagt(a + n)}.`); tafel(); };
    /** Fünf Plättchen zur Wahl: das richtige und die, die bei den üblichen Rechenfehlern herauskommen */
    function auswahl() {
      const k = a + n, zu = da[k] === undefined || ok(k); $('#vf').hidden = !zu; $('#vl').hidden = zu; if (zu || wahlk === k + da[k]) return; wahlk = k + da[k]; const mitte = (SOLL[a][0] + SOLL[a][1]) / 2, neu = dicke[k] + da[k] - mitte, l = [neu, dicke[k] - da[k] + mitte, dicke[k] - da[k], neu - .2, neu + .15].map((v) => Math.round(v * 20) / 20).filter((v, i, e) => e.indexOf(v) === i).sort((x, y) => x - y);
      sag(`${sagt(k)}: ${mm(da[k])} gemessen. Darunter liegt ein Plättchen mit ${mm(dicke[k])}. Welches muss hinein?`); $('#vl').innerHTML = l.map((v) => `<button class="knopf hell" data-p="${v}">${W.komma(v, 2)}</button>`).join('');
      document.querySelectorAll('#vl [data-p]').forEach((b) => { b.onclick = () => { if (vorbei()) return; if (druck(k[0]) > 0) return nichtjetzt(); const v = +b.dataset.p; wahr[k] = Math.round(Math.max(0, wahr[k] + dicke[k] - v) * 100) / 100; dicke[k] = v; delete da[k]; blatt[k[0]] = Math.round((SOLL[k[0]][0] + SOLL[k[0]][1]) * 10) / 20; zurueck(); Ton.klong(); brumm(25); sag('Plättchen getauscht. Jetzt miss noch einmal nach.'); tafel(); }; });
    }
    const nichtjetzt = () => { if (warn > 0) return; warn = 1; Ton.nein(); sag('Die Nocke drückt gerade auf dieses Ventil. So gibt es kein Spiel.', 'rot'); };
    const dreher = kreisen((d) => {
      const k = a + n; if (druck(a) > 0) return nichtjetzt(); const war = wahr[k], drin = tief[a] >= VOLL - START - 2; let v = enge(war - d / 360 * .5, 0, .7); if (drin && v < blatt[a]) v = blatt[a]; if (v === war && !drin) return; if (v !== war) { wahr[k] = v; if (da[k] !== undefined) { delete da[k]; } raste += Math.abs(d); if (raste > 24) { raste = 0; Ton.raste(); } }
      if (drin && v === blatt[a] && da[k] === undefined) { wahr[k] = v; merk(k, v, `Das Blatt klemmt leicht. ${sagt(k)} steht auf ${mm(v)}, ${exz ? 'Klemmschraube' : 'Kontermutter'} fest.`, 'gut'); } else mal();
    });
    finger(svg, { ab: (p) => { if (vorbei()) return; an = true; const s = p[0] < 150 ? 'E' : 'A'; if (modus === 'blatt' && s !== a) { a = s; tafel(); } dreher.ab(p); }, zug: (p, d) => {
      if (vorbei()) return; if (modus === 'schraube') return dreher.zug(p); const k = a + n, w = wahr[k], b = blatt[a], r = kipp ? 0 : 22; if (druck(a) > 0) { if (d[0]) nichtjetzt(); return; }
      const zu = b > w + .012, halt = kipp ? 73 - START : 100 - Math.sqrt(Math.max(0, r * r - Math.max(0, r - (b - w) * PX) ** 2)) - START; tief[a] = enge(tief[a] + (a === 'E' ? d[0] : -d[0]), 0, VOLL - START);
      if (zu && tief[a] > halt) { tief[a] = halt; if (warn <= 0) { warn = .9; Ton.tack(.5); brumm(18); if (b <= .05) { const t = 'Nicht einmal das dünnste Blatt geht hinein. Hier ist gar keine Luft.'; if (da[k] === undefined) merk(k, 0, t); else sag(t); } else sag(`${mm(b)} geht nicht hinein.`); } } else if (!zu && tief[a] > VOLL - START - 3 && warn <= 0) {
        warn = .9; if (w - b > .035) { Ton.wisch(); sag(`${mm(b)} fällt hinein und hat noch Luft.`); } else if (da[k] === undefined) merk(k, Math.round(w * 100) / 100, `${mm(b)} geht mit leichtem Zug hinein.`, 'gut'); } mal();
    }, auf: () => { an = false; } });
    halten($('#vd'), (dt) => { if (vorbei()) return; if (!motor) { motor = true; zurueck(); modus = 'blatt'; tafel(); } const war = q; q += dt * 210; if (Math.floor(q / 30) !== Math.floor(war / 30)) Ton.raste(); mal(); }, () => { motor = false; });
    tafel(); takt(svg, (dt) => { if (vorbei()) return false; warn -= dt; if (!an && modus === 'blatt') ['E', 'A'].forEach((s) => { if (tief[s] > 0 && !(schraube && tief[s] >= VOLL - START - 2)) { tief[s] = Math.max(0, tief[s] - dt * 220); mal(); } }); return true; });
    $('#gk').onclick = () => {
      if (vorbei()) return; const rest = ALLE.filter((k) => da[k] === undefined), schlecht = ALLE.filter((k) => da[k] !== undefined && !ok(k));
      if (o.stell) { if (fertig()) return schluss(Math.min(3, f), f ? '' : o.gut || 'Alle stimmen. Deckel drauf.'); Ton.nein(); if (schlecht.length) f++; return sag(schlecht.length ? `${sagt(schlecht[0])} steht auf ${mm(da[schlecht[0]])}. Das passt nicht zum Soll.` : `Noch nicht nachgemessen: ${fehlend(rest.map(sagt))}.`, 'rot'); }
      if (rest.length === ALLE.length) { Ton.nein(); return sag('Du hast noch nichts gemessen.', 'rot'); } if (rest.length) o.erg = `Erst zum Teil gemessen. ${ALLE.filter((k) => da[k] !== undefined).map((k) => `${sagt(k)}: ${mm(da[k])}`).join(', ')}.`; schluss(0, 'Notiert.');
    };
  }

  // ---------- Pumpe-Düse: Schraube bis zum Anschlag, eine halbe Umdrehung zurück, kontern ----------
  /** Hub der Pumpennocke, w = Grad neben der Spitze. Sie hat oben eine breite, flache Stelle. */
  const pumphub = (w) => { const a = Math.abs((((w % 360) + 540) % 360) - 180); return a < 27 ? 1 : a > 84 ? 0 : (Math.cos((a - 27) / 57 * Math.PI) + 1) / 2; };
  function pdstell(o) {
    const c = o.c, Z = zyl(c), W0 = Object.fromEntries(Z.map((n) => [n, -rnd(210, 330)])), dreh = { ...W0 }, an = {}, da = {}, ZIEL = 180, TOL = 24, NX = 84, NY = 164, PX = 146, PY = 100; let n = Z[0], q = rnd(0, 720), f = 0, warn = 0, raste = 0, motor = false, kraft = 0;
    const h = () => pumphub(nockenwinkel(c, n, q)), oben = () => h() > .98, zurueck = () => Math.round(-dreh[n]);
    const svg = rahmen('pdstell', { titel: 'Pumpe-Düse-Elemente einstellen', text: 'Dreh den Motor, bis die Nocke die Rolle ganz hinaufdrückt. Dann die Schraube hinein, bis der Pumpenkolben unten ansteht, eine halbe Umdrehung zurück und kontern.', ...o }, `${grundbild('#b9c3bd')}<g id="pb"></g>`,
      wahl('z', Z.map((k) => [k, k])) + reihe(taste('Durchdrehen<small>halten</small>', 'pm', 'hell'), taste('Kontern')));
    const mal = () => {
      const k = h(), links = 128 - 21 * k, w = Math.asin((PY + 21 - links - 21) / 62) * 57.2958, rechts = PY + 68 * Math.sin(w / 57.2958), tief = rechts + 17 + (dreh[n] + 330) / 360 * 13, spalt = Math.max(0, (1 - k) * 23 - dreh[n] / 360 * 13), nx = 254, ny = 48, fest = da[n];
      $('#pb').innerHTML = `${P('M-10 196H112V230H-10Z', '#a9b3b7')}${P('M172 142H256V230H172Z', '#a9b3b7')}
        <g transform="translate(${NX} ${NY}) rotate(${(-nockenwinkel(c, n, q)).toFixed(1)})">${P('M-20 0A20 20 0 1 0 20 0Q25 -20 16 -35Q0 -46 -16 -35Q-25 -20 -20 0Z', '#c3cbce')}${disc(0, 0, 7, '#59646a')}</g>
        ${box(203, tief.toFixed(1), 22, 34, 3, '#dfe5e7')}${Array.from({ length: 5 }, (_, i) => L(`M200 ${(tief + 9 + i * (164 - tief - 9) / 5).toFixed(1)}h28`, i % 2 ? '#8b969b' : '#c6ced1', 4.5)).join('')}${box(192, 160, 44, 62, 5, '#59646a')}${box(200, 166, 28, 50, 2, '#e8c76a')}${box(203, 166, 22, (44 - spalt).toFixed(1), 1, '#dfe5e7')}
        <g transform="translate(${PX} ${PY}) rotate(${w.toFixed(1)})">${P('M-70 -8Q-40 -24 0 -20Q40 -22 76 -12V8Q40 14 0 18Q-40 14 -70 8Z', '#7c878b')}${disc(0, 0, 13, '#59646a')}${disc(0, 0, 6, '#c6ced1')}</g>${disc(NX, links.toFixed(1), 13, '#c6ced1')}${disc(NX, links.toFixed(1), 4, '#59646a')}
        ${box(209, (rechts - 24).toFixed(1), 10, (tief - rechts + 24).toFixed(1), 1, '#c9a227')}${box(202, (rechts - 20).toFixed(1), 24, 9, 2, fest ? '#57d076' : '#8b969b')}
        <circle cx="${nx}" cy="${ny}" r="40" fill="#f8f9f4" stroke="${O}" stroke-width="3"/>${an[n] ? L(`M${nx} ${ny - 38}V${ny - 27}`, '#c23a2d', 5) : ''}<g transform="rotate(${dreh[n].toFixed(1)} ${nx} ${ny})">${P(`M${nx - 13} ${ny - 23}h26l13 23l-13 23h-26l-13 -23z`, fest ? '#57d076' : '#8b969b')}${disc(nx, ny, 11, '#c9a227')}${L(`M${nx} ${ny - 34}V${ny - 6}`, GELB, 5)}</g>
        ${tx(8, 24, `Zylinder ${n}`, 19, O, 'start')}${zettel(76, 206, fest ? 'gekontert' : an[n] ? (zurueck() ? 'zurückgedreht' : 'steht an') : oben() ? 'Nocke oben' : 'Nocke dreht', 124, fest ? GRUEN : '#fff')}${tx(276, 208, 'Spalt', 16)}${L('M256 203L230 206', O, 2)}`;
    };
    const tafel = () => { zeigWahl('z', String(n), da); $('#gk').classList.toggle('hell', !an[n] || !!da[n]); mal(); };
    beiWahl('z', (k) => { n = +k; kraft = 0; Ton.klack(); tafel(); });
    const dreher = kreisen((d) => {
      if (vorbei()) return; if (da[n]) { if (warn <= 0) { warn = 1.4; sag('Die Kontermutter ist fest. Diese Schraube ist fertig.'); } return; }
      if (!oben()) { if (warn <= 0) { warn = 1.4; Ton.nein(); sag('Die Nocke drückt noch nicht ganz. So findest du den Anschlag nicht.', 'rot'); } return; }
      const war = dreh[n]; let v = war + d;
      if (v >= 0) { if (!an[n]) { an[n] = true; Ton.tack(1); brumm(60); sag('Harter Anschlag: Der Pumpenkolben steht unten an. Von hier eine halbe Umdrehung zurück.'); } if (war >= 0) { kraft += d; if (kraft > 200) { kraft = 0; f++; Ton.nein(); brumm(90); sag('Nicht mit Gewalt! Unten steht Stahl auf Stahl.', 'rot'); } } v = 0; } else kraft = 0;
      dreh[n] = Math.max(-420, v); raste += Math.abs(dreh[n] - war); if (raste > 26) { raste = 0; Ton.raste(); } tafel();
    });
    finger(svg, { ab: dreher.ab, zug: dreher.zug });
    halten($('#pm'), (dt) => { if (vorbei()) return; motor = true; const war = q; q += dt * 230; if (Math.floor(q / 30) !== Math.floor(war / 30)) Ton.raste(); mal(); }, () => { if (motor && !vorbei() && oben() && !da[n]) sag('Die Nocke steht oben. Jetzt die Schraube hinein, rechts herum.'); motor = false; });
    tafel(); takt(svg, (dt) => { if (vorbei()) return false; warn -= dt; return true; });
    $('#gk').onclick = () => {
      if (vorbei() || da[n]) return; if (!an[n]) { Ton.nein(); return sag('Noch nicht. Erst muss der Pumpenkolben unten anstehen.', 'rot'); } const z = zurueck();
      if (z < ZIEL - TOL) { f++; Ton.nein(); return sag(z < 20 ? 'So bleibt unten kein Spalt. Wird der Kolben warm und länger, schlägt er auf.' : 'Noch keine halbe Umdrehung. Unten bleibt zu wenig Spalt.', 'rot'); }
      if (z > ZIEL + TOL) { f++; Ton.nein(); return sag('Zu weit zurück. So fördert dieses Element weniger Diesel als die anderen.', 'rot'); }
      da[n] = 1; Ton.klick(); brumm(25); const rest = Z.filter((k) => !da[k]); if (!rest.length) { tafel(); return schluss(Math.min(3, f), f ? '' : o.gut || 'Alle haben unten denselben Spalt.'); } sag(`Zylinder ${n} ist gekontert.`, 'gut'); n = rest[0]; tafel();
    };
  }

  // ---------- Zündkabel in der richtigen Reihenfolge stecken ----------
  function zuendfolge(o) {
    const c = o.c, alt = B(c).zuend === 'verteiler', F = folge(c), n = c.zyl, f = Motorbau.KABEL[c.id] || '#a5342a', K = [...zyl(c)].sort((p, q) => Spiel.hash(`${o.j.id}|kabel|${p}`)() - Spiel.hash(`${o.j.id}|kabel|${q}`)()), fuss = (i) => [26 + i * 248 / (n - 1), 196];
    const r = alt ? null : BLOCK[c.id].r, m = n / 2, w = 272 / m, T = alt ? F.map((z, i) => { const g = (-45 + i * 90) / 57.2958; return { z, x: 150 + Math.cos(g) * 46, y: 82 + Math.sin(g) * 46 }; }) : r.map((z, i) => ({ z: +z, x: 14 + w * (Math.floor(i / 2) + (i % 2 ? .75 : .25)), y: 92 })), ort = Object.fromEntries(K.map((k) => [k, -1])); let hand = 0, p = [0, 0], fehl = 0;
    const svg = rahmen('zuendfolge', { titel: 'Zündkabel stecken', text: alt ? `Zieh jedes Kabel auf seinen Turm. Die Kerbe zeigt auf Zylinder 1, der Finger dreht rechts herum, und die Zündfolge ist ${F.join('-')}.` : 'Zieh jedes Kabel auf den Turm mit seiner Nummer.', ...o },
      `${grundbild('#aebbb4')}${alt ? disc(150, 82, 70, '#7a4a30') + disc(150, 82, 60, '#8f5a3a') + `<path d="M196 24l10 10l-14 4z" fill="${GELB}" stroke="${O}" stroke-width="1.500"/>` + L('M128 96A26 26 0 1 1 172 96', '#f6e3c8', 4) + P('M165 92L176 106L180 90Z', '#f6e3c8', 0) + disc(150, 82, 13, '#7a4a30') + disc(150, 82, 6, KUPFER) : Array.from({ length: m }, (_, i) => box(17 + i * w, 14, w - 6, 62, 9, '#262c2f') + `<path d="M${30 + i * w} 24h${w - 32}" stroke="#fff" stroke-width="2" opacity=".2"/>`).join('')}${T.map((t) => (alt ? disc(t.x, t.y, 17, '#7a4a30') + disc(t.x, t.y, 7, KUPFER) : box(t.x - 11, 68, 22, 28, 6, '#30383c') + disc(t.x, 94, 6, KUPFER, 1.2) + tx(t.x, 56, t.z, 26, '#fff'))).join('')}<g id="zk"></g>`, reihe(taste('Motor starten', 'gk', 'hell')));
    const lage = (k, i) => (hand === k ? p : ort[k] >= 0 ? [T[ort[k]].x, T[ort[k]].y + (alt ? 0 : 14)] : fuss(i));
    const mal = () => { $('#zk').innerHTML = [...K].sort((a, b) => (a === hand) - (b === hand)).map((k) => { const i = K.indexOf(k), [x, y] = lage(k, i), [fx] = fuss(i), aus = alt && y < 100 && hand !== k ? (x < 150 ? -46 : 46) : 0, d = `M${x} ${y}Q${x + aus} ${y + 60} ${(x + aus * .6 + fx) / 2} ${(y + 240) / 2 + 24}T${fx} 250`; return L(d, O, 10) + L(d, f, 7) + L(d, '#fff', 1.2, .3) + box(x - 15, y - 15, 30, 30, 9, hand === k ? BLAU : GUMMI) + tx(x, y + 7, k, 20, '#fff'); }).join(''); $('#gk').classList.toggle('hell', K.some((k) => ort[k] < 0)); }; mal();
    finger(svg, { ab: (q) => { if (vorbei()) return; let d = 34; K.forEach((k, i) => { const [x, y] = lage(k, i), e = Math.hypot(x - q[0], y - q[1]); if (e < d) { d = e; hand = k; } }); if (hand) { p = q; Ton.plopp(); mal(); } }, zug: (q) => { if (hand) { p = [q[0], q[1] - 6]; mal(); } }, auf: () => {
      if (!hand) return; const k = hand, war = ort[k]; let t = -1, d = 30; T.forEach((x, i) => { const e = Math.hypot(x.x - p[0], x.y + (alt ? 0 : 10) - p[1]); if (e < d) { d = e; t = i; } }); hand = 0; const da = t >= 0 && K.find((x) => x !== k && ort[x] === t); if (da) ort[da] = war; ort[k] = t; if (t >= 0) { Ton.klack(); brumm(15); } mal();
    } });
    $('#gk').onclick = () => {
      if (vorbei()) return; if (K.some((k) => ort[k] < 0)) { Ton.nein(); return sag(`Noch nicht gesteckt: ${fehlend(K.filter((k) => ort[k] < 0).sort())}.`, 'rot'); } const falsch = K.filter((k) => { const z = T[ort[k]].z; return z !== k && (alt || W.partner(c, k) !== z); });
      if (falsch.length) { fehl++; Ton.klong(); brumm(90); return sag('Es patscht und schüttelt. Zwei Kabel sind vertauscht.', 'rot'); } const paar = K.some((k) => T[ort[k]].z !== k); schluss(Math.min(3, fehl), fehl ? '' : paar ? 'Läuft rund. Zwei Kabel derselben Spule darf man tauschen, die zünden immer zugleich.' : 'Läuft rund.');
    };
  }

  // ---------- Zündzeitpunkt: Verteiler verdrehen, bis die Kerbe am Zeiger steht ----------
  function zuendzeit(o) {
    const ziel = rnd(.5, .7), X = 92, Y = 112;
    einstellen('zuendzeit', { titel: 'Zündzeitpunkt einstellen', text: 'Der Motor läuft. Dreh mit dem Finger im Kreis, das verdreht den Verteiler. Steht die Kerbe im Blitzlicht genau am Zeiger, zieh die Klemmschraube fest.', ...o }, {
      bild: `${grundbild('#39444a')}<path d="M${X} ${Y - 60}L-20 -30H190Z" fill="#fff6cf" opacity=".16"/>${disc(X, Y, 74, '#59646a')}${ring(X, Y, 64, 3, '#2b3134')}${disc(X, Y, 34, '#8b969b')}${disc(X, Y, 11, STAHL)}<g id="zn"><path d="M${X - 5} ${Y - 74}h10l-3 17h-4z" fill="#fff8dc" stroke="${O}" stroke-width="1.500"/></g>${P(`M${X - 9} 12h18l-9 25z`, '#c23a2d')}${tx(X, 208, 'Blitzlicht auf der Riemenscheibe', 15, '#dfe5e7')}<g id="zv">${disc(228, 100, 52, '#59646a')}${disc(228, 100, 44, '#7a4a30')}${[0, 1, 2, 3].map((i) => disc(228 + Math.cos(i * 1.571 + .785) * 28, 100 + Math.sin(i * 1.571 + .785) * 28, 10, '#8f5a3a')).join('')}${disc(228, 100, 10, '#8f5a3a')}${box(270, 88, 24, 24, 10, '#59646a')}<path d="M228 54V44" stroke="${GELB}" stroke-width="5"/></g>${box(218, 158, 20, 18, 3, STAHL)}${tx(228, 208, 'Verteiler', 15, '#dfe5e7')}`,
      mal: (v) => { drehe('#zn', `rotate(${((ziel - v) * 78 + rnd(-.5, .5)).toFixed(1)} ${X} ${Y})`); drehe('#zv', `rotate(${(-18 + v * 40).toFixed(1)} 228 100)`); },
      start: .1, ziel, tol: .05, weg: .05, zug: 300, art: 'kreis', lose: 'Die Kerbe kommt noch nach dem Zeiger. Der Funke ist zu spät dran.', fest: 'Zu weit. Der Funke kommt zu früh, bei Vollgas klingelt er.', gut: 'Die Kerbe steht am Zeiger, und die Klemme ist fest.' });
  }
  // ---------- Leerlauf: Gemischschraube auf die höchste Drehzahl ----------
  /* o.umluft = die zweite Schraube am Solex: Sie lässt Luft an der geschlossenen Klappe vorbei und bestimmt die Drehzahl */
  function leerlauf(o) {
    const um = !!o.umluft, ziel = um ? .5 : rnd(.42, .74), X = 196, Y = 116, zg = (u) => -120 + enge(u, 0, 1600) / 1600 * 240;
    einstellen('leerlauf', { titel: um ? 'Leerlaufdrehzahl einstellen' : 'Leerlauf einstellen', text: um ? 'Das Gemisch passt. Jetzt kommt die Drehzahl: Dreh die große Umluftschraube, bis der Motor 900 Umdrehungen macht. Der Anschlag der Drosselklappe bleibt, wie er ist.' : 'Dreh die Gemischschraube mit dem Finger im Kreis. Zu mager und zu fett läuft er langsamer. Such die Stelle, an der die Nadel am höchsten steht.', ...o }, {
      bild: `${grundbild('#aebbb4')}<circle cx="${X}" cy="${Y}" r="86" fill="#f8f9f4" stroke="${O}" stroke-width="4"/>${Array.from({ length: 17 }, (_, i) => { const w = zg(i * 100) / 57.2958, s = Math.sin(w), k = -Math.cos(w), l = i % 4 ? 72 : 66; return L(`M${(X + s * l).toFixed(1)} ${(Y + k * l).toFixed(1)}L${(X + s * 80).toFixed(1)} ${(Y + k * 80).toFixed(1)}`, O, i % 4 ? 1.6 : 3.2) + (i % 4 ? '' : tx((X + s * 51).toFixed(1), (Y + k * 51 + 6).toFixed(1), i, 19)); }).join('')}${tx(X, Y + 46, '× 100 U/min', 15)}<path id="ln" d="M${X} ${Y + 14}V${Y - 66}" stroke="#c23a2d" stroke-width="4.500" stroke-linecap="round"/>${disc(X, Y, 8, O)}
        ${P('M0 58H70V150H0Z', 'url(#mAlu)')}${box(66, 92, 26, 22, 3, '#8b969b')}<g id="ls">${disc(50, 103, 22, '#c9a227')}<path d="M50 85V121" stroke="${O}" stroke-width="6" stroke-linecap="round"/></g>${tx(42, 176, um ? 'Umluft' : 'Gemisch', 16)}`,
      mal: (v) => { const u = um ? 520 + v * 760 + rnd(-6, 6) : 640 + 310 * Math.exp(-(((v - ziel) / .19) ** 2)) + rnd(-7, 7); drehe('#ln', `rotate(${zg(u).toFixed(1)} ${X} ${Y})`); drehe('#ls', `rotate(${(v * 720).toFixed(0)} 50 103)`); },
      start: .04, ziel, tol: um ? .055 : .075, weg: 0, zug: 1100, art: 'kreis', lose: um ? 'Zu langsam. So stirbt er an der Ampel ab.' : 'Er könnte noch schneller drehen. Das Gemisch ist zu mager.', fest: um ? 'Zu schnell. So läuft er nach dem Abstellen weiter.' : 'Zu fett, er wird schon wieder langsamer und rußt.', gut: um ? '900 Umdrehungen, und er läuft rund.' : 'Er läuft rund und so schnell, wie es mit dieser Klappe geht.' });
  }

  // ---------- Einlasskanäle mit Nussschalen strahlen ----------
  function strahlen(o) {
    const c = o.c, Z = zyl(c), w = 280 / Z.length, X = (i) => 10 + w * (i + .5), rx = Math.min(34, w * .42), Y = 96, fl = Z.map((_, i) => Array.from({ length: 13 }, () => { const g = rnd(0, 6.283), r = Math.sqrt(Math.random()) * .8; return { x: X(i) + Math.cos(g) * r * rx, y: Y + Math.sin(g) * r * 26, r: rnd(4, 7.5), hp: 1 }; })); let q = rnd(0, 720), fp = null, f = 0, warn = 0, hoer = 0;
    const offen = (i) => hub(nockenwinkel(c, Z[i], q) - SPITZE.E), rest = (i) => fl[i].reduce((a, s) => a + Math.max(0, s.hp), 0) / 13;
    const svg = rahmen('strahlen', { titel: 'Einlassventile strahlen', text: 'Halt die Düse nur in Kanäle, deren Ventile ganz zu sind. Steht ein Ventil offen, siehst du den schwarzen Spalt. Dann dreh den Motor weiter.', ...o }, `${grundbild('#8b9591')}${P('M-10 44H310V150H-10Z', 'url(#mAlu)')}<g id="ek"></g><g id="ed" opacity="0"><path id="es" d="M0 0L-10 -34M0 0L0 -38M0 0L10 -34" stroke="#c98b4a" stroke-width="3.500" stroke-dasharray="3 6" stroke-linecap="round"/><g transform="rotate(-24)">${box(-7, 4, 14, 26, 4, STAHL)}${box(-13, 28, 26, 74, 9, BLAU)}</g></g>${balken}`, reihe(taste('Durchdrehen<small>halten</small>', 'ez', 'hell')));
    const mal = () => { $('#ek').innerHTML = Z.map((n, i) => { const h = offen(i), ven = [-.46, .46].map((d) => { const x = X(i) + d * rx, y = Y + 2; return (h > .02 ? `<ellipse cx="${x}" cy="${y}" rx="${rx * .42}" ry="19" fill="#050708"/>` : '') + `<ellipse cx="${x}" cy="${(y + h * 9).toFixed(1)}" rx="${(rx * .42 - h * 3.5).toFixed(1)}" ry="${(19 - h * 5).toFixed(1)}" fill="#aab4b8" stroke="${O}" stroke-width="1.500"/><circle cx="${x}" cy="${(y + h * 9).toFixed(1)}" r="3.500" fill="#eef2f3" stroke="${O}"/>`; }).join(''); return `<ellipse cx="${X(i)}" cy="${Y}" rx="${rx + 5}" ry="37" fill="#7c878b" stroke="${O}" stroke-width="1.600"/><ellipse cx="${X(i)}" cy="${Y}" rx="${rx}" ry="32" fill="#2b3134"/>${ven}${fl[i].filter((s) => s.hp > 0).map((s) => `<circle cx="${s.x.toFixed(1)}" cy="${(s.y + h * 7).toFixed(1)}" r="${(s.r * (.4 + .6 * s.hp)).toFixed(1)}" fill="#241a12" stroke="#120c08" stroke-width=".8"/>`).join('')}${tx(X(i), 174, n, 22)}`; }).join(''); fort(1 - Z.reduce((a, _, i) => a + rest(i), 0) / Z.length); }; mal();
    const da = (p) => { fp = [p[0], p[1] - 30]; at('#ed', { opacity: 1, transform: `translate(${fp[0].toFixed(1)} ${fp[1].toFixed(1)})` }); };
    finger(svg, { ab: da, zug: da, auf: () => { fp = null; at('#ed', { opacity: 0 }); } });
    halten($('#ez'), (dt) => { if (vorbei()) return; const war = q; q += dt * 190; if (Math.floor(q / 30) !== Math.floor(war / 30)) Ton.raste(); mal(); }, () => {});
    takt(svg, (dt) => {
      if (vorbei()) return false; warn -= dt; hoer -= dt; if (!fp) return true; const i = Z.findIndex((_, k) => Math.abs(X(k) - fp[0]) < rx + 4 && Math.abs(Y + 14 - fp[1]) < 60); if (i < 0) return true; if (hoer <= 0) { hoer = .12; Ton.pfff(); }
      if (offen(i) > .02) { if (warn <= 0) { warn = 1.3; f++; Ton.nein(); brumm(80); sag(`Halt! An Zylinder ${Z[i]} ist ein Ventil offen. Die Körner fallen in den Zylinder.`, 'rot'); } return true; }
      if (!rest(i)) return true; fl[i].forEach((s) => { if (s.hp > 0) s.hp -= dt * (Math.hypot(s.x - fp[0], s.y - fp[1] + 12) < 24 ? 2.6 : .55); }); if (!rest(i)) { Ton.klick(); brumm(20); const l = Z.filter((_, k) => rest(k)); if (l.length) sag(`Zylinder ${Z[i]} ist blank.`, 'gut'); else { mal(); schluss(Math.min(3, f), f ? 'Blank. Aber die Körner musst du jetzt aus dem Zylinder saugen.' : o.gut || 'Alle Ventile sind blank, und kein Korn ist im Zylinder.'); return false; } } mal(); return true;
    });
  }

  // ---------- Bilder für die Wischspiele ----------
  const BILD = {
    /** Vergaser zerlegt auf der Werkbank */
    duesen: () => grundbild('#d6c6a3') + box(18, 34, 128, 150, 12, 'url(#mAlu)') + [[54, 84, 24], [106, 92, 27]].map(([x, y, r]) => disc(x, y, r, '#59646a') + disc(x, y, r - 6, '#15181a')).join('') + vf(30, 138, 104, 36, 9) + [[182, 44, '45'], [182, 102, '105'], [182, 160, '120']].map(([x, y, t]) => box(x - 17, y - 12, 16, 24, 3, '#c9a227') + box(x - 2, y - 7, 28, 14, 3, '#e0bd4a') + disc(x + 20, y, 2.6, '#15181a', .8) + tx(x - 9, y + 34, t, 16)).join('') + box(236, 40, 46, 58, 10, '#3a4246') + L('M244 52h30M244 86h30', '#fff', 2, .25) + L('M240 128L284 140M246 160L282 176', STAHL, 7) + L('M240 128L284 140M246 160L282 176', '#c6ced1', 4),
    /** Öffnung vom Drucksensor, ganz nah */
    sitz: () => grundbild('#aebbb4') + box(20, 24, 260, 184, 14, 'url(#mAlu)') + disc(150, 116, 78, '#8b969b') + disc(150, 116, 62, '#c6ced1') + ring(150, 116, 40, 3, '#8b969b') + disc(150, 116, 18, '#0d1113') + ring(150, 116, 18, 2, '#59646a') + [[52, 54], [248, 54], [52, 178], [248, 178]].map(([x, y]) => disc(x, y, 9, '#59646a') + disc(x, y, 4, '#23282b')).join(''),
    drucksensor: () => grundbild('#aebbb4') + box(38, 34, 224, 152, 22, '#1f2426') + box(8, 82, 34, 56, 6, '#3f7f86') + disc(150, 112, 58, '#3a4246') + ring(150, 112, 50, 5, '#c23a2d') + disc(150, 112, 34, '#0d1113') + ring(150, 112, 34, 3, '#8b969b'),
    /** Flansch vom Saugrohr mit der Nut für die Dichtung */
    flansch: (o) => { const n = Zylinder.kopfreihe(o.c, o.j).length, w = 268 / n; return grundbild('#aebbb4') + box(8, 62, 284, 96, 14, B(o.c).saug === 'alu' ? 'url(#mAlu)' : '#3a4246') + Array.from({ length: n }, (_, i) => `<ellipse cx="${16 + w * (i + .5)}" cy="110" rx="${w * .38}" ry="30" fill="#15181a" stroke="${O}" stroke-width="2"/><ellipse cx="${16 + w * (i + .5)}" cy="110" rx="${w * .38 + 5}" ry="36" fill="none" stroke="#59646a" stroke-width="4"/>`).join('') + [20, 280].map((x) => disc(x, 74, 5, '#15181a') + disc(x, 146, 5, '#15181a')).join(''); },
  };
  /** Flansch der Tandempumpe am Kopf: in der Mitte die Welle, rundherum die Nut */
  BILD.tandem = () => grundbild('#aebbb4') + box(34, 26, 232, 164, 24, 'url(#mAlu)') + box(66, 48, 168, 120, 34, '#8b969b') + ring(150, 108, 56, 6, '#59646a') + ring(150, 108, 42, 3, '#6d7a80') + disc(150, 108, 25, '#15181a') + box(134, 102, 32, 12, 2, STAHL) + disc(88, 72, 8, '#15181a') + disc(212, 144, 8, '#15181a') + [[52, 44], [248, 44], [52, 172], [248, 172]].map(([x, y]) => disc(x, y, 6, '#15181a')).join('');
  /** Pumpe-Düse-Element auf der Werkbank, flach (0 0 300 128): links die Feder über dem Pumpenkolben, rechts die Düse, an der Hülse die drei Ringe */
  BILD.pd = () => grundbild('#d6c6a3') + box(12, 62, 18, 24, 4, STAHL) + L('M32 52L38 96L44 52L50 96L56 52L62 96', '#59646a', 4) + box(84, 26, 42, 30, 5, '#262c2f') + L('M92 34h26M92 42h26', '#59646a', 2) + box(64, 48, 66, 52, 6, '#8b969b') + L('M70 56h54', '#fff', 2, .3)
    + box(130, 54, 108, 40, 3, STAHL) + [142, 172, 206].map((x) => box(x - 3, 53, 14, 42, 1, '#59646a', 1) + box(x, 49, 8, 50, 4, '#1b1f21')).join('') + box(238, 51, 6, 46, 1, KUPFER) + P('M244 58h22l18 9v14l-18 9h-22z', '#c6ced1') + disc(279, 74, 2, '#15181a', 0);
  /** Schnitt durch die VANOS, flach (0 0 300 128): Öl links oder rechts vom Kolben schiebt ihn, die schrägen Zähne verdrehen dabei die Nockenwelle */
  BILD.vanos = () => grundbild('#aebbb4') + box(16, 26, 138, 96, 9, 'url(#mAlu)') + box(34, 42, 102, 64, 3, '#d99a2b') + L('M52 20V42M118 20V42', '#d99a2b', 8) + box(176, 30, 11, 88, 2, '#59646a') + Array.from({ length: 15 }, (_, i) => L(`M177 ${33 + i * 5.8}h9`, '#c6ced1', 1.4, .7)).join('')
    + box(200, 60, 150, 28, 3, '#8b969b') + [228, 266].map((x, i) => P(`M${x} ${i ? 52 : 44}h22v${i ? 52 : 44}h-22z`, STAHL)).join('') + box(92, 66, 74, 16, 2, STAHL) + box(158, 56, 46, 36, 4, '#c6ced1') + L([0, 8, 16, 24, 32].map((x) => `M${162 + x} 90l8 -32`).join(''), '#59646a', 2.4)
    + box(72, 44, 22, 60, 3, STAHL) + [[45, 53], [103, 95]].map(([y, o2]) => box(77, y - 2, 12, 5, 1, '#3a2a18') + disc(83, o2, 3.2, '#15181a', .6)).join('') + disc(83, 74, 9, '#59646a') + disc(83, 74, 4, '#15181a') + tx(53, 80, 'Öl', 15, '#23282b') + tx(114, 60, 'Öl', 13, '#23282b') + L('M44 92h18m-5 -5l5 5l-5 5', '#fff', 2.4) + L('M126 94h-18m5 -5l-5 5l5 5', '#fff', 2.4);
  /** Pumpe-Düse-Element mit dem Gleithammer aus dem Kopf ziehen */
  Griff.PRESSEN.gleithammer = {
    bild: () => `${grundbild('#aebbb4')}${box(108, 118, 64, 100, 0, '#15181a')}${P('M-10 118H112V230H-10Z', 'url(#mAlu)')}${P('M168 118H262V230H168Z', 'url(#mAlu)')}<g id="pp">${box(116, 52, 48, 70, 5, '#8b969b')}${box(120, 122, 40, 62, 3, STAHL)}${P('M130 184h20l-5 20h-10z', '#c6ced1')}${[132, 148, 166].map((y) => box(115, y, 50, 7, 3.5, '#3f7f56')).join('')}${box(84, 62, 34, 32, 5, '#262c2f')}${box(124, 34, 32, 20, 4, '#59646a')}${P('M162 72H216V84H162Z', BLAU)}${box(207, -40, 10, 128, 2, STAHL)}</g><g id="ph">${box(194, 34, 36, 34, 7, '#59646a')}${L('M200 44h24M200 58h24', '#c6ced1', 2, .5)}</g>`,
    mal: (p, v) => { drehe('#pp', `translate(0 ${-p * 62})`); drehe('#ph', `translate(0 ${-p * 62 - v * 26})`); },
  };
  Object.assign(Motorbau, { BILD });
  Object.assign(Griff, { funkenstrecke, kabelmessen, gluehmessen, spulenmessen, spruehdunkel, ruecklaufglas, ventilspiel, pdstell, zuendfolge, zuendzeit, leerlauf, strahlen });
})();
