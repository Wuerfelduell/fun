/* Lackiererei: Zustand jedes Außenteils, Regeln der Arbeitsschritte und der Lackplatz als eigener Bildschirm.
   Ein Teil merkt sich seine Schichten von unten nach oben: lagen = [[art, µm], …] und dazu, was nicht stimmt:
   dell (mm), kratz (1 Klarlack, 2 bis zur Grundierung, 3 bis aufs Blech), rost (1 außen, 2 durch), riss, blatt, kreide, eisen,
   nasen (wo = ihre Stellen in cm), staub, haut (Orangenhaut), krater, wolken, riefen, rand, rau, ton (0 passt, 1 Hauch daneben, 2 falsch), korn (letztes Schleifpapier), sauber, kleb, nass + bis,
   eigen = das Teil hat eine andere Farbe als der Rest vom Auto (Dach vom Mini, Schweller vom Smart).   duro = Außenhaut aus Duroplast (Trabant), bruch = Riss durch die ganze Platte, den schließt Harz mit Glasfaser.
   hagel = Liste der Dellen, die noch drin sind (ihre Plätze kennt blechspiele.js), platte = aufgenieteter Flicken, neublech = eingeschweißtes Blech, wachs = Hohlraum versiegelt.
   kratz sieht je nach Ursache anders aus: schramme, stern (Lack gesprungen), aetz (Vogelkot), wirbel (Waschstraße). weiss = Aluminium blüht weiß statt braun.
   sünden = Fehler, die man erst Wochen später sieht. auf = die Schichten darunter hat man schon gesehen.
   Der Lackplatz sagt nie, was als Nächstes kommt. Er zeigt, was man sieht, und lässt Fehler zu, die in echt auch gehen.
   Handspiele stehen in lackspiele.js und blechspiele.js, die Bühne mit den Spiegelungen in lackbuehne.js, Zeichnung der Teile in karosserie.js. */
