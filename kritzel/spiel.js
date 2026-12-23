/* Kritzelkönig: Ablauf, Zeichenfläche und Anzeige. Wörter in woerter.js, Erkennen in auge.js, Figur in koenig.js. */
(() => {
const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)];
const app = $('#app'), blatt = $('#blatt'), W = Woerter, F = Bande.colors, NAME = Bande.names, SCHRIFT = ['#fff', '#fff', '#2430b8', '#fff'], KÖNIG = -1, NIEMAND = -2;
const TEMPO = window.TESTLAUF || 1; // Tests drehen die Uhr schneller
const LAUNEN = [
  // ab: erste Vermutung nach s Sekunden, alle: Abstand, mut: so sicher muss er sein. stufe1: im Spiel allein dauert eine Krone so lang.
  { name: 'Verschlafen', ab: 22, alle: 9, mut: 0.2, stufe1: 8 },
  { name: 'Munter', ab: 15, alle: 7, mut: 0.12, stufe1: 6 },
  { name: 'Gerissen', ab: 9, alle: 5, mut: 0.07, stufe1: 4.5 },
];
const STIFTE = [['#23232e', 'Schwarz'], ['#e23b2e', 'Rot'], ['#2458e6', 'Blau'], ['#13a05c', 'Grün'], ['#a4622b', 'Braun'], ['#ffe14a', 'Leuchtstift', 34]];
const I = {
  zurück: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4c-3 3-6 5-8 8 3 3 5 5 8 8"/></svg>',
  pause: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"><path d="M8 5l-.5 14M16.500 5l.3 14"/></svg>',
  rück: '<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M10 5L4 11l6 6M5 11c8-1 18-1 18 6 0 4-3 6-8 6"/></svg>',
  leer: '<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h20M11 8V4h6v4M7 8l1.500 16h11L21 8M12 13v7M16 13v7"/></svg>',
  ton: (an) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9v6h4l5 4V5L7 9z"/>${an ? '<path d="M16 8.500c2 2 2 5 0 7M19 5.500c4 4 4 9 0 13"/>' : '<path d="M16 9l5.500 6M21.500 9L16 15"/>'}</svg>`,
};
const stiftBild = (c, breit) => `<svg viewBox="0 0 26 44" stroke="#2430b8" stroke-width="2.500" stroke-linejoin="round"><path d="${breit ? 'M7 14l2-9h8l2 9z' : 'M7 14l6-12 6 12z'}" fill="${breit ? c : '#fff'}"/>${breit ? '' : `<path d="M10.500 7L13 2l2.500 5z" fill="${c}"/>`}<path d="M5 14h16v32H5z" fill="${c}"/></svg>`;

const lies = (k, sonst) => { try { return JSON.parse(localStorage.getItem('kritzel.' + k)) ?? sonst; } catch (e) { return sonst; } };
const merk = (k, v) => { try { localStorage.setItem('kritzel.' + k, JSON.stringify(v)); } catch (e) { /* ohne Speicher */ } };
const eins = (l) => l[Math.random() * l.length | 0];
const mische = (l) => { for (let i = l.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [l[i], l[j]] = [l[j], l[i]]; } return l; };
const kronen = (n) => `${n} ${n === 1 ? 'Krone' : 'Kronen'}`;

let S = null, D = null, schritt = 'start', anzahl = Bande.players || lies('anzahl', 2), laune = lies('laune', 1), vorlagen = null, sicher = null, pause = false;
const allein = () => S.n === 1, team = () => S.n === 2;
const zeichner = () => (allein() ? (S.zug % 2 ? KÖNIG : 0) : S.zug % S.n);

/* ---------- Wörter ---------- */
/** Zieht ein Wort, das zuletzt nicht dran war. */
function ziehe(liste, art) {
  const alt = lies('alt.' + art, []), frei = liste.filter((w) => !alt.includes(w)), w = eins(frei.length ? frei : liste);
  merk('alt.' + art, [...alt, w].slice(-Math.floor(liste.length * 0.6)));
  return w;
}
const leichte = () => (allein() && sicher ? sicher.map((i) => W.BEKANNT[i]) : W.BEKANNT);
function neueKarten() { S.karten = allein() ? [ziehe(leichte(), 'b'), ziehe(leichte(), 'b')] : [ziehe(W.BEKANNT, 'b'), ziehe(W.BLIND, 'x')]; }

