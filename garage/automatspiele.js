/* Handspiele für die Automatik.
   Prüfungen:  gangweise (jede Fahrstufe einzeln fahren), manometer (Druck an fünf Anschlüssen), luftprobe (Druckluft in jede Bohrung), horchauto (Stethoskop am Getriebe),
               endspiel (Messuhr an der Eingangswelle), fensterblick (Mitnehmerscheibe ansehen und den Motor laufen lassen).
   Handgriffe: lamellen (einweichen, schichten, Spiel einstellen), fenster (Wandlerschrauben lösen, mit rein anziehen), anlernen (Schaltungen neu lernen), wseil (Wählhebelseil).
   Was krank ist, steht beim Fehler unter auto, siehe automatfaelle.js. Wer eine Prüfung ganz gemacht hat, bekommt den Befund des Fehlers. Eigene Worte (o.erg) braucht nur, wer etwas übersehen hat. */
(() => {
  const { enge, brumm, takt, finger, halten, kreisen, rahmen, schluss, vorbei, sag, tx, taste, reihe, fort, balken, at, drehe, grundbild, szene, einstellen, PRESSEN } = Griff, { box, disc, ring, P, L, vf, rays } = Zeichne;
  const { PAKET, gang, stufen, direkt, pakete, notgang, endspiel: SOLLSPIEL, rfe, quer, zahl, spiel, zustand, druck, komma, lamelle, quader } = Automat;
  const $ = (q) => document.querySelector(q), alle = (q) => [...document.querySelectorAll(q)], O = '#23282b', GELB = '#f2b632', GRUEN = '#57d076', ROT = '#ff5a47', BLAU = '#3d5f7d', rnd = (a, b) => a + Math.random() * (b - a);
  const mm = (v) => `${v.toFixed(2).replace('.', ',')} mm`, stufe = (g) => (g === 'R' ? 'Rückwärtsgang' : `${g}. Gang`);
  /** Reihe aus Tasten zum Auswählen. zeig(aktiv, stand) färbt sie: stand[k] 1 = gut, 2 = auffällig */
  const wahl = (art, l) => `<div class="gangwahl">${l.map(([k, t]) => `<button class="knopf hell" data-${art}="${k}">${t}</button>`).join('')}</div>`;
  const beiWahl = (art, fn) => alle(`.gangwahl [data-${art}]`).forEach((b) => { b.onclick = () => { if (!vorbei()) fn(b.dataset[art]); }; });
  const zeigWahl = (art, aktiv, stand = {}) => alle(`.gangwahl [data-${art}]`).forEach((b) => { const k = b.dataset[art]; b.className = `knopf ${k === aktiv ? 'gelb' : 'hell'}${stand[k] ? (stand[k] > 1 ? ' laut' : ' leise') : ''}`; });

  // ---------- Prüfung: jede Fahrstufe einzeln fahren ----------
  function gangweise(o) {
    const c = o.c, Z = zustand(o.j), G = stufen(c), VMAX = { 1: 34, 2: 58, 3: 92, 4: 124, 5: 150, R: 16 }, m = 230 / c.L, da = {}, rutscht = (g) => (Z.rutscht || []).includes(g), lk = (300 - c.L * m) / 2;
    let g = '', kurve = '0', gas = false, v = 0, u = 900, weg = 0, tick = 0, t = 0, ruck = 0, lenk = 0, notlauf = false;
    const zeile = (y, name, id) => tx(20, y, name, 16, '#dfe5e7', 'start') + `<rect x="92" y="${y - 10}" width="126" height="10" rx="5" fill="#3a4246"/><rect id="${id}" x="92" y="${y - 10}" width="0" height="10" rx="5" fill="${GELB}"/>` + tx(282, y, '', 16, '#fff', 'end', `id="${id}t"`);
    const svg = rahmen('gangweise', { neu: 1, text: 'Wähl eine Stufe und halt das Gas. Drehzahl und Tempo sollen gemeinsam steigen. Fahr jede Stufe geradeaus und eine davon auch in einer langen Kurve.', ...o },
      `<rect width="300" height="220" fill="#cfdbd6"/><path d="M0 132Q40 104 84 126T170 118T300 128V220H0Z" fill="#9fb39a"/><rect y="150" width="300" height="70" fill="#5b6461"/><g id="ast">${Array.from({ length: 7 }, (_, i) => `<rect x="${i * 70 - 70}" y="184" width="36" height="5" fill="#e8ece9"/>`).join('')}</g><g id="awg">${CarArt.draw(c.id, Karo.auto(o.j))}</g><rect x="10" y="6" width="280" height="64" rx="8" fill="#1b2224" opacity=".93"/>${zeile(24, 'Drehzahl', 'au')}${zeile(43, 'Tempo', 'av')}${zeile(62, 'Geräusch', 'al')}<g id="alr"><circle r="13" fill="none" stroke="${O}" stroke-width="6"/><circle r="13" fill="none" stroke="#5b6764" stroke-width="3"/><path d="M-12 0H12M0 0V12" stroke="${O}" stroke-width="4"/></g><rect x="10" y="195" width="280" height="22" rx="7" fill="#1b2224" opacity=".88"/>${tx(150, 211, '', 16, '#fff', 'middle', 'id="aht"')}`,
      wahl('g', G.map((k) => [k, k])) + wahl('k', [['0', 'Geradeaus'], ['1', 'Lange Kurve']]) + reihe(taste('Halten: Gas', 'ag'), taste('Notieren')));
    const alles = () => G.every((k) => da[k]) && da.k1, krank = (k) => rutscht(k) || Z.spaet || Z.ruckt || Z.klackt || Z.heult === 'tempo' || (Z.heult && k !== direkt(c)) || (Z.ruettelt && VMAX[k] > 70);
    const mal = () => { zeigWahl('g', g, da); zeigWahl('k', kurve, { 1: da.k1 }); $('#gk').classList.toggle('hell', !alles()); }; mal();
    beiWahl('g', (k) => { if (notlauf) { Ton.nein(); return sag(`Er bleibt im ${notgang(c)}. Gang, egal was du wählst.`, 'rot'); } g = k; t = 0; v = Math.min(v, VMAX[g]); Ton.klack(); mal(); });
    beiWahl('k', (k) => { kurve = k; t = 0; Ton.klick(); mal(); });
    halten($('#ag'), () => { if (gas || vorbei()) return; gas = true; t = 0; if (!g) return; if (Z.ruckt) { ruck = 1; v = Math.max(v, VMAX[g] * .16); Ton.klong(); brumm(90); } if (Z.klackt) { ruck = .35; Ton.tack(1.2); brumm(25); } }, () => { gas = false; t = 0; if (g && Z.klackt) { ruck = .35; Ton.tack(1.2); brumm(25); } });
    takt(svg, (dt) => {
      if (vorbei()) return false; tick += dt; ruck = Math.max(0, ruck - dt * 2.6); lenk += (kurve * 74 - lenk) * Math.min(1, dt * 6);
      const max = VMAX[g] || 1, hoch = gas && !!g && (rutscht(g) || (Z.spaet && t < 1.15) || (Z.kurve && kurve === '1' && Math.sin(t * 3.2 + .4) > -.35)); if (gas) t += dt;
      if (gas && g) v += ((hoch ? max * .2 : max) - v) * dt * (hoch ? .4 : 1.05); else v = Math.max(0, v - dt * (4 + v * .6));
      const soll = !g ? (gas ? 2800 : 900) : hoch ? 5300 : 950 + v / max * 3600; u += (soll - u) * Math.min(1, dt * (hoch ? 4.5 : 8)); weg += (g === 'R' ? -v * 3 : v) * dt * 4.2;
      const rill = Z.ruettelt && gas && v > 54 && v < 88, l = !g ? (Z.stand === 'P' ? .8 : .06) : Z.stand === 'D' && v < 6 ? (gas ? .92 : .7) : Z.heult === 'gang' ? (g === direkt(c) ? .05 : .26 + .62 * v / max) : Z.heult ? .05 + .8 * v / 124 : rill ? .6 : ruck > .2 ? .8 : .06;
      drehe('#ast', `translate(${((-weg % 70) + 70) % 70} 0)`); drehe('#alr', `translate(28 90) rotate(${lenk})`); drehe('#awg', `translate(${(lk - ruck * 9 + (rill ? Math.sin(tick * 78) * 1.6 : 0)).toFixed(2)} ${(172 + (v > 2 ? Math.sin(tick * 17) * .5 : 0) + (rill ? Math.sin(tick * 91) * 1.8 : 0)).toFixed(2)}) scale(${m.toFixed(3)})`);
      at('#au', { width: (enge(u / 5600, 0, 1) * 126).toFixed(0), fill: u > 4900 ? ROT : GELB }); at('#av', { width: (enge(v / max, 0, 1) * (g ? 126 : 0)).toFixed(0) }); at('#al', { width: (enge(l + Math.sin(tick * 29) * .04 * l, 0, 1) * 126).toFixed(0), fill: l > .5 ? ROT : l > .25 ? GELB : GRUEN });
      $('#aut').textContent = `${Math.round(u / 50) * 50}`; $('#avt').textContent = `${Math.round(v)} km/h`; $('#alt').textContent = l > .5 ? 'laut' : l > .25 ? 'hörbar' : 'leise';
      if (l > .25 && tick % .14 < dt) (Z.stand === 'P' && !g ? Ton.tack : rill || ruck > .2 ? Ton.knarz : () => Ton.pfeif(380 + v * 9 + (Z.stand ? 160 : 0), .13, l * .03))(); if (rill && tick % .2 < dt) brumm(12);
      $('#aht').textContent = !g ? `P: Der Motor läuft${Z.stand === 'P' ? ', und unten klappert es.' : '.'}` : `${g}: ${!gas ? (Z.stand === 'D' && v < 6 ? 'Er steht, und es heult.' : 'Fuß vom Gas.') : hoch ? 'Er dreht hoch, das Auto kommt nicht nach.' : rill ? 'Es rüttelt wie auf Rillen.' : ruck > .2 ? (Z.klackt ? 'Klack!' : 'Rums!') : l > .25 ? 'Greift, aber es heult.' : 'Greift, beides steigt gemeinsam.'}`;
      if (gas && g && t > 1.7 && !(kurve === '1' ? da.k1 : da[g])) { if (kurve === '1') da.k1 = Z.kurve || krank(g) ? 2 : 1; else da[g] = krank(g) ? 2 : 1; Ton.klick(); if (alles() && Z.notlauf && !notlauf) { notlauf = true; g = notgang(c); t = 0; v = Math.min(v, VMAX[g]); Ton.klong(); brumm(60); sag(`Und jetzt bleibt er im ${g}. Gang hängen. Erst nach einem Neustart schaltet er wieder.`, 'rot'); } mal(); }
      return true;
    });
    $('#gk').onclick = () => { if (vorbei()) return; if (alles()) return schluss(0, 'Notiert.'); Ton.nein(); const rest = G.filter((k) => !da[k]); sag(rest.length ? `Noch nicht gefahren: ${Spiel.aufzaehlen(rest.map(stufe))}.` : 'Geradeaus kennst du ihn jetzt. Und in einer langen Kurve?', 'rot'); };
  }

  // ---------- Prüfung: Öldruck an jedem Anschluss ----------
  function manometer(o) {
    const Z = zustand(o.j), IDS = rfe(o.c) ? ['ud', 'od', 'rl', 'c4', 'c2', 'llr'] : ['ud', 'od', 'l24', 'llr', 'rl'], ORT = rfe(o.c) ? [[186, 66], [226, 66], [266, 66], [186, 140], [226, 140], [266, 140]] : [[186, 66], [226, 66], [266, 66], [206, 140], [246, 140]], AN = { P: ['llr'], N: ['llr'], ...gang(o.c) }, da = {}, X = 82, Y = 116, zg = (v) => -135 + enge(v, 0, 20) * 13.5; let dran = 'ud', h = 'P', v = 0, t = 0, tick = 0;
    const strich = (q, a, b, w) => { const s = zg(q) / 57.2958, x = Math.sin(s), y = -Math.cos(s); return `<path d="M${(X + x * a).toFixed(1)} ${(Y + y * a).toFixed(1)}L${(X + x * b).toFixed(1)} ${(Y + y * b).toFixed(1)}" stroke="${O}" stroke-width="${w}"/>`; };
    const svg = rahmen('manometer', { neu: 1, text: 'Schraub den Schlauch an einen Anschluss und wähl eine Stufe. Druck gibt es nur dort, wo die Kupplung in dieser Stufe auch arbeitet.', ...o },
      `${grundbild('#8b9591')}${P('M160 28H292V196H172L160 184Z', 'url(#mAlu)')}${vf(166, 176, 120, 16, 12)}<path id="msl" fill="none" stroke="${O}" stroke-width="10"/><path id="msh" fill="none" stroke="#3a4246" stroke-width="7"/>${ORT.map(([x, y], i) => `${disc(x, y, 12, '#b08a3c')}${disc(x, y, 5.5, O)}${tx(x, y - 17, PAKET[IDS[i]].kurz, 18)}`).join('')}<g id="msk">${disc(0, 0, 13, BLAU)}${disc(0, 0, 6, '#9fb4c4')}</g>${ORT.map(([x, y], i) => tx(x, y + 29, '', 17, '#0f3d22', 'middle', `id="mw${i}" stroke="#e4e9ea" stroke-width="5" stroke-linejoin="round" paint-order="stroke"`)).join('')}<circle cx="${X}" cy="${Y}" r="66" fill="#f8f9f4" stroke="${O}" stroke-width="4"/>${Array.from({ length: 21 }, (_, i) => strich(i, i % 5 ? 55 : 50, 61, i % 5 ? 1.4 : 2.8)).join('')}${[0, 5, 10, 15, 20].map((q) => { const s = zg(q) / 57.2958; return tx((X + Math.sin(s) * 38).toFixed(1), (Y - Math.cos(s) * 38 + 5).toFixed(1), q, 16); }).join('')}${tx(X, Y + 34, 'bar', 15)}<path id="mz" d="M${X} ${Y + 12}V${Y - 52}" stroke="#c23a2d" stroke-width="4" stroke-linecap="round"/>${disc(X, Y, 7, O)}${tx(X, 34, '1500 U/min', 16)}`,
      wahl('a', IDS.map((k) => [k, PAKET[k].kurz])) + wahl('h', ['P', 'R', 'N', ...stufen(o.c).filter((k) => k !== 'R')].map((k) => [k, k])) + reihe(taste('Notieren')));
    const alles = () => IDS.every((k) => da[k] !== undefined), mal = () => { zeigWahl('a', dran, Object.fromEntries(Object.keys(da).map((k) => [k, 1]))); zeigWahl('h', h); const [x, y] = ORT[IDS.indexOf(dran)], d = `M${X} ${Y + 60}Q${X} 212 ${(X + x) / 2} 208T${x} ${y + 4}`; at('#msl', { d }); at('#msh', { d }); drehe('#msk', `translate(${x} ${y})`); IDS.forEach((k, i) => { $(`#mw${i}`).textContent = da[k] === undefined ? '' : komma(da[k]); }); $('#gk').classList.toggle('hell', !alles()); }; mal();
    beiWahl('a', (k) => { dran = k; t = 0; v = 0; Ton.ratsche(); mal(); }); beiWahl('h', (k) => { h = k; t = 0; Ton.klack(); mal(); });
    takt(svg, (dt) => {
      if (vorbei()) return false; tick += dt; t += dt; const an = AN[h].includes(dran), z = an ? druck(Z, dran, o.c) : 0; v += (z - v) * Math.min(1, dt * 5.5); drehe('#mz', `rotate(${(zg(v) + (z ? Math.sin(tick * 26) * 1.1 : 0)).toFixed(2)} ${X} ${Y})`);
      if (t > .95 && t - dt <= .95) { if (an) { if (da[dran] === undefined) Ton.klick(); da[dran] = z; sag(`${PAKET[dran].kurz}: ${komma(z)} bar.`); mal(); } else sag(`0 bar. Arbeitet ${PAKET[dran].kurz} in dieser Stufe überhaupt?`); } return true;
    });
    $('#gk').onclick = () => { if (vorbei()) return; if (alles()) return schluss(0, 'Notiert.'); Ton.nein(); sag(`Noch kein Wert: ${Spiel.aufzaehlen(IDS.filter((k) => da[k] === undefined).map((k) => PAKET[k].kurz))}.`, 'rot'); };
  }

  // ---------- Prüfung: Druckluft in die Bohrung jeder Kupplung ----------
  function luftprobe(o) {
    const Z = zustand(o.j), IDS = pakete(o.c), da = {}, ort = (i) => [60 + (i % 3) * 90 + (IDS.length === 5 && i > 2 ? 45 : 0), i > 2 ? 186 : 98], hub = {}; let bar = 6, sp = null, wo = -1, t = 0, tick = 0, warn = 0;
    const svg = rahmen('luftprobe', { neu: 1, text: 'Ohne Schieberkasten liegen die Ölbohrungen frei. Stell den Druckminderer ein, dann halt die Spitze der Pistole in jede Bohrung und horch.', ...o },
      `${P('M-10 -10H310V230H-10Z', 'url(#mAlu)')}${L('M20 122H280M20 210H280M105 40V210M195 40V210', '#8d979b', 7, .55)}${IDS.map((k, i) => { const [x, y] = ort(i); return `${box(x - 34, y - 58, 68, 30, 3, '#1f2426')}<g id="lk${i}">${box(x - 30, y - 40, 60, 9, 2, '#6f7a80')}</g>${[0, 1, 2].map((n) => box(x - 27, y - 55 + n * 4.6, 54, 3.6, 1, n % 2 ? '#8f6540' : '#c9d1d4')).join('')}${disc(x, y, 12, '#59646a')}${disc(x, y, 7.5, '#0f1315')}${tx(x + 20, y + 6, PAKET[k].kurz, 19, '#1f2a26', 'start')}<g id="lz${i}"></g>`; }).join('')}<g id="lpi" transform="translate(150 260)"><path d="M0 0L5 30H-5Z" fill="url(#mStahl)" stroke="${O}" stroke-width="1.500"/>${box(-9, 28, 18, 60, 6, BLAU)}</g>`,
      `<div class="gangwahl fuehler"><button class="knopf hell" id="lm" aria-label="Weniger Druck">−</button><b id="lb"></b><button class="knopf hell" id="lpl" aria-label="Mehr Druck">+</button></div>${reihe(taste('Notieren'))}`);
    const alles = () => IDS.every((k) => da[k]), mal = () => { $('#lb').textContent = `${bar} bar`; $('#gk').classList.toggle('hell', !alles()); }, stell = (d) => () => { if (vorbei()) return; bar = enge(bar + d, 1, 8); Ton.raste(); mal(); }; mal(); $('#lm').onclick = stell(-1); $('#lpl').onclick = stell(1);
    const hin = (p) => { sp = [p[0], p[1] - 26]; drehe('#lpi', `translate(${sp[0]} ${sp[1]})`); const n = IDS.findIndex((_, i) => Math.hypot(ort(i)[0] - sp[0], ort(i)[1] - sp[1]) < 15); if (n !== wo) { wo = n; t = 0; } };
    finger(svg, { ab: hin, zug: hin, auf: () => { sp = null; wo = -1; t = 0; } });
    takt(svg, (dt) => {
      if (vorbei()) return false; tick += dt; warn -= dt; IDS.forEach((k, i) => { const z = wo === i && bar <= 2 && t > .3 && !(Z.zischt || []).includes(k) ? 1 : 0; hub[i] = (hub[i] || 0) + (z - (hub[i] || 0)) * Math.min(1, dt * 16); drehe(`#lk${i}`, `translate(0 ${(-hub[i] * 4.5).toFixed(1)})`); });
      alle('[id^=lz]').forEach((e) => { if (e.innerHTML && !(wo >= 0 && e.id === `lz${wo}`)) e.innerHTML = ''; }); if (wo < 0) return true; const k = IDS[wo], leck = (Z.zischt || []).includes(k), [x, y] = ort(wo);
      if (bar > 2) { if (tick % .12 < dt) Ton.pfff(); if (warn <= 0) { warn = 1.4; Ton.nein(); sag(`${bar} bar sind zu viel. Damit klappst du die Dichtlippen um. Höchstens 2.`, 'rot'); } return true; }
      t += dt; if (leck) { if (tick % .09 < dt) { Ton.pfff(); $(`#lz${wo}`).innerHTML = Array.from({ length: 5 }, () => { const a = rnd(-2.6, -.5); return L(`M${(x + Math.cos(a) * 14).toFixed(1)} ${(y + Math.sin(a) * 14).toFixed(1)}L${(x + Math.cos(a) * 27).toFixed(1)} ${(y + Math.sin(a) * 27).toFixed(1)}`, '#fff', 3); }).join(''); } } else if (t > .3 && t - dt <= .3) { Ton.klong(); brumm(20); }
      if (t > .5 && t - dt <= .5) { da[k] = leck ? 2 : 1; sag(leck ? `${PAKET[k].kurz} zischt, und der Kolben bleibt liegen.` : `${PAKET[k].kurz}: ein dumpfer Klack. Der Kolben kommt.`, leck ? 'rot' : 'gut'); mal(); } return true;
    });
    $('#gk').onclick = () => { if (vorbei()) return; if (alles()) return schluss(0, 'Notiert.'); Ton.nein(); sag(`Noch nicht geprüft: ${Spiel.aufzaehlen(IDS.filter((k) => !da[k]).map((k) => PAKET[k].kurz))}.`, 'rot'); };
  }

  // ---------- Prüfung: Stethoskop am Getriebe ----------
  function horchauto(o) {
    const c = o.c, Z = zustand(o.j).ohr, S = [['motor', 'Motorblock', 44, 190], ['glocke', 'Glocke mit Wandler', 124, 190], ['mitte', 'Mitte vom Getriebe', 232, quer(c) ? 128 : 160], ['hinten', quer(c) ? 'Seitlicher Deckel' : 'Hinteres Ende', quer(c) ? 334 : 320, quer(c) ? 170 : 200]], da = { 0: {}, 1: {} }; let halt = '0', wo = -1, t = 0, tick = 0;
    const laut = (i) => { if (!Z || (Z.bremse && halt === '0')) return .14; return [.92, .5][Math.abs(i - S.findIndex((s) => s[0] === Z.wo))] || .2; };
    const svg = rahmen('horchauto', { neu: 1, text: 'Das Auto hängt an der Bühne, der Hebel steht auf D. Halt die Spitze an jede Stelle, einmal mit freien und einmal mit gebremsten Rädern.', ...o },
      `${szene({ key: 'automatik.-', c, j: o.j }, 0, 0)}${S.map(([, , x, y], i) => `<g transform="translate(${x} ${y})"><circle r="17" fill="none" stroke="${O}" stroke-width="7"/><circle id="hr${i}" r="17" fill="none" stroke="${GELB}" stroke-width="4"/></g>`).join('')}<rect x="8" y="58" width="344" height="26" rx="8" fill="#1b2224" opacity=".9"/>${tx(20, 77, 'Geräusch', 18, '#dfe5e7', 'start')}<rect x="104" y="66" width="238" height="10" rx="5" fill="#3a4246"/><rect id="hl" x="104" y="66" width="0" height="10" rx="5" fill="${GRUEN}"/><rect x="8" y="272" width="344" height="28" rx="8" fill="#1b2224" opacity=".9"/>${tx(180, 292, 'Noch nichts abgehört.', 19, '#fff', 'middle', 'id="ht"')}<g id="hs" transform="translate(-90 0)"><path d="M0 0L14 40" stroke="${O}" stroke-width="6" stroke-linecap="round"/><path d="M0 0L14 40" stroke="#e8eef0" stroke-width="3.500" stroke-linecap="round"/>${box(4, 38, 26, 40, 8, BLAU)}</g>`,
      wahl('b', [['0', 'Räder frei'], ['1', 'Räder gebremst']]) + reihe(taste('Notieren')), '0 52 360 254');
    const mal = () => { zeigWahl('b', halt); S.forEach((_, i) => at(`#hr${i}`, { stroke: da[halt][i] ? (da[halt][i] > .5 ? ROT : GRUEN) : GELB })); }; mal(); beiWahl('b', (k) => { halt = k; t = 0; Ton.klack(); mal(); });
    const spitze = (p) => { drehe('#hs', `translate(${p[0]} ${p[1] - 44})`); const n = S.findIndex(([, , x, y]) => Math.hypot(x - p[0], y - p[1] + 44) < 24); if (n !== wo) { wo = n; t = 0; } }; finger(svg, { ab: spitze, zug: spitze, auf: () => { wo = -1; } });
    takt(svg, (dt) => {
      if (vorbei()) return false; tick += dt; const l = wo < 0 ? .3 : laut(wo); at('#hl', { width: (enge(l + Math.sin(tick * 31) * .03, 0, 1) * 238).toFixed(0), fill: l > .7 ? ROT : l > .35 ? GELB : GRUEN }); if (wo < 0) return true; t += dt; if (l > .3 && tick % (Z.art === 'klackt' ? .7 : .14) < dt) (Z.art === 'klackt' || Z.art === 'klappert' ? Ton.tack : Ton.knarz)();
      if (t > .45) { if (!da[halt][wo]) { da[halt][wo] = l; Ton.klick(); mal(); } $('#ht').textContent = `${S[wo][1]}: ${l > .8 ? 'Hier ist es am lautesten!' : l > .3 ? 'Man hört es, aber von weiter weg.' : 'leise und gleichmäßig.'}`; } return true;
    });
    $('#gk').onclick = () => {
      if (vorbei()) return; const n = [0, 1].map((b) => Object.keys(da[b]).length); if (!n.some((x) => x === S.length)) { Ton.nein(); const b = n[1] > n[0] ? 1 : 0; return sag(`Noch nicht abgehört: ${Spiel.aufzaehlen(S.filter((_, i) => !da[b][i]).map((s) => s[1]))}.`, 'rot'); }
      if (n[1] < S.length && !(Z && !Z.bremse)) o.erg = 'Überall gleich leise. Die Räder haben sich dabei frei gedreht.'; schluss(0, 'Notiert.');
    };
  }

  // ---------- Prüfung: Endspiel der Eingangswelle ----------
  function endspiel(o) {
    const c = o.c, s = zustand(o.j).endspiel || SOLLSPIEL(c)[2], versatz = rnd(.15, .8), X = 72, Y = 116; let x = rnd(.35, .7), nullt = null, gem = 0;
    const svg = rahmen('endspiel', { neu: 1, text: 'Schieb die Welle mit dem Finger ganz hinein und stell die Uhr auf null. Dann zieh sie ganz heraus und lies ab. Eine Umdrehung ist ein Millimeter.', ...o },
      `${grundbild('#8b9591')}${P('M206 12H310V220H206Z', 'url(#mGuss)')}${vf(222, 18, 80, 186, 8)}${box(196, 74, 20, 84, 4, 'url(#mStahl)')}<g id="ew">${box(150, 100, 80, 32, 3, 'url(#mStahl)')}${vf(154, 102, 34, 28, 7)}${box(144, 104, 8, 24, 2, '#c9d1d4')}</g><g id="es">${box(118, 111, 26, 10, 3, '#c9d1d4')}</g>${box(60, 168, 24, 60, 3, BLAU)}<circle cx="${X}" cy="${Y}" r="56" fill="#f8f9f4" stroke="${O}" stroke-width="4"/>${rays(X, Y, 50, (i) => `<path d="M0 -52v${i % 5 ? 4 : 9}" stroke="${O}" stroke-width="${i % 5 ? 1 : 2}"/>`)}${[0, 20, 40, 60, 80].map((v) => { const a = v / 100 * 6.283; return tx((X + Math.sin(a) * 33).toFixed(1), (Y - Math.cos(a) * 33 + 5).toFixed(1), v, 14); }).join('')}<path id="ez" d="M${X} ${Y + 10}V${Y - 46}" stroke="#c23a2d" stroke-width="3" stroke-linecap="round"/>${disc(X, Y, 5, O)}${tx(X, 26, '', 22, '#1f2a26', 'middle', 'id="et"')}${tx(X, 204, '1/100 mm', 14, '#fff')}`,
      reihe(taste('Uhr auf null', 'en', 'hell'), taste('Notieren')));
    const mal = () => { const q = -x * 15; drehe('#ew', `translate(${q} 0)`); drehe('#es', `translate(${q} 0)`); drehe('#ez', `rotate(${((x * s - (nullt === null ? -versatz : nullt)) * 360).toFixed(1)} ${X} ${Y})`); $('#et').textContent = nullt === 0 && gem ? mm(s) : ''; $('#gk').classList.toggle('hell', !gem); }; mal();
    finger(svg, { zug: (p, d) => { if (vorbei()) return; const vor = x; x = enge(x - d[0] / 62, 0, 1); if ((x === 0 || x === 1) && vor !== x) { Ton.tack(.8); brumm(15); } if (nullt === 0 && x > .985 && !gem) { gem = 1; Ton.klick(); sag(`Ganz draußen. Die Uhr zeigt ${mm(s)}.`, 'gut'); } mal(); } });
    $('#en').onclick = () => { if (vorbei()) return; if (x > .015) { Ton.nein(); return sag('Die Welle steht noch nicht ganz drinnen. So stimmt die Null nicht.', 'rot'); } nullt = 0; Ton.klick(); sag('Genullt. Jetzt zieh sie heraus.', 'gut'); mal(); };
    $('#gk').onclick = () => { if (vorbei()) return; if (gem) return schluss(0, 'Notiert.'); Ton.nein(); sag(nullt === null ? 'Ohne Nullpunkt sagt die Uhr nichts.' : 'Zieh die Welle erst bis zum Anschlag heraus.', 'rot'); };
  }

  // ---------- Fenster in der Glocke: dahinter dreht sich die Mitnehmerscheibe ----------
  const FX = 150, FY = -36, ZIEL = 90, amRad = (w, r) => [FX + Math.cos(w / 57.2958) * r, FY + Math.sin(w / 57.2958) * r];
  /** Scheibe in Ruhelage. offen = Schraubenlöcher ohne Schraube, risse = [Nummern der eingerissenen Löcher], ab = ausgerissen */
  const scheibe = (offen, risse, ab) => {
    const zahn = Array.from({ length: 72 }, (_, i) => { const a = i * 5, [x, y] = amRad(a, 194), [q, w] = amRad(a, 203); return `M${x.toFixed(1)} ${y.toFixed(1)}L${q.toFixed(1)} ${w.toFixed(1)}`; }).join(''), loch = (w, r, a) => { const [x, y] = amRad(w, r); return `M${(x - a).toFixed(1)} ${y.toFixed(1)}a${a} ${a} 0 1 0 ${a * 2} 0a${a} ${a} 0 1 0 ${-a * 2} 0Z`; };
    return `<path d="${zahn}" stroke="${O}" stroke-width="9"/><path d="${zahn}" stroke="#aab4b8" stroke-width="6"/><path fill-rule="evenodd" d="${loch(0, 0, 192)}${Array.from({ length: 8 }, (_, i) => loch(i * 45 + 22.5, 112, 21)).join('')}" fill="url(#mStahl)" stroke="${O}" stroke-width="1.600"/>${ring(FX, FY, 184, 2, '#8d979b')}${[0, 1, 2, 3].map((i) => {
      const w = i * 90, [x, y] = amRad(w, 156); let h = '';
      if (ab) h = `<g transform="translate(${x} ${y}) rotate(${w})"><path d="M-17 -9l9 -7l7 4l10 -5l8 9l-4 7l5 9l-11 7l-8 -5l-9 4l-9 -9l5 -7z" fill="#14181a"/><path d="M-8 -16l-12 -12M10 13l14 9" stroke="#14181a" stroke-width="3"/></g>`; else h = (offen.includes(i) ? disc(x, y, 9, '#14181a') + disc(x, y, 5, '#8a6a2a') : disc(x, y, 14, '#c9d1d4') + `<g transform="translate(${x} ${y})"><path d="M-9 -5L0 -10L9 -5V5L0 10L-9 5Z" fill="#59646a" stroke="${O}" stroke-width="1.500"/></g>`);
      if (risse.includes(i) && !ab) { const [q, r] = amRad(w + 20, 128), [a, b] = amRad(w + 8, 146), [e, f] = amRad(w - 13, 178), [n, k] = amRad(w - 6, 168); h = `<path d="M${q} ${r}L${a} ${b}L${x} ${y}L${n} ${k}L${e} ${f}" fill="none" stroke="#14181a" stroke-width="4" stroke-linejoin="round"/>${h}`; } return h;
    }).join('')}`;
  };
  const fensterbild = (z, g) => `<rect width="300" height="220" fill="#15191b"/><g id="fw"><circle cx="${FX}" cy="${FY}" r="180" fill="url(#gWand)"/>${[20, 140, 260].map((w) => { const [x, y] = amRad(w, 112), [q, r] = amRad(w, 172); return L(`M${x} ${y}L${q} ${r}`, '#fff', 9, .9); }).join('')}</g><g id="fs">${z}</g><path fill-rule="evenodd" d="M-20 -20H320V240H-20ZM66 30Q46 30 46 50V160Q46 184 70 184H230Q254 184 254 160V50Q254 30 234 30Z" fill="url(#mGuss)" stroke="${O}" stroke-width="2"/>${[[24, 40], [276, 40], [24, 180], [276, 180]].map(([x, y]) => disc(x, y, 8, '#59646a')).join('')}${g || ''}`;
  /** Den Motor nur in Laufrichtung drehen */
  const kurbel = (dreh) => { let rueck = 0; return kreisen((d) => { if (vorbei()) return; if (d < 0) { rueck -= d; if (rueck > 70) { rueck = 0; Ton.nein(); sag('Nur rechts herum, in Laufrichtung. Rückwärts springt gern der Riemen oder die Kette über.', 'rot'); } return; } dreh(d * .75); if (Math.random() < .07) Ton.raste(); }); };

  function fensterblick(o) {
    const Z = zustand(o.j), a0 = rnd(200, 320), gef = {}; let a = 0, b = 0, zug = 0, p0 = null, lauf = 0, gesehen = '';
    const svg = rahmen('fensterblick', { neu: 1, text: 'Dreh den Motor von Hand weiter, indem du rechts herum Kreise malst, und schau dir die Scheibe rundherum an. Fällt dir etwas auf, tipp darauf.', ...o }, fensterbild(scheibe([], Z.riss ? [0] : [], Z.steht)), reihe(taste('Motor laufen lassen', 'fl', 'hell'), taste('Notieren')));
    const mal = () => { drehe('#fs', `rotate(${(a0 + a).toFixed(1)} ${FX} ${FY})`); drehe('#fw', `rotate(${(a0 + b).toFixed(1)} ${FX} ${FY})`); $('#gk').classList.toggle('hell', a < 360 || !gesehen); }; mal();
    const k = kurbel((d) => { if (lauf > 0) return; a += d; if (!Z.steht) b += d; mal(); });
    finger(svg, { ab: (p) => { p0 = p; zug = 0; k.ab(p); }, zug: (p, d) => { zug += Math.hypot(...d); k.zug(p, d); }, auf: () => {
      if (!p0 || zug > 9 || lauf > 0 || vorbei()) return; const nah = [0, 1, 2, 3].find((i) => (Z.steht || (Z.riss && i === 0)) && [amRad(a0 + a + i * 90, 156), amRad(a0 + a + i * 90 + 14, 138)].some(([x, y]) => Math.hypot(x - p0[0], y - p0[1]) < 30)); if (nah === undefined) { Ton.klick(); return sag('Hier ist das Blech heil.'); }
      gef.riss = 1; Ton.klack(); brumm(25); sag(Z.steht ? 'Das Loch ist ausgerissen. Hier hält nichts mehr den Wandler.' : 'Ein Riss, von der Schraube bis zur nächsten Bohrung!', 'rot');
    } });
    $('#fl').onclick = () => { if (vorbei() || lauf > 0) return; const h = Spiel.hindernis('einlegen', o.j); if (h) { gesehen = 'nein'; Ton.nein(); mal(); return sag(`Laufen lassen geht gerade nicht. ${h}`, 'rot'); } lauf = 2.2; Ton.surr(); };
    takt(svg, (dt) => { if (vorbei()) return false; if (lauf <= 0) return true; lauf -= dt; const w = Math.min(1, (2.2 - lauf) * 2, lauf * 2 + .1) * 620 * dt; a += w; if (!Z.steht) b += w; if (Math.random() < dt * 14) Ton.surr(); if (lauf <= 0) { gesehen = 'ja'; sag(Z.steht ? 'Der Zahnkranz dreht. Die weißen Striche am Wandler dahinter bleiben stehen!' : 'Zahnkranz und Wandler drehen gemeinsam.', Z.steht ? 'rot' : 'gut'); } mal(); return true; });
    $('#gk').onclick = () => {
      if (vorbei()) return; if (!gesehen) { Ton.nein(); return sag('Und was macht der Wandler, wenn der Motor läuft?', 'rot'); } if (a < 360) { Ton.nein(); return sag('Du hast sie noch nicht einmal ganz herumgedreht.', 'rot'); }
      const dreht = gesehen === 'nein' ? 'Laufen lassen ging gerade nicht.' : 'Läuft der Motor, dreht der Wandler mit.'; if (Z.steht) { if (gesehen === 'nein' && !gef.riss) o.erg = `Rundherum ist dir nichts aufgefallen. ${dreht}`; } else if (Z.riss ? !gef.riss : gesehen === 'nein') o.erg = `${Z.riss ? 'Rundherum ist dir nichts aufgefallen.' : 'Kein Riss, alle vier Wandlerschrauben sitzen.'} ${dreht}`; schluss(0, 'Notiert.');
    };
  }

  // ---------- Handgriff: die vier Schrauben zwischen Scheibe und Wandler ----------
  function fenster(o) {
    const Z = zustand(o.j), a0 = 40, fertig = new Set(), rein = !!o.rein, krank = !o.j.neu['automatik.flex']; let a = 0, h = 0, f = 0, an = false, leer = 0;
    const svg = rahmen('fenster', { titel: rein ? 'Wandler anschrauben' : 'Wandler losschrauben', text: `Durchs Fenster siehst du immer nur eine von vier Schrauben. Mal rechts herum Kreise, bis sie in der Mitte steht. Dann halt die Taste, bis sie ${rein ? 'fest' : 'los'} ist.`, ...o }, fensterbild(`<g id="fsi"></g>`, `<g id="fm"><path d="M150 26l-9 -14h18z" fill="${GELB}" stroke="${O}" stroke-width="1.500"/></g>${balken}`), reihe(taste(rein ? 'Halten: anziehen' : 'Halten: lösen')));
    const mitte = () => [0, 1, 2, 3].find((i) => Math.abs((((a0 + a + i * 90 - ZIEL) % 360) + 540) % 360 - 180) < 7), bild = () => { $('#fsi').innerHTML = scheibe([0, 1, 2, 3].filter((i) => fertig.has(i) !== rein), krank && Z.riss ? [0] : [], krank && Z.steht); };
    const mal = () => { drehe('#fs', `rotate(${(a0 + a).toFixed(1)} ${FX} ${FY})`); drehe('#fw', `rotate(${(a0 + a).toFixed(1)} ${FX} ${FY})`); const i = mitte(); at('#fm path', { fill: i === undefined ? '#8d979b' : fertig.has(i) ? BLAU : GRUEN }); fort((fertig.size + h) / 4); }; bild(); mal();
    const k = kurbel((d) => { if (h > 0) return; a += d; mal(); }); finger(svg, { ab: k.ab, zug: k.zug });
    halten($('#gk'), (dt) => {
      if (vorbei()) return; const i = mitte(); if (i === undefined || fertig.has(i)) { if (!an) { an = true; Ton.nein(); leer++; sag(i === undefined ? 'Hier ist keine Schraube. Dreh weiter, bis eine in der Mitte steht.' : 'Die hast du schon. Dreh weiter zur nächsten.', 'rot'); } return; }
      an = true; h += dt / .75; if (Math.random() < dt * 12) Ton.ratsche(); mal(); if (h < 1) return; h = 0; fertig.add(i); if (rein) Ton.klick(); else Ton.pling(); brumm(20); bild(); mal(); if (fertig.size === 4) { f = leer > 5 ? 1 : 0; return schluss(f, f ? '' : o.gut || (rein ? 'Alle vier sitzen. Der Wandler hängt an der Scheibe.' : 'Alle vier sind los. Der Wandler bleibt jetzt am Getriebe.')); } sag(`Noch ${4 - fertig.size}.`, 'gut');
    }, () => { an = false; h = 0; mal(); });
  }

  // ---------- Handgriff: Lamellen einweichen, schichten, Spiel einstellen ----------
  function lamellen(o) {
    const id = o.key.split('.')[1], [n, s] = zahl(o.c, id), N = n + s, erste = n > s ? 1 : 0, reib = (i) => (i + erste) % 2, [lo, hi] = spiel(o.c, id), ringe = !(rfe(o.c) ? /^(ud|od|c2)$/ : /^(od|l24)$/).test(id), stufe0 = Math.floor(rnd(0, 4)), start = lo + stufe0 * .4 + (hi - lo) * rnd(.3, .7), RI = [1.6, 2, 2.4, 2.8], h = Math.min(13, 128 / N), X0 = 72, B = 156, BOD = 192, liegt = []; let nass = false, f = 0, daneben = 0, fall = null, ring = 0, t = 0, ph = rnd(0, 6);
    const svg = rahmen('lamellen', { neu: 1, text: `${n} Reiblamellen und ${s} Stahllamellen, immer im Wechsel${n > s ? ', außen je eine Reiblamelle' : ', die erste ist aus Stahl'}. Sie pendeln am Haken: Lass jede fallen, wenn sie über der Trommel steht.`, ...o },
      `${grundbild('#59625f')}${quader(54, 48, 192, 160, '#1b2022', 5)}${quader(116, 56, 68, 140, '#3a4347', 3)}${vf(118, 58, 64, 134, 7)}${quader(50, 44, 14, 160, 'url(#mGuss)', 3)}${quader(236, 44, 14, 160, 'url(#mGuss)', 3)}${quader(50, 200, 200, 14, 'url(#mGuss)', 4)}${quader(74, BOD, 152, 8, '#6f7a80', 2)}<g id="lr"></g><g id="lp"></g><g id="lf"></g><g id="lh"><path d="M0 -30V16" stroke="${O}" stroke-width="4"/>${box(-30, 14, 60, 7, 3, '#c23a2d')}</g>${balken}`, '<div id="lt"></div>');
    const rest = (r) => (r ? n : s) - liegt.filter((q) => q === r).length, mal = () => { $('#lr').innerHTML = [1, 0].map((r) => tx(275, 92 + (1 - r) * 62, `${rest(r)}×`, 24, '#fff') + lamelle(256, 98 + (1 - r) * 62, 38, 13, r, false, nass)).join(''); $('#lp').innerHTML = liegt.map((r, i) => lamelle(X0, BOD - (i + 1) * h, B, h, r, false, nass)).join('') + (ring ? quader(X0 - 4, BOD - N * h - ring * 4, B + 8, ring * 3, '#c9a24a', 1) : ''); fort((liegt.length + (ring ? 1 : 0)) / (N + (ringe ? 1 : 0))); }, x = () => Math.sin(t * 1.55 + ph) * 48;
    const tasten = () => { $('#lt').innerHTML = `${nass ? '' : reihe(taste('Reiblamellen 30 min in ATF legen', 'ln', 'hell'))}${reihe(taste('Reiblamelle', 'l0'), taste('Stahllamelle', 'l1'))}`; if ($('#ln')) $('#ln').onclick = () => { if (vorbei() || fall) return; nass = true; Ton.blubb(); sag('Gut vollgesaugt. Jetzt schichten.', 'gut'); tasten(); }; $('#l0').onclick = () => lass(1); $('#l1').onclick = () => lass(0); };
    const lass = (r) => {
      if (vorbei() || fall || liegt.length >= N) return; if (r !== reib(liegt.length)) { f++; Ton.nein(); return sag(!liegt.length ? (r ? 'Der Kolben drückt auf Stahl. Direkt auf ihm frisst sich der Belag fest.' : 'Hier liegt außen eine Reiblamelle. Der Stahl sitzt dazwischen.') : r ? 'Zwei Reiblamellen nebeneinander rutschen.' : 'Zwei Stahllamellen nebeneinander greifen nicht.', 'rot'); }
      if (r && !nass) { f += 2; nass = true; Ton.nein(); sag('Trocken eingebaut! Beim ersten Anfahren verbrennt der Belag.', 'rot'); tasten(); } fall = { r, x: x(), y: 30, v: 0 };
    };
    const ringwahl = () => {
      if (!ringe) return setTimeout(() => { if (!vorbei()) schluss(Math.min(3, f), f ? '' : `Gemessen: ${mm(start)} Spiel, erlaubt sind ${mm(lo)} bis ${mm(hi)}. Passt.`); }, 350);
      sag(`Mit dem ${komma(RI[0])}-mm-Sicherungsring misst du ${mm(start)} Spiel. Erlaubt sind ${mm(lo)} bis ${mm(hi)}. Welcher Ring passt?`); $('#lt').innerHTML = reihe(...RI.map((r, i) => `<button class="knopf breit ${i ? '' : 'hell'}" data-r="${r}">${komma(r)} mm</button>`));
      alle('[data-r]').forEach((b) => { b.onclick = () => { if (vorbei()) return; ring = +b.dataset.r; const q = start - (ring - RI[0]); mal(); if (q >= lo - .001 && q <= hi + .001) return schluss(Math.min(3, f), `${mm(q)} Spiel. Genau richtig.`); f++; Ton.nein(); sag(`${mm(Math.max(0, q))}. ${q > hi ? 'Zu viel Spiel, der Kolben fährt zu weit und die Kupplung greift zu spät.' : 'Zu wenig Spiel, die Lamellen schleifen und verbrennen.'}`, 'rot'); }; });
    };
    tasten(); mal(); takt(svg, (dt) => {
      if (vorbei()) return false; t += dt; drehe('#lh', `translate(${(150 + x()).toFixed(1)} 6)`); if (liegt.length >= N) { at('#lh', { opacity: 0 }); return false; } if (!fall) { $('#lf').innerHTML = ''; return true; }
      fall.v += dt * 900; fall.y += fall.v * dt; const ziel = BOD - (liegt.length + 1) * h; const gut = Math.abs(fall.x) < 17; $('#lf').innerHTML = `<g transform="translate(${(fall.x * (gut ? Math.max(0, 1 - (fall.y - 30) / Math.max(1, ziel - 30)) : 1)).toFixed(1)} 0)">${lamelle(X0, Math.min(fall.y, gut ? ziel : 34), B, h, fall.r, false, nass)}</g>`;
      if (!gut && fall.y > 36) { daneben++; if (daneben > 2) { daneben = 0; f++; } fall = null; Ton.klong(); brumm(40); sag('Daneben. Die Nasen liegen auf dem Trommelrand statt in den Nuten.', 'rot'); return true; }
      if (fall && fall.y >= ziel) { liegt.push(fall.r); fall = null; Ton.klack(); brumm(12); mal(); if (liegt.length < N) sag(`${liegt.length} von ${N}.`, 'gut'); else ringwahl(); } return true;
    });
  }

  // ---------- Handgriff: Schaltungen mit dem Tester neu anlernen ----------
  function anlernen(o) {
    const IDS = pakete(o.c).filter((k) => !/^(rl|b3)$/.test(k)), q = (k) => Math.round(k * IDS.length / 3), LOS = ['D', 'N', 'D'].map((h, k) => [h, IDS.slice(q(k), q(k + 1))]); let i = -1, // für R und B3 lernt das Steuergerät nichts
      warten = 0, frist = 0, hebel = 'P', bremse = false, f = 0, tick = 0;
    const HX = { P: 44, R: 76, N: 108, D: 140 }, svg = rahmen('anlernen', { neu: 1, text: 'Der Motor läuft. Das Gerät sagt dir, was du tun sollst. Wenn es umschalten verlangt, dann sofort. Vorher bleibt der Hebel, wo er ist.', ...o },
      `${grundbild('#4d5654')}${box(84, 10, 206, 118, 10, '#24312b')}<rect x="94" y="20" width="186" height="84" rx="4" fill="#cfe0b8"/>${tx(187, 46, '', 19, '#24312b', 'middle', 'id="q1"')}${tx(187, 68, '', 19, '#24312b', 'middle', 'id="q2"')}<rect x="106" y="82" width="162" height="10" rx="5" fill="#a9bd8f"/><rect id="qb" x="106" y="82" width="0" height="10" rx="5" fill="#2f7a4a"/>${box(8, 20, 62, 178, 12, '#1f2426')}${Object.entries(HX).map(([k, y]) => tx(24, y + 6, k, 20, '#dfe5e7')).join('')}<path d="M48 36V158" stroke="#0c1011" stroke-width="10" stroke-linecap="round"/><g id="qh">${disc(48, 0, 13, '#59646a')}${disc(48, 0, 7, '#dfe5e7')}</g><g id="qp">${box(196, 142, 62, 58, 6, '#2a2f32')}${vf(202, 148, 50, 46, 9)}</g>${tx(150, 176, 'Bremse', 17, '#dfe5e7')}`,
      wahl('h', Object.keys(HX).map((k) => [k, k])) + reihe(taste('Bremse treten', 'qt', 'hell'), taste('Lernen starten')));
    const schirm = (a, b = '') => { $('#q1').textContent = a; $('#q2').textContent = b; }, mal = () => { zeigWahl('h', hebel); drehe('#qh', `translate(0 ${HX[hebel]})`); drehe('#qp', `translate(0 ${bremse ? 9 : 0})`); $('#qt').textContent = bremse ? 'Bremse loslassen' : 'Bremse treten'; $('#qt').classList.toggle('gelb', bremse); $('#gk').disabled = i >= 0; at('#qb', { width: (enge(i < 0 ? 0 : (i + (warten ? 0 : .5)) / 3, 0, 1) * 162).toFixed(0) }); };
    const bereit = () => { i = -1; warten = 0; frist = 0; schirm('Bremse treten,', 'Hebel auf N'); mal(); }, abbruch = (t) => { f++; Ton.nein(); brumm(70); sag(t, 'rot'); bereit(); }, lerne = (k) => { i = k; warten = rnd(1.1, 2.5); frist = 0; schirm(`Lernt ${LOS[k][1].map((q) => PAKET[q].kurz).join(', ')}`, 'bitte warten …'); mal(); }; bereit();
    beiWahl('h', (k) => {
      const vor = hebel; hebel = k; Ton.klack(); if (!bremse && vor === 'P' && k !== 'P') { hebel = 'P'; Ton.nein(); mal(); return sag('Der Hebel ist gesperrt. Aus P kommt er nur mit dem Fuß auf der Bremse.', 'rot'); } mal(); if (i < 0) return;
      if (frist > 0) { if (k === LOS[i][0]) { if (i === 2) { i = 3; at('#qb', { width: 162 }); schirm('Alle gelernt', 'Fertig'); return schluss(Math.min(3, f), f ? '' : o.gut || 'Jede Kupplung kennt wieder ihre Füllmenge.'); } sag('Rechtzeitig.', 'gut'); lerne(i + 1); } else abbruch(`Verlangt war ${LOS[i][0]}. Das Gerät hat abgebrochen.`); } else abbruch('Zu früh umgeschaltet. Das Gerät hat abgebrochen.');
    });
    $('#qt').onclick = () => { if (vorbei()) return; bremse = !bremse; Ton.klick(); mal(); if (!bremse && i >= 0) abbruch('Fuß von der Bremse! Das Auto ruckt an, und das Gerät bricht ab.'); };
    $('#gk').onclick = () => { if (vorbei() || i >= 0) return; if (!bremse || hebel !== 'N') { Ton.nein(); return sag(bremse ? 'Der Hebel steht noch nicht auf N.' : 'Erst den Fuß auf die Bremse.', 'rot'); } Ton.pling(); lerne(0); };
    takt(svg, (dt) => {
      if (vorbei()) return false; tick += dt; if (warten > 0) { warten -= dt; if (tick % .3 < dt) Ton.raste(); if (warten <= 0) { warten = 0; frist = 1.9; schirm(`Jetzt auf ${LOS[i][0]}!`); Ton.pling(); brumm(40); mal(); } } else if (frist > 0) { at('#q1', { opacity: tick % .3 < .18 ? 1 : .35 }); frist -= dt; if (frist <= 0) abbruch('Zu langsam. Nach zwei Sekunden bricht das Gerät ab.'); }
      if (!(frist > 0)) at('#q1', { opacity: 1 }); return true;
    });
  }

  // ---------- Handgriff: Wählhebelseil ----------
  const wseil = (o) => einstellen('wseil', { titel: 'Wählhebelseil einstellen', text: 'Im Getriebe steht der Hebel am Anschlag in P. Schieb das Seil in seiner Klemme nach links oder rechts, bis auch der Wählhebel genau auf P zeigt. Dann zieh fest.', ...o }, {
    bild: `${grundbild('#4d5654')}${box(20, 18, 260, 62, 10, '#1f2426')}${['P', 'R', 'N', 'D'].map((k, i) => tx(72 + i * 52, 44, k, 25, '#dfe5e7') + L(`M${72 + i * 52} 52v10`, '#dfe5e7', 3)).join('')}${P('M30 156H270V206H30Z', 'url(#mGuss)')}${disc(150, 180, 19, '#59646a')}${L('M150 180L118 142', O, 14)}${L('M150 180L118 142', '#c9d1d4', 10)}${disc(150, 180, 7, O)}${tx(228, 188, 'steht auf P', 18, '#1f2a26')}<path id="wl" fill="none" stroke="${O}" stroke-width="9"/><path id="wm" fill="none" stroke="#8d979b" stroke-width="6"/><g id="wz"><path d="M-11 88L0 66L11 88Z" fill="${GELB}" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>${box(-13, 88, 26, 14, 4, '#c23a2d')}</g>${box(104, 130, 28, 18, 4, '#c9a24a')}`,
    mal: (v) => { const x = 40 + v * 128, d = `M${x} 98Q${x} 126 118 138`; at('#wl', { d }); at('#wm', { d }); drehe('#wz', `translate(${x} 0)`); },
    start: .92, ziel: .25, tol: .04, weg: .012, zug: 330, lose: 'Der Hebel zeigt schon vor P. Im Getriebe wäre dann noch nicht ganz P eingerastet.', fest: 'Der Hebel zeigt zwischen P und R. So startet er nur, wenn man am Hebel zieht.', gut: 'Hebel und Getriebe meinen jetzt dasselbe.' });

  // ---------- Bilder für die Handgriffe, die es schon gibt (naht, folge, druck, gleich), siehe griffplan.js ----------
  const kreis = (r, a = 0, b = 360) => { const q = (w) => `${(150 + Math.sin(w / 57.2958) * r).toFixed(1)} ${(110 - Math.cos(w / 57.2958) * r).toFixed(1)}`; return `M${q(a)}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${q(Math.min(b, 359.8))}`; };
  const BILD = {
    /** Trommel von oben, der Sicherungsring liegt in seiner Nut. rein: noch ist sie leer. */
    ring: { pfad: kreis(83, 14, 346), bild: (o) => `${grundbild('#59625f')}${disc(150, 110, 101, 'url(#mGuss)')}${rays(150, 110, 16, () => '<rect x="-7" y="-101" width="14" height="13" rx="2" fill="#1b2022"/>')}${disc(150, 110, 88, '#1b2022')}${rays(150, 110, 16, () => `<rect x="-8" y="-84" width="16" height="14" rx="2" fill="#aab4b8" stroke="${O}"/>`)}${disc(150, 110, 75, 'url(#mStahl)')}${disc(150, 110, 44, '#1b2022')}${disc(150, 110, 34, '#6f7a80')}${disc(150, 110, 13, '#1b2022')}${o.rein ? '' : L(kreis(83, 10, 350), O, 10) + L(kreis(83, 10, 350), '#7d8b90', 6.5)}` },
    /** Wanne von innen, mit Magnet und Schraubenlöchern */
    wanne: { pfad: 'M150 40H250L264 54V166L250 180H50L36 166V54L50 40H146', bild: () => `${grundbild('#4d5654')}${P('M30 20H270L286 36V184L270 200H30L14 184V36Z', 'url(#mStahl)')}${P('M64 52H236L252 66V154L236 168H64L48 154V66Z', '#59646a')}${L('M70 58H230M70 162H230', '#fff', 1.5, .25)}${disc(210, 110, 17, '#23282b')}${disc(210, 110, 13, '#6f7a80')}${[[60, 30], [120, 30], [180, 30], [240, 30], [60, 190], [120, 190], [180, 190], [240, 190], [25, 80], [25, 140], [275, 80], [275, 140]].map(([x, y]) => disc(x, y, 5, '#1b2022')).join('')}` },
    /** Kolben mit seinen Dichtlippen */
    kolben: { pfad: kreis(84), bild: () => `${grundbild('#8b9591')}${disc(150, 110, 94, '#6f7a80')}${ring(150, 110, 84, 9, '#a5522f')}${disc(150, 110, 70, 'url(#mStahl)')}${rays(150, 110, 10, () => `<circle cy="-54" r="8" fill="#59646a" stroke="${O}"/><circle cy="-54" r="3.500" fill="#c9d1d4"/>`)}${ring(150, 110, 34, 7, '#a5522f')}${disc(150, 110, 29, '#1b2022')}` },
    /** Steckerhülse von vorn */
    huelse: { pfad: kreis(66), bild: () => `${grundbild('#8b9591')}${disc(150, 110, 88, '#c9b98a')}${disc(150, 110, 78, '#a8976a')}${ring(150, 110, 66, 10, '#a5522f')}${disc(150, 110, 54, '#23282b')}${rays(150, 110, 8, () => '<circle cy="-36" r="6" fill="#d9b23c" stroke="#23282b"/>')}${rays(150, 110, 5, () => '<circle cy="-16" r="6" fill="#d9b23c" stroke="#23282b"/>')}` },
    /** Stecker am Steuergerät von vorn, zwei Reihen Stifte */
    stifte: () => `${grundbild('#8b9591')}${L('M150 176V230', O, 34)}${L('M150 176V230', '#33393c', 30)}${L('M140 186V230M150 186V230M160 186V230', '#59646a', 3)}${box(104, 160, 92, 22, 6, '#2b3235')}${box(34, 44, 232, 122, 14, '#3a4246')}${box(48, 58, 204, 94, 7, '#14181a')}${[82, 128].map((y) => Array.from({ length: 9 }, (_, i) => box(59 + i * 21, y - 10, 12, 20, 2, '#d9b23c')).join('')).join('')}`,
    /** Hals vom Filter und die Bohrung zur Pumpe, aufgeschnitten */
    filter: { vb: '0 0 300 128', bild: () => `${grundbild('#8b9591')}${P('M30 -10H270V50H176V22H124V50H30Z', 'url(#mGuss)')}<rect x="126" y="-10" width="48" height="34" fill="#1b2022"/>${[121, 171].map((x) => disc(x + 4, 38, 5.5, '#a5522f')).join('')}${box(130, 60, 40, 30, 4, '#e2e2d8')}${box(52, 84, 196, 32, 8, '#e2e2d8')}${vf(62, 89, 176, 22, 12)}${L('M150 58V44M144 50L150 43L156 50', GELB, 4)}` },
  };
  /** Pumpe mit zwei Gleithämmern aus dem Gehäuse ziehen. a und b: so weit ist sie links und rechts schon heraus */
  const gleithaemmer = (a, b) => {
    const l = 142 - a * 8, r = 142 - b * 8, stab = (x, y, h) => `${box(x - 4, y - 104, 8, 106, 2, 'url(#mStahl)')}${box(x - 15, y - 112, 30, 9, 3, '#3a4145')}${box(x - 13, y - 58 - h, 26, 34, 5, BLAU)}`;
    return `<rect x="76" y="150" width="148" height="70" fill="#1b2022"/>${P('M10 140H76V220H10ZM224 140H290V220H224Z', 'url(#mGuss)')}${box(136, Math.min(l, r) + 14, 28, 80, 3, 'url(#mStahl)')}<path d="M80 ${l}L220 ${r}v26L80 ${l + 26}Z" fill="#c2cacd" stroke="${O}" stroke-width="1.800"/><path d="M84 ${l + 9}L216 ${r + 9}" stroke="${O}" stroke-width="1.500" opacity=".4"/>${stab(100, l + 2, a % 1 * 26)}${stab(200, r + 2, b % 1 * 26)}`;
  };
  /** Rückholfedern unter dem Kolben zusammendrücken */
  PRESSEN.federn = {
    bild: () => `${grundbild()}${P('M40 96H62V190H214V96H236V212H40Z', 'url(#mGuss)')}${box(66, 172, 144, 16, 3, '#6f7a80')}<g id="pp"></g><g id="ph">${box(130, -70, 16, 134, 2, 'url(#mStahl)', '')}${box(104, 62, 68, 12, 3, BLAU)}${box(108, 74, 9, 26, 2, BLAU)}${box(159, 74, 9, 26, 2, BLAU)}</g>${box(52, 14, 172, 16, 4, BLAU)}`,
    mal: (p, v) => { const y = 112 + p * 26 + v * 4; $('#pp').innerHTML = `${[84, 104, 124, 152, 172, 192].map((x) => { const h = (170 - y - 9) / 5, d = `M${x - 6} ${y + 9}l12 ${h}l-12 ${h}l12 ${h}l-12 ${h}l12 ${h}`; return L(d, O, 4) + L(d, '#dfe5e7', 2.2); }).join('')}${box(70, y, 136, 9, 3, 'url(#mStahl)')}${p < 1 ? box(62, 108, 14, 5, 1, '#c9a24a') + box(200, 108, 14, 5, 1, '#c9a24a') : ''}`; drehe('#ph', `translate(0 ${y - 100})`); },
  };
  Object.assign(Automat, { BILD, gleithaemmer });

  Object.assign(Griff, { wahl, beiWahl, zeigWahl, gangweise, manometer, luftprobe, horchauto, endspiel, fensterblick, fenster, lamellen, anlernen, wseil });
})();
