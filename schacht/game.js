/* Schicht im Schacht: Ablauf und Oberfläche. Die Regeln stehen in regeln.js, die Bilder in bild.js. */
(() => {
  const R = window.Regeln, B = window.Bild, $ = (s) => document.querySelector(s), app = $('#app'), blatt = $('#blatt');
  const FARBE = Bande.colors, AUF = ['#fff', '#fff', '#17130a', '#17130a', '#17130a', '#17130a'], ZU = ['', 'allein', 'zu zweit', 'zu dritt', 'zu viert', 'zu fünft', 'zu sechst'];
  const warte = (ms) => new Promise((f) => setTimeout(f, ms * (window.TEMPO || 1))), esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const lies = (k, d) => { try { return JSON.parse(localStorage.getItem('schacht.' + k)) || d; } catch (e) { return d; } };
  const merk = (k, v) => { try { v === null ? localStorage.removeItem('schacht.' + k) : localStorage.setItem('schacht.' + k, JSON.stringify(v)); } catch (e) { /* dann eben ohne Speicher */ } };
  const buch = Object.assign({ stufe: 'frueh', leute: 3, crew: [0, 1, 2, 3, 4, 5], namen: {}, tote: [], zahl: 0, schichten: 0, heim: 0, kennt: [], ton: true }, lies('buch', {})), sichern = () => merk('buch', buch);
  Ton.setze(buch.ton);
  let leute = Bande.players || buch.leute, S = null, zeigS = null, feld = null, vorher = null, griff = null, laeuft = false, droht = {}, stand = 0, bild = 0;
  const strich = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="square">${d}</svg>`;
  const Z = { heim: strich('<path d="M14 5l-7 7 7 7M8 12h12"/>'), an: strich('<path d="M4 9v6h4l5 4V5L8 9zM17 9q2 3 0 6"/>'), aus: strich('<path d="M4 9v6h4l5 4V5L8 9zM17 9l5 6M22 9l-5 6"/>'), regeln: strich('<path d="M9 9q0-4 3-4t3 3.500q0 2-3 4v2M12 18v.5"/>'), buch: strich('<path d="M12 3v18M7 8h10"/>') };
  const lampe = (r) => `<svg viewBox="0 0 28 28"><g transform="rotate(${[0, 90, 180, 270][r]} 14 14)"><path d="M14 20L5 3h18z" fill="currentColor" opacity=".45"/><path d="M14 6l5 6h-3v6h-4v-6H9z" fill="currentColor"/><circle cx="14" cy="22" r="4" fill="currentColor"/></g></svg>`;
  const lampeAus = '<svg viewBox="0 0 28 28"><circle cx="14" cy="14" r="6" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M5 23L23 5" stroke="currentColor" stroke-width="2.4"/></svg>';
  const name = (id) => buch.namen[R.LEUTE[id].id] || R.LEUTE[id].name, bilder = {}, einzeln = (a) => `<img alt="" src="${bilder[a] || (bilder[a] = B.einzeln(a))}">`;
  const kopf = (l) => B.kopf(R.LEUTE[l.id].id, FARBE[l.sitz], l.tot ? 'tot' : l.hp < 2 ? 'wund' : '');
  const TOD = { bleich: 'von einem Bleichen geholt', hetz: 'vom Hetzer eingeholt', blind: 'von einem Blinden gehört', alter: 'dem Alten begegnet', wasser: 'ertrunken', dynamit: 'in die eigene Sprengung geraten' };
  const todes = (t) => (t.von ? `von ${esc(t.von)} geholt, der schon tot war` : TOD[t.art] || 'verschollen');

  /* ---------- Übertage ---------- */
  function titel() {
    S = zeigS = null; stand++; zu(); Ton.grollen(false); cancelAnimationFrame(bild); const n = R.figuren(leute), lauf = lies('lauf', null); document.title = 'Schicht im Schacht';
    app.innerHTML = `<div class="titel"><div><header><button class="eck" data-t="heim" aria-label="Zurück zur Spielauswahl">${Z.heim}</button><span><button class="eck" data-t="tote" aria-label="Totenbuch">${Z.buch}</button><button class="eck" data-t="ton" aria-label="Ton ${buch.ton ? 'aus' : 'an'}">${buch.ton ? Z.an : Z.aus}</button><button class="eck" data-t="regeln" aria-label="Regeln">${Z.regeln}</button></span></header>
      <h1>Schicht <em>im Schacht</em></h1><p class="vor">1911. Ganz unten haben sie etwas angebohrt. Oben haben sie den Schacht zugemauert. Ihr seid dazwischen.</p>
      ${lauf ? `<button class="gross" data-t="weiter">Weiter auf Sohle ${lauf.von - lauf.sohle}, ${ZU[lauf.menschen]}</button>` : ''}
      ${Bande.players ? '' : `<h2>Wie viele fahren ein?</h2><div class="zahl">${[1, 2, 3, 4, 5, 6].map((k) => `<button data-t="leute" data-k="${k}" aria-pressed="${k === leute}">${k}</button>`).join('')}</div>`}
      <h2>Der Trupp</h2><div class="trupp n${n}">${buch.crew.slice(0, n).map((id, i) => `<button data-t="figur" data-k="${i}" style="--c:${FARBE[i % leute]}">${B.kopf(R.LEUTE[id].id, FARBE[i % leute])}<b>${esc(name(id))}</b><small>${R.LEUTE[id].beruf}</small></button>`).join('')}</div>
      <p class="hin">${leute === 1 ? 'Allein führst du drei. ' : leute === 2 ? 'Zu zweit führt jeder zwei, abwechselnd. ' : ''}Antippen: Fähigkeit, Name, andere Figur.</p>
      <h2>Welche Schicht?</h2><div class="stufen">${Object.entries(R.STUFEN).map(([k, s]) => `<button data-t="stufe" data-k="${k}" aria-pressed="${k === buch.stufe}"><b>${s.name}</b><small>${s.text}</small></button>`).join('')}</div>
      <button class="${lauf ? 'still' : 'gross'}" data-t="los">${lauf ? 'Neue Schicht (die alte ist dann verloren)' : 'Einfahren'}</button>
      <p class="hin bilanz">${buch.schichten ? `Eingefahren: ${buch.schichten} Schichten. Heimgekommen: ${buch.heim}. Unten geblieben: ${buch.zahl}.` : 'Dieses Spiel ist hart. Die meisten kommen nicht heim.'}</p></div></div>`;
  }

  /* ---------- Blätter ---------- */
  let nachher = null;
  function zeig(html, art = '', f = null) { blatt.innerHTML = `<div class="${art}">${html}</div>`; blatt.className = art === 'ende' || art === 'rast' ? 'finster' : ''; blatt.hidden = false; blatt.scrollTop = 0; nachher = f; }
  function zu() { blatt.hidden = true; const f = nachher; nachher = null; if (f) f(); }
  const punkt = (b, t) => `<div class="punkt">${b}<p>${t}</p></div>`;
  function regeln() {
    zeig(`<h2>So überlebt man</h2><p><b>Was im Licht steht, rührt sich nicht. Was im Dunkeln steht, kommt näher.</b></p>
      <p>Reihum macht jeder seinen Zug: bis zu drei Schritte gehen, einen Handgriff tun, die Lampe in eine Richtung drehen. Wenn alle dran waren, kommt das Dunkel, und alles Unbeleuchtete bewegt sich.</p>
      <p>Ein Lichtkegel reicht geradeaus bis zum Fels. Er endet am Ersten, der drinsteht, ob Freund oder nicht. Wer dahinter steht, steht im Schatten.</p>
      <p>Rot umrandet ist, wer gebissen wird, wenn es jetzt dunkel würde. Ihr seht alles vorher, also redet miteinander.</p>
      <p>Der erste Biss verletzt: ein Schritt weniger pro Zug. Der zweite tötet. Tote stehen nach zwei Runden wieder auf, nicht als Freunde. Wer tot ist, zieht trotzdem weiter: Er hält jede Runde ein Ding um einen Schritt auf.</p>
      <p>Mit der Hacke könnt ihr Dinger neben euch erschlagen. Bleiche und Blinde brauchen zwei Hiebe, der Alte vier.</p>
      <p>Lampen fressen jede Runde 1 Öl. Ab einer gewissen Runde steigt das Wasser, eine Reihe pro Runde. Wer drinsteht, ertrinkt.</p>
      <p>Hinaus geht es über den Ausgang am oberen Rand. Mal ist er offen, mal kommt erst der Korb, mal liegt Schutt davor. Ganz oben wartet die Mauer.</p>
      <h2>Was hier wohnt</h2>${Object.entries(R.DINGER).map(([k, d]) => punkt(einzeln(k), `<b>${d.name}</b>${d.text}`)).join('')}
      <h2>Was herumliegt</h2>${punkt(einzeln('oel'), '<b>Öl</b>Füllt die Lampe dessen, der drübergeht.')}${Object.entries(R.DINGE).map(([k, d]) => punkt(einzeln(k), `<b>${d.name}</b>${d.text}`)).join('')}<p>Jeder kann nur ein Ding tragen.</p><button class="gross" data-t="zu">Verstanden</button>`);
  }
  function totenbuch() {
    zeig(`<h2>Das Totenbuch</h2>${buch.tote.length ? `<p>${buch.zahl === 1 ? 'Einer ist' : buch.zahl + ' sind'} unten geblieben. Die Letzten:</p><ul class="grab">${buch.tote.map((t) => `<li><b>${esc(t.name)}</b>, Sohle ${t.sohle}<br>${todes(t)}, ${t.am}</li>`).join('')}</ul>` : '<p>Noch steht niemand darin.</p>'}<button class="gross" data-t="zu">Zuklappen</button>`);
  }
  function figur(i) {
    const id = buch.crew[i], l = R.LEUTE[id];
    zeig(`${B.kopf(l.id, FARBE[i % leute]).replace('<svg', '<svg class="held"')}<h2>${l.beruf}</h2><p><b>${l.tat}</b>, einmal pro Sohle. ${l.text}</p><label>Wie heißt die Figur? Tragt ruhig eure Namen ein.<input maxlength="8" value="${esc(name(id))}" autocomplete="off" spellcheck="false" data-id="${l.id}"></label><button class="still" data-t="tausch" data-k="${i}">Andere Figur</button><button class="gross" data-t="zu">Passt</button>`, '', () => titel());
  }
  const nameMerken = () => { const e = blatt.querySelector('input'); if (!e) return; const v = e.value.trim().slice(0, 8), l = R.LEUTE.find((x) => x.id === e.dataset.id); if (v && v !== l.name) buch.namen[l.id] = v; else delete buch.namen[l.id]; sichern(); };

  /* ---------- Untertage ---------- */
  function neu() { zu(); S = R.neu(leute, buch.crew, { stufe: buch.stufe, namen: buch.namen }); buch.schichten++; sichern(); merk('lauf', S); betrete(true); }
  const wer = () => S.leute[S.dran];
  function betrete(frisch) {
    stand++; laeuft = false; griff = null; zeigS = S; vorher = R.kopie(S); document.title = `Sohle ${S.von - S.sohle}`;
    app.innerHTML = `<div class="spiel n${S.leute.length}"><div class="oben"></div><div class="leute"></div><div class="feld"><canvas></canvas><div class="ruf"></div></div><div class="sagt" aria-live="polite"></div><div class="pult"></div></div>`;
    feld = new B.Feld($('canvas')); $('canvas').addEventListener('click', tippe); passe(); waechter.disconnect(); waechter.observe($('.feld')); cancelAnimationFrame(bild); let letzt = 0;
    const lauf = (t) => { bild = requestAnimationFrame(lauf); if (document.hidden || t - letzt < 28 || !zeigS) return; letzt = t; male(t); }; bild = requestAnimationFrame(lauf);
    Ton.wecke(); setTimeout(() => S && Ton.grollen(true), 300);
    if (S.ende) return S.ende === 'sohle' ? rast(!!S.rastId) : schluss(); zeichne(); if (frisch) einfahrt(); else sagWer();
  }
  function passe() { const f = $('.feld'); if (!f || !feld) return; const r = f.getBoundingClientRect(); feld.groesse(Math.max(30, Math.floor(Math.min(r.width / R.B, r.height / R.H)))); }
  const waechter = new ResizeObserver(passe);
  let sicht = {};
  function male(t) { feld.male(zeigS, { farben: FARBE, ...sicht }, t); }
  const ZIEL = { leiter: 'Die Leiter ist frei. Alle hinauf.', korb: 'Der Förderkorb kommt nach Runde 6. Haltet bis dahin durch.', schutt: 'Vor der Leiter liegt Schutt. Er muss mit der Hacke weg.', mauer: 'Der letzte Ausgang ist zugemauert. Hackt euch durch.' };
  function einfahrt() {
    const arten = [...new Set(S.dinger.map((d) => d.art).concat(S.loecher.length ? S.topf.filter((x) => x !== 'alter') : []))], frisch = arten.filter((a) => !buch.kennt.includes(a)), erst = !buch.kennt.length; buch.kennt.push(...frisch); sichern();
    zeig(`<h2>${S.sohle === S.von - 1 ? 'Letzte Sohle' : `Sohle ${S.von - S.sohle}`}</h2>${erst ? '<p><b>Was im Licht steht, rührt sich nicht. Was im Dunkeln steht, kommt näher.</b></p><p>Jeder geht, tut einen Handgriff und dreht seine Lampe. Danach kommt das Dunkel. Wer rot umrandet ist, wird dann gebissen. Sprecht euch ab.</p>' : ''}<p>${ZIEL[S.ziel.art]}${S.ziel.schutt ? ` ${S.ziel.schutt} Hiebe.` : ''} Ab Runde ${R.STUFEN[S.stufe].wasser} steigt das Wasser.</p>${frisch.map((a) => punkt(einzeln(a), `<b>${R.DINGER[a].name}</b>${R.DINGER[a].text}`)).join('')}${S.starr ? '<p>Das Pferd hat euch zwei ruhige Runden erkauft.</p>' : ''}<button class="gross" data-t="zu">Lampen an</button>`, '', () => { if (S) sagWer(); });
  }
  function rufe(t, rot) { const e = $('.ruf'); if (!e) return; e.textContent = t; e.className = 'ruf'; void e.offsetWidth; e.className = `ruf zeig ${rot ? 'rot' : ''}`; }
  const sagWer = () => rufe(wer().tot ? `${wer().name}, tot` : wer().name);
  function pruefe() {
    /* Was geschieht, wenn es jetzt dunkel wird? */
    const v = R.vorschau(S), wo = {}, pfad = {}, lin = []; droht = {}; S.dinger.forEach((d) => { wo[d.nr] = d.p; pfad[d.nr] = [d.p]; });
    for (const e of v.ev) { if (e.t === 'kriech') pfad[e.nr].push(e.p); else if (e.t === 'biss') { droht[e.i] = e.tot ? 'stirbt' : 'wird gebissen'; lin.push({ farbe: '#ff4a38', pfad: [...pfad[e.nr], e.p], p: e.p }); } else if (e.t === 'sauf') lin.push({ farbe: '#c9e86a', pfad: [...pfad[e.nr], e.p], p: e.p }); else if (e.t === 'splitter') { droht[e.i] = e.tot ? 'stirbt' : 'wird verletzt'; lin.push({ farbe: '#ff8a2c', pfad: [], p: e.p }); } else if (e.t === 'ertrunken') { droht[e.i] = 'ertrinkt'; lin.push({ farbe: '#7fc6cf', pfad: [], p: e.p }); } }
    return lin;
  }
  const GRIFF = { hacken: 'Schutt hacken', hieb: 'Zu\u00adschlagen', fackel: 'Fackel werfen', dynamit: 'Dynamit werfen', verband: 'Verband', abstellen: 'Lampe abstellen', aufheben: 'Lampe nehmen' };
  function zeichne(text) {
    const l = wer(), g = R.griffe(S), lin = laeuft ? [] : pruefe(), T = R.STUFEN[S.stufe], bis = T.wasser - S.runde;
    if (S.ziel.art === 'mauer') GRIFF.hacken = 'Mauer hacken'; else GRIFF.hacken = 'Schutt hacken';
    sicht = laeuft ? {} : { dran: l.tot ? -1 : S.dran, farbe: FARBE[l.sitz], wege: griff || l.tot ? null : R.wege(S, S.dran), ziele: griff ? griff.ziele : l.tot ? S.dinger.map((d) => d.p) : null, drohung: lin };
    kopfzeile(S, bis); const p = $('.pult'); p.className = `pult ${laeuft ? 'warte' : ''} ${l.tot ? 'tot' : ''}`; p.style.setProperty('--c', FARBE[l.sitz]); p.style.setProperty('--auf', AUF[l.sitz]);
    const geaendert = JSON.stringify([S.leute, S.dinger, S.lichter, S.fels, S.bomben, S.ziel]) !== JSON.stringify([vorher.leute, vorher.dinger, vorher.lichter, vorher.fels, vorher.bomben, vorher.ziel]);
    const unten = `<div><button data-t="zurueck" ${geaendert ? '' : 'disabled'}>Zurück</button><button class="fertig" data-t="fertig">${l.tot ? 'Weiter' : 'Zug beenden'}</button></div>`;
    p.innerHTML = l.tot ? `<div><span class="leer">${esc(l.name)} ist tot und noch da. Tipp ein Ding an: Es kommt heute einen Schritt weniger weit.</span></div>${unten}` : `<div>${[3, 0, 2, 1].map((r) => `<button data-t="licht" data-k="${r}" aria-pressed="${l.an && l.oel > 0 && (l.rund || l.dir === r)}" ${l.oel > 0 ? '' : 'disabled'} aria-label="Nach ${['oben', 'rechts', 'unten', 'links'][r]} leuchten">${lampe(r)}</button>`).join('')}<button data-t="licht" data-k="-1" aria-pressed="${!l.an || l.oel <= 0}" aria-label="Lampe aus">${lampeAus}</button></div>
      <div>${g.length ? g.map((x) => `<button data-t="griff" data-k="${x.art}" aria-pressed="${!!griff && griff.art === x.art}">${x.art === 'tat' ? R.LEUTE[l.id].tat : GRIFF[x.art]}</button>`).join('') : `<span class="leer">${l.hand ? 'Handgriff getan. Jetzt noch leuchten.' : 'Gerade kein Handgriff möglich.'}</span>`}</div>${unten}`;
    const e = $('.sagt'), n = Object.keys(droht), warn = n.map((i) => `${S.leute[i].name} ${droht[i]}`).join(', '); e.className = `sagt ${!text && n.length && !laeuft ? 'rot' : ''}`; e.textContent = text || (laeuft ? '' : warn || (griff ? 'Wohin? Tipp ein markiertes Feld an.' : l.tot ? 'Niemand würde jetzt gebissen.' : l.rest > 0 ? `Noch ${l.rest} ${l.rest === 1 ? 'Schritt' : 'Schritte'}. Niemand würde gebissen.` : 'Niemand würde jetzt gebissen.'));
  }
  function kopfzeile(Q, bis) {
    $('.oben').innerHTML = `<button class="eck" data-t="raus" aria-label="Pause">${Z.heim}</button><p><b>Sohle ${Q.von - Q.sohle}, Runde ${Q.runde}</b>${Q.ziel.schutt > 0 ? `noch ${Q.ziel.schutt} Hiebe bis zum Ausgang` : Q.runde <= Q.ziel.ab ? 'der Korb ist unterwegs' : 'der Ausgang ist frei'}</p><p class="flut">Wasser<b>${bis > 0 ? `in ${bis}` : 'steigt'}</b></p><button class="eck" data-t="regeln" aria-label="Regeln">${Z.regeln}</button>`;
    $('.leute').innerHTML = Q.leute.map((l, i) => `<div style="--c:${FARBE[l.sitz]}" class="${!laeuft && i === Q.dran ? 'dran' : ''} ${!laeuft && droht[i] ? 'droht' : ''} ${l.raus || l.tot ? 'weg' : ''}">${kopf(l)}<span><b>${esc(l.name)}</b>${l.tot ? 'tot' : l.raus ? 'oben' : `<i class="${l.oel ? '' : 'leer'}">${l.oel} Öl</i>`}</span></div>`).join('');
  }
  function tippe(e) {
    if (laeuft || !S || !blatt.hidden) return; const r = e.currentTarget.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / feld.css), y = Math.floor((e.clientY - r.top) / feld.css), p = x + y * R.B; if (x < 0 || x >= R.B || y < 0 || y >= R.H) return;
    const l = wer(), d = S.dinger.find((q) => q.p === p);
    if (griff) { if (griff.ziele.includes(p)) return tuGriff(griff.art, p); griff = null; return zeichne(); }
    if (l.tot) { if (d) { S = R.kopie(vorher); zeigS = S; R.halte(S, d.nr); Ton.spiel('halte'); zeichne(`${d.name || R.DINGER[d.art].name} kommt einen Schritt weniger weit.`); } return; }
    if (d) return zeichne(`${d.name ? d.name + ' ist jetzt ein ' : ''}${R.DINGER[d.art].name}: ${{ bleich: '2 Schritte, Licht hält ihn', hetz: '4 Schritte, Licht hält ihn', blind: '3 Schritte, geht aufs Lauteste', motte: 'säuft brennende Lampen leer', alter: '2 Schritte, braucht zwei Lampen' }[d.art]}`);
    const ev = R.geh(S, p); if (ev) { Ton.spiel('geh'); const n = ev.find((q) => q.t === 'nimm'); if (n) setTimeout(() => Ton.spiel('nimm'), 260); if (l.raus) { Ton.spiel('raus'); return zeichne(`${l.name} steigt hinauf, wenn du den Zug beendest.`); } return zeichne(n ? (n.was === 'oel' ? `${l.name} füllt Öl nach.` : `${l.name} nimmt: ${R.DINGE[n.was].name}`) : ''); }
    const k = S.kisten[p]; if (k) return zeichne(k === 'oel' ? 'Eine Kanne Lampenöl.' : `${R.DINGE[k].name}${l.item && p !== l.p ? '. Man trägt nur ein Ding.' : ''}`);
    if (S.loecher.some((o) => o.p === p)) return zeichne('Ein Loch. Bei 1 kriecht etwas heraus, außer es leuchtet wer hinein.');
    if (p === S.ziel.p) return zeichne(ZIEL[S.ziel.art]);
  }
  function tuGriff(art, p) {
    const ev = R.griff(S, art, p); griff = null; if (!ev) return zeichne(); const l = wer(), id = R.LEUTE[l.id].id, ort = ev[0].p;
    if (art === 'hieb') { Ton.spiel('hieb'); feld.spritz(p, '#5a1a14', 20, ev.some((e) => e.t === 'weg')); } else if (art === 'hacken') { Ton.spiel('hacken'); feld.spritz(S.ziel.p, '#8b979a', 14); } else if (art === 'fackel') Ton.spiel('feuer'); else if (art === 'verband' || id === 'sani') Ton.spiel(art === 'tat' || art === 'verband' ? 'heil' : 'lampe');
    else if (art === 'tat') { if (id === 'hauer') { Ton.spiel('hacken'); feld.spritz(ort, '#8b979a', 22); } else if (id === 'ruf') Ton.spiel('ruf'); else Ton.spiel('lampe'); } else Ton.spiel('lampe');
    const t = { hacken: S.ziel.schutt ? `Noch ${S.ziel.schutt}.` : 'Der Weg ist frei!', abstellen: 'Die Lampe bleibt stehen und leuchtet, bis sie leer ist.', dynamit: 'Es knallt, bevor es dunkel wird.' }[art] || (art === 'tat' ? { spreng: 'Es knallt, bevor es dunkel wird.', bub: 'Drei Schritte mehr.', ruf: 'Diese Runde wollen sie alle zu dir.' }[id] : ''); pruefe(); zeichne(Object.keys(droht).length ? '' : t);
  }

  /* ---------- Zugende und das Dunkel ---------- */
  async function fertig() {
    if (laeuft) return; laeuft = true; griff = null; const jetzt = stand, vor = R.kopie(S), ev = R.fertig(S); merk('lauf', S.ende ? { ...S } : S);
    if (ev.some((e) => e.t === 'dunkel')) { zeigS = vor; zeichneStill(vor); await dunkel(vor, ev, jetzt); if (jetzt !== stand) return; }
    zeigS = S; laeuft = false; vorher = R.kopie(S); if (S.ende) return ende(); zeichne(); sagWer(); if (Object.keys(droht).length) Ton.spiel('puls');
  }
  function zeichneStill(Q) { sicht = {}; droht = {}; kopfzeile(Q, R.STUFEN[Q.stufe].wasser - Q.runde); $('.pult').classList.add('warte'); $('.sagt').className = 'sagt'; $('.sagt').textContent = ''; }
  const sag = (t, rot) => { const e = $('.sagt'); if (e) { e.textContent = t; e.className = `sagt ${rot ? 'rot' : ''}`; } };
  async function dunkel(Q, ev, jetzt) {
    const ding = (nr) => Q.dinger.find((d) => d.nr === nr), beben = () => { const f = $('.feld'); f.classList.remove('beben'); void f.offsetWidth; f.classList.add('beben'); };
    for (const e of ev) {
      if (jetzt !== stand) return;
      if (e.t === 'dunkel') { rufe('Das Dunkel kommt'); Ton.spiel('dunkel'); await warte(850); }
      else if (e.t === 'kriech') { const d = ding(e.nr); if (d) d.p = e.p; Ton.spiel('kriech'); await warte(170); }
      else if (e.t === 'biss' || e.t === 'splitter') { const l = Q.leute[e.i]; l.hp = e.tot ? 0 : 1; Ton.spiel('biss'); feld.spritz(e.p, '#c22a1f', 30, true); beben(); sag(`${l.name} ${e.tot ? 'ist tot.' : e.t === 'biss' ? 'ist gebissen worden.' : 'hat Splitter abbekommen.'}`, true); await warte(500); if (e.tot) await stirb(Q, e); }
      else if (e.t === 'ertrunken') { feld.spritz(e.p, '#7fc6cf', 24); sag(`${Q.leute[e.i].name} ertrinkt.`, true); await stirb(Q, e); }
      else if (e.t === 'knall') { Ton.spiel('knall'); feld.blitz = 1; beben(); for (const q of e.wo) { feld.spritz(q, '#f08a2c', 12); if (q !== Q.ziel.p) Q.fels[q] = false; } Q.bomben = []; Q.loecher = Q.loecher.filter((x) => !e.wo.includes(x.p)); await warte(600); }
      else if (e.t === 'weg') { const d = ding(e.nr); if (d) feld.spritz(d.p, e.wasser ? '#7fc6cf' : '#5a1a14', 18, !e.wasser); Q.dinger = Q.dinger.filter((x) => x.nr !== e.nr); await warte(80); }
      else if (e.t === 'sauf') { const l = Q.leute.find((m) => R.da(m) && m.p === e.p); if (l && !e.fackel) { l.oel = 0; l.an = false; } if (!e.fackel) Q.lichter = Q.lichter.filter((x) => x.p !== e.p); Q.dinger = Q.dinger.filter((x) => x.nr !== e.nr); Ton.spiel('sauf'); feld.spritz(e.p, '#c9e86a', 26); sag(e.fackel ? 'Die Motte verbrennt in der Fackel.' : l ? `Die Motte hat ${l.name} das Öl ausgesoffen.` : 'Die Motte hat die Lampe leer gesoffen.', !e.fackel); await warte(550); }
      else if (e.t === 'aus') { const l = Q.leute[e.i]; l.oel = 0; l.an = false; Ton.spiel('aus'); sag(`${l.name}: Die Lampe ist leer.`, true); await warte(450); }
      else if (e.t === 'aufstehen') { Q.leichen = Q.leichen.filter((x) => x.p !== e.p); Q.dinger.push({ nr: e.nr, art: 'bleich', p: e.p, name: e.name }); Ton.spiel('schluepf'); rufe(`${e.name} steht auf`, true); await warte(1000); }
      else if (e.t === 'schluepf') { const n = S.dinger.find((d) => d.nr === e.nr); Q.dinger.push(n ? { ...n } : { nr: e.nr, art: 'bleich', p: e.p }); Ton.spiel('schluepf'); feld.spritz(e.p, '#2f383c', 16); await warte(400); }
      else if (e.t === 'starr') { sag('Sie fressen noch am Pferd.'); await warte(700); }
      else if (e.t === 'flut') { Q.flut = e.y; Ton.spiel('flut'); await warte(420); }
      else if (e.t === 'korb') { rufe('Der Korb ist da'); Ton.spiel('raus'); await warte(900); }
    }
    await warte(200);
  }
  async function stirb(Q, e) { const l = Q.leute[e.i]; l.tot = true; if (e.t !== 'ertrunken') { Q.leichen.push({ p: e.p, name: l.name }); if (l.oel > 0) Q.lichter.push({ p: e.p, dir: l.dir, oel: l.oel }); } kopfzeile(Q, R.STUFEN[Q.stufe].wasser - Q.runde); Ton.spiel('tot'); rufe(`${l.name} ist tot`, true); if (navigator.vibrate) navigator.vibrate(200); await warte(1250); }

  /* ---------- Zwischen den Sohlen und am Schluss ---------- */
  function ende() { if (S.ende === 'sohle') return rast(false); schluss(); }
  function rast(wieder) {
    const e = wieder ? R.RAST.find((r) => r.id === S.rastId) : R.rast(S); merk('lauf', S); const tot = S.leute.filter((l) => l.tot);
    zeig(`<h2>${e.titel}</h2><p>${S.von - S.sohle - 1 === 1 ? 'Über euch liegt nur noch eine Sohle.' : `Noch ${S.von - S.sohle - 1} Sohlen über euch.`}${tot.length ? ` ${esc(tot.map((l) => l.name).join(', '))} ${tot.length > 1 ? 'fehlen' : 'fehlt'}.` : ''}</p><p>${e.text}</p>${e.wege.map((w, i) => `<button class="weg" data-t="weg" data-k="${i}"><b>${w.t}</b><small>${w.f}</small></button>`).join('')}`, 'rast');
  }
  function weg(i, wer) {
    const w = R.RAST.find((r) => r.id === S.rastId).wege[i], leb = S.leute.map((l, k) => k).filter((k) => !S.leute[k].tot);
    if (w.wahl && wer === undefined) return zeig(`<h2>${w.wahl}</h2><div class="wer">${leb.map((k) => { const l = S.leute[k]; return `<button data-t="opfer" data-k="${k}" data-w="${i}" style="--c:${FARBE[l.sitz]}">${kopf(l)}${esc(l.name)}<small>${l.oel} Öl${l.hp < 2 ? ', verletzt' : ''}</small></button>`; }).join('')}</div>`, 'rast');
    const t = w.tu(S, w.wahl ? S.leute[wer] : null); R.hinauf(S); merk('lauf', S); Ton.spiel('klick'); zeig(`<p>${esc(t)}</p><button class="gross" data-t="hinauf">Hinauf</button>`, 'rast');
  }
  function schluss() {
    const leb = S.leute.filter((l) => !l.tot), n = S.leute.length, am = new Date().toLocaleDateString('de-AT'); merk('lauf', null); Ton.grollen(false); Ton.spiel(leb.length ? 'oben' : 'ende');
    buch.zahl += S.tote.length; buch.heim += leb.length; buch.tote = S.tote.map((t) => ({ ...t, am })).reverse().concat(buch.tote).slice(0, 40); sichern(); new Set(leb.map((l) => l.sitz)).forEach((i) => Bande.win(i));
    const namen = esc(leb.map((l) => l.name).join(', ').replace(/, ([^,]*)$/, ' und $1'));
    const satz = !leb.length ? 'Oben ist es Abend. Der Mörtel wird hart. Niemand hört etwas.' : leb.length === n && !S.tote.length ? `Alle sind draußen: ${namen}. Es schneit. Keiner sagt etwas, und keiner dreht sich um.` : leb.length === 1 ? `${namen} steht allein im Schnee. Hinter der Mauer klopft es noch. Die Stimmen kennt man.` : `${namen} haben den Himmel gesehen. Durch das Loch in der Mauer ruft jemand ihre Namen.`;
    zeig(`<h2>${leb.length ? 'Tageslicht' : 'Schicht im Schacht'}</h2><p>${satz}</p>${S.tote.length ? `<ul class="grab">${S.tote.map((t) => `<li><b>${esc(t.name)}</b>, Sohle ${t.sohle}<br>${todes(t)}</li>`).join('')}</ul>` : ''}<p>${R.STUFEN[S.stufe].name}, ${leb.length} von ${n} heimgekommen.</p><button class="gross" data-t="nochmal">Noch einmal einfahren</button><button class="still" data-t="titel">Genug für heute</button>`, 'ende');
  }

  /* ---------- Knöpfe ---------- */
  const TU = {
    heim: () => Bande.home(), regeln, tote: totenbuch, zu, los: neu, titel, nochmal: neu,
    ton: () => { buch.ton = !buch.ton; Ton.setze(buch.ton); sichern(); titel(); }, leute: (k) => { leute = buch.leute = +k; sichern(); titel(); }, stufe: (k) => { buch.stufe = k; sichern(); const y = $('.titel').scrollTop; titel(); $('.titel').scrollTop = y; },
    figur: (k) => figur(+k), tausch: (k) => { nameMerken(); const i = +k, n = R.figuren(leute), c = buch.crew; if (n < 6) { const w = c[i]; c[i] = c.splice(n, 1)[0]; c.push(w); } else [c[i], c[(i + 1) % 6]] = [c[(i + 1) % 6], c[i]]; sichern(); figur(i); },
    weiter: () => { S = lies('lauf', null); if (!S) return titel(); leute = S.menschen; zu(); betrete(false); },
    licht: (k) => { if (laeuft) return; const l = wer(); if (l.rund && +k >= 0) return; R.leuchte(S, +k); Ton.spiel('lampe'); griff = null; zeichne(); },
    griff: (k) => { if (laeuft) return; if (griff && griff.art === k) { griff = null; return zeichne(); } const g = R.griffe(S).find((x) => x.art === k); if (!g) return; if (!g.ziele) return tuGriff(k); if (g.ziele.length === 1 && k !== 'dynamit' && k !== 'fackel') return tuGriff(k, g.ziele[0]); griff = g; Ton.spiel('klick'); zeichne(); },
    zurueck: () => { if (laeuft) return; S = R.kopie(vorher); zeigS = S; griff = null; Ton.spiel('klick'); zeichne(); }, fertig,
    weg: (k) => weg(+k), opfer: (k, e) => weg(+e.dataset.w, +k), hinauf: () => { nachher = null; zu(); betrete(true); },
    raus: () => zeig('<h2>Kurz Luft holen?</h2><p>Der Stand ist gespeichert, ihr könnt später weitermachen.</p><button class="gross" data-t="zu">Weiterspielen</button><button class="still" data-t="tonspiel">Ton an oder aus</button><button class="still" data-t="titel">Zum Anfang</button><button class="still" data-t="heim">Andere Spiele</button>'),
    tonspiel: () => { buch.ton = !buch.ton; Ton.setze(buch.ton); if (buch.ton) Ton.grollen(true); sichern(); zu(); },
  };
  addEventListener('click', (e) => { const b = e.target.closest('[data-t]'); Ton.wecke(); if (!b || b.disabled) return; if (b.dataset.t === 'zu') nameMerken(); TU[b.dataset.t](b.dataset.k, b); });
  addEventListener('visibilitychange', () => Ton.ruhe(document.hidden)); Bande.onPause((p) => Ton.ruhe(p));
  window.Probe = { get S() { return S; }, get laeuft() { return laeuft; }, set S(v) { S = v; } };
  titel();
})();