/* ---------- Bilder malen: Striche {f: Stift, p: [x, y, x, y …]}, Breite des Papiers = 1000 ---------- */
function male(cx, striche, z, dx = 0, dy = 0) {
  cx.lineCap = cx.lineJoin = 'round';
  for (const { f, p } of striche) {
    const [farbe, , breit] = STIFTE[f], x = (i) => p[i] * z + dx, y = (i) => p[i + 1] * z + dy;
    cx.strokeStyle = farbe; cx.lineWidth = Math.max(1.5, (breit || 13) * z); cx.globalCompositeOperation = breit ? 'multiply' : 'source-over';
    cx.beginPath(); cx.moveTo(x(0), y(0));
    if (p.length < 5) cx.lineTo(x(p.length - 2) + 0.01, y(p.length - 2));
    else { for (let i = 2; i < p.length - 2; i += 2) cx.quadraticCurveTo(x(i), y(i), (x(i) + x(i + 2)) / 2, (y(i) + y(i + 2)) / 2); cx.lineTo(x(p.length - 2), y(p.length - 2)); }
    cx.stroke();
  }
  cx.globalCompositeOperation = 'source-over';
}
function maß(c) { const r = c.getBoundingClientRect(), d = Math.min(3, devicePixelRatio || 1); c.width = Math.max(1, r.width * d); c.height = Math.max(1, r.height * d); return c.getContext('2d'); }
/** Fertiges Bild in ein Canvas einpassen. */
function rahme(c, striche) {
  const cx = maß(c); if (!striche.length) return;
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const { p } of striche) for (let i = 0; i < p.length; i += 2) { x0 = Math.min(x0, p[i]); x1 = Math.max(x1, p[i]); y0 = Math.min(y0, p[i + 1]); y1 = Math.max(y1, p[i + 1]); }
  const z = Math.min(c.width * 0.86 / Math.max(80, x1 - x0), c.height * 0.86 / Math.max(80, y1 - y0));
  male(cx, striche, z, (c.width - (x0 + x1) * z) / 2, (c.height - (y0 + y1) * z) / 2);
}
const alsPunkte = (striche) => { const l = []; striche.forEach(({ p }, s) => { for (let i = 0; i < p.length; i += 2) l.push([p[i], p[i + 1], s]); }); return l; };

/* ---------- Seiten ---------- */
function zeig(klasse, html, stil = '') { app.innerHTML = `<div class="seite ${klasse}" style="${stil}">${html}</div>`; }
const farbe = (i) => `--c:${F[i]};--s:${SCHRIFT[i]}`;
const knöpfe = (links) => `<div class="kopf">${links}<button class="rund" data-a="ton" aria-label="Ton">${I.ton(Ton.an)}</button></div>`;
const pauseKnopf = `<button class="rund" data-a="pause" aria-label="Pause">${I.pause}</button>`;

