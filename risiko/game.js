// Oberfläche und Spielablauf. Regeln stehen in engine.js, der Bot in ai.js.
(() => {
  const R = Regeln, { KARTE, N, NB, ISL } = R, { TIERE, BESTECK } = Figuren, F = KARTE.fields;
  const $ = q => document.querySelector(q), app = $('#app'), svg = $('#svg'), panel = $('#panel'), blatt = $('#blatt'), startBlatt = $('#start');
  const bande = window.Bande || { players: null, inApp: false, home() { location.href = '../spiele/'; }, win() {}, onPause() {} };
  const lies = (k, d) => { try { const v = JSON.parse(localStorage.getItem('futterneid.' + k)); return v === null ? d : v; } catch (e) { return d; } };
  const merke = (k, v) => { try { v === null ? localStorage.removeItem('futterneid.' + k) : localStorage.setItem('futterneid.' + k, JSON.stringify(v)); } catch (e) { /* ohne Speicher */ } };

  const wahl = Object.assign({ sitze: ['mensch', 'bot', 'bot', 'aus'], stufe: 'mittel', kurz: true, dreh: false, ton: true, flott: false }, lies('wahl', {}));
  let s = null, sel = -1, ziel = -1, zuletzt = -1, busy = false, lauf = 0, eilig = false, pause = false, quer = false, tipps = lies('tipps', 0);
  Ton.setze(wahl.ton);

  // ---------- Warten, abbrechbar ----------
  const ENDE = Symbol('abgebrochen');
  function warte(ms, bot) {
    const r = lauf; if (bot) ms *= eilig ? .22 : wahl.flott ? .55 : 1; ms *= window.TESTLAUF || 1;
    return new Promise((ok, no) => { const t = () => r !== lauf ? no(ENDE) : pause ? setTimeout(t, 120) : ok(); setTimeout(t, ms); });
  }
  const los = p => p.catch(e => { if (e !== ENDE) throw e; });
  bande.onPause(v => { pause = v; });
  document.addEventListener('visibilitychange', () => { pause = document.hidden; if (!document.hidden) wach(); });
  let sperre = null;
  const wach = () => { if (s && navigator.wakeLock) navigator.wakeLock.request('screen').then(l => { sperre = l; }, () => {}); };
  const brumm = m => { if (wahl.ton && navigator.vibrate) try { navigator.vibrate(m); } catch (e) { /* egal */ } };

  // ---------- Kurzformen ----------
  const ich = () => s.players[s.turn], bot = () => ich().kind === 'bot', tier = p => TIERE[s.players[p].animal], name = p => tier(p).name;
  const kopf = (p, c) => Figuren.bild(s.players[p].animal, 'tier ' + (c || ''));
  const menschen = () => s.players.filter(p => p.kind === 'mensch').length;
  // Bei nur einem Menschen heißt es „Du", sonst der Tiername
  const du = p => menschen() === 1 && s.players[p].kind === 'mensch';
  const truppen = n => n + (n === 1 ? ' Truppe' : ' Truppen');

  // ---------- Karte zeichnen ----------
  const X = p => quer ? [p[1], p[0]] : p;
  const weg = r => { let d = ''; for (let i = 0; i < r.length; i += 2) { const q = X([r[i], r[i + 1]]); d += (i ? 'L' : 'M') + q[0] + ',' + q[1]; } return d + 'Z'; };
  const mitte = F.map(f => f.c);
  const el = { top: [], seite: [], muster: [], tok: [], zahl: [], abz: [] };
  let schichtPfeil, schichtPz, schichtFx;
  function baue() {
    quer = innerWidth > innerHeight;
    const W = quer ? KARTE.h : KARTE.w, H = quer ? KARTE.w : KARTE.h;
    svg.setAttribute('viewBox', `-1.5 -1 ${W + 3} ${H + 4}`);
    const inseln = ISL.map(i => i.outline.map(weg).join(''));
    let h = `<defs>${Figuren.MUSTER.join('')}</defs><g class="kueste">`;
    h += inseln.map(d => `<path d="${d}" fill="none" stroke="var(--flach)" stroke-width="8" stroke-linejoin="round"/>`).join('');
    h += inseln.map(d => `<path d="${d}" fill="none" stroke="var(--gischt)" stroke-width="4" stroke-linejoin="round" transform="translate(0,1)"/>`).join('') + '</g>';
    h += KARTE.routes.map(r => { const a = X(r.p), b = X(r.q); return `<path class="weg" d="M${a}L${b}" stroke="var(--weg)" stroke-width="1.3" stroke-dasharray=".1 2.1" stroke-linecap="round" fill="none"/>`; }).join('');
    h += inseln.map(d => `<path class="kueste" d="${d}" fill="var(--sand)" stroke="var(--sand)" stroke-width="1.7" stroke-linejoin="round" transform="translate(0,2)"/>`).join('');
    h += F.map((f, i) => `<path class="seite" data-f="${i}" d="${f.ring.map(weg).join('')}" transform="translate(0,1.2)"/>`).join('');
    h += F.map((f, i) => { const d = f.ring.map(weg).join(''); return `<g class="feld" data-f="${i}"><path class="top" d="${d}"/><path class="muster" d="${d}" fill="url(#m${f.island})"/><path class="grenze" d="${d}" fill="none" stroke="var(--papier)" stroke-width=".95" stroke-linejoin="round"/></g>`; }).join('');
    h += ISL.map((isl, k) => { const b = quer && isl.quer || X(isl.badge); return `<g class="abz" data-insel="${k}" transform="translate(${b[0]},${b[1]})"><rect x="-7" y="-3.4" width="14" height="6.8" rx="3.2"/><g transform="translate(-3.2,0) scale(.62)">${Figuren.ZEICHEN[k]}</g><text x="3.1" y="1.6" font-size="4.6">+${isl.bonus}</text></g>`; }).join('');
    h += '<g id="pfeile"></g>';
    h += F.map((f, i) => { const c = X(mitte[i]); return `<g class="tok" data-f="${i}" role="button" transform="translate(${c[0]},${c[1]})"><circle r="8" fill="transparent"/><g class="hopp"><g class="wack"><g class="bild" transform="scale(.42)"></g><text></text></g></g><text class="fname" y="7.6">${f.name}</text></g>`; }).join('');
    h += '<g id="prozente"></g><g id="fx" pointer-events="none"></g>';
    svg.innerHTML = h;
    const alle = q => [...svg.querySelectorAll(q)];
    el.top = alle('.top'); el.seite = alle('.seite'); el.feld = alle('.feld'); el.tok = alle('.tok'); el.abz = alle('.abz');
    schichtPfeil = $('#pfeile'); schichtPz = $('#prozente'); schichtFx = $('#fx');
    const b = svg.getBoundingClientRect(); svg.classList.toggle('gross', Math.min(b.width / (W + 3), b.height / (H + 4)) > 5);
    if (s) male();
  }
  function nurToken(i) {
    const t = tier(s.own[i]), g = el.tok[i], z = g.querySelector('.wack text'), n = s.arm[i], k = s.players[s.own[i]].animal;
    if (g.dataset.t !== String(k)) { g.dataset.t = k; g.querySelector('.bild').innerHTML = Figuren.kopf(k); }
    z.textContent = n; z.setAttribute('font-size', n > 99 ? 3.4 : n > 9 ? 4.5 : 5.4); z.setAttribute('x', k === 1 ? -.1 : k === 2 ? -.5 : 0); z.setAttribute('y', n > 9 ? 2.1 : 2.3); z.setAttribute('fill', t.tinte);
    g.setAttribute('aria-label', `${F[i].name}: ${name(s.own[i])}, ${truppen(n)}`);
  }
  const kannAngreifen = i => s.own[i] === s.turn && s.arm[i] > 1 && NB[i].some(j => s.own[j] !== s.turn);
  const kannZiehen = i => s.own[i] === s.turn && s.arm[i] > 1 && R.reach(s, i).size > 0;
  function male() {
    const mensch = !bot() && s.phase !== 'over' && !busy;
    const ziele = sel < 0 ? null : s.phase === 'attack' ? new Set(NB[sel].filter(j => s.own[j] !== s.turn)) : s.phase === 'move' ? R.reach(s, sel) : null;
    for (let i = 0; i < N; i++) {
      const t = tier(s.own[i]);
      el.top[i].style.fill = t.farbe; el.seite[i].style.fill = t.kante; nurToken(i);
      const matt = ziel >= 0 ? i !== sel && i !== ziel : ziele ? i !== sel && !ziele.has(i) : false;
      el.feld[i].classList.toggle('matt', matt); el.tok[i].classList.toggle('matt', matt);
      const hoch = i === sel || i === ziel ? 'translate(0,-1.3)' : '';
      el.feld[i].setAttribute('transform', hoch);
      el.tok[i].classList.toggle('bereit', mensch && sel < 0 && !s.pending && (s.phase === 'attack' ? kannAngreifen(i) : s.phase === 'move' ? kannZiehen(i) : false));
    }
    ISL.forEach((_, k) => {
      const p = s.own[R.MEMBERS[k][0]], voll = R.holds(s, p, k), r = el.abz[k].querySelector('rect'), t = el.abz[k].querySelector('text');
      r.setAttribute('fill', voll ? tier(p).farbe : '#fffaf0'); r.setAttribute('stroke', voll ? tier(p).tinte : '#9ccfc9'); r.setAttribute('stroke-width', '.7'); t.setAttribute('fill', voll ? tier(p).tinte : '#12312f');
    });
    schichtPz.innerHTML = mensch && ziele && s.phase === 'attack' && ziel < 0 ? [...ziele].map(j => {
      const c = X(mitte[j]), p = Math.round(R.odds(s.arm[sel], s.arm[j]).p * 100);
      return `<g class="pz" data-f="${j}" transform="translate(${c[0]},${c[1] + 7})"><rect x="-5.6" y="-2.5" width="11.2" height="5" rx="2.4" fill="#12312f"/><text y="1.45" font-size="4" fill="#fffaf0">${p > 99 ? '99' : p < 1 ? '1' : p}%</text></g>`;
    }).join('') : '';
    if (sel >= 0 && ziel >= 0) pfeil(sel, ziel); else schichtPfeil.innerHTML = '';
    chips(); zielzeile();
  }
  function pfeil(a, b) {
    const p = X(mitte[a]), q = X(mitte[b]), dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy), u = [dx / l, dy / l], m = Math.min(6.5, l * .3);
    const x1 = p[0] + u[0] * m, y1 = p[1] + u[1] * m, x2 = q[0] - u[0] * m, y2 = q[1] - u[1] * m, w = 2.6;
    const d = `M${x1},${y1}L${x2},${y2}M${x2 - u[0] * w - u[1] * w},${y2 - u[1] * w + u[0] * w}L${x2},${y2}L${x2 - u[0] * w + u[1] * w},${y2 - u[1] * w - u[0] * w}`;
    schichtPfeil.innerHTML = `<path class="pfeil" d="${d}" stroke="#fffaf0" stroke-width="3.6"/><path class="pfeil" d="${d}" stroke="${tier(s.own[a]).tinte}" stroke-width="1.9"/>`;
  }
  function regung(i, cls) { const w = el.tok[i].querySelector('.wack'); w.classList.remove('plop', 'zitter'); w.getBoundingClientRect(); w.classList.add(cls); }
  function schwebe(i, text, farbe) {
    const c = X(mitte[i]), t = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    t.setAttribute('transform', `translate(${c[0]},${c[1] - 5})`); t.innerHTML = `<text class="fx" fill="${farbe}">${text}</text>`;
    schichtFx.append(t); setTimeout(() => t.remove(), 900);
  }

  // ---------- Anzeige oben ----------
  function chips() {
    $('#chips').innerHTML = s.players.map((p, i) => {
      const t = TIERE[p.animal], n = R.count(s, i), an = i === s.turn && s.phase !== 'over';
      return `<button class="chip${an ? ' dran' : ''}${p.alive ? '' : ' raus'}${R.holding(s, i) ? ' ziel' : ''}" data-chip="${i}" style="--c:${t.flaeche};--cs:${t.schrift};--ck:${t.kante}" aria-label="${t.name}: ${n} Felder, ${p.cards.length} Karten">${kopf(i)}<b>${n}</b>${p.cards.length ? `<span class="kz"><i></i>${p.cards.length}</span>` : ''}<span class="bal"><i style="width:${Math.min(100, n / s.goal * 100)}%"></i></span></button>`;
    }).join('');
  }
  function zielzeile() {
    const h = s.phase === 'over' ? -1 : s.players.findIndex((_, i) => i !== s.turn && R.holding(s, i));
    $('#ziel').innerHTML = s.goal === N ? `Runde ${s.round} · Ziel: alle ${N} Felder` : h >= 0 ? `<b>${du(h) ? `Halte ${s.goal} Felder bis zu deinem Zug!` : `${name(h)} unter ${s.goal} Felder drücken, sonst Sieg!`}</b>` : `Runde ${s.round} · Ziel: ${s.goal} Felder halten`;
  }
  let toastT = 0;
  function toast(t, ms) { const e = $('#toast'); e.textContent = t; e.classList.add('da'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('da'), ms || 1900); }
  function banner(p, text, klein, ms) {
    const b = $('#banner'), t = tier(p); b.innerHTML = kopf(p) + `<div>${text}${klein ? `<small>${klein}</small>` : ''}</div>`;
    b.style.cssText = `--b:${t.flaeche};--bs:${t.schrift};--bk:${t.kante};--d:${ms || 1300}ms`; b.classList.remove('da'); b.getBoundingClientRect(); b.classList.add('da');
  }

  // ---------- Bedienfläche unten ----------
  const kn = (a, t, c, x) => `<button class="kn ${c || ''}" data-a="${a}" ${x || ''}>${t}</button>`;
  const KREUZ = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6,6L18,18M18,6L6,18" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>';
  function zeige() {
    const p = s.turn, t = tier(p), pl = ich();
    panel.style.cssText = `--f:${t.flaeche};--s:${t.schrift};--k:${t.kante};--t:${t.tinte}`;
    if (s.phase === 'over') { panel.innerHTML = ''; return; }
    if (ziel >= 0 && s.phase === 'attack') return kampf();
    const kopfz = (x, r) => `<h2>${kopf(p)}<span>${x}</span>${r ? `<span class="r">${r}</span>` : ''}</h2>`;
    if (bot()) { panel.innerHTML = kopfz(`${t.name} sind dran`) + `<p>${botText}</p><div class="knoepfe">${eilig ? '' : kn('eilig', 'Schneller', 'zwei')}</div>`; return; }
    if (s.pending) return nachziehen();
    let h = '';
    if (s.phase === 'place') {
      const satz = R.findSet(pl.cards), muss = R.mustTrade(s);
      h = kopfz(s.pool ? 'Truppen setzen' : 'Alle Truppen stehen', s.pool ? `<span class="pool" aria-label="${s.pool} übrig">${s.pool}</span>` : '');
      h += `<p>${muss ? 'Du hast 5 Karten und musst erst einen Satz eintauschen.' : s.pool ? (zuletzt >= 0 ? 'Weiter tippen oder den Rest auf einmal setzen.' : 'Tippe auf deine Felder. Jeder Tipp setzt eine Truppe.') : 'Jetzt kannst du angreifen.'}</p><div class="knoepfe">`;
      if (s.placed.length) h += kn('zurueck', 'Zurück', 'zwei');
      if (pl.cards.length) h += kn('karten', satz ? `Karten<small>+${R.setValue(s.sets)} möglich</small>` : `Karten (${pl.cards.length})`, satz ? '' : 'zwei');
      if (s.pool && zuletzt >= 0) h += kn('rest', `Alle ${s.pool}<small>auf ${F[zuletzt].name}</small>`);
      if (!s.pool) h += kn('angriff', 'Angreifen', '', muss ? 'disabled' : '');
      h += '</div>';
    } else if (s.phase === 'attack') {
      const geht = F.some((_, i) => kannAngreifen(i)), zieh = F.some((_, i) => kannZiehen(i));
      h = kopfz(sel >= 0 ? `Von ${F[sel].name} aus` : 'Angreifen');
      h += `<p>${sel >= 0 ? 'Wähle das Ziel. Die Zahl zeigt deine Siegchance.' : geht ? 'Tippe auf eins deiner hüpfenden Felder oder direkt auf einen Gegner.' : 'Kein Feld hat genug Truppen für einen Angriff.'}${s.won ? ' Eine Karte ist dir sicher.' : ''}</p>`;
      h += `<div class="knoepfe">${zieh ? kn('ziehen', 'Verschieben', 'zwei') : ''}${kn('fertig', 'Zug beenden')}</div>`;
    } else if (s.phase === 'move') {
      if (sel >= 0 && ziel >= 0) return schieben();
      h = kopfz(sel >= 0 ? `Von ${F[sel].name} nach …` : 'Verschieben');
      h += `<p>${sel >= 0 ? 'Wähle ein eigenes Feld, das über eigenes Gebiet erreichbar ist.' : 'Einmal pro Zug darfst du Truppen verlegen. Danach ist der Nächste dran.'}</p><div class="knoepfe">${kn('fertig', 'Zug beenden')}</div>`;
    }
    panel.innerHTML = h;
  }
  let botText = '';
  function kampf() {
    const a = sel, b = ziel, geht = R.canAttack(s, a, b), pz = Math.round(R.odds(s.arm[a], s.arm[b]).p * 100), q = s.own[b];
    const reihe = (i, n) => `<div class="seite2" data-r="${i}">${kopf(s.own[i])}<b>${s.arm[i]}</b><span class="nm">${F[i].name}</span><span class="wf">${Array.from({ length: n }, () => '<span class="leer"></span>').join('')}</span></div>`;
    panel.innerHTML = `<div class="kampf">${reihe(a, 3)}${reihe(b, 2)}</div>` + (bot() ? `<p id="kinfo">${name(s.turn)} greifen ${du(q) ? 'dich' : name(q)} an</p>` :
      `<div class="knoepfe">${kn('wurf', `Würfeln<small id="kinfo">Siegchance ${Math.min(99, Math.max(1, pz))} %</small>`, '', geht ? '' : 'disabled')}${kn('sturm', 'Bis zum Ende', 'zwei', geht ? '' : 'disabled')}${kn('weg', KREUZ, 'zwei eng', 'aria-label="Angriff abbrechen"')}</div>`);
  }
  const reglerHtml = (titel, von, nach, max, wert, min, knopf, a) => `<h2>${kopf(s.turn)}<span>${titel}</span></h2><div class="hin"><span>${F[von].name} <b id="rv"></b></span><span>${F[nach].name} <b id="rn"></b></span></div>
    <div class="regler">${kn('minus', '−', 'zwei eng', 'aria-label="Weniger"')}<input type="range" min="${min}" max="${max}" value="${wert}" aria-label="Truppen">${kn('plus', '+', 'zwei eng', 'aria-label="Mehr"')}</div><div class="knoepfe" style="margin-top:4px">${a === 'schieb' ? kn('weg', KREUZ, 'zwei eng', 'aria-label="Abbrechen"') : ''}${kn(a, knopf)}</div>`;
  function reglerAn(von, nach) {
    const r = panel.querySelector('input'), f = () => { $('#rv').textContent = s.arm[von] - r.value; $('#rn').textContent = s.arm[nach] + +r.value; };
    r.addEventListener('input', f); f();
  }
  function nachziehen() { const m = s.pending; panel.innerHTML = reglerHtml(`${F[m.to].name} erobert`, m.from, m.to, m.more, m.more, 0, 'Einrücken', 'nach'); reglerAn(m.from, m.to); }
  function schieben() { const m = s.arm[sel] - 1; panel.innerHTML = reglerHtml('Wie viele?', sel, ziel, m, m, 1, 'Verschieben und Zug beenden', 'schieb'); reglerAn(sel, ziel); }

  const neu = () => { male(); zeige(); };
  const sichere = () => merke('partie', s.phase === 'over' ? null : s);

  // ---------- Würfelkampf ----------
  async function wurf(ms, istBot) {
    const a = sel, b = ziel, q = s.own[b], p = s.turn, r = R.roll(s, a, b); if (!r) return null;
    sichere();
    const reihen = [panel.querySelector(`[data-r="${a}"]`), panel.querySelector(`[data-r="${b}"]`)], felder = reihen.map(x => [...x.querySelectorAll('.wf span')]), wer = [s.players[p].animal, s.players[q].animal];
    const setze = (k, i, n, c) => { const e = felder[k][i]; e.className = c; e.innerHTML = n ? Figuren.wuerfel(n, wer[k]) : ''; };
    [r.a, r.d].forEach((w, k) => felder[k].forEach((_, i) => setze(k, i, 0, i < w.length ? 'rollt' : 'leer')));
    Ton.spiel('wuerfel', ms); brumm(18);
    for (let t = 0; t < ms; t += 80) { [r.a, r.d].forEach((w, k) => w.forEach((_, i) => { felder[k][i].innerHTML = Figuren.wuerfel(1 + Math.floor(Math.random() * 6), wer[k]); })); await warte(80, istBot); }
    const m = Math.min(r.a.length, r.d.length);
    r.a.forEach((n, i) => setze(0, i, n, i < m ? (n > r.d[i] ? 'sieger' : 'verliert') : ''));
    r.d.forEach((n, i) => setze(1, i, n, i < m ? (r.a[i] > n ? 'verliert' : 'sieger') : ''));
    const zeigeZahl = (x, n) => { x.querySelector('b').textContent = n; };
    const rot = '#c2161d';
    if (r.la) { schwebe(a, '−' + r.la, rot); regung(a, 'zitter'); }
    if (r.ld) { schwebe(b, '−' + r.ld, rot); regung(b, 'zitter'); }
    Ton.spiel(r.ld >= r.la ? 'treffer' : 'daneben');
    zeigeZahl(reihen[0], s.arm[a] + (r.won ? s.arm[b] : 0)); zeigeZahl(reihen[1], r.won ? 0 : s.arm[b]);
    if (!r.won) { nurToken(a); nurToken(b); }
    const i = $('#kinfo'); if (i && !istBot) i.textContent = r.won ? 'Erobert!' : R.canAttack(s, a, b) ? `Siegchance ${Math.min(99, Math.max(1, Math.round(R.odds(s.arm[a], s.arm[b]).p * 100)))} %` : 'Keine Truppen mehr übrig';
    if (tipps < 3 && !istBot && r.a[0] === r.d[0]) { tipps++; merke('tipps', tipps); toast('Bei Gleichstand gewinnt die Verteidigung.', 2400); }
    return r;
  }
  async function erobert(r, istBot) {
    const p = s.turn, b = ziel;
    Ton.spiel('erobert'); if (s.players[r.foe].kind === 'mensch' && istBot) brumm([40, 40, 40]);
    male(); regung(b, 'plop');
    if (r.out >= 0) {
      Ton.spiel('raus'); banner(r.out, `${du(r.out) ? 'Du bist' : name(r.out) + ' sind'} raus`, r.over ? '' : `${name(p)} übernehmen die Karten.`, 1700); await warte(1700, istBot && !s.players.some(x => x.kind === 'mensch'));
    }
    if (r.over) { await warte(350); return ende(); }
  }
  async function angriff(bisEnde) {
    busy = true; panel.querySelectorAll('.kn').forEach(b => { b.disabled = true; });
    let r;
    do { r = await wurf(bisEnde ? 240 : 480); await warte(r.won ? 420 : bisEnde ? 330 : 120); } while (!r.won && bisEnde && R.canAttack(s, sel, ziel));
    if (r.won) {
      await erobert(r); if (s.phase === 'over') return;
      busy = false; weiterNach();
    } else {
      busy = false;
      if (R.canAttack(s, sel, ziel)) { panel.querySelectorAll('.kn').forEach(b => { b.disabled = false; }); schichtPz.innerHTML = ''; }
      else { await warte(700); sel = ziel = -1; neu(); }
    }
  }
  // Nach der Eroberung: Truppen nachziehen, dann das neue Feld als Ausgangspunkt anbieten
  function weiterNach() {
    const von = sel, nach = ziel; ziel = -1;
    const m = s.pending, grenze = i => NB[i].some(j => s.own[j] !== s.turn);
    if (m && !grenze(m.from) && grenze(m.to)) { schwebe(m.to, '+' + m.more, '#0a7743'); R.follow(s, m.more); }
    if (s.pending) { sel = -1; neu(); sel = von; el.feld[nach].setAttribute('transform', 'translate(0,-1.3)'); return; }
    sel = kannAngreifen(nach) ? nach : kannAngreifen(von) ? von : -1; sichere(); neu();
  }

  // ---------- Züge ----------
  async function beginne(mitBanner) {
    sel = ziel = zuletzt = -1; busy = false; eilig = false; botText = ''; sichere();
    if (s.phase === 'over') { male(); zeige(); await warte(500); return ende(); }
    app.classList.toggle('dreh', wahl.dreh && !bot() && s.players.filter(p => p.kind === 'mensch').indexOf(ich()) % 2 === 1);
    neu();
    if (bot()) return botZug();
    if (mitBanner) { Ton.spiel('dran'); banner(s.turn, du(s.turn) ? 'Du bist dran' : name(s.turn) + ' sind dran', `${truppen(s.pool)} Verstärkung`, 1300); }
    if (R.mustTrade(s)) { await warte(1200); kartenBlatt(); }
  }
  async function zugEnde(verschoben) {
    const p = verschoben ? verschoben.p : s.turn, karte = verschoben ? verschoben.karte : R.endTurn(s);
    if (karte !== null) toast(`Neue Karte: ${BESTECK[karte]}`);
    await ansage(p); await beginne(true);
  }
  async function ansage(p) {
    if (R.holding(s, p)) { male(); banner(p, `${du(p) ? 'Du hältst' : name(p) + ' halten'} ${R.count(s, p)} Felder`, du(p) ? 'Übersteh diese Runde, dann hast du gewonnen.' : 'Holt ihnen welche weg, sonst gewinnen sie!', 2300); await warte(2300); }
  }
  async function botZug() {
    const p = s.turn; await warte(450, true);
    while (s.phase === 'place') {
      const k = Bot.cards(s);
      if (k) { const v = R.trade(s, k); botText = `Tauschen Karten gegen ${truppen(v)}.`; neu(); await warte(800, true); continue; }
      if (!s.pool) { R.toAttack(s); break; }
      const [f, n] = Bot.place(s); R.place(s, f, n); botText = `Verstärken ${F[f].name}.`; neu(); schwebe(f, '+' + n, '#0a7743'); regung(f, 'plop'); Ton.spiel('setzen'); await warte(430, true);
    }
    sichere();
    if (s.pending) R.follow(s, Bot.follow(s));
    let a;
    while (s.phase === 'attack' && (a = Bot.attack(s))) {
      [sel, ziel] = a; neu(); const mensch = s.players[s.own[ziel]].kind === 'mensch'; await warte(mensch ? 480 : 300, true);
      let r; do { r = await wurf(mensch ? 240 : 160, true); await warte(mensch ? 360 : 200, true); } while (!r.won && R.canAttack(s, sel, ziel) && Bot.keep(s, sel, ziel));
      if (r.won) { await erobert(r, true); if (s.phase === 'over') return; if (s.pending) R.follow(s, Bot.follow(s)); }
      sel = ziel = -1; botText = ''; neu(); sichere(); await warte(120, true);
    }
    R.toMove(s); const m = Bot.move(s);
    if (m) { [sel, ziel] = m; botText = `Verlegen ${truppen(m[2])} nach ${F[m[1]].name}.`; male(); zeigeBot(); await warte(520, true); R.move(s, ...m); sel = ziel = -1; } else R.endTurn(s);
    male(); await ansage(p); await beginne(true);
  }
  function zeigeBot() { const z = ziel; ziel = -1; zeige(); ziel = z; }

  // ---------- Eingaben ----------
  function tippe(f) {
    if (!s || s.phase === 'over') return;
    if (bot()) { eilig = true; return; }
    if (busy) return;
    const meins = s.own[f] === s.turn;
    if (s.phase === 'place') {
      if (!meins) return toast(`${F[f].name} gehört ${s.players[s.own[f]].kind === 'bot' || menschen() > 1 ? 'den ' + dativ(s.own[f]) : 'dir'}.`);
      if (R.mustTrade(s)) return kartenBlatt();
      if (!s.pool) return toast('Alle Truppen stehen. Weiter mit „Angreifen".');
      R.place(s, f, 1); zuletzt = f; Ton.spiel('setzen'); sichere(); neu(); regung(f, 'plop'); return;
    }
    if (s.pending) return;
    if (s.phase === 'attack') {
      if (meins) {
        if (f === sel && ziel < 0) { sel = -1; return neu(); }
        if (!kannAngreifen(f)) { sel = ziel = -1; neu(); return toast(s.arm[f] < 2 ? 'Zum Angreifen braucht ein Feld mindestens 2 Truppen.' : 'Hier ist kein Gegner in der Nähe.'); }
        sel = f; ziel = -1; Ton.spiel('wahl'); return neu();
      }
      let a = sel; if (a < 0 || !R.canAttack(s, a, f)) a = NB[f].filter(j => R.canAttack(s, j, f)).sort((x, y) => s.arm[y] - s.arm[x])[0];
      if (a === undefined) return toast(`${F[f].name} ist von deinen Feldern aus nicht angreifbar.`);
      sel = a; ziel = f; Ton.spiel('wahl'); return neu();
    }
    if (s.phase === 'move') {
      if (!meins) return;
      if (sel >= 0 && f !== sel && R.reach(s, sel).has(f)) { ziel = f; Ton.spiel('wahl'); return neu(); }
      if (f === sel) { sel = ziel = -1; return neu(); }
      if (!kannZiehen(f)) return toast(s.arm[f] < 2 ? 'Mindestens eine Truppe muss bleiben.' : 'Kein eigenes Nachbarfeld erreichbar.');
      sel = f; ziel = -1; Ton.spiel('wahl'); neu();
    }
  }
  const dativ = p => ({ Krabben: 'Krabben', Wale: 'Walen', Enten: 'Enten', Frösche: 'Fröschen' })[name(p)];
  svg.addEventListener('click', e => {
    Ton.wecke(); const g = e.target.closest('[data-f]'), i = e.target.closest('[data-insel]');
    if (g) return tippe(+g.dataset.f);
    if (i) {
      const k = +i.dataset.insel; if (sel < 0) { F.forEach((f, j) => { el.feld[j].classList.toggle('matt', f.island !== k); }); setTimeout(() => { if (sel < 0) el.feld.forEach(x => x.classList.remove('matt')); }, 1800); }
      return toast(`${ISL[k].name}: Wer alle ${R.MEMBERS[k].length} Felder hat, bekommt +${ISL[k].bonus} Truppen pro Zug.`, 2600); }
    if (s && !busy && !bot() && !s.pending && sel >= 0) { sel = ziel = -1; neu(); }
  });
  $('#chips').addEventListener('click', e => {
    const c = e.target.closest('[data-chip]'); if (!c) return; const p = +c.dataset.chip, pl = s.players[p];
    toast(pl.alive ? `${name(p)}: ${R.count(s, p)} Felder, ${truppen(R.troops(s, p))}, +${R.income(s, p)} pro Zug, ${pl.cards.length} ${pl.cards.length === 1 ? 'Karte' : 'Karten'}` : `${name(p)} sind raus.`, 2600);
  });
  const AKTION = {
    zurueck() { const u = R.unplace(s); if (u) { Ton.spiel('zurueck'); zuletzt = s.placed.length ? s.placed[s.placed.length - 1][0] : -1; sichere(); neu(); } },
    rest() { const n = R.place(s, zuletzt, s.pool); schwebe(zuletzt, '+' + n, '#0a7743'); Ton.spiel('setzen'); sichere(); neu(); regung(zuletzt, 'plop'); },
    karten: () => kartenBlatt(),
    angriff() { if (R.toAttack(s)) { zuletzt = -1; sichere(); neu(); } },
    wurf: () => los(angriff(false)), sturm: () => los(angriff(true)),
    weg() { ziel = -1; if (s.phase === 'attack' && !kannAngreifen(sel)) sel = -1; neu(); },
    ziehen() { sel = ziel = -1; R.toMove(s); sichere(); neu(); },
    fertig() { busy = true; sel = ziel = -1; los(zugEnde()); },
    nach() { const m = s.pending, n = +panel.querySelector('input').value; R.follow(s, n); if (n) { schwebe(m.to, '+' + n, '#0a7743'); Ton.spiel('setzen'); } sel = m.from; ziel = m.to; weiterNach(); if (n) regung(m.to, 'plop'); },
    schieb() { const p = s.turn, n = +panel.querySelector('input').value, z = ziel, vor = ich().cards.length; busy = true; R.move(s, sel, z, n); Ton.spiel('setzen'); schwebe(z, '+' + n, '#0a7743'); sel = ziel = -1; const k = s.players[p].cards[vor]; los(zugEnde({ karte: k === undefined ? null : k, p })); },
    minus: () => regle(-1), plus: () => regle(1),
    eilig() { eilig = true; zeige(); },
  };
  function regle(d) { const r = panel.querySelector('input'); r.value = +r.value + d; r.dispatchEvent(new Event('input')); }
  panel.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; Ton.wecke(); AKTION[b.dataset.a](); });

  // ---------- Blätter: Karten, Menü, Regeln, Ende ----------
  function oeffne(h, tu) {
    blatt.innerHTML = `<div class="karteblatt">${h}</div>`; blatt.hidden = false;
    blatt.onclick = e => { const b = e.target.closest('[data-b]'); if (b) { Ton.wecke(); tu[b.dataset.b](); } else if (e.target === blatt && tu.zu) tu.zu(); };
  }
  const zu = () => { blatt.hidden = true; };
  const bk = (a, t, c) => `<button class="kn ${c || ''}" data-b="${a}">${t}</button>`;
  function kartenBlatt() {
    const c = ich().cards, satz = R.findSet(c), v = R.setValue(s.sets);
    oeffne(`<h2>Deine Karten</h2><div class="karten">${c.map((k, i) => `<div class="${satz && satz.includes(i) ? 'satz' : ''}">${Figuren.besteck(k)}${BESTECK[k]}</div>`).join('')}</div>
      <p>${satz ? `Du hast einen Satz. Er bringt ${v} Truppen.${v < 30 ? ' Der nächste Satz im Spiel ist mehr wert, egal wer ihn eintauscht.' : ''}` : 'Ein Satz sind drei gleiche oder drei verschiedene Karten. Für jeden Zug mit einer Eroberung gibt es eine neue Karte.'}</p>
      ${satz ? bk('tausch', `Eintauschen für +${v}`, 'haupt') : ''}${bk('zu', satz ? 'Noch aufheben' : 'Schließen')}`,
    { zu, tausch() { zu(); R.trade(s, satz); Ton.spiel('erobert'); sichere(); neu(); } });
  }
  function regeln(zurueck) {
    oeffne(`<h2>So geht Futterneid</h2><p>Vier Tiervölker streiten um 24 Felder auf sechs Snackinseln. Dein Zug hat drei Teile:</p>
      <h3>1. Truppen setzen</h3><p>Du bekommst eine Truppe je drei Felder, mindestens 3. Wer eine ganze Insel hat, bekommt den Bonus, der daneben steht.</p>
      <h3>2. Angreifen</h3><p>Von einem Feld mit mindestens 2 Truppen auf ein Nachbarfeld, auch über die gepunkteten Seewege. Angriff würfelt mit bis zu 3 Würfeln, Verteidigung mit bis zu 2. Die höchsten Würfel werden verglichen, der kleinere kostet eine Truppe. Bei Gleichstand gewinnt die Verteidigung.</p>
      <h3>3. Verschieben</h3><p>Einmal pro Zug darfst du Truppen durch eigenes Gebiet verlegen.</p>
      <h3>Karten</h3><p>Hast du im Zug etwas erobert, gibt es eine Karte. Drei gleiche oder drei verschiedene bringen Extratruppen, und jeder eingetauschte Satz ist mehr wert als der davor, bis höchstens 30.</p>
      <h3>Gewinnen</h3><p>Kurze Partie: Hab am Ende deines Zuges so viele Felder, wie oben als Ziel steht, und halte sie, bis du wieder dran bist. Das Ziel sinkt jede Runde um eins. Lange Partie: Erobere alles. Ab Runde 12 sinkt auch hier das Ziel jede Runde um eins.</p>${bk('zu', 'Alles klar', 'haupt')}`, { zu: zurueck || zu });
  }
  function menue() {
    if (!s) return; pause = true; const fertig = () => { pause = false; zu(); };
    const voll = document.documentElement.requestFullscreen && !bande.inApp;
    oeffne(`<h2>Pause</h2><div class="stapel">${bk('zu', 'Weiterspielen', 'haupt')}${bk('regeln', 'Regeln')}
      <div class="neben">${bk('ton', wahl.ton ? 'Ton ist an' : 'Ton ist aus')}${bk('flott', wahl.flott ? 'Bots: schnell' : 'Bots: normal')}</div>${voll ? bk('voll', document.fullscreenElement ? 'Vollbild beenden' : 'Vollbild') : ''}
      <div class="neben">${bk('neu', 'Neue Partie')}${bk('heim', 'Alle Spiele')}</div></div>`,
    { zu: fertig, regeln: () => regeln(menue), ton() { wahl.ton = !wahl.ton; Ton.setze(wahl.ton); merke('wahl', wahl); menue(); }, flott() { wahl.flott = !wahl.flott; merke('wahl', wahl); menue(); },
      voll() { (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {}); fertig(); }, neu() { fertig(); startSeite(); }, heim: () => bande.home() });
  }
  $('#menue').addEventListener('click', () => { Ton.wecke(); menue(); });
  function ende() {
    const w = s.winner, pl = s.players[w]; sel = ziel = -1; merke('partie', null); app.classList.remove('dreh'); male();
    if (pl.kind === 'mensch') bande.win(pl.animal);
    Ton.spiel('sieg'); brumm([60, 60, 60, 60, 160]);
    const g = v => (v > 0 ? '+' : v < 0 ? '−' : '±') + Math.abs(v);
    oeffne(`<div class="sieger-kopf">${kopf(w)}</div><h2 style="text-align:center">${du(w) ? 'Du gewinnst!' : name(w) + ' gewinnen!'}</h2>
      <table><tr><th></th><th>erobert</th><th>verloren</th><th>Würfelglück</th></tr>${s.players.map((p, i) => `<tr><td>${kopf(i)}${name(i)}</td><td>${p.taken}</td><td>${p.lost}</td><td>${g(Math.round(p.luck))}</td></tr>`).join('')}</table>
      <p class="erkl">Nach ${s.round} ${s.round === 1 ? 'Runde' : 'Runden'}. Würfelglück: gewonnene oder verlorene Truppen gegenüber dem Durchschnitt.</p>
      ${bk('noch', 'Revanche', 'haupt')}<div class="neben">${bk('neu', 'Andere Spieler')}${bk('heim', 'Alle Spiele')}</div>`,
    { noch() { zu(); starte(); }, neu() { zu(); startSeite(); }, heim: () => bande.home() });
  }

  // ---------- Startseite ----------
  if (bande.players) wahl.sitze = [0, 1, 2, 3].map(i => i < bande.players ? 'mensch' : bande.players === 1 && i < 3 ? 'bot' : 'aus');
  const gemerkt = () => { const p = lies('partie', null); return p && p.v === 2 ? p : null; };
  function startSeite() {
    lauf++; const alt = gemerkt(), an = wahl.sitze.filter(x => x !== 'aus').length, m = wahl.sitze.filter(x => x === 'mensch').length, b = wahl.sitze.includes('bot');
    const w = (a, v, opt) => `<div class="wahl">${opt.map(([k, t]) => `<button data-w="${a}" data-v="${k}" aria-pressed="${String(v) === String(k)}">${t}</button>`).join('')}</div>`;
    app.classList.remove('dreh');
    startBlatt.innerHTML = `<div class="inhalt"><div class="titel"><div class="koepfe">${[0, 1, 2, 3].map(t => Figuren.bild(t)).join('')}</div><h1>Futterneid</h1><p>Wer frisst sich über alle Snackinseln?</p></div>
      ${alt ? `<button class="kn haupt" data-w="weiter">Partie fortsetzen<small>Runde ${alt.round}, ${TIERE[alt.players[alt.turn].animal].name} am Zug</small></button>` : ''}
      <div class="stapel" style="gap:7px">${wahl.sitze.map((x, i) => `<div class="sitz ${x === 'aus' ? 'aus' : ''}" style="--c:${TIERE[i].farbe}">${Figuren.bild(i, 'tier')}<b>${TIERE[i].name}</b>${w('sitz' + i, x, [['mensch', 'Mensch'], ['bot', 'Bot'], ['aus', 'Aus']])}</div>`).join('')}</div>
      ${b ? `<div class="zeile"><span>Bots</span>${w('stufe', wahl.stufe, [['leicht', 'Leicht'], ['mittel', 'Mittel'], ['schwer', 'Schwer']])}</div>` : ''}
      <div class="zeile"><span>Partie</span>${w('kurz', wahl.kurz, [[true, 'Kurz'], [false, 'Lang']])}</div>
      ${m > 1 ? `<div class="zeile"><span>Handy</span>${w('dreh', wahl.dreh, [[false, 'Weitergeben'], [true, 'Liegt am Tisch']])}</div>` : ''}
      <p class="erkl">${an < 2 ? 'Es braucht mindestens zwei Völker.' : m > 1 && wahl.dreh ? 'Das Bild dreht sich bei jedem Zug zur anderen Tischseite.' : wahl.kurz ? `Kurz: Halte ${R.goalAt(an, 1, true)} Felder eine Runde lang. Das Ziel sinkt jede Runde.` : 'Lang: Erobere alle 24 Felder. Ab Runde 12 sinkt das Ziel jede Runde.'}</p>
      <button class="kn ${alt ? '' : 'haupt'}" data-w="los" style="flex:none" ${an < 2 ? 'disabled' : ''}>${alt ? 'Neue Partie starten' : 'Los geht’s'}</button>
      <div class="neben">${`<button class="kn" data-w="regeln">Regeln</button><button class="kn" data-w="heim">Alle Spiele</button>`}</div></div>`;
    startBlatt.hidden = false;
  }
  startBlatt.addEventListener('click', e => {
    const b = e.target.closest('[data-w]'); if (!b || b.disabled) return; Ton.wecke(); const a = b.dataset.w, v = b.dataset.v;
    if (a === 'los') return starte();
    if (a === 'weiter') { s = gemerkt(); startBlatt.hidden = true; lauf++; baue(); wach(); if (bot() || s.phase === 'place') return los(beginne(true)); sel = ziel = zuletzt = -1; busy = false; return neu(); }
    if (a === 'regeln') return regeln();
    if (a === 'heim') return bande.home();
    if (a.startsWith('sitz')) wahl.sitze[+a[4]] = v; else if (a === 'stufe') wahl.stufe = v; else wahl[a] = v === 'true';
    merke('wahl', wahl); const y = startBlatt.scrollTop; startSeite(); startBlatt.scrollTop = y;
  });
  function starte() {
    lauf++; startBlatt.hidden = true; pause = false;
    s = R.create({ players: wahl.sitze.map((k, i) => ({ animal: i, kind: k, level: wahl.stufe })).filter(p => p.kind !== 'aus'), short: wahl.kurz });
    baue(); wach(); los(beginne(true));
  }

  let gr = 0; addEventListener('resize', () => { clearTimeout(gr); gr = setTimeout(baue, 120); });
  addEventListener('keydown', e => { if (e.key === 'Escape') { if (!blatt.hidden) { const b = blatt.querySelector('[data-b="zu"]'); if (b) b.click(); } else if (s && startBlatt.hidden) menue(); } });
  baue(); startSeite();
  if (window.TESTLAUF) window.Spiel = { get s() { return s; }, set s(v) { s = v; }, neu, tippe };
})();
