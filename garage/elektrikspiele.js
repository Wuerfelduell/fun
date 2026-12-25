/* Elektrik-Handspiele: Lichtrunde ums Auto, Prüflampe, Ruhestrom, Sicherung stecken, Lampe in die Bajonettfassung, Kabel flicken.
   Die ersten drei sind Prüfungen. Was man dabei nicht anschaut, steht danach auch nicht im Ergebnis: o.erg ist der Text dafür, o.extra kostet Minuten. */
(() => {
  const { enge, brumm, takt, finger, kreisen, rahmen, schluss, vorbei, sag, tx, taste, reihe, balken, fort, at, drehe, grundbild } = Griff, { box, disc, P, L } = Zeichne, { mix } = CarArt, E = Elektrik;
  const $ = (q) => document.querySelector(q), O = '#23282b', rnd = (a, b) => a + Math.random() * (b - a), wurf = (a) => a.map((x) => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map((x) => x[1]);

  // ---------- Einmal ums Auto: vorn und hinten gleichzeitig im Blick, wie mit einem Helfer am Lenkrad ----------
  /** Auto von vorn oder hinten, 130 breit. Von vorn gesehen ist links am Auto rechts im Bild. */
  function gesicht(c, j, hinten) {
    const h = E.HOCH.test(c.id), f = mix(j.farbe || '#8d9aa3', '#0c1418', .45), dk = mix(f, '#05080a', .5), t = h ? 22 : 44, d = c.jeep || c.reserve ? 30 : 20, lampe = (id, x, y, w, hh, col, r = 4) => `<g data-l="${id}" data-c="${col}"><ellipse cx="${x + w / 2}" cy="${y + hh / 2}" rx="${w * 1.7 + 10}" ry="${hh * 1.6 + 11}" fill="url(#sch${col.slice(1)})" opacity="0"/><rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="${r}" fill="${mix(col, '#101417', .74)}" stroke="#0d1113" stroke-width="1.400"/></g>`;
    let s = `<rect x="12" y="150" width="20" height="26" rx="5" fill="#0d1113"/><rect x="98" y="150" width="20" height="26" rx="5" fill="#0d1113"/><path d="M${d} ${t}H${130 - d}Q${134 - d} ${t} ${137 - d} ${t + 9}L122 88Q128 92 128 106V152Q128 162 118 162H12Q2 162 2 152V106Q2 92 8 88L${d - 7} ${t + 9}Q${d - 4} ${t} ${d} ${t}Z" fill="${f}" stroke="#0d1113" stroke-width="2"/><path d="M${d + 6} ${t + 8}H${124 - d}L113 86H17Z" fill="#1d2a30" stroke="#0d1113" stroke-width="1.500"/><path d="M4 128H126" stroke="${dk}" stroke-width="3"/>`;
    const r = E.RUND.test(c.id) ? 12 : 4;
    if (!hinten) { s += `<rect x="38" y="100" width="54" height="16" rx="5" fill="${dk}"/>` + lampe('ar', 9, 98, 22, 22, '#fff3c4', r) + lampe('al', 99, 98, 22, 22, '#fff3c4', r) + lampe('vr', 9, 122, 15, 8, '#ff9d22') + lampe('vl', 106, 122, 15, 8, '#ff9d22') + `<rect x="44" y="138" width="42" height="12" rx="2" fill="#7f8988"/><g data-l="cp" data-c="#7fd6ff"><ellipse cx="88" cy="80" rx="24" ry="10" fill="url(#sch7fd6ff)" opacity="0"/><rect width="0" height="0"/></g>`; return s; }
    // Hinten: Brems- und Rücklicht teilen sich eine Lampe, darum liegen sie übereinander
    const seite = (x, a) => (h ? [['s', 94], ['k', 108], ['u', 122]].map(([k, y]) => (k === 's' ? lampe(`s${a}`, x, 88, 15, 18, '#ff2f22', r) : lampe(k + a, x, y, 15, 12, k === 'k' ? '#ff9d22' : '#f4fbff'))).join('') : lampe(`s${a}`, x, 98, 26, 13, '#ff2f22', r) + lampe(`k${a}`, x, 113, 12, 10, '#ff9d22') + lampe(`u${a}`, x + 14, 113, 12, 10, '#f4fbff'));
    s += seite(h ? 6 : 6, 'l') + seite(h ? 109 : 98, 'r') + (h ? '' : `<path d="M34 96H96" stroke="${dk}" stroke-width="3"/>`) + (E.drittes(c) ? lampe('d3', 50, t + 10, 30, 4, '#ff2f22', 2) : '') + `<rect x="42" y="${h ? 134 : 130}" width="46" height="13" rx="2" fill="#7f8988"/>` + lampe('kz', 56, h ? 129 : 125, 18, 3, '#fff6d6', 1) + (schlicht(c) ? '' : lampe('nl', 14, 142, 16, 7, '#ff2f22', 2));
    return s;
  }
  function lichtrunde(o) {
    const an = {}, seh = new Set(), dauer = {}, T = E.schalter(o.c); let ph = 0, war = false;
    const svg = rahmen('lichtrunde', { text: 'Ein Helfer schaltet, du schaust vorn und hinten. Was du nicht einschaltest, hast du nicht geprüft.', ...o }, `<defs>${['fff3c4', 'ff9d22', '7fd6ff', 'ff2f22', 'f4fbff', 'fff6d6'].map((f) => `<radialGradient id="sch${f}"><stop offset="0" stop-color="#${f}"/><stop offset=".45" stop-color="#${f}" stop-opacity=".45"/><stop offset="1" stop-color="#${f}" stop-opacity="0"/></radialGradient>`).join('')}</defs><rect width="300" height="220" fill="#141c20"/><path d="M0 172H300V220H0Z" fill="#22292b"/><g id="lv" transform="translate(12 12)">${gesicht(o.c, o.j, 0)}</g><g id="lh" transform="translate(158 12)">${gesicht(o.c, o.j, 1)}</g>` + tx(77, 206, 'von vorn', 16, '#aebbb6') + tx(223, 206, 'von hinten', 16, '#aebbb6') + tx(24, 206, 'R', 15, '#6f7d79') + tx(130, 206, 'L', 15, '#6f7d79') + tx(170, 206, 'L', 15, '#6f7d79') + tx(276, 206, 'R', 15, '#6f7d79'), `<div class="schalter7">${T.map((s) => `<button class="knopf hell" data-s="${s}" aria-pressed="false">${E.SCHALTER[s][0]}</button>`).join('')}</div>` + reihe(taste('Fertig geschaut')), '0 8 300 208');
    const lm = [...svg.querySelectorAll('[data-l]')].map((g) => [g.dataset.l, g.dataset.c, ...g.children]);
    document.querySelectorAll('[data-s]').forEach((b) => { b.onclick = () => { const s = b.dataset.s; an[s] = an[s] ? 0 : 1; if (an[s] && /links|rechts|warn/.test(s)) ['links', 'rechts', 'warn'].filter((x) => x !== s).forEach((x) => { an[x] = 0; }); Ton.klick(); ph = 0; document.querySelectorAll('[data-s]').forEach((e) => { const a = !!an[e.dataset.s]; e.classList.toggle('gelb', a); e.setAttribute('aria-pressed', a); }); }; });
    takt(svg, (dt) => {
      if (vorbei()) return false; const z = E.lichter(o.j, an); ph += dt * z.takt; const hell = ph % 1 < .52, blink = an.links || an.rechts || an.warn;
      if (blink && (z.vl || z.vr || z.kl || z.kr) && hell !== war) Ton.raste(); war = hell;
      lm.forEach(([l, col, schein, glas]) => { let v = l[0] === 's' ? Math.max(z[l], z[`b${l[1]}`]) : z[l]; if (blink && !hell && (/^[vk][lr]$/.test(l) || v <= .13)) v = 0; schein.setAttribute('opacity', Math.min(1, v * .95).toFixed(2)); glas.setAttribute('fill', mix(mix(col, '#101417', .74), mix(col, '#ffffff', v > .8 ? .35 : .08), Math.min(1, v * 1.35))); });
      T.forEach((s) => { if (an[s]) { dauer[s] = (dauer[s] || 0) + dt; if (dauer[s] > .9) seh.add(s); } }); return true;
    });
    $('#gk').onclick = () => { if (!seh.size) { Ton.nein(); return sag('Du hast noch nichts eingeschaltet.', 'rot'); } o.erg = E.bericht(o.j, T.filter((s) => seh.has(s))); if (seh.size < T.length) o.erg += ` Nicht angeschaut: ${T.filter((s) => !seh.has(s)).map((s) => E.SCHALTER[s][0]).join(', ')}.`; schluss(0, 'Notiert.'); };
  }

  // ---------- Prüflampe über beide Kontakte jeder Sicherung ziehen ----------
  function pruefspitze(o) {
    const da = E.gesteckt(o.c, o.j), tot = E.durch(o.j), pk = da.flatMap((p) => [-8, 8].map((d, i) => ({ id: p.id, i, x: p.stab ? p.x : p.quer ? p.x + 15.5 : p.x + d, y: p.stab ? p.y - 4 + (i ? 36 : -36) : p.quer ? p.y + d : p.y - 15.5, v: !(p.id === tot && i) && E.kontakt(o.j, p.id) !== 'leer' && !(E.kontakt(o.j, p.id) === 'gruen' && i), z: 0 }))), VER = 52; let n = 0;
    const svg = rahmen('pruefspitze', { text: 'Zündung an, Klemme an Masse. Zieh die Spitze über die beiden Metallpunkte jeder Sicherung. Die Lampe muss auf beiden Seiten leuchten.', ...o }, `<g transform="translate(0 4)">${E.voll(o.c, o.j)}</g><g id="pp"></g><g id="ps" transform="translate(180 250)"><path d="M0 0L6 26" stroke="url(#mStahl)" stroke-width="4.500" stroke-linecap="round"/><path d="M0 0L6 26" stroke="${O}" stroke-width="1"/><g transform="translate(6 26) rotate(-13)"><rect x="-9" y="0" width="18" height="62" rx="7" fill="#f2b632" stroke="${O}" stroke-width="1.600"/><rect id="pl" x="-5" y="8" width="10" height="24" rx="5" fill="#4a4638" stroke="${O}" stroke-width="1.200"/></g><circle id="pg" cx="10" cy="46" r="26" fill="#ffe27a" opacity="0"/></g>` + balken, reihe(taste('Reicht so', 'gk', 'hell')), '0 0 360 356');
    const mal = () => { $('#pp').innerHTML = pk.filter((q) => q.z).map((q) => `<circle cx="${q.x}" cy="${q.y + 4}" r="5" fill="${q.v ? '#ffe27a' : '#15191b'}" stroke="${q.v ? O : '#ff5a47'}" stroke-width="${q.v ? 1.2 : 3}"/>`).join(''); };
    const licht = (v) => { at('#pl', { fill: v ? '#fff3b0' : '#4a4638' }); at('#pg', { opacity: v ? .45 : 0 }); };
    const fertig = () => { const g = da.map((p) => p.id).filter((id) => pk.every((q) => q.id !== id || q.z)); if (!g.length) { Ton.nein(); return sag('Noch keine Sicherung auf beiden Seiten geprüft.', 'rot'); } o.erg = E.sicherungstext(o.j, g); schluss(g.length < da.length ? 1 : 0, g.length < da.length ? `${g.length} von ${da.length} geprüft.` : 'Alle geprüft.'); };
    const spitze = (p) => { if (vorbei()) return; const x = p[0], y = p[1] - VER; drehe('#ps', `translate(${x} ${y})`); const q = pk.find((k) => Math.hypot(k.x - x, k.y + 4 - y) < 9); licht(q && q.v); if (!q || q.z) return; q.z = 1; n++; if (q.v) Ton.raste(); else { Ton.nein(); brumm(40); sag('Da bleibt die Lampe dunkel.', 'rot'); } mal(); fort(n / pk.length); if (n === pk.length) setTimeout(() => { if (!vorbei()) fertig(); }, 450); };
    finger(svg, { ab: spitze, zug: spitze, auf: () => licht(0) }); $('#gk').onclick = fertig;
  }

  // ---------- Ruhestrom: ziehen und auf die Anzeige schauen ----------
  function ruhe(o) {
    const c = o.c, j = o.j, ro = E.relaisort(c), pl = [...E.gesteckt(c, j).map((p) => ({ id: p.id, x: p.x, y: p.y, r: p.stab ? 12 : 24 })), ...E.RELAIS.filter((r) => r[4](c) && !j.raus.includes(`sich.${r[0]}`)).map((r) => ({ id: r[0], x: ro[r[0]][0], y: ro[r[0]][1], r: 32 }))], offen = new Set(), alle = new Set(); let v = E.ruhestrom(j), z = 0;
    const svg = rahmen('ruhe', { text: 'Das Auto schläft, das Messgerät hängt zwischen Batterie und Kabel. Tipp Sicherungen und Relais an, um sie zu ziehen. Jedes Ziehen kostet eine Minute.', ...o }, `<g id="rk">${E.voll(c, j)}</g><g id="rx"></g>` + box(70, 306, 220, 50, 9, '#24312b') + `<text id="rz" x="270" y="342" text-anchor="end" font-size="36" font-weight="700" font-family="Barlow Condensed" fill="#9dff8a"></text>` + tx(84, 338, 'Ruhestrom', 18, '#aebbb6', 'start'), reihe(taste('Fertig gemessen')), '0 0 360 362');
    const zeig = () => { $('#rz').textContent = `${Math.round(v)} mA`; }, mal = () => { $('#rx').innerHTML = pl.filter((p) => offen.has(p.id)).map((p) => `<circle cx="${p.x}" cy="${p.y}" r="${p.r}" fill="#14181a" opacity=".82"/><circle cx="${p.x}" cy="${p.y}" r="${p.r}" fill="none" stroke="#f2b632" stroke-width="3" stroke-dasharray="6 5"/>` + (p.r < 20 ? '' : tx(p.x, p.y + 5, 'raus', 15, '#f2b632'))).join(''); }; zeig();
    svg.addEventListener('pointerdown', (e) => { if (vorbei()) return; e.preventDefault(); const m = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()), p = pl.map((q) => [Math.hypot(q.x - m.x, q.y - m.y), q]).sort((a, b) => a[0] - b[0])[0]; if (!p || p[0] > 34) return; const id = p[1].id; if (offen.has(id)) offen.delete(id); else { offen.add(id); alle.add(id); o.extra = (o.extra || 0) + 1; } Ton.plopp(); brumm(12); mal(); });
    takt(svg, (dt) => { if (vorbei()) return false; const ziel = E.ruhestrom(j, [...offen]); v += (ziel - v) * Math.min(1, dt * 5); if ((z += dt) > .28) { z = 0; v += rnd(-1.2, 1.2); zeig(); } return true; });
    $('#gk').onclick = () => { o.erg = E.ruhetext(j, [...alle]); schluss(0, 'Notiert. Alles wieder gesteckt.'); };
  }

  // ---------- Neue Sicherung: nach Farbe greifen, gerade hineindrücken ----------
  /** o.soll = Stärke laut Plan. Die gewählte steht danach in o.ampere. */
  function sortiment(o) {
    const A = E.staerken(o.c), stab = E.stil(o.c) === 'staebchen'; let f = 0;
    const svg = rahmen('sortiment', { titel: 'Sicherung aus dem Sortiment', text: '', ...o }, '<g id="sg"></g>', '<div id="su"></div>');
    const wahl = () => {
      sag(`${o.name}: Laut Plan gehören <b>${E.zahl1(o.soll)} Ampere</b> hinein. Die Stärke erkennt man an der Farbe.`); $('#su').innerHTML = '';
      $('#sg').innerHTML = grundbild('#8b9591') + box(8, 14, 284, 192, 9, '#dfe5de') + A.map((a, i) => { const x = 44 + (i % 4) * 71, y = 62 + (i > 3) * 92; return `<g data-n="${a}" role="button" aria-label="${E.zahl1(a)} Ampere"><rect x="${x - 32}" y="${y - 42}" width="64" height="84" rx="6" fill="#c3ccc4" stroke="#8b9591"/>${[[-8, 6, -14], [9, 2, 11], [0, -4, 0]].map(([dx, dy, w]) => `<g transform="translate(${x + dx} ${y + dy}) rotate(${w}) scale(1.050)">${E.ganze(a, 0, stab).replace(/<text[\s\S]*?<\/text>/, '')}</g>`).join('')}</g>`; }).join('');
      svg.querySelectorAll('[data-n]').forEach((g) => { g.onclick = () => { if (!vorbei()) { Ton.klick(); stecken(+g.dataset.n); } }; });
    };
    const stecken = (a) => {
      let x = rnd(-46, -26) * (Math.random() < .5 ? -1 : 1), y = -72, w = rnd(9, 16) * Math.sign(-x), zu = false; sag(stab ? 'Halt sie gerade zwischen die beiden Federzungen und drück sie hinein. Falsche Farbe? Leg sie zurück.' : 'Dreh sie nicht schief hinein: genau über den Schlitz, dann hinunterdrücken. Falsche Farbe? Leg sie zurück.');
      $('#sg').innerHTML = grundbild('#363e42') + (stab ? box(116, 44, 68, 172, 9, '#23282b') + '<path d="M132 58h36v18l-18 14l-18 -14zM132 208h36v-18l-18 -14l-18 14z" fill="#a9794a" stroke="#23282b" stroke-width="2"/>' : box(82, 146, 136, 70, 9, '#23282b') + '<rect x="112" y="160" width="26" height="52" rx="3" fill="#0d1011"/><rect x="162" y="160" width="26" height="52" rx="3" fill="#0d1011"/><path d="M119 162v46M131 162v46M169 162v46M181 162v46" stroke="#d99a5c" stroke-width="3"/>') + tx(248, 190, o.name.replace(/\D/g, ''), 34, '#aab6b4') + `<g id="sn"><g transform="scale(${stab ? 1.700 : 2.300})">${E.ganze(a, 0, stab)}</g></g>`;
      $('#su').innerHTML = reihe(taste('Andere nehmen', 'gz', 'hell')); $('#gz').onclick = () => { if (!vorbei()) wahl(); };
      const mal = () => drehe('#sn', `translate(${150 + x} ${104 + y * .55}) rotate(${w * enge(Math.abs(x) / 40, 0, 1)})`); mal();
      const zug = (p, d) => { if (vorbei() || zu || !$('#sn')) return; x = enge(x + d[0], -110, 110); y = enge(y + d[1], -110, 40); if (y > -14 && Math.abs(x) > 5) { f++; y = -56; Ton.nein(); brumm(50); sag('Schief! Ein Beinchen biegt sich zur Seite.', 'rot'); } if (y >= 34) { zu = true; x = 0; mal(); Ton.klack(); brumm(30); o.ampere = a; return schluss(Math.min(2, f), f ? 'Drin. Das Beinchen hast du gerade gebogen.' : 'Klack. Sitzt.'); } mal(); };
      svg.stecke = zug;
    };
    finger(svg, { zug: (p, d) => { if (svg.stecke) svg.stecke(p, d); } }); wahl();
  }

  // ---------- Bajonettfassung: Stifte ausrichten, drücken, drehen ----------
  /* Stifte als [Winkel, Höhe]. Gleich hoch und gegenüber passt zweimal, sonst nur in einer Lage. 5 ist die alte Scheinwerferlampe R2: ein runder Teller mit einer Nase, gehalten von einem Ring. */
  const STIFT = { 1: [[90, 1], [270, 0]], 2: [[90, 0], [270, 0]], 3: [[90, 0], [270, 0]], 4: [[90, 0], [240, 0]], 5: [[0, 1]] };
  function fassung(o) {
    const S = STIFT[o.typ], teller = o.typ === 5, l = teller ? { typ: 'R2' } : E.art(o.c, o.typ), cx = 150, cy = 110, fw = teller ? 0 : rnd(0, 360); let a = fw + (Math.random() < .5 ? 1 : -1) * rnd(70, 165), drin = false, weg = 0, f = 0;
    const text = { 1: 'Zwei Fäden, darum sitzen die Stifte verschieden hoch. Sie passt nur in einer Lage: gelb zu gelb.', 2: 'Beide Stifte sind gleich hoch.', 3: 'Beide Stifte sind gleich hoch.', 4: 'Bei der orangen Lampe stehen die Stifte nicht genau gegenüber. Eine klare passt hier nicht hinein.', 5: 'Unter dem vorderen Faden liegt ein Schälchen aus Blech. Es lässt das Abblendlicht nur nach oben auf den Spiegel fallen, darum passt der Teller nur in einer Lage. Fass sie nicht am Glas an.' }[o.typ];
    const nase = (w, r, hoch, b) => { const q = w / 57.3; return `<g transform="translate(${cx + Math.sin(q) * r} ${cy - Math.cos(q) * r}) rotate(${w})">${b(hoch)}</g>`; };
    const svg = rahmen('fassung', { titel: `${l.typ} einsetzen`, text: `${text} Dreh sie mit dem Finger, bis ${teller ? 'die Nase vor der Kerbe steht' : 'die Stifte vor den Schlitzen stehen'}.`, ...o }, grundbild('#59625f') + `<g id="fo">${disc(cx, cy, 92, 'url(#mAlu)', 2)}${disc(cx, cy, 74, '#2a3034', 2)}${S.map(([w, h]) => nase(fw + w, 74, h, (q) => `<path d="M-9 14V-15H9V14Z" fill="#14181a" stroke="${q ? '#f2b632' : '#dfe6e4'}" stroke-width="3"/>`)).join('')}</g><g id="fl"></g><g id="fh"></g>` + balken, reihe(taste('Hineindrücken')));
    const mal = () => { $('#fl').innerHTML = `<g transform="rotate(${a} ${cx} ${cy})">${S.map(([w, h]) => nase(w, 66, h, (q) => box(-6, -12, 12, 20, 3, q ? '#f2b632' : '#dfe6e4'))).join('')}${disc(cx, cy, drin ? 58 : 62, 'url(#mStahl)', 2)}<circle cx="${cx}" cy="${cy}" r="${drin ? 44 : 48}" fill="${o.typ === 4 ? '#f0a03a' : '#e2eef0'}" stroke="${O}" stroke-width="2"/>${teller ? `<path d="M${cx - 17} ${cy - 8}h34M${cx - 17} ${cy + 16}h34" stroke="#8a6a20" stroke-width="4"/><path d="M${cx - 21} ${cy + 20}q21 16 42 0z" fill="#9aa5a9" stroke="${O}" stroke-width="1.6"/>` : `<path d="M${cx - 20} ${cy + 12}l8 -22l12 20l12 -20l8 22" fill="none" stroke="#8a6a20" stroke-width="4"/>`}${o.typ === 1 ? `<path d="M${cx - 16} ${cy - 22}h32" stroke="#8a6a20" stroke-width="3"/>` : ''}<path d="M${cx - 30} ${cy - 20}q8 -14 22 -15" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".8"/></g>`; };
    /** Der Haltering der R2: drei Laschen, die man unter die Nasen vom Reflektor dreht */
    const ring5 = () => { if (teller && drin) $('#fh').innerHTML = `<g transform="rotate(${weg - 60} ${cx} ${cy})"><circle cx="${cx}" cy="${cy}" r="68" fill="none" stroke="${O}" stroke-width="15"/><circle cx="${cx}" cy="${cy}" r="68" fill="none" stroke="#c6ced1" stroke-width="11"/>${[0, 120, 240].map((w) => nase(w, 80, 0, () => box(-13, -9, 26, 15, 4, '#8b969b'))).join('')}</g>`; };
    const lage = (v) => ((v % 360) + 540) % 360 - 180, neben = () => (S[1] && S[0][1] === S[1][1] && o.typ !== 4 ? Math.min(Math.abs(lage(a - fw)), Math.abs(lage(a - fw - 180))) : Math.abs(lage(a - fw)));
    mal(); const kr = kreisen((d) => { if (vorbei()) return; if (!drin) { a += d; if (Math.random() < .08) Ton.raste(); return mal(); } const v = enge(weg + d, 0, 60); if (!teller) a += v - weg; weg = v; ring5(); fort(.5 + weg / 120); if (Math.random() < .12) Ton.knarz(); mal(); if (weg >= 60) { Ton.klack(); brumm(35); schluss(Math.min(3, f), f ? '' : 'Klick. Eingerastet.'); } });
    finger(svg, { ab: kr.ab, zug: kr.zug });
    $('#gk').onclick = () => { if (vorbei() || drin) return; if (neben() < 9) { a = Math.abs(lage(a - fw)) < 90 ? fw : fw + 180; drin = true; fort(.5); Ton.klong(); mal(); ring5(); $('#gk').disabled = true; return sag(teller ? 'Sie liegt plan im Spiegel. Jetzt den Haltering nach rechts drehen, bis er einrastet.' : 'Drin. Jetzt nach rechts drehen, bis sie einrastet.', 'gut'); } f++; Ton.nein(); brumm(50); sag(o.typ === 1 && Math.abs(lage(a - fw - 180)) < 14 ? 'Verkehrt herum. Der hohe Stift gehört zum gelben Schlitz. Mit Gewalt würdest du Bremslicht und Rücklicht verbinden.' : teller ? 'Sie liegt schief. Die Nase sitzt nicht in der Kerbe.' : 'Klemmt. Die Stifte stehen nicht vor den Schlitzen.', 'rot'); };
  }

  // ---------- Kabel flicken: Farben verbinden, schrumpfen ----------
  const ADER = [['br', '#7a4a28', 'Masse'], ['gr/sw', '#8d979b', '', '#1c2124'], ['gr/ro', '#8d979b', '', '#c23a2d'], ['sw/ro', '#262c2f', '', '#d5493c'], ['sw/ws', '#262c2f', '', '#eef2ec'], ['bl/ro', '#3d6fa5', '', '#c23a2d'], ['ge', '#e3bd2f', ''], ['gn/ws', '#3f8a52', '', '#eef2ec']];
  function kabel(o) {
    const n = o.n || 4, w = wurf(ADER.slice(1)).slice(0, n - 1).concat([ADER[0]]), li = wurf(w), re = wurf(w), Y = (i) => 48 + i * 142 / (n - 1), ok = {}, heiss = Array(n).fill(0), aus = Array(n).fill(0); let zieh = -1, ziel = null, f = 0, phase = 1, fp = null;
    const draht = (d, k, b = 10) => L(d, O, b + 3) + L(d, k[1], b) + (k[3] ? `<path d="${d}" fill="none" stroke="${k[3]}" stroke-width="2.600" stroke-linecap="round"/>` : '');
    const svg = rahmen('kabel', { text: 'Braun an Braun, Grau-Rot an Grau-Rot. Zieh jedes Kabel von links zu seinem Gegenstück rechts.', ...o }, grundbild('#59625f') + '<path d="M-5 20Q34 30 40 110T-5 200" fill="#2a2f32"/><path d="M305 20Q266 30 260 110T305 200" fill="#2a2f32"/><g id="kk"></g>' + balken, '');
    const ende = (x, y, k, s) => draht(`M${s < 0 ? 28 : 272} ${110 + (y - 110) * .7}Q${s < 0 ? 52 : 248} ${y} ${x} ${y}`, k) + `<path d="M${x} ${y}h${s < 0 ? 12 : -12}" stroke="#e0a466" stroke-width="6" stroke-linecap="round"/>` + tx(s < 0 ? 94 : 206, y - 12, k[0], 16, '#f8f9f4');
    const mal = () => {
      let h = ''; li.forEach((k, i) => { h += ende(84, Y(i), k, -1); }); re.forEach((k, i) => { h += ende(216, Y(i), k, 1); });
      li.forEach((k, i) => { if (ok[i] === undefined) return; const a = Y(i), b = Y(ok[i]), d = `M88 ${a}C130 ${a} 170 ${b} 212 ${b}`, m = (a + b) / 2, t = Math.atan2((b - a) * 1.5, 124) * 57.3, q = heiss[i], dick = 26 - Math.min(1, q) * 12; h += draht(d, k) + `<g transform="translate(150 ${m}) rotate(${t})"><rect x="-30" y="${-dick / 2}" width="60" height="${dick}" rx="${dick / 2.6}" fill="${aus[i] ? '#3a2a20' : mix('#4f86c6', '#28486b', Math.min(1, q))}" opacity="${q > .85 || aus[i] ? 1 : .72}" stroke="${O}" stroke-width="1.500"/>${q > .85 && !aus[i] ? '<path d="M-22 -3h44" stroke="#fff" stroke-width="2" opacity=".6"/>' : ''}</g>`; });
      if (zieh >= 0 && ziel) h += draht(`M88 ${Y(zieh)}Q${(88 + ziel[0]) / 2} ${Y(zieh)} ${ziel[0]} ${ziel[1]}`, li[zieh]);
      if (phase === 2 && fp) h += `<g transform="translate(${fp[0]} ${fp[1]})"><path d="M-7 14L-13 -4Q0 -22 13 -4L7 14Z" fill="#ffb04a" opacity=".6"/><path d="M-11 14h22l5 26h-32z" fill="#c23a2d" stroke="${O}" stroke-width="1.600"/><path d="M-6 6h12v10h-12z" fill="url(#mStahl)" stroke="${O}" stroke-width="1.200"/></g>`;
      $('#kk').innerHTML = h;
    }; mal();
    const frei = (y) => { let b = -1, d = 26; li.forEach((_, i) => { if (ok[i] === undefined && Math.abs(Y(i) - y) < d) { d = Math.abs(Y(i) - y); b = i; } }); return b; };
    finger(svg, {
      ab: (p) => { if (vorbei()) return; if (phase === 2) { fp = [p[0], p[1] - 30]; return; } zieh = p[0] < 150 ? frei(p[1]) : -1; ziel = p; mal(); },
      zug: (p) => { if (vorbei()) return; if (phase === 2) { fp = [p[0], p[1] - 30]; return; } ziel = p; mal(); },
      auf: () => {
        if (vorbei()) return; if (phase === 2) { fp = null; return mal(); } if (zieh < 0 || !ziel) return; const r = ziel[0] > 185 ? re.findIndex((_, i) => Math.abs(Y(i) - ziel[1]) < 24) : -1, i = zieh; zieh = -1;
        if (r >= 0) { if (re[r] === li[i]) { ok[i] = r; Ton.klack(); brumm(20); fort(Object.keys(ok).length / n * .5); sag(`${li[i][0]} sitzt.`, 'gut'); } else { f++; Ton.brzz(); brumm(60); sag(`${li[i][0]} an ${re[r][0]}? Dann geht beim Bremsen der Blinker an.`, 'rot'); } }
        if (Object.keys(ok).length === n) { phase = 2; sag('Alles gequetscht. Jetzt mit der Heißluft über jeden Schlauch, bis er eng und dunkel anliegt. Nicht zu lange!'); } mal();
      },
    });
    takt(svg, (dt) => {
      if (vorbei()) return false; if (phase < 2 || !fp) return true;
      li.forEach((_, i) => { const m = (Y(i) + Y(ok[i])) / 2; if (aus[i] || Math.hypot((fp[0] - 150) / 1.6, fp[1] - m) > 17) return; heiss[i] += dt * .95; if (heiss[i] >= .86 && heiss[i] - dt * .95 < .86) { Ton.pling(); brumm(15); } if (heiss[i] > 1.75) { aus[i] = 1; f++; Ton.nein(); brumm(60); sag('Verbrannt! Der Schlauch wird braun und reißt.', 'rot'); } });
      if (Math.random() < dt * 9) Ton.pfff(); mal(); const fertig = heiss.filter((q) => q >= .86).length; fort(.5 + fertig / n * .5); if (fertig < n) return true; schluss(Math.min(3, f), f ? '' : o.gut); return false;
    });
  }

  Object.assign(Griff, { lichtrunde, pruefspitze, ruhe, sortiment, fassung, kabel });
})();