function start() {
  schritt = 'start'; S = null; D = null;
  const alt = lies('stand', null);
  zeig('start', knöpfe(`<button class="rund" data-a="heim" aria-label="Zurück zur Spielauswahl">${I.zurück}</button>`)
    + `<h1>Kritzel&shy;könig</h1><div class="bühne">${Koenig.bild('still')}</div>`
    + (Bande.players ? '' : `<div class="zeile"><span>Wie viele seid ihr?</span><div class="wahl">${[1, 2, 3, 4].map((n) => `<button data-a="anzahl" data-i="${n}" class="${n === anzahl ? 'an' : ''}">${n}</button>`).join('')}</div></div>`)
    + `<div class="zeile"><span>Wie ist der König heute drauf?</span><div class="wahl">${LAUNEN.map((l, i) => `<button data-a="laune" data-i="${i}" class="${i === laune ? 'an' : ''}">${l.name}</button>`).join('')}</div></div>`
    + `<button class="haupt" data-a="los">Losmalen</button><div class="unten">${alt && (!Bande.players || alt.n === anzahl) ? '<button class="link" data-a="weiterspielen">Weiterspielen</button>' : ''}<button class="link" data-a="regeln">So geht’s</button></div>`);
}
function neu() {
  S = { n: anzahl, laune, zug: 0, züge: [0, 8, 8, 9, 8][anzahl], punkte: [0, 0, 0, 0].slice(0, anzahl), könig: 0, bilder: [], karten: null, getauscht: false };
  merk('stand', null); dran();
}
function dran() {
  D = null; if (S.zug >= S.züge) return ende();
  if (!S.karten && zeichner() !== KÖNIG) neueKarten();
  merk('stand', S);
  if (allein()) return zeichner() === KÖNIG ? königMalt() : wahl();
  schritt = 'gib'; const z = zeichner();
  zeig('gib', `<div class="kopf">${pauseKnopf}<span>Bild ${S.zug + 1} von ${S.züge}</span></div><div class="luft"></div><h1>${NAME[z]} zeichnet</h1><p>Gib ${NAME[z]} das Handy. Alle anderen schauen weg.</p><div class="luft"></div>${S.zug ? stand() : ''}<button class="haupt" data-a="bin">Ich bin ${NAME[z]}</button>`, farbe(z));
}
function stand(plus = {}) {
  const z = (c, name, n, k) => `<div style="--c:${c}">${k === 'k' ? Koenig.krone : '<i></i>'}<span>${name}</span><span>${plus[k] ? `<span class="plus">+${plus[k]}</span>` : ''}</span><b>${n}</b></div>`;
  const leute = team() ? [z(`linear-gradient(90deg,${F[0]} 50%,${F[1]} 50%)`, 'Ihr zwei', S.punkte[0], 0)] : S.punkte.map((p, i) => z(F[i], allein() ? 'Du' : NAME[i], p, i));
  return `<div class="stand">${leute.join('')}${z('', 'Der König', S.könig, 'k')}</div>`;
}
function wahl() {
  schritt = 'wahl'; const [a, b] = S.karten.map(W.nackt), k = (w, i, bild, text) => `<button class="karte" data-a="nimm" data-i="${i}">${bild}<span><b lang="de">${w}</b>${text}</span></button>`;
  zeig('', `<div class="kopf">${pauseKnopf}<span>${allein() ? `Bild ${S.zug + 1} von ${S.züge}` : `Nur ${NAME[zeichner()]} schaut her`}</span></div><h1>Was zeichnest du?</h1><div class="karten">`
    + (allein() ? k(a, 0, '', '') + k(b, 1, '', '') : k(a, 0, Koenig.bild('redet'), 'Das kennt der König. Er kann es euch wegschnappen.') + k(b, 1, Koenig.bild('grantig'), 'Davon hat er keine Ahnung. Dafür ist es kniffliger.'))
    + `</div><div class="luft"></div>${allein() ? '<p class="mitte">Der König muss dein Bild erkennen. Je schneller, desto mehr Kronen für dich.</p>' : ''}${S.getauscht ? '' : '<div class="unten"><button class="link" data-a="tausch">Andere Wörter</button></div>'}`);
  if (allein()) $$('.karte').forEach((e) => { e.style.gridTemplateColumns = '1fr'; });
}

/* ---------- Zeichnen ---------- */
function tisch(unten) {
  zeig('tisch', `<div class="oben">${pauseKnopf}<div class="kopfbild"></div><div class="blase" aria-live="polite"></div></div>`
    + `<div class="pott">${[0, 1, 2, 3, 4].map(() => `<span><i></i>${Koenig.krone}</span>`).join('')}</div><div class="blattpapier"><canvas></canvas></div>${unten}`);
  D.c = $('.blattpapier canvas'); D.cx = maß(D.c); D.z = D.c.width / 1000;
}
function zeichnen(i) {
  const l = LAUNEN[S.laune], wort = S.karten[i];
  schritt = 'bereit';
  D = { art: 'mensch', wort, bekannt: W.BEKANNT.includes(wort), striche: [], f: 0, t: 0, stufe: allein() ? l.stufe1 : 15, nächste: allein() ? 3 : l.ab, alle: allein() ? 2.6 : l.alle, mut: allein() ? 0.08 : l.mut, gesagt: new Set(), neu: true };
  tisch(`<div class="stifte">${STIFTE.map(([c, n, b], j) => `<button class="farbe ${j ? '' : 'an'}" data-a="stift" data-i="${j}" aria-label="${n}">${stiftBild(c, b)}</button>`).join('')}<button class="werk" data-a="rück" aria-label="Letzten Strich weg">${I.rück}</button><button class="werk" data-a="leer" aria-label="Alles weg">${I.leer}</button></div>`
    + (allein() ? '' : `<div class="treffer">${S.punkte.map((_, j) => (j === zeichner() ? '' : `<button data-a="treffer" data-i="${j}" style="${farbe(j)}">${NAME[j]}<small>hat’s erraten</small></button>`)).join('')}</div>`));
  sprich('still', allein() ? 'Na, dann zeig einmal!' : 'Ich rate mit. Zieht euch warm an!', false); werkzeug();
  if (allein()) return ab();
  $('.blattpapier').insertAdjacentHTML('beforeend', `<div class="hinweis"><h2>Handy in die Mitte!</h2><p>Alle schauen her und rufen, was sie sehen. ${team() ? 'Stimmt es, tippst du unten.' : 'Unten tippst du an, wer es erraten hat.'} Buchstaben und Zahlen sind verboten.</p><button class="haupt" data-a="ab">Los!</button></div>`);
}
function ab() { const h = $('.hinweis'); if (h) h.remove(); schritt = 'malen'; Ton.start(); }
function werkzeug() { $$('.werk').forEach((b) => { b.disabled = !D.striche.length; }); }
function sprich(launig, text, laut = true) {
  const k = $('.kopfbild'), b = $('.blase'); if (!k) return;
  if (D.miene !== launig) { k.innerHTML = Koenig.bild(D.miene = launig); }
  b.textContent = text; b.classList.remove('neu'); void b.offsetWidth; b.classList.add('neu'); if (laut) Ton.sag(text);
}
const pot = () => Math.max(1, 5 - Math.floor(D.t / D.stufe));

