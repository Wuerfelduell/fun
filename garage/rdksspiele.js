/* Handspiele zur Reifendruckkontrolle (rdks.js).
   Prüfungen: rdlampe (Lampe im Zeitraffer), rdmenue (Bordmenü), rdtrigger (Sensoren anfunken).
   Arbeit:    reifenpumpen (alle vier auf Druck), rdspeichern (Taste halten, bis es piept), rdanlernen (Räder der Reihe nach), kerndreh (Ventileinsatz heraus oder hinein).
   Welches Teil welches Spiel bekommt, steht am Ende. */
(() => {
  const { enge, brumm, takt, finger, halten, kreisen, rahmen, vorbei, sag, tx, taste, reihe, balken, fort, grundbild } = Griff, { box, disc, ring, P } = Zeichne;
  const { $, O, GELB, GRUEN, ROT, STAHL, NACHT, rnd, f1, wahl, waehlt, falsch } = Griff.helfer, { werte, funk, RAD, zeichen, SEIT, LAMPE } = Rdks;
  const GRUND = '#4d5654', MATT = '#9fb3a6', HELL = '#dfe8e2', AUS = '#46524f', GUMMI = '#1f2426', MESSING = '#d9a93c';
  const ende = (f, t) => Griff.schluss(Math.min(3, f), t), wieder = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join(''), PLATZ_UNTEN = '<div id="la" style="display:contents"></div>', gross = (t) => t[0].toUpperCase() + t.slice(1);
  /** Am Schluss einer Prüfung steht genau das, was auch im Prüfbericht steht */
  const fertig = (o, f) => ende(f, PROBEN[o.pid].befund(werte(o.j), o.c));
  const spalten = (n, l) => wahl(l).replace('gangwahl"', `gangwahl" style="grid-template-columns:repeat(${n},1fr);grid-auto-flow:row"`);
  /** Eine Frage stellen und erst weitergehen, wenn die Antwort stimmt */
  const frag = (text, n, liste, soll, tipp, weiter, zaehl) => { sag(text, 'gut'); $('#la').innerHTML = spalten(n, liste); waehlt((q) => { if (vorbei()) return; if (q !== soll) { zaehl(q); return falsch(tipp); } Ton.klack(); weiter(); }); };
  /** Bildschirm vom Tester oder vom Bordcomputer */
  const schirm = (x, y, b, h, innen = '') => box(x, y, b, h, 9, '#3a4347', 1.6) + `<rect x="${x + 7}" y="${y + 7}" width="${b - 14}" height="${h - 14}" rx="4" fill="${NACHT}"/>` + innen;

  // ---------- Zündung ein: Was macht die Lampe in den ersten zwei Minuten? ----------
  function rdlampe(o) {
    const d = werte(o.j); let lauf = -1, f = 0, gefragt = false;
    const uhr = (x) => `${disc(x, 106, 58, '#11181b', 2.4)}${ring(x, 106, 50, 2, '#39474b')}${wieder(11, (i) => `<path d="M${x} 62v8" stroke="${MATT}" stroke-width="2" transform="rotate(${-135 + i * 27} ${x} 106)"/>`)}<path d="M${x} 110V66" stroke="${ROT}" stroke-width="3.4" stroke-linecap="round" transform="rotate(-135 ${x} 106)"/>${disc(x, 106, 6, '#39474b', 1)}`;
    const svg = rahmen('rdlampe', { neu: 1, ...o, text: 'Dreh die Zündung ein und schau zwei Minuten lang auf die Lampe in der Mitte. Die Uhr läuft im Zeitraffer.' },
      `${grundbild('#2c3634')}<path d="M8 178V96Q8 34 70 34H230Q292 34 292 96V178Z" fill="#1c2427" stroke="${O}" stroke-width="2.400"/>${uhr(76)}${uhr(224)}<g id="rl"></g>${tx(150, 166, '0:00', 20, HELL, 'middle', 'id="rz"')}${balken}`, `<div id="la" style="display:contents">${reihe(taste('Zündung ein'))}</div>`);
    const mal = (an) => { $('#rl').innerHTML = zeichen(150, 106, 1.7, an ? GELB : AUS); }; mal(false);
    const an = (s) => (s < 0 ? false : s < 3 ? true : d.lampe === 'test' ? false : d.lampe === 'an' ? true : s < 70 ? Math.floor(s / 3.2) % 2 === 0 : true);
    const los = () => { lauf = 0; Ton.klack(); };
    const frage = () => { gefragt = true; frag('Zwei Minuten sind um. Was hat die Lampe gemacht?', 3, [['an', 'Gleich dauernd an'], ['test', 'Kurz an, dann aus'], ['blinkt', 'Erst geblinkt, dann an']], d.lampe, 'Das war etwas anderes. Schau gleich noch einmal hin.', () => fertig(o, f), () => { f++; lauf = 0; }); };
    $('#gk').onclick = () => { if (vorbei() || lauf >= 0) return; los(); sag('Beim Einschalten leuchtet sie immer kurz. Was macht sie danach?'); $('#la').innerHTML = ''; };
    let hell = false;
    takt(svg, (dt) => {
      if (vorbei()) return false; if (lauf < 0) return true; lauf = Math.min(120, lauf + dt * (lauf < 3 ? 1.5 : 21)); const jetzt = an(lauf); if (jetzt !== hell) { hell = jetzt; mal(hell); if (lauf > 3 && lauf < 72) Ton.tack(.25); }
      $('#rz').textContent = `${Math.floor(lauf / 60)}:${String(Math.floor(lauf % 60)).padStart(2, '0')}`; fort(lauf / 120); if (lauf >= 120 && !gefragt) frage(); return true;
    });
  }

  // ---------- Bordmenü: die richtige Seite finden und lesen ----------
  const ALTER = { nachher: ['vor 5 Monaten', 'vor 5 Monaten'], vorher: ['vor 14 Monaten', 'vor 3 Wochen'], gestern: ['gestern, 18:40', 'vor 5 Monaten'], heute: ['heute', 'vor 5 Monaten'] };
  /** Auto von oben, vorn ist oben. rad(i) = Mitte vom Rad i in der Reihenfolge von RAD */
  const vonOben = (c, j, x, y, hoch) => { const k = hoch / c.L, b = c.id === 'smart' ? 74 : 86, rad = (i) => [x + (i % 2 ? 1 : -1) * b * k, y + (i < 2 ? c.fo : c.fo + c.wb) * k]; return { rad, k, bild: `${wieder(4, (i) => { const [a, e] = rad(i); return box(a - 6, e - 15, 12, 30, 4, GUMMI, 1.4); })}<g transform="translate(${x} ${y}) rotate(90) scale(${f1(k * 1000) / 1000})">${Aufsicht.oben(c, j)}</g>` }; };
  function rdmenue(o) {
    const c = o.c, d = werte(o.j), mit = funk(c), zeig = (l) => l.map((x) => (x === '' ? '– –' : Luft.bar(x))); let f = 0, seite = 0;
    rahmen('rdmenue', { neu: 1, ...o, text: 'Such im Bordcomputer die Seite über die Reifen.' }, `${grundbild('#39433f')}${schirm(20, 22, 260, 176)}<g id="rm"></g>${balken}`, `<div id="la" style="display:contents">${spalten(4, [['radio', 'Radio'], ['auto', 'Fahrzeug'], ['tel', 'Telefon'], ['navi', 'Karte']])}</div>`);
    const zeilen = (kopf, l) => { $('#rm').innerHTML = tx(150, 56, kopf, 17, MATT) + l.map((t, i) => tx(56, 90 + i * 27, t, 17, HELL, 'start')).join(''); }; zeilen('Hauptmenü', ['Radio', 'Telefon', 'Karte', 'Fahrzeug']);
    const V = vonOben(c, o.j, 150, 36, 134);
    const werteSeite = (l, zeit) => { $('#rm').innerHTML = V.bild + zeig(l).map((t, i) => tx(i % 2 ? 236 : 64, V.rad(i)[1] + 8, t, 27, t === '– –' ? GELB : '#fff')).join('') + tx(150, 186, zeit, 12.5, MATT); };
    const lies = () => {
      if (!mit) {
        const [sp, re] = o.j.gratis && d.seit === 'vorher' ? [ALTER.vorher[0], 'vor einer Woche'] : ALTER[d.seit]; $('#rm').innerHTML = zeichen(62, 66, 1.4, d.lampe === 'an' ? GELB : AUS) + tx(92, 62, 'Reifendruck gespeichert', 14, MATT, 'start') + tx(92, 86, sp, 21, '#fff', 'start') + `<g transform="rotate(-3 150 150)">${box(52, 112, 196, 72, 3, '#f8f9f4', 1.4)}${tx(64, 134, 'Rechnung aus dem Handschuhfach', 11.5, '#5d6b62', 'start')}${tx(64, 154, 'Reifen neu, montiert', 15, O, 'start')}${tx(64, 175, re, 17, O, 'start')}</g>`;
        return frag('Wurde nach den neuen Reifen noch gespeichert?', 2, [['ja', 'Ja'], ['nein', 'Nein']], d.seit === 'vorher' ? 'nein' : 'ja', 'Vergleich die beiden Zeiten: Was war zuerst, die Reifen oder das Speichern?', () => fertig(o, f), () => { f++; });
      }
      const krank = d.tacho.map((x, i) => (x === '' || x < 2 ? i : -1)).filter((i) => i >= 0), soll = !krank.length ? 'keiner' : krank.length > 1 ? 'alle' : String(krank[0]);
      const frage = () => frag('Vorn ist oben. Welches Rad fällt auf?', 3, [['0', 'Vorn links'], ['1', 'Vorn rechts'], ['alle', 'Alle vier'], ['2', 'Hinten links'], ['3', 'Hinten rechts'], ['keiner', 'Keines']], soll, 'Rund 2,3 bar sind richtig. Zwei Striche heißen, dass nichts ankommt.', () => fertig(o, f), () => { f++; });
      if (!d.warm) { werteSeite(d.tacho, 'Reifendruck in bar'); return frage(); }
      werteSeite(d.tacho, '17:05, gerade von der Autobahn'); sag('Alle vier zeigen gleich viel, aber mehr als vorgeschrieben. Lass ihn stehen und schau dann noch einmal.', 'gut'); $('#la').innerHTML = reihe(taste('Zwei Stunden warten')); $('#gk').onclick = () => { if (vorbei()) return; Ton.klick(); d.tacho = d.bar; werteSeite(d.tacho, '19:05, die Reifen sind kalt'); frage(); };
    };
    const wahlSeite = (soll, weiter, tipp) => waehlt((q) => { if (vorbei()) return; if (q !== soll) { f++; return falsch(tipp); } Ton.klick(); fort(++seite / 3); weiter(); });
    wahlSeite('auto', () => { zeilen('Fahrzeug', ['Licht', 'Uhrzeit', 'Reifen', 'Service']); sag('Hier geht es ums Auto. Und weiter?'); $('#la').innerHTML = spalten(4, [['zeit', 'Uhrzeit'], ['reifen', 'Reifen'], ['service', 'Service'], ['licht', 'Licht']]); wahlSeite('reifen', lies, 'Die Reifen haben eine eigene Seite.'); }, 'Dort geht es nicht ums Auto selbst.');
  }

  // ---------- Sensoren anfunken: Prüfung und Anlernen teilen sich Auto und Prüfgerät ----------
  /** Prüfgerät, das man zu den Rädern zieht. halt(i, dt) läuft, solange die Antenne an Rad i ruht */
  const funker = (o, name, text, halt) => {
    const V = vonOben(o.c, o.j, 88, 20, 186), H = [226, 184]; let an = -1, weit = 0;
    const svg = rahmen(name, { neu: 1, titel: 'Sensoren anlernen', ...o, text }, `${grundbild('#7d8784')}${V.bild}${wieder(4, (i) => { const [x, y] = V.rad(i); return `<circle cx="${f1(x)}" cy="${f1(y)}" r="14" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="5 4" opacity=".85"/>`; })}<g id="rw"></g>${schirm(166, 20, 126, 132)}<g id="rt"></g><g id="rh"><g id="rf"></g><path d="M0 0L16 14" stroke="${O}" stroke-width="7" stroke-linecap="round"/>${disc(0, 0, 7, GELB, 2)}${box(10, 8, 30, 22, 5, '#3d5f7d')}</g>${balken}`, PLATZ_UNTEN);
    const mal = () => { $('#rh').setAttribute('transform', `translate(${f1(H[0])} ${f1(H[1])})`); }; mal();
    const naechst = () => { const i = [0, 1, 2, 3].find((k) => Math.hypot(H[0] - V.rad(k)[0], H[1] - V.rad(k)[1]) < 25); return i === undefined ? -1 : i; };
    const zieh = (p) => { if (vorbei()) return; H[0] = enge(p[0], 8, 282); H[1] = enge(p[1], 14, 200); mal(); an = naechst(); }; finger(svg, { ab: zieh, zug: zieh });
    takt(svg, (dt, t) => { if (vorbei()) return false; weit = an < 0 ? 0 : weit + dt; $('#rf').innerHTML = an < 0 ? '' : wieder(3, (i) => { const r = 9 + ((t * 26 + i * 8) % 24); return `<circle r="${f1(r)}" fill="none" stroke="${GELB}" stroke-width="2" opacity="${f1((1 - r / 33) * 10) / 10}"/>`; }); halt(an, weit, dt); return true; });
    return { V, zeig: (l) => { $('#rt').innerHTML = l.map(([t, col], i) => tx(180, 44 + i * 16, t, i ? 12.5 : 14, col || HELL, 'start')).join(''); }, marke: (i, t, col) => { const [x, y] = V.rad(i), a = document.getElementById(`rm${i}`); if (a) a.remove(); $('#rw').insertAdjacentHTML('beforeend', `<g id="rm${i}">${box(x + (i % 2 ? 6 : -40), y - 9, 34, 18, 5, col, 1.2)}${tx(x + (i % 2 ? 23 : -23), y + 5, t, 12.5, '#fff')}</g>`); } };
  };
  const nummer = (i, v) => { const h = Spiel.hash(`${v}${i}`); return wieder(3, () => `${Math.floor(h() * 256).toString(16).toUpperCase().padStart(2, '0')} `).trim(); };

  function rdtrigger(o) {
    const d = werte(o.j), da = new Set(), art = d.funk.find((x) => x !== 'gut') || (d.platz.some((x, i) => x !== i) ? 'quer' : 'gut'); let f = 0, gefragt = false, war = -1;
    const lies = (i) => { const a = d.funk[i], platz = a === 'fremd' || a === '315' ? 'unbekannt' : RAD[d.platz.indexOf(i)];
      if (a === 'stumm') { G.zeig([[gross(RAD[i])], ['3 Versuche', MATT], ['keine Antwort', GELB]]); G.marke(i, '– –', ROT); }
      else { G.zeig([[gross(RAD[i])], [`Nr. ${nummer(i, o.j.id)}`, MATT], [`${a === '315' ? 315 : 433} MHz`, a === '315' ? GELB : HELL], [`${Luft.bar(d.bar[i])} bar`], ['Batterie gut'], ['Platz im Auto:', MATT], [platz, platz === RAD[i] ? HELL : GELB]]); G.marke(i, a === '315' ? '315' : '433', '#2f6a49'); } };
    const G = funker(o, 'rdtrigger', 'Zieh das Prüfgerät zu jedem Rad und halt es ruhig dort, bis der Sensor antwortet.', (i, weit) => {
      if (i < 0) { war = -1; return; } if (war === i) return; if (weit < (d.funk[i] === 'stumm' ? 1.7 : .8)) return; war = i; d.funk[i] === 'stumm' ? Ton.nein() : Ton.pling(); lies(i); da.add(i); fort(da.size / 4);
      if (da.size === 4 && !gefragt) { gefragt = true; frag('Alle vier gefragt. Was stimmt nicht?', 2, [['gut', 'Alles stimmt'], ['stumm', 'Einer schweigt'], ['315', 'Falsche Frequenz'], ['fremd', 'Nummer unbekannt'], ['quer', 'Platz vertauscht']], art, 'Fahr noch einmal hin: Antwortet jeder, auf 433 MHz, und kennt ihn das Auto?', () => fertig(o, f), () => { f++; }); }
    });
    G.zeig([['Reifensensoren'], ['Antenne ans Rad', MATT], ['halten', MATT]]);
  }

  function rdanlernen(o) {
    const j = o.j, d = werte(j), FOLGE = [0, 1, 3, 2]; let k = 0, f = 0, falschAn = -1, stumm = 0;
    const zeig = () => G.zeig([['Lernmodus'], ['Nächstes Rad:', MATT], [RAD[FOLGE[k]], GELB], ['', MATT], [`${k} von 4`, MATT]]);
    const G = funker(o, 'rdanlernen', 'Zieh das Gerät zu dem Rad, das am Schirm steht, und halt es ruhig, bis das Auto hupt.', (i, weit) => {
      if (i < 0) { falschAn = -1; return; } if (k > 3) return; const soll = FOLGE[k];
      if (i !== soll) { if (weit > .7 && falschAn !== i && !document.getElementById(`rm${i}`)) { falschAn = i; f++; Ton.nein(); sag(`Das Auto wartet auf ${RAD[soll]}. Jede Nummer kommt an den Platz, der gerade dran ist.`, 'rot'); } return; }
      const schweigt = d.funk[i] === 'stumm'; if (weit < (schweigt ? 1.8 : .9)) return;
      if (schweigt) { stumm++; Ton.nein(); G.marke(i, '– –', ROT); sag(`${gross(RAD[i])} kommt nichts. Hier kann das Auto nichts lernen, es geht beim nächsten Rad weiter.`, 'rot'); } else { Ton.pfeif(420, .16, .2); brumm(20); G.marke(i, d.funk[i] === '315' ? '315' : 'ok', '#2f6a49'); sag('Es hupt kurz, die Nummer ist gespeichert.', 'gut'); }
      k++; fort(k / 4); if (k < 4) zeig(); else ende(f, stumm ? 'Drei Nummern sind gespeichert, eine fehlt.' : 'Alle vier sind gespeichert, jede an ihrem Platz.');
    }); zeig();
  }

  // ---------- Alle vier Reifen auf Druck bringen ----------
  function reifenpumpen(o) {
    const bar = werte(o.j).bar.slice(), SOLL = 2.3; let i = 0, v = bar[0], hin = 0, zeig = v, f = 0;
    const pos = (x, r) => { const a = Math.PI * (1.2 - 1.4 * x / 6); return `${f1(196 + Math.cos(a) * r)} ${f1(112 - Math.sin(a) * r)}`; }, bg = (a, b, r) => `M${pos(a, r)}A${r} ${r} 0 ${b - a > 4.2 ? 1 : 0} 1 ${pos(b, r)}`;
    const svg = rahmen('reifenpumpen', { neu: 1, titel: 'Reifen auf Druck bringen', ...o, text: 'Halt „Luft hinein“, bis genug drin ist. Solange es zischt, zeigt die Uhr den Kompressor. Sie stimmt erst, wenn du loslässt.' },
      `${grundbild('#7b8a92')}${wieder(4, (n) => `<g id="rr${n}"></g>`)}${disc(196, 112, 84, '#f8f9f4', 3)}<path d="${bg(0, 6, 68)}" fill="none" stroke="#d3d9cf" stroke-width="11"/><path d="${bg(2.2, 2.4, 68)}" fill="none" stroke="${GRUEN}" stroke-width="11"/>${wieder(7, (n) => { const [x, y] = pos(n, 50).split(' '); return tx(x, +y + 5, String(n), 14, '#5d6b62'); })}<path id="rn" d="M196 112V52" stroke="${ROT}" stroke-width="4.5" stroke-linecap="round"/>${disc(196, 112, 7, O, 0)}${tx(196, 156, '', 24, '#1f2a26', 'middle', 'id="rv"')}${tx(196, 176, '', 13, '#5d6b62', 'middle', 'id="rs"')}${balken}`,
      reihe(taste('Luft hinein', 'r1'), taste('Luft heraus', 'r0', 'hell')) + reihe(taste('Passt, nächstes Rad', 'gk', 'hell')));
    const raeder = () => { for (let n = 0; n < 4; n++) { const x = n % 2 ? 84 : 30, y = n < 2 ? 62 : 150, weich = enge((2.3 - bar[n]) * 9, 0, 9), gut = n < i; $(`#rr${n}`).innerHTML = `${n === i ? `<circle cx="${x}" cy="${y}" r="25.5" fill="none" stroke="${GELB}" stroke-width="4"/>` : ''}<ellipse cx="${x}" cy="${f1(y + weich * .2)}" rx="${f1(20 + weich * .25)}" ry="${f1(20 - weich * .25)}" fill="${GUMMI}" stroke="${O}" stroke-width="2"/>${disc(x, y, 11, gut ? GRUEN : STAHL, 1.4)}`; } };
    const mal = () => { $('#rn').setAttribute('transform', `rotate(${f1((zeig / 6 * 1.4 - .7) * 180)} 196 112)`); $('#rv').textContent = hin > 0 ? '…' : `${Luft.bar(zeig)} bar`; $('#rs').textContent = gross(RAD[Math.min(3, i)]); }; raeder(); mal();
    const lass = () => { hin = 0; bar[i] = v; raeder(); };
    halten($('#r1'), () => { hin = 1; }, lass); halten($('#r0'), () => { hin = -1; }, lass);
    $('#gk').onclick = () => {
      if (vorbei() || hin) return; const r = Math.round(v * 10) / 10; if (Math.abs(r - SOLL) > .101) { f++; Ton.nein(); return sag(`${gross(RAD[i])} sind es ${Luft.bar(v)} bar. Auf dem Aufkleber in der Tür stehen 2,3.`, 'rot'); }
      Ton.klick(); i++; fort(i / 4); raeder(); if (i > 3) return ende(f, 'Alle vier haben 2,3 bar. Kappen drauf, fertig.'); v = bar[i]; zeig = v; mal(); sag(`${gross(RAD[i])}: Schlauch drauf, ablesen.`, 'gut');
    };
    takt(svg, (dt) => { if (vorbei()) return false; if (hin) { v = enge(v + hin * dt * (hin > 0 ? .42 : .3), .2, 4); if (Math.random() < dt * 14) Ton.pfff(.12); } const ziel = hin > 0 ? 5.6 : v; zeig += (ziel - zeig) * Math.min(1, dt * 11); if (!hin && Math.abs(zeig - v) < .02) zeig = v; mal(); return true; });
  }

  // ---------- Druck speichern: Taste halten, bis es piept ----------
  function rdspeichern(o) {
    const bar = werte(o.j).bar; let t = 0, gehalten = false, piep = false, f = 0, fertigGespeichert = false;
    const svg = rahmen('rdspeichern', { neu: 1, titel: 'Reifendruck speichern', ...o, text: 'Halt die Taste, bis es piept, und lass dann gleich los.' },
      `${grundbild('#39433f')}${schirm(20, 24, 170, 112)}<g id="rl"></g>${tx(105, 100, 'Reifendruck', 14, MATT)}${tx(105, 122, 'speichern?', 18, '#fff', 'middle', 'id="rq"')}<g transform="rotate(3 246 88)">${box(204, 32, 84, 112, 3, '#f8f9f4', 1.4)}${tx(246, 52, 'Gemessen', 13, '#5d6b62')}${wieder(4, (i) => tx(212, 74 + i * 18, `${['VL', 'VR', 'HL', 'HR'][i]}  ${Luft.bar(bar[i])}`, 15, O, 'start'))}</g><g id="rk"></g>${balken}`, `<div id="la" style="display:contents">${reihe(taste('SET halten'))}</div>`);
    const mal = () => { $('#rl').innerHTML = zeichen(105, 62, 1.5, fertigGespeichert ? AUS : GELB); $('#rk').innerHTML = `${box(66, 156, 168, 40, 10, '#2b3236')}<rect x="72" y="162" width="${f1(156 * enge(t / 5, 0, 1))}" height="28" rx="6" fill="${piep ? GRUEN : GELB}"/><path d="M165.600 160V192" stroke="#fff" stroke-width="2"/>${tx(piep ? 150 : 108, 182, piep ? 'Piep!' : 'SET', 17, '#fff')}`; }; mal();
    halten($('#gk'), (dt) => {
      if (vorbei() || fertigGespeichert) return; gehalten = true; t += dt; if (t >= 3 && !piep) { piep = true; Ton.pling(); brumm(30); $('#rq').textContent = 'gespeichert'; sag('Loslassen!', 'gut'); }
      if (t > 4.6 && piep) { piep = false; $('#rq').textContent = 'Kieli: Suomi'; sag('Zu lang. Jetzt fragt er nach der Sprache, und gespeichert ist nichts. Lass los und halt noch einmal.', 'rot'); }
    }, () => {
      if (vorbei() || fertigGespeichert || !gehalten) return; gehalten = false; if (piep) { fertigGespeichert = true; fort(1); mal(); return ende(f, 'Gespeichert, und die Lampe geht aus. Ab jetzt vergleicht er mit diesem Stand.'); }
      f++; Ton.nein(); if (t < 3) sag('Zu kurz. Er speichert erst nach drei Sekunden, damit es nicht aus Versehen passiert.', 'rot'); t = 0; $('#rq').textContent = 'speichern?'; mal();
    });
    takt(svg, () => { if (vorbei()) return false; if (!fertigGespeichert) { fort(enge(t / 3, 0, 1) * .8); mal(); } return true; });
  }

  // ---------- Ventileinsatz heraus- und hineindrehen ----------
  function kerndreh(o) {
    const rein = !!o.rein, WEG = 900; let w = 0, f = 0, zu = false, luft = false;
    const svg = rahmen('kerndreh', { neu: 1, titel: rein ? 'Ventileinsatz einschrauben' : 'Ventileinsatz herausdrehen', text: rein ? 'Dreh den Ventilschlüssel mit dem Finger rechts herum. Zum Schluss nur handfest, sonst zerquetscht es die kleine Dichtung.' : 'Dreh den Ventilschlüssel mit dem Finger links herum im Kreis. Nach der ersten Umdrehung kommt die Luft heraus.', ...o },
      `${grundbild('#8a9694')}<path d="M104 224V176L122 154V94H178V154L196 176V224Z" fill="${funk(o.c || CARS[o.j.car]) ? '#7f898d' : GUMMI}" stroke="${O}" stroke-width="2.400"/>${box(132, 88, 36, 140, 3, '#c9d0cb', 1.4)}${wieder(5, (i) => `<path d="M132 ${96 + i * 8}h36" stroke="#8f9b97" stroke-width="2"/>`)}<g id="kk"></g><g id="kl"></g><g id="kr"></g>${balken}`, rein ? `<div id="la" style="display:contents">${reihe(taste('Fest genug'))}</div>` : PLATZ_UNTEN);
    const mal = (z = 0) => {
      const q = enge(rein ? 1 - w / WEG : -w / WEG, 0, 1), y = 30 - q * 36, fest = rein ? enge((w - WEG) / 130, 0, 1) : 0;
      $('#kk').innerHTML = `<g transform="translate(0 ${f1(y)})">${box(141, 74, 18, 34, 2, MESSING, 1.6)}${wieder(4, (i) => `<path d="M141 ${80 + i * 7}h18" stroke="#8a6a1f" stroke-width="1.6"/>`)}<path d="M150 108V170" stroke="${O}" stroke-width="6"/><path d="M150 108V170" stroke="#e6c25f" stroke-width="3"/><rect x="${f1(139 - fest * 2)}" y="${f1(124 + fest * 3)}" width="${f1(22 + fest * 4)}" height="${f1(11 - fest * 5)}" rx="2" fill="#a33428" stroke="${O}" stroke-width="1.2"/>${box(144, 28, 12, 46, 3, '#8b979c', 1.4)}<g transform="translate(150 26) scale(1 .42) rotate(${f1(w)})">${disc(0, 0, 40, '#3d5f7d', 2.4)}${box(-34, -7, 68, 14, 5, '#5f87a8', 1.2)}${disc(26, 0, 7, GELB, 1.6)}</g></g>`;
      $('#kl').innerHTML = luft ? wieder(5, (i) => `<path d="M${132 - ((z * 60 + i * 13) % 46)} ${80 - i * 5}h-12M${168 + ((z * 60 + i * 13) % 46)} ${80 - i * 5}h12" stroke="#e8f0ee" stroke-width="3" stroke-linecap="round" opacity=".7"/>`) : '';
      $('#kr').innerHTML = rein ? `${box(246, 60, 20, 134, 6, '#2b3236')}<rect x="249" y="104" width="14" height="40" fill="${GRUEN}"/><rect x="249" y="64" width="14" height="40" fill="${ROT}"/><path d="M240 ${f1(190 - fest * 124)}h32" stroke="#fff" stroke-width="5" stroke-linecap="round"/>${tx(256, 210, 'Kraft', 12, '#fff')}` : '';
    }; mal();
    let raste = 0;
    const K = kreisen((g) => {
      if (vorbei() || zu) return; w = rein ? enge(w + g * (w > WEG ? .55 : 1), 0, WEG + 130) : enge(w + g, -WEG, 0); if (Math.floor(w / 24) !== raste) { raste = Math.floor(w / 24); Ton.raste(); }
      if (!rein) { fort(-w / WEG); if (-w > 300 && !luft) { luft = true; Ton.pfff(.6); sag('Es zischt, der Reifen wird leer. Weiter, bis der Einsatz frei ist.', 'gut'); } if (w <= -WEG) { zu = true; ende(f, 'Der Einsatz ist heraußen. So klein ist er.'); } }
      else { fort(enge(w / WEG, 0, 1) * .8); if (w >= WEG + 128 && !zu) { f++; w = WEG + 20; Ton.knarz(); brumm(60); sag('Zu fest! Die Dichtung wird platt gedrückt. Ein Stück zurück und mit Gefühl.', 'rot'); } }
      mal();
    });
    finger(svg, { ab: (p) => K.ab(p), zug: (p) => K.zug(p) });
    if (rein) $('#gk').onclick = () => { if (vorbei() || zu) return; const k = (w - WEG) / 130; if (k < .36) { f += w >= WEG ? 1 : 0; return sag(w < WEG ? 'Er ist noch nicht unten. Dreh weiter rechts herum.' : 'Noch zu locker. Die Dichtung liegt gerade erst an.', 'rot'); } if (k > .7) { f++; return sag('Das ist schon zu viel. Dreh ein kleines Stück zurück.', 'rot'); } zu = true; fort(1); ende(f, 'Handfest, und die Feder schließt sauber.'); };
    takt(svg, (dt, z) => { if (vorbei()) return false; if (luft) mal(z); return true; });
  }

  Object.assign(Griff, { rdlampe, rdmenue, rdtrigger, rdanlernen, reifenpumpen, rdspeichern, kerndreh });

  // ---------- Welches Teil welches Spiel bekommt ----------
  Object.assign(GRIFFPLAN, {
    'rad.luft': { tun: ['reifenpumpen', {}] }, 'rad.rdks': { tun: (j, c) => [funk(c) ? 'rdanlernen' : 'rdspeichern', {}] },
    'rad.kern': { raus: ['kerndreh', {}], statt: ['kerndreh', { rein: 1 }], nach: ['luft', { titel: 'Reifen wieder füllen', sitzt: .3, text: 'Halt „Luft rein“, bis der Zeiger im grünen Feld steht. Ist es zu viel, lass wieder etwas ab.' }] },
    'reifen.sensor': { statt: ['druck', { bild: 'clip', rein: 1, titel: 'Sensor ans Ventil setzen', text: 'Der Sensor muss flach im Felgenbett liegen und darf nirgends über den Rand schauen. Drück ihn mit Gefühl an.', fest: 'Zu fest! Das Gehäuse ist nur aus Kunststoff.', gut: 'Er liegt flach an, und nichts steht über.' }] },
  });
})();
