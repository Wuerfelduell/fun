/* Handspiele zu „Quietscht und knarrt beim Fahren“ (knarrfaelle.js).
   Prüfungen: eckhorch (jede Ecke niederdrücken und horchen), gelenknass (ein Gelenk nach dem anderen nass machen, bis Ruhe ist), kruemmerhebel (Krümmer mit dem Montiereisen bewegen).
   Welches neue Teil welches Spiel bekommt, steht am Ende. */
(() => {
  const { enge, brumm, takt, finger, halten, rahmen, vorbei, sag, tx, taste, reihe, at, balken, fort, grundbild } = Griff, { box, disc, P, L } = Zeichne;
  const { $, O, GELB, GRUEN, ROT, HELL, STAHL, GUSS, f1, wahl, waehlt, falsch } = Griff.helfer, { ECKE, orte, werte, LAGER } = Knarrt;
  const ALU = 'url(#mAlu)', WASSER = '#6fc3e8', RUHE = '#8fd0a4', ende = (f, t) => Griff.schluss(Math.min(3, f), t), wieder = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
  const spalten = (n, l) => wahl(l).replace('gangwahl"', `gangwahl" style="grid-template-columns:repeat(${n},1fr);grid-auto-flow:row"`), PLATZ = '<div id="la" style="display:contents"></div>';
  const EID = ['vl', 'vr', 'hl', 'hr'], ZWEI = (q) => ECKE[q].replace(/ (.*)/, '<small>$1</small>'), befund = (o) => PROBEN[o.pid].befund(werte(o.j), o.c);
  /** Schallwellen: n Bögen nach rechts und nach links, je mehr, desto lauter */
  const wellen = (n, r = 12, farbe = ROT) => wieder(n, (i) => { const q = r + i * 8; return [1, -1].map((s) => L(`M${s * q * .7} ${f1(-q * .7)}Q${s * q * 1.25} 0 ${s * q * .7} ${f1(q * .7)}`, farbe, 3.4)).join(''); });

  // ---------- Jede Ecke niederdrücken und horchen ----------
  function eckhorch(o) {
    const { j, c } = o, d = werte(j), B = 270, k = 236 / c.L, M = [150, B / 2 + 4], laut = (e) => (!d.ecke ? 0 : e === d.ecke ? 3 : e[0] === d.ecke[0] ? 1 : 0), ORT = { vl: [62, 74], vr: [238, 74], hl: [62, 206], hr: [238, 206] }, mal = { vl: 0, vr: 0, hl: 0, hr: 0 };
    let e = '', tief = 0, unten = false, frage = false, f = 0;
    const svg = rahmen('eckhorch', { neu: 1, ...o, text: 'Drück jede Ecke zweimal fest nieder und lass sie wieder los. Der Finger bleibt drauf, bis das Auto unten ist.' },
      `${grundbild('#6f7a76')}<g id="ka"><g transform="translate(${M[0]} ${M[1] - 118}) rotate(90) scale(${k.toFixed(3)})">${Aufsicht.oben(c, j)}</g></g>
        ${EID.map((q) => { const [x, y] = ORT[q], s = x < 150 ? -1 : 1; return `<g id="w${q}" transform="translate(${x} ${y})" opacity="0">${wellen(laut(q), 26)}</g><g transform="translate(${x} ${y})"><circle r="21" fill="#24312b" stroke="${GELB}" stroke-width="3"/><path d="M0 -10V8M-7 1L0 9L7 1" fill="none" stroke="${GELB}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" id="p${q}"/></g>${tx(x + s * 8, y + 42, ECKE[q].split(' ')[0], 14, HELL)}${tx(x + s * 8, y + 57, ECKE[q].split(' ')[1], 14, HELL)}`; }).join('')}${balken}`, PLATZ, '0 0 300 270');
    const fragen = () => { frage = true; sag('Wo war es am lautesten? Du darfst vorher noch einmal drücken.', 'gut'); $('#la').innerHTML = spalten(4, EID.map((q) => [q, ZWEI(q)])).replace('</div>', `<button class="knopf hell" data-r="ruhe" style="grid-column:1/-1">Überall Ruhe</button></div>`); waehlt((q) => { if (q === (d.ecke || 'ruhe')) return ende(f, befund(o)); f++; falsch(q === 'ruhe' ? 'Doch, an einer Ecke hört man etwas.' : 'Drück noch einmal und vergleich, wo mehr Bögen stehen.'); }); };
    finger(svg, { ab: (p) => { if (vorbei()) return; e = EID.find((q) => Math.hypot(p[0] - ORT[q][0], p[1] - ORT[q][1]) < 36) || ''; unten = false; }, zug: () => {}, auf: () => { if (e && unten) { mal[e]++; Ton.plopp(); fort(EID.reduce((a, q) => a + Math.min(2, mal[q]), 0) / 8); if (!frage && EID.every((q) => mal[q] > 1)) fragen(); } e = ''; } });
    let zuletzt = '', still = 0;
    takt(svg, (dt) => {
      if (vorbei()) return false; if (e) zuletzt = e; tief = enge(tief + (e ? dt * 3.4 : -dt * 4), 0, 1);
      if (e && tief >= 1 && !unten) { unten = true; brumm(12); sag(laut(e) > 1 ? 'Quietsch! Das war laut.' : laut(e) ? 'Hier hört man es auch, aber nur leise.' : 'Hier ist es still.', laut(e) > 1 ? 'rot' : ''); if (laut(e)) { Ton.knarz(); still = .7; } else still = 0; }
      if (zuletzt) { const [x, y] = ORT[zuletzt], s = x < 150 ? -1 : 1, v = y < 140 ? -1 : 1; at('#ka', { transform: `translate(${f1(s * tief * 2.5)} ${f1(v * tief * 3)}) rotate(${f1(s * v * tief * 1.4)} 150 135)` }); at(`#p${zuletzt}`, { transform: `translate(0 ${f1(tief * 5)})` }); }
      still = Math.max(0, still - dt); EID.forEach((q) => at(`#w${q}`, { opacity: q === zuletzt && still > 0 ? 1 : mal[q] ? .5 : 0 })); return true;
    });
  }

  // ---------- Ein Gelenk nach dem anderen nass machen ----------
  /** Die Achse ohne Rad, damit man die Gelenke sieht. Rechts steht alles spiegelverkehrt. */
  const OHNE = ['rad.rad', 'rad.scheibe', 'rad.sattel', 'rad.halter', 'rad.belag', 'hachse.rad'];
  function achsbild(c, j, sid) {
    const q = { ...j, raus: [...j.raus, ...OHNE] }; return SCENES[sid].bg(c, q) + window.teile(sid, c, q).filter((t) => !q.raus.includes(`${sid}.${t.id}`)).map((t) => schicht(sid, t.id, c, q) + t.d(c, q)).join('');
  }
  const TROPFEN = 'M0 -9Q7 0 7 4A7 7 0 0 1 -7 4Q-7 0 0 -9Z';
  function gelenknass(o) {
    const { j, c } = o, d = werte(j), BILD = { v: achsbild(c, j, 'fahrwerk'), h: achsbild(c, j, 'hachse') }, X = 86, Y = 110, W = 260, H = 264;
    const nass = { vl: [], vr: [], hl: [], hr: [] }, neu = { vl: [], vr: [], hl: [], hr: [] }, gehoert = {}; let e = '', weg = 0, wellt = 0, frage = false, f = 0;
    const gelenke = () => orte(c, e[0] === 'h').map((q) => ({ ...q, ort: [e[1] === 'r' ? 2 * X + W - q.ort[0] : q.ort[0], q.ort[1]] }));
    const svg = rahmen('gelenknass', { neu: 1, ...o, text: 'Wähl eine Ecke und wipp einmal trocken. Dann tipp auf ein Gelenk, das macht es nass, und wipp wieder.' },
      `<rect x="${X - 60}" y="${Y - 10}" width="${W + 120}" height="${H + 20}" fill="#c9cec9"/><g id="ga"></g><g id="gg"></g><g id="gw" transform="translate(${X + W - 40} ${Y + 40})" opacity="0">${wellen(3, 10)}</g>${tx(X + W / 2, Y + H / 2, 'Welche Ecke?', 24, '#24312b', 'middle', 'id="gf"')}`,
      `<div id="le" style="display:contents">${reihe(...EID.map((q) => taste(ZWEI(q), `e${q}`, 'hell')))}</div><div id="lb" style="display:contents">${reihe(taste('Wippen und horchen', 'gk'))}</div>${PLATZ}`, `${X} ${Y} ${W} ${H}`);
    const mal = () => {
      $('#gg').innerHTML = gelenke().map((q) => { const w = nass[e].includes(q.id), [x, y] = q.ort; return `<g transform="translate(${f1(x)} ${f1(y)})"><circle r="16" fill="${w ? WASSER : GELB}" fill-opacity=".28" stroke="${w ? WASSER : GELB}" stroke-width="3.4"${w ? '' : ' stroke-dasharray="6 5"'}/>${w ? wieder(3, (i) => `<path d="${TROPFEN}" transform="translate(${[-9, 8, 0][i]} ${[-4, -7, 8][i]}) scale(.8)" fill="${WASSER}" stroke="#2f6d8a" stroke-width="1.600"/>`) : ''}</g>`; }).join('');
      EID.forEach((q) => { const b = $(`#e${q}`); if (b) b.className = `knopf ${q === e ? 'gelb' : 'hell'} breit`; });
    };
    const zeig = (q) => {
      if (vorbei() || frage) return; e = q; at('#gf', { opacity: 0 }); Ton.klick(); $('#ga').innerHTML = `<g transform="${q[1] === 'r' ? `translate(${2 * X + W} 0) scale(-1 1)` : ''}"><g id="wb">${BILD[q[0]]}</g></g>`; mal(); sag(gehoert[q] === undefined ? `${ECKE[q]}. Wipp zuerst einmal trocken.` : `${ECKE[q]}. ${gehoert[q] ? 'Hier quietscht es.' : 'Hier war es still.'}`);
    };
    EID.forEach((q) => { $(`#e${q}`).onclick = () => zeig(q); });
    const trocknen = (t) => { f++; Ton.nein(); nass[e] = []; neu[e] = []; mal(); sag(t, 'rot'); };
    const fragen = (wer) => {
      frage = true; $('#lb').innerHTML = $('#le').innerHTML = ''; sag('Jetzt ist es still. Welches Gelenk war es?', 'gut'); $('#la').innerHTML = spalten(2, gelenke().map((q) => [q.id, q.name])); $('#gs').style.maxHeight = gelenke().length > 4 ? '41vh' : '';
      waehlt((q) => { if (q === wer) return ende(f, befund(o)); f++; falsch('Denk nach: Welches hast du als letztes nass gemacht?'); });
    };
    const wippen = () => {
      if (vorbei() || frage || weg > 0) return; if (!e) return sag('Zuerst eine Ecke wählen.', 'rot');
      const krank = e === d.ecke, laut = krank && !nass[e].includes(d.teil), kam = neu[e]; neu[e] = []; weg = .9; if (laut) { wellt = .8; Ton.knarz(); }
      if (gehoert[e] === undefined && kam.length) return krank ? trocknen('Hast du hier schon einmal trocken gehorcht? Sonst weißt du nicht, ob das Wasser etwas geändert hat. Alles ist wieder trocken.') : sag('Still. Aber war es hier vorher laut? Wipp eine Ecke immer zuerst trocken.', '');
      if (gehoert[e] === undefined) gehoert[e] = laut;
      if (laut) return sag(nass[e].length ? 'Quietsch! Das Wasser hat nichts geändert. Mach das nächste nass.' : 'Quietsch! Hier ist es. Jetzt mach ein Gelenk nass.', 'rot');
      if (!krank) { sag('Hier ist es still, auch ohne Wasser.', ''); if (!d.ecke && EID.every((q) => gehoert[q] !== undefined)) { frage = true; sag('Alle vier Ecken sind still.', 'gut'); $('#lb').innerHTML = reihe(taste('Überall Ruhe, fertig', 'gk')); $('#gk').onclick = () => ende(f, befund(o)); } return; }
      if (kam.length > 1) return trocknen(`Still! Aber du hast ${kam.length} auf einmal nass gemacht. Welches war es? Jetzt heißt es warten, bis alles trocken ist, und noch einmal von vorn.`);
      fragen(kam[0] || d.teil);
    };
    $('#gk').onclick = wippen;
    finger(svg, { ab: (p) => { if (vorbei() || frage || !e) return; const q = gelenke().find((r) => Math.hypot(r.ort[0] - p[0], r.ort[1] - p[1]) < 24); if (!q || nass[e].includes(q.id)) return; nass[e].push(q.id); neu[e].push(q.id); Ton.pfff(); mal(); sag(neu[e].length > 1 ? 'Schon wieder eines nass, und noch nicht gewippt.' : 'Nass. Jetzt wippen und horchen.'); }, zug: () => {}, auf: () => {} });
    takt(svg, (dt) => { if (vorbei()) return false; if (weg > 0) { weg = Math.max(0, weg - dt); at('#wb', { transform: `translate(0 ${f1(Math.abs(Math.sin(weg / .9 * Math.PI * 2)) * 7)})` }); } wellt = Math.max(0, wellt - dt); at('#gw', { opacity: wellt > 0 ? 1 : 0 }); return true; });
  }

  // ---------- Krümmer mit dem Montiereisen bewegen ----------
  function kruemmerhebel(o) {
    const riss = !!Spiel.leidet(o.j, 'tshalter'), M = [226, 180]; let v = 0, an = false, hin = 0, frage = false, f = 0, ton = 0, alt = 0;
    const halter = (teil) => (teil ? P('M150 92L152 60H172L170 96L176 101L168 106L174 112L150 106Z', ALU) + disc(162, 72, 6, STAHL) : P('M150 106L174 112L168 106L176 101L150 92L104 100V120Z', ALU) + disc(118, 109, 6, STAHL));
    const svg = rahmen('kruemmerhebel', { neu: 1, ...o, text: 'Das Eisen steckt zwischen Krümmer und Block. Zieh sein Ende mit dem Finger auf und ab und schau genau auf den Halter.' },
      `${grundbild('#4d5654')}${box(140, -10, 200, 70, 8, GUSS)}${box(150, 18, 180, 12, 3, '#59656a')}<g id="km"><path d="M84 -20V150Q84 190 50 200" fill="none" stroke="${O}" stroke-width="44" stroke-linecap="round"/><path d="M84 -20V150Q84 190 50 200" fill="none" stroke="#8d7a68" stroke-width="40" stroke-linecap="round"/><path d="M74 -20V148" stroke="#fff" stroke-width="4" opacity=".22"/><g id="hu">${halter(0)}</g></g><g id="hr">${halter(1)}</g>${riss ? '' : P('M146 94L172 94L172 108L150 106Z', '#b9c2c7', 0)}
        <g id="kw" transform="translate(206 104)" opacity="0">${wellen(3, 9)}</g><g id="he">${L(`M100 152L${M[0]} ${M[1]}`, O, 13)}${L(`M100 152L${M[0]} ${M[1]}`, '#d9a53a', 9)}${disc(M[0], M[1], 15, GELB)}</g>${balken}`, PLATZ);
    const fragen = () => { frage = true; sag('Was macht der Halter?', 'gut'); $('#la').innerHTML = spalten(2, [['riss', 'Ein Riss geht auf und zu'], ['ganz', 'Er bleibt starr']]); waehlt((q) => { if ((q === 'riss') === riss) return ende(f, riss ? FEHLER.tshalter.b.kruemmerhebel : PROBEN.kruemmerhebel.ok); f++; falsch('Zieh noch einmal und schau nur auf den Winkel zwischen Krümmer und Block.'); }); };
    finger(svg, { ab: (p) => { an = !vorbei() && Math.hypot(p[0] - M[0], p[1] - M[1] - v * 22) < 60; }, zug: (p, q) => { if (!an) return; v = enge(v + q[1] / 40, -1, 1); if (Math.abs(v) > .92 && Math.sign(v) !== alt) { alt = Math.sign(v); hin++; fort(hin / 4); if (riss) Ton.knarz(); else Ton.klong(); brumm(14); ton = riss ? .5 : 0; if (hin >= 4 && !frage) fragen(); } }, auf: () => { an = false; } });
    takt(svg, (dt) => {
      if (vorbei()) return false; if (!an) v *= Math.max(0, 1 - dt * 8); const w = riss ? v * 5 : v * .7; ton = Math.max(0, ton - dt); at('#kw', { opacity: ton > 0 ? 1 : 0 });
      at('#km', { transform: `translate(${f1(-Math.abs(w) * .9)} ${f1(w)})` }); at('#hr', { transform: riss ? '' : `translate(0 ${f1(w * .3)})` }); at('#he', { transform: `translate(0 ${f1(v * 18)}) rotate(${f1(v * 3)} 100 152)` }); return true;
    });
  }

  // ---------- Welches Teil bekommt welches Spiel ----------
  const SAND = ['#b89a6a', '#a5814e', '#cdb287'], ROST = ['#8a5a36', '#a5673c', '#6e3b1e'];
  const gummi = (j, c, neu) => ({ bild: () => `<rect x="-60" y="-40" width="500" height="520" fill="#c9cec9"/><g transform="translate(150 110) scale(2.2) translate(${-LAGER[0]} ${-LAGER[1]})">${L('M150 352H380', O, 14)}${L('M150 352H380', '#4b575c', 11)}</g>${neu ? `<g transform="translate(${f1(210 - LAGER[0] * 1.2)} ${f1(74 - LAGER[1] * 1.2)}) scale(1.2)">${SCENES.fahrwerk.teile.find((t) => t.id === 'stabilager').d(c, j)}</g>` : ''}` });
  GRIFFPLAN['fahrwerk.stabilager'] = {
    statt: (j, c) => ['folge', { ...gummi(j, c, 1), vb: '0 40 300 128', titel: 'Stabilager einbauen', text: 'Die Stange liegt blank vor dir, die alten Gummis sind weg. Tipp die Schritte in der richtigen Reihenfolge an.', gut: 'Der Gummi sitzt so, wie er später beim Fahren steht. Verdreht ist nichts.',
      schritte: ['Stange vom Sand befreien', 'Gummi mit dem Schlitz über die Stange', 'Schelle drauf, Schrauben nur anlegen', 'Auto auf die Räder lassen', 'Schrauben festziehen'], nein: ['', 'Auf Sand reibt auch ein neuer Gummi. Zuerst wischen.', 'Unter der Schelle fehlt noch etwas.', 'Noch hält keine Schelle den Gummi.', 'Noch hängen die Räder in der Luft. So würde der Gummi verdreht festgeklemmt.'] }],
    tun: (j, c) => ['wisch', { ...gummi(j, c), feld: [150, 110, 82, 0, .34], n: 26, farbe: SAND, titel: 'Stange und Gummi abwischen', text: 'Wisch den Sand mit dem Finger weg. Danach kommt das Silikon in den Spalt.', gut: 'Sauber, und das Silikon kriecht hinein.' }],
  };
  GRIFFPLAN['fahrwerk.oben'] = { ...GRIFFPLAN['fahrwerk.oben'], tun: ['wisch', { feld: [150, 112, 58, 0, .9], n: 24, farbe: SAND, bild: () => `${grundbild('#5a6661')}${box(-20, 60, 190, 34, 14, ALU)}${disc(150, 80, 44, ALU)}${disc(150, 80, 26, STAHL)}${P('M112 118Q104 150 128 164H172Q196 150 188 118Z', '#23292c')}${wieder(3, (i) => L(`M${112 + i * 4} ${128 + i * 11}H${188 - i * 4}`, '#59656a', 2.4))}${box(134, 164, 32, 46, 4, STAHL)}`, titel: 'Gelenk abwischen', text: 'Wisch Salz und Sand mit dem Finger weg. Danach kommt das Silikon in den Spalt.', gut: 'Sauber, und das Silikon kriecht hinein.' }] };
  const teller = () => `<ellipse cx="150" cy="118" rx="112" ry="66" fill="url(#mGuss)" stroke="${O}" stroke-width="2"/><ellipse cx="150" cy="112" rx="88" ry="48" fill="#4b575c" stroke="${O}" stroke-width="1.600"/><ellipse cx="150" cy="106" rx="34" ry="17" fill="#69757b" stroke="${O}" stroke-width="1.600"/>`;
  // der Gummi: ein Ring mit einer Kante, an der das Federende anstößt
  const ring = (x, y) => `<path d="M${x - 50} ${y}V${y + 12}A50 27 0 0 0 ${x + 50} ${y + 12}V${y}Z" fill="#14181a" stroke="${O}" stroke-width="1.600"/><ellipse cx="${x}" cy="${y}" rx="50" ry="27" fill="#2f3538" stroke="${O}" stroke-width="1.600"/><ellipse cx="${x}" cy="${y}" rx="38" ry="19" fill="none" stroke="#56636a" stroke-width="7"/><ellipse cx="${x}" cy="${y}" rx="19" ry="9" fill="#5a6661" stroke="${O}" stroke-width="1.600"/>${box(x + 18, y - 13, 9, 13, 2, '#2f3538')}`;
  GRIFFPLAN['hachse.unterlage'] = { statt: [['wisch', { feld: [150, 112, 84, 36, .55], n: 34, farbe: ROST, bild: () => grundbild('#5a6661') + teller(), titel: 'Federteller blank bürsten', text: 'Reib mit dem Finger über den Rost, bis der ganze Teller sauber ist.', gut: 'Blank. Jetzt sieht man auch, dass er noch gesund ist.' }],
    ['folge', { bild: () => `${grundbild('#5a6661')}<g transform="translate(-2 40) scale(.62)">${teller()}</g>${ring(228, 110)}`, vb: '0 50 300 128', titel: 'Gummi unterlegen', text: 'Tipp die Schritte in der richtigen Reihenfolge an.', gut: 'Er liegt satt in der Mulde. An der Kante stößt später das Ende der Feder an, dann kann sie nicht wandern.', schritte: ['Blankes Blech streichen', 'Farbe trocknen lassen', 'Neuen Gummi in die Mulde legen', 'Kante zum Anschlag im Teller drehen'], nein: ['', 'Noch ist nichts gestrichen.', 'In nasser Farbe klebt der Gummi fest.', 'Noch liegt gar kein Gummi da.'] }]] };
  const abgas = () => `${grundbild('#4d5654')}${box(140, 20, 200, 60, 8, GUSS)}<path d="M84 -20V150Q84 190 50 200" fill="none" stroke="${O}" stroke-width="44"/><path d="M84 -20V150Q84 190 50 200" fill="none" stroke="#8d7a68" stroke-width="40"/>${disc(166, 66, 6, '#15181a')}${disc(104, 118, 6, '#15181a')}`;
  GRIFFPLAN['abgas.khalter'] = { statt: ['folge', { bild: abgas, vb: '0 20 300 128', titel: 'Halter einbauen', text: 'Er darf nirgends unter Spannung stehen. Tipp die Schritte in der richtigen Reihenfolge an.', gut: 'Er sitzt ohne Zug. So hält er länger als der alte.', schritte: ['Beide Schrauben nur anlegen', 'Am Krümmer rütteln, bis nichts spannt', 'Am Motorblock festziehen', 'Am Krümmer festziehen'], nein: ['', 'Der Halter hängt noch gar nicht.', 'Vorher rütteln. Sonst ziehst du die Spannung mit fest.', 'Zuerst dort, wo sich nichts bewegt.'] }] };

  Object.assign(Griff, { eckhorch, gelenknass, kruemmerhebel });
})();