/** Was der König gerade für am wahrscheinlichsten hält und noch nicht gesagt hat. */
function vermutung() {
  const p = Auge.sehen(alsPunkte(D.striche)); if (!p) return null;
  let b = -1; for (let i = 0; i < p.length; i++) if (!D.gesagt.has(i) && (b < 0 || p[i] > p[b])) b = i;
  return p[b] >= D.mut ? b : null;
}
const RATLOS = ['Was soll denn das werden?', 'Ich seh nur Gekritzel.', 'Das könnte mein Hofhund besser.', 'Hm. Da fehlt noch was.', 'Halt ich das Bild verkehrt?', 'Kunst ist das keine.', 'Meine Augen …'];
function königRät(dt) {
  if (D.fertig) { D.fertig -= dt; if (D.fertig <= 0) ergebnis(allein() ? 0 : KÖNIG); return; }
  if (D.räuspert) {
    D.räuspert -= dt; if (D.räuspert > 0) return;
    D.räuspert = 0; D.nächste = D.t + D.alle;
    const i = vermutung(); if (i === null) return sprich('still', eins(RATLOS));
    D.gesagt.add(i); const w = W.BEKANNT[i];
    if (w === D.wort) { sprich('jubelt', W.doch(w)); D.fertig = 1.3; D.pot = pot(); loslassen(); if (!allein()) $$('.treffer button').forEach((b) => { b.disabled = true; }); } else sprich('redet', W.frage(w));
    return;
  }
  if (D.t >= D.nächste) {
    if (alsPunkte(D.striche).length < 6) { D.nächste = D.t + 2; return; }
    D.räuspert = allein() ? 0.5 : 1.4; Ton.hm(); sprich('denkt', 'Hmmm …', false);
  }
}
function königMalt() {
  const nr = Object.keys(vorlagen || {}); if (!nr.length) { S.zug++; return dran(); }
  const wort = ziehe(nr.map((i) => W.BEKANNT[i]), 'k'), i = W.BEKANNT.indexOf(wort), l = LAUNEN[S.laune];
  D = { art: 'könig', wort, bekannt: true, striche: [], t: 0, stufe: l.stufe1, neu: true };
  schritt = 'bereit';
  // Ablenker: was dem Bild am ähnlichsten sieht, dazu ein paar andere
  const roh = eins(vorlagen[i]), p = Auge.sehen(alsPunkte(roh.map((q) => ({ p: q }))));
  const nah = p ? [...p.keys()].filter((j) => j !== i).sort((a, b) => p[b] - p[a]).slice(0, 4) : [], rest = mische(W.BEKANNT.map((_, j) => j).filter((j) => j !== i && !nah.includes(j))).slice(0, 8 - nah.length);
  tisch(`<div class="worte">${mische([i, ...nah, ...rest]).map((j) => `<button data-a="tippe" data-i="${j}" lang="de">${W.nackt(W.BEKANNT[j])}</button>`).join('')}</div>`);
  const h = D.c.height / D.c.width * 1000, g = Math.min(1000, h) * 0.84 / 255; let mx = 0, my = 0; for (const q of roh) for (let k = 0; k < q.length; k += 2) { mx = Math.max(mx, q[k]); my = Math.max(my, q[k + 1]); }
  D.plan = roh.map((q) => q.map((v, k) => v * g + (k % 2 ? (h - my * g) / 2 : (1000 - mx * g) / 2)));
  D.lang = D.plan.map((q) => { let s = 30; for (let k = 2; k < q.length; k += 2) s += Math.hypot(q[k] - q[k - 2], q[k + 1] - q[k - 1]); return s; });
  sprich('denkt', 'Jetzt zeichne ich. Was ist das?', false);
  $('.blattpapier').insertAdjacentHTML('beforeend', `<div class="hinweis"><h2>Jetzt zeichnet der König</h2><p>Tipp unten das richtige Wort an, sobald du es erkennst. Jeder Irrtum schenkt ihm eine Krone.</p><button class="haupt" data-a="ab">Los!</button></div>`);
}
/** Zeigt so viel vom Plan, wie nach t Sekunden gezeichnet ist; nach drei Vierteln der Zeit ist das Bild fertig. */
function planZeigen() {
  const ganz = D.lang.reduce((a, b) => a + b, 0); let rest = ganz * Math.min(1, D.t / (D.stufe * 3.4)); D.striche = [];
  D.plan.forEach((q, s) => {
    if (rest <= 0) return; const p = [q[0], q[1]]; let weg = rest - 30; rest -= D.lang[s];
    for (let k = 2; k < q.length && weg > 0; k += 2) { const d = Math.hypot(q[k] - q[k - 2], q[k + 1] - q[k - 1]) || 1, a = Math.min(1, weg / d); p.push(q[k - 2] + (q[k] - q[k - 2]) * a, q[k - 1] + (q[k + 1] - q[k - 1]) * a); weg -= d; }
    D.striche.push({ f: 2, p });
  });
  D.neu = true; Ton.stift(rest < 0 ? 0.5 : 0);
}
function tippe(i, knopf) {
  if (schritt !== 'malen' || D.fertig) return;
  if (W.BEKANNT[i] === D.wort) { D.pot = pot(); return ergebnis(0); }
  knopf.disabled = true; S.könig++; D.irrtum = (D.irrtum || 0) + 1; Ton.falsch(); sprich('jubelt', eins(['Falsch! Krone für mich.', 'Haha, nein!', 'Schau genauer hin!']));
}

