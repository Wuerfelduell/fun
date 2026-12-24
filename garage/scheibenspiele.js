/* Handspiele rund um Scheibe und Wischer.
   Prüfungen:   schablone (Steinschlag vermessen), schlauch (wo rinnt es herein?), wischprobe (Wischer laufen lassen), klebeband (Fugen abkleben und fahren).
   Handgriffe:  harz (Steinschlag füllen), schnitt, abziehen, grundieren, raupe und einsetzen (Scheibe tauschen), kissen (Regensensor), tafel (Kamera einmessen),
                armwinkel (Stellung und Lippe vom Wischer), strahl (Spritzdüse).
   Patzer wie in handspiele.js: 0 = sauber, 1 = geht noch, ab 2 = Pfusch. Was an der Klebung schiefgeht, merkt sich Scheibe.glas(j), und es kommt später zurück. */
(() => {
  const { enge, brumm, takt, halten, finger, rahmen, schluss, vorbei, sag, tx, taste, reihe, balken, fort, at, drehe, grundbild, einstellen } = Griff, { box, disc, ring, P, L } = Zeichne, S = Scheibe;
  const $ = (q) => document.querySelector(q), O = '#23282b', GELB = '#f2b632', BLAU = '#3d5f7d', ROT = '#c23a2d', GRUEN = '#57b36a', rnd = (a, b) => a + Math.random() * (b - a), f1 = (x) => x.toFixed(1), seite = () => (Math.random() < .5 ? -1 : 1);

  // ---------- Gemeinsames ----------
  /** Blick von vorn auf die Scheibe. ohne = Teile, die das Spiel selbst zeichnet */
  const blick = (c, j, ohne = []) => SCENES.glas.bg(c, j) + teile('glas', c, j).filter((p) => !ohne.includes(p.id) && !j.raus.includes(`glas.${p.id}`)).map((p) => p.d(c, j)).join('');
  /** Punkte entlang einer Linie, alle fünf Bildpunkte */
  const punkte = (d) => { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); const l = p.getTotalLength(), n = Math.round(l / 5); return Array.from({ length: n + 1 }, (_, i) => { const q = p.getPointAtLength(i / n * l); return [q.x, q.y]; }); };
  const weg = (l) => (l.length ? `M${l.map((q) => q.map(f1).join(' ')).join('L')}` : 'M0 0');
  /** Folgt der Finger der Linie? Sie läuft rechts herum, innen liegt also rechts von ihr. innen = Abstand zum Glas hin, fern = Abstand zum nächsten Punkt, tempo in Bildpunkten je Sekunde */
  function spur(l) {
    let i = 0, t0 = 0, tempo = 0;
    return {
      ort: () => i, los: () => { t0 = performance.now(); tempo = 0; }, weiter: (n) => { if (n > i) i = n; return i >= l.length - 1; },
      zug: (p) => {
        let n = i, fern = 1e9; for (let k = Math.max(0, i - 3); k <= Math.min(l.length - 1, i + 9); k++) { const d = Math.hypot(l[k][0] - p[0], l[k][1] - p[1]); if (d < fern) { fern = d; n = k; } }
        const a = l[Math.max(0, n - 1)], b = l[Math.min(l.length - 1, n + 1)], h = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, t = performance.now(); tempo = tempo * .6 + Math.max(0, n - i) * 5 / Math.max(8, t - t0) * 400; t0 = t;
        return { n, fern, tempo, innen: ((p[0] - l[n][0]) * (a[1] - b[1]) + (p[1] - l[n][1]) * (b[0] - a[0])) / h };
      },
    };
  }
  const anfasser = (id) => `<g id="${id}"><circle r="16" fill="${GELB}" opacity=".45" class="nz"/><circle r="7.500" fill="${GELB}" stroke="${O}" stroke-width="2"/></g>`;
  /** Meldung höchstens alle ms Millisekunden, gibt zurück, ob sie kam */
  const melder = (ms = 1100) => { let t = -1e9; return (text) => { const n = performance.now(); if (n - t < ms) return false; t = n; Ton.nein(); brumm(40); sag(text, 'rot'); return true; }; };
  const glasbild = '<rect x="-40" width="380" height="400" fill="#a9c2c4"/><path d="M-20 240L90 -20H140L30 240ZM60 240L170 -20H190L80 240Z" fill="#fff" opacity=".2"/>';

  // ---------- Prüfung: Steinschlag vermessen ----------
  function schablone(o) {
    const s = S.schaden(o.j); if (!s) return o.fertig(0); o.erg = S.misst(o.j);
    const c = o.c, M = 3.2, zx = rnd(110, 190), zy = rnd(82, 122), riss = S.RISSE[s.id] ? S.RISSE[s.id]() : ''; let x = zx > 150 ? 78 : 222, y = 168, ruhe = 0, teil2 = 0;
    const svg = rahmen('schablone', { neu: 1, text: 'Schieb die Schablone, bis das Fadenkreuz auf dem Krater liegt. Der große Kreis ist so groß wie eine Zwei-Euro-Münze, der kleine misst 5 mm.', ...o },
      `<g id="sb">${glasbild}<g transform="translate(${f1(zx)} ${f1(zy)})">${riss ? `<g transform="scale(${M * .8})"><path d="${riss}" fill="none" stroke="${O}" stroke-width="1.600" opacity=".4"/><path d="${riss}" fill="none" stroke="#fff" stroke-width=".9"/></g>` : ''}${s.spannung ? '' : `<path d="${S.stern(s, s.breit / 2 * M)}" fill="none" stroke="#fff" stroke-width="2.200" stroke-linecap="round"/><circle r="${s.krater / 2 * M}" fill="${s.id === 'steinalt' ? '#4a3a26' : '#dbe9ea'}" stroke="${O}" stroke-width="1.500"/>`}</g>
      <g id="ska"><path fill-rule="evenodd" d="M-74 -56H74V56H-74ZM${-12.875 * M} 0a${12.875 * M} ${12.875 * M} 0 1 0 ${25.75 * M} 0a${12.875 * M} ${12.875 * M} 0 1 0 ${-25.75 * M} 0Z" fill="${GELB}" fill-opacity=".4" stroke="${O}" stroke-width="2"/><circle r="${2.5 * M}" fill="none" stroke="${ROT}" stroke-width="1.600"/><path d="M-41 0H-12M12 0H41M0 -41V-12M0 12V41" stroke="${ROT}" stroke-width="1.600"/>${tx(-58, -40, '2 €', 15)}</g></g>`);
    const mal = () => drehe('#ska', `translate(${f1(x)} ${f1(y)})`); mal();
    finger(svg, { zug: (p, d) => { if (teil2) return; x = enge(x + d[0], 20, 280); y = enge(y + d[1], 20, 200); mal(); } });
    takt(svg, (dt) => {
      if (vorbei()) return false; if (teil2) { teil2 += dt; if (teil2 > 2.6) { schluss(0, 'Abgelesen.'); return false; } return true; }
      ruhe = Math.hypot(x - zx, y - zy) < 5 ? ruhe + dt : 0; if (ruhe < .45) return true;
      teil2 = .01; Ton.klick(); sag(s.spannung ? 'Hier beginnt der Riss. Ein Krater ist nicht zu finden.' : `Krater ${s.krater} mm, mit allen Strahlen ${s.breit} mm. Jetzt der Abstand zum Rand und zum Lenkrad.`, 'gut');
      setTimeout(() => { if (!vorbei()) $('#sb').innerHTML = massband(c, o.j, s); }, 900); return true;
    });
  }
  /** Ganze Scheibe mit Maßband vom Schaden zum nächsten Rand und zur Mitte vom Lenkrad */
  function massband(c, j, s) {
    const [, , t, b] = S.FORM[c.id], k = .82, r = S.kante(c, s.y), l = s.x < S.CX, ziel = [[l ? S.CX - r : S.CX + r, s.y], [s.x, S.unten(c, s.x)], [s.x, t]].sort((p, q) => Math.hypot(p[0] - s.x, p[1] - s.y) - Math.hypot(q[0] - s.x, q[1] - s.y))[0], hoch = ziel[0] === s.x, band = (x1, y1, x2, y2) => L(`M${f1(x1)} ${f1(y1)}L${f1(x2)} ${f1(y2)}`, O, 6) + L(`M${f1(x1)} ${f1(y1)}L${f1(x2)} ${f1(y2)}`, GELB, 3.5);
    const zettel = (x, y, z) => `<g transform="translate(${f1(x)} ${f1(y)})"><rect x="-32" y="-14" width="64" height="26" rx="8" fill="#ffe9a6" stroke="${O}" stroke-width="1.500"/>${tx(0, 6, z, 20)}</g>`, y2 = s.y + (s.y > (t + b) / 2 ? -26 : 26);
    return `<g transform="translate(2 ${f1(112 - (t + b) / 2 * k)}) scale(${k})">${blick(c, j)}<path d="M${S.lenkx} ${t + 4}V${b - 4}" stroke="${O}" stroke-width="3" stroke-dasharray="7 6"/>${band(s.x, y2, S.lenkx, y2)}${s.spannung ? '' : band(s.x, s.y, ...ziel)}${zettel(enge((s.x + S.lenkx) / 2, 50, 310), y2 + (y2 > s.y ? 21 : -21), `${s.lenk} cm`)}${s.spannung ? '' : zettel(hoch ? s.x - 40 : enge((s.x + ziel[0]) / 2, 40, 320), hoch ? (s.y + ziel[1]) / 2 : s.y - (y2 > s.y ? 24 : -24), `${s.rand} cm`)}</g>`;
  }

  // ---------- Prüfung: mit dem Schlauch von unten nach oben ----------
  const ZONEN = [['tuer', 'Tür'], ['kasten', 'Unter der Scheibe'], ['scheibe', 'Rand der Scheibe'], ['dach', 'Dach']];
  /** Höhe vom Umriss an der Stelle x, alles in cm */
  const hoehe = (c, x) => { let h = 0; c.body.forEach(([a, y], i) => { const [b, z] = c.body[(i + 1) % c.body.length]; if ((a <= x) !== (b <= x)) h = Math.max(h, y + (z - y) * (x - a) / (b - a)); }); return h; };
  function schlauch(o) {
    const c = o.c, v = Spiel.leidet(o.j, 'kastenzu klebleck gummileck rostleck nassfolie'), leck = v && !Spiel.geloest(v) ? ZONEN.findIndex(([id]) => id === FEHLER[v.fehler].zone) : -1;
    // Ausschnitt rund um die Scheibe: von der Mitte der Tür bis übers Dach
    const fs = Aufsicht.OBEN[c.id].scheibe, a = [fs[1], hoehe(c, fs[1])], z = [fs[4], hoehe(c, fs[4])], tief = c.belt * .5 - 20, k = Math.min(262 / (z[1] + 22 - tief), 268 / (z[0] - a[0] + 56)), x0 = a[0] - 40, Y = 262 + tief * k, px = (x, y) => [(x - x0) * k, Y - y * k];
    const ZIEL = [px(Math.max(a[0] + 24, c.doors[0] + 32), c.belt * .5), px(a[0] - 7, a[1] + 1), px((a[0] + z[0]) / 2, (a[1] + z[1]) / 2), px(z[0] + 16, hoehe(c, z[0] + 16) - 1)];
    let von = 0, bis = 4, innen = false, fp = null, an = -1, t = 0; // von bis bis = Stellen, die noch infrage kommen, 4 heißt: gar keine
    const pin = (i) => { const [x, y] = ZIEL[i], n = ZONEN[i][1], w = n.length * 7.6 + 16, [bx, by] = [[x + 18, y - 12], [Math.max(5, x - w / 2), y + 17], [Math.max(5, x - w - 16), y - 30], [x + 18, y - 12]][i]; return `<g><circle cx="${f1(x)}" cy="${f1(y)}" r="13" fill="none" stroke="${O}" stroke-width="6"/><circle id="sz${i}" cx="${f1(x)}" cy="${f1(y)}" r="13" fill="#fff" fill-opacity=".25" stroke="#fff" stroke-width="3.500"/><rect x="${f1(bx)}" y="${f1(by)}" width="${f1(w)}" height="24" rx="12" fill="#fff" stroke="${O}" stroke-width="1.500"/>${tx(f1(bx + w / 2), f1(by + 17), n, 16)}</g>`; };
    const svg = rahmen('schlauch', { neu: 1, text: 'Drinnen sitzt Horst mit der Taschenlampe. Halt den Strahl auf eine Stelle, bis er ruft. Wasser rinnt immer nach unten und macht alles nass, was darunter liegt.', ...o },
      `<rect x="-60" y="-60" width="440" height="420" fill="#dfe4da"/><rect x="-60" y="${f1(Y - 12)}" width="440" height="220" fill="#b4b9b3"/><g transform="translate(${f1(-x0 * k)} ${Y}) scale(${k.toFixed(3)})">${CarArt.draw(o.j.car, Karo.auto(o.j))}</g><path id="sr" fill="none" stroke="#5fa8d0" stroke-width="5" stroke-linecap="round" opacity=".7"/>${ZONEN.map((_, i) => pin(i)).join('')}<g id="sw" opacity="0"><path id="ss" fill="none" stroke="#8fd0ee" stroke-width="7" stroke-linecap="round"/><path d="M-6 6Q-30 40 -90 60" fill="none" stroke="${O}" stroke-width="15"/><path d="M-6 6Q-30 40 -90 60" fill="none" stroke="#4d8a52" stroke-width="11"/><path d="M-10 12L-2 -10H8L4 16Z" fill="${GELB}" stroke="${O}" stroke-width="2"/></g>${balken}`, reihe(taste('Innen trocknen<small>10 min</small>', 'gt0', 'hell')), '0 0 300 262');
    const HEB = 40, mal = () => { ZONEN.forEach((_, i) => at(`#sz${i}`, { stroke: i < von ? GRUEN : '#fff' })); $('#gt0').disabled = !innen; at('#sr', { opacity: innen ? .75 : 0 }); }; mal();
    const zeig = (p) => { fp = p; at('#sw', { opacity: 1, transform: `translate(${p})` }); at('#ss', { d: `M2 -8Q6 ${-HEB * .8} 10 ${-HEB}` }); };
    finger(svg, { ab: zeig, zug: zeig, auf: () => { fp = null; an = -1; t = 0; fort(0); at('#sw', { opacity: 0 }); } });
    $('#gt0').onclick = () => { if (vorbei() || !innen) return; innen = false; o.extra = (o.extra || 0) + 10; Ton.wisch(); sag('Mit Tüchern und Heizung ist innen alles wieder trocken.', 'gut'); mal(); };
    takt(svg, (dt) => {
      if (vorbei()) return false; if (!fp) return true; const q = [fp[0] + 10, fp[1] - HEB], n = ZIEL.findIndex((r) => Math.hypot(r[0] - q[0], r[1] - q[1]) < 19); if (n !== an) { an = n; t = 0; fort(0); }
      if (n < 0) return true; if (Math.random() < dt * 9) Ton.pfff(); t += dt; fort(t / 1.5); if (t < 1.5) return true; t = -1.2; fort(0);
      if (innen) { sag('Drinnen ist noch alles nass. So sieht Horst nicht, ob etwas dazukommt.', 'rot'); return true; }
      if (leck >= 0 && leck <= n) { bis = Math.min(bis, n); innen = true; Ton.blubb(); brumm(60); mal(); if (von === bis) { schluss(0, `„Da rinnt es!“ ${ZONEN[n][1]}: gefunden.`); return false; } sag('„Hier tropft es!“ Nur ist das Wasser auch über alles darunter gelaufen. Woher es kommt, weißt du noch nicht.', 'rot'); return true; }
      von = Math.max(von, n + 1); Ton.klick(); mal(); if (von === bis) { schluss(0, bis === 4 ? '„Alles trocken!“ Von oben bis unten.' : `Gefunden: ${ZONEN[bis][1]}.`); return false; } sag('„Hier ist alles trocken.“', 'gut'); return true;
    });
  }

  // ---------- Prüfung: Wischer laufen lassen ----------
  /** Punkt q um den Drehpunkt vom Wischer w geschwenkt */
  const schwenk = (w, [x, y], grad) => { const a = -w.s * grad / 57.3, s = Math.sin(a), k = Math.cos(a); return [w.px + (x - w.px) * k - (y - w.py) * s, w.py + (x - w.px) * s + (y - w.py) * k]; };
  /** Wie weit jeder Arm hinaufschwenkt: bis sein Blatt neben der Säule steht */
  const weite = (c) => S.wischer(c).map((w) => { let g = 96; while (g > 30 && !S.enden(w).map((q) => schwenk(w, q, g)).every(([x, y]) => y > S.FORM[c.id][2] + 8 && (y > w.py - 40 || Math.abs(x - S.CX) < S.kante(c, y) - 8))) g--; return g; });
  function wischprobe(o) {
    const c = o.c, j = o.j, v = Spiel.leidet(j, 'blattalt wachsfilm armschief armlose stangeab wellefest parkkontakt wmotortot'), f = v && !Spiel.geloest(v) ? v.fehler : '', tot = f === 'wmotortot' || Elektrik.durch(j) === 'wisch', W = S.wischer(c), M = weite(c), T = f === 'wellefest' ? 6.5 : 1.7, [, , t0, b0] = S.FORM[c.id], steht = S.stand(j);
    const tropfen = Array.from({ length: 46 }, () => { const y = rnd(t0 + 14, b0 - 8), r = S.kante(c, y) - 14; return { x: S.CX + rnd(-r, r), y, r: f === 'wachsfilm' ? rnd(2, 3.4) : rnd(1.4, 2.6), weg: 0 }; }), [e] = S.enden(W[0]), ri = Math.hypot(W[0].bx + (e[0] - W[0].bx) * .4 - W[0].px, W[0].by - W[0].py), w0 = Math.atan2(W[0].by - W[0].py, W[0].bx + (e[0] - W[0].bx) * .4 - W[0].px) * 57.3;
    const bogen = weg(Array.from({ length: 15 }, (_, i) => { const a = (w0 - W[0].s * M[0] * i / 14) / 57.3; return [W[0].px + Math.cos(a) * ri, W[0].py + Math.sin(a) * ri]; }));
    let an = false, lief = 0, ph = 0, aus = 0, alt = [0, 0], ruck = 0, hoch = true; const stumm = () => Ton.rausch(0);
    const svg = rahmen('wischprobe', { neu: 1, text: 'Wasser ist auf der Scheibe. Schalt die Wischer ein, schau ihnen ein paar Züge zu und schalt sie wieder aus. Achte auch darauf, wo sie stehen bleiben.', ...o, ab: () => { stumm(); o.ab(); }, fertig: (q) => { stumm(); o.fertig(q); } },
      `${blick(c, { ...j, raus: j.raus.filter((k) => !/^glas/.test(k)) }, ['arme', 'blaetter'])}<path id="wf" d="${S.umriss(c, 10, 14)}" fill="#fff" opacity="0"/>${tropfen.map((q, i) => `<circle id="wt${i}" cx="${f1(q.x)}" cy="${f1(q.y)}" r="${f1(q.r)}" fill="#e6f4f8" stroke="#6f98a6" stroke-width=".7"/>`).join('')}<path id="ws" d="${bogen}" fill="none" stroke="#e6f4f8" stroke-width="5" stroke-linecap="round" opacity="0"/>${W.map((w, i) => `<g id="wi${i}">${S.arm(w)}${S.blatt(w, f === 'blattalt' && !i)}</g>${S.nabe(w)}`).join('')}`, reihe(taste('Wischer ein')), S.ausschnitt(c));
    const stell = (i, g) => { alt[i] = g; drehe(`#wi${i}`, S.dreh(W[i], g)); }; W.forEach((_, i) => stell(i, steht[i]));
    $('#gk').onclick = () => {
      if (vorbei()) return; if (!an) { an = true; lief = 0; $('#gk').textContent = 'Wischer aus'; $('#gk').classList.add('hell'); Ton.klick(); if (tot) sag('Nichts rührt sich, und man hört auch nichts.', 'rot'); else Ton.rausch(170, .012); return; }
      if (lief < (tot ? 1 : T * 1.2)) return sag('Lass sie noch ein paar Züge laufen.'); an = false; aus = .01; Ton.klick(); $('#gk').disabled = true; if (f === 'parkkontakt') { stumm(); sag('Klack, und sie stehen sofort.', 'rot'); }
    };
    takt(svg, (dt) => {
      if (vorbei()) return false; if (an) lief += dt;
      const dreht = !tot && (an || (aus && ph > 0 && f !== 'parkkontakt'));
      if (dreht) {
        const vor = ph; ph += dt / T; if (vor < .5 && ph >= .5) { hoch = false; Ton.wisch(); if (f === 'armlose') { Ton.klack(); brumm(20); } } if (ph >= 1) { ph = an ? ph - 1 : 0; hoch = true; Ton.wisch(); }
        const u = (1 - Math.cos(ph * 6.2832)) / 2, rattert = f === 'wachsfilm' || (f === 'armschief' && !hoch); ruck -= dt; if (rattert && ruck < 0) { ruck = .07; Ton.knarz(); }
        W.forEach((w, i) => {
          let g = M[i] * u; if (f === 'stangeab' && !i) g = steht[0]; if (f === 'armlose' && i) g = 17 + (M[i] - 5) * (1 - Math.cos(Math.max(0, ph - .05) * 6.2832)) / 2; if (rattert) g = Math.round(g / 6) * 6; if (g === alt[i]) return; stell(i, g);
          const [a, b] = S.enden(w).map((q) => schwenk(w, q, g)), l = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2;
          tropfen.forEach((q, n) => { if (q.weg > 0) return; const z = enge(((q.x - a[0]) * (b[0] - a[0]) + (q.y - a[1]) * (b[1] - a[1])) / l, 0, 1); if (Math.hypot(q.x - a[0] - z * (b[0] - a[0]), q.y - a[1] - z * (b[1] - a[1])) < 6) { q.weg = rnd(1.4, 2.8); at(`#wt${n}`, { opacity: 0 }); } });
        });
        if (f === 'blattalt') at('#ws', { opacity: Math.min(.85, lief * .5) }); if (f === 'wachsfilm') at('#wf', { opacity: Math.min(.3, lief * .1) });
      }
      tropfen.forEach((q, n) => { if (q.weg > 0) { q.weg -= dt; if (q.weg <= 0) at(`#wt${n}`, { opacity: 1 }); } });
      if (aus && !dreht) { if (aus === .01) stumm(); aus += dt; if (aus > 1.1) { schluss(0, 'Angeschaut.'); return false; } } return true;
    });
  }

  // ---------- Prüfung: Fugen abkleben, fahren, hinhören ----------
  function klebeband(o) {
    const c = o.c, v = Spiel.leidet(o.j, 'windleiste windkleber'); if (!v || Spiel.geloest(v)) return o.fertig(0);
    const [bw, tw, t, b] = S.FORM[c.id], e = Math.hypot(bw - tw, b - t), u = 2 * (bw + tw + e), q = [bw, bw + e / 2, bw + e, bw + e + tw * 2 / 3, bw + e + tw * 4 / 3, bw + e + 2 * tw, bw + e * 1.5 + 2 * tw, bw + 2 * e + 2 * tw].map((x) => x / u), wo = S.stelle(c, o.j), leck = q.findIndex((x, i) => wo >= x && wo < q[i + 1]);
    const drauf = new Set(); let offen = q.slice(1).map((_, i) => i), fahrten = 0, faehrt = false;
    const svg = rahmen('klebeband', { neu: 1, text: 'Tipp ein Stück Fuge an, dann klebt dort ein Band. Noch einmal tippen nimmt es wieder weg. Fahr danach eine Runde und hör hin. Bis zu drei Runden sind eingerechnet, jede weitere kostet eine Viertelstunde.', ...o },
      `${blick(c, o.j)}${offen.map((i) => { const d = S.stueck(c, (q[i] + q[i + 1]) / 2, (q[i + 1] - q[i]) * u / 2 - 7, -5); return `<g id="kb${i}"><path d="${d}" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="1 9" stroke-linecap="round"/><path class="kbb" d="${d}" fill="none" stroke="#4f9ad0" stroke-width="17" opacity="0"/><path d="${d}" fill="none" stroke="#000" stroke-opacity="0" stroke-width="34"/></g>`; }).join('')}`, reihe(taste('Runde fahren')), S.ausschnitt(c));
    offen.forEach((i) => { $(`#kb${i}`).onclick = () => { if (vorbei() || faehrt) return; if (drauf.has(i)) drauf.delete(i); else drauf.add(i); at(`#kb${i} .kbb`, { opacity: drauf.has(i) ? .92 : 0 }); Ton.wisch(); }; });
    $('#gk').onclick = () => {
      if (vorbei() || faehrt) return; faehrt = true; fahrten++; o.extra = Math.max(0, fahrten - 3) * 15; const laut = !drauf.has(leck); $('#gk').disabled = true; sag(`Runde ${fahrten}: Autobahn, Tempo 100 …`); if (laut) [0, 260, 520].forEach((ms) => setTimeout(() => { if (!vorbei()) Ton.pfeif(2300, .24, .02); }, ms));
      setTimeout(() => {
        if (vorbei()) return; faehrt = false; $('#gk').disabled = false; offen = offen.filter((i) => drauf.has(i) !== laut);
        if (offen.length === 1) { svg.insertAdjacentHTML('beforeend', `<circle cx="${f1(S.punkt(c, wo, -5)[0])}" cy="${f1(S.punkt(c, wo, -5)[1])}" r="17" fill="none" stroke="${ROT}" stroke-width="5"/>`); return schluss(0, laut ? 'Es pfeift noch. Damit bleibt nur noch eine Stelle übrig.' : 'Still! Und nur ein Stück kommt noch infrage.'); }
        sag(laut ? 'Es pfeift noch.' : 'Still! Unter einem der Bänder sitzt es.', laut ? 'rot' : 'gut');
      }, 950);
    };
  }

  // ---------- Steinschlag mit Harz füllen ----------
  function harz(o) {
    const s = S.schaden(o.j) || { n: 5, w: 20, breit: 16, krater: 4 }, X = 128, Y = 108, R = s.breit / 2 * 5.2; let luft = 1, voll = 0, p = 0, tut = '', zu = 0, f = 0, wuchs = 1, uv = 0;
    const blasen = Array.from({ length: 9 }, (_, i) => { const a = (s.w + (i % s.n) * 360 / s.n) / 57.3, r = R * rnd(.25, .95); return { x: Math.cos(a) * r, y: Math.sin(a) * r, r: rnd(2, 4) }; });
    const svg = rahmen('harz', { titel: 'Steinschlag füllen', text: 'Die Spindel sitzt dicht auf dem Krater. Erst die Luft heraussaugen, dann Harz hineindrücken, und das ein paar Mal im Wechsel. Zu viel Druck sprengt das Glas. Ist alles klar, kommt das UV-Licht.', ...o },
      `${glasbild}<g transform="translate(${X} ${Y})"><g id="hs"><path d="${S.stern(s, R)}" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><circle r="${s.krater * 2.6}" fill="#e9f3f4" stroke="${O}" stroke-width="1.500"/></g>${blasen.map((q, i) => `<circle id="hb${i}" cx="${f1(q.x)}" cy="${f1(q.y)}" r="${f1(q.r)}" fill="#fff" stroke="#6f98a6" stroke-width="1"/>`).join('')}${ring(0, 0, 66, 5, '#b9c3c0')}${[90, 210, 330].map((g) => `<g transform="rotate(${g})"><path d="M30 0H66" stroke="${O}" stroke-width="11"/><path d="M30 0H66" stroke="${BLAU}" stroke-width="7"/>${disc(76, 0, 13, '#2b3236')}</g>`).join('')}${ring(0, 0, 30, 6, BLAU)}<circle id="hu" r="62" fill="#9a7bff" opacity="0"/></g>${box(238, 18, 26, 184, 12, '#1b2224')}<rect x="243" y="24" width="16" height="30" rx="8" fill="${ROT}"/><rect x="243" y="60" width="16" height="50" fill="${GRUEN}"/><rect x="243" y="150" width="16" height="46" rx="8" fill="#5fa8d0"/><path id="hp" d="M232 0h40" stroke="${GELB}" stroke-width="6" stroke-linecap="round"/>${tx(284, 44, 'zu viel', 13, '#1f2a26', 'middle', 'transform="rotate(90 284 44)"')}${tx(284, 172, 'Vakuum', 13, '#1f2a26', 'middle', 'transform="rotate(90 284 172)"')}${balken}`,
      reihe(taste('Saugen<small>halten</small>', 'h0', 'hell'), taste('Drücken<small>halten</small>', 'h1', 'hell')) + reihe(taste('UV-Licht')));
    const mal = () => { drehe('#hp', `translate(0 ${f1(130 - p * 100)})`); drehe('#hs', `scale(${wuchs.toFixed(2)})`); at('#hs', { opacity: Math.max(.07, 1 - voll * .95).toFixed(2) }); fort(voll); }; mal();
    ['saugen', 'druecken'].forEach((a, i) => halten($(`#h${i}`), () => { if (!uv) tut = a; }, () => { tut = ''; }));
    $('#gk').onclick = () => { if (vorbei() || uv) return; uv = .01; tut = ''; Ton.klick(); sag('UV-Licht an. Das Harz wird hart …'); };
    takt(svg, (dt) => {
      if (vorbei()) return false;
      if (uv) { uv += dt; p *= .9; at('#hu', { opacity: (.25 + .12 * Math.sin(uv * 9)).toFixed(2) }); mal(); if (uv < 1.4) return true; const rest = 1 - voll; schluss(Math.min(3, f + (rest > .22 ? 2 : rest > .09 ? 1 : 0)), rest > .22 ? 'Da ist noch Luft drin. Ein silberner Fleck bleibt für immer.' : rest > .09 ? 'Hart. Ein paar Strahlen sieht man noch.' : f ? 'Klar, aber der Stern ist größer geworden.' : 'Klar. Nur wer es weiß, findet die Stelle.'); return false; }
      p = tut === 'saugen' ? Math.max(-.7, p - dt * 2.6) : tut === 'druecken' ? Math.min(1, p + dt * 1.1) : p - Math.sign(p) * Math.min(Math.abs(p), dt * 2.4);
      if (p < -.2) { const m = (1 - voll) * .34; if (luft > m) { luft = Math.max(m, luft - dt * .7); if (Math.random() < dt * 14) Ton.blubb(); } }
      if (p > .18) voll = Math.min(1 - luft, voll + dt * .55 * p);
      blasen.forEach((q, i) => { const da = i / blasen.length < luft * 1.05 && voll < .985; at(`#hb${i}`, { opacity: da ? .95 : 0, transform: p < -.2 && da ? `translate(${f1(rnd(-1.5, 1.5))} ${f1(rnd(-1.5, 1.5))})` : 'translate(0 0)' }); });
      if (p > .72) { zu += dt; if (zu > .3) { zu = -.4; f++; wuchs += .09; p = .3; Ton.nein(); brumm(70); sag('Knack! Zu viel Druck, der Stern ist gewachsen.', 'rot'); } } else zu = Math.max(0, zu - dt);
      mal(); return true;
    });
  }

  // ---------- Scheibe herausschneiden ----------
  function schnitt(o) {
    const c = o.c, j = o.j, l = punkte(S.umriss(c, 4, 6)), s = spur(l), g = { kratzer: [], luecke: 0, schief: 0 }, ruf = melder(); let f = 0;
    const svg = rahmen('schnitt', { titel: 'Scheibe herausschneiden', text: 'Der Draht läuft durch den Kleber, einmal rund um die Scheibe. Bleib auf der Seite vom Glas. Kommt er ans Blech, ist der Lack durch. Beginn am gelben Punkt.', ...o, fertig: (q) => { j.glas = g; o.fertig(q); } },
      `${blick(c, j)}<path d="${weg(l)}" fill="none" stroke="${GELB}" stroke-width="2" stroke-dasharray="6 6" opacity=".9"/><path id="sn" fill="none" stroke="#dfe5e7" stroke-width="5" stroke-linecap="round"/><g id="sk"></g><path id="sf" fill="none" stroke="#f4f6f6" stroke-width="2"/>${anfasser('sa')}`, '', S.ausschnitt(c));
    const mal = (p) => { const i = s.ort(), q = l[i]; at('#sn', { d: weg(l.slice(0, i + 1)) }); drehe('#sa', `translate(${q.map(f1)})`); at('#sf', { d: p ? `M${q.map(f1).join(' ')}L${p.map(f1).join(' ')}` : 'M0 0' }); }; mal();
    finger(svg, { ab: () => s.los(), auf: () => mal(), zug: (p) => {
      if (vorbei()) return; const { n, fern, innen, tempo } = s.zug(p), wo = s.ort() / (l.length - 1); mal(p); if (fern > 40) return;
      if (innen < -11) { if (!g.kratzer.some((k) => Math.abs(k[0] - wo) < .035) && ruf('Kratz! Der Draht war am Blech, dort ist der Lack durch.')) { g.kratzer.push([wo, 0]); const [x, y, a] = S.punkt(c, wo, -4); $('#sk').insertAdjacentHTML('beforeend', `<path transform="translate(${f1(x)} ${f1(y)}) rotate(${a})" d="M-9 1q6 -4 11 0t8 -1" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`); } return; }
      if (innen > 27) { ruf('Zu weit innen. Da ist kein Kleber, nur Glas.'); return; }
      if (tempo > 700) { if (ruf('Langsamer! So glüht der Draht und reißt.')) f++; return; }
      const zu = s.weiter(n); if (Math.random() < .12) Ton.wisch(); mal(p); if (!zu) return; const k = g.kratzer.length;
      schluss((f > 2 ? 1 : 0) + (k > 4 ? 1 : 0), k ? `Durch. ${k === 1 ? 'Ein Kratzer ist' : `${k} Kratzer sind`} im Lack.` : 'Durch, und der Lack ist heil geblieben.');
    } });
  }
  /** Alte Klebenaht bis auf einen dünnen Rest abziehen. Darauf hält der neue Kleber am besten. */
  function abziehen(o) {
    const N = 75, B = 4, M = 9, Y = 158, HEB = 46, g = S.glas(o.j), h = Array.from({ length: N }, (_, i) => 8.4 + Math.sin(i * .5 + 1) * .9 + rnd(-.5, .5)), ruf = melder(), f0 = o.j.farbe; let lx = null;
    const svg = rahmen('abziehen', { titel: 'Alte Klebenaht abziehen', text: 'Zieh die Klinge von links nach rechts. Ein bis zwei Millimeter vom alten Kleber sollen stehen bleiben, darauf hält der neue am besten. Zu tief, und du kratzt am Blech.', ...o },
      `${grundbild('#dfe4da')}<rect x="-40" y="${Y}" width="380" height="12" fill="${f0}" stroke="${O}" stroke-width="1.500"/><rect x="-40" y="${Y + 12}" width="380" height="200" fill="#8d979b"/><path id="an" fill="#14181a" stroke="${O}" stroke-width="1.500"/><path id="al" fill="none" stroke="#59646a" stroke-width="2.500"/>${[0, 1, 2, 5, 10].map((m) => L(`M-6 ${Y - m * M}H${m === 1 || m === 2 ? 9 : 7}`, ROT, 2)).join('')}${tx(12, Y - 2 * M - 2, '2 mm', 15, ROT, 'start')}${tx(12, Y - 10 * M + 5, '10 mm', 15, ROT, 'start')}<g id="ak"><path d="M0 0L-20 -5L-96 -52L-88 -66L-14 -17Z" fill="#dfe5e7" stroke="${O}" stroke-width="1.800"/><path d="M-88 -46L-140 -78L-132 -92L-80 -60Z" fill="${BLAU}" stroke="${O}" stroke-width="1.800"/></g>${balken}`, reihe(taste('Reicht so', 'gk', 'hell')));
    const dick = () => h.filter((x) => x > 2.75).length / N, mal = () => { const d = h.map((x, i) => `${i * B} ${f1(Y - x * M)}L${(i + 1) * B} ${f1(Y - x * M)}`).join('L'); at('#an', { d: `M0 ${Y}L${d}L300 ${Y}Z` }); at('#al', { d: `M${d}` }); fort(1 - dick()); };
    const klinge = (q) => drehe('#ak', `translate(${q.map(f1)})`); klinge([30, 40]); mal();
    const ende = () => { const q = dick(), k = g.kratzer.length; schluss(q > .25 ? 2 : q > .06 ? 1 : 0, q > .06 ? 'Stellenweise ist noch zu viel drauf. Dort steht die neue Scheibe ab.' : k ? 'Dünn und gleichmäßig. Der Lack hat aber etwas abbekommen.' : 'Dünn, gleichmäßig und fest. So soll es sein.'); }; $('#gk').onclick = () => { if (!vorbei()) ende(); };
    const ziel = (p) => [enge(p[0], 0, 300), Math.min(Y + 3, p[1] - HEB)];
    finger(svg, { ab: (p) => { const q = ziel(p); lx = q[0]; klinge(q); }, zug: (p) => {
      if (vorbei()) return; const q = ziel(p), mm = Math.max(0, (Y - q[1]) / M), a = Math.max(0, Math.floor(Math.min(lx, q[0]) / B) - 1), b = Math.min(N - 1, Math.floor(q[0] / B)); klinge(q);
      if (q[0] > lx) { let ab = 0; for (let i = a; i <= b; i++) if (mm < h[i]) { ab += h[i] - mm; h[i] = mm; } if (ab > .5) { mal(); if (Math.random() < .2) Ton.wisch(); } if (mm < .4 && ruf('Kratz! Die Klinge war am Blech.')) g.kratzer.push([.06 + b / N * .88, 0]); }
      lx = q[0]; if (!dick()) ende();
    } });
  }
  /** Primer auf jeden Kratzer. Ohne Kratzer gibt es hier nichts zu tun. */
  function grundieren(o) {
    const c = o.c, j = o.j, k = S.glas(j).kratzer; if (!k.some((x) => !x[1])) return o.fertig(0); const ort = k.map(([s]) => S.punkt(c, s, -4)); let selbst = false;
    const svg = rahmen('grundieren', { titel: 'Kratzer grundieren', text: 'Blankes Blech rostet unter dem Kleber weiter, bis sich die Naht hebt. Tupf Primer auf jeden Kratzer, den du findest.', ...o, fertig: (q) => { if (!selbst) k.forEach((x) => { x[1] = 1; }); o.fertig(q); } },
      `${blick(c, j, ['rahmen'])}<g id="gr"></g><g id="gp" opacity="0"><path d="M0 0L7 -5L56 -66L46 -74L-2 -8Z" fill="#b98a52" stroke="${O}" stroke-width="1.600"/><path d="M0 0q-9 6 -5 11q7 1 12 -8z" fill="#14181a"/></g>`, reihe(taste('Fertig')), S.ausschnitt(c));
    const mal = () => { $('#gr').innerHTML = teil('glas.rahmen').d(c, j); }; mal();
    const tupf = (p) => { if (vorbei()) return; at('#gp', { opacity: 1, transform: `translate(${p.map(f1)})` }); let neu = 0; ort.forEach((q, i) => { if (!k[i][1] && Math.hypot(q[0] - p[0], q[1] - p[1]) < 15) { k[i][1] = 1; neu = 1; } }); if (neu) { Ton.wisch(); mal(); } };
    finger(svg, { ab: tupf, zug: tupf, auf: () => at('#gp', { opacity: 0 }) }); $('#gk').onclick = () => { const q = k.filter((x) => !x[1]).length; selbst = true; schluss(q ? 1 : 0, q ? 'Nicht jeder Kratzer hat Farbe bekommen.' : 'Jeder Kratzer ist zu. Drei Minuten ablüften, dann kommt der Kleber.'); };
  }
  /** Kleberaupe rund um die Scheibe. Der Kleber bestimmt, wie lange das Auto danach stehen muss. */
  function raupe(o) {
    const nimm = (id) => () => UI.mitStoff(id, () => legen(o, id), o.ab);
    UI.frage('<h2>Welcher Kleber?</h2><p>Halten tun beide gleich gut. Bis er fest genug ist, darf das Auto nicht vom Platz.</p>', [['Normaler<small>4 Stunden</small>', nimm('kleber')], ['Schneller<small>1 Stunde</small>', nimm('kleberx')], ['Zurück', o.ab, 'hell']]);
  }
  function legen(o, id) {
    const c = o.c, j = o.j, g = S.glas(j), l = punkte(S.umriss(c, 3, 5)), N = l.length - 1, s = spur(l), ruf = melder(900); g.frisch = id; g.luecke = 0; let duenn = 0, stueck = 0, an = false;
    const svg = rahmen('raupe', { titel: 'Kleberaupe legen', text: 'Zieh die Raupe in einem Zug und mit gleichem Tempo rundherum. Wo man absetzt, bleibt leicht ein Loch. Beginn am gelben Punkt.', ...o },
      `${blick(c, j)}<path d="${weg(l)}" fill="none" stroke="${GELB}" stroke-width="2" stroke-dasharray="6 6" opacity=".9"/><g id="rp"></g>${anfasser('ra')}`, '', S.ausschnitt(c));
    const kopf = () => drehe('#ra', `translate(${l[s.ort()].map(f1)})`); kopf();
    const perle = (i, r) => $('#rp').insertAdjacentHTML('beforeend', `<circle cx="${f1(l[i][0])}" cy="${f1(l[i][1])}" r="${f1(r)}" fill="#0d1011"/><circle cx="${f1(l[i][0] - 1)}" cy="${f1(l[i][1] - 1.5)}" r="${f1(r * .36)}" fill="#6b767a"/>`);
    finger(svg, {
      ab: (p) => {
        s.los(); const i = s.ort(), nah = (n) => Math.hypot(l[n][0] - p[0], l[n][1] - p[1]); an = nah(i) < 30; if (!an) return sag('Setz am gelben Punkt an.'); if (!i) return;
        // Ein Stück zurück auf die fertige Raupe setzen, dann schließt sie sich wieder
        if (Array.from({ length: Math.min(7, i) }, (_, n) => i - 2 - n).filter((n) => n >= 0).some((n) => nah(n) < nah(i))) return sag('Überlappt angesetzt, gut.', 'gut'); stueck++; Ton.nein(); sag('Stumpf angesetzt. Da bleibt gern ein Loch.', 'rot');
      },
      auf: () => { an = false; },
      zug: (p) => {
        if (vorbei() || !an) return; const i = s.ort(), { n, fern, tempo } = s.zug(p); if (fern > 24) { if (fern > 55) ruf('Zurück zum gelben Punkt und von dort weiter.'); return; } if (n <= i) return;
        if (tempo > 430) { duenn += n - i; ruf('Langsamer! Die Raupe wird zu dünn.'); } const zu = s.weiter(n); for (let q = i + 1; q <= n; q++) perle(q, enge(6.6 - tempo / 105, 1.6, 6)); if (Math.random() < .25) Ton.blubb(); kopf(); if (!zu) return;
        g.luecke = stueck + (duenn / N > .1 ? 1 : 0); schluss(g.luecke ? 1 : 0, g.luecke ? 'Rundherum, aber nicht überall gleich dick.' : 'Eine Raupe in einem Zug, überall gleich dick.');
      },
    });
  }
  function einsetzen(o) {
    const c = o.c, j = o.j, g = S.glas(j), neu = o.neuteil ? { ...j, neu: { ...j.neu, 'glas.frontscheibe': 1 } } : j, [, , t, b] = S.FORM[c.id], my = (t + b) / 2; g.schief = 0; let x = seite() * rnd(20, 34), y = -rnd(14, 22), w = seite() * rnd(2.4, 4);
    const heber = [-62, 62].map((d) => `<g transform="translate(${S.CX + d} ${my + 8})">${disc(0, -17, 13, '#2b3236')}${disc(0, 17, 13, '#2b3236')}<path d="M0 -20V20" stroke="${O}" stroke-width="13" stroke-linecap="round"/><path d="M0 -20V20" stroke="${ROT}" stroke-width="9" stroke-linecap="round"/></g>`).join('');
    const svg = rahmen('einsetzen', { titel: 'Scheibe einsetzen', text: 'Zwei Saugheber tragen die Scheibe. Schieb und dreh sie, bis der Spalt rundherum gleich breit ist. Erst dann andrücken, der Kleber packt sofort.', ...o },
      `${blick(c, j, ['frontscheibe'])}<path d="${S.umriss(c, 3, 5)}" fill="none" stroke="#0d1011" stroke-width="9"/><g id="ns">${teil('glas.frontscheibe').d(c, neu)}${heber}</g>`, reihe(taste('Links drehen', 'gl', 'hell'), taste('Rechts drehen', 'gr', 'hell')) + reihe(taste('Andrücken')), S.ausschnitt(c));
    const mal = () => drehe('#ns', `translate(${f1(x)} ${f1(y)}) rotate(${w.toFixed(2)} ${S.CX} ${my})`); mal();
    finger(svg, { zug: (p, d) => { if (vorbei()) return; x = enge(x + d[0], -60, 60); y = enge(y + d[1], -50, 50); mal(); } });
    [['#gl', -.6], ['#gr', .6]].forEach(([q, d]) => { $(q).onclick = () => { if (vorbei()) return; w = enge(w + d, -6, 6); Ton.raste(); mal(); }; });
    $('#gk').onclick = () => { if (vorbei()) return; const a = Math.max(Math.abs(x), Math.abs(y)), k = Math.abs(w), f = a <= 4 && k <= .7 ? 0 : a <= 8 && k <= 1.5 ? 1 : 2; Ton.klong(); g.schief = f > 1 ? 1 : 0; if (!f) { x = y = w = 0; mal(); } schluss(f, ['Sitzt. Rundherum derselbe Spalt.', 'Sitzt. Der Spalt ist nicht ganz gleich, aber dicht.', 'Sie sitzt schief, und der Kleber hat schon angezogen.'][f]); };
  }

  // ---------- Regensensor: Gelkissen ohne Luft andrücken ----------
  function kissen(o) {
    const X = 150, Y = 106, R = 70, luft = []; let front = X - R, t0 = 0, tempo = 0;
    const svg = rahmen('kissen', { titel: 'Gelkissen andrücken', text: 'Setz den Sensor links an und roll ihn langsam nach rechts ab. So schiebt das Gel die Luft vor sich her. Zu schnell, und Blasen bleiben stecken.', ...o },
      `${grundbild('#14181a')}<defs><clipPath id="kc"><rect id="kq" x="0" y="0" width="0" height="220"/></clipPath></defs>${disc(X, Y, R + 10, '#2b3438')}${disc(X, Y, R, '#a9c2c4')}<path d="M${X - 40} ${Y - 40}q30 -18 62 -4" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6"/><g clip-path="url(#kc)">${disc(X, Y, R, '#5d4a63')}${disc(X, Y, 26, '#3a2f40')}</g><g id="kl"></g><path id="kf" d="M0 ${Y - R}V${Y + R}" stroke="#d8c9de" stroke-width="4" opacity=".8"/>${balken}`);
    const mal = () => { at('#kq', { width: f1(front) }); drehe('#kf', `translate(${f1(front)} 0)`); fort((front - X + R) / 2 / R); }; mal();
    finger(svg, { ab: () => { t0 = performance.now(); tempo = 0; }, zug: (p) => {
      if (vorbei()) return; const t = performance.now(), d = p[0] - front; tempo = tempo * .6 + Math.max(0, d) / Math.max(8, t - t0) * 400; t0 = t; if (d <= 0 || d > 45 || Math.abs(p[1] - Y) > R + 25) return;
      const h = Math.sqrt(Math.max(0, R * R - (p[0] - X) ** 2)); if (tempo > 170 && h > 12 && (!luft.length || p[0] - luft[luft.length - 1] > 9)) { luft.push(p[0]); $('#kl').insertAdjacentHTML('beforeend', `<circle cx="${f1(p[0] - 3)}" cy="${f1(Y + rnd(-h, h) * .8)}" r="${f1(rnd(3, 6.5))}" fill="#eaf3f5" stroke="#8fa9b2" stroke-width="1"/>`); Ton.blubb(); if (luft.length === 1) sag('Zu schnell! Da steckt schon eine Blase.', 'rot'); }
      front = Math.min(X + R, p[0]); mal(); if (front < X + R - 1) return; const n = luft.length; schluss(n > 3 ? 2 : n ? 1 : 0, n > 3 ? 'Voller Blasen. Für den Sensor sieht das aus wie Regen.' : n ? 'Ein paar kleine Blasen am Rand. Das geht noch.' : 'Keine einzige Blase.');
    } });
  }

  // ---------- Frontkamera einmessen ----------
  function tafel(o) {
    if (o.c.id === 'model3') return anlernfahrt(o);
    const c = o.c, w = Aufsicht.OBEN[c.id].w, k = 58 / w, F = 150, SOLL = 62, MM = 5; let x = seite() * rnd(12, 24), l = seite() * rnd(8, 18), r = -Math.sign(l) * rnd(6, 16), griff = '', misst = 0, f = 0;
    const kasten = (cx, y, id, b = 38) => `<rect x="${cx - b}" y="${y - 15}" width="${2 * b}" height="24" rx="7" fill="#1b2224"/>${tx(cx, y + 3, '', 17, '#8fe0a0', 'middle', `id="${id}"`)}`;
    const svg = rahmen('tafel', { titel: 'Kamera einmessen', text: 'Die Tafel muss 1500 mm vor dem Auto stehen, links und rechts gleich weit und genau mittig. Links oder rechts anfassen verschiebt diese Seite, in der Mitte anfassen die ganze Tafel.', ...o },
      `${grundbild('#b4b9b3')}<path d="M150 -20V230" stroke="#fff" stroke-width="2" stroke-dasharray="8 7" opacity=".8"/><g transform="translate(150 ${F}) rotate(90) scale(${k.toFixed(3)})">${Aufsicht.oben(c, o.j)}</g><path id="t1" stroke="${ROT}" stroke-width="2"/><path id="t2" stroke="${ROT}" stroke-width="2"/><g id="tb"><path id="tt" stroke="${O}" stroke-width="15" stroke-linecap="round"/><path id="tu" stroke="#fff" stroke-width="11" stroke-linecap="round"/><path id="tm" stroke="${O}" stroke-width="7" stroke-dasharray="7 7"/></g>${kasten(48, 118, 'tl')}${kasten(252, 118, 'tr')}${kasten(150, 34, 'tc', 52)}${balken}`, reihe(taste('Einmessen')));
    const mm = (y) => Math.round(1500 + (SOLL - y) * MM), mal = () => {
      const a = [92 + x, SOLL + l], b = [208 + x, SOLL + r], d = `M${a.map(f1).join(' ')}L${b.map(f1).join(' ')}`; ['#tt', '#tu', '#tm'].forEach((q) => at(q, { d })); at('#t1', { d: `M92 ${F + 16}V${f1(a[1])}` }); at('#t2', { d: `M208 ${F + 16}V${f1(b[1])}` });
      $('#tl').textContent = `${mm(a[1])} mm`; $('#tr').textContent = `${mm(b[1])} mm`; const q = Math.round(x * MM); $('#tc').textContent = q ? `${Math.abs(q)} mm ${q > 0 ? 'rechts' : 'links'}` : 'mittig';
    }; mal();
    finger(svg, { ab: (p) => { griff = p[0] < 112 + x ? 'l' : p[0] > 188 + x ? 'r' : 'm'; }, zug: (p, d) => { if (vorbei() || misst) return; if (griff === 'l') l = enge(l + d[1] * .4, -34, 40); else if (griff === 'r') r = enge(r + d[1] * .4, -34, 40); else x = enge(x + d[0] * .4, -40, 40); mal(); } });
    $('#gk').onclick = () => {
      if (vorbei() || misst) return; const a = mm(SOLL + l), b = mm(SOLL + r), q = Math.round(x * MM), nein = Math.abs(a - 1500) > 8 ? `links sind es ${a} mm` : Math.abs(b - 1500) > 8 ? `rechts sind es ${b} mm` : Math.abs(q) > 8 ? `die Tafel steht ${Math.abs(q)} mm neben der Mitte` : '';
      if (nein) { f++; Ton.nein(); return sag(`Der Tester bricht ab: ${nein[0].toUpperCase()}${nein.slice(1)}.`, 'rot'); } misst = .01; Ton.klick(); sag('Die Kamera schaut auf das Muster und rechnet …'); $('#gk').disabled = true;
    };
    takt(svg, (dt) => { if (vorbei()) return false; if (!misst) return true; misst += dt / 1.7; fort(misst); if (misst < 1) return true; schluss(f > 2 ? 1 : 0, 'Eingemessen. Jetzt weiß sie wieder, wo geradeaus ist.'); return false; });
  }
  /** Tesla: Die Kameras lernen unterwegs, auf einer Straße mit klaren Linien. */
  function anlernfahrt(o) {
    let x = 0, trieb = 0, q = 0, weit = 0, aus = 0, warn = 0, t = 0;
    const svg = rahmen('tafel', { titel: 'Kameras anlernen', text: 'Dieses Auto lernt beim Fahren. Such eine gerade Straße mit klaren Linien und halt es mit dem Finger ruhig in der Mitte der Spur.', ...o },
      `${grundbild('#6f7a76')}<rect x="78" y="-20" width="144" height="440" fill="#565f5d"/><path d="M84 -20V420M216 -20V420" stroke="#fff" stroke-width="5"/><path id="sl" d="M150 -80V420" stroke="#fff" stroke-width="3" stroke-dasharray="1 0" opacity="0"/><g id="sb"></g><g id="sc"><g transform="translate(0 96) rotate(90) scale(.36)">${Aufsicht.oben(o.c, o.j)}</g></g>${balken}`);
    finger(svg, { zug: (p, d) => { x += d[0] * .7; } });
    takt(svg, (dt) => {
      if (vorbei()) return false; t += dt; trieb += (Math.sin(t * .9) * 26 + Math.sin(t * 2.1) * 14 - trieb) * dt * 2; x = enge(x + trieb * dt, -46, 46); weit = (weit + dt * 190) % 60; drehe('#sc', `translate(${f1(150 + x)} 0)`);
      $('#sb').innerHTML = Array.from({ length: 6 }, (_, i) => `<path d="M60 ${f1(i * 60 + weit - 60)}v18M240 ${f1(i * 60 + weit - 60)}v18" stroke="#e9ecdf" stroke-width="5"/>`).join('');
      if (Math.abs(x) < 13) q += dt / 7; else { aus += dt; if (t - warn > 1.6) { warn = t; Ton.nein(); sag('Zurück in die Mitte, sonst lernt sie nichts.', 'rot'); } } fort(q); if (q < 1) return true; schluss(aus > 4 ? 1 : 0, 'Gelernt. Nach gut dreißig Kilometern liegen die Linien richtig.'); return false;
    });
  }

  // ---------- Wischer und Spritzdüse einstellen ----------
  /** teil: lage = Stellung in Ruhe, lippe = Winkel der Wischlippe */
  function armwinkel(o) {
    const c = o.c, j = o.j;
    if (o.phase === 'lage') {
      const W = S.wischer(c), marke = W.map((w) => S.enden(w)[w.s < 0 ? 0 : 1]), ohne = { ...j, raus: j.raus.filter((k) => !/^glas\.(arme|blaetter)$/.test(k)) };
      return einstellen('armwinkel', { titel: 'Arme aufsetzen', text: 'Zieh nach rechts oder links und dreh die Arme auf ihrer Verzahnung, bis die Blätter genau an den kleinen Strichen im Glas liegen. Dann festziehen.', ...o }, {
        bild: `${blick(c, ohne, ['arme', 'blaetter'])}${marke.map(([x, y]) => L(`M${f1(x)} ${f1(y - 9)}V${f1(y + 9)}`, '#fff', 3.5)).join('')}${W.map((w, i) => `<g id="ww${i}">${S.arm(w)}${S.blatt(w)}</g>${S.nabe(w)}`).join('')}`,
        mal: (v) => W.forEach((w, i) => drehe(`#ww${i}`, S.dreh(w, (v - .3) * 46))), start: .82, ziel: .3, tol: .045, weg: 0, zug: 330, vb: S.ausschnitt(c), lose: 'Zu tief. Unten schlagen die Blätter gegen die Abdeckung.', fest: 'Zu hoch. So stehen die Blätter vor den Augen.', gut: 'Genau an der Marke, mit 20 Nm fest.' });
    }
    return einstellen('armwinkel', { titel: 'Wischlippe ausrichten', text: 'Verdreh das Ende vom Arm ein wenig mit dem Schlüssel. Die Lippe muss senkrecht auf dem Glas stehen, dann kippt sie bei jedem Richtungswechsel um und wird immer gezogen.', ...o }, {
      bild: `${grundbild('#4d5654')}<rect x="-40" y="164" width="380" height="16" fill="#c3dde0"/><rect x="-40" y="180" width="380" height="5" fill="#e9d9a0"/><rect x="-40" y="185" width="380" height="16" fill="#c3dde0"/><path d="M150 66V160" stroke="#fff" stroke-width="2" stroke-dasharray="6 6" opacity=".55"/><g id="wl">${box(112, 34, 76, 24, 6, '#262d30')}${box(134, 56, 32, 20, 4, '#39434a')}<path d="M140 76H160L158 92L156 108H153L151.500 160H148.500L147 108H144L142 92Z" fill="#14181a" stroke="${O}" stroke-width="1.500"/><path d="M186 38H270V54H186Z" fill="${BLAU}" stroke="${O}" stroke-width="2"/></g>`,
      mal: (v) => drehe('#wl', `rotate(${f1((v - .5) * 56)} 150 160)`), start: .14, ziel: .5, tol: .05, weg: 0, zug: 300, lose: 'Die Lippe hängt nach links. So wird sie in einer Richtung geschoben und rattert.', fest: 'Die Lippe hängt nach rechts. So wird sie in einer Richtung geschoben und rattert.', gut: 'Senkrecht. Sie kippt leise um.' });
  }
  function strahl(o) {
    const c = o.c, [, , t, b] = S.FORM[c.id], x = c.id === 'twingo' ? S.CX - 10 : S.CX + 18, y = b + 32, ziel = [t + 20, b + 20];
    einstellen('strahl', { titel: 'Düse freistechen und einstellen', text: 'Das Loch ist wieder offen. Schieb die kleine Kugel mit der Nadel, bis die Strahlen die Mitte der Scheibe treffen. Bei Tempo drückt sie der Wind ein Stück nach unten.', ...o }, {
      bild: `${blick(c, o.j)}<path id="s1" fill="none" stroke="#bfe6f4" stroke-width="4.500" stroke-linecap="round"/><path id="s2" fill="none" stroke="#bfe6f4" stroke-width="4.500" stroke-linecap="round"/><g id="s3">${[-52, 52].map((d) => `<ellipse cx="${d}" rx="19" ry="8" fill="#e6f4f8" opacity=".85"/>`).join('')}</g>`,
      mal: (v) => { const h = ziel[1] + (ziel[0] - ziel[1]) * v; drehe('#s3', `translate(${x} ${f1(h)})`); at('#s1', { d: `M${x - 4} ${y}Q${x - 30} ${f1(h - 14)} ${x - 52} ${f1(h)}` }); at('#s2', { d: `M${x + 4} ${y}Q${x + 30} ${f1(h - 14)} ${x + 52} ${f1(h)}` }); },
      start: .1, ziel: .52, tol: .08, weg: 0, zug: 300, vb: S.ausschnitt(c), lose: 'Zu tief. Bei Tempo trifft das Wasser nur die Haube.', fest: 'Zu hoch. Das Wasser fliegt übers Dach.', gut: 'Beide Strahlen treffen die Mitte.' });
  }

  // ---------- Bilder für die allgemeinen Handspiele (siehe griffplan.js) ----------
  /** Das kleine Fenster vor der Kamera, stark vergrößert und von innen gesehen */
  S.fensterbild = () => `${grundbild('#14181a')}<path d="M62 48H238L252 178H48Z" fill="#8fb3b8" stroke="${O}" stroke-width="3"/><path d="M84 160L130 60H152L106 160Z" fill="#fff" opacity=".35"/><path d="M40 30H260M36 194H264" stroke="#2b3438" stroke-width="7" stroke-dasharray="1 13" stroke-linecap="round"/>`;
  /** Welle vom Wischerarm, aus ihrer Buchse gezogen */
  S.wellenbild = () => `${grundbild()}${box(30, 97, 240, 30, 5, 'url(#mStahl)')}<path d="M262 97h26v30h-26z" fill="#8d979b" stroke="${O}" stroke-width="1.600"/>${Array.from({ length: 6 }, (_, i) => L(`M${266 + i * 4} 98V126`, O, 1)).join('')}${box(2, 88, 34, 48, 6, 'url(#mGuss)')}${box(90, 168, 130, 44, 8, 'url(#mAlu)')}<ellipse cx="220" cy="190" rx="9" ry="17" fill="#1f2426"/>`;
  S.motorbild = () => `${grundbild('#4d5654')}<g transform="translate(150 60) scale(2.1)">${S.MOTOR}</g>`;

  /** Kugelgelenk im Wischergestänge: Pfanne von der Kugel hebeln oder wieder aufdrücken */
  Griff.PRESSEN.kugel = {
    bild: (o) => `${grundbild()}${box(-20, 150, 190, 26, 10, 'url(#mStahl)')}${disc(140, 163, 30, 'url(#mStahl)')}<path d="M131 163L134 118H146L149 163Z" fill="#c9d1d4" stroke="${O}" stroke-width="2"/>${disc(140, 106, 19, '#e4e9ea')}<circle cx="134" cy="99" r="5" fill="#fff" opacity=".8"/><g id="ku"><path fill-rule="evenodd" d="M96 62H184V118H161A21 21 0 1 0 119 118H96Z" fill="#e9e7df" stroke="${O}" stroke-width="2"/><path d="M184 74H320V106H184Z" fill="#8d979b" stroke="${O}" stroke-width="2"/></g>${o.rein ? '' : `<path id="kh" d="M60 206L122 124L134 132L78 214Z" fill="${BLAU}" stroke="${O}" stroke-width="2"/>`}`,
    mal: (p, v, o) => { drehe('#ku', `translate(0 ${o.rein ? -46 * (1 - p) + v * 2 : p >= 1 ? -48 : -p * 7 - v * 4})`); if (!o.rein) drehe('#kh', `rotate(${f1(-v * 9)} 122 128)`); },
  };

  Object.assign(Griff, { schablone, schlauch, wischprobe, klebeband, harz, schnitt, abziehen, grundieren, raupe, einsetzen, kissen, tafel, armwinkel, strahl });
})();