(() => {
  const S = Spiel, G = () => S.G, { mix } = CarArt, ID = Karo.LACKTEILE, O = '#23282b', name = (k, j) => S.teilname(k, j);
  const FUELLER = '#a7aca8', KTL = '#2f3538', KUNST = '#3f4548', BLECH = '#aab3b7', SPACHTEL = '#cdbf96', DURO = '#8f7a60';
  const WERK = [['ktl', 22], ['fueller', 34], ['basis', 16], ['klar', 42]], WERKP = [['haft', 5], ['basis', 17], ['klar', 40]], WERKD = [['fueller', 40], ['basis', 16], ['klar', 42]];
  const NAME = { blech: 'Blankes Blech', plast: 'Blanker Kunststoff', ktl: 'Tauchgrundierung', fueller: 'Füller', spachtel: 'Spachtel', haft: 'Haftvermittler', basis: 'Basislack', klar: 'Klarlack', uni: 'Einschichtlack' }, heisst = (p, t) => (p.duro && t === 'blech' ? 'Blankes Duroplast' : NAME[t]);
  const zufall = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h ^= h >>> 13; return ((h >>> 0) % 1000) / 1000; }; };
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  /** Silber- und Grautöne sind Metallic: Dort sieht man jeden Unterschied */
  const metall = (h) => { const c = hex(h), a = Math.max(...c), b = Math.min(...c), l = (a + b) / 510; return (a - b) / Math.max(a, 1) < .17 && l > .27 && l < .87; };
  const hell = (h) => { const c = hex(h); return Math.min(...c) > 220; };
  const oben = (p) => (p.lagen.length ? p.lagen[p.lagen.length - 1][0] : p.plast ? 'plast' : 'blech');
  const summe = (p) => p.lagen.reduce((a, l) => a + l[1], 0);

  /** Der Lackfehler unter den Fehlern dieses Autos, und was er an diesem Teil angerichtet hat */
  const lackfall = (j) => S.probleme(j).find(S.istLack), schaden = (key, j) => S.probleme(j).map((v) => { const F = S.fehler(v).lack || {}; return F[Object.keys(F).find((k) => S.res(k, v) === key)]; }).find(Boolean);
  /** Plätze der Hageldellen auf diesem Blech */
  const dellen = (key, j) => Blech.koerner(CARS[j.car], ID[key], `${j.id}|${key}`), hagelt = (p) => !!p.hagel && p.hagel.length > 0;
  /** Zustand eines Teils, beim ersten Zugriff aus dem Fehlerbild erzeugt */
  function von(key, j) {
    j.lack = j.lack || {}; if (j.lack[key]) return j.lack[key];
    const plast = Karo.kunst(key, CARS[j.car]), duro = Karo.duro(key, CARS[j.car]), { lagen, ...rest } = schaden(key, j) || {};
    const dach = key === 'karo.dach' ? CARS[j.car].roof : key === 'karoh.schweller' ? CARS[j.car].zelle : ''; if (rest.hagel) rest.hagel = dellen(key, j).map((_, i) => i);
    if (rest.rost && !rest.ort && /^karo\.(haube|klappe)$/.test(key)) rest.ort = 'kante'; // dort schlagen die Steine ein, und dort steht das Wasser
    return (j.lack[key] = { plast, ...(duro && { duro: 1 }), ...(dach && { eigen: dach }), lagen: (lagen || (plast ? WERKP : duro ? WERKD : WERK)).filter((l) => !duro || l[0] !== 'ktl').map((l) => [...l]), ort: 'mitte', korn: 0, sauber: false, suenden: [], ...rest });
  }
  const anders = (key, j) => !!(j.lack && j.lack[key]) || !!schaden(key, j);
  function neuteil(key, j) { j.lack = j.lack || {}; const plast = Karo.kunst(key, CARS[j.car]), duro = Karo.duro(key, CARS[j.car]); j.lack[key] = { plast, ...(duro && { duro: 1 }), neuteil: 1, lagen: plast || duro ? [] : [['ktl', 22]], ort: 'mitte', korn: 0, sauber: false, suenden: [] }; }

  /** Nach dem Einschweißen: blankes Blech rund um die Stelle, alles andere fängt von vorn an */
  function neublech(key, j) {
    Object.assign(von(key, j), { lagen: [], rost: 0, loch: 0, platte: 0, riss: 0, blatt: 0, gelb: 0, lose: 0, unter: 0, kratz: 0, dell: 0, flick: 1, auf: 1, korn: 80, sauber: false, kleb: 0, nass: null, bis: null, lackiert: 0, poliert: 0, gedrueckt: 0, geknetet: 0, krater: 0, nasen: 0, staub: 0, neublech: 1, wachs: 0 }); buchen(key, j);
  }
  /** Der Riss ist von hinten mit Harz und Glasfaser geschlossen. Vorn steht das Harz als Wulst, alles andere fängt von vorn an. */
  function geharzt(key, j) { Object.assign(von(key, j), { lagen: [['spachtel', 600]], bruch: 0, flick: 1, auf: 1, korn: 0, sauber: false, kleb: 0, nass: null, bis: null, lackiert: 0, poliert: 0, kratz: 0, harz: 1 }); buchen(key, j); }
  /** Warum es hier nichts zu kleben gibt, oder '' */
  function harzNein(key, j) { const p = trocknen(von(key, j)); return p.nass ? `${NAME[p.nass]} ist noch weich. ${bisText(p)}` : p.bruch ? '' : p.harz ? 'Der Riss ist schon geschlossen.' : 'Die Platte ist ganz. Hier gibt es nichts zu kleben.'; }
  /** Warum hier gerade kein Blech herausgeschnitten wird, oder '' */
  function blechNein(key, j) {
    const p = trocknen(von(key, j)); if (p.nass) return `${NAME[p.nass]} ist noch weich. ${bisText(p)}`;
    return p.rost || p.loch || p.riss || p.blatt || p.platte ? '' : p.neublech ? 'Da sitzt schon neues Blech.' : 'Das Blech ist heil. Hier schneidest du nichts heraus.';
  }

  // ---------- Zeit ----------
  const trocknen = (p) => { if (p.nass && (G().tag > p.bis.tag || (G().tag === p.bis.tag && G().zeit >= p.bis.zeit))) { p.nass = null; p.bis = null; } return p; };
  const bisText = (p) => (p.bis ? `Trocken ${p.bis.tag === G().tag ? `um ${S.uhr(p.bis.zeit)}` : `${S.tagname(p.bis.tag)} um ${S.uhr(p.bis.zeit)}`}.` : '');
  const inMin = (m) => { let t = G().zeit + m, tag = G().tag; if (t > S.ZU) { tag = S.liefertag(1); t = S.AUF; } return { tag, zeit: Math.round(t) }; };
  const morgen = () => ({ tag: S.liefertag(1), zeit: S.AUF });

  // ---------- Bild eines Teils ----------
  let uid = 0;
  /** Farbe, die das Teil haben soll */
  const soll = (j, p) => p.eigen || j.farbe;
  const farbeVon = (j, p) => { const f = soll(j, p); return p.ton === 2 ? mix(f, hell(f) ? '#d9c48a' : hex(f)[0] < 90 ? '#8fa3b8' : '#30383c', .16) : p.ton === 1 ? mix(f, '#2a3238', .035) : f; };
  function bild(key, j, c) {
    const p = von(key, j), t = oben(p), q = Karo.fleck(c, ID[key], p.ort), r = q.r, z = zufall(`${j.id}|${key}`), u = `l${++uid}`, col = farbeVon(j, p), dunkel = hex(col).reduce((a, b) => a + b) < 330, n = (x) => x.toFixed(1), X = (a) => n(q.x + a * r), Y = (b) => n(q.y + b * r);
    const klecks = (cx, cy, s, f, e = '') => { let d = ''; for (let i = 0; i < 11; i++) { const w = i / 11 * 6.283, k = s * (.78 + z() * .4); d += `${i ? 'L' : 'M'}${n(cx + Math.cos(w) * k * 1.2)} ${n(cy + Math.sin(w) * k * .85)}`; } return `<path d="${d}Z" fill="${f}" ${e}/>`; };
    let farbe = col, matt = false, s = '', fein = ''; const nur = (x) => { s += x; fein += x; };
    if (t === 'fueller' && !p.flick) { farbe = p.korn ? mix(FUELLER, '#c4c9c5', .3) : FUELLER; matt = true; } else if (t === 'ktl') { farbe = p.korn ? mix(KTL, '#8b9296', .22) : KTL; matt = !!p.korn; } else if (t === 'haft' && !p.flick) { farbe = mix(KUNST, '#8fa3a8', .18); matt = true; } else if (t === 'plast' && !p.flick) { farbe = p.korn ? mix(KUNST, '#a9b0b2', .18) : KUNST; matt = true; } else if (t === 'basis') matt = true; else if (p.flick || p.korn) { farbe = mix(col, '#d6dad6', .2); matt = true; }
    if (p.flick) { s += klecks(q.x, q.y, r * .98, FUELLER) + klecks(q.x, q.y, r * .8, KTL); if (t !== 'fueller') s += klecks(q.x, q.y, r * .66, t === 'haft' ? mix(KUNST, '#8fa3a8', .4) : p.plast ? KUNST : p.duro ? DURO : BLECH); else s += klecks(q.x, q.y, r * .72, FUELLER); if (t === 'spachtel') s += klecks(q.x, q.y, r * .8, p.harz ? '#b9a36a' : SPACHTEL, `stroke="${mix(SPACHTEL, '#000000', .2)}" stroke-width=".6"`); }
    if (t === 'blech' && p.duro && !p.flick) { farbe = p.korn ? mix(DURO, '#d6dad6', .2) : DURO; matt = true; }
    if (p.bruch) { const g = `M${X(-1.7)} ${Y(-.9)}L${X(-1)} ${Y(-.35)}L${X(-.55)} ${Y(-.5)}L${X(.05)} ${Y(.1)}L${X(.6)} ${Y(-.05)}L${X(1.1)} ${Y(.6)}L${X(1.7)} ${Y(.7)}M${X(.05)} ${Y(.1)}L${X(-.2)} ${Y(.75)}L${X(.1)} ${Y(1.2)}`; nur(`<path d="${g}" fill="none" stroke="#fff" stroke-width="1.5" opacity=".5" transform="translate(.6 .7)"/><path d="${g}" fill="none" stroke="#1b1512" stroke-width="1.1"/>`); }
    if (p.gelb) s += klecks(q.x, q.y, r * .95, '#c9a227', 'opacity=".34"') + klecks(q.x, q.y, r * .7, '#c9a227', 'opacity=".22"');
    if (p.kreide) s += '<rect x="-10" y="-260" width="560" height="270" fill="#f3ece2" opacity=".4"/>' + [0, 1, 2, 3].map(() => klecks(q.x + (z() - .5) * r * 5, q.y + (z() - .5) * r * 2, r * (.5 + z()), '#fff', 'opacity=".16"')).join('');
    if (p.dell > .2) {
      const o = Math.min(.62, .2 + p.dell * .08), R = Math.max(r, 12), h = Math.min(1, o + (dunkel ? .3 : .2));
      s += `<radialGradient id="${u}a"><stop offset="0" stop-color="#0a0e11" stop-opacity="${o}"/><stop offset=".7" stop-color="#0a0e11" stop-opacity="${o * .4}"/><stop offset="1" stop-color="#0a0e11" stop-opacity="0"/></radialGradient><radialGradient id="${u}b"><stop offset="0" stop-color="#fff" stop-opacity="${h}"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><ellipse cx="${q.x}" cy="${n(q.y - R * .2)}" rx="${n(R * 1.1)}" ry="${n(R * .74)}" fill="url(#${u}a)"/><ellipse cx="${q.x}" cy="${n(q.y + R * .5)}" rx="${n(R * .9)}" ry="${n(R * .32)}" fill="url(#${u}b)"/>`;
      if (p.scharf) { const g = `M${n(q.x - R * 1.25)} ${n(q.y - R * .5)}L${n(q.x - R * .1)} ${n(q.y + R * .08)}L${n(q.x + R * 1.2)} ${n(q.y - R * .3)}`; s += `<path d="${g}" stroke="#fff" stroke-width="1.6" stroke-opacity="${n(h * .8)}" fill="none" transform="translate(0 1.300)"/><path d="${g}" stroke="#0a0e11" stroke-width="1" stroke-opacity=".75" fill="none"/>`; }
    }
    if (hagelt(p)) { const l = dellen(key, j); s += p.hagel.map((i) => `<ellipse cx="${n(l[i][0])}" cy="${n(l[i][1] - .5)}" rx="2.500" ry="2.200" fill="#0a0e11" opacity=".27"/><ellipse cx="${n(l[i][0])}" cy="${n(l[i][1] + 1)}" rx="1.900" ry="1" fill="#fff" opacity="${dunkel ? .5 : .75}"/>`).join(''); }
    if (p.platte) { const a = r * 1.35, b = r * .62, o = `x="${n(q.x - a)}" y="${n(q.y - b)}" width="${n(a * 2)}" height="${n(b * 2)}" rx="1.500"`; nur(`<rect ${o} fill="#1d2225" opacity=".8"/><rect ${o} fill="none" stroke="#fff" stroke-width=".5" opacity=".25"/>${[-.8, 0, .8].flatMap((u) => [-.6, .6].map((v) => `<circle cx="${n(q.x + a * u)}" cy="${n(q.y + b * v)}" r="1" fill="#3d464a" stroke="#0c1014" stroke-width=".3"/>`)).join('')}`); }
    if (p.kratz && (p.stern || p.aetz || p.wirbel) && t !== 'fueller') {
      if (p.stern) { const e = dellen(key, j).slice(0, 2).map(([a, b]) => Array.from({ length: 7 }, (_, i) => { const w = i * .9 + z() * .5, l = 1.8 + z() * 1.7; return `M${n(a)} ${n(b)}L${n(a + Math.cos(w) * l)} ${n(b + Math.sin(w) * l)}`; }).join('') + `M${n(a + 1.7)} ${n(b)}a1.700 1.700 0 1 1 -.1 -.6`).join(''); nur(`<path d="${e}" stroke="#fff" stroke-width=".7" fill="none" opacity=".5"/><path d="${e}" stroke="${p.kratz === 3 ? '#4c555a' : '#15191b'}" stroke-width=".35" fill="none"/>`); }
      if (p.aetz) nur([[-.5, -.2, .5], [.35, .3, .42], [.05, -.62, .26], [-.2, .62, .2]].map(([a, b, g]) => klecks(q.x + a * r, q.y + b * r, r * g, mix(col, dunkel ? '#ffffff' : '#3b3426', .13), `stroke="${mix(col, dunkel ? '#ffffff' : '#3b3426', .34)}" stroke-width=".7" stroke-opacity=".8"`)).join(''));
      if (p.wirbel) nur(`<g fill="none" stroke="${dunkel ? '#fff' : '#3c4448'}" stroke-width=".22" opacity=".5">${Array.from({ length: 46 }, () => { const a = 2 + z() * r * 2.1, w = z() * 6.283, b = w + .3 + z() * .8, x = q.x + (z() - .5) * 3, y = q.y + (z() - .5) * 3; return `<path d="M${n(x + Math.cos(w) * a)} ${n(y + Math.sin(w) * a * .8)}A${n(a)} ${n(a * .8)} 0 0 1 ${n(x + Math.cos(b) * a)} ${n(y + Math.sin(b) * a * .8)}"/>`; }).join('')}</g>`);
    } else if (p.kratz && t !== 'fueller') { const L = p.schramme ? Array.from({ length: 13 }, () => { const a = z() * 2.2 - 1.2, b = z() * 1.4 - .7; return `M${X(a)} ${Y(b)}l${n(r * (.4 + z() * .6))} ${n(-r * (.05 + z() * .16))}`; }) : [`M${X(-1.5)} ${Y(.35)}Q${X(0)} ${Y(-.05)} ${X(1.45)} ${Y(-.3)}`, `M${X(-1.05)} ${Y(.6)}Q${X(-.2)} ${Y(.35)} ${X(.75)} ${Y(.12)}`, `M${X(-.1)} ${Y(-.1)}L${X(1.5)} ${Y(-.52)}`]; const d = L.join(''); s += (p.kratz === 1 ? `<path d="${d}" stroke="${dunkel ? '#fff' : '#4a5256'}" stroke-width=".5" fill="none" opacity="${dunkel ? .55 : .42}"/>` : `<path d="${d}" stroke="${p.plast ? '#c3c9c8' : '#e2e5e1'}" stroke-width="${p.kratz === 3 ? 2 : 1.3}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${p.kratz === 3 ? (p.plast ? KUNST : '#7f898d') : '#aeb4b0'}" stroke-width="${p.kratz === 3 ? 1.1 : .6}" fill="none" stroke-linecap="round"/>`);
      // Auf der großen Bühne feiner: heller Rand vom gesplitterten Klarlack, dunkle Rille
      const w = [0, .3, .62, .95][p.kratz], rille = p.kratz === 3 ? (p.plast ? KUNST : '#6f797d') : '#b9beba'; fein += p.kratz === 1 ? `<path d="${d}" stroke="${dunkel ? '#fff' : '#3c4448'}" stroke-width="${w}" fill="none" opacity="${dunkel ? .6 : .5}"/>` : `<path d="${d}" stroke="${p.plast ? '#c9cfcd' : '#eef0ec'}" stroke-width="${w}" fill="none"/><path d="${d}" stroke="${p.plast ? '#c9cfcd' : '#eef0ec'}" stroke-width="${w * 1.7}" stroke-dasharray=".6 1.7 .3 2.3 1 1.200" fill="none" opacity=".8"/><path d="${d}" stroke="${rille}" stroke-width="${w * .5}" fill="none"/>`; }
    if (p.rost && !p.platte) { const [ro, rot] = p.weiss ? ['#e9ece8', '#c9d0cc'] : ['#a5673c', '#7a3d1c'], bg = Karo.rostlinie(c, ID[key], p.ort), N = p.rost === 2 ? 10 : 8; for (let i = 0; i < N; i++) { const [a, b] = bg ? bg[Math.floor(i / N * bg.length)] : [q.x + (z() - .5) * r * 2.3, q.y + (z() - .5) * r * 1.1], k = (p.rost === 2 ? 1.6 : .9) + z() * 1.7; nur(klecks(a + z() * 2 - 1, b + z() * 2 - 1, k * 1.25, t === 'blech' ? (p.weiss ? ro : '#8a4b26') : mix(col, ro, .55)) + klecks(a, b, k * .7, rot)); } if (p.rost === 2 && t === 'blech') nur(klecks(bg ? bg[bg.length >> 1][0] : q.x, bg ? bg[bg.length >> 1][1] : q.y, r * .3, '#0c0f10', 'stroke="#6e3b1e" stroke-width="1.6"')); }
    if (p.riss) { const d = [-.7, -.2, .3, .75].map((b) => `M${X(-1.1)} ${Y(b + z() * .2)}L${X(-.6)} ${Y(b - .15)}L${X(-.15)} ${Y(b + .12)}L${X(.4)} ${Y(b - .1)}L${X(1)} ${Y(b + .08)}`).join('') + `M${X(-.4)} ${Y(-.8)}L${X(-.25)} ${Y(-.2)}L${X(-.42)} ${Y(.4)}M${X(.5)} ${Y(-.7)}L${X(.36)} ${Y(0)}L${X(.55)} ${Y(.8)}`; nur(`<path d="${d}" stroke="#fff" stroke-width="1.1" fill="none" opacity=".35"/><path d="${d}" stroke="#15191b" stroke-width=".55" fill="none"/>`); }
    if (p.blatt) nur(Array.from({ length: 6 }, (_, i) => klecks(q.x + (z() - .5) * r * 4.2, q.y - r * .4 + (z() - .5) * r * 1.5, r * (.22 + z() * .36), p.plast ? KUNST : mix(col, '#f4f2ee', .42), `stroke="${p.plast ? '#dfe3e0' : '#fff'}" stroke-width=".7" stroke-opacity=".9"`)).join(''));
    if (p.eisen) for (let i = 0; i < 60; i++) nur(`<circle cx="${n(q.x + (z() - .5) * r * 6.4)}" cy="${n(q.y + (z() - .5) * r * 3.6)}" r="${n(.35 + z() * .5)}" fill="#b4621f"/>`);
    if (p.wolken) for (let i = 0; i < 7; i++) s += klecks(q.x + (z() - .5) * r * 5, q.y + (z() - .5) * r * 2.6, r * (.4 + z() * .5), i % 2 ? '#fff' : '#101418', 'opacity=".1"');
    if (p.riefen) s += Array.from({ length: 16 }, () => { const a = q.x + (z() - .5) * r * 2, b = q.y + (z() - .5) * r * 1.5; return `<path d="M${n(a)} ${n(b)}l${n(r * .5)} ${n((z() - .5) * r * .5)}" stroke="#fff" stroke-width=".35" opacity=".4"/>`; }).join('');
    for (let i = 0; i < (p.krater ? 26 : 0); i++) s += `<circle cx="${n(q.x + (z() - .5) * r * 4)}" cy="${n(q.y + (z() - .5) * r * 2)}" r="${n(.5 + z() * .7)}" fill="${mix(col, '#000000', .3)}" stroke="#fff" stroke-width=".3" stroke-opacity=".7"/>`;
    for (let i = 0; i < Math.min(9, p.nasen || 0); i++) { const a = q.x + (z() - .5) * r * 3.4, b = q.y + (z() - .6) * r, l = 3 + z() * 4; s += `<path d="M${n(a)} ${n(b)}q-.3 ${n(l)} -.9 ${n(l)}a.9 .9 0 0 0 1.800 0q-.6 0 -.9 ${n(-l)}" fill="${mix(col, '#000000', .25)}" stroke="#fff" stroke-width=".3" stroke-opacity=".6"/>`; }
    for (let i = 0; i < (p.staub || 0) * 3; i++) s += `<circle cx="${n(q.x + (z() - .5) * r * 4.4)}" cy="${n(q.y + (z() - .5) * r * 2.2)}" r=".42" fill="${mix(col, '#000000', .35)}" stroke="#fff" stroke-width=".22"/>`;
    if (p.rille) nur(`<path d="M${X(-1.5)} ${Y(.35)}Q${X(0)} ${Y(-.05)} ${X(1.45)} ${Y(-.3)}M${X(-1.05)} ${Y(.6)}Q${X(-.2)} ${Y(.35)} ${X(.75)} ${Y(.12)}" stroke="${mix(col, dunkel ? '#ffffff' : '#000000', .25)}" stroke-width=".7" fill="none" opacity=".6"/>`);
    return { farbe, matt, auf: s, fein };
  }

  // ---------- Regeln ----------
  const SCHRITT = {
    knete: { name: 'Kneten', min: 15, stoff: 'knete' }, fett: { name: 'Entfetten', min: 5, stoff: 'silikon' }, beule: { name: 'Ausbeulen', min: 30, tool: 'ausbeul' }, schleif: { name: 'Schleifen', min: 18, stoff: 'papier' },
    spachtel: { name: 'Spachteln', min: 12, stoff: 'spachtel' }, haft: { name: 'Haft\u00ADvermittler', min: 10, stoff: 'haft' }, kleb: { name: 'Abkleben', min: 12, stoff: 'band' }, ton: { name: 'Farbton', min: 20 },
    fueller: { name: 'Füller', min: 22, tool: 'pistole', stoff: 'fueller' }, basis: { name: 'Basislack', min: 22, tool: 'pistole' }, klar: { name: 'Klarlack', min: 22, tool: 'pistole', stoff: 'klar' }, trocken: { name: 'Trocknen', min: 40 },
    wachs: { name: 'Hohlraum\u00ADwachs', min: 15, stoff: 'wachs' }, bei: { name: 'Bei\u00ADlackieren', min: 55, tool: 'pistole', stoff: 'klar' }, polier: { name: 'Polieren', min: 25, tool: 'polier', stoff: 'politur' },
  };
  /** Teil daneben, in dem ein Farbton auslaufen kann, und die Kante, an der es anstößt */
  const NACHBAR = { 'karov.kotfl': ['tuer', 'links'], 'karov.tuer': ['kotfl', 'rechts'], 'karov.stoss': ['kotfl', 'links'], 'karoh.tuerh': ['tuer', 'rechts'], 'karoh.stossh': ['seite', 'rechts'], 'karo.haube': ['kotfl', 'oben'], 'karo.dach': ['seite', 'oben'], 'karo.klappe': ['seite', 'rechts'], 'karoh.seite': ['tuerh', 'rechts'], 'karoh.kotflh': ['seite', 'rechts'], 'karoh.schweller': ['tuerh', 'unten'] };
  const nachbar = (key, c) => { let [id, wo] = NACHBAR[key]; if (c.zelle) id = /stoss/.test(key) ? 'tuer' : { kotfl: 'stoss', seite: 'stossh' }[id] || id; return [id === 'tuerh' && c.doors.length < 3 ? 'tuer' : id, wo]; };
  /** Bleche mit einem Hohlraum dahinter */
  const HOHL = /\.(seite|schweller|tuerh?|klappe|haube)$/;
  const heil = (p) => !hagelt(p) && !p.loch && !p.platte && !p.kratz && !(p.dell > .2) && !p.rost && !p.riss && !p.bruch && !p.blatt && !p.kreide && !p.eisen && !p.gelb;

  /** In welchem Becher die gemischte Farbe wartet: Ein Dach in eigener Farbe hat seinen eigenen */
  const becher = (p) => (p.eigen ? 'farbtonDach' : 'farbton');
  const LOCH = 'Da ist ein Loch. Farbe braucht etwas, worauf sie liegen kann.';
  /** Warum dieser Schritt hier gar nicht geht, oder ''. Sagt den Grund, nie den richtigen Weg. */
  function nein(s, key, j) {
    const p = trocknen(von(key, j)), t = oben(p), ab = j.raus.includes(key), glanz = t === 'klar' || t === 'uni';
    if (s === 'trocken') return p.nass ? '' : 'Hier ist nichts nass.';
    if (s === 'ton') return '';
    if (p.nass) return `${NAME[p.nass]} ist noch weich. Jeder Griff bleibt als Abdruck. ${bisText(p)}`;
    if (Karo.fest(key) && S.sperre(key, j).length) return `Davor sitzt noch: ${S.aufzaehlen(S.sperre(key, j).map((k) => S.teilname(k, j)))}.`;
    if (p.bruch && /spachtel|fueller|basis|klar|polier/.test(s)) return 'Der Riss geht durch die ganze Platte. Was oben darüber liegt, reißt bei der ersten Bodenwelle wieder auf.';
    if (['haft', 'kleb', 'fueller', 'basis', 'klar', 'bei'].includes(s) && !ab && !Karo.fest(key)) return 'Zum Lackieren kommt das Teil herunter. Am Auto erwischst du die Kanten nicht, und der Rest wäre voller Sprühnebel.';
    return {
      knete: () => (!glanz ? 'Kneten macht nur auf fertigem Lack Sinn.' : p.korn ? 'Hier ist schon angeschliffen, da gibt es nichts zu kneten.' : p.eisen || p.nebel ? '' : 'Der Lack fühlt sich glatt an. Hier sitzt nichts drin.'),
      fett: () => (p.sauber ? 'Ist schon fettfrei.' : ''),
      beule: () => (p.duro ? 'Duroplast beult nicht. Es ist hart wie ein Teller: Entweder es hält, oder es reißt.' : t === 'spachtel' ? 'Da ist schon Spachtel drauf. Jeder Schlag sprengt ihn wieder ab.' : hagelt(p) ? '' : !(p.dell > .2) ? 'Hier gibt es nichts zu drücken.' : key === 'karoh.schweller' ? 'Ein Schweller ist ein geschlossenes Rohr. Von innen kommt da kein Hebel hin.' : !ab && key === 'karov.kotfl' && !CARS[j.car].kotfluegel && !j.raus.includes('karov.schale') ? 'Von innen kommst du nicht hin, da sitzt die Radhausschale davor.' : ''),
      spachtel: () => (p.plast ? 'Polyesterspachtel ist spröde, eine Stoßstange biegt sich. Beim ersten Parkrempler springt er ab.' : t === 'spachtel' ? 'Da liegt schon Spachtel.' : hagelt(p) ? 'Die Dellen sitzen über das ganze Blech verteilt. Da müsstest du von Kante zu Kante spachteln.' : !(p.dell > .2) && !p.loch ? 'Hier ist kein Tal, das man füllen müsste.' : t === 'basis' ? 'Spachtel auf frischer Farbe? Der bleibt nicht dort.' : ''),
      haft: () => (!p.plast ? 'Haftvermittler ist für Kunststoff. Auf Stahl bringt er nichts.' : t !== 'plast' ? 'Da liegt noch etwas dazwischen. Den Kunststoff erreicht er so nicht.' : ''),
      kleb: () => (p.kleb ? 'Klebt schon alles.' : ''),
      fueller: () => (p.loch ? LOCH : t === 'basis' ? 'Füller gehört unter die Farbe, nicht darauf.' : t === 'spachtel' && !p.korn ? 'Der Spachtel steht noch als Hügel da. Mit Füller wird daraus ein grauer Hügel.' : t === 'fueller' && !p.korn ? 'Da liegt schon frischer Füller.' : ''),
      basis: () => (p.loch ? LOCH : j[becher(p)] === undefined ? 'Im Becher ist noch nichts. Welche Farbe soll es denn sein?' : t === 'basis' && !p.neuerTon && !p.wolken && !p.duenn ? 'Farbe ist schon drauf.' : ''),
      klar: () => (t === 'basis' || (t === 'klar' && p.korn >= 500) ? '' : 'Klarlack ist durchsichtig. Man sähe genau das, was jetzt da ist, nur glänzend.'),
      bei: () => (!metall(soll(j, p)) ? 'Uni-Farben trifft man genau, da braucht es keinen Übergang.' : CARS[j.car].jeep ? 'Hier stößt kein anderes Blech direkt an. Einen Hauch Unterschied sieht da keiner.' : !p.lackiert ? 'Ein Übergang wovon? Das Teil selbst hat noch keine neue Farbe.' : p.ton === 2 ? 'So weit daneben rettet kein Übergang.' : p.bei ? 'Der Übergang ist schon gemacht.' : ''),
      wachs: () => (p.duro ? 'Duroplast rostet nicht. Wachs gehört auf den Stahl dahinter.' : !HOHL.test(key) ? 'Dahinter ist kein Hohlraum, nur das nackte Blech.' : p.loch ? 'Durch das Loch läuft es gleich wieder heraus.' : !glanz || p.korn ? 'Wachs kriecht durch jede Naht nach außen, und wo es war, hält kein Lack mehr.' : p.wachs ? 'Da ist schon Wachs drin.' : ''),
      polier: () => (t === 'basis' ? 'Basislack ist matt und bleibt matt, auch mit Politur.' : !glanz ? 'Politur glättet Lack. Hier ist keiner.' : p.riss || p.blatt ? 'Der Lack hat sich vom Untergrund gelöst. Den klebt keine Politur wieder fest.' : p.gelb ? 'Der gelbe Fleck sitzt nicht im Klarlack. Er kommt von unten durch.' : p.korn && p.korn < 1500 ? 'Das ist viel zu grob angeschliffen. Das holt keine Politur zurück.' : p.nasen || p.staub ? 'Pickel und Läufer stehen vor. Politur macht sie nur glänzend.' : p.haut && !p.korn ? 'Der Schwamm fährt über die Hügel und durch die Täler. Die Orangenhaut bleibt.' : p.eisen || p.kratz || p.kreide || p.korn ? '' : p.rost ? 'Die Blasen kommen von unten. Oben polieren ändert daran nichts.' : 'Hier glänzt schon alles.'),
    }[s]();
  }

  const KORN = { 80: 'grob wie Schotter', 180: 'grob', 320: 'mittel', 500: 'fein', 2000: 'fast glatt, nur nass' };
  /** Was dieses Papier hier tut: { art } für das Handspiel oder { nein } */
  function schliff(key, j, k) {
    const p = trocknen(von(key, j)), t = oben(p), glanz = t === 'klar' || t === 'uni', schaden = p.kratz >= 2 || p.riss || p.blatt || p.rost || p.gelb, N = (x) => ({ nein: x });
    if (p.nass) return N(`${NAME[p.nass]} ist noch weich und schmiert das Papier zu. ${bisText(p)}`);
    if (t === 'basis') return p.krater ? { art: 'fein' } : N('Basislack ist hauchdünn. Ein Strich, und du bist durch.');
    if (t === 'haft') return N('Der Haftvermittler ist dünner als eine Seifenblase. Einmal geschliffen, und er ist weg.');
    if (k === 2000) return !glanz ? N('P2000 schleift hier nichts, es poliert nur.') : p.haut ? { art: 'matt' } : p.nasen || p.staub ? { art: 'finish' } : p.kratz || p.kreide || p.eisen ? { art: 'matt' } : N('Da steht nichts vor. Du machst den Lack nur dünner.');
    if (t === 'spachtel') return k === 80 && (p.riss || p.gelb) ? { art: 'grob', tief: 1 } : k > 180 && !p.korn ? N('Damit stehst du morgen noch da. Der Spachtel ist dafür zu hart.') : { art: 'form' };
    if (t === 'blech') return k === 80 && p.korn === 80 ? N('Blanker wird es nicht.') : { art: 'kurz' };
    if (t === 'plast') return { art: 'matt' };
    if (k === 80) return { art: 'grob', tief: 1 };
    if (k === 180 && schaden) return { art: 'grob', tief: p.plast ? 1 : 0 };
    return { art: t === 'fueller' ? 'fein' : 'matt' };
  }

  /** Schleifen: verändert den Zustand und sagt, was man danach sieht und spürt */
  function schleifen(p, t, f, { korn: k, art: a, tief }) {
    p.sauber = false; if (f >= 2 && (a === 'fein' || a === 'matt')) p.durch = 1;
    if (a === 'grob') {
      const rost = p.rost, weiss = p.weiss, platte = p.platte, riss = p.riss, gelb = p.gelb, lose = p.lose, schwer = p.plast && k === 80, alt = p.lagen.findIndex((l) => l[0] === 'spachtel'); let x; p.lose = 0;
      if (tief) {
        if (p.unter) { p.dell = Math.max(p.dell || 0, p.unter); p.unter = 0; } if (rost === 2) p.loch = 1; if (rost === 1) p.rost = 0; p.platte = 0; p.lagen = []; p.riss = 0; p.blatt = 0; p.kreide = 0; p.eisen = 0; p.scharf = 0; p.gelb = 0;
        x = lose ? 'Der Spachtel springt als Scheibe herunter. Seine Rückseite ist spiegelglatt. Darunter eine flache Delle, jetzt blank.' : gelb ? 'Der gelbe Spachtel ist heraus, das Blech ist blank. Er hat sich angefühlt wie Kaugummi.' : platte ? 'Unter der schwarzen Masse sitzt ein Stück Alublech, mit Nieten festgemacht. Dahinter ist ein Loch, so groß wie eine Hand.' : p.loch ? 'Unter dem Rost ist nichts mehr. Ein Loch, so groß wie eine Münze, und die Ränder krümeln.' : p.dell > .2 && riss ? `Alles herunten. Darunter liegt eine Beule von ${zahl(p.dell)} mm, die hat jemand einfach zugespachtelt.` : schwer ? 'Der Lack ist herunten. Aber der Kunststoff ist aufgerissen, überall stehen Fransen.' : p.plast ? 'Glatt bis auf den Kunststoff.' : p.duro ? 'Glatt bis auf das Duroplast. Braun ist es, man sieht die Fasern.' : weiss && rost ? 'Blankes Aluminium. Das weiße Pulver ist weg.' : rost ? 'Blankes Blech, kein Rost mehr.' : 'Blankes Blech.';
      } else {
        p.lagen = alt >= 0 ? p.lagen.slice(0, alt + 1) : p.lagen.filter((l) => l[0] === 'ktl' || l[0] === 'fueller').slice(0, 2); if (!rost) p.blatt = 0;
        x = platte ? 'Unter der schwarzen Masse kommen Köpfe von Nieten zum Vorschein.' : riss ? 'Die Risse gehen tiefer. Hier sitzt etwas Dickes, Gelbgraues darunter.' : gelb ? 'Darunter liegt Spachtel, und der ist durch und durch gelb.' : rost ? 'Rundherum ist es glatt. In der Mitte sitzt der Rost noch im Blech.' : 'Die Ränder laufen weich aus, in der Mitte schaut Grundierung heraus.';
      }
      if (p.plast && (p.kratz === 3 || schwer)) p.tief = 2; if (!riss || tief) p.kratz = 0; p.flick = 1; p.auf = 1; p.korn = k; p.krater = 0; p.nasen = 0; p.staub = 0; p.haut = 0; p.riefen = 0; p.rand = 0; p.rau = 0; p.rille = 0; p.durch = 0; p.lackiert = 0; return x;
    }
    if (a === 'form') { p.korn = k; return k === 80 ? 'Die Form stimmt. Die Riefen vom Papier spürst du aber mit dem Finger.' : 'In Form. Kein Übergang mehr zu spüren.'; }
    if (a === 'kurz') { p.korn = k; return k === 80 ? 'Blank und richtig rau.' : k === 180 ? 'Blank, mit feinen Riefen.' : 'Blank und fast glatt.'; }
    const l = p.lagen[p.lagen.length - 1];
    if (a === 'finish') { p.nasen = 0; p.staub = 0; p.korn = 2000; l[1] -= 6; if (f < 2) return 'Plan, aber stumpf.'; p.durch = 1; p.korn = 500; return 'Durch den Klarlack geschliffen. An der Stelle ist er weg.'; }
    // fein und matt: die ganze Fläche
    const eisen = p.eisen; if (p.krater) { p.krater = 0; if (['basis', 'fueller', 'klar'].includes(t)) p.lagen.pop(); } else if (l) l[1] = Math.max(6, l[1] - (a === 'fein' ? 18 : k === 2000 ? 3 : 8));
    p.korn = k; p.nasen = 0; p.staub = 0; p.eisen = 0; p.haut = 0; if (k < 2000) { p.rau = 0; p.rand = 0; p.rille = 0; p.riefen = 0; p.kreide = 0; } if (p.kratz === 1) p.kratz = 0;
    return p.durch ? 'An der Kante bist du durch.' : eisen ? 'Das Papier hakelt, orange Körnchen fallen heraus. Jetzt ist alles matt.' : p.kratz ? 'Matt, aber der Kratzer ist noch da.' : t === 'plast' ? (k >= 500 ? 'Fühlt sich fast so glatt an wie vorher.' : 'Der Kunststoff ist gleichmäßig rau.') : t === 'fueller' && k < 400 ? 'Glatt, aber im Licht siehst du noch feine Riefen.' : t === 'fueller' ? 'Glatt wie ein Kieselstein.' : 'Gleichmäßig matt.';
  }

  /** Folgen eines Schritts. e = Ergebnis des Handspiels, f = Patzer. Gibt den Kommentar zurück. */
  function tu(s, key, j, f = 0, e = {}) {
    const p = von(key, j), t = oben(p), dunst = (e.nasen || 0), suende = (x) => { if (!p.suenden.includes(x)) p.suenden.push(x); }; let x = '';
    const glanz = t === 'klar' || t === 'uni';
    const spritz = () => { // gemeinsame Folgen beim Spritzen
      if (!p.sauber && t !== 'basis') { p.krater = 1; x = 'Krater! Überall kleine Ringe, in denen der Lack zurückweicht. Da war Fett.'; }
      if (!p.kleb) { p.nebel = 1; x += `${x ? ' ' : ''}Auf Dichtungen und Kunststoff liegt überall Sprühnebel.`; }
      if (p.rost) { suende('rost'); p.rost = 0; } if (p.riss) { suende('dick'); p.riss = 0; } if (p.blatt) { suende('glanz'); p.blatt = 0; } if (p.gelb) { suende('haerter'); p.gelb = 0; } if (p.eisen) { p.staub = 3; p.eisen = 0; } p.kreide = 0;
      if (p.plast && t === 'plast') suende('haft'); else if (!p.korn && (glanz || t === 'ktl')) suende('glanz'); else if (t === 'blech' && p.korn > 250) suende('glanz');
      if (p.korn && p.korn < (s === 'fueller' ? 120 : 400) && t !== 'plast') p.riefen = 1;
      if (s === 'basis') { if (p.durch || p.tief) p.riefen = 1; if (p.kratz > 1) p.rille = 1; p.tief = 0; p.durch = 0; }
      p.nasen = dunst; p.wo = e.wo; p.haut = e.haut ? 1 : 0; p.sauber = false; p.korn = 0; p.auf = 1;
    };
    if (s === 'knete') { x = p.eisen ? 'Glatt. Die Knete ist jetzt rostbraun.' : 'Glatt. Der Sprühnebel klebt in der Knete.'; p.eisen = 0; p.nebel = 0; p.geknetet = 1; }
    else if (s === 'fett') {
      if (t === 'basis') { p.wolken = 1; x = 'Das Tuch ist bunt! Der Silikonentferner löst die frische Farbe an, sie ist jetzt fleckig.'; } else { p.sauber = f < 2; x = f < 2 ? 'Fettfrei.' : 'Da sind noch Schlieren.'; }
    } else if (s === 'beule' && hagelt(p)) {
      const n = p.hagel.length; p.hagel = e.hagel || p.hagel; if (e.riss && glanz && !p.kratz) { p.kratz = 2; p.stern = 1; } if (!hagelt(p) && !p.kratz) p.gedrueckt = 1;
      x = hagelt(p) ? `${p.hagel.length} von ${n} Dellen sind noch drin.` : p.kratz ? 'Kein Streifen biegt sich mehr. An zwei Stellen ist der Lack aber gesprungen.' : 'Alle Dellen sind weg, und der Lack ist noch der erste.';
    } else if (s === 'beule') {
      p.dell = e.rest < .35 ? 0 : e.rest; if (p.scharf && glanz) p.kratz = Math.max(p.kratz || 0, 2); if (!p.dell && !p.kratz) p.gedrueckt = 1; if (e.gedehnt) p.krumm = 1;
      x = p.dell ? `Noch ${zahl(p.dell)} mm tief.` : p.scharf && glanz ? 'Die Form stimmt wieder. Am Grat zieht sich ein feiner Riss durch den Lack.' : glanz && !p.kratz ? 'Die Beule ist weg, und der Lack ist noch der erste.' : 'Die Form stimmt wieder.';
    } else if (s === 'schleif') x = schleifen(p, t, f, e);
    else if (s === 'spachtel') {
      if (p.rost || p.loch) { suende('rost'); p.rost = 0; p.loch = 0; } if (p.dell > 2.2) suende('dick'); if (e.haerter) suende('haerter'); if (!p.korn || p.korn > 180 || !p.sauber) suende('scheibe');
      p.lagen.push(['spachtel', Math.round(Math.max(.15, p.dell) * 1000)]); p.unter = p.dell; p.dell = 0; p.korn = 0; p.sauber = false; p.nass = 'spachtel'; p.bis = inMin(20); p.flick = 1; p.kratz = 0; if (f >= 2) p.poren = 1;
      x = f >= 2 ? 'Drauf, aber voller Poren.' : 'Drauf. Er wird schon warm und bindet ab.';
    } else if (s === 'wachs') { p.wachs = f < 2 ? 1 : 0; x = f < 2 ? 'Innen liegt überall ein Film. Aus den Abläufen tropft es ein bisschen.' : 'Da sind große Lücken geblieben.'; }
    else if (s === 'haft') { if (!p.korn || p.korn > 400 || !p.sauber) suende('haft'); p.lagen.push(['haft', 4]); p.sauber = true; p.korn = 0; x = 'Hauchdünn und überall gleich.'; }
    else if (s === 'kleb') { p.kleb = 1; x = f ? 'Klebt. Ein paar Stellen hast du nachgezogen.' : 'Band sitzt, Papier ist dicht.'; }
    else if (s === 'ton') { j[becher(p)] = e.ton; p.neuerTon = 1; x = 'Gemischt. Ein Becher Farbe steht bereit.'; }
    else if (s === 'fueller') {
      spritz(); p.lagen.push(['fueller', e.um || 90]); p.flick = 0; p.durch = 0; p.poren = 0; p.tief = 0; p.kratz = 0; p.nass = 'fueller'; p.bis = inMin(240); x = x || `${e.um || 90} µm Füller, alles gleichmäßig grau.`;
    } else if (s === 'basis') {
      if (t === 'blech') suende('blech'); const rand = t === 'spachtel' || (p.flick && t !== 'haft' && t !== 'ktl' && !p.plast), rau = t === 'fueller' && !p.korn; if (t === 'basis') p.lagen.pop();
      spritz(); p.lagen.push(['basis', e.um || 17]); if (rand) p.rand = 1; if (rau) p.rau = 1; p.flick = 0; p.kratz = 0; p.neuerTon = 0; p.ton = j[becher(p)] === 2 ? 2 : metall(soll(j, p)) && !CARS[j.car].jeep ? 1 : 0; p.bei = 0; p.wolken = e.wolken ? 1 : 0; p.duenn = e.duenn ? 1 : 0; p.lackiert = 0;
      x = x || (rand ? 'Matt. Rund um die geschliffene Stelle zeichnet sich ein Rand ab.' : rau ? 'Matt, aber rau wie Brot.' : e.wolken ? 'Matt, mit helleren und dunkleren Wolken.' : 'Matt und gleichmäßig.');
    } else if (s === 'klar') {
      const sk = p.krater; spritz(); p.krater = sk || (e.kocher ? 1 : 0); p.lagen.push(['klar', e.um || 48]); p.durch = 0; p.lackiert = 1; p.poliert = 0; p.kleb = 0; p.nass = 'klar'; p.bis = morgen(); p.staub = S.hat('kabine') ? (Math.random() < .35 ? 1 : 0) : 2 + Math.floor(Math.random() * 3);
      x = e.kocher ? 'Kocher! Lauter winzige Bläschen: Die Lösemittel wollten heraus, als die Haut schon zu war.' : `${e.um || 48} µm Klarlack, nass und glänzend${p.nasen ? ', aber mit Läufern' : ''}.${S.hat('kabine') ? '' : ' Ohne Kabine trocknet er bis morgen, und Staub fällt hinein.'}`;
    } else if (s === 'trocken') { p.nass = null; p.bis = null; x = t === 'klar' && p.staub ? 'Trocken. Im Streiflicht siehst du Staubpickel.' : 'Trocken und hart.'; }
    else if (s === 'bei') { p.bei = f >= 2 ? 0 : 1; p.ton = f >= 2 ? 1 : 0; x = f >= 2 ? 'Der Übergang ist zu hart, man sieht ihn.' : 'Die Farbe läuft im Nachbarteil unsichtbar aus, darüber liegt durchgehend Klarlack.'; }
    else if (s === 'polier') {
      const l = p.lagen[p.lagen.length - 1]; l[1] = Math.max(4, l[1] - 3); p.korn = 0;
      if (p.eisen) { p.kratz = Math.max(1, p.kratz || 0); x = 'Die Maschine zieht die orangen Körnchen im Kreis. Jetzt sind überall feine Kratzer.'; } else if (f >= 3) { p.durch = 1; p.korn = 500; x = 'Durchpoliert. An der Kante ist der Klarlack weg.'; } else if (p.kratz >= 2) x = p.stern ? 'Die Sprünge glänzen jetzt, aber sie sind noch da.' : 'Der Kratzer glänzt jetzt, aber er ist noch da.';
      else { p.kratz = 0; p.kreide = 0; p.poliert = 1; x = hagelt(p) ? 'Spiegelt. Die Dellen spiegeln mit.' : p.dell > .2 ? 'Spiegelt. Die Beule spiegelt mit.' : 'Spiegelt wie am ersten Tag.'; }
    }
    buchen(key, j); j.probe = false; S.save(); return x;
  }
  const gut = (p) => ['klar', 'uni'].includes(oben(p)) && !p.nass && heil(p) && !p.krater && !p.korn;
  /** Erledigtes eintragen: l: lackiert, p: poliert oder geknetet, d: nur gedrückt */
  function buchen(key, j) { const p = von(key, j), g = gut(p), k = { l: p.lackiert && g && p.ton !== 2, p: (p.poliert || p.geknetet) && g && !p.lackiert, d: p.gedrueckt && g && !p.lackiert }; for (const a in k) { const x = `${a}:${key}`; j.done = j.done.filter((y) => y !== x); if (k[a]) j.done.push(x); } }
  /** Trocknung kann ohne Zutun fertig werden */
  const alleBuchen = (j) => Object.keys(j.lack || {}).forEach((k) => { trocknen(j.lack[k]); buchen(k, j); });
  const nass = (key, j) => !!(j.lack && j.lack[key] && trocknen(j.lack[key]).nass);

  /** Sichtbare Mängel, wie sie der Kunde im Tageslicht findet */
  function maengel(j) {
    const m = []; for (const k in j.lack || {}) { const p = j.lack[k], n = name(k, j), t = oben(p), hat = (x) => m.push(`${n}: ${x}`); if (!p.lackiert && !p.poliert && !p.gedrueckt && !p.geknetet && !p.neuteil && !p.flick && !p.korn) continue;
      if (!['klar', 'uni'].includes(t) || p.flick) { hat(p.bruch ? 'gerissen' : p.duro && t === 'blech' ? 'blankes Duroplast, nicht lackiert' : t === 'ktl' ? 'noch schwarz grundiert' : `${NAME[t].toLowerCase().replace('blech', 'Blech').replace('kunststoff', 'Kunststoff').replace('füller', 'Füller').replace('spachtel', 'Spachtel').replace('basislack', 'matter Basislack')}, nicht fertig lackiert`); continue; }
      if (hagelt(p)) hat(p.hagel.length === 1 ? 'noch eine Delle' : `noch ${p.hagel.length} Dellen`); if (p.nasen) hat(p.nasen === 1 ? 'ein Läufer' : `${p.nasen} Läufer`); if (p.staub > 1) hat('Staub im Klarlack'); if (p.haut) hat('Orangenhaut'); if (p.krater) hat('Krater'); if (p.wolken) hat('wolkige Farbe'); if (p.rand) hat('ein Rand um die Schadstelle'); if (p.rau) hat('rau wie Schleifpapier'); if (p.rille) hat('der Kratzer zeichnet sich ab'); if (p.riefen) hat('Schleifriefen zeichnen sich ab'); if (p.ton === 2) hat('falscher Farbton'); if (p.ton === 1 && p.lackiert) hat('Farbton einen Hauch daneben'); if (p.korn) hat('noch matt'); if (p.nebel) hat('Sprühnebel auf den Dichtungen'); if (p.duenn && p.lackiert) hat('stellenweise zu dünn');
    } return m;
  }
  /** Anzeige des Schichtdickenmessers an den Teilen auf dieser Seite */
  function messung(j) {
    if (CARS[j.car].duro) return 'Es zeigt nirgends etwas an, weder am Kotflügel noch an der Tür noch am Dach. Messen kann das Gerät nur auf Metall, und die Außenhaut ist aus Duroplast.';
    if (CARS[j.car].zelle) return `Am Kotflügel, an der Tür und an der Klappe zeigt es nichts an, denn messen kann das Gerät nur auf Metall. Die Haut ist aus Kunststoff. Nur am Rahmen steht etwas: ${anders('karoh.schweller', j) ? summe(von('karoh.schweller', j)) : Math.round(98 + zufall(`${j.id}mess`)() * 40)} µm.`;
    const c = CARS[j.car], z = zufall(`${j.id}mess`), l = ['karov.kotfl', 'karov.tuer', 'karoh.tuerh', 'karoh.seite', 'karoh.kotflh', 'karo.haube', 'karo.dach', 'karo.klappe'].filter((k) => Karo.lackierbar(k, c)).map((k) => { const um = anders(k, j) ? summe(von(k, j)) : Math.round(98 + z() * 40); return `${name(k, j)} ${um > 2000 ? 'über 2000 µm, das Gerät ist am Ende' : `${um} µm`}${Aussen.alu(k, c) ? ' auf Alu' : ''}`; });
    const k = (lackfall(j) || j).k; return `${k && teil(k).lack === 'plast' ? `${name(k, j)}: keine Anzeige, das ist Kunststoff. ` : ''}${l.join(', ')}.`;
  }
  /** Angefangen, aber noch nicht wieder unter Klarlack */
  const roh = (key, j) => { const p = j.lack && j.lack[key]; return !!p && (!['klar', 'uni'].includes(oben(p)) || !!trocknen(p).nass); };
  /** Endkontrolle statt Probefahrt */
  function kontrolle(j) {
    alleBuchen(j); const m = maengel(j), r = Object.keys(j.lack || {}).find((k) => roh(k, j));
    if (r) return { ok: false, text: j.lack[r].nass ? `${name(r, j)}: Der Lack ist noch nicht trocken.` : `${name(r, j)} ist noch nicht fertig lackiert.` };
    const v = lackfall(j) || j, g = S.geloest(v), h = S.halb(v), rest = m.length ? ` Im Streiflicht siehst du aber: ${m.join(', ')}.` : ' Im Streiflicht ist nichts zu sehen.';
    if (g || h) return { ok: true, text: `Vor dem Tor, Lampe flach drüber: ${g ? 'Der Schaden ist weg.' : S.text(S.fehler(v).halfText || '', v).split('. ')[0] + '.'}${rest}` };
    return { ok: false, text: `Vor dem Tor bei Tageslicht: „${KLAGEN[v.klage].kurz}“ ist noch da.${m.length ? ` Dazu: ${m.join(', ')}.` : ''}` };
  }
  /** Versteckte Sünden rächen sich. [Fehler, Text, Tage, Teil] oder null */
  const am = (n) => `${S.artikel(n)[0]} ${n}`, Gross = (t) => t[0].toUpperCase() + t.slice(1);
  function folgen(j) {
    for (const k in j.lack || {}) for (const s of j.lack[k].lackiert ? [...j.lack[k].suenden, ...(j.lack[k].neublech && !j.lack[k].wachs ? ['innen'] : [])] : []) {
      const an = am(name(k, j)), alu = Aussen.alu(k, CARS[j.car]) && ['alublasen', `${Gross(an)} kommen kleine Blasen unter dem neuen Lack. Darin ist weißes Pulver!`, 8, k], plast = Karo.kunst(k, CARS[j.car]), fetzen = ['haftung', `Der Lack ${an} geht in Fetzen ab! Ich kann ihn abziehen wie eine Folie.`, 5, k];
      if (Karo.duro(k, CARS[j.car])) return s === 'innen' ? null : fetzen;
      return { haft: fetzen, glanz: plast ? fetzen : ['aufglanz', `${Gross(an)} blättert der neue Lack ab. Darunter kommt der alte heraus!`, 6, k], rost: ['restrost', `${Gross(an)} kommen unter dem neuen Lack schon wieder Blasen. Dieselbe Stelle!`, 8, k], blech: ['restrost', `${Gross(an)} kommen kleine Blasen unter dem neuen Lack. Da war vorher keine einzige!`, 9, k],
        eisen: alu, ...(alu && { rost: alu, blech: alu }), innen: [k === 'karoh.schweller' ? 'schwellerloch' : CARS[j.car].kotfluegel ? 'restrost' : 'rostbogen', `${Gross(an)} kommt der Rost schon wieder durch, diesmal von innen!`, 11, k],
        dick: ['bombe', `${Gross(an)} reißt der Lack auf wie ein trockenes Flussbett.`, 8, k], scheibe: ['spachtellos', `${Gross(an)} fällt der Spachtel heraus, als ganze Scheibe!`, 6, k], haerter: ['gelbfleck', `${Gross(an)} schlägt ein gelber Fleck durch den Lack.`, 6, k] }[s];
    } return null;
  }

  // ---------- Bildschirm ----------
  // Alphabetisch wie die Schublade im Werkzeugwagen: Die Reihenfolge der Arbeit muss man selbst wissen
  const REIHE = Object.keys(SCHRITT).sort((a, b) => SCHRITT[a].name.localeCompare(SCHRITT[b].name, 'de'));
  const $ = (q) => document.querySelector(q), st = { key: null, text: '' };
  /** Kleine Bilder der Arbeitsschritte, 24 × 24. f = Farbe im Becher */
  const gun = (f) => `<path d="M5.500 1.500h11l-1.500 8H7z" fill="${f}"/><path d="M4 10h13l3 1.500-3 1.500h-4l-1.500 8H8.300L9.500 13H4z" fill="#dfe4df"/><path d="M21 9.500l2-1M21 11.500h2.300M21 13.500l2 1"/>`;
  const BILD = {
    beule: () => '<path d="M2 7h5q5 7 10 0h5" /><path d="M12 21v-7M9 16.500l3-3.500 3 3.500" stroke="#c98a12"/>', schleif: () => '<path d="M4 8l14-3 2 11-14 3z" fill="#c9a56b"/><path d="M8 10.500h.1M12 9.500h.1M15.500 9h.1M9 14h.1M13 13h.1M16.500 12.500h.1" stroke-width="2.200"/>', spachtel: () => '<path d="M4 3h16l-4 10H8z" fill="#cdbf96"/><path d="M12 13v8" stroke-width="4"/>',
    fett: () => '<path d="M7 11h8v10H7z" fill="#bcd3da"/><path d="M9 11V7h5l3 2M9 7V4h4v3M20 6h.1M21 9h.1M20 12h.1"/>', kleb: () => '<circle cx="10.500" cy="11" r="7.500" fill="#e3c25c"/><circle cx="10.500" cy="11" r="3.200" fill="#f8f9f4"/><path d="M18 11v9h4" stroke-width="2.600" stroke="#c9a227"/>', haft: () => '<path d="M6 8h12v13H6z" fill="#8fb0b8"/><path d="M8 8V5h8v3M9 14l2 2 4-4"/>', ton: () => '<path d="M3 19L6 5l5 1-3 14z" fill="#9aa6ad"/><path d="M9 20V5h5v15z" fill="#5b7f9a"/><path d="M15 20L12.500 6l5-1L21 19z" fill="#b5483b"/>',
    fueller: () => gun(FUELLER), basis: (f) => gun(f), klar: () => gun('#f8f9f4') + '<path d="M8.500 4l-.3 3" stroke="#7fb3c4" stroke-width="2"/>', trocken: () => '<path d="M5 4h14v4H5z" fill="#e58b3c"/><path d="M7 11q-2 2.500 0 5t0 5M12 11q-2 2.500 0 5t0 5M17 11q-2 2.500 0 5t0 5" stroke="#c23a2d"/>', bei: (f) => `<path d="M2 6h20v12H2z" fill="#f8f9f4"/><path d="M2 6h6v12H2z" fill="${f}"/><path d="M8 6h5v12H8z" fill="${f}" fill-opacity=".6"/><path d="M13 6h4v12h-4z" fill="${f}" fill-opacity=".25"/><path d="M2 6h20v12H2z"/>`,
    wachs: () => '<path d="M3 9h14v8H3z" fill="#8d979b"/><path d="M23 13H9" stroke="#c98a12" stroke-width="2.400"/><path d="M9 13l-3-2.500M9 13l-3.500 0M9 13l-3 2.500" stroke="#e2ab38"/>',
    knete: () => '<path d="M4 15q-1-7 6-7t10 3-1 8-9 .500q-5 .500-6-4.500z" fill="#e0a63a"/><path d="M9 12q2 2 1 4M13 11.500q2 2 1 4"/>', polier: () => '<circle cx="10" cy="14" r="7" fill="#f2b632"/><circle cx="10" cy="14" r="2.500" fill="#f8f9f4"/><path d="M18.500 2l1.200 3.300L23 6.500l-3.300 1.200L18.500 11l-1.200-3.300L14 6.500l3.300-1.200z" fill="#fff"/>',
  };
  const farbeLage = (a, j, p) => ({ ktl: KTL, fueller: FUELLER, spachtel: SPACHTEL, haft: '#8fb0b8', basis: farbeVon(j, p), klar: '#dfeef2', uni: farbeVon(j, p) }[a]);
  /** Weiß man, was unter der Oberfläche liegt? Erst nach dem Schleifen, bei Neuteilen und beim eigenen Aufbau */
  const kennt = (p) => p.neuteil || p.auf;
  /** Schnitt durch den Lack, nicht maßstäblich. Unbekanntes bleibt ein Fragezeichen. neu = [Art, µm, Anteil]: die Schicht, die gerade aus der Pistole kommt */
  function schnitt(p, j, neu) {
    const offen = kennt(p), mess = S.hat('schicht') && !p.plast && !p.duro, H = 15, n = offen ? p.lagen.length : 3, y0 = (n + (neu ? 1.35 : 0)) * H + 8, W = 340, bw = 196, d = Math.min(9, (p.dell || 0) * 1.7), m = bw * .5, o = y0 - n * H;
    const tal = (y, k = 1) => `L${bw * .32} ${y}Q${m} ${y + d * 2 * k} ${bw * .68} ${y}`, schrift = (y, t, zahl = '') => `<text x="${bw + 10}" y="${y}" class="lt">${t}${zahl ? ` <tspan class="lz">${zahl}</tspan>` : ''}</text>`, dick = (um) => (um >= 1000 ? `${zahl(Math.round(um / 100) / 10)} mm` : `${um} µm`);
    const lage = (y, h, farbe, extra = '') => `<path d="M8 ${y}${tal(y)}L${bw} ${y}V${y - h}L${bw * .68} ${y - h}Q${m} ${y - h + d * 2} ${bw * .32} ${y - h}H8Z" fill="${farbe}" stroke="${O}" stroke-width=".8" ${extra}/>`;
    let s = `<path d="M8 ${y0}${tal(y0)}L${bw} ${y0}V${y0 + 18}H8Z" fill="${p.plast ? KUNST : p.duro ? DURO : '#8d979b'}" stroke="${O}" stroke-width="1"/>${p.plast || p.duro ? '' : `<path d="M20 ${y0 + 16}l10 -12M60 ${y0 + 16}l10 -12M130 ${y0 + 16}l10 -12M170 ${y0 + 16}l10 -12" stroke="#fff" stroke-width="1" opacity=".3"/>`}${schrift(y0 + 14, p.plast ? 'Kunststoff' : p.duro ? 'Duroplast' : st.key && Aussen.alu(st.key, CARS[j.car]) ? 'Aluminium' : 'Stahlblech')}`;
    if (offen) p.lagen.forEach(([a, um], i) => {
      const y = y0 - i * H, sp = a === 'spachtel', eben = i && p.lagen.slice(0, i + 1).some((l) => l[0] === 'spachtel');
      s += (sp || eben ? `<path d="M8 ${y}${sp ? `L${bw * .32} ${y}Q${m} ${y + 16} ${bw * .68} ${y}` : ''}L${bw} ${y}V${y - H}H8Z" fill="${farbeLage(a, j, p)}" stroke="${O}" stroke-width=".8"/>` : lage(y, H, farbeLage(a, j, p), a === 'klar' ? 'fill-opacity=".75"' : '')) + schrift(y - 3.5, sp && p.harz ? 'Harz mit Glasfaser' : NAME[a], mess ? dick(um) : '');
    });
    else s += lage(y0, 2 * H, '#d3d8d0') + `<path d="M24 ${y0 - 4}l22 -22M54 ${y0 - 4}l22 -22M120 ${y0 - 4}l22 -22M150 ${y0 - 4}l22 -22" stroke="#aeb6ad" stroke-width="1.600"/><text x="${m}" y="${y0 - 8 + d}" class="lt" text-anchor="middle" style="font-size:20px">?</text>` + lage(y0 - 2 * H, H, farbeVon(j, p)) + schrift(o + 11.5, 'Lack') + schrift(y0 - 12, 'noch nicht gesehen');
    if (p.kratz && n) { const t = offen ? [0, .8, Math.max(1.8, n - 1), n][p.kratz] * H : H * .95; s += `<path d="M${m - 7} ${o - 1}L${m} ${o + t}L${m + 7} ${o - 1}Z" fill="#f8f9f4" stroke="${O}" stroke-width="1"/>`; }
    if (p.rost && !offen) s += `<path d="M${m - 30} ${o + .5}q14 -11 30 -7q16 -5 30 7z" fill="${farbeVon(j, p)}" stroke="${O}" stroke-width=".8"/><path d="M${m - 16} ${o}q16 -8 32 0z" fill="${p.weiss ? '#e9ece8' : '#8a4b26'}"/>`;
    else if (p.rost) s += `<path d="M${m - 34} ${y0 + 1}q8 -12 18 -5q8 -9 20 -2q12 -6 26 7${p.rost === 2 ? 'l-8 17h-46z' : 'q-30 8 -64 0z'}" fill="${p.weiss ? '#e9ece8' : '#8a4b26'}" stroke="${p.weiss ? '#8d979b' : '#5a2d14'}"/>`; if (p.loch) s += `<path d="M${m - 14} ${y0 - 1}l6 9l-4 11h26l-6 -9l5 -11z" fill="#f8f9f4" stroke="#6e3b1e"/>`;
    if (p.riss) s += offen ? `<path d="M${m - 40} ${o}l5 14l-6 13l6 12M${m + 8} ${o}l-5 12l7 14l-4 16M${m + 46} ${o}l4 16l-6 12" stroke="#15191b" stroke-width="1.600" fill="none"/>` : `<path d="M${m - 40} ${o}l4 8l-3 7M${m + 8} ${o}l-4 7l4 8M${m + 46} ${o}l3 9l-4 6" stroke="#15191b" stroke-width="1.600" fill="none"/>`; if (p.blatt) s += `<path d="M${m - 30} ${o + 1}q14 -13 30 -11l-4 9zM${m + 24} ${o + 1}q16 -12 34 -8l-8 8z" fill="#f4f6f4" stroke="${O}" stroke-width=".8"/>`;
    if (neu) { const [a, um, q, f] = neu; s += (q > .03 ? lage(o, H * Math.min(1.35, q), a === 'klar' ? '#dfeef2' : f, a === 'klar' ? 'fill-opacity=".75"' : '') : '') + schrift(o - 3.5, NAME[a], mess ? dick(Math.round(um)) : ''); }
    return `<svg class="schnitt" viewBox="0 -4 ${W} ${y0 + 26}">${s}</svg>`;
  }
  /** Was man an dem Teil gerade sieht und spürt */
  function lageText(p) {
    const t = oben(p), a = [], offen = kennt(p), wenn = (x, y) => { if (x) a.push(y); };
    if (p.nass) a.push(`${NAME[p.nass]} trocknet. ${bisText(p)}`); else if (p.neuteil && t === 'ktl' && !p.korn) a.push('Neuteil, nur schwarz grundiert.'); else if (p.neuteil && t === 'plast' && !p.korn) a.push('Neuteil, roher Kunststoff.'); else if (p.neuteil && p.duro && t === 'blech' && !p.korn) a.push('Neuteil, rohes Duroplast.');
    else if (p.flick && !['haft', 'spachtel'].includes(t)) a.push(`${heisst(p, t)} freigelegt${p.korn ? `, geschliffen mit P${p.korn}` : ''}.`); else if (offen) a.push(`Oben liegt ${t === 'spachtel' && p.harz ? 'Harz mit Glasfaser' : heisst(p, t).replace('Blankes', 'blankes').replace('Blanker', 'blanker')}${p.korn ? `, geschliffen mit P${p.korn}` : ''}.`); else if (p.korn) a.push(`Angeschliffen mit P${p.korn}.`);
    if (p.loch) a.push('Durchgerostet.'); else if (p.platte) a.push('Eine dicke schwarze Schicht mit einer Kante rundherum.'); else if (p.rost) a.push(offen ? (p.weiss ? 'Weißes Pulver auf dem Metall.' : 'Rost.') : 'Blasen unter dem Lack.');
    wenn(hagelt(p), hagelt(p) && (p.hagel.length === 1 ? 'Eine kleine Delle.' : `${p.hagel.length} kleine Dellen, rund wie Münzen.`));
    wenn(p.dell > .2, offen || p.korn || p.dell < 4 ? `Beule, etwa ${zahl(p.dell)} mm tief.` : p.scharf ? 'Eine Beule mit Kante.' : 'Eine runde Beule.'); wenn(p.kratz, p.stern ? 'Der Lack ist an zwei Stellen sternförmig gesprungen.' : p.aetz ? 'Matte Flecken mit einem Rand.' : p.wirbel ? 'Tausend feine Kreise rund um jedes Licht.' : p.schramme ? 'Verschrammt.' : 'Kratzer.');
    wenn(p.bruch, 'Ein Riss, und er geht durch die ganze Platte.'); wenn(p.riss, 'Risse im Lack.'); wenn(p.blatt, 'Lack blättert ab.'); wenn(p.gelb, 'Ein gelblicher Fleck.'); wenn(p.kreide, 'Stumpf und kreidig.'); wenn(p.eisen, 'Lauter orange Pünktchen.'); wenn(p.krater, 'Krater.'); wenn(p.nasen, p.nasen === 1 ? 'Ein Läufer.' : `${p.nasen} Läufer.`); wenn(p.staub && !p.nass, 'Staubpickel.'); wenn(p.haut, 'Orangenhaut.');
    wenn(p.riefen, 'Schleifriefen.'); wenn(p.wolken, 'Wolkig.'); wenn(p.rand, 'Rund um die Stelle ein Rand.'); wenn(p.rau, 'Rau.'); wenn(p.rille, 'Der Kratzer zeichnet sich ab.'); wenn(p.nebel, 'Sprühnebel auf den Dichtungen.'); wenn(p.neublech && p.flick, 'Frisch eingeschweißtes Blech.'); wenn(p.wachs, 'Innen gewachst.');
    return a.join(' ') || 'Von außen ist nichts zu sehen.';
  }
  // ---------- Fläche auf der Bühne ----------
  const B = Buehne, lager = new Map(); let da = null; // da = was gerade auf der Bühne liegt
  /** Auftragsnummern beginnen in jedem Spielstand von vorn, darum gehört das Auto zum Namen */
  const fach = (key, j) => `${j.id}|${j.car}|${j.fin}|${key}`;
  const stand = (p) => JSON.stringify({ ...p, nass: 0, bis: 0, suenden: 0, wo: 0 });
  /** Farben der Schichten, Glanz, Beulen und Flecken aus dem Zustand. Nur nötig, wenn das Teil neu auf die Bühne kommt */
  function fuelle(key, j, c) {
    const p = von(key, j), t = oben(p), T = B.T, b = bild(key, j, c), q = Karo.fleck(c, ID[key], p.ort), [cx, cy] = T.ort(q.x, q.y), r = q.r * T.s, z = zufall(`${j.id}|${key}|f`), F = hex(b.farbe), lack = ['klar', 'uni', 'basis'].includes(t), me = metall(soll(j, p)), roh = hex('#8e9492');
    const ecken = Array.from({ length: 16 }, () => .86 + z() * .28), saum = (w) => { const k = ((w / 6.2832 + 1) % 1) * 16, i = k | 0; return ecken[i % 16] * (1 - k + i) + ecken[(i + 1) % 16] * (k - i); }, inseln = Array.from({ length: 9 }, () => [cx + (z() - .5) * r * 6, cy + (z() - .5) * r * 3, r * (.4 + z() * .7), z()]);
    const zonen = !p.flick ? [] : [[.98, FUELLER, .06], [.8, KTL, .06], ...(t === 'fueller' ? [[.72, FUELLER, .06]] : [[.66, t === 'haft' ? mix(KUNST, '#8fa3a8', .4) : p.plast ? KUNST : BLECH, p.plast ? .08 : .4]]), ...(t === 'spachtel' ? [[.84, SPACHTEL, .05]] : [])].map(([w, f, g]) => [w, hex(f), g]);
    const glanz = t === 'basis' ? (me ? .16 : .06) : b.matt ? .06 : t === 'ktl' ? .42 : t === 'plast' ? .16 : .96, haut = t === 'spachtel' ? 0 : p.haut ? .8 : t === 'plast' && !p.korn ? .3 : b.matt ? (p.korn ? -.5 : -.2) : .05, gelb = hex('#c9a227'), kalk = [243, 236, 226], grau = hex(FUELLER);
    B.bereich(); B.male((i, a) => {
      const x = (i % T.nx + .5) * B.Z - cx, y = ((i / T.nx | 0) + .5) * B.Z - cy, d = Math.hypot(x / 1.15, y / .88) / r / saum(Math.atan2(y, x)), zu = (f, m) => { for (let k = 0; k < 3; k++) a[k] += (f[k] - a[k]) * m; };
      a[0] = F[0]; a[1] = F[1]; a[2] = F[2]; a[3] = glanz; a[5] = haut; if (t === 'basis') zu(roh, .15); let v = 0; if (p.kreide || p.wolken || p.duenn) for (const [ix, iy, ir, iq] of inseln) { const w = 1 - Math.hypot(x + cx - ix, (y + cy - iy) * 1.3) / ir; if (w > 0) v += Math.min(1, w * 2) * (iq > .5 ? 1 : -1); }
      if (p.kreide) { zu(kalk, .4 + enge(v, -1, 1) * .12); a[3] = .16; a[5] = -.2; } if (p.wolken) a[4] = enge(v, -1, 1) * .13; if (p.duenn && v > .5) zu(grau, .28); if (p.gelb && d < 1) zu(gelb, .44 * (1 - d * d * .6));
      for (const [w, f, g] of zonen) { const m = enge((w - d) / .05, 0, 1); if (m > 0) { zu(f, m); a[3] += (g - a[3]) * m; a[5] += ((f === zonen[zonen.length - 1][1] && t === 'spachtel' && !p.korn ? .55 : -.6) - a[5]) * m; } }
    });
    B.F.h.fill(0); if (p.dell > .2) LackSpiel.delle({ ...q }, p.dell, p.scharf); if (hagelt(p)) Blech.praegen(dellen(key, j), p.hagel); if (hagelt(p) || !(p.dell > .2)) B.steigung(); da.rand = 0; B.st.met = me ? 1 : 0; B.st.farbe = hex(farbeVon(j, p)).map((v) => v / 255); if (!lack && !p.flick) B.st.met = 0;
  }
  const enge = Griff.enge;
  /** Was zusätzlich auf der Fläche liegt: Kratzer und Rost, Papier und Anbauteile, Läufer und Staub, Riefen und Ränder */
  function details(key, j, c) {
    const p = von(key, j), T = B.T, id = ID[key], q = Karo.fleck(c, id, p.ort), z = zufall(`${j.id}|${key}|s`), F = B.F, S = B.st, n = [], wo = p.wo || [], [cx, cy] = T.ort(q.x, q.y), r = q.r * T.s, innen = (x, y) => T.drin[Math.floor(y / B.Z) * T.nx + Math.floor(x / B.Z)];
    B.schicht('schaden', bild(key, j, c).fein, () => { for (let i = 0; i < T.N; i++) F.ge[i * 4 + 3] = 1; B.bereich(); B.bild(); }); B.schicht('anbau', anbau(key, j, c, p.kleb ? 99 : 0), B.bild); if (!p.kleb) F.un.fill(0); S.unNeu = true;
    const streu = (k, w, h, b) => { for (let i = 0, v = 0; i < k && v < 60; v++) { const x = cx + (z() - .5) * r * w, y = cy + (z() - .5) * r * h; if (!innen(x, y)) continue; n.push([x, y, 0, b(z())]); i++; } };
    if (p.nasen) for (let i = 0; i < Math.min(9, p.nasen); i++) { const w = wo[i]; if (w) { const [x, y] = T.ort(w[0], w[1]); n.push([x, y, w[2] * T.s, 3.8]); } else n.push([cx + (z() - .5) * r * 3.4, cy + (z() - .6) * r, 18 + z() * 18, 3.4]); }
    if (p.staub && !p.nass) streu(Math.min(9, p.staub * 3), 5, 2.6, (v) => 1.5 + v * .8); if (p.krater) streu(14, 5, 2.4, (v) => -(2.2 + v * 1.6)); S.nasen = n; S.haut = [p.rau ? .8 : 0, p.riefen ? .7 : 0];
    if (p.rand && !da.rand) { da.rand = 1; for (let i = 0; i < T.N; i++) if (T.drin[i]) { const d = Math.hypot(((i % T.nx + .5) * B.Z - cx) / 1.15, (((i / T.nx | 0) + .5) * B.Z - cy) / .88) / r; F.h[i] += .16 * Math.exp(-(((d - .98) / .07) ** 2)); } B.steigung(); }
    S.met = metall(soll(j, p)) && (['klar', 'uni', 'basis'].includes(oben(p)) || p.flick) ? 1 : 0; S.farbe = hex(farbeVon(j, p)).map((v) => v / 255); B.bereich(); B.bild();
  }
  /** Schwarze Kunststoffteile, Griff und Öffnungen, darüber die ersten n Bahnen Papier und Band */
  const anbau = (key, j, c, n) => Karo.beiwerk(c, ID[key], j) + Karo.masken(c, ID[key], j).slice(0, n).map((q) => `${q.papier ? `<path d="${q.papier}" fill="#d3bd92" stroke="#8f7c55" stroke-width=".5"/>` : ''}<path d="${q.pfad}" fill="none" stroke="#a88422" stroke-opacity=".5" stroke-width="3.900" stroke-linejoin="round" stroke-linecap="square"/><path d="${q.pfad}" fill="none" stroke="#ead07a" stroke-width="3.200" stroke-linejoin="round" stroke-linecap="square"/>`).join('');
  /** Teil auf die Bühne legen. weiter = das Handspiel hat die Fläche schon verändert, nur die Einzelheiten nachziehen */
  function auflegen(key, j, c, weiter) {
    const p = von(key, j), k = fach(key, j), ab = j.raus.includes(key), s = stand(p), neu = !da || da.k !== k || da.H !== B.H || da.ab !== ab;
    if (neu) {
      B.teil(c, ID[key], { auto: !ab, farbe: j.farbe }); const alt = lager.get(k); da = { k, H: B.H, ab, s }; if (alt && alt.s === s && alt.H === B.H) { B.st.F = alt.F; da.rand = alt.rand; B.allesHoch(); B.bereich(); } else fuelle(key, j, c); details(key, j, c);
    } else if (da.s !== s) { if (!weiter) fuelle(key, j, c); details(key, j, c); }
    da.s = s; lager.delete(k); lager.set(k, { F: B.F, s, H: B.H, rand: da.rand }); if (lager.size > 4) lager.delete(lager.keys().next().value);
  }

  // ---------- Bildschirm: oben die Bühne, darunter die Schublade oder das Handspiel ----------
  /** Platz der Handspiele: läuft auf der Bühne statt in einem Fenster */
  const PLATZ = {
    spiel(o) {
      PLATZ.zu(); st.spiel = true; $('#lack').classList.add('dran'); $('#lt').textContent = o.titel; $('#lu').textContent = `${name(st.key, G().jobs[UI.st.job])}, ${CARS[G().jobs[UI.st.job].car].name}`; $('#lhand').hidden = true;
      const e = o.leinwand ? document.createElement('canvas') : document.createElementNS('http://www.w3.org/2000/svg', 'svg'); if (!o.leinwand) { e.setAttribute('viewBox', o.vb); e.innerHTML = o.bild; } e.id = 'gs'; e.setAttribute('class', 'lspiel griff'); $('#lb').append(e);
      $('#lp').innerHTML = `<p class="gt leise" id="gt">${o.text}</p>${o.unten}${o.kenn ? `<div class="reihe">${o.kenn}</div>` : ''}${o.art === 'beilack' ? '' : '<div class="schicht" id="lsch"></div>'}`; $('#lp').scrollTop = 0; PLATZ.lage();
    },
    /** Schnitt unter den Knöpfen, beim Spritzen wächst die neue Schicht mit */
    lage(...neu) { const e = $('#lsch'), j = G().jobs[UI.st.job]; if (e) e.innerHTML = schnitt(von(st.key, j), j, neu.length ? neu : null); },
    zu() { st.spiel = false; const e = $('#gs'); if (e && e.closest('#lb')) e.remove(); PLATZ.marke(''); PLATZ.fort(0); $('#lack').classList.remove('dran'); },
    marke(t) { const e = $('#lm'); if (e.textContent !== t) { e.textContent = t; e.hidden = !t; } },
    fort(q, rot) { const e = $('#lf'); e.style.transform = `scaleX(${enge(q, 0, 1).toFixed(3)})`; e.className = rot ? 'rot' : ''; },
  };
  function aufbau() {
    const e = $('#lack'); e.hidden = false; e.innerHTML = `<div class="blattkopf lkopf"><button class="zu" data-a="lackzu" aria-label="Zurück">${UI.ic('zu')}</button><div class="titel"><div><h2 id="lt"></h2><small id="lu"></small></div><div class="zahl" style="text-align:right" id="lz"></div></div></div><div class="lbuehne" id="lb"><span class="lmarke" id="lm" hidden></span><span class="lhand" id="lhand" hidden>Mit dem Finger leuchten</span></div><div class="lfort"><i id="lf"></i></div><div class="lpult" id="lp"></div>`;
    B.einbau($('#lb')); const L = B.st.licht, b = $('#lb'), hin = (ev) => { const r = b.getBoundingClientRect(); L.x = (ev.clientX - r.left) / r.width * B.W; L.y = (ev.clientY - r.top) / r.height * B.H - 34; B.bild(); }; let id = null;
    // Handlampe: Finger aufs Teil legen und ziehen. Im Streiflicht sieht man, was sonst keiner sieht
    b.addEventListener('pointerdown', (ev) => { if (st.spiel || id !== null) return; ev.preventDefault(); id = ev.pointerId; try { b.setPointerCapture(id); } catch (x) { /* egal */ } L.soll = 1; hin(ev); G().lampe = (G().lampe || 0) + 1; $('#lhand').hidden = true; });
    b.addEventListener('pointermove', (ev) => { if (ev.pointerId === id) hin(ev); }); const weg = (ev) => { if (ev.pointerId !== id) return; id = null; L.soll = 0; B.bild(); }; b.addEventListener('pointerup', weg); b.addEventListener('pointercancel', weg);
  }
  window.addEventListener('resize', () => { if (!st.key || st.spiel || $('#lack').hidden) return; clearTimeout(st.uhr); st.uhr = setTimeout(() => { if (!st.key || st.spiel) return; B.einbau($('#lb')); platz(); }, 160); });
  const abSpiel = () => { platz(); };
  function platz(weiter) {
    const e = $('#lack'), j = G().jobs[UI.st.job], key = st.key; if (!j || !key) { e.hidden = true; return; } const c = CARS[j.car], p = trocknen(von(key, j)); alleBuchen(j); if (e.hidden || !$('#lb')) { aufbau(); da = null; }
    const knopf = (s) => `<button class="handgriff" data-a="lack" data-s="${s}"><svg viewBox="0 0 24 24">${BILD[s](soll(j, p))}</svg>${SCHRITT[s].name}</button>`; auflegen(key, j, c, weiter);
    $('#lt').textContent = name(key, j); $('#lu').textContent = `${da.ab ? 'Am Lackierbock' : Karo.fest(key) ? 'Am Auto' : 'Noch am Auto'}, ${c.name}`; $('#lz').innerHTML = `${S.uhr(G().zeit)}<small>${Math.round(G().geld).toLocaleString('de-DE')} €</small>`; $('#lhand').hidden = (G().lampe || 0) > 2;
    $('#lp').innerHTML = `<div class="schicht">${schnitt(p, j)}</div><p class="lage"><b>${lageText(p)}</b>${p.sauber ? ' <span class="hat">Entfettet.</span>' : ''}</p>${st.papier ? `<div class="papier">${Object.keys(KORN).map((k) => `<button class="bogen" data-a="lack" data-s="schleif" data-k="${k}"><i style="--k:${k}"></i>P${k}<small>${KORN[k]}</small></button>`).join('')}</div><button class="knopf hell" data-a="lackzu">Papier zurücklegen</button>` : `${st.text ? `<p class="kommentar ${st.weg ? 'nein' : ''}">${st.text}</p>` : ''}<div class="arbeit">${REIHE.filter((s) => s !== (p.plast ? 'wachs' : 'haft')).map(knopf).join('')}</div>`}`;
  }
  function oeffnen(key) { st.key = key; st.text = ''; st.weg = false; st.papier = false; platz(); }
  function zu() { if (st.spiel) return Griff.abbruch(); if (st.papier) { st.papier = false; return platz(); } st.key = null; $('#lack').hidden = true; UI.alles(); }

  function schritt(s, k) {
    const j = G().jobs[UI.st.job], key = st.key, c = CARS[j.car], p = von(key, j), A = SCHRITT[s], id = ID[key]; if (st.spiel || !UI.wach()) return; st.papier = false;
    const sag = (t, weiter, schlecht) => { st.weg = schlecht; st.text = t; platz(weiter); }, weg = (t) => { Ton.nein(); st.weg = true; st.text = t; platz(); }; let sch = null;
    if (s === 'schleif') { if (!k) { st.papier = true; return platz(); } sch = schliff(key, j, k); if (sch.nein) return weg(sch.nein); } else { const n = nein(s, key, j); if (n) return weg(n); }
    // Aluminium verträgt kein Papier, das schon auf Stahl gelaufen ist: Der Eisenstaub drückt sich ins Blech und fängt unter dem Lack zu blühen an
    if (sch && /grob|kurz/.test(sch.art) && Aussen.alu(key, c) && st.bogen !== key) return UI.frage('<h2>Welches Papier?</h2><p>Auf der Werkbank liegt ein halb verbrauchter Bogen vom letzten Auto, einem Golf mit Rost am Kotflügel.</p>', [['Frischer Bogen<small>aus der Packung</small>', () => { st.bogen = key; if (sch.art === 'grob') p.suenden = p.suenden.filter((x) => x !== 'eisen'); schritt(s, k); }], ['Der angefangene<small>spart einen Bogen</small>', () => { st.bogen = key; if (!p.suenden.includes('eisen')) p.suenden.push('eisen'); schritt(s, k); }, 'hell']]);
    st.bogen = null; if (s === 'trocken') return UI.frage(`<h2>Trocknen</h2><p>${NAME[p.nass]}. An der Luft: ${bisText(p).toLowerCase()} Du kannst inzwischen etwas anderes machen.</p>`, [['Kabine heizen, 60 °C<small>40 min</small>', () => UI.mitWerkzeug('kabine', () => { if (S.arbeite(40, j)) sag(tu('trocken', key, j), 1); }, platz)], ['An der Luft lassen', null, 'hell']]);
    const z = bild(key, j, c), fl = Karo.fleck(c, id, p.ort), o = { key, j, c, id, z, fleck: fl, ab: abSpiel, platz: PLATZ, anbau: (n) => B.schicht('anbau', anbau(key, j, c, n), B.bild), maske: p.kleb, farbe: z.farbe, metall: metall(soll(j, p)) };
    // Schäden, die feines Papier und Politur überstehen, bleiben auch im Handspiel sichtbar
    const tiefer = p.kratz > 1 || p.dell > .2 || hagelt(p) || p.platte || p.rost || p.riss || p.bruch || p.blatt || p.gelb, blech = p.plast ? KUNST : p.duro ? DURO : BLECH;
    const tempo = (f) => (f >= 2 ? 1.25 : f ? 1 : .85), fertig = (f, e) => { if (!S.arbeite((s === 'schleif' && S.hat('exzenter') ? .65 : 1) * (A.min + (s === 'beule' && id === 'dach' ? 25 : 0) + (s === 'beule' && hagelt(p) ? 7 * p.hagel.length : 0)) * tempo(f), j)) { da = null; lager.delete(fach(key, j)); return platz(); } if (!f) j.sauber = (j.sauber || 0) + 1; const pannen = () => ['krater', 'nebel', 'wolken', 'nasen', 'durch'].filter((q) => von(key, j)[q]).length, vorher = pannen(), x = tu(s, key, j, f, { ...sch, korn: k, ...e }); UI.kopf(); sag(x, !(sch && sch.art === 'kurz') && s !== 'bei', f > 1 || pannen() > vorher); };
    const misch = (art, farbe) => (weiter) => LackSpiel.mischen({ ...o, art, farbe }, (f, rate) => weiter(f, rate));
    const los = {
      knete: () => LackSpiel.kneten({ ...o, eisen: p.eisen }, fertig), fett: () => LackSpiel.entfetten(o, fertig), wachs: () => Blech.wachs({ ...o, titel: 'Hohlraumwachs einsprühen' }, fertig), beule: () => (hagelt(p) ? Blech.hagel({ ...o, dellen: dellen(key, j), offen: p.hagel }, fertig) : LackSpiel.beule({ ...o, tief: p.dell, ...(id === 'dach' && { text: 'Den Dachhimmel hast du ein Stück abgesenkt. Wo sich die Streifen biegen, ist das Blech krumm. Von innen drücken hebt, von außen klopfen senkt.' }) }, fertig)), polier: () => LackSpiel.polieren({ ...o, kreide: p.kreide, farbe: farbeVon(j, p), nimmt: !tiefer }, fertig),
      spachtel: () => LackSpiel.spachteln(o, fertig), kleb: () => LackSpiel.kleben(o, fertig), haft: () => LackSpiel.entfetten({ ...o, spiel: 'haft', titel: 'Haftvermittler auftragen', text: 'Nur ein Hauch, überall gleich. Er soll den Kunststoff benetzen, nicht zudecken.', ton: '#8fa3a8', gut: 'Gleichmäßig feucht. Zehn Minuten ablüften.' }, fertig),
      ton: () => LackSpiel.farbton({ ...o, farbe: soll(j, p), tageslicht: (weiter) => { if (S.hat('tageslicht')) return weiter(); if (G().zeit > 540 && G().zeit < 960) { UI.meld('Du gehst mit dem Fächer vors Tor. Kostet zehn Minuten.'); S.arbeite(10, j); return weiter(); } UI.meld('Draußen ist es zu dunkel. Dafür gibt es die Tageslichtlampe im Ausbau, oder du wartest bis zum Tag.', 'warn'); } }, fertig),
      fueller: () => misch('fueller')((f, rate) => LackSpiel.spritzen({ ...o, art: 'fueller', farbe: null, rate }, (g, e) => fertig(Math.min(3, f + g), e))),
      basis: () => misch('basis', farbTon(j, p))((f, rate) => LackSpiel.spritzen({ ...o, art: 'basis', farbe: farbTon(j, p), rate }, (g, e) => fertig(Math.min(3, f + g), e))),
      klar: () => misch('klar')((f, rate) => LackSpiel.spritzen({ ...o, art: 'klar', farbe: farbeVon(j, p), rate }, (g, e) => fertig(Math.min(3, f + g), e))),
      // Beilackieren läuft auf dem angeschliffenen Nachbarteil
      bei: () => { const [nid, seite] = nachbar(key, c), g = hex(mix(j.farbe, '#d6dad6', .2)); B.teil(c, nid, { auto: true, farbe: j.farbe }); da = null; B.male((i, a) => { a[0] = g[0]; a[1] = g[1]; a[2] = g[2]; a[3] = .06; a[5] = -.5; }); B.st.met = 1; B.st.farbe = hex(j.farbe).map((v) => v / 255); LackSpiel.spritzen({ ...o, id: nid, art: 'beilack', seite, farbe: farbeVon(j, { ton: 0 }), maske: false }, fertig); },
      schleif: () => { if (sch.art === 'kurz') return fertig(0, {}); const lagen = [z.matt ? z.farbe : mix(z.farbe, '#d6dad6', .2), farbeVon(j, p), '#c2c8c4', FUELLER]; LackSpiel.schleifen({ ...o, nimmt: /grob|matt/.test(sch.art) && (sch.art === 'grob' ? sch.tief || !(p.rost || p.riss || p.gelb) : !tiefer), art: sch.art, korn: `P${k}`, durch: sch.art === 'fein' ? blech : FUELLER, blank: sch.tief && !p.plast, schichten: sch.tief ? [...lagen, ...(p.plast ? [KUNST] : p.duro ? [DURO] : [KTL, BLECH])] : lagen, text: sch.art === 'grob' && !sch.tief ? 'Kreis über der Stelle, bis die Ränder weich auslaufen und der Füller darunter grau herauskommt.' : sch.art === 'grob' && p.plast ? 'Kreis über den Schrammen, bis alles glatt und der Kunststoff blank ist.' : undefined }, fertig); },
    }[s];
    // Die Farbe wird für dieses Auto einmal gemischt und reicht für alle Teile in diesem Ton
    if (s === 'ton') return UI.frage(`<h2>Farbe mischen</h2><p>Der Farbcode steht auf dem Aufkleber. Das Mischgerät beim Lackhändler kennt dazu mehrere Nuancen, und du suchst die richtige aus.</p>`, [['Fächer holen und Farbe mischen<small>42 €</small>', () => { if (G().geld < 42 - 1500) return weg('Dafür reicht das Geld nicht.'); G().geld -= 42; j.lackmat = (j.lackmat || 0) + 42; j.kosten += 42; Ton.kasse(); los(); }], ['Zurück', null, 'hell']]);
    UI.mitWerkzeug(A.tool, () => UI.mitStoff(A.stoff, () => { if (A.stoff) j.lackmat = (j.lackmat || 0) + STOFFE[A.stoff].preis / STOFFE[A.stoff].gebinde; los(); }, platz), platz);
  }
  const farbTon = (j, p) => farbeVon(j, { eigen: p.eigen, ton: j[becher(p)] === 2 ? 2 : 0 });

  window.Lack = {
    von, bild, anders, neuteil, neublech, geharzt, harzNein, blechNein, dellen, nass, oben, summe, nein, schliff, tu, gut, maengel, roh, messung, kontrolle, folgen, metall, hell, bisText, inMin, SCHRITT, KORN, oeffnen, zu, platz, st, alleBuchen, trocknen,
    A: { lack: (d) => schritt(d.s, d.k && +d.k), lackzu: zu, lackplatz: (d) => oeffnen(d.k) },
  };
})();