/* ---------- Uhr ---------- */
let vorher = 0;
function takt(jetzt) {
  const dt = Math.min(0.1, (jetzt - vorher) / 1000) / TEMPO; vorher = jetzt; requestAnimationFrame(takt);
  if (!D || !D.c) return;
  if (schritt === 'malen' && !pause) {
    const alt = pot(), vorSek = Math.floor(D.t); if (!D.fertig) D.t += dt;
    if (D.art === 'mensch') königRät(dt); else planZeigen();
    if (schritt !== 'malen') return;
    if (pot() < alt) Ton.runter();
    if (!D.fertig && D.t > D.stufe * 5 - 5 && Math.floor(D.t) > vorSek) Ton.tick();
    $$('.pott span').forEach((e, i) => { const r = Math.max(0, Math.min(1, 5 - i - D.t / D.stufe)); e.firstChild.style.transform = `scaleX(${r})`; e.classList.toggle('weg', !r); });
    if (!D.fertig && !D.räuspert && D.t >= D.stufe * 5) return ergebnis(NIEMAND);
  }
  if (D.neu) {
    D.neu = false; D.cx.clearRect(0, 0, D.c.width, D.c.height); male(D.cx, D.striche, D.z);
    const q = D.striche[D.striche.length - 1], k = $('.kopfbild');
    if (q && k) { k.style.setProperty('--px', `${(q.p[q.p.length - 2] / 1000 - 0.35) * 9}px`); k.style.setProperty('--py', '4px'); }
  }
}
let finger = null;
function loslassen() { finger = null; Ton.stift(0); if (D && D.art === 'mensch') werkzeug(); }
app.addEventListener('pointerdown', (e) => {
  if (!D || e.target !== D.c || D.art !== 'mensch' || schritt !== 'malen' || D.fertig || finger !== null) return;
  e.preventDefault(); finger = e.pointerId; try { D.c.setPointerCapture(finger); } catch (x) { /* ohne geht es auch */ }
  const r = D.c.getBoundingClientRect(); D.r = r; D.striche.push({ f: D.f, p: [(e.clientX - r.left) / r.width * 1000, (e.clientY - r.top) / r.width * 1000] }); D.neu = true;
});
app.addEventListener('pointermove', (e) => {
  if (e.pointerId !== finger || !D || !D.r) return;
  const p = D.striche[D.striche.length - 1].p, l = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
  for (const q of l.length ? l : [e]) {
    const x = Math.round((q.clientX - D.r.left) / D.r.width * 10000) / 10, y = Math.round((q.clientY - D.r.top) / D.r.width * 10000) / 10, d = Math.hypot(x - p[p.length - 2], y - p[p.length - 1]);
    if (d > 5) { p.push(x, y); D.neu = true; Ton.stift(Math.min(1, d / 60)); }
  }
});
for (const n of ['pointerup', 'pointercancel']) app.addEventListener(n, (e) => { if (e.pointerId === finger) loslassen(); });
addEventListener('resize', () => { if (D && D.c && D.c.isConnected) { D.cx = maß(D.c); D.z = D.c.width / 1000; D.neu = true; } $$('canvas[data-b]').forEach((c) => rahme(c, S.bilder[c.dataset.b].striche)); });

