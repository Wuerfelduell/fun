/* Verfliest: Ablauf und Oberfläche. Die Regeln stehen in regeln.js. */
(() => {
  const R = window.Regeln, P = window.Raeume, B = window.Bild, $ = (s) => document.querySelector(s), app = $('#app'), blatt = $('#blatt');
  const FARBE = Bande.colors, AUF = ['#fff', '#fff', '#2b1145', '#2b1145', '#2b1145', '#2b1145'], DPR = Math.min(3, devicePixelRatio || 1), ZAHL = ['', '', 'zweit', 'dritt', 'viert', 'fünft', 'sechst'];
  const warte = (ms) => new Promise((f) => setTimeout(f, ms * (window.TEMPO || 1)));
  const lies = (k, d) => { try { return JSON.parse(localStorage.getItem('verfliest.' + k)) || d; } catch (e) { return d; } };
  const merk = (k, v) => { try { v === null ? localStorage.removeItem('verfliest.' + k) : localStorage.setItem('verfliest.' + k, JSON.stringify(v)); } catch (e) { /* dann eben ohne Speicher */ } };
  const buch = Object.assign({ punkte: {}, tag: {}, ton: true, gelesen: false, leute: 2, groesse: null, bots: 1, stark: 'geselle' }, lies('buch', {})); Ton.setze(buch.ton); const sichern = () => merk('buch', buch);
  const LAUF = () => 'partie' + (leute === 1 ? 1 : 'n');
  let leute = Bande.players || buch.leute, S = null, geist = null, schau = null, modus = '', arbeitet = false, stand = 0, f = 40, pause = false, vorher = {}, meldung = '', zieh = null;
  /* Allein ist der Tisch kobaltblau, reihum in der Farbe dessen, der dran ist. */
  const stil = (i) => (S && S.leute.length === 1 ? '--c:#12358f;--a:#fff' : `--c:${FARBE[i]};--a:${AUF[i]}`), plus = (n) => (n > 0 ? '+' + n : n < 0 ? '−' + -n : '0'), sterneFuer = (b, p) => (p === undefined ? 0 : b.ziel.filter((z) => p >= z).length);
  const sterne = (n) => `<span class="sterne" aria-label="${n} von 3 Sternen">${[1, 2, 3].map((k) => B.zeichen('stern', k <= n ? 'an' : '')).join('')}</span>`;
  const heute = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
  function tagesstelle() { const t = heute(), w = R.wuerfler(t), l = [...P.WETT.mittel, ...P.WETT.gross], r = l[Math.floor(w() * l.length)], gr = P.WETT.gross.includes(r) ? 'gross' : 'mittel'; return { id: 'tag', name: 'Baustelle des Tages', kunde: r.name, text: 'Jeden Tag ein anderer Raum mit anderen Wünschen.', raum: r.raum, wuensche: R.ziehWuensche(r.raum, 3, w), runden: P.RUNDEN[gr] - 1, saat: t % 100000 }; }

  /* ---------- Eingang ---------- */
  function eingang() {
    S = null; stand++; schau = null; modus = ''; arbeitet = false; blatt.hidden = true; const lauf = lies(LAUF(), null), BS = P.BAUSTELLEN, offen = BS.findIndex((b) => !sterneFuer(b, buch.punkte[b.id])), bis = offen < 0 ? 99 : offen + 1, ges = BS.reduce((n, b) => n + sterneFuer(b, buch.punkte[b.id]), 0);
    const knopf = (t, k, an, x) => `<button data-t="${t}" data-k="${k}" aria-pressed="${an}">${x}</button>`, gr = groesse();
    const wett = `<section class="feld"><h2>Wettfliesen</h2><p>${leute === 1 ? 'Du gegen den Computer, alle mit demselben Raum.' : 'Reihum von einer Palette, alle mit demselben Raum.'}</p>
      <p class="frage">Wie groß ist der Raum?</p><div class="wahl">${[['klein', 'Klein'], ['mittel', 'Mittel'], ['gross', 'Groß']].map(([k, n]) => knopf('groesse', k, k === gr, n)).join('')}</div>
      ${leute < 6 ? `<p class="frage">Computer dazu?</p><div class="wahl">${(leute === 1 ? [1, 2, 3] : [0, 1, 2].filter((n) => n + leute <= 6)).map((n) => knopf('bots', n, n === bots(), n || 'Keiner')).join('')}</div>${bots() ? `<div class="wahl">${[['lehrling', 'Lehrling'], ['geselle', 'Gesellin'], ['meister', 'Meister']].map(([k, n]) => knopf('stark', k, k === buch.stark, n)).join('')}</div>` : ''}` : ''}
      <button class="gross" data-t="wett">Loslegen</button></section>`;
    const zeile = (b, i) => { const zu = i > bis, p = buch.punkte[b.id]; return `<button class="stelle ${zu ? 'zu' : ''} ${i === offen && !lauf ? 'neu' : ''}" data-t="stelle" data-k="${i}" ${zu ? 'disabled' : ''}><span class="plan"><canvas data-plan="${i}"></canvas></span><span><b>${i + 1}. ${b.name}</b><small>${zu ? 'Öffnet, wenn du die Baustellen davor geschafft hast.' : p === undefined ? b.wuensche.map((w) => R.WUENSCHE[w].name).join(', ') : `Bestes Ergebnis: ${p} Punkte`}</small></span>${zu ? '' : sterne(sterneFuer(b, p))}</button>`; };
    const tag = buch.tag[heute()];
    app.innerHTML = `<div class="eingang"><div class="zeile"><button class="rund" data-t="heim" aria-label="Zurück zur Spielauswahl">${B.zeichen('pfeil')}</button><span class="platz"></span><button class="rund" data-t="ton" aria-label="Ton ${buch.ton ? 'aus' : 'an'}">${B.zeichen(buch.ton ? 'an' : 'aus')}</button><button class="rund" data-t="regeln" aria-label="So geht’s"><b>?</b></button></div>
      ${B.titel()}<p class="unter">Fliesen legen, bis der Meister nichts mehr findet.</p>
      ${Bande.players ? '' : `<p class="frage">Wie viele spielen mit?</p><div class="wahl">${[1, 2, 3, 4, 5, 6].map((n) => knopf('leute', n, n === leute, n)).join('')}</div>`}
      ${lauf ? `<button class="gross" data-t="weiter">Weiterspielen: ${lauf.name}</button>` : ''}
      ${leute > 1 ? '<canvas class="muster"></canvas>' + wett : `<div class="liste"><p class="kapitel" style="margin-top:4px">Baustellen <span>${ges} von ${BS.length * 3} Sternen</span></p>${BS.slice(0, Math.max(3, Math.min(BS.length, bis + 2))).map(zeile).join('')}
      <button class="stelle" data-t="tag"><span class="plan"><canvas data-plan="tag"></canvas></span><span><b>Baustelle des Tages</b><small>${tag === undefined ? 'Jeden Tag ein neuer Raum. Schlag die Gesellin.' : `Heute: ${tag} Punkte`}</small></span></button></div>${wett}`}</div>`;
    const mu = $('.muster'); if (mu) { const br = $('.eingang').clientWidth - 32; B.boden(mu, { raum: ['.........', '.........', '.........'], wuensche: [] }, { boden: { steine: [[0, 0, 2, 2, 1], [0, 2, 3, 1, 0], [0, 5, 1, 2, 3], [0, 6, 3, 2, 2], [1, 2, 2, 2, 3], [1, 4, 1, 1, 2], [2, 0, 2, 1, 2], [2, 4, 4, 1, 1], [2, 8, 1, 1, 0]].map(([r, c, w, h, x]) => ({ r, c, w, h, f: x })) } }, { f: br / 9.44, dpr: DPR }); }
    document.querySelectorAll('[data-plan]').forEach((c) => B.mini(c, c.dataset.plan === 'tag' ? tagesstelle() : BS[c.dataset.plan], null, 54, 54)); melde();
  }
  const groesse = () => buch.groesse || (leute <= 2 ? 'mittel' : leute <= 4 ? 'mittel' : 'klein'), bots = () => Math.max(leute === 1 ? 1 : 0, Math.min(6 - leute, leute > 1 && buch.botsn !== undefined ? buch.botsn : leute > 1 ? 0 : buch.bots));

  /* ---------- Blätter ---------- */
  function zeig(html) { blatt.innerHTML = `<div>${html}</div>`; blatt.hidden = false; blatt.scrollTop = 0; }
  const zu = () => { blatt.hidden = true; blatt.innerHTML = ''; }, punkt = (z, t) => `<div class="punkt">${z}<span>${t}</span></div>`;
  let nachRegeln = null;
  function regeln(dann) {
    nachRegeln = dann || null; zeig(`<h2>So geht’s</h2>
      ${punkt('<canvas data-r="nimm"></canvas>', '<b>Nimm eine Fliese</b> von der Palette und zieh sie auf deinen Boden. Pro Runde bekommt jeder genau eine.')}
      ${punkt('<canvas data-r="kreuz"></canvas>', '<b>Keine Kreuzfugen!</b> Wo vier Fliesen in einem Punkt zusammenstoßen, kostet das 2 Punkte.')}
      ${punkt(B.wunsch('rand'), '<b>Wünsche</b> der Kundschaft bringen Extrapunkte. Sie stehen über dem Boden, antippen erklärt sie.')}
      ${punkt(B.zeichen('schneiden'), '<b>Schneiden</b> darfst du, was nicht passt. Mit ruhiger Hand bleibt der Rest heil und kommt in den Eimer.')}
      ${punkt(B.zeichen('eimer'), '<b>Reste aus dem Eimer</b> legst du in jedem Zug gratis dazu, so viele du willst. Drei haben Platz.')}
      ${punkt(B.zeichen('hammer'), '<b>Werkzeug</b> klebt an manchen Fliesen. Wer die Fliese nimmt, bekommt es dazu.')}
      ${punkt(B.zeichen('stern'), '<b>Punkte:</b> 1 je belegtem Feld, 3 über einem Rohr, 1 Abzug je Lücke, Macke und Wurf in den Container. Wer zuerst fertig ist, bekommt 5 und läutet die letzte Runde ein.')}
      <button class="gross" data-t="regelnzu">Alles klar</button>`);
    const S1 = { raum: ['..', '..'], wuensche: [] }; for (const c of document.querySelectorAll('[data-r]')) B.boden(c, S1, { boden: { steine: c.dataset.r === 'kreuz' ? [[0, 0, 0], [0, 1, 3], [1, 0, 2], [1, 1, 1]].map(([r, q, x]) => ({ r, c: q, w: 1, h: 1, f: x })) : [{ r: 0, c: 0, w: 2, h: 1, f: 1 }] } }, { f: 18, dpr: DPR });
  }
  let vor = null;
  function auftrag(b) {
    vor = b; const p = buch.punkte[b.id]; zeig(`<h2>${b.name}</h2><p class="kunde">„${b.text}“<small>${b.kunde}</small></p>
      ${b.wuensche.map((w) => punkt(B.wunsch(w), `<b>${R.WUENSCHE[w].name}</b><br>${R.WUENSCHE[w].text}`)).join('')}${b.tier ? punkt(B.zeichen('katze'), '<b>Katze im Haus</b><br>Nach jedem Zug legt sie sich woanders hin.') : ''}
      <p style="margin-top:14px"><b>${b.runden} Fliesen</b> kannst du nehmen. Jede, die du nicht brauchst, bringt am Ende 2 Punkte.</p>
      <p style="margin-top:4px">${b.ziel ? `Sterne gibt es ab <b>${b.ziel[0]}</b>, <b>${b.ziel[1]}</b> und <b>${b.ziel[2]}</b> Punkten.${p !== undefined ? ` Dein bestes Ergebnis: ${p}.` : ''}` : 'Am Ende siehst du, wie viele Punkte die Gesellin geschafft hätte.'}</p>
      <button class="gross" data-t="los">Anfangen</button><button class="gross leise" data-t="zu">Zurück</button>`);
  }
  function wunschblatt() { zeig(`<h2>Wünsche</h2>${S.wuensche.map((w) => punkt(B.wunsch(w), `<b>${R.WUENSCHE[w].name}</b><br>${R.WUENSCHE[w].text}`)).join('')}<h2 style="margin-top:20px">Werkzeug</h2>${Object.entries(R.WERKZEUG).filter(([k]) => k !== 'katze' || S.leute.length > 1).map(([k, w]) => punkt(B.zeichen(k), `<b>${w.name}</b><br>${w.text}`)).join('')}<button class="gross" data-t="zu">Zurück zum Boden</button>`); }

  /* ---------- Spielstart ---------- */
  function los(b) { S = R.neu({ ...b, art: b.id === 'tag' ? 'tag' : 'bau', nr: b.id, leute: [{ name: 'Du', platz: 0 }] }); spiel(); }
  function wettlauf() {
    const g = groesse(), l = P.WETT[g], raum = l[Math.floor(Math.random() * l.length)], n = bots(), art = ['lehrling', 'geselle', 'meister'], NAMEN = { lehrling: ['Poldi', 'Mitzi', 'Schurli'], geselle: ['Resi', 'Franzi', 'Toni'], meister: ['Ferdl', 'Gundi', 'Sepp'] };
    const wer = Array.from({ length: leute }, (_, i) => ({ name: leute === 1 ? 'Du' : Bande.names[i], platz: i })); for (let i = 0; i < n; i++) wer.push({ name: NAMEN[art.includes(buch.stark) ? buch.stark : 'geselle'][i], platz: leute + i, bot: buch.stark });
    S = R.neu({ art: 'wett', groesse: g, name: raum.name, raum: raum.raum, wuensche: R.ziehWuensche(raum.raum, 3, Math.random), runden: P.RUNDEN[g], saat: Math.floor(Math.random() * 1e6), leute: wer }); spiel();
  }
  function spiel() {
    stand++; zu(); geist = null; schau = null; modus = ''; vorher = {}; meldung = ''; arbeitet = false;
    app.innerHTML = '<div class="spiel"><div class="leiste"></div><div class="wuensche"></div><div class="bodenplatz"><canvas id="boden"></canvas><div class="blase" hidden></div></div><div class="tisch"></div></div>'; alles(); messe(); boden(); zugAnfang();
  }
  function messe() { const p = $('.bodenplatz'); if (!p || !S) return; const r = p.getBoundingClientRect(), w = S.raum[0].length + 0.5, h = S.raum.length + 0.5; f = Math.max(16, Math.min(64, Math.floor(Math.min((r.width - 6) / w, (r.height - 6) / h)))); }

  /* ---------- Zeichnen ---------- */
  const wem = () => (schau === null ? S.dran : schau), mensch = () => !R.ich(S).bot;
  function boden(extra = {}) {
    const c = $('#boden'); if (!c || !S) return; const hin = schau === null && geist && S.hand && !extra.fall; let v = null; if (hin) v = R.vorschau(S, geist.r, geist.c);
    B.boden(c, S, S.leute[wem()], { f, dpr: DPR, geist: hin ? { stein: S.hand.stein, r: geist.r, c: geist.c, ok: !!v } : null, waehlbar: modus === 'hammer', kreuzgut: S.wuensche.includes('kreuz'), ...extra });
    const b = $('.blase'); b.hidden = !v; if (v) { b.textContent = plus(v.summe); b.classList.toggle('minus', v.summe < 0); const q = c.getBoundingClientRect(), p = $('.bodenplatz').getBoundingClientRect(), s = S.hand.stein; b.style.transform = `translate(${Math.max(2, Math.min(p.width - 54, q.left - p.left + (geist.c + s.w / 2 + 0.22) * f - 24))}px,${Math.max(0, q.top - p.top + (geist.r + 0.22) * f - 32)}px)`; }
    return v;
  }
  function kopfzeile() {
    const n = S.leute.length, l = $('.leiste'), heim = `<button class="rund" data-t="raus" aria-label="Zurück zum Eingang">${B.zeichen('pfeil')}</button>`;
    if (n === 1) { const p = R.wertung(S, S.leute[0]).summe, b = P.BAUSTELLEN.find((x) => x.id === S.nr); l.innerHTML = `${heim}<div class="titelzeile"><span><b>${S.name}</b><small>Fliese ${S.runde + 1} von ${S.runden}</small></span><span class="stand"><b>${p}</b>${b ? `<span class="ziele">${b.ziel.map((z) => `<span class="${p >= z ? 'an' : ''}">${B.zeichen('stern')} ${z}</span>`).join('')}</span>` : ''}</span></div>`; return; }
    l.className = 'leiste' + (n > 4 ? ' sechs' : ''); l.innerHTML = heim + S.leute.map((L, i) => `<button class="kopf ${i === S.dran ? 'dran' : ''} ${i === schau ? 'schau' : ''}" style="${stil(L.platz)}" data-t="schau" data-k="${i}" aria-label="Boden von ${L.name} ansehen"><i>${L.name}</i><span><canvas></canvas><b>${R.wertung(S, L).summe}</b></span></button>`).join('');
    if (n <= 4) l.querySelectorAll('canvas').forEach((c, i) => B.mini(c, S, S.leute[i], 26, 26));
  }
  function wunschzeile() { const L = S.leute[wem()], w = R.wertung(S, L).zeilen; $('.wuensche').innerHTML = S.wuensche.map((id) => { const p = w.find((z) => z.id === id).p, neu = vorher[id + wem()] !== undefined && vorher[id + wem()] !== p; vorher[id + wem()] = p; return `<button data-t="wuensche" class="${neu ? 'neuwert' : ''}">${B.wunsch(id)}<span>${R.WUENSCHE[id].name}</span><b>${p}</b></button>`; }).join(''); }
  function tisch() {
    const L = R.ich(S), H = S.hand, t = $('.tisch'); t.style = stil(L.platz); const m = mensch() && !arbeitet && schau === null, v = m && geist && H ? R.vorschau(S, geist.r, geist.c) : null;
    const wer = S.leute.length > 1 ? `${L.name === 'Du' ? 'Du bist' : L.name + ' ist'} dran. ` : ''; let sage = meldung;
    if (schau !== null) sage = `Das ist der Boden von ${S.leute[schau].name}.`; else if (modus === 'hammer') sage = 'Welche Fliese soll wieder heraus?'; else if (!mensch()) sage = wer; else if (H && v) sage = v.zeilen.map((z) => `<span class="plus">${z.name} ${plus(z.p)}</span>`).join('') || 'Bringt nichts, schadet nicht.'; else if (H) sage = 'Hier passt sie nicht. Zieh sie woandershin, dreh oder schneide sie.'; else if (!meldung) sage = S.genommen ? 'Leg noch Reste aus dem Eimer oder beende den Zug.' : wer + 'Nimm eine Fliese von der Palette.';
    const runde = S.letzte ? 'Letzte Runde' : S.leute.length > 1 ? `Runde ${S.runde + 1} von ${S.runden}` : '', stueck = (s, i, von) => `<button data-hol="${von}" data-k="${i}" aria-pressed="${!!H && H.von === von && H.i === i}" aria-label="${R.FARBEN[s.f]}, ${s.w} mal ${s.h}${s.zeug ? ', dazu ' + R.WERKZEUG[s.zeug].name : ''}"><canvas></canvas>${s.zeug ? `<span class="dabei">${B.zeichen(s.zeug)}</span>` : ''}</button>`;
    const zeug = ['bohrer', 'nass', 'hammer', 'katze'].map((k) => (k === 'katze' && S.leute.length < 2 ? '<span></span>' : `<button class="zeug ${L.zeug[k] ? '' : 'keins'}" data-t="zeug" data-k="${k}" aria-label="${R.WERKZEUG[k].name}: ${L.zeug[k] || 0}">${B.zeichen(k)}${L.zeug[k] ? `<i>${L.zeug[k]}</i>` : ''}</button>`)).join('');
    const voll = L.eimer.length >= R.EIMER && !(H && H.von === 'eimer'); let tun;
    if (schau !== null) tun = '<button class="voll ja" data-t="schauzu">Zurück</button>'; else if (modus === 'hammer') tun = '<button class="voll" data-t="hammerzu">Doch nicht</button>'; else if (!H) tun = `<button class="voll ${S.genommen ? 'ja' : ''}" data-t="fertig" ${m && R.darfFertig(S) ? '' : 'disabled'}>${S.genommen ? 'Zug beenden' : m ? 'Erst eine Fliese nehmen' : 'Bitte warten'}</button>`;
    else { const d = m ? '' : 'disabled'; tun = `<button data-t="drehen" ${d || (H.stein.w === H.stein.h ? 'disabled' : '')}>${B.zeichen('drehen')}Drehen</button><button data-t="schneiden" ${d || (H.stein.w * H.stein.h === 1 ? 'disabled' : '')}>${B.zeichen('schneiden')}Schneiden</button><button data-t="weglegen" ${d}>${B.zeichen(voll ? 'container' : 'eimer')}${voll ? 'Weg: −1' : H.von === 'eimer' ? 'Zurück' : 'Eimer'}</button><button class="ja" data-t="legen" ${v ? '' : 'disabled'}>Legen</button>`; }
    if (!t.firstChild) t.innerHTML = '<div class="sage"></div><div class="palette"></div><div class="eimer"></div><div class="tun"></div>';
    $('.sage').innerHTML = `<span>${sage}</span><span class="rd">${runde}</span>`; $('.tun').innerHTML = tun;
    /* Solange der Finger die Fliese hält, darf ihr Knopf nicht ausgetauscht werden, sonst reißt am Handy das Ziehen ab. */
    if (zieh && zieh.neu) { t.querySelectorAll('[data-hol]').forEach((b) => b.setAttribute('aria-pressed', !!H && H.von === b.dataset.hol && H.i === +b.dataset.k)); return; }
    $('.palette').innerHTML = `${S.palette.map((s, i) => (s ? stueck(s, i, 'palette') : `<button class="weg" disabled aria-label="leer"></button>`)).join('')}`; $('.eimer').innerHTML = `${[0, 1, 2].map((i) => (L.eimer[i] ? stueck(L.eimer[i], i, 'eimer') : `<span class="leerplatz">${B.zeichen('eimer')}</span>`)).join('')}${zeug}`;
    const br = (t.clientWidth - 12) / S.palette.length - 4, da = S.palette.filter(Boolean), pg = Math.min(26, (br - 8) / Math.max(2, ...da.map((s) => s.w)), 56 / Math.max(2, ...da.map((s) => s.h))); t.querySelectorAll('[data-hol] canvas').forEach((c) => { const b = c.parentNode, pal = b.dataset.hol === 'palette', s = (pal ? S.palette : L.eimer)[b.dataset.k]; const g = pal ? pg : Math.min(13, 40 / Math.max(3, s.h), ((t.clientWidth - 220) / 3 - 4) / Math.max(3, s.w)); B.einzeln(c, s, g); });
  }
  function alles() { kopfzeile(); wunschzeile(); tisch(); boden(); melde(); }
  function schild(text, platz) { const d = document.createElement('div'); d.className = 'schild'; d.style = stil(platz); d.textContent = text; $('.bodenplatz').append(d); setTimeout(() => d.remove(), 1100); }

  /* ---------- Zugfolge ---------- */
  function zugAnfang() {
    if (S.ende) return schluss(); geist = null; modus = ''; schau = null; meldung = ''; merk(LAUF(), S); alles(); const L = R.ich(S);
    if (S.leute.length > 1) { if (S.leute.filter((x) => !x.bot).length > 1 || L.bot) schild(L.name === 'Du' ? 'Du bist dran' : `${L.name} ist dran`, L.platz); if (!L.bot) Ton.spiel('dran'); if (L.boden.katze && !L.bot) meldung = 'Eine Katze! Sie bleibt nur diesen Zug liegen.'; }
    if (L.bot) botlauf(); else tisch();
  }
  function zugEnde() { if (R.ich(S).fertig) { Ton.spiel('feierabend'); } R.weiter(S); zugAnfang(); }
  async function fallen(i) { const st = stand, t0 = performance.now(), D = 170 * (window.TEMPO || 1); await new Promise((fertig) => { const s = (t) => { if (st !== stand || !S) return fertig(); const q = Math.min(1, Math.max(0, (t - t0) / D)); boden({ fall: { i, t: q * q } }); q < 1 ? requestAnimationFrame(s) : fertig(); }; requestAnimationFrame(s); }); if (st === stand) Ton.spiel('lege'); }
  async function legen() {
    if (!geist || arbeitet || !R.darf(S, geist.r, geist.c)) return; const st = stand; arbeitet = true; R.lege(S, geist.r, geist.c); geist = null; meldung = ''; await fallen(R.ich(S).boden.steine.length - 1); if (st !== stand) return;
    arbeitet = false; alles(); if (S.genommen && !R.nochwas(S)) { arbeitet = true; await warte(R.ich(S).fertig ? 900 : 380); if (st !== stand) return; arbeitet = false; zugEnde(); }
  }
  async function botlauf() {
    const st = stand, weg = () => st !== stand; arbeitet = true; await warte(750); if (weg()) return;
    for (let n = 0; n < 40; n++) {
      while (pause) { await warte(300); if (weg()) return; } const z = R.botZug(S);
      if (z.t === 'nimm') { R.nimm(S, z.von, z.i); Ton.spiel('nimm'); tisch(); await warte(480); if (weg()) return; if (z.weg) R.weglegen(S); else if (z.schnitt) { const g = R.botGuete(S); R.schneide(S, z.schnitt.quer, z.schnitt.k, g); Ton.spiel(['klirr', 'macke', 'knack'][g]); tisch(); await warte(350); if (weg()) return; } }
      else if (z.t === 'lege') { if (S.hand.stein.w !== z.w) R.drehe(S); geist = { r: z.r, c: z.c }; boden(); await warte(420); if (weg()) return; R.lege(S, z.r, z.c); geist = null; await fallen(R.ich(S).boden.steine.length - 1); if (weg()) return; alles(); await warte(330); }
      else if (z.t === 'eimer') R.weglegen(S); else if (z.t === 'katze') { R.schickKatze(S, z.i); Ton.spiel('miau'); meldung = `${R.ich(S).name} schickt eine Katze zu ${S.leute[z.i].name}!`; alles(); $('.sage span').textContent = meldung; await warte(1100); } else break;
      if (weg()) return; alles(); if (S.genommen && !R.nochwas(S)) break;
    } await warte(200); if (weg()) return; arbeitet = false; zugEnde();
  }

  /* ---------- Hand ---------- */
  /** Startplatz für eine frisch genommene Fliese: der freie Platz, der der Mitte am nächsten ist. */
  function setzeGeist() { const s = S.hand.stein, L = R.ich(S), h = S.raum.length, w = S.raum[0].length, mr = (h - s.h) / 2, mc = (w - s.w) / 2; let best = null; for (let r = 0; r <= h - s.h; r++) for (let c = 0; c <= w - s.w; c++) if (R.darf(S, r, c)) { const d = Math.hypot(r - mr, c - mc); if (!best || d < best.d) best = { d, r, c }; } geist = best || (geist ? klemm(geist.r, geist.c) : { r: Math.floor(mr), c: Math.floor(mc) }); }
  const klemm = (r, c) => { const s = S.hand.stein; return { r: Math.max(0, Math.min(S.raum.length - s.h, r)), c: Math.max(0, Math.min(S.raum[0].length - s.w, c)) }; };
  function hole(von, i) {
    if (arbeitet || schau !== null || !mensch()) return false; const H = S.hand; if (H && H.von === von && H.i === i) return true; if (von === 'palette' && S.genommen) { meldung = 'Pro Zug gibt es nur eine Fliese von der Palette.'; geist = S.hand ? geist : null; tisch(); return false; } if (von === 'palette' && H && H.von === 'schnitt') return false;
    if (!R.nimm(S, von, i)) return false; meldung = ''; modus = ''; setzeGeist(); Ton.spiel('nimm'); tisch(); boden(); return true;
  }
  function drehen() { const s = S.hand.stein, mr = geist.r + s.h / 2, mc = geist.c + s.w / 2; R.drehe(S); geist = klemm(Math.round(mr - S.hand.stein.h / 2), Math.round(mc - S.hand.stein.w / 2)); Ton.spiel('klick'); tisch(); boden(); }
  const feld = (x, y) => { const q = $('#boden').getBoundingClientRect(); return [(y - q.top) / f - 0.22, (x - q.left) / f - 0.22]; };

  function anfang(e) {
    Ton.wecke(); if (!S || arbeitet || zieh || !blatt.hidden) return; const b = e.target.closest && e.target.closest('[data-hol]');
    if (b) { zieh = { id: e.pointerId, x: e.clientX, y: e.clientY, neu: true, weit: false }; if (!hole(b.dataset.hol, +b.dataset.k)) zieh = null; return; }
    if (!e.target.closest || !e.target.closest('.bodenplatz') || schau !== null || !mensch()) return; const [r, c] = feld(e.clientX, e.clientY);
    if (modus === 'hammer') { const v = (R.gitter(S.raum, R.ich(S).boden)[Math.floor(r)] || [])[Math.floor(c)]; if (v >= 0 && R.hammer(S, v)) { Ton.spiel('klopf'); modus = ''; setzeGeist(); alles(); } return; }
    if (!S.hand) return; const s = S.hand.stein, drin = r >= geist.r - 0.4 && r < geist.r + s.h + 0.4 && c >= geist.c - 0.4 && c < geist.c + s.w + 0.4; if (!drin) { geist = klemm(Math.round(r - s.h / 2), Math.round(c - s.w / 2)); neuerOrt(); }
    zieh = { id: e.pointerId, x: e.clientX, y: e.clientY, dr: r - geist.r, dc: c - geist.c, weit: false, drin };
  }
  function neuerOrt() { tisch(); boden(); }
  function bewege(e) {
    if (!zieh || e.pointerId !== zieh.id || !S || !S.hand) return; if (!zieh.weit && Math.hypot(e.clientX - zieh.x, e.clientY - zieh.y) < 9) return; zieh.weit = true; const s = S.hand.stein; let [r, c] = feld(e.clientX, e.clientY);
    if (zieh.neu) { if (e.clientY > $('.tisch').getBoundingClientRect().top && innerHeight > innerWidth) return; r -= s.h + (e.pointerType === 'touch' ? 0.8 : -s.h / 2); c -= s.w / 2; } else { r -= zieh.dr; c -= zieh.dc; }
    const g = klemm(Math.round(r), Math.round(c)); if (g.r !== geist.r || g.c !== geist.c) { geist = g; neuerOrt(); }
  }
  function loslassen(e) { if (!zieh || e.pointerId !== zieh.id) return; const z = zieh; zieh = null; if (z.neu) setTimeout(() => { if (S && !arbeitet && !zieh && $('.tisch')) tisch(); }, 60); if (e.type === 'pointerup' && !z.weit && z.drin && S && S.hand && S.hand.stein.w !== S.hand.stein.h) drehen(); }
  document.addEventListener('pointerdown', anfang); document.addEventListener('pointermove', bewege); document.addEventListener('pointerup', loslassen); document.addEventListener('pointercancel', loslassen);
  /* Beim Ziehen darf der Browser keine eigene Wischgeste erkennen, sonst schluckt er nach einem schnellen Wisch den nächsten Tipp. */
  for (const t of ['touchstart', 'touchmove']) document.addEventListener(t, (e) => { if (e.cancelable && e.target.closest && e.target.closest('.palette, .eimer [data-hol], .bodenplatz')) e.preventDefault(); }, { passive: false });

  function schneiden() {
    const H = S.hand, L = R.ich(S), nass = (L.zeug.nass || 0) + (H.von === 'palette' && H.stein.zeug === 'nass' ? 1 : 0), st = stand;
    Schnitt({ stein: H.stein, nass, zeig, fertig(quer, k, guete, mitNass) { if (st !== stand) return; zu(); const x = R.schneide(S, quer, k, guete); if (mitNass) L.zeug.nass--; meldung = x.weg ? 'Der Eimer war voll, der Rest ist im Container.' : ''; if (x.weg) Ton.spiel('muell'); setzeGeist(); alles(); } });
  }
  function zeug(k) {
    const L = R.ich(S), n = L.zeug[k] || 0, W = R.WERKZEUG[k]; if (!n || k === 'bohrer' || k === 'nass') { zeig(`${punkt(B.zeichen(k), `<b>${W.name}</b>${n ? `, ${n} da` : ''}<br>${W.text}`)}<p style="margin-top:12px">${n ? (k === 'bohrer' ? 'Zieh einfach eine Fliese über ein Rohr.' : 'Wähl ihn beim Schneiden aus.') : `Kommt mit Fliesen, an denen dieses Zeichen klebt.`}</p><button class="gross" data-t="zu">Gut</button>`); return; }
    if (S.hand && S.hand.von === 'schnitt') { meldung = ''; $('.sage span').textContent = 'Leg zuerst die Fliese in deiner Hand weg.'; return; } R.zurueck(S); geist = null;
    if (k === 'hammer') { if (!L.boden.steine.length) return tisch(), boden(); modus = 'hammer'; tisch(); boden(); return; }
    const z = R.katzenziele(S); alles(); zeig(`<h2>Wohin mit der Katze?</h2><p>Sie legt sich mitten in den Boden und bleibt dort einen Zug lang liegen.</p>${z.length ? `<div class="wen">${z.map((i) => `<button data-t="katze" data-k="${i}" style="${stil(S.leute[i].platz)}">${S.leute[i].name}</button>`).join('')}</div>` : '<p style="margin-top:10px">Gerade ist nirgends genug Platz für sie.</p>'}<button class="gross leise" data-t="zu">Doch nicht</button>`);
  }

  /* ---------- Abnahme ---------- */
  async function schluss() {
    const st = ++stand, n = S.leute.length, l = R.rang(S), nach = [...l].sort((a, b) => a.i - b.i), b = P.BAUSTELLEN.find((x) => x.id === S.nr), T = S; merk(LAUF(), null); arbeitet = true; let extra = '', titel, knoepfe;
    if (n === 1) {
      const p = l[0].summe, alt = S.art === 'tag' ? buch.tag[heute()] : buch.punkte[S.nr], best = alt === undefined || p > alt; if (S.art === 'tag') { if (best) buch.tag = { [heute()]: p }; } else if (best) buch.punkte[S.nr] = p; sichern();
      if (b) { const s = sterneFuer(b, p), i = P.BAUSTELLEN.indexOf(b), nx = P.BAUSTELLEN[i + 1], offen = nx && sterneFuer(b, buch.punkte[b.id]); titel = ['Nachbessern!', 'Abgenommen', 'Saubere Arbeit', 'Meisterlich'][s]; extra = `<div class="stempel">${[1, 2, 3].map((k) => B.zeichen('stern', k <= s ? 'an" style="animation-delay:' + k * 0.18 + 's' : '')).join('')}</div><p style="text-align:center;margin-top:6px">${s < 3 ? `Für ${s ? 'den nächsten' : 'den ersten'} Stern fehlen ${b.ziel[s] - p} Punkte.` : 'Mehr geht nur noch für den eigenen Stolz.'}${alt !== undefined && best ? ` Vorher waren es ${alt}.` : ''}</p>`; knoepfe = `${offen ? `<button class="gross" data-t="stelle" data-k="${i + 1}">Nächste Baustelle</button>` : ''}<button class="gross ${offen ? 'leise' : ''}" data-t="los">Noch einmal</button>`; vor = b; if (s) Bande.win(0); }
      else { vor = tagesstelle(); const G = R.neu({ ...vor, leute: [{ name: 'Resi', platz: 0, bot: 'geselle' }] }), w = R.wuerfler(heute() + 1); for (let k = 0; k < 900 && !G.ende; k++) { const z = R.botZug(G, w); if (z.t === 'nimm') { R.nimm(G, z.von, z.i); if (z.weg) R.weglegen(G); else if (z.schnitt) R.schneide(G, z.schnitt.quer, z.schnitt.k, R.botGuete(G, w)); } else if (z.t === 'lege') { if (G.hand.stein.w !== z.w) R.drehe(G); R.lege(G, z.r, z.c); } else if (z.t === 'eimer') R.weglegen(G); else { R.weiter(G); continue; } if (G.genommen && !R.nochwas(G)) R.weiter(G); }
        const g = R.rang(G)[0].summe; titel = p > g ? 'Gesellin geschlagen' : p === g ? 'Gleichauf' : 'Die Gesellin war besser'; extra = `<p style="text-align:center;margin-top:12px">Du hast <b>${p}</b> Punkte, Gesellin Resi hat <b>${g}</b>.</p>`; knoepfe = '<button class="gross" data-t="los">Noch einmal</button>'; if (p > g) Bande.win(0); }
    } else { const erste = l.filter((x) => x.rang === 1).map((x) => S.leute[x.i]); titel = erste.length > 1 ? 'Unentschieden' : erste[0].name === 'Du' ? 'Du gewinnst' : `${erste[0].name} gewinnt`; if (erste.length === 1 && !erste[0].bot) Bande.win(erste[0].platz); knoepfe = '<button class="gross" data-t="wett">Revanche</button>'; }
    const zeilen = l[0].zeilen.map((z, k) => ({ name: z.name === 'Kreuzfuge' ? 'Kreuzfugen' : z.name, p: nach.map((x) => x.zeilen[k].p) })).filter((z) => z.p.some((x) => x)), wert = (x) => `<td class="${x < 0 ? 'neg' : x ? '' : 'null'}">${x < 0 ? '−' + -x : x}</td>`;
    zeig(`<h2 class="ausgang">Abnahme</h2><div class="schluss ${['', 'eins', 'zwei', '', 'vier'][n] || ''}">${nach.map((x) => `<div data-wer="${x.i}" style="${stil(S.leute[x.i].platz)}"><canvas></canvas>${n > 1 ? `<small>${S.leute[x.i].name}</small>` : ''}<b>0</b></div>`).join('')}</div>
      <table class="abrechnung">${n > 1 ? `<tr class="da"><th></th>${nach.map((x) => `<th style="${stil(S.leute[x.i].platz)}">${S.leute[x.i].name.slice(0, 6)}</th>`).join('')}</tr>` : ''}${zeilen.map((z) => `<tr class="z"><td>${z.name}</td>${z.p.map(wert).join('')}</tr>`).join('')}</table><div class="danach" hidden>${extra}${knoepfe}<button class="gross leise" data-t="raus">Zum Eingang</button></div>`);
    const gr = n === 1 ? 170 : n > 4 ? 78 : n === 3 ? 88 : 104; blatt.querySelectorAll('.schluss canvas').forEach((c, k) => { const w = T.raum[0].length + 0.5, h = T.raum.length + 0.5; B.boden(c, T, T.leute[nach[k].i], { f: Math.floor(gr / Math.max(w, h)), dpr: DPR, verfugt: true, kreuzgut: T.wuensche.includes('kreuz') }); });
    const hin = [...blatt.querySelectorAll('.schluss b')], sum = nach.map(() => 0); await warte(700); const tr = [...blatt.querySelectorAll('tr.z')];
    for (let k = 0; k < zeilen.length; k++) { if (st !== stand || !tr[k].isConnected) return; tr[k].classList.add('da'); zeilen[k].p.forEach((x, i) => { sum[i] += x; hin[i].textContent = sum[i] < 0 ? '−' + -sum[i] : sum[i]; }); Ton.spiel(zeilen[k].p.some((x) => x < 0) ? 'klopf' : 'punkt'); await warte(520); }
    if (st !== stand || !blatt.querySelector('.ausgang')) return; blatt.querySelector('.ausgang').textContent = titel; for (const x of l) if (n > 1 && x.rang === 1) blatt.querySelector(`[data-wer="${x.i}"]`).classList.add('erster'); blatt.querySelector('.danach').hidden = false; Ton.spiel('sieg'); melde();
  }

  /* ---------- Knöpfe ---------- */
  const TUN = {
    heim: () => Bande.home(), ton: () => { buch.ton = !buch.ton; Ton.setze(buch.ton); sichern(); eingang(); }, regeln: () => regeln(), regelnzu: () => { zu(); buch.gelesen = true; sichern(); const d = nachRegeln; nachRegeln = null; if (d) d(); }, zu, schnittzu: zu,
    leute: (k) => { leute = +k; buch.leute = leute; sichern(); eingang(); }, groesse: (k) => { buch.groesse = k; sichern(); neuEingang(); }, bots: (k) => { if (leute > 1) buch.botsn = +k; else buch.bots = +k; sichern(); neuEingang(); }, stark: (k) => { buch.stark = k; sichern(); neuEingang(); },
    stelle: (k) => (buch.gelesen ? auftrag(P.BAUSTELLEN[k]) : regeln(() => auftrag(P.BAUSTELLEN[k]))), tag: () => (buch.gelesen ? auftrag(tagesstelle()) : regeln(() => auftrag(tagesstelle()))), los: () => los(vor), wett: () => (buch.gelesen ? wettlauf() : regeln(wettlauf)), weiter: () => { S = lies(LAUF(), null); S ? spiel() : eingang(); },
    raus: () => eingang(), wuensche: () => wunschblatt(), schau: (k) => { if (arbeitet) return; const i = +k; schau = i === S.dran || i === schau ? null : i; modus = ''; alles(); }, schauzu: () => { schau = null; alles(); },
    drehen, schneiden, legen, weglegen: () => { if (arbeitet) return; const w = R.weglegen(S); geist = null; Ton.spiel(w === 'container' ? 'muell' : 'klick'); meldung = ''; alles(); if (S.genommen && !R.nochwas(S)) zugEnde(); }, fertig: () => { if (!arbeitet && R.darfFertig(S)) zugEnde(); }, zeug: (k) => { if (!arbeitet && mensch() && schau === null) zeug(k); }, hammerzu: () => { modus = ''; tisch(); boden(); },
    katze: (k) => { if (!R.schickKatze(S, +k)) return; zu(); Ton.spiel('miau'); meldung = `Die Katze ist unterwegs zu ${S.leute[k].name}.`; alles(); if (S.genommen && !R.nochwas(S)) { arbeitet = true; const st = stand; warte(900).then(() => { if (st === stand) { arbeitet = false; zugEnde(); } }); } },
  };
  function neuEingang() { const y = $('.eingang').scrollTop; eingang(); $('.eingang').scrollTop = y; }
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-t]'); if (b && !b.disabled) { Ton.wecke(); if (!['legen', 'drehen', 'weglegen', 'katze', 'fertig'].includes(b.dataset.t)) Ton.spiel('klick'); TUN[b.dataset.t](b.dataset.k); } });
  document.addEventListener('keydown', (e) => { if (!S || !S.hand || arbeitet || !blatt.hidden || !geist || !mensch()) return; const w = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key]; if (w) { geist = klemm(geist.r + w[0], geist.c + w[1]); neuerOrt(); e.preventDefault(); } else if (e.key === 'r' && S.hand.stein.w !== S.hand.stein.h) drehen(); else if (e.key === 'Enter' && !(e.target.closest && e.target.closest('button'))) legen(); });
  addEventListener('resize', () => { if (S && $('.spiel')) { messe(); tisch(); boden(); } }); Bande.onPause((an) => { pause = an; });
  /** Für die Tests: Einblick von außen. */
  function melde() { window.Probe = { get S() { return S; }, get arbeitet() { return arbeitet; }, get geist() { return geist; }, set geist(g) { geist = g; neuerOrt(); }, buch, feldgroesse: () => f }; }
  document.fonts.load('500 16px Jost').finally(eingang);
})();
