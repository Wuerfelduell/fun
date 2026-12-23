/* Ablauf und Oberfläche. Regeln liefern Ereignisse, die hier nacheinander gezeigt werden. */
(() => {
  const R = window.Regeln, B = window.Bot, G = window.Figuren, F = R.FELDER, T = window.Ton;
  const $ = (x) => document.querySelector(x), app = $('#app'), blatt = $('#blatt'), K = G.kies;
  const AUF = ['#fff', '#fff', '#2b1145', '#fff', '#2b1145', '#2b1145'], PULT = ['#c0202f', '#1a4fd0', '#ffc400', '#0a7a47', '#ff7ac8', '#7deaf0'];
  const SPEICHER = 'hai.stand', OPT = 'hai.optionen', TEMPO = window.TESTLAUF || 1;
  const lies = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const merke = (k, v) => { try { if (v) localStorage.setItem(k, JSON.stringify(v)); else localStorage.removeItem(k); } catch (e) { /* ohne Speicher geht es auch */ } };
  const opt = { ton: true, lang: false, regeln: false, brett: -1, stark: 1, news: true, flott: false, ...lies(OPT) }; T.setze(opt.ton); if (opt.runden) { opt.lang = opt.runden > 8; delete opt.runden; }
  let leucht = [], eile = 1, s = null, sicht = null, lauf = 0, wahl = null, schlaf = null, ruht = false, ziele = {}, glanz = -1, frisch = -1, blasen = {}, maß = null, blick = [1, 1, 1, 1, 1, 1];

  const farbe = (i) => s.sp[i].farbe, name = (i) => G.NAMEN[farbe(i)], stil = (c) => `--c:${G.FARBEN[c]};--p:${PULT[c]};--auf:${AUF[c]}`;
  const ich = (i) => !s.sp[i].bot, k = (n) => `<span class="nw">${K}${n}</span>`;

  /* Warten, das bei Pause stehen bleibt und sich durch Tippen abkürzen lässt */
  function warte(ms) {
    return new Promise((fertig) => {
      let rest = ms * TEMPO * eile, t = performance.now();
      const ende = () => { schlaf = null; clearInterval(u); fertig(); };
      const u = setInterval(() => { const j = performance.now(); if (!ruht && blatt.hidden) rest -= j - t; t = j; if (rest <= 0) ende(); }, 30 * TEMPO);
      schlaf = ende;
    });
  }
  window.Bande.onPause((an) => { ruht = an; });
  document.addEventListener('visibilitychange', () => { ruht = document.hidden; });

  /* ---------- Brett ---------- */
  const mitte = (i) => [(F[i].x + .5) * maß.w, (F[i].y + .5) * maß.h];
  function brett() {
    const el = $('.brett'); if (!el) return;
    const b = el.clientWidth, h = el.clientHeight; maß = { w: b / 4, h: h / (F.length / 4) };
    const { w, h: hh } = maß, rand = 6, bw = w - 2 * rand, bh = hh - 2 * rand;
    const punkte = F.map((_, i) => mitte(i).join(' ')), strom = `M${punkte.join('L')}Z`;
    const c = (i) => (sicht.f[i][0] < 0 ? null : farbe(sicht.f[i][0]));
    let boden = '', farbig = '', pfeile = '', felder = '';
    R.HAEUSER.forEach((i) => {
      const x = F[i].x * w + rand, y = F[i].y * hh + rand, wem = sicht.f[i][0], f = wem < 0 ? '#fbeccb' : G.FARBEN[c(i)];
      if (wem >= 0) boden += `<rect x="${x - 3}" y="${y - 3}" width="${bw + 6}" height="${bh + 6}" rx="19" fill="#fff"/>`;
      farbig += `<rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="16" fill="${f}"/>`;
      if (wem >= 0) for (const n of R.NACHBARN[i]) if (n > i && sicht.f[n][0] === wem) {
        const q = F[n], quer = q.y === F[i].y, x0 = Math.min(F[i].x, q.x) * w, y0 = Math.min(F[i].y, q.y) * hh, d = 26;
        const [rx, ry, rw, rh] = quer ? [x0 + w - rand - 3, y0 + rand + 10, 2 * rand + 6, bh - 20] : [x0 + rand + 10, y0 + hh - rand - 3, bw - 20, 2 * rand + 6];
        farbig += `<rect x="${rx}" y="${ry}" width="${rw}" height="${rh}" fill="${f}"/>`;
      }
    });
    F.forEach((_, i) => {
      const [x, y] = mitte(i), [a, d] = mitte((i + 1) % R.N), g = Math.atan2(d - y, a - x) * 180 / Math.PI;
      pfeile += `<path d="M-4-6L3 0-4 6" transform="translate(${(x + a) / 2} ${(y + d) / 2}) rotate(${g})" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
    });
    F.forEach((X, i) => {
      const [x, y] = mitte(i), wem = sicht.f[i][0], z = ziele[i], ist = z || glanz === i;
      const gr = Math.min(bw * .74, (bh - 20) * 1.16), sk = gr / 100;
      let in_ = '';
      if (X.g) {
        const n = wem < 0 ? X.preis : R.miete(sicht, i), tx = wem < 0 ? '#2b1145' : AUF[c(i)], tw = String(n).length > 1 ? 21 : 11;
        in_ = `<g transform="translate(${x - gr / 2} ${y + bh / 2 - 19 - gr * .88})"><g transform="scale(${sk})"><g class="haus">${G.haus(X.bild, sicht.f[i][1], '#fff3e0', '#d9c7e8')}</g></g></g>`
          + `<g transform="translate(${x - (tw + 19) / 2} ${y + bh / 2 - 16})"><g transform="scale(.7)">${K.replace(/<svg[^>]*>|<\/svg>/g, '')}</g><text x="19" y="12.500" font-size="16" fill="${tx}">${n}</text></g>`;
      } else {
        const r = Math.min(bw, bh) * .5, g2 = r * 1.36;
        in_ = `<circle cx="${x}" cy="${y}" r="${r}" fill="#075b70"/><g transform="translate(${x - g2 / 2} ${y - g2 * .46}) scale(${g2 / 100})">${G.bild(X.art)}</g>`;
      }
      const ring = ist ? `<rect class="ring" x="${x - bw / 2}" y="${y - bh / 2}" width="${bw}" height="${bh}" rx="16" fill="none" stroke="#fff"/><rect x="${x - bw / 2 - 1}" y="${y - bh / 2 - 1}" width="${bw + 2}" height="${bh + 2}" rx="17" fill="none" stroke="#2b1145" stroke-width="2.500"/>` : '';
      const marke = z && z !== true ? `<circle cx="${x + bw / 2 - 11}" cy="${y - bh / 2 + 11}" r="14" fill="#fff" stroke="#2b1145" stroke-width="2.500"/><text x="${x + bw / 2 - 11}" y="${y - bh / 2 + 17}" font-size="16" text-anchor="middle" fill="#2b1145">${z}</text>` : '';
      const still = Object.keys(ziele).length && !z;
      felder += `<g class="feld${ist ? ' ziel' : ''}${frisch === i ? ' neu' : ''}${still ? ' matt' : ''}${leucht.includes(i) ? ' leucht' : ''}" data-f="${i}"><rect x="${x - w / 2}" y="${y - hh / 2}" width="${w}" height="${hh}" fill="transparent"/>${in_}${ring}${marke}</g>`;
    });
    el.querySelector('svg').outerHTML = `<svg viewBox="0 0 ${b} ${h}"><path d="${strom}" fill="none" stroke="#38b8c4" stroke-width="${Math.min(w, hh) * .46}" stroke-linejoin="round"/>${boden}${farbig}${pfeile}${felder}</svg>`;
    figuren();
  }
  const ECKE = [[-.27, -.3], [.27, -.3], [-.27, .16], [.27, .16], [0, -.42], [0, .2]];
  function figuren(pos = sicht.pos) {
    const g = Math.min(maß.w * .62, maß.h * .85, 66);
    s.sp.forEach((p, i) => {
      const el = $(`#fig${i}`); if (!el) return;
      const [x, y] = mitte(pos[i]), e = ECKE[p.farbe], allein = pos.filter((q) => q === pos[i]).length === 1;
      const dx = allein ? .2 * (p.farbe % 2 ? 1 : -1) : e[0], dy = allein ? -.3 : e[1];
      el.style.width = g + 'px'; el.style.transform = `translate(${x + dx * maß.w - g / 2}px,${y + dy * maß.h - g * .28}px)`;
      el.classList.toggle('dran', i === s.dran); el.style.zIndex = i === s.dran ? 3 : 2;
      el.querySelector('.dreh').style.transform = `scaleX(${blick[i]})`;
      el.querySelector('.leine').hidden = !sicht.haken[i];
    });
  }

  /* ---------- Leiste und Pult ---------- */
  function leiste() {
    const el = $('.leiste'); if (!el) return;
    el.innerHTML = `<button class="menü" data-a="menü" aria-label="Menü"><svg viewBox="0 0 24 24"><path d="M3 5h18M3 12h18M3 19h18" stroke="#fff" stroke-width="3.500" stroke-linecap="round"/></svg><span>${s.runde}/${s.runden}</span></button>`
      + s.sp.map((p, i) => `<div class="hai-chip${i === s.wer && s.phase !== 'ende' ? ' dran' : ''}" id="chip${i}" style="${stil(p.farbe)}">${G.hai(p.farbe, true)}<span><b>${sicht.geld[i]}</b><i>${G.zahn.repeat(Math.min(3, sicht.zaehne[i]))}</i></span>${blasen[i] ? `<span class="blase ${blasen[i].kl}">${blasen[i].t}</span>` : ''}</div>`).join('');
  }
  function pult(titel, innen, i = s.wer) {
    const el = $('.pult'); if (!el) return;
    el.style.cssText = stil(farbe(i)); el.innerHTML = `<header><h2>${titel}</h2><small></small></header>${meldung()}${innen}`;
  }
  const meldung = () => { const n = sicht && sicht.news && R.NEWS.find((x) => x.id === sicht.news); return n && !['sturm', 'zahnfee'].includes(n.id) ? `<span class="meldung">${n.kurz}</span>` : ''; };
  const satz = (t, bild, i = s.wer) => pult(name(i), `<div class="mitte">${bild || G.hai(farbe(i))}<p>${t}</p></div>`, i);
  const alles = () => { leiste(); brett(); };
  const knopf = (z, t, kl = '') => `<button class="k ${kl}" data-z='${JSON.stringify(z)}'>${t}</button>`;
  const hausbild = (f) => `<svg viewBox="0 0 100 90" aria-hidden="true">${G.haus(F[f].bild, sicht.f[f][1])}</svg>`;

  function folge(f, i, dazu = 0) {
    const X = F[f], wem = s.f[f][0];
    if (X.g) {
      if (wem < 0) return `frei, bringt dir ${k(R.mieteFuer(s, f, i))} Miete`;
      if (wem === i) return s.f[f][1] < R.ETAGEN ? `dein Haus, aufstocken für ${k(R.etage(s, f, i))}` : 'dein Haus, schon voll ausgebaut';
      return `Miete an ${name(wem)}: ${k(R.miete(s, f))}${X.preis && s.sp[i].geld + dazu < R.miete(s, f) ? ', zu teuer' : ''}`;
    }
    return { start: `Extra-Kies: ${k(R.LANDE)}`, haken: 'dann nur ein Würfel', post: 'eine Karte ziehen', strudel: 'zu irgendeinem Haus schwimmen', muschel: 'um Kies spielen' }[X.art];
  }

  const mehr = (f) => { s.f[f][1]++; const m = R.miete(s, f); s.f[f][1]--; return m; };

  /** Zeigt, was der Mensch am Zug entscheiden darf, und wartet auf seinen Tipp. */
  function frage() {
    const i = s.wer, p = s.sp[i], o = R.optionen(s), f = p.pos, X = F[f], hat = (t) => o.find((x) => x.t === t); ziele = {};
    const reihe = (...a) => `<div class="knöpfe">${a.join('')}</div>`, info = (b, t) => `<div class="mitte">${b}<p>${t}</p></div>`;
    const würfe = () => `<div class="minis">${s.wurf.map((n) => G.würfel(n)).join('')}</div>`;
    switch (s.phase) {
      case 'wurf': pult(`${name(i)}, du bist dran`, info(G.hai(p.farbe), p.haken ? 'Du hängst am Haken: nur ein Würfel. Oder du schneidest dich los.' : (s.runde === 1 ? `Zwei Würfel, du suchst dir aus, wie weit du schwimmst. ${name(i)} ${R.KANN[p.farbe].kurz}.` : 'Zwei Würfel, du suchst dir aus, wie weit du schwimmst.')) + reihe(knopf({ t: 'wurf' }, 'Würfeln', 'haupt'), hat('schnitt') ? knopf({ t: 'schnitt' }, `Losschneiden<small>${k(R.HAKEN)}</small>`) : '')); break;
      case 'zug':
        pult('Wohin?', `<div class="wege">${o.map((z) => { const g = (f + z.n) % R.N; ziele[g] = z.n; return knopf(z, `<em>${z.n}</em>${G.svg(F[g].bild || F[g].art)}<span>${F[g].name}<small>${folge(g, i, f + z.n >= R.N ? R.lohn(s, i) : 0)}${f + z.n > R.N ? `, Lohn ${k(R.lohn(s, i))}` : f + z.n === R.N ? `, Lohn ${k(R.lohn(s, i))}` : ''}</small></span>`); }).join('')}</div>`);
        $('.pult header small').innerHTML = würfe(); break;
      case 'angebot': glanz = f; pult(X.name, info(hausbild(f), `Noch frei. Dir bringt es ${k(R.mieteFuer(s, f, i))} Miete. Ersteigert es jemand anderer, bekommst du ein Viertel vom Preis.`)
        + reihe(hat('kauf') ? knopf({ t: 'kauf' }, `Sofort kaufen<small>${k(R.sofort(s, f))}</small>`) : '', knopf({ t: 'auktion' }, `Versteigern<small>ab ${k(R.start(s, f))}</small>`))); break;
      case 'ausbau': glanz = f; pult('Aufstocken?', info(hausbild(f), `Ein Stockwerk mehr hebt die Miete von ${k(R.miete(s, f))} auf ${k(mehr(f))}.`) + reihe(knopf({ t: 'ausbau' }, `Aufstocken<small>${k(R.etage(s, f, i))}</small>`), knopf({ t: 'lass' }, 'Lieber nicht'))); break;
      case 'miete': { const m = R.miete(s, f), v = s.f[f][0]; glanz = f; pult(`Miete an ${name(v)}`, info(hausbild(f), `<span class="preis">${k(m)}</span><br>Zocken: Ab ${R.zockAb(s, i)} zahlst du nichts, darunter das Doppelte.${m > p.geld ? ' So viel hast du nicht, dann musst du verkaufen.' : ''}`) + reihe(knopf({ t: 'zahl' }, `Zahlen<small>${k(m)}</small>`), knopf({ t: 'zock' }, `Zocken<small>0 oder ${k(2 * m)}</small>`, 'dunkel'))); break; }
      case 'biss': { const v = s.f[f][0], w = R.wert(s, f); glanz = f; pult('Zuschnappen?', info(hausbild(f), `Ein Zahn, und ${name(v)} muss das Haus gegen dich verteidigen. Dein Gebot startet bei ${k(w)}, dir brächte es ${k(R.mieteFuer(s, f, i))} Miete.`) + reihe(knopf({ t: 'biss' }, `${G.zahn} Zuschnappen<small>bietet ${k(w)}</small>`, 'dunkel'), knopf({ t: 'lass' }, 'Weiterschwimmen'))); break; }
      case 'auktion': {
        const a = s.a, X2 = F[a.f], wehr = a.art === 'biss' && s.f[a.f][0] === i; glanz = a.f;
        pult(`${name(i)}, bietest du?`, info(hausbild(a.f), wehr ? `${name(a.von)} bietet ${k(a.gebot)}. Hältst du ${X2.name}, zahlst du dein halbes Gebot. Lässt du los, bekommst du das ganze.`
          : `<b>${X2.name}</b>, ${a.art === 'biss' ? 'Wert' : 'Richtpreis'} ${k(R.wert(s, a.f))}. Dir bringt es ${k(R.mieteFuer(s, a.f, i))} Miete.${a.hoch < 0 ? ' Noch kein Gebot.' : `<br>${name(a.hoch)} hält mit ${k(a.gebot)}.`}`)
          + reihe(...o.filter((z) => z.t === 'biet').map((z) => knopf(z, `${k(z.n)}<small>bieten</small>`)), knopf({ t: 'raus' }, wehr ? 'Loslassen' : 'Raus', 'dunkel'))); break;
      }
      case 'muschel': pult('Muschelspiel', info(G.svg('muschel'), 'Unter einer von drei Muscheln liegt die Perle. Findest du sie, gibt es den dreifachen Einsatz.') + reihe(...o.map((z) => (z.t === 'lass' ? knopf(z, 'Lass ich', 'dunkel') : knopf(z, `${k(z.n)}<small>setzen</small>`))))); break;
      case 'muschelwahl': szene(muscheln(true)); satz('Welche Muschel hat die Perle? Tipp sie an.', G.svg('muschel')); break;
      case 'strudel': case 'gratis': case 'not': {
        for (const z of o) ziele[z.f] = true;
        satz({ strudel: 'Der Strudel trägt dich, wohin du willst. Tipp ein Haus an.', gratis: 'Gratis aufstocken! Tipp eines deiner Häuser an.', not: `Du brauchst ${k(s.schuld && s.schuld.n)} und hast nur ${k(p.geld)}. Tipp an, welches Haus du zum halben Wert verkaufst.` }[s.phase]); break;
      }
    }
    alles();
    return new Promise((r) => { wahl = (z) => { wahl = null; ziele = {}; glanz = s.a ? s.a.f : -1; szene(''); r(z); }; });
  }

  /* ---------- Ereignisse zeigen ---------- */
  function szene(h) { const el = $('.szene'); if (el) el.remove(); if (h) $('.brett').insertAdjacentHTML('beforeend', `<div class="szene">${h}</div>`); }
  const muscheln = (zu, perle, wahl2) => `<div class="muscheln">${[0, 1, 2].map((m) => `<button class="${zu ? 'zu' : (m === perle ? '' : 'leer') + (m === wahl2 ? ' offen' : '')}" ${zu ? `data-z='{"t":"muschel","k":${m}}'` : 'disabled'} aria-label="Muschel ${m + 1}"><svg viewBox="0 0 100 90">${zu ? '<path d="M6 52Q50 30 94 52q-4 34-44 36Q10 86 6 52z" fill="#8a4bd0"/><path d="M6 54Q8 8 50 8t44 46Q50 74 6 54z" fill="#b98af0"/><path d="M50 14v40M28 20l8 32M72 20l-8 32" stroke="#dcc4ff" stroke-width="5" stroke-linecap="round"/>' : G.bild('muschel').replace('<ellipse cx="50" cy="48" rx="11"', '<ellipse class="perle" cx="50" cy="48" rx="11"').replace('<ellipse cx="47"', '<ellipse class="perle" cx="47"')}</svg></button>`).join('')}</div>`;
  function flieg(von, an, n) {
    const ort = (i) => { const e = i >= 0 ? $(`#chip${i}`) : $('.pult'); const r = e.getBoundingClientRect(); return [r.left + r.width / 2 - 13, r.top + (i >= 0 ? 14 : 60)]; };
    const [a, b] = ort(von), [c, d] = ort(an);
    for (let j = 0; j < Math.min(8, n); j++) {
      const e = document.createElement('div'); e.className = 'fliegt'; e.innerHTML = K; document.body.append(e);
      const x = (a + c) / 2 + (Math.random() - .5) * 90, y = Math.max(b, d) + 30 + Math.random() * 50;
      e.animate([{ transform: `translate(${a}px,${b}px)` }, { transform: `translate(${x}px,${y}px)`, offset: .5 }, { transform: `translate(${c}px,${d}px)` }], { duration: 520 * TEMPO, delay: j * 40 * TEMPO, easing: 'ease-in-out', fill: 'both' }).onfinish = () => e.remove();
    }
  }
  const GRUND = {
    lohn: (n) => `schwimmt an der Muschelbank vorbei und holt ${k(n)} Lohn.`, lande: (n) => `ruht auf der Muschelbank: ${k(n)} extra.`, pasch: (n) => `Pasch! Das gibt ${k(n)}.`,
    rabatt: (n) => `sägt am Preis und holt sich ${k(n)} zurück.`, provision: (n) => `bekommt ${k(n)} Provision.`, gewinn: (n) => `gewinnt ${k(n)}!`, haken: (n) => `schneidet sich für ${k(n)} los.`, einsatz: (n) => `setzt ${k(n)}.`, notverkauf: (n) => `verkauft ein Haus für ${k(n)}.`,
    kauf: (n) => `zahlt ${k(n)} für das Haus.`, wehr: (n) => `verteidigt das Haus und zahlt ${k(n)}.`, bau: (n) => `stockt für ${k(n)} auf.`,
  };
  async function zeige(e) {
    const i = e.wer, bot = !ich(i), alt = sicht, weg = () => { sicht = { ...e.bild, sp: s.sp }; };
    switch (e.e) {
      case 'wurf': {
        weg(); T.spiel('wurf'); pult(name(i), `<div class="mitte">${e.w.map((n) => G.würfel(n).replace('würfel', 'würfel rollt')).join('')}<p>${e.w.length > 1 ? `${e.w[0]} und ${e.w[1]}` : e.w[0]}</p></div>`, i);
        leiste(); figuren(); await warte(bot ? 950 : 650); break;
      }
      case 'geh': {
        const pos = alt.pos.slice();
        if (bot) satz(`schwimmt ${e.n} ${e.n > 1 ? 'Felder' : 'Feld'} weiter: ${F[(e.von + e.n) % R.N].name}.`, null, i);
        for (let j = 1; j <= e.n; j++) { const n = (e.von + j) % R.N, dx = F[n].x - F[pos[i]].x; if (dx) blick[i] = dx; pos[i] = n; figuren(pos); T.spiel('blub'); await warte(200); }
        weg(); alles(); await warte(bot ? 350 : 120); break;
      }
      case 'treib': weg(); T.spiel('blub'); figuren(); await warte(450); break;
      case 'kies': {
        if (e.grund === 'schuld' && e.an >= 0) { leucht = R.revier(sicht, sicht.pos[i]); brett(); }
        const nutzer = e.grund === 'kauf' ? e.von : e.an >= 0 ? e.an : e.von;
        if (GRUND[e.grund]) satz(GRUND[e.grund](e.n), e.f !== undefined ? hausbild(e.f) : null, e.grund === 'wehr' ? e.von : nutzer);
        else if (e.von >= 0 && e.an >= 0) satz(`zahlt ${k(e.n)} an ${name(e.an)}.`, null, e.von); else if (e.grund === 'schuld') satz(`zahlt ${k(e.n)}.`, null, e.von);
        leiste(); flieg(e.von, e.an, e.n); T.spiel('kies'); await warte(560); weg(); leiste(); await warte(bot ? 380 : 250); if (leucht.length) { leucht = []; brett(); } break;
      }
      case 'besitz': weg(); frisch = e.f; glanz = -1; T.spiel('bau'); alles(); await warte(550); frisch = -1; break;
      case 'bau': weg(); frisch = e.f; glanz = -1; T.spiel('bau'); alles(); satz('hat ein Stockwerk mehr.', hausbild(e.f), i); await warte(850); frisch = -1; break;
      case 'daheim': weg(); if (bot) break; satz('Dein Haus. Mehr gibt es hier gerade nicht zu tun.', hausbild(e.f), i); await warte(900); break;
      case 'auktion': {
        weg(); glanz = e.f; blasen = {}; T.spiel(e.art === 'biss' ? 'biss' : 'karte'); alles();
        satz(e.art === 'biss' ? `schnappt nach ${F[e.f].name}!` : `versteigert ${F[e.f].name}.`, hausbild(e.f), i); await warte(e.art === 'biss' ? 1300 : 900); break;
      }
      case 'biet': weg(); for (const j in blasen) if (blasen[j].kl === 'hoch') blasen[j].kl = ''; blasen[i] = { t: e.n, kl: 'hoch' }; T.spiel('biet'); leiste(); if (bot) { satz(`bietet ${k(e.n)}.`, hausbild(glanz), i); await warte(620); } break;
      case 'raus': weg(); blasen[i] = { t: 'raus', kl: 'weg' }; T.spiel('raus'); leiste(); if (bot || e.blank) { satz(e.blank ? 'kann nicht mehr mitbieten.' : 'steigt aus.', hausbild(glanz), i); await warte(480); } break;
      case 'hammer': weg(); T.spiel('hammer'); satz(e.haelt ? `hält ${F[e.f].name}!` : `Zum Ersten, zum Zweiten … ${F[e.f].name} geht für ${k(e.n)} an ${name(i)}!`, hausbild(e.f), i); await warte(1350); blasen = {}; glanz = -1; leiste(); break;
      case 'liegt': weg(); satz(`Niemand will ${F[e.f].name}. Es bleibt frei.`, hausbild(e.f), i); await warte(900); blasen = {}; glanz = -1; alles(); break;
      case 'karte': weg(); T.spiel('karte'); szene(`<div class="karte">${G.svg('post', 'groß')}<p>${R.KARTEN[e.k].text}</p></div>`); await antwort('zieht eine Flaschenpost.', i, 2100); szene(''); break;
      case 'zock': {
        weg(); T.spiel('wurf'); szene(`<div class="karte"><h2>Doppelt oder nichts</h2>${G.würfel(e.w).replace('würfel', 'würfel rollt')}<p>${e.gut ? 'Glück gehabt, keine Miete!' : 'Pech, doppelte Miete!'}</p></div>`);
        satz('zockt um die Miete.', null, i); await warte(500); T.spiel(e.gut ? 'gut' : 'schlecht'); await warte(1200); szene(''); break;
      }
      case 'muschel': weg(); szene(muscheln(false, e.perle, e.k)); T.spiel(e.gut ? 'gut' : 'schlecht'); satz(e.gut ? 'hat die Perle gefunden!' : 'greift daneben. Der Einsatz ist weg.', G.svg('muschel'), i); await warte(1500); szene(''); break;
      case 'haken': weg(); T.spiel('schlecht'); figuren(); satz('hängt am Haken und würfelt nächstes Mal nur mit einem Würfel.', G.svg('haken'), i); await warte(1400); break;
      case 'not': weg(); T.spiel('schlecht'); satz(`kann ${k(e.n)} nicht zahlen und muss verkaufen.`, null, i); await warte(1100); break;
      case 'blank': weg(); satz('ist blank. Der Rest wird erlassen.', null, i); await warte(1100); break;
      case 'zahn': case 'frei': weg(); leiste(); figuren(); await warte(300); break;
      case 'news': {
        const n = R.NEWS[e.k]; T.spiel(e.k === 5 ? 'schlecht' : 'karte'); szene(`<div class="karte zeitung"><small>Meeresnachrichten</small><h2>${n.titel}</h2>${e.f >= 0 ? `<div class="groß">${hausbild(e.f)}</div>` : `<div class="groß">${G.news(n.id)}</div>`}<p>${e.f >= 0 ? `Es kracht! ${F[e.f].name} verliert ein Stockwerk.` : n.text}</p></div>`);
        weg(); const mensch = s.sp.some((p) => !p.bot); await lesen(mensch ? 60000 : 2200); szene(''); alles(); break;
      }
      case 'runde': weg(); if (e.n === s.runden) { satz('Letzte Runde! Am Ende zahlt jedes Haus noch einmal seine Miete.', null, s.wer); await warte(1800); } break;
      default: weg();
    }
  }
  /** Karte lesen: Menschen tippen auf Weiter, Bots warten kurz. */
  async function antwort(t, i, ms) {
    if (!ich(i)) { satz(t, null, i); return warte(ms); }
    pult(name(i), `<div class="mitte">${G.svg('post')}<p>Lies vor!</p></div><div class="knöpfe"><button class="k" data-z='{"t":"weiter"}'>Weiter</button></div>`, i);
    await new Promise((r) => { wahl = () => { wahl = null; r(); }; });
  }

  /** Eine Meldung für alle: weiter geht es mit einem Tipp irgendwohin. */
  async function lesen(ms) {
    pult('Hört, hört!', `<div class="mitte">${G.hai(farbe(s.wer))}<p>Das gilt für alle, die ganze Runde lang.</p></div><div class="knöpfe"><button class="k" data-z='{"t":"weiter"}'>Weiter</button></div>`);
    await Promise.race([new Promise((r) => { wahl = () => { wahl = null; if (schlaf) schlaf(); r(); }; }), warte(ms)]); wahl = null;
  }

  async function spiele() {
    const nr = ++lauf;
    R.lege(s.brett);
    sicht = { geld: s.sp.map((p) => p.geld), pos: s.sp.map((p) => p.pos), zaehne: s.sp.map((p) => p.zaehne), haken: s.sp.map((p) => p.haken), f: s.f.map((x) => x.slice()), news: s.news, sp: s.sp };
    ziele = {}; glanz = s.a ? s.a.f : -1; blasen = {}; wahl = null; blick = [1, 1, 1, 1, 1, 1];
    if (s.a) s.sp.forEach((_, j) => { if (s.a.gebote[j]) blasen[j] = { t: s.a.gebote[j], kl: j === s.a.hoch ? 'hoch' : '' }; if (s.a.raus[j] && s.a.gebote[j]) blasen[j] = { t: 'raus', kl: 'weg' }; });
    app.className = s.sp.length > 4 ? 'voll' : ''; app.innerHTML = `<div class="leiste"></div><div class="brett"><svg></svg>${s.sp.map((p, i) => `<div class="figur" id="fig${i}"><span class="leine" hidden></span><div class="dreh">${G.hai(p.farbe)}</div></div>`).join('')}</div><div class="pult"></div>`;
    satz('macht den Anfang.'); alles();
    while (s.phase !== 'ende') {
      let z;
      if (ich(s.wer)) { eile = 1; z = await frage(); }
      else {
        // Bietet kein Mensch mehr mit, machen die Bots ihre Auktion schnell unter sich aus.
        eile = (opt.flott ? 0.55 : 1) * (s.phase === 'auktion' && !s.sp.some((p, i) => !p.bot && !s.a.raus[i]) ? 0.4 : 1);
        if (s.phase === 'wurf') { alles(); satz('ist dran.'); await warte(450); } else if (s.phase === 'muschelwahl') { szene(muscheln(true)); await warte(900); } else { leiste(); if (s.phase !== 'auktion') await warte(300); else await warte(200); }
        z = B.zug(s);
      }
      if (nr !== lauf) return;
      const ev = R.mach(s, z); merke(SPEICHER, s.phase === 'ende' ? null : s);
      for (const e of ev) { await zeige(e); if (nr !== lauf) return; }
    }
    await warte(300); if (nr === lauf) ende();
  }

  /* ---------- Start, Ende, Blätter ---------- */
  const belegung = (n) => [0, 1, 2, 3, 4, 5].map((i) => (i < n ? 'mensch' : i < 3 ? 'bot' : null));
  let sitze = belegung(window.Bande.players || 1);
  function start() {
    lauf++; wahl = null; const alt = lies(SPEICHER), da = alt && (alt.v === 1 || alt.v === 2);
    app.className = 'start';
    const h = (b, x, y, g, e = 0) => `<g transform="translate(${x} ${y}) scale(${g})">${G.haus(b, e, '#fff3e0', '#d9c7e8')}</g>`, f = (i, x, y, w, dreh) => `<g transform="translate(${x} ${y}) ${dreh ? `translate(${w} 0) scale(-1 1)` : ''}">${G.hai(i).replace('<svg', `<svg width="${w}" height="${w * .57}"`)}</g>`;
    app.innerHTML = `<h1>Grundstückshai</h1>
      <div class="bild"><svg viewBox="0 0 390 250" preserveAspectRatio="xMidYMax slice"><path d="M-300 176q160-34 330-14t330-6 330 10v140H-300z" fill="#0a6d82"/><path d="M-300 214q200-26 380-8t330-8 300 14v120H-300z" fill="#fbeccb"/><path d="M-300 236q260-14 460-2t530-4v100H-300z" fill="#ecd29c"/>
      ${h('uboot', 296, 128, .95)}${h('stiefel', -4, 126, .95)}${h('kanne', 78, 118, 1.18, 1)}${h('wrack', 176, 88, 1.45)}${f(2, 8, 24, 112)}${f(0, 262, 44, 122, 1)}${f(1, 130, 30, 124)}${f(3, 40, 196, 92)}</svg></div>
      <p class="kurz">Ersteigert Häuser am Meeresgrund, kassiert Miete und schnappt euch die besten Lagen weg.</p>
      <div class="sitze">${sitze.map((a, i) => `<button class="sitz ${a || 'leer'}" data-a="sitz" data-i="${i}" style="${stil(i)};--c:${PULT[i]}">${G.hai(i, true)}<span><b>${G.NAMEN[i]}</b><small>${{ mensch: 'Mensch', bot: 'Bot' }[a] || 'frei'}</small></span></button>`).join('')}</div>
      <div class="wahl">${[0, 1].map((n) => `<button data-a="runden" data-i="${n}" class="${opt.lang === !!n ? 'an' : ''}">${R.runden(sitze.filter(Boolean).length, n)} Runden</button>`).join('')}</div>
      <div class="knöpfe">${da ? `<button class="k haupt" data-a="weiterspielen">Weiterspielen</button>` : ''}<button class="k haupt${da ? ' dunkel' : ''}" data-a="los">${da ? 'Neu' : 'Los geht’s'}</button></div>
      <div class="unten"><button data-a="einstellen">Einstellen</button><button data-a="regeln">Regeln</button><button data-a="heim">Andere Spiele</button></div>`;
  }
  function neu() { s = R.neu(sitze, R.runden(sitze.filter(Boolean).length, opt.lang), { brett: opt.brett < 0 ? null : opt.brett, stark: opt.stark, news: opt.news }); merke(SPEICHER, s); spiele(); }
  function ende() {
    const ti = R.titel(s), l = s.schluss, max = l[0].summe || 1, si = l[0].i; if (ich(si)) window.Bande.win(farbe(si)); T.spiel('sieg');
    app.className = 'start ende' + (l.length > 4 ? ' viele' : '');
    app.innerHTML = `${G.hai(farbe(si)).replace('class="hai"', 'class="hai sieger"')}<h1>${name(si)} schluckt alle</h1>
      ${l.map((e) => `<div class="rang">${G.hai(farbe(e.i))}<div><b>${name(e.i)}</b>${ti[e.i] ? `<span class="titel">${ti[e.i].name}</span>` : ''}<div class="balken"><i style="width:0;background:#cfe0ea" data-w="${100 * e.kies / max}"></i><i style="width:0;background:${G.FARBEN[farbe(e.i)]}" data-w="${100 * e.haus / max}"></i><i style="width:0;background:#ffe9a8" data-w="${100 * e.miete / max}"></i></div><small>Kies ${e.kies}, Häuser ${e.haus}, letzte Miete ${e.miete}</small></div><strong>${e.summe}</strong></div>`).join('')}
      <div class="knöpfe"><button class="k haupt" data-a="los">Revanche</button><button class="k haupt dunkel" data-a="start">Fertig</button></div>`;
    setTimeout(() => app.querySelectorAll('.balken i').forEach((e) => { e.style.width = e.dataset.w + '%'; }), 60);
  }
  const zeig = (h) => { blatt.innerHTML = `<div class="seite">${h}</div>`; blatt.hidden = false; }, zu = () => { blatt.hidden = true; };
  const regeln = (los) => zeig(`<h2>So wird man Grundstückshai</h2>${[
    [`<svg viewBox="0 0 100 108">${G.würfel(5)}</svg>`, 'Zwei Würfel: Schwimm so weit wie der erste, der zweite oder beide zusammen.'],
    [G.svg('kanne'), 'Freies Haus: sofort kaufen oder billiger versteigern. Bei der Auktion bieten alle reihum.'],
    [`<svg viewBox="0 0 100 90"><rect x="2" y="2" width="96" height="86" rx="18" fill="${G.FARBEN[1]}" stroke="#fff" stroke-width="4"/><path d="M50 2v86" stroke="#fff" stroke-width="3" stroke-dasharray="6 8"/><g transform="translate(4 24) scale(.44)">${G.haus('fass', 0)}</g><g transform="translate(52 24) scale(.44)">${G.haus('dose', 1, '#fff3e0', '#d9c7e8')}</g></svg>`, 'Häuser nebeneinander bilden ein Revier. Jedes weitere Haus (bis fünf) und jedes Stockwerk treibt die Miete hoch.'],
    [`<svg viewBox="0 0 20 20">${G.zahn}</svg>`, 'Zwei Zähne hat jeder. Mit einem kannst du nach dem Mietezahlen um ein fremdes Haus bieten. Der Besitzer muss mitbieten oder es dir lassen.'],
    [G.news('touristen'), 'Jede zweite Runde gibt es Meeresnachrichten. Die ändern für alle etwas, zum Beispiel die Mieten.'],
    [G.hai(0), R.KANN.map((x) => x.text).join(' ')],
    [G.hai(2), 'Am Ende zählen Kies, der Wert deiner Häuser und eine letzte Miete aus jedem Haus.'],
  ].filter((_, i) => !los || (i !== 4 && i !== 5)).map(([b, t]) => `<div class="regel">${b}<p>${t}</p></div>`).join('')}<button class="k dunkel" data-a="${los ? 'gelesen' : 'zu'}">Verstanden</button>`);
  const karte = (n) => { const w = R.BRETTER[n].weg.split(' ').map((o) => `${10 + o[0] * 20} ${8 + o[1] * 16}`); return `<svg viewBox="0 0 80 80" aria-hidden="true"><path d="M${w.join('L')}Z" fill="none" stroke="currentColor" stroke-width="7" stroke-linejoin="round"/><circle cx="${w[0].split(' ')[0]}" cy="${w[0].split(' ')[1]}" r="8" fill="#ff7fb0"/></svg>`; };
  const auswahl = (feld, l) => `<div class="wahl sand" style="grid-template-columns:repeat(${l.length},1fr)">${l.map(([v, t]) => `<button data-a="setz" data-i='${JSON.stringify([feld, v])}' class="${opt[feld] === v ? 'an' : ''}">${t}</button>`).join('')}</div>`;
  const einstellen = () => zeig(`<h2>Einstellen</h2><b>Brett</b><div class="bretter">${[-1, 0, 1, 2].map((n) => `<button data-a="setz" data-i='${JSON.stringify(['brett', n])}' class="${opt.brett === n ? 'an' : ''}">${n < 0 ? '<svg viewBox="0 0 80 80">' + G.würfel(3).replace('<svg', '<svg x="14" y="10" width="54" height="58"') + '</svg>' : karte(n)}<span>${n < 0 ? 'Zufall' : R.BRETTER[n].name}</span></button>`).join('')}</div>
    <b>Bots</b>${auswahl('stark', [[0, 'zahm'], [1, 'schlau'], [2, 'bissig']])}<b>Tempo der Bots</b>${auswahl('flott', [[false, 'gemütlich'], [true, 'flott']])}<b>Meeresnachrichten jede zweite Runde</b>${auswahl('news', [[true, 'mit'], [false, 'ohne']])}<button class="k dunkel" data-a="zu">Fertig</button>`);
  const menü = () => zeig(`<h2>Pause in Runde ${s.runde} von ${s.runden}</h2><button class="k dunkel" data-a="zu">Weiterspielen</button><button class="k" data-a="regeln">Regeln</button><button class="k" data-a="ton">Ton ${opt.ton ? 'ausschalten' : 'einschalten'}</button><button class="k" data-a="flott">Bots ${opt.flott ? 'gemütlicher' : 'flotter'} spielen lassen</button><button class="k" data-a="start">Neues Spiel</button><button class="k" data-a="heim">Andere Spiele</button>`);
  function haiinfo(i) {
    const m = R.meine(s, i);
    zeig(`<div class="hausinfo">${G.hai(farbe(i))}<div><h2>${name(i)}</h2><p>${R.KANN[farbe(i)].text}</p><p>Kies ${s.sp[i].geld}, ${m.length} ${m.length === 1 ? 'Haus' : 'Häuser'} im Wert von ${R.besitz(s, i)}</p><p>Letzte Miete am Schluss, Stand jetzt: ${k(R.mieten(s, i))}</p><p>${s.sp[i].zaehne} ${s.sp[i].zaehne === 1 ? 'Zahn' : 'Zähne'} zum Zuschnappen</p></div></div><button class="k dunkel" data-a="zu">Zurück</button>`);
  }
  function hausinfo(f) {
    const X = F[f], wem = s.f[f][0], r = R.revier(s, f).length, e = s.f[f][1];
    zeig(`<div class="hausinfo">${X.g ? hausbild(f) : G.svg(X.art)}<div><h2>${X.name}</h2>${X.g ? `<p>${wem < 0 ? 'Noch frei' : 'Gehört ' + name(wem)}, Wert ${k(R.wert(s, f))}</p>${wem < 0 ? `<p>Sofort kaufen für ${k(R.sofort(s, f))}</p><p>Grundmiete ${k(X.g)}, mehr mit Nachbarhäusern</p>` : `<p>Miete ${k(R.miete(s, f))}: Grundmiete ${X.g} mal ${R.faktor(s, f)}${farbe(wem) === 2 ? ' plus 1' : ''}${R.miete(s, f) !== R.grundmiete(s, f) ? `, diese Runde ${s.news === 'ebbe' ? 'halb' : 'doppelt'}` : ''}</p><p>${r} ${r > 1 ? 'Häuser' : 'Haus'} im Revier, ${e} ${e === 1 ? 'Stockwerk' : 'Stockwerke'}</p>`}`
      : `<p>${{ start: `Wer vorbeischwimmt, bekommt ${R.LOHN} Lohn, Blauhai 2 mehr. Wer genau hier landet, noch ${R.LANDE} dazu.`, haken: 'Wer hier landet, würfelt nächstes Mal nur mit einem Würfel oder zahlt ' + R.HAKEN + '.', post: 'Zieh eine Karte.', strudel: 'Schwimm zu irgendeinem Haus.', muschel: 'Setz Kies und such die Perle.' }[X.art]}</p>`}</div></div><button class="k dunkel" data-a="zu">Zurück</button>`);
  }
  const TUN = {
    sitz: (i) => { const a = ['mensch', 'bot', null], n = a[(a.indexOf(sitze[i]) + 1) % 3], v = sitze.slice(); v[i] = n; if (v.filter(Boolean).length < 2) v[i] = 'mensch'; if (!v.includes('mensch')) v[i] = v[i] === 'bot' ? null : 'mensch'; if (!v.includes('mensch') || v.filter(Boolean).length < 2) v[i] = 'mensch'; sitze = v; start(); },
    runden: (n) => { opt.lang = n === '1'; merke(OPT, opt); start(); },
    los: () => { if (!opt.regeln) regeln(true); else neu(); }, gelesen: () => { opt.regeln = true; merke(OPT, opt); zu(); neu(); },
    weiterspielen: () => { s = R.lade(lies(SPEICHER)); sitze = [0, 1, 2, 3, 4, 5].map((c) => { const p = s.sp.find((x) => x.farbe === c); return p ? (p.bot ? 'bot' : 'mensch') : null; }); spiele(); },
    einstellen, setz: (d) => { const [f, v] = JSON.parse(d); opt[f] = v; merke(OPT, opt); const o = blatt.firstChild.scrollTop; einstellen(); blatt.firstChild.scrollTop = o; blatt.firstChild.style.animation = 'none'; }, flott: () => { opt.flott = !opt.flott; merke(OPT, opt); menü(); },
    regeln: () => regeln(false), menü, zu, start: () => { zu(); start(); }, heim: () => window.Bande.home(),
    ton: () => { opt.ton = !opt.ton; T.setze(opt.ton); merke(OPT, opt); menü(); },
  };
  document.addEventListener('click', (ev) => {
    T.wecke(); const b = ev.target.closest('button'), f = ev.target.closest('.feld');
    const chip = ev.target.closest('.hai-chip'); if (chip && wahl && blatt.hidden) return haiinfo(Number(chip.id.slice(4)));
    if (b && b.dataset.a) { T.spiel('tick'); return TUN[b.dataset.a](b.dataset.i); }
    if (b && b.dataset.z) { if (wahl) { T.spiel('tick'); wahl(JSON.parse(b.dataset.z)); } return; }
    if (ev.target === blatt) { if (!blatt.querySelector('[data-a=gelesen]')) zu(); return; }
    if (!s || !blatt.hidden || app.classList.contains('start')) return;
    if (f && wahl) {
      const i = Number(f.dataset.f), z = R.optionen(s).find((o) => o.f === i || (o.t === 'geh' && (s.sp[s.wer].pos + o.n) % R.N === i));
      if (z && ziele[i]) { T.spiel('tick'); return wahl(z); }
      if (!$('.szene')) return hausinfo(i);
    } else if (schlaf) schlaf();
  });
  addEventListener('resize', () => { if ($('.brett') && sicht) brett(); });
  document.addEventListener('contextmenu', (e) => e.preventDefault());
  window.Spiel = { get s() { return s; }, get wartet() { return !!wahl; } };
  start();
})();