/* ---------- Ergebnis ---------- */
/** Verteilt die Kronen für ein Bild. wer: Spieler, KÖNIG oder NIEMAND. mal = -1 nimmt sie wieder weg. */
function verteile(b, mal = 1) {
  const plus = {}, gib = (k, n) => { plus[k] = n; if (k === 'k') S.könig += n * mal; else S.punkte[k] += n * mal; };
  if (b.wer === NIEMAND) gib('k', allein() ? 3 : 2);
  else if (b.wer === KÖNIG) gib('k', b.pot);
  else if (S.n <= 2) gib(0, b.pot);
  else { gib(b.wer, b.pot); gib(b.von, b.pot); }
  return plus;
}
function ergebnis(wer) {
  loslassen(); Ton.still();
  const b = { wort: D.wort, von: zeichner(), wer, pot: D.pot || pot(), striche: D.striche.map(({ f, p }) => ({ f, p: p.map(Math.round) })) };
  if (D.plan) b.striche = D.plan.map((p) => ({ f: 2, p: p.map(Math.round) }));
  S.bilder.push(b); const plus = verteile(b); S.zug++; S.karten = null; S.getauscht = false; merk('stand', S);
  if (wer >= 0) Ton.richtig(); else if (wer === KÖNIG) Ton.könig(); else Ton.aus();
  zeigErgebnis(plus);
}
function zeigErgebnis(plus) {
  schritt = 'ergebnis'; D = null; const b = S.bilder[S.bilder.length - 1], K = b.von === KÖNIG;
  const text = b.wer === NIEMAND ? (allein() ? (K ? 'Nicht erkannt. Der König nimmt sich 3 Kronen.' : 'Der König hat’s nicht erkannt und nimmt sich 3 Kronen.') : 'Niemand hat’s erraten. Der König lacht und nimmt sich 2 Kronen.')
    : b.wer === KÖNIG ? `Der König war schneller. ${kronen(b.pot)} für ihn.`
      : allein() ? (K ? `Richtig! ${kronen(b.pot)} für dich.` : `Der König hat’s erkannt. ${kronen(b.pot)} für dich.`)
        : team() ? `${NAME[b.wer]} hat’s erraten. ${kronen(b.pot)} für euch.` : `${NAME[b.wer]} hat’s erraten. Je ${kronen(b.pot)} für ${NAME[b.wer]} und ${NAME[b.von]}.`;
  zeig('erg', `<div class="kopf">${pauseKnopf}${allein() ? '' : '<button class="link" data-a="stimmt">Stimmt nicht?</button>'}</div><h1 class="lösung" lang="de"><span class="mark">${W.nackt(b.wort)}</span></h1><p class="wer">${text}</p>`
    + `<div class="schau"><div><canvas data-b="${S.bilder.length - 1}"></canvas></div>${Koenig.bild(b.wer < 0 ? 'jubelt' : allein() && !K ? 'still' : 'grantig')}</div>${stand(plus)}<button class="haupt" data-a="weiter">${S.zug >= S.züge ? 'Zur Krönung' : 'Weiter'}</button>`);
  rahme($('canvas'), b.striche);
}
function korrigiere(wer) { const b = S.bilder[S.bilder.length - 1]; verteile(b, -1); b.wer = wer; const plus = verteile(b); merk('stand', S); zu(); zeigErgebnis(plus); }

