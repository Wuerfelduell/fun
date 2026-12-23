/* Oberfläche: Kopf, Werksbild, Blätter, Fenster. Rechnen tut werk.js, hier wird nur gezeigt und bedient. */
(function () {
'use strict';
const W = Werk, D = Daten, $ = (s) => document.querySelector(s), TAG = 1440;
let S, sicht = null, ort = null, sorte = {}, reiter = { auf: 'anfragen', ein: 'roh' }, plan = null, auftrag = null, drueckt = false, letztes = '', ton = localStorage.getItem('abstich.ton') !== '0', haelt = false;

/* ---------- Schreibweisen ---------- */
const zahl = (x, n = 0) => (+x).toLocaleString('de-AT', { minimumFractionDigits: n, maximumFractionDigits: n }).replace(/\u00a0/g, '.');
const euro = (x) => (Math.abs(x) >= 1e6 ? zahl(x / 1e6, 2) + ' Mio. €' : zahl(x / 1000) + '.000 €').replace('-', '−').replace(/^(−?)0\.000/, '$10');
const uhr = (t) => `${String(Math.floor(t / 60) % 24).padStart(2, '0')}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
const dauer = (m) => { m = Math.max(0, m); const h = Math.round(m / 60); return m < 60 ? `${Math.ceil(m)} min` : h < 48 ? `${h} h` : `${zahl(m / TAG, 1)} Tage`; };
const dauerN = (m) => dauer(m).replace('Tage', 'Tagen');
const wann = (t) => { const d = Math.floor(t / TAG) - Math.floor(S.t / TAG); return (d === 0 ? 'heute' : d === 1 ? 'morgen' : `Tag ${Math.floor(t / TAG) + 1}`) + ' ' + uhr(t); };
const k = (a, w = '', kl = '', aus = false) => `class="knopf ${kl}" data-a="${a}" data-w="${w}"${aus ? ' disabled' : ''}`;
const icon = (d) => `<svg viewBox="0 0 24 24">${d}</svg>`;
const kreuz = icon('<path d="M6 6l12 12M18 6L6 18"/>');

/* ---------- Ton ---------- */
let ac = null;
const pieps = (f, d = .12, g = .05, typ = 'triangle', ab = 0) => { if (!ton) return; try { ac = ac || new AudioContext(); const o = ac.createOscillator(), v = ac.createGain(), t = ac.currentTime + ab; o.type = typ; o.frequency.value = f; v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(v).connect(ac.destination); o.start(t); o.stop(t + d); } catch (e) { /* ohne Ton */ } };
const klang = { alarm() { pieps(620, .22, .07, 'square'); pieps(470, .3, .07, 'square', .24); }, warn: () => pieps(420, .2, .05), gut() { pieps(520, .12); pieps(780, .2, .05, 'triangle', .1); }, info() {}, tipp: () => pieps(260, .04, .03) };

/* ---------- Kopf und Leiste ---------- */
const TEMPO = [[0, '<path d="M6 4h4v16H6zM14 4h4v16h-4z"/>', 'Pause'], [1, '<path d="M7 4l12 8-12 8z"/>', 'normal'], [3, '<path d="M3 5l9 7-9 7zM12 5l9 7-9 7z"/>', 'schnell']];
function kopf() {
  const h = `<div><div class="geld ${S.geld < 0 ? 'minus' : ''}">${euro(S.geld)}</div><small>Tag ${Math.floor(S.t / TAG) + 1}, ${uhr(S.t - S.t % 10)} · Ruf ${Math.round(S.ruf)}</small></div><div class="tempo">${TEMPO.map(([t, i, n]) => `<button data-a="tempo" data-w="${t}" aria-label="${n}" class="${S.tempo === t ? 'an' : ''}"><svg viewBox="0 0 24 24">${i}</svg></button>`).join('')}</div><button class="rund" data-a="menue" aria-label="Menü">${icon('<path d="M4 7h16M4 12h16M4 17h16"/>')}</button>`;
  setze($('#kopf'), h);
}
const NAV = [[null, 'Werk', '<path d="M3 20V10l6 4v-4l6 4V5h5v15z"/>'], ['auf', 'Aufträge', '<path d="M6 3h9l4 4v14H6zM9 11h7M9 15h7"/>'], ['ein', 'Einkauf', '<path d="M3 15h18l-3 5H6zM7 15V9h5v6M12 11h5v4"/>'], ['bahnplan', 'Bahn', '<path d="M5 4h14v11H5zM5 10h14M8 19l-2 2M16 19l2 2"/><circle cx="8.500" cy="16.500" r="1.500"/><circle cx="15.500" cy="16.500" r="1.500"/>'], ['werkstatt', 'Stillstand', '<path d="M14 6a4 4 0 0 0 5 5l-9 9-4-4 9-9M14 6l3-3 4 4-3 3"/>']];
function nav() {
  const n = { auf: S.berichte.filter((b) => b.neu).length + S.auftraege.reduce((a, b) => a + (b.fehlt ? 1 : 0), 0), werkstatt: Object.keys(S.stoer).filter((i) => !S.still[i]).length + Object.values(S.still).filter((s) => s.phase === 'sperren' || s.phase === 'bereit').length };
  setze($('#nav'), NAV.map(([id, t, i]) => `<button data-a="sicht" data-w="${id || ''}" class="${sicht === id ? 'an' : ''}">${icon(i)}${t}${n[id] ? `<span class="zahl">${n[id]}</span>` : ''}</button>`).join(''));
}
function setze(el, h) { if (el._h !== h) { el._h = h; el.innerHTML = h; } }

/* ---------- Blatt einer Anlage ---------- */
const wegHat = (id, p) => id === 'stahlwerk' || id === 'strang' || D.PRODUKT[p].wege.includes(id);
const stufenProd = () => Object.keys(D.PRODUKT).filter((p) => D.PRODUKT[p].stufe <= W.stufe() || S.lose.some((l) => l.prod === p));
const wort = (w) => (w < .35 ? 'wie neu' : w < .65 ? 'gebraucht' : w < .85 ? '<span class="rot">verschlissen</span>' : '<b class="rot">am Ende</b>');
const lebens = (id, t) => (S.ausbau.sensor ? `<div class="balken"><i class="${W.w(id, t) > .8 ? 'voll' : ''}" style="width:${Math.min(100, W.w(id, t) * 100)}%"></i></div>` : '');
const REG_WERTE = { U: ['Überhitzung', '°C', 0], te: ['Stahl nach dem Blasen', '°C', 0] };
const vorgabe = (p, key) => { const s = D.PRODUKT[p].soll.find((x) => x[0] === key); if (!s) return ''; const n = D.WERT[key].nk, [, a, b] = s; return a == null ? 'max. ' + zahl(b, n) : b == null ? 'min. ' + zahl(a, n) : (zahl(a, n) + ' bis ' + zahl(b, n)).replace(/-/g, '−'); };

function regler(id, prod) {
  const a = D.ANLAGE[id], r = W.rezept(id, prod);
  return a.regler.map(([key, name, min, max, st, e], i) => {
    const wahl = a.regler[i].wahl, v = r[key], nk = st < .1 ? 2 : st < 1 ? 1 : 0;
    if (wahl) return `<div class="regler"><span>${name}</span></div><div class="reiter">${wahl.map((w, n) => `<button data-a="regel" data-w="${id}|${prod}|${key}|${n}" class="${v === n ? 'an' : ''}">${w}</button>`).join('')}</div>`;
    return `<div class="regler"><label for="r-${key}">${name}</label><output>${zahl(v, nk)} ${e}</output><div class="zieh"><button data-a="stufe" data-w="${id}|${prod}|${key}|-1" aria-label="weniger">−</button><input id="r-${key}" type="range" min="${min}" max="${max}" step="${st}" value="${v}" data-r="${id}|${prod}|${key}"><button data-a="stufe" data-w="${id}|${prod}|${key}|1" aria-label="mehr">+</button></div></div>`;
  }).join('');
}
function werteTafel(id, prod) {
  const l = W.inArbeit(id), mit = l && l.prod === prod ? l : W.lose(id, 'warten').find((x) => x.prod === prod) || (id === 'strang' && W.lose('stahlwerk', 'fertig').find((x) => x.prod === prod)); const w = W.werte(id, prod, mit || null); let z = '';
  for (const [key, v] of Object.entries(w)) { const n = D.WERT[key] || (REG_WERTE[key] && { name: REG_WERTE[key][0], e: REG_WERTE[key][1], nk: REG_WERTE[key][2] }); if (!n || key === 'zunder') continue; z += `<tr><td>${n.name}</td><td><b>${zahl(v, n.nk).replace('-', '−')}</b> ${n.e}</td><td>${D.WERT[key] ? vorgabe(prod, key) : ''}</td></tr>`; }
  z += `<tr><td>Dauer je Schmelze</td><td>${Math.round(w.zeit)} min</td><td></td></tr>`;
  return `<table><tr><th>${mit ? `Schmelze ${mit.id}` : 'bei dieser Einstellung'}</th><th>Anzeige</th><th>Vorschrift</th></tr>${z}</table>`;
}
function stillKarte(id) {
  const s = S.still[id], a = D.ANLAGE[id]; if (!s) return '';
  let h = `<div class="karte still"><h3>Stillstand</h3>`;
  if (s.phase === 'geplant') h += S.t < s.start ? `<p>Beginnt ${wann(s.start)}: ${s.jobs.map((j) => a.teile[j.teil].name).join(', ')}.</p><button ${k('absagen', id)}>Absagen</button>` : '<p>Die laufende Schmelze wird noch fertig, dann steht die Anlage.</p>';
  if (s.phase === 'sperren') h += `<p>Die Anlage steht. Bevor jemand hineingreift, muss alles gesperrt sein.</p><button ${k('sperren', id, 'voll')}>Freischalten</button>`;
  if (s.phase === 'arbeit' || s.phase === 'bereit') h += s.jobs.map((j) => { const t = a.teile[j.teil], g = t.dauer * 60; return `<div class="job"><span><b>${t.name}</b><small>${D.GEWERK[t.gewerk]}, ${j.st === 'fertig' ? 'fertig' : j.st === 'laeuft' ? 'noch ' + dauer(j.rest) : j.grund === 'teil' ? 'Ersatzteil fehlt' : 'wartet auf einen Trupp'}</small></span>${j.st === 'laeuft' && !j.selbst ? `<button ${k('selbst', id + '|' + j.teil)}>Selbst anpacken</button>` : j.st === 'wartet' && j.grund === 'teil' ? teilKnopf(id, j.teil) : ''}<div class="balken"><i style="width:${j.st === 'fertig' ? 100 : j.st === 'laeuft' ? Math.max(2, 100 - j.rest / g * 100) : 0}%"></i></div></div>`; }).join('');
  if (s.phase === 'bereit') h += `<button ${k('anfahren', id, 'voll')}>Sperren abnehmen und anfahren</button>`;
  if (s.phase === 'probe') h += `<p>Probelauf, noch ${dauer(s.rest)}.</p>`;
  return h + '</div>';
}
function teilKnopf(id, t) { const key = id + '.' + t, u = S.teilWeg.filter((x) => x.key === key).sort((a, b) => a.an - b.an)[0]; return u ? `<small class="rechts">kommt ${wann(u.an)}</small>` : `<button ${k('teil', key)}>Bestellen</button>`; }
function stoerKarte(id) {
  const s = S.stoer[id], a = D.ANLAGE[id]; if (!s) return ''; const aktiv = S.still[id] && S.still[id].phase !== 'geplant';
  return `<div class="karte stoer"><h3>Störung</h3><p>${W.fall(id).klage}</p><div class="mess">${Object.entries(a.mess).map(([m, [n]]) => (s.gem.includes(m) ? `<div><small>${n}</small><b>${W.befund(id, m)}</b><small>sonst ${a.mess[m][1]}</small></div>` : `<button data-a="messen" data-w="${id}|${m}">${n}<small>messen, 8 min</small></button>`)).join('')}</div>${s.falsch.length ? `<p class="rot">Schon getauscht, ohne Erfolg: ${s.falsch.map((f) => a.teile[f].name).join(', ')}.</p>` : ''}${aktiv ? '' : `<p>Was reparierst du?</p>${Object.entries(a.teile).map(([t, x]) => `<div class="reihe"><span>${x.name}<small>${x.dauer} h, ${D.GEWERK[x.gewerk]}, ${S.vorrat[id + '.' + t] ? 'liegt im Lager' : 'kein Ersatzteil da'}</small></span><button ${k('repariere', id + '|' + t)}>Reparieren</button></div>`).join('')}`}</div>`;
}
/** Verlauf der letzten 48 Stunden: i = Spalte in S.kurve, von/bis = Bereich, in dem der Ofen laufen soll */
function kurve(name, i, e, nk, lo, hi, von, bis) {
  const k = S.kurve, y = (v) => 60 - (Math.min(hi, Math.max(lo, v)) - lo) / (hi - lo) * 56, l = k[k.length - 1]; if (k.length < 2) return '';
  return `<div class="kurve"><div class="reihe"><small>${name}</small><b>${zahl(l[i], nk)} ${e}</b></div><svg viewBox="0 0 330 64" role="img" aria-label="${name}, letzte 48 Stunden"><rect x="0" y="${y(bis)}" width="290" height="${y(von) - y(bis)}"/>${[1, 2, 3].map((n) => `<path class="gitter" d="M${290 - n * 72.5} 4V60"/>`).join('')}<path d="${k.map((p, n) => `${n ? 'L' : 'M'}${(290 - (k.length - 1 - n) * 290 / 95).toFixed(1)} ${y(p[i]).toFixed(1)}`).join('')}"/><circle cx="290" cy="${y(l[i])}" r="4"/><text x="298" y="${y(bis) + 4}">${zahl(bis, nk)}</text><text x="298" y="${y(von) + 4}">${zahl(von, nk)}</text></svg></div>`;
}
const EXTRA = {
  kraft() { const e = S.energie, g = e.gestern; return `<div class="karte"><h3>Gas</h3>${vorrat('Gasbehälter, in MWh', S.gas, W.GASPLATZ).replace(' t<', '<').replace('class="voll"', 'class="voll"')}<table><tr><td>Aus Hochofen und Tiegel</td><td><b>${zahl(e.zu || 0)}</b> MW</td></tr><tr><td>Winderhitzer und Öfen brauchen</td><td>${zahl(e.warm || 0)} MW</td></tr><tr><td>An der Fackel</td><td>${zahl(e.fackel || 0)} MW</td></tr></table></div><div class="karte"><h3>Strom</h3><table><tr><td>Kraftwerk liefert</td><td><b>${zahl(e.macht || 0)}</b> MW</td></tr><tr><td>Das Werk braucht</td><td>${zahl(e.braucht || 0)} MW</td></tr><tr><td>Strompreis jetzt</td><td><b>${zahl(W.strompreis())}</b> €/MWh</td></tr></table><p>Teuer ist Strom von 6 bis 10 und von 16 bis 21 Uhr, billig in der Nacht.</p><table><tr><th></th><th>heute</th><th>gestern</th></tr>${[['Erzeugt', 'ein', 'MWh'], ['Gebraucht', 'aus', 'MWh'], ['Erdgas zugekauft', 'erd', 'MWh']].map(([n, x, u]) => `<tr><td>${n}</td><td>${zahl(e[x])} ${u}</td><td>${g ? zahl(g[x]) + ' ' + u : ''}</td></tr>`).join('')}<tr><td>Strom, Erlös oder Kosten</td><td>${euro(e.geld)}</td><td>${g ? euro(g.geld) : ''}</td></tr></table></div>`; },
  eaf() { const l = W.inArbeit('eaf'), p = l ? l.prod : (W.geplant('eaf')[0] || { prod: 's355j2' }).prod, w = W.elektro(p), n = W.geplant('eaf').length; return `<div class="karte"><h3>${l ? `Schmelze ${l.id}, ${D.PRODUKT[p].name}` : 'Wartet auf ' + ({ auftrag: 'einen Auftrag', guss: 'den Strangguss', schrott: 'Schrott', hbi: 'Eisenschwamm' }[S.eafWartet] || 'Arbeit')}</h3><table><tr><td>Kupfer</td><td><b>${zahl(w.CU, 2)}</b> %</td></tr><tr><td>CO₂ je Tonne</td><td><b>${zahl(w.CO2, 2)}</b> t</td></tr><tr><td>Schwefel</td><td>${zahl(w.S, 3)} %</td></tr><tr><td>Strom</td><td>${zahl(w.kwh)} kWh/t</td></tr><tr><td>Dauer</td><td>${Math.round(w.zeit)} min</td></tr></table><p>${n ? `${n} Schmelzen sind für diesen Ofen geplant.` : 'Welcher Auftrag hier geschmolzen wird, stellst du beim laufenden Auftrag ein.'}</p><small>Der Schrott im Lager enthält im Schnitt ${zahl(W.schrottCu(), 2)} % Kupfer. Entschwefelung und Behandlung gelten wie im Rezept des Stahlwerks.</small></div>`; },
  gb() { return `<button ${k('walzen', '', 'gelb', !W.uebernehmbar('gb'))}>Diese Bramme selbst walzen</button>`; },
  hafen() { const s = W.schiff(); return `<div class="karte"><h3>Am Kai</h3>${s ? `<p>${D.ROHSTOFF[s.mat].name}, noch ${zahl(s.t)} t. Der Kranführer schafft rund ${zahl(540 * (S.ausbau.kran ? 2 : 1))} t in der Stunde.</p><button ${k('kran', '', 'voll', W.steht('hafen'))}>Selbst an den Kran</button>` : '<p>Kein Schiff da.</p>'}<small>Donaupegel ${Math.round(S.pegel)} cm, ${W.pegelText()}</small></div>${unterwegs()}`; },
  hochofen() { const b = S.bunker, f = S.pfannen.filter((p) => p.voll && p.ort !== 'zug').length; return `<div class="karte"><h3>Bunker am Ofen</h3>${vorrat('Koks', b.koks, 650)}${vorrat('Sinter', b.sinter, 1800)}${vorrat('Pellets', b.pellets, 1000)}<small>Es läuft Roheisen mit ${zahl(S.ofen.rate * 60)} t in der Stunde nach. Schwefel ${zahl(S.ofen.s || .03, 3)} %.</small>${f ? `<div class="reihe"><span>${f} volle Pfannenwagen warten</span><button ${k('grube')}>Einen in die Grube kippen</button></div>` : ''}</div>${S.kurve.length > 1 ? `<div class="karte"><h3>Letzte 48 Stunden</h3>${kurve('Roheisen', 0, '°C', 0, 1380, 1550, 1450, 1510)}${kurve('Silizium', 1, '%', 2, 0, 1, .3, .7)}${kurve('Druckverlust', 2, 'bar', 2, 1, 1.8, 1, 1.6)}<small>Das helle Band ist der Bereich, in dem der Ofen laufen soll.</small></div>` : ''}`; },
  sinter() { const w = W.sinterWerte(); return `<div class="karte"><h3>Messwerte</h3><table><tr><td>Durchbrandpunkt</td><td><b>${zahl(w.durch)}</b> % der Länge</td></tr><tr><td>Festigkeit</td><td><b>${zahl(w.festigkeit * 80)}</b> % ISO</td></tr><tr><td>Leistung</td><td><b>${zahl(w.menge * 60)}</b> t/h</td></tr><tr><td>Im Bunker</td><td>${zahl(S.bunker.sinter)} von 1.800 t</td></tr></table></div>`; },
  baender: () => '', wasser: () => '',
  stahlwerk() { const pl = W.geplant('ho'); return `<button ${k('blasen', '', 'gelb', !W.uebernehmbar('stahlwerk'))}>Diese Schmelze selbst blasen</button><div class="karte"><h3>Nächste Schmelzen</h3>${pl.length ? `<div class="punkte">${pl.slice(0, 14).map((p) => `<i class="p2">${D.PRODUKT[p.prod].name}</i>`).join('')}</div>` : '<p>Kein Auftrag geplant. Bis dahin wird DD11 auf Vorrat gemacht und billig verkauft.</p>'}</div>`; },
};
const vorrat = (n, v, m) => `<div><div class="reihe"><span>${n}</span><span>${zahl(v)} t</span></div><div class="balken"><i class="${v < m * .15 ? 'voll' : ''}" style="width:${Math.min(100, v / m * 100)}%"></i></div></div>`;
const unterwegs = () => { const l = S.unterwegs.filter((u) => !u.da); return l.length ? `<div class="karte"><h3>Unterwegs</h3><table>${l.sort((a, b) => a.an - b.an).map((u) => `<tr><td>${zahl(u.voll)} t ${D.ROHSTOFF[u.mat].name}</td><td>${S.t > u.an ? 'wartet auf Pegel' : wann(u.an)}</td></tr>`).join('')}</table></div>` : ''; };

function anlage(id) {
  const a = D.ANLAGE[id];
  if (!W.da(id)) { const x = D.AUSBAU[a.kauf]; return `<div class="karte"><h3>Freier Bauplatz</h3><p>Hier kann ein Elektroofen stehen. ${x.text}</p><button ${k('ausbau', a.kauf, 'voll', S.geld < x.preis * 1e6 || x.ab > W.stufe())}>Bauen, ${euro(x.preis * 1e6)}</button>${x.ab > W.stufe() ? `<small>Der Aufsichtsrat stimmt erst nach ${D.STUFEN[x.ab]} guten Schmelzen zu, bisher sind es ${S.gut}.</small>` : ''}</div>`; }
  let h = stoerKarte(id) + stillKarte(id) + (EXTRA[id] ? EXTRA[id]() : '');
  if (id === 'bahn') h += bahnplan();
  if (a.regler.length) {
    if (a.je === 'produkt') {
      let l = stufenProd().filter((p) => wegHat(id, p)); if (!l.length) l = Object.keys(D.PRODUKT).filter((p) => wegHat(id, p)); const akt = W.inArbeit(id); let p = sorte[id]; if (!p || !l.includes(p)) p = akt ? akt.prod : l[0];
      h += `<div class="karte"><h3>Rezept</h3><div class="sorten">${l.map((x) => `<button data-a="sorte" data-w="${id}|${x}" class="${x === p ? 'an' : ''}" style="--f:${D.PRODUKT[x].farbe}">${D.PRODUKT[x].name}</button>`).join('')}</div>${werteTafel(id, p)}${regler(id, p)}${l.length > 1 ? `<button ${k('kopiere', id + '|' + p)}>Einstellungen von einer anderen Sorte übernehmen</button>` : ''}</div>`;
      const wa = W.lose(id, 'warten'), fe = W.lose(id, 'fertig'); if (wa.length || fe.length) h += `<div class="karte"><h3>In der Halle</h3>${wa.length ? `<p>Warten: ${wa.map((x) => `${x.id} ${D.PRODUKT[x.prod].name}`).join(', ')}</p>` : ''}${fe.length ? `<p>Fertig, warten auf Abtransport: ${fe.length} von ${id === 'stahlwerk' ? 2 : W.platz()}</p>` : ''}</div>`;
    } else h += `<div class="karte"><h3>Fahrweise</h3>${regler(id, '')}</div>`;
  }
  h += `<div class="karte"><h3>Zustand</h3>${Object.entries(a.teile).map(([t, x]) => `<div class="job"><span><b>${x.name}</b><small>${wort(W.w(id, t))}, ${S.vorrat[id + '.' + t]} im Lager, ${x.preis}.000 €</small></span>${teilKnopf(id, t)}${lebens(id, t)}</div>`).join('')}${!S.stoer[id] && !S.still[id] ? `<button ${k('planen', id, 'gelb')}>Stillstand planen</button>` : ''}</div>`;
  return h;
}

/* ---------- Aufträge ---------- */
const PHASE = (l) => (l.geprueft ? ['fertig', 'p3'] : l.ort === 'stahlwerk' || l.ort === 'eaf' ? ['Stahl', 'p1'] : l.ort === 'strang' ? ['Guss', 'p1'] : l.ort === 'becken' || l.ort === 'haube' ? ['kühlt', 'p1'] : l.ort === 'blager' ? ['Bramme', 'p1'] : l.ort === 'zug' ? ['Bahn', 'p2'] : [{ bb: 'Breitband', gb: 'Grobblech', kw: 'Kaltwalzen', zn: 'Verzinken', fb: 'Lackieren' }[l.ort], 'p2']);
const kopfAuftrag = (a) => { const p = D.PRODUKT[a.prod]; return `<div class="reihe"><h3><span class="farbe" style="background:${a.farbe ? a.farbe[1] : p.farbe}"></span>${a.n} × ${p.name}</h3><span class="rechts"><b>${euro(p.preis * D.LOS * a.faktor * a.n)}</b></span></div><small>${a.kunde}, ${p.art}${a.farbe ? ' in ' + a.farbe[0] : ''}, ${zahl(a.n * D.LOS)} t${a.gruen ? ', <b class="gut">CO₂-arm bestellt</b>' : ''}</small>`; };
const vorschrift = (p, a) => `<table>${W.soll(p, a).filter(([x]) => !['riss', 'schale', 'zunder'].includes(x)).map(([x]) => `<tr><td>${D.WERT[x].name}</td><td>${x === 'CO2' ? 'max. 0,8' : vorgabe(p, x)} ${D.WERT[x].e}</td></tr>`).join('')}${D.PRODUKT[p].soll.some((x) => ['schale'].includes(x[0])) ? '<tr><td>Bramme kalt geprüft</td><td>ja</td></tr>' : ''}${D.PRODUKT[p].heikel ? '<tr><td>Härtbare Sorte</td><td>rissempfindlich</td></tr>' : ''}</table>`;
const wegText = (p, a) => [a && (a.gruen || a.ofen === 'eaf') ? 'Elektroofen' : 'Stahlwerk', 'Strangguss', ...D.PRODUKT[p].wege.map((w) => D.ANLAGE[w].name)].join(', ');
function auftraege() {
  const neu = S.berichte.filter((b) => b.neu).length;
  let h = `<div class="reiter">${[['anfragen', `Anfragen ${S.angebote.length}`], ['laufend', `Laufend ${S.auftraege.length}`], ['berichte', `Prüfung${neu ? ' ' + neu + ' neu' : ''}`]].map(([x, n]) => `<button data-a="reiter" data-w="auf|${x}" class="${reiter.auf === x ? 'an' : ''}">${n}</button>`).join('')}</div>`;
  if (reiter.auf === 'anfragen') h += (S.angebote.map((a) => `<div class="karte">${kopfAuftrag(a)}<p>${D.PRODUKT[a.prod].wofuer}. Lieferzeit ${zahl(a.tage, 1)} Tage.</p><details><summary>Lieferbedingungen</summary><p>Weg: ${wegText(a.prod, a)}</p><p>${vorschrift(a.prod, a)}</p></details><div class="reihe"><small>gilt noch ${dauer(a.ab - S.t)}</small><button ${k('annehmen', a.id, 'voll')}>Annehmen</button></div></div>`).join('') || '<div class="karte"><p>Gerade fragt niemand an.</p></div>') + `<small>Geplant sind ${S.plan.length} Schmelzen. Das Stahlwerk schafft höchstens so viele, wie der Hochofen Roheisen liefert: rund ${Math.round((S.ofen.rate || 1.6) * TAG / W.EISEN)} am Tag.</small>`;
  if (reiter.auf === 'laufend') h += [...S.auftraege].sort((a, b) => a.bis - b.bis).map((a) => {
    const l = S.lose.filter((x) => x.auf === a.id), offen = S.plan.filter((p) => p.auf === a.id).length, auf = auftrag === a.id, frei = S.lose.filter((x) => !x.auf && W.passt(x, a) && !x.halt && ['strang', 'becken', 'haube', 'blager'].includes(x.ort));
    return `<div class="karte ${S.t > a.bis ? 'stoer' : ''}">${kopfAuftrag(a)}<div class="punkte">${'<i class="p4">weg</i>'.repeat(a.weg)}${l.map((x) => { const [n, c] = PHASE(x); return `<i class="${c}">${n}</i>`; }).join('')}${offen ? `<i>${offen} geplant</i>` : ''}${a.fehlt ? `<i style="background:#f1c3b9;color:#6d1a0d">${a.fehlt} ${a.fehlt === 1 ? 'fehlt' : 'fehlen'}</i>` : ''}</div><div class="reihe"><small class="${S.t > a.bis ? 'rot' : ''}">${S.t > a.bis ? `seit ${dauerN(S.t - a.bis)} überfällig` : `fällig ${wann(a.bis)}, in ${dauerN(a.bis - S.t)}`}</small>${a.fehlt ? `<button ${k('nachplanen', a.id, 'voll')}>Nachplanen</button>` : ''}<button ${k('oeffne', a.id)}>${auf ? 'Zuklappen' : 'Mehr'}</button></div>${auf ? `<p>Weg: ${wegText(a.prod, a)}</p>${vorschrift(a.prod, a)}${S.ausbau.eaf ? a.gruen ? '<p>Läuft über den Elektroofen.</p>' : `<div class="reiter">${[['ho', 'Hochofen und Tiegel'], ['eaf', 'Elektroofen']].map(([o, n]) => `<button data-a="ofen" data-w="${a.id}|${o}" class="${(a.ofen || 'ho') === o ? 'an' : ''}">${n}</button>`).join('')}</div>` : ''}<div class="reihe"><button ${k('vor', a.id, '', !offen)}>Im Stahlwerk vorziehen</button><button ${k('storno', a.id)}>Stornieren</button></div>${(offen || a.fehlt) && frei.length ? `<small>Freie Brammen, die du diesem Auftrag geben kannst:</small>${frei.slice(0, 5).map((x) => `<div class="reihe"><span>Schmelze ${x.id}<small>C ${zahl(x.w.C || .04, 3)} %, S ${zahl(x.w.S || .01, 3)} %</small></span><button ${k('widme', x.id + '|' + a.id)}>Zuordnen</button></div>`).join('')}` : ''}` : ''}</div>`;
  }).join('') || '<div class="karte"><p>Keine laufenden Aufträge.</p></div>';
  if (reiter.auf === 'berichte') h += S.berichte.map((b) => `<div class="karte stoer"><h3>Schmelze ${b.los}, ${D.PRODUKT[b.prod].name}</h3><small>Tag ${Math.floor(b.t / TAG) + 1}, ${uhr(b.t)}. Verkauft wird sie als zweite Wahl zum halben Preis.</small>${b.m.map((m) => `<div><b>${m.k === 'riss' || m.k === 'schale' || m.k === 'zunder' ? D.WERT[m.k].name : `${D.WERT[m.k].name} ${zahl(m.v, D.WERT[m.k].nk).replace('-', '−')} ${D.WERT[m.k].e}, verlangt ${m.k === 'CO2' ? 'max. 0,8' : vorgabe(b.prod, m.k)}`}</b><p>${m.warum}</p></div>`).join('')}</div>`).join('') || '<div class="karte"><p>Alle geprüften Schmelzen waren in Ordnung.</p></div>';
  return h;
}

/* ---------- Einkauf ---------- */
function einkauf() {
  let h = `<div class="reiter">${[['roh', 'Rohstoffe'], ['teile', 'Ersatzteile'], ['aus', 'Ausbau']].map(([x, n]) => `<button data-a="reiter" data-w="ein|${x}" class="${reiter.ein === x ? 'an' : ''}">${n}</button>`).join('')}</div>`;
  if (reiter.ein === 'roh') h += `<small>Donaupegel ${Math.round(S.pegel)} cm, ${W.pegelText()}</small>` + unterwegs() + Object.entries(D.ROHSTOFF).filter(([, r]) => !r.kauf || S.ausbau[r.kauf]).map(([m, r]) => { const v = verbrauch(m), d = S.dispo[m] || {}; return `<div class="karte"><div class="reihe"><h3><span class="farbe" style="background:${r.farbe}"></span>${r.name}</h3><span class="rechts">${zahl(S.lager[m])} t${v > 0 ? `<small>reicht ${dauer(S.lager[m] / v)}</small>` : ''}</span></div><div class="balken"><i class="${v && S.lager[m] / v < 1300 ? 'voll' : ''}" style="width:${Math.min(100, S.lager[m] / r.platz * 100)}%"></i></div>${r.angebote.map((a, i) => { const t = a.bahn || S.pegel >= 250 ? r.menge : r.menge / 2; return `<div class="job"><span><b>${a.von}</b><small>${a.text}. ${a.preis} €/t, etwa ${a.tage} ${a.tage === 1 ? 'Tag' : 'Tage'}</small></span><button ${k('kauf', m + '|' + i)}>${zahl(t)} t<small>${euro(t * a.preis)}</small></button></div>`; }).join('')}${S.ausbau.dispo ? `<div class="job"><span>Einkaufsbüro<small>${d.an ? `bestellt bei ${r.angebote[d.i].von}, sobald Lager und Lieferungen unter ${zahl(d.unter)} t fallen` : 'aus'}</small></span><button ${k('dispo', m)}>Ändern</button></div>` : ''}</div>`; }).join('');
  if (reiter.ein === 'teile') h += Object.entries(D.ANLAGE).filter(([id]) => W.da(id)).map(([id, a]) => `<div class="karte"><h3>${a.name}</h3>${Object.entries(a.teile).map(([t, x]) => { const key = id + '.' + t, u = S.teilWeg.filter((q) => q.key === key); return `<div class="job"><span><b>${x.name}</b><small>${wort(W.w(id, t))}, ${S.vorrat[key]} im Lager${u.length ? `, kommt ${wann(u[0].an)}` : ''}</small></span><button ${k('teil', key)}>${x.preis}.000 €<small>${x.lief} ${x.lief === 1 ? 'Tag' : 'Tage'}</small></button></div>`; }).join('')}</div>`).join('');
  if (reiter.ein === 'aus') h += Object.entries(D.AUSBAU).map(([x, a]) => { const n = S.ausbau[x] || 0; return `<div class="karte"><div class="reihe"><div><h3>${a.name}</h3><small>${a.text}${a.max > 1 ? ` ${n} von ${a.max} gekauft.` : ''}</small></div>${n >= a.max ? '<b class="gut">gekauft</b>' : (a.ab || 0) > W.stufe() ? `<small class="rechts">ab ${D.STUFEN[a.ab]} guten<br>Schmelzen</small>` : `<button ${k('ausbau', x, 'voll', S.geld < a.preis * 1e6)}>${euro(a.preis * 1e6)}</button>`}</div></div>`; }).join('');
  return h;
}
function verbrauch(m) { const r = S.reg.hochofen, e = Math.max(S.ofen.rate, 1), z = r.sinter / 100, h = S.reg.eaf.hbi / 100, eo = W.inArbeit('eaf') || W.geplant('eaf').length ? D.LOS * 1.08 / 75 : 0; return { koks: e * r.koks / 1000, kohle: e * r.kohle / 1000, pellets: e * 1.6 * (1 - z), feinerz: e * 1.6 * z * .92, schrott: e / W.EISEN * D.LOS * .165 + eo * (1 - h), hbi: eo * h }[m]; }

/* ---------- Bahn und Stillstände ---------- */
function bahnplan() {
  return `<div class="karte"><h3>Loks einteilen</h3><p>Jede Lok pendelt auf ihrer Strecke, solange etwas zu fahren ist.</p>${Object.entries(D.LINIE).map(([id, l]) => `<div class="reihe"><span><b>${l.name}</b><small>${l.text}</small></span><span class="rechts">${W.wartend(id)} warten<small>${((n) => `${n} ${n === 1 ? 'Lok' : 'Loks'}`)(S.loks.filter((q) => q.linie === id).length)}</small></span></div>`).join('')}</div>${S.loks.map((q) => `<div class="karte"><div class="reihe"><b>Lok ${q.id}</b><small>${q.rest > 0 ? (q.wechsel ? 'wechselt die Strecke' : q.last.length ? 'fährt beladen' : 'fährt leer zurück') : q.linie ? 'wartet auf Ladung' : 'abgestellt'}</small></div><div class="loks">${Object.entries(D.LINIE).map(([id, l]) => `<button data-a="lok" data-w="${q.id}|${id}" class="${q.linie === id ? 'an' : ''} ${q.wunsch === id ? 'bald' : ''}">${l.name}</button>`).join('')}</div></div>`).join('')}`;
}
function werkstatt() {
  const st = Object.keys(S.stoer), sl = Object.keys(S.still).filter((x) => !S.stoer[x]);
  let h = `<div class="karte"><h3>Trupps</h3>${Object.entries(D.GEWERK).map(([g, n]) => `<div class="reihe"><span>${n}</span><span>${Math.max(0, W.truppFrei(g))} von ${S.trupp[g]} frei</span></div>`).join('')}</div>`;
  h += st.map((x) => `<div class="karte stoer"><div class="reihe"><div><h3>${D.ANLAGE[x].name}</h3><small>Störung seit ${dauerN(S.t - S.stoer[x].seit)}</small></div><button ${k('ort', x, 'warn')}>Hingehen</button></div>${S.still[x] ? stillBalken(x) : ''}</div>`).join('');
  h += sl.map((x) => `<div class="karte still"><div class="reihe"><div><h3>${D.ANLAGE[x].name}</h3><small>${{ geplant: 'geplant, ' + wann(S.still[x].start), sperren: 'wartet auf das Freischalten', arbeit: 'in Arbeit', bereit: 'fertig, kann anfahren', probe: 'Probelauf' }[S.still[x].phase]}</small></div><button ${k('ort', x)}>Hingehen</button></div>${stillBalken(x)}</div>`).join('');
  return h + `<div class="karte"><h3>Rundgang</h3>${Object.entries(D.ANLAGE).filter(([x]) => W.da(x) && !S.still[x] && !S.stoer[x]).map(([x, a]) => `<div class="job"><span><b>${a.name}</b><small>${Object.entries(a.teile).map(([t, y]) => `${y.name} ${wort(W.w(x, t))}`).join(', ')}</small></span><button ${k('planen', x)}>Planen</button></div>`).join('')}</div>`;
}
const stillBalken = (x) => S.still[x].jobs.map((j) => { const t = D.ANLAGE[x].teile[j.teil]; return `<div><small>${t.name}${j.st === 'fertig' ? ', fertig' : j.st === 'laeuft' ? ', noch ' + dauer(j.rest) : ''}</small><div class="balken"><i style="width:${j.st === 'fertig' ? 100 : j.st === 'laeuft' ? 100 - j.rest / (t.dauer * 60) * 100 : 0}%"></i></div></div>`; }).join('');
/** Dauer einer Reihenfolge mit den vorhandenen Trupps */
function schaetze(id, l) { const frei = Object.fromEntries(Object.entries(S.trupp).map(([g, n]) => [g, Array(n).fill(0)])); let ende = 0; for (const t of l) { const x = D.ANLAGE[id].teile[t], f = frei[x.gewerk], i = f.indexOf(Math.min(...f)); f[i] += x.dauer; ende = Math.max(ende, f[i]); } return ende; }

/* ---------- Fenster ---------- */
let mf = null;
function modal(f) { mf = f; const m = $('#modal'); if (!f) { m.hidden = true; m.innerHTML = m._h = ''; return; } m.hidden = false; setze(m, `<div class="fenster">${f()}</div>`); }
const F = {
  start: () => `<h2>Abstich</h2><p>Dir gehört ab heute ein ganzes Hüttenwerk an der Donau. Alles läuft gleichzeitig: Schiffe bringen Koks und Erz, der Hochofen steht nie still, das Stahlwerk braucht Roheisen, die Walzwerke brauchen Brammen.</p><p><b>Produzieren:</b> Tipp eine Anlage im Bild an und stell sie für jede Stahlsorte ein. Ob der Stahl passt, sagt erst die Prüfung.</p><p><b>Logistik:</b> Rohstoffe rechtzeitig bestellen, Bänder und Loks einteilen.</p><p><b>Stillstände:</b> Teile verschleißen. Plan Reparaturen, bevor etwas bricht, und pack selbst mit an.</p><p>Im Menü liegt ein Handbuch, in dem steht, wie alles zusammenhängt.</p><button ${k('los', '', 'voll')}>Schicht übernehmen</button>`,
  menue: () => `<div class="reihe"><h2>Menü</h2><button class="rund" data-a="zu" aria-label="Schließen">${kreuz}</button></div><div class="menue"><button data-a="buch">Handbuch</button><button data-a="ziele">Ziele, ${Object.keys(S.ziele).length} von ${D.ZIELE.length} erreicht</button><button data-a="bilanz">Bilanz</button><button data-a="log">Meldungen</button><button data-a="ton">Ton ${ton ? 'ausschalten' : 'einschalten'}</button><button data-a="voll">Vollbild</button><button data-a="neu">Neues Werk anfangen</button><button data-a="heim">Zurück zur Spielauswahl</button></div>`,
  neu: () => `<h2>Neu anfangen?</h2><p>Dein jetziges Werk wird gelöscht.</p><div class="reihe"><button ${k('zu')}>Behalten</button><button ${k('neuja', '', 'warn')}>Löschen und neu</button></div>`,
  ende: () => `<h2>Die Bank übernimmt</h2><p>3 Millionen Schulden, der Kredit ist gekündigt. Du hast in ${Math.floor(S.t / TAG)} Tagen ${S.gut} gute Schmelzen geliefert, das sind ${zahl(S.gut * D.LOS)} Tonnen Stahl.</p><button ${k('neuja', '', 'voll')}>Neues Werk</button>`,
  buch: () => `<div class="reihe"><h2>Handbuch</h2><button class="rund" data-a="zu" aria-label="Schließen">${kreuz}</button></div>${D.BUCH.map(([t, x]) => `<details><summary>${t}</summary><p>${x}</p></details>`).join('')}<details><summary>Sorten und Vorschriften</summary>${Object.entries(D.PRODUKT).filter(([, p]) => p.stufe <= W.stufe() + 1).map(([i, p]) => `<p><b>${p.name}</b>, ${p.art}. ${p.wofuer}.</p><p>${vorschrift(i)}</p>`).join('')}</details><small>Die Zahlen sind gerundete Richtwerte zum Lernen, keine Werksvorschrift.</small>`,
  ziele: () => `<div class="reihe"><h2>Ziele</h2><button class="rund" data-a="zu" aria-label="Schließen">${kreuz}</button></div><div class="karte">${[...D.ZIELE].sort((a, b) => !!S.ziele[a[0]] - !!S.ziele[b[0]]).map(([x, n, t, g]) => `<div class="job"><span><b>${n}</b><small>${t}${x === 'reihe10' || x === 'reihe40' ? ` Gerade sind es ${S.stat.reihe}.` : x === 'hundert' ? ` Bisher ${S.gut}.` : x === 'sorten' ? ` Bisher ${Object.keys(S.stat.sorten).length}.` : ''}</small></span>${S.ziele[x] ? `<span class="rechts gut"><b>erreicht</b><small>Tag ${Math.floor(S.ziele[x] / TAG) + 1}</small></span>` : `<span class="rechts">${g}.000 €</span>`}</div>`).join('')}</div>`,
  kopie: () => { const [id, p] = plan.kopie; return `<h2>Einstellungen übernehmen</h2><p>${D.ANLAGE[id].name}: Von welcher Sorte soll ${D.PRODUKT[p].name} die Einstellungen bekommen? Die bisherigen werden überschrieben.</p><div class="menue">${stufenProd().filter((x) => x !== p && wegHat(id, x)).map((x) => `<button data-a="kopieja" data-w="${x}">${D.PRODUKT[x].name}<small>${D.ANLAGE[id].regler.map((r) => (r.wahl ? r.wahl[S.rez[id][x][r[0]]] : `${r[1]} ${zahl(S.rez[id][x][r[0]], r[4] < .1 ? 2 : r[4] < 1 ? 1 : 0)}`)).join(', ')}</small></button>`).join('')}</div><button ${k('zu')}>Doch nicht</button>`; },
  bilanz: () => { const n = W.stufe(), z = D.STUFEN[n + 1]; return `<div class="reihe"><h2>Bilanz</h2><button class="rund" data-a="zu" aria-label="Schließen">${kreuz}</button></div><div class="karte"><p>${S.gut} gute Schmelzen geliefert, ${zahl(S.gut * D.LOS)} t.</p>${z ? `<small>Ab ${z} trauen dir neue Kunden schwierigere Sorten zu.</small><div class="balken"><i style="width:${S.gut / z * 100}%"></i></div>` : ''}</div><div class="karte"><table><tr><th>Tag</th><th>Einnahmen</th><th>Ausgaben</th><th>Konto</th></tr><tr><td>heute</td><td>${euro(S.buch.ein)}</td><td>${euro(S.buch.aus)}</td><td>${euro(S.geld)}</td></tr>${[...S.buch.tage].reverse().map((t) => `<tr><td>${t.t}</td><td>${euro(t.ein)}</td><td>${euro(t.aus)}</td><td>${euro(t.geld)}</td></tr>`).join('')}</table></div>`; },
  log: () => `<div class="reihe"><h2>Meldungen</h2><button class="rund" data-a="zu" aria-label="Schließen">${kreuz}</button></div><table>${S.log.map((l) => `<tr><td class="${l.art === 'alarm' ? 'rot' : ''}">${l.text}</td><td>${Math.floor(l.t / TAG) + 1}. ${uhr(l.t)}</td></tr>`).join('') || '<tr><td>Noch nichts passiert.</td></tr>'}</table>`,
  planen: () => { const a = D.ANLAGE[plan.id], d = schaetze(plan.id, plan.l); return `<div class="reihe"><h2>Stillstand ${a.name}</h2><button class="rund" data-a="zu" aria-label="Schließen">${kreuz}</button></div><p>Tipp die Arbeiten in der Reihenfolge an, in der sie drankommen.</p><div class="karte">${Object.entries(a.teile).map(([t, x]) => { const i = plan.l.indexOf(t); return `<button class="haken ${i >= 0 ? 'an' : ''}" data-a="wahl" data-w="${t}"><i>${i >= 0 ? i + 1 : ''}</i><span><b>${x.name}</b><small>${x.dauer} h, ${D.GEWERK[x.gewerk]}, ${wort(W.w(plan.id, t))}, ${S.vorrat[plan.id + '.' + t] ? 'Teil liegt da' : S.teilWeg.some((u) => u.key === plan.id + '.' + t) ? 'Teil ist bestellt' : 'kein Ersatzteil da'}</small></span></button>`; }).join('')}</div><p>Beginn</p><div class="reiter">${[[0, 'sofort'], [4, '4 h'], [8, '8 h'], [16, '16 h'], [32, '32 h']].map(([h, n]) => `<button data-a="beginn" data-w="${h}" class="${plan.h === h ? 'an' : ''}">${n}</button>`).join('')}</div><p>${plan.l.length ? `Die Anlage steht etwa ${d} Stunden, dazu Freischalten und Probelauf.` : 'Noch keine Arbeit gewählt.'}</p><button ${k('planja', '', 'gelb', !plan.l.length)}>Stillstand festlegen</button>`; },
  sperren: () => { const a = D.ANLAGE[plan.id]; return `<h2>Freischalten: ${a.name}</h2><p>Sperr jede Energie, die an dieser Anlage gefährlich werden kann. Was du unnötig abschaltest, fehlt der Nachbaranlage und kostet Zeit.</p><div class="energie">${plan.e.map((e) => `<button data-a="energie" data-w="${e}" class="${plan.l.includes(e) ? 'an' : ''}">${e}<small style="color:inherit">${plan.l.includes(e) ? 'gesperrt' : 'offen'}</small></button>`).join('')}</div><button ${k('sperrja', '', 'voll')}>Schlösser dran, Arbeit freigeben</button>`; },
  gefunden: () => { const g = plan, t = D.ANLAGE[g.id].teile[g.teil]; return `<h2>${g.erst ? 'Gleich richtig erkannt' : 'Gefunden'}: ${t.name}</h2><p>${t.faelle[g.fall || 0].warum}</p><button ${k('zu', '', 'voll')}>Weiter</button>`; },
  dispo: () => { const r = D.ROHSTOFF[plan.m], d = plan.d; return `<h2>Einkaufsbüro: ${r.name}</h2><div class="menue">${r.angebote.map((a, i) => `<button data-a="dlief" data-w="${i}" style="${d.i === i ? 'outline:3px solid var(--petrol)' : ''}">${a.von}<small>${a.text}, ${a.preis} €/t, ${a.tage} Tage</small></button>`).join('')}</div><p>Bestellen, wenn Lager und Lieferungen zusammen unter</p><div class="reiter">${[.6, 1, 1.5, 2].map((f) => Math.round(r.menge * f / 100) * 100).map((v) => `<button data-a="dmenge" data-w="${v}" class="${d.unter === v ? 'an' : ''}">${zahl(v)} t</button>`).join('')}</div><div class="reihe"><button ${k('daus')}>Ausschalten</button><button ${k('dan', '', 'voll')}>Einschalten</button></div>`; },
};

/* ---------- Leitstand unter dem Bild ---------- */
function leitstand() {
  const v = (m) => { const x = verbrauch(m), z = S.lager[m] / x; return `<button data-a="rohst" class="${z < 1300 ? 'knapp' : ''}"><small>${D.ROHSTOFF[m].name}</small>${dauer(z)}</button>`; };
  const a = [...S.auftraege].sort((x, y) => x.bis - y.bis)[0], l = S.log[0];
  setze($('#leitstand'), `<div class="vor">${Object.keys(D.ROHSTOFF).filter((m) => m !== 'hbi' || verbrauch('hbi') > 0).map(v).join('')}</div><button data-a="laufend">${a ? `<small>Nächster Termin, ${wann(a.bis)}</small>${a.kunde}: ${a.weg} von ${a.n} ${D.PRODUKT[a.prod].name} geliefert` : `<small>Aufträge</small>Kein Auftrag angenommen, ${S.angebote.length} Anfragen liegen vor`}</button>${l ? `<button data-a="log"><small>Letzte Meldung, ${uhr(l.t)}</small>${l.text}</button>` : ''}`);
}

/* ---------- Zeichnen des Blatts ---------- */
const TITEL = { auf: 'Aufträge', ein: 'Einkauf', bahnplan: 'Werkbahn', werkstatt: 'Stillstände' };
function blatt(neu) {
  const b = $('#blatt'), i = $('#inhalt'); b.hidden = !sicht; if (!sicht) return;
  const a = sicht === 'anlage' ? D.ANLAGE[ort] : null, zust = a && (S.stoer[ort] ? 'Störung' : S.still[ort] && S.still[ort].phase !== 'geplant' ? 'steht für Arbeiten' : W.laeuft(ort) ? 'läuft' : 'wartet');
  setze($('#blattkopf'), `<h2>${a ? a.name : TITEL[sicht]}${a ? `<small>${zust}</small>` : ''}</h2><button class="rund" data-a="sicht" data-w="" aria-label="Schließen">${kreuz}</button>`);
  $('#schnitt').hidden = !a;
  const auf = [...i.querySelectorAll('details')].map((d) => d.open), y = i.scrollTop, h = a ? anlage(ort) : { auf: auftraege, ein: einkauf, bahnplan, werkstatt }[sicht]();
  const sx = i.querySelector('.sorten') ? i.querySelector('.sorten').scrollLeft : 0;
  if (i._h === h && !neu) return; const fokus = document.activeElement && document.activeElement.id; i._h = h; i.innerHTML = h;
  if (neu) i.scrollTop = 0; else { i.querySelectorAll('details').forEach((d, n) => { d.open = !!auf[n]; }); i.scrollTop = y; if (fokus && i.querySelector('#' + fokus)) i.querySelector('#' + fokus).focus(); } if (i.querySelector('.sorten')) i.querySelector('.sorten').scrollLeft = sx;
}
function alles(neu) { kopf(); nav(); leitstand(); blatt(neu); }
function zeige(s, o = null) { sicht = s; ort = o; $('#meldung').innerHTML = ''; alles(true); passe(); }

/* ---------- Bedienung ---------- */
/** Eine laufende Schmelze selbst fahren: solange steht sie, danach gilt das Ergebnis */
function uebernimm(id, spiel, titel, opt) { const l = W.uebernehmbar(id); if (!l) return; l.halten = true; const o = opt(l); Hand.start(spiel, titel, (q) => { W.uebernimm(l, q == null ? null : o.erg); alles(); }, o); }
const alleEnergien = [...new Set(Object.values(D.ANLAGE).flatMap((a) => a.energie))];
const TU = {
  rohst: () => { reiter.ein = 'roh'; zeige('ein'); }, laufend: () => { reiter.auf = S.auftraege.length ? 'laufend' : 'anfragen'; zeige('auf'); },
  tempo: (w) => { S.tempo = +w; }, sicht: (w) => { sorte = {}; if (sicht === 'auf') S.berichte.forEach((b) => { b.neu = 0; }); zeige(w || null); }, ort: (w) => zeige('anlage', w),
  menue: () => modal(F.menue), buch: () => modal(F.buch), bilanz: () => modal(F.bilanz), log: () => modal(F.log), neu: () => modal(F.neu), zu: () => modal(null), heim: () => { W.sichern(); Bande.home(); },
  ton: () => { ton = !ton; localStorage.setItem('abstich.ton', ton ? 1 : 0); modal(F.menue); }, voll: () => { const e = document.documentElement; (document.fullscreenElement ? document.exitFullscreen() : e.requestFullscreen && e.requestFullscreen()); modal(null); },
  los: () => { modal(null); S.tempo = 1; }, neuja: () => { S = W.neu(); W.sichern(); zeige(null); modal(F.start); },
  reiter: (w) => { const [a, b] = w.split('|'); if (a === 'auf' && reiter.auf === 'berichte') S.berichte.forEach((x) => { x.neu = 0; }); reiter[a] = b; blatt(true); },
  sorte: (w) => { const [a, b] = w.split('|'); sorte[a] = b; },
  regel: (w) => { const [a, p, key, v] = w.split('|'); W.rezept(a, p)[key] = +v; if (p) sorte[a] = p; },
  stufe: (w) => { const [a, p, key, d] = w.split('|'), r = D.ANLAGE[a].regler.find((x) => x[0] === key), z = W.rezept(a, p); z[key] = +Math.min(r[3], Math.max(r[2], z[key] + d * r[4])).toFixed(3); if (p) sorte[a] = p; },
  annehmen: (w) => { W.annehmen(+w); klang.gut(); }, nachplanen: (w) => W.nachplanen(S.auftraege.find((a) => a.id === +w)), vor: (w) => W.vorziehen(S.auftraege.find((a) => a.id === +w)), oeffne: (w) => { auftrag = auftrag === +w ? null : +w; },
  ofen: (w) => { const [i, o] = w.split('|'); S.auftraege.find((a) => a.id === +i).ofen = o; }, ziele: () => modal(F.ziele),
  kopiere: (w) => { plan = { kopie: w.split('|') }; modal(F.kopie); }, kopieja: (w) => { const [id, p] = plan.kopie; Object.assign(S.rez[id][p], S.rez[id][w]); sorte[id] = p; modal(null); klang.gut(); },
  blasen: () => uebernimm('stahlwerk', 'blasen', 'Selbst blasen', (l) => { const r = S.rez.stahlwerk[l.prod], alt = r.o2; r.o2 = 52; const te = W.schmelze(l.prod, l.eisen).te; r.o2 = alt; const c = D.PRODUKT[l.prod].soll.find((x) => x[0] === 'C'); return { te, tm: l.eisen.tm, si: l.eisen.si, sorte: D.PRODUKT[l.prod].name, vakuum: r.beh === 2, cmax: c && r.beh !== 2 ? c[2] : .06 }; }),
  walzen: () => uebernimm('gb', 'walzen', 'Selbst walzen', (l) => { const p = D.PRODUKT[l.prod], s = p.soll.find((x) => x[0] === 'ET'); return { d: p.d, t0: S.rez.gb[l.prod].ofen - 90, et: [s[1], s[2]], sorte: p.name }; }),
  storno: (w) => W.storno(+w), widme: (w) => { const [l, a] = w.split('|').map(Number); W.umwidmen(S.lose.find((x) => x.id === l), S.auftraege.find((x) => x.id === a)); },
  kauf: (w) => { const [m, i] = w.split('|'), f = W.bestelle(m, +i); if (f) melde(f, 'warn'); else klang.gut(); }, teil: (w) => { const [a, t] = w.split('.'); if (S.stoer[a] || (S.still[a] && S.still[a].phase === 'arbeit')) { plan = { key: w }; modal(() => { const x = D.ANLAGE[a].teile[t]; return `<h2>${x.name} bestellen</h2><div class="menue"><button data-a="teilja" data-w="0">Normal, ${x.lief} ${x.lief === 1 ? 'Tag' : 'Tage'}<small>${x.preis}.000 €</small></button><button data-a="teilja" data-w="1">Eilfahrt, etwa 7 Stunden<small>${zahl(x.preis * 2.5)}.000 €</small></button></div><button ${k('zu')}>Doch nicht</button>`; }); } else W.bestelleTeil(w, false); },
  teilja: (w) => { W.bestelleTeil(plan.key, w === '1'); modal(null); }, ausbau: (w) => { if (W.kaufe(w)) klang.gut(); }, grube: () => W.grube(),
  dispo: (w) => { plan = { m: w, d: { i: 0, unter: Math.round(D.ROHSTOFF[w].menge / 100) * 100, ...S.dispo[w] } }; modal(F.dispo); }, dlief: (w) => { plan.d.i = +w; modal(F.dispo); }, dmenge: (w) => { plan.d.unter = +w; modal(F.dispo); }, daus: () => { S.dispo[plan.m] = { ...plan.d, an: false }; modal(null); }, dan: () => { S.dispo[plan.m] = { ...plan.d, an: true }; modal(null); },
  lok: (w) => { const [i, l] = w.split('|'); W.lok(+i, l); },
  messen: (w) => { const [a, m] = w.split('|'); W.messen(a, m); }, repariere: (w) => { const [a, t] = w.split('|'); W.planeStill(a, [t], 0); W.schritt(2); },
  planen: (w) => { plan = { id: w, l: [], h: 0 }; modal(F.planen); }, wahl: (w) => { const i = plan.l.indexOf(w); if (i >= 0) plan.l.splice(i, 1); else plan.l.push(w); modal(F.planen); }, beginn: (w) => { plan.h = +w; modal(F.planen); }, planja: () => { W.planeStill(plan.id, plan.l, plan.h); modal(null); },
  absagen: (w) => W.absagen(w), anfahren: (w) => W.anfahren(w),
  sperren: (w) => { const e = D.ANLAGE[w].energie, x = alleEnergien.filter((q) => !e.includes(q)).sort(() => Math.random() - .5).slice(0, 8 - e.length); plan = { id: w, l: [], e: [...e, ...x].sort((a, b) => a.localeCompare(b)) }; modal(F.sperren); },
  energie: (w) => { const i = plan.l.indexOf(w); if (i >= 0) plan.l.splice(i, 1); else plan.l.push(w); klang.tipp(); modal(F.sperren); },
  sperrja: () => { const e = D.ANLAGE[plan.id].energie, zu = plan.l.filter((x) => !e.includes(x)).length; if (zu) { S.still[plan.id].jobs.forEach((j) => { j.rest += 30 * zu; }); melde(`${zu} Energie unnötig abgeschaltet, das kostet ${zu * 30} Minuten.`, 'warn'); } W.freigeben(plan.id, e.filter((x) => !plan.l.includes(x))); modal(null); },
  selbst: (w) => { const [a, t] = w.split('|'), x = D.ANLAGE[a].teile[t]; Hand.start(x.hand, x.name, (q) => { if (q != null) { W.selbst(a, t, q); klang.gut(); } alles(); }); },
  kran: () => Hand.start('kran', 'Greiferkran', (q) => { if (q != null) { const t = W.selbstEntladen(.35 + .65 * q); melde(`${zahl(t)} t entladen.`, 'gut'); } alles(); }),
};
document.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) { if (e.target.id === 'modal' && mf && ![F.start, F.ende, F.sperren].includes(mf)) { modal(null); } return; } if (!TU[b.dataset.a]) return; if (!['energie'].includes(b.dataset.a)) klang.tipp(); drueckt = false; TU[b.dataset.a](b.dataset.w); alles(); });
document.addEventListener('input', (e) => { const r = e.target.dataset && e.target.dataset.r; if (!r) return; const [a, p, key] = r.split('|'), x = D.ANLAGE[a].regler.find((q) => q[0] === key), v = +e.target.value; W.rezept(a, p)[key] = v; if (p) sorte[a] = p; e.target.closest('.regler').querySelector('output').textContent = `${zahl(v, x[4] < .1 ? 2 : x[4] < 1 ? 1 : 0)} ${x[5]}`; const t = e.target.closest('.karte').querySelector('table'); if (t && p) t.outerHTML = werteTafel(a, p); });
addEventListener('pointerdown', () => { drueckt = true; }, true); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { drueckt = false; }, true); let rollt = 0; $('#inhalt').addEventListener('scroll', () => { rollt = performance.now(); });
$('#werk').addEventListener('click', (e) => { const r = e.currentTarget.getBoundingClientRect(), o = Bild.treffer((e.clientX - r.left) / r.width * Bild.B, (e.clientY - r.top) / r.width * Bild.B); if (o) { klang.tipp(); sorte = {}; zeige('anlage', o); } });
addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (!$('#modal').hidden) { if (![F.start, F.ende].includes(mf)) modal(null); } else if (sicht) zeige(null); } if (e.key === ' ' && e.target === document.body) { S.tempo = S.tempo ? 0 : 1; alles(); } });

function melde(text, art = 'info', o = null) {
  klang[art] && klang[art](); if (art === 'info' && sicht) return; const m = $('#meldung'), b = document.createElement('button'); b.className = art; b.textContent = text; while (m.children.length > 1) m.firstChild.remove();
  b.onclick = () => { b.remove(); if (o && D.ANLAGE[o]) zeige('anlage', o); else if (/Prüfung/.test(text)) { reiter.auf = 'berichte'; zeige('auf'); } }; m.append(b); setTimeout(() => b.remove(), art === 'alarm' ? 7000 : art === 'info' ? 2600 : 4500);
}
W.melde = (t, a, o) => melde(t, a, /^Prüfung/.test(t) ? null : o);

/* ---------- Schleife ---------- */
function passe() { const k0 = $('#karte'); const b = Math.min(k0.clientWidth, 620, innerWidth >= 900 ? Math.max(400, k0.clientHeight / Bild.H * Bild.B) : 9999); if (b && b !== passe.b) { passe.b = b; Bild.passe(b); } }
let vor = 0, ui = 0, sich = 0;
function lauf(z) {
  requestAnimationFrame(lauf); const dt = Math.min(.1, (z - vor) / 1000); if (dt < .028) return; vor = z; if (haelt || document.hidden) return;
  const fenster = !$('#modal').hidden; Bild.pause = fenster;
  if (!fenster && S.tempo && !S.ende) W.schritt(dt * 4 * S.tempo * (Hand.offen ? .25 / S.tempo : 1));
  if (S.ende && mf !== F.ende) modal(F.ende);
  if (S.gefunden && !fenster && !Hand.offen) { plan = S.gefunden; S.gefunden = null; modal(F.gefunden); }
  if (Hand.offen) return;
  if (!sicht || innerWidth >= 900) Bild.zeichne(z); if (sicht === 'anlage') Schnitt.zeichne($('#schnitt'), ort, z);
  if (z - ui > 400) { ui = z; kopf(); nav(); leitstand(); if (!drueckt && z - rollt > 250) blatt(); } if (z - sich > 6000) { sich = z; W.sichern(); }
}
addEventListener('resize', passe); new ResizeObserver(passe).observe($('#karte')); document.addEventListener('visibilitychange', () => { if (document.hidden) W.sichern(); }); addEventListener('pagehide', () => W.sichern());
if (window.Bande) Bande.onPause((p) => { haelt = p; if (p) W.sichern(); });
S = W.laden(); const erst = !S; if (erst) S = W.neu();
Bild.start($('#werk')); passe(); alles(); if (erst) modal(F.start);
(document.fonts ? document.fonts.load('700 12px "Barlow Semi Condensed"') : Promise.resolve()).finally(() => requestAnimationFrame(lauf));
window.Abstich = { zeige, get S() { return S; } };
})();