function ende() {
  schritt = 'ende'; D = null; merk('stand', null);
  const beste = Math.max(...S.punkte), sieger = S.punkte.map((p, i) => (p === beste ? i : -1)).filter((i) => i >= 0), gewonnen = beste > S.könig;
  if (gewonnen && !S.gemeldet) { sieger.forEach((i) => Bande.win(i)); S.gemeldet = true; }
  const titel = !gewonnen ? 'Der König bleibt auf dem Thron' : allein() ? 'Du bist Kritzelkönig!' : team() ? 'Ihr zwei habt den König gestürzt!' : sieger.length > 1 ? `${sieger.map((i) => NAME[i]).join(' und ')} teilen sich die Krone!` : `${NAME[sieger[0]]} ist Kritzelkönig!`;
  if (gewonnen) Ton.richtig(); else Ton.könig();
  const wer = (b) => (b.wer === NIEMAND ? 'Nicht erraten' : b.wer === KÖNIG ? 'Vom König erraten' : allein() ? (b.von === KÖNIG ? 'Von dir erkannt' : 'Vom König erkannt') : `Von ${NAME[b.wer]} erraten`);
  zeig('ende', `${Koenig.bild(gewonnen ? 'grantig' : 'jubelt', { oben: !gewonnen })}<h1>${titel}</h1>${stand()}<h2>Eure Bilder</h2><div class="galerie">${S.bilder.map((b, i) => `<figure style="--c:${b.von < 0 ? 'var(--kuli)' : F[b.von]}"><canvas data-b="${i}"></canvas><figcaption><b lang="de">${W.nackt(b.wort)}</b>${wer(b)}</figcaption></figure>`).join('')}</div><div class="fest"><button class="haupt" data-a="los">Noch einmal</button><button class="zweit" data-a="heim">Anderes Spiel</button></div>`.replace('Eure Bilder', allein() ? 'Die Bilder' : 'Eure Bilder'));
  $$('canvas[data-b]').forEach((c) => rahme(c, S.bilder[c.dataset.b].striche));
}

/* ---------- Blätter: Regeln, Pause, Punkte ändern ---------- */
function auf(html) { blatt.innerHTML = `<div role="dialog">${html}</div>`; blatt.hidden = false; pause = true; loslassen(); Ton.still(); }
function zu() { blatt.hidden = true; pause = false; }
function regeln() {
  const n = S ? S.n : anzahl;
  auf(`<h2>So geht’s</h2><ol>${n === 1 ? `
    <li>Du und der König zeichnet abwechselnd, jeder viermal.</li>
    <li><b>Zeichnest du,</b> muss er es erkennen. Er redet mit, während du malst.</li>
    <li><b>Zeichnet er,</b> tippst du auf das richtige Wort. Jeder Irrtum schenkt ihm eine Krone.</li>
    <li>Oben laufen fünf Kronen ab. Was übrig ist, bekommst du. Ist alles weg, nimmt er sich 3.</li>` : `
    <li>Einer zeichnet ein geheimes Wort, die anderen rufen, was sie sehen. Dann kommt der Nächste dran.</li>
    <li><b>Der König rät mit.</b> Erkennt er das Bild zuerst, gehören die Kronen ihm.</li>
    <li>Farben sieht er nicht, nur Striche. Und ein Wort von zweien kennt er nie. Nutzt das aus.</li>
    <li>Oben laufen fünf Kronen ab. ${n === 2 ? 'Was beim Erraten übrig ist, bekommt ihr zwei gemeinsam.' : 'Was beim Erraten übrig ist, bekommen Zeichner und Rater, jeder für sich.'} Errät es niemand, nimmt sich der König 2.</li>
    <li>Buchstaben, Zahlen und Reden sind für den Zeichner verboten.</li>`}</ol>
    <p class="klein">Der König hat an Bildern aus <a href="https://github.com/googlecreativelab/quickdraw-dataset" target="_blank" rel="noopener">„Quick, Draw!“</a> von Google gelernt (CC BY 4.0). Deine Bilder bleiben am Handy.</p><button class="haupt" data-a="zu">Alles klar</button>`);
}
function pausieren() {
  if (!blatt.hidden || !S || schritt === 'ende') return;
  const mal = schritt === 'malen' && !D.fertig;
  auf(`<h2>Pause</h2><button class="haupt" data-a="zu">Weiter</button>${mal && D.art === 'mensch' ? `<button class="zweit" data-a="wort">${allein() ? 'Wort vergessen?' : `Wort vergessen? Nur ${NAME[zeichner()]} schaut!`}</button>` : ''}${mal ? '<button class="zweit" data-a="aufgeben">Bild aufgeben</button>' : ''}<button class="zweit" data-a="regeln">So geht’s</button><button class="zweit" data-a="ton">${Ton.an ? 'Ton ausschalten' : 'Ton einschalten'}</button><button class="zweit" data-a="heim">Zur Spielauswahl</button>`);
}
const TUN = {
  heim: () => Bande.home(), zu, regeln, pause: pausieren, los, bin: wahl, ab,
  anzahl: (i) => { anzahl = i; merk('anzahl', i); start(); }, laune: (i) => { laune = i; merk('laune', i); start(); },
  weiterspielen: () => { S = lies('stand', null); if (S) dran(); else start(); },
  ton: () => { Ton.schalten(); if (blatt.hidden) $$('[data-a=ton]').forEach((b) => { b.innerHTML = I.ton(Ton.an); }); else { zu(); pausieren(); } },
  tausch: () => { S.getauscht = true; neueKarten(); merk('stand', S); wahl(); },
  nimm: zeichnen, weiter: dran,
  stift: (i) => { D.f = i; $$('.farbe').forEach((b, j) => b.classList.toggle('an', j === i)); },
  rück: () => { if (D.fertig) return; loslassen(); D.striche.pop(); D.neu = true; werkzeug(); }, leer: () => { if (D.fertig) return; loslassen(); D.striche = []; D.neu = true; werkzeug(); },
  treffer: (i) => { if (schritt === 'malen' && !D.fertig) ergebnis(i); }, tippe,
  wort: (_, b) => { b.textContent = W.nackt(D.wort); }, aufgeben: () => { zu(); ergebnis(NIEMAND); },
  stimmt: () => { const b = S.bilder[S.bilder.length - 1]; auf(`<h2>Wer hat’s wirklich zuerst erraten?</h2><div class="treffer">${S.punkte.map((_, i) => (i === b.von ? '' : `<button data-a="korrigiere" data-i="${i}" style="${farbe(i)}">${NAME[i]}</button>`)).join('')}${W.BEKANNT.includes(b.wort) ? `<button class="neutral" data-a="korrigiere" data-i="${KÖNIG}">Der König</button>` : ''}<button class="neutral" data-a="korrigiere" data-i="${NIEMAND}">Niemand</button></div><button class="link" data-a="zu">Passt schon</button>`); },
  korrigiere, neuladen: () => location.reload(),
};
document.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const a = b.dataset.a; Ton.start(); if (!['treffer', 'tippe', 'heim'].includes(a)) Ton.tipp(); TUN[a](Number(b.dataset.i), b); });
document.addEventListener('contextmenu', (e) => e.preventDefault());
document.addEventListener('visibilitychange', () => { if (document.hidden) { Ton.still(); if (schritt === 'malen') pausieren(); } });
Bande.onPause((an) => { if (an) { loslassen(); Ton.still(); } pause = an || !blatt.hidden; });

// Allein geht es nicht ohne sein Auge und seine Vorlagen; mit anderen spielt man zur Not ohne ihn.
const geladen = Promise.all([
fetch('netz.bin').then((r) => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then((b) => Auge.laden(b)).catch(() => {}),
fetch('vorlagen.json').then((r) => r.json()).then((j) => { vorlagen = j.bilder; sicher = j.sicher; }).catch(() => {})]);
async function los() {
  if (anzahl > 1) return neu();
  const k = $('.haupt'); if (!Auge.da || !vorlagen) { k.disabled = true; k.textContent = 'Der König kommt gleich …'; await geladen; }
  if (Auge.da && vorlagen) neu(); else { k.disabled = false; k.textContent = 'Kein Empfang. Noch einmal versuchen'; k.dataset.a = 'neuladen'; }
}
start(); requestAnimationFrame(takt);
window.Kritzel = { get s() { return S; }, get d() { return D; }, get schritt() { return schritt; }, get vorlagen() { return vorlagen; } };
})();
