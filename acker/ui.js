/* Oberfläche. Alles wird aus W.S neu gezeichnet; Knöpfe tragen data-a="aktion:wert". */
(() => {
  const D = window.D, $ = (s) => document.querySelector(s), z = W.zahl, euro = W.euro;
  let seite = 'hof', offen = null, reiter = 'pruefen', auf = null, tid;
  const I = {
    hof: '<path d="M3 11l9-7 9 7v9H3zM9 20v-6h6v6"/>', markt: '<path d="M6 21V8a6 6 0 0112 0v13zM6 12h12M6 16h12"/>', technik: '<circle cx="8" cy="15" r="5"/><circle cx="19" cy="17" r="3"/><path d="M8 10V5h6l2 6h5v3M13 15h3"/>', buch: '<path d="M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v14"/>',
    zurueck: '<path d="M15 5l-7 7 7 7"/>', menue: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  };
  const svg = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
  const wetterBild = (w) => { const s = w.sonne > .4, r = w.regen >= .5, f = w.max < 2; return `<svg viewBox="0 0 28 28" aria-hidden="true">${s ? `<circle cx="${r || w.sonne < .75 ? 10 : 14}" cy="${r || w.sonne < .75 ? 10 : 14}" r="6" fill="#f0b400"/>` : ''}${r || w.sonne < .75 ? `<path d="M8 20a5 5 0 010-10 6.500 6.500 0 0112-1 5.500 5.500 0 011 11z" fill="${r ? '#7f929e' : '#b4c3cc'}"/>` : ''}${r ? (w.gewitter ? '<path d="M15 16l-4 6h3l-1 5 5-7h-3l2-4z" fill="#f0b400"/>' : f ? '<path d="M10 23h.1M15 25h.1M19 22h.1" stroke="#5a87ab" stroke-width="3" stroke-linecap="round"/>' : '<path d="M10 22l-1 4M15 22l-1 4M20 22l-1 4" stroke="#2f73a8" stroke-width="2" stroke-linecap="round"/>') : ''}</svg>`; };
  const kname = (a) => D.KULTUR[a].kurz || D.KULTUR[a].name;

  function meldung(t, rot) { const m = $('#meldung'); m.textContent = t; m.className = rot ? 'an rot' : 'an'; clearTimeout(tid); tid = setTimeout(() => { m.className = ''; }, 2600 + t.length * 25); }
  const modal = (html, nach) => { const m = $('#modal'); m.innerHTML = `<div class="fenster" role="dialog">${html}</div>`; m.hidden = false; nach && nach(m.firstChild); };
  const zu = () => { $('#modal').hidden = true; $('#modal').innerHTML = ''; auf = null; };

  /* ---------- Rahmen ---------- */
  function kopf() {
    const S = W.S, r = W.regnet(), t = W.temp();
    $('#kopf').innerHTML = `<div><b>${W.datumText(S.tag)}, ${W.uhr()}</b><small>${Math.round(t)} °C, Wind ${z(W.wind(), 1)} m/s${r ? (t < 1 ? ', Schnee' : ', Regen') : ''}</small></div><div class="geld"><b class="${S.geld < 0 ? 'minus' : ''}">${euro(S.geld)}</b><small>${W.datum(S.tag).getUTCFullYear()}</small></div><button class="menue" data-a="menue" aria-label="Menü">${svg('menue')}</button>`;
    $('#nav').innerHTML = [['hof', 'Hof'], ['markt', 'Lager'], ['technik', 'Maschinen'], ['buch', 'Handbuch']].map(([i, n]) => `<button data-a="seite:${i}" class="${seite === i ? 'an' : ''}">${svg(i)}${n}</button>`).join('');
  }
  function zeige() { kopf(); W.speichern(); if (seite === 'hof') { offen ? feldSeite() : hof(); } else ({ markt, technik, buch })[seite](); }

  function hof() {
    const S = W.S, neu = S.post.filter((p) => p.neu).length, p = S.post[0];
    $('#buehne').innerHTML = `<div class="karte" id="karte"><canvas></canvas>${W.heute().sonne > .25 && !W.regnet() ? '<i class="wolke" style="top:12%"></i><i class="wolke" style="top:58%;animation-delay:-31s"></i>' : ''}${W.regnet() ? '<i class="regen"></i>' : ''}</div>
      <button class="post" data-a="post"><span>${p ? p.text : 'Keine Neuigkeiten.'}</span><em>${neu > 1 ? `${neu} neu` : p ? (p.tag === S.tag ? 'heute' : W.datumText(p.tag)) : ''}</em></button>
      <div class="wetter">${[0, 1, 2, 3, 4, 5].map((i) => { const w = i ? W.prognose(i) : W.heute(); return `<div>${i ? ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'][W.datum(S.tag + i).getUTCDay()] : 'Heute'}${wetterBild(w)}${Math.round(w.max)}°<small class="${w.regen >= 1 ? 'nass' : ''}">${w.regen >= .5 ? `${Math.max(1, Math.round(w.regen))} mm` : 'trocken'}</small></div>`; }).join('')}</div>
      <div class="zeit"><button class="knopf" data-a="warte:2">2 Stunden</button><button class="knopf" data-a="weiter:1">Nächster Tag</button><button class="knopf" data-a="weiter:7">1 Woche</button></div>`;
    karte();
  }
  function karte() {
    const k = $('#karte'); if (!k) return; const c = k.querySelector('canvas'), w = k.clientWidth, h = k.clientHeight; B.karte(c, W.S);
    k.querySelectorAll('.schild').forEach((e) => e.remove());
    for (const s of D.FELDER) { const f = W.feld(s.id), [x, y] = B.mitte(s, w, h), b = document.createElement('button'); b.className = `schild${f ? '' : ' frei'}${f && f.neu ? ' neu' : ''}`; b.dataset.a = `feld:${s.id}`; b.innerHTML = f ? `${s.name}<small>${f.k ? `${kname(f.k.art)}, ${W.phasenName(f)}` : W.phasenName(f)}</small>` : `${s.name}<small>zu pachten</small>`; k.append(b); const bw = b.offsetWidth / 2 + 4; b.style.left = `${Math.max(bw, Math.min(w - bw, x))}px`; b.style.top = `${Math.max(26, Math.min(h - 26, y))}px`; }
  }

  /* ---------- Feld ---------- */
  function feldSeite() {
    const f = W.feld(offen), s = W.stamm(f), k = f.k; f.neu = 0;
    $('#buehne').innerHTML = `<div class="profil"><canvas></canvas><button class="zurueck" data-a="hof" aria-label="Zurück zur Karte">${svg('zurueck')}</button><div class="tafel"><b>${s.name}</b><small>${z(s.ha, 1)} ha, ${D.BODEN[f.boden].name}<br>${k ? `${kname(k.art)}, ${W.phasenName(f)}${W.bbch(f) > 9 && !k.tot ? ` (BBCH ${W.bbch(f)})` : ''}` : W.phasenName(f)}</small></div></div>
      <div class="reiter">${[['pruefen', 'Prüfen'], ['arbeiten', 'Arbeiten'], ['akte', 'Schlagkartei']].map(([i, n]) => `<button data-a="reiter:${i}" class="${reiter === i ? 'an' : ''}">${n}</button>`).join('')}</div><div class="liste">${{ pruefen, arbeiten, akte }[reiter](f)}</div>`;
    B.profil($('.profil canvas'), f);
  }
  const zeile = (a, name, text, rechts = '', aus) => `<button class="karte2" data-a="${a}" ${aus ? 'disabled' : ''}><b>${name}</b><small>${text}</small>${rechts ? `<span class="rechts">${rechts}</span>` : ''}</button>`;
  function pruefen(f) {
    const hat = (g) => W.S.geraet.includes(g), G = (g) => D.GERAET.find((x) => x.id === g), kauf = (g, name, text) => (hat(g) ? null : zeile(`geraet:${g}`, name, text, `kaufen<br><b>${G(g).preis} €</b>`));
    const l = f.proben.labor, wach = f.k && !f.k.tot && W.bbch(f) >= 10;
    return [
      zeile('pruefe:blick', 'Bestand ansehen', 'Eine Runde über das Feld gehen.'),
      zeile('pruefe:erde', 'Erde rollen', 'Fingerprobe: Trägt der Boden, lässt er sich bearbeiten?'),
      zeile('pruefe:spaten', 'Spatenprobe', 'Einen Bodenziegel ausstechen und Wurzeln freilegen.'),
      kauf('lupe', 'Lupe', G('lupe').text) || zeile('pruefe:lupe', 'Mit der Lupe', 'Blätter und Triebe untersuchen, Befall auszählen.', '', !wach),
      kauf('rahmen', 'Zählrahmen', G('rahmen').text) || zeile('pruefe:rahmen', 'Zählrahmen', 'Pflanzen und Unkraut je Quadratmeter.'),
      kauf('gelb', 'Gelbschale', G('gelb').text) || (f.gelbBis > W.S.tag ? zeile('', 'Gelbschale steht', `Auszählen ab ${W.datumText(f.gelbBis)}.`, '', 1) : f.gelbBis ? zeile('pruefe:gelb', 'Gelbschale auszählen', 'Die Schale steht seit drei Tagen.') : zeile('pruefe:gelbauf', 'Gelbschale aufstellen', 'Nach drei Tagen auszählen.', '', !wach)),
      kauf('phset', 'pH-Testset', G('phset').text) || zeile('pruefe:ph', 'pH-Test', 'Säuregrad des Bodens.'),
      f.laborBis > W.S.tag ? zeile('', 'Probe ist im Labor', `Bericht am ${W.datumText(f.laborBis)}.`, '', 1) : zeile('pruefe:labor', 'Probe ins Labor schicken', 'Nmin, pH und Pflanzenanalyse. Dauert 5 Tage.', '<b>85 €</b>'),
      l ? zeile('pruefe:bericht', 'Laborbericht lesen', `Probe vom ${W.datumText(l.tag - 5)}.`) : '',
      f.k && W.bbch(f) >= 80 && D.KULTUR[f.k.art].dru ? zeile('pruefe:korn', hat('meter') ? 'Kornfeuchte messen' : 'Beißprobe', hat('meter') ? 'Ein paar Ähren ausreiben und messen.' : 'Ein Korn zwischen die Zähne nehmen.', '') + (hat('meter') ? '' : kauf('meter', 'Kornfeuchtemesser', G('meter').text)) : '',
    ].join('');
  }
  function pruefe(was) {
    const f = W.feld(offen), k = f.k, art = k ? k.art : 'weizen', b = k ? W.bbch(f) : 0, ok = '<button class="knopf blau" data-a="zu">Gut</button>';
    const zeigt = (titel, text, bild, notiz) => { W.warte(.25); if (notiz) W.notiz(f, notiz); modal(`<h2>${titel}</h2>${bild ? '<canvas></canvas>' : ''}${text}${ok}`, (m) => bild && bild(m.querySelector('canvas'))); kopf(); W.speichern(); };
    const p = (a) => a.map((x) => `<p>${x}</p>`).join('');
    if (was === 'blick') { const r = W.befund(f, 'blick'); return zeigt('Bestand', p(r.text), (c) => B.profil(c, f)); }
    if (was === 'lupe') { const r = W.befund(f, 'lupe'); return zeigt('Unter der Lupe', p(r.text), (c) => B.lupe(c, r.bild.lupe, art, b), `Lupe: ${r.text[0].slice(0, 110)}`); }
    if (was === 'spaten') { const r = W.befund(f, 'spaten'); return zeigt('Spatenprobe', p(r.text), (c) => B.spaten(c, r.bild, f)); }
    if (was === 'erde') { const r = W.kneten(f); return zeigt('Fingerprobe', p([r.text]), (c) => B.rolle(c, r.st, f)); }
    if (was === 'rahmen') { const r = W.zaehlen(f); return zeigt('Zählrahmen', `<div class="messung"><span>Kultur <b>${z(r.pfl, r.pfl < 20 ? 1 : 0)}</b></span><span>Gräser <b>${r.gras}</b></span><span>Kräuter <b>${r.kraut}</b></span><span>je m²</span></div>`, null, `Gezählt je m²: ${z(r.pfl)} Pflanzen, ${r.gras} Gräser, ${r.kraut} Kräuter`); }
    if (was === 'gelbauf') { f.gelbBis = W.S.tag + 3; W.notiz(f, 'Gelbschale aufgestellt'); meldung('Die Gelbschale steht.'); return zeige(); }
    if (was === 'gelb') { const r = W.befund(f, 'gelb'); f.gelbBis = 0; return zeigt('In der Gelbschale', p(r.text), null, `Gelbschale: ${r.text.join(', ')}`); }
    if (was === 'ph') return zeigt('pH-Test', `<p class="gross">${z(f.phWert, 1)}</p>`, null, `pH-Test: ${z(f.phWert, 1)}`);
    if (was === 'labor') { W.S.geld -= 85; f.laborBis = W.S.tag + 5; W.notiz(f, 'Probe ins Labor geschickt'); meldung('Die Probe ist unterwegs.'); return zeige(); }
    if (was === 'bericht') { const l = f.proben.labor; return modal(`<h2>Laborbericht</h2><small>${W.stamm(f).name}, Probe vom ${W.datumText(l.tag - 5)}</small><table class="zahlen"><tr><td>Nmin, 0 bis 90 cm</td><td><b>${l.nmin} kg N/ha</b></td></tr><tr><td>pH-Wert</td><td><b>${z(l.ph, 1)}</b></td></tr>${l.blatt ? `<tr><td>Stickstoff im Blatt</td><td>${z(l.blatt.N, 1)} %</td></tr><tr><td>Schwefel im Blatt</td><td>${z(l.blatt.S, 2)} %</td></tr><tr><td>Phosphor im Blatt</td><td>${z(l.blatt.P, 2)} %</td></tr><tr><td>Mangan im Blatt</td><td>${l.blatt.Mn} mg/kg</td></tr>` : ''}</table>${ok}`); }
    if (was === 'korn') { const kf = W.kornfeuchte(f), m = W.S.geraet.includes('meter'); return zeigt(m ? 'Kornfeuchte' : 'Beißprobe', m ? `<p class="gross">${z(kf, 1)} %</p>` : p([kf > 24 ? 'Das Korn lässt sich zerdrücken, innen ist es teigig.' : kf > 18 ? 'Das Korn gibt nach und klebt ein wenig.' : kf > 15 ? 'Das Korn lässt sich mit etwas Kraft durchbeißen.' : 'Das Korn knackt hart und trocken.']), null, m ? `Kornfeuchte ${z(kf, 1)} %` : null); }
  }

  const MNAME = (art, f) => W.maschine(art === 'saat' ? 'saat' : art);
  function arbeiten(f) {
    if (f.wartet) return `<div class="karte2"><b>Lohnunternehmer kommt am ${W.datumText(f.wartet.tag)}</b><small>${D.ARBEIT[f.wartet.art].name}${f.wartet.schub ? '. Verschoben, das Wetter passte nicht.' : ''}</small><span class="rechts"><button class="knopf" data-a="storno">Absagen</button></span></div>`;
    let g = ''; return W.arbeiten(f).map((a) => { const A = D.ARBEIT[a], sp = W.sperre(f, a), m = MNAME(a, f), gr = A.gruppe !== g ? `<p class="gruppe">${g = A.gruppe}</p>` : ''; return gr + `<button class="karte2" data-a="arbeit:${a}" ${sp ? 'disabled' : ''}><b>${A.name}</b><small class="${sp ? 'warum' : ''}">${sp || A.text}</small></button>`; }).join('');
  }
  const akte = (f) => `<div class="akte">${f.akte.map(([t, x]) => `<span>${W.datumText(t).replace(/ (\S{3})\S*$/, ' $1')} ${String(W.datum(t).getUTCFullYear()).slice(2)}</span><span>${x}</span>`).join('') || '<span></span><span>Noch leer.</span>'}</div><p class="gruppe">Fruchtfolge bisher</p><p>${f.folge.length ? f.folge.slice(0, 6).map(kname).join(', davor ') : 'unbekannt'}</p>`;

  /* ---------- Arbeit vorbereiten ---------- */
  function arbeit(art) {
    const f = W.feld(offen); auf = { art, f, kultur: null, mittel: null, menge: 200, kgha: null, tiefe: 3 };
    if (W.sperre(f, art)) return meldung(W.sperre(f, art), 1);
    fenster();
  }
  function maschineFuer() { const { art, f, kultur } = auf; if (art === 'ernte' && W.kult(f).art === 'ruebe') return null; return W.maschine(art === 'saat' && kultur && D.KULTUR[kultur].korn ? 'korn' : art); }
  function kosten() { const { f, mittel, menge } = auf, M = D.MITTEL[mittel]; return M ? (M.ha || M.kg * menge) * W.stamm(f).ha : 0; }
  function fenster() {
    const { art, f, kultur, mittel } = auf, A = D.ARBEIT[art], s = W.stamm(f), m = maschineFuer(), std = m ? W.stunden(f, m) : 0; let mitte = '', bereit = true;
    if (['pflug', 'grubber'].includes(art) && f.k && !f.k.tot) mitte += `<p class="formel">${kname(f.k.art)} steht noch auf dem Feld und wird dabei untergemischt.</p>`;
    if (art === 'saat') {
      mitte += `<div class="wahl">${Object.entries(D.KULTUR).map(([i, K]) => `<button data-a="kultur:${i}" class="${kultur === i ? 'an' : ''}"><b>${K.name}</b><span>${z(K.saatgut, 2)} €/kg</span>${kultur === i ? `<small>Auf dem Sack: TKM ${z(W.S.sack[i].tkm, K.tkm < 20 ? 1 : 0)} g, Keimfähigkeit ${W.S.sack[i].keim} %</small>` : ''}</button>`).join('')}</div>`; bereit = !!kultur;
      if (kultur && D.KULTUR[kultur].korn) mitte += Fahr.regler('abst', 'Abstand in der Reihe', 6, 40, auf.abst ??= 10, .5, 'cm', 1) + Fahr.regler('tief', 'Ablagetiefe', 1, 10, auf.tiefe, .5, 'cm', 1) + `<small>Reihenabstand ${D.KULTUR[kultur].reihe} cm</small>`;
      else if (kultur && auf.lohn) mitte += Fahr.regler('kgha', 'Saatmenge', ...(D.KULTUR[kultur].tkm < 10 ? [1, 25, auf.kgha ??= 5, .1, 'kg/ha', 1] : [40, 400, auf.kgha ??= 100, 1, 'kg/ha'])) + Fahr.regler('tief', 'Ablagetiefe', 1, 10, auf.tiefe, .5, 'cm', 1);
    }
    if (art === 'streuer' || art === 'spritze') {
      mitte += `<div class="wahl">${Object.entries(D.MITTEL).filter(([, M]) => M.ger === art).map(([i, M]) => `<button data-a="mittel:${i}" class="${mittel === i ? 'an' : ''}"><b>${M.name}</b><span>${M.ha ? `${M.ha} €/ha` : `${z(M.kg * 100, M.kg < .1 ? 1 : 0)} €/dt`}</span><small>${M.text}</small></button>`).join('')}</div>`; bereit = !!mittel;
      const M = D.MITTEL[mittel]; if (M && M.wahl) mitte += Fahr.regler('menge', 'Streumenge', ...M.wahl.slice(0, 2), auf.menge, M.wahl[2], 'kg/ha');
      if (M) mitte += `<p>Kosten für das ganze Feld: <b id="ko">${euro(kosten())}</b></p>`;
      if (art === 'spritze') mitte += `<p>Jetzt: Wind ${z(W.wind(), 1)} m/s, ${Math.round(W.temp())} °C.</p>`;
    }
    const lohn = W.lohnPreis(f, art, { kultur }), ps = !m && D.MASCHINE.some((x) => x.art === (art === 'saat' && kultur && D.KULTUR[kultur].korn ? 'korn' : art) && W.S.masch.includes(x.id));
    const text = m ? `${m.name}, etwa ${std < 1 ? `${Math.round(std * 60)} Minuten` : `${z(std, 1)} Stunden`}, Diesel ${euro(m.l * s.ha * 1.25)}.` : art === 'ernte' && W.kult(f).art === 'ruebe' ? 'Zuckerrüben rodet eine sechsreihige Maschine vom Lohnunternehmer.' : ps ? 'Dafür ist dein Schlepper zu schwach.' : 'Dafür hast du keine eigene Maschine.';
    const alt = $('.fenster')?.scrollTop || 0;
    modal(`<h2>${A.name}</h2><small>${s.name}, ${z(s.ha, 1)} ha</small>${mitte}<p>${text}</p><div class="tun">${m ? `<button class="knopf blau" data-a="selbst" ${bereit ? '' : 'disabled'}>Selbst fahren</button><div class="reihe"><button class="knopf" data-a="helfer" ${bereit && !(art === 'saat' && !auf.lohn && !D.KULTUR[kultur]?.korn) ? '' : 'disabled'} ${art === 'saat' && !D.KULTUR[kultur]?.korn ? 'hidden' : ''}>Aushilfe fährt<small>${euro(std * 19)}</small></button><button class="knopf" data-a="lohn" ${bereit ? '' : 'disabled'}>Lohnunternehmer<small>${euro(lohn)}</small></button></div>` : `<button class="knopf blau" data-a="lohn" ${bereit ? '' : 'disabled'}>Lohnunternehmer bestellen<small style="color:#cfe0ec">${euro(lohn)}, kommt in ein paar Tagen</small></button>`}<button class="knopf" data-a="zu">Abbrechen</button></div>`, (w) => {
      w.scrollTop = auf.neu ? 1e5 : alt; auf.neu = 0;
      Fahr.reglerAn(w, (id, v) => { if (id === 'menge') { auf.menge = v; $('#ko').textContent = euro(kosten()); } if (id === 'abst') auf.abst = v; if (id === 'tief') auf.tiefe = v; if (id === 'kgha') auf.kgha = v; });
    });
  }
  const kornKg = () => { const K = D.KULTUR[auf.kultur], s = W.S.sack[auf.kultur]; return 10000 / (K.reihe * auf.abst) * s.tkm / s.keim; };
  const opts = () => ({ mittel: auf.mittel, menge: auf.menge, kultur: auf.kultur, tiefe: auf.tiefe, kgha: auf.kultur && D.KULTUR[auf.kultur].korn ? kornKg() : auf.kgha, dru: auf.dru, std: W.S.std });
  function fertigArbeit(a, r, m, lohnStd) {
    if (!r) { zeige(); return meldung('Abgebrochen, auf dem Feld ist nichts passiert.'); }
    const f = a.f, s = W.stamm(f), std = W.stunden(f, m) * Math.max(.3, r.anteil + (r.doppelt || 0) * .5), o = { ...a.o, maschine: m };
    W.S.geld -= m.l * s.ha * 1.25 * r.anteil + (lohnStd ? std * 19 : 0);
    if (a.art === 'ernte') o.kf = W.kornfeuchte(f);
    const b = W.tue(f, a.art, r, o); W.arbeitszeit(std + .3);
    zeige(); if (b) bericht(b); else meldung(`Fertig um ${W.uhr()}${r.anteil < .97 ? `, ${Math.round(r.anteil * 100)} % der Fläche` : ''}.`);
  }
  function selbst() {
    const a = auf, m = maschineFuer(), f = a.f, A = D.ARBEIT[a.art]; zu();
    const los = () => { a.o = a.o || { mittel: a.mittel, menge: a.menge, kultur: a.kultur, tiefe: a.tiefe, kgha: a.kgha, dru: a.dru, std: W.S.std }; Fahr.start({ feld: f, art: a.art, maschine: m.art === 'korn' ? { ...m } : m, mittel: a.mittel, titel: a.mittel ? D.MITTEL[a.mittel].name.replace(/ \(.*/, '') : a.kultur ? `${kname(a.kultur)} säen` : A.name }, (r) => fertigArbeit(a, r, m)); };
    if (a.art === 'saat' && !D.KULTUR[a.kultur].korn) return Fahr.abdrehen({ kultur: a.kultur }, (r) => { if (!r) return zeige(); a.kgha = r.kgha; a.tiefe = r.tiefe; los(); });
    if (a.art === 'saat') { auf = a; a.kgha = kornKg(); auf = null; }
    if (a.art === 'ernte') return Fahr.dreschwerk(f, (e) => { if (!e) return zeige(); if (W.sperre(f, 'ernte')) { zeige(); return meldung(W.sperre(f, 'ernte'), 1); } a.dru = e; los(); });
    los();
  }
  function helfer() {
    const a = auf, m = maschineFuer(); a.o = opts(); zu(); const r = { anteil: .955 + Math.random() * .03, doppelt: .03 + Math.random() * .04 };
    if (a.art === 'ernte') a.o.dru = D.KULTUR[a.f.k.art].dru; fertigArbeit(a, r, m, 1);
  }
  function lohn() {
    if (auf.art === 'saat' && !D.KULTUR[auf.kultur].korn && !auf.lohn) { auf.lohn = auf.neu = 1; return fenster(); }
    const o = opts(), t = W.bestelle(auf.f, auf.art, o); zu(); zeige(); meldung(`Der Lohnunternehmer kommt am ${W.datumText(t)}, wenn das Wetter mitspielt.`);
  }

  /* ---------- Erntebericht ---------- */
  function bericht(b) {
    const K = D.KULTUR[b.art], g = [...b.g].sort((x, y) => x.v - y.v);
    modal(`<h2>${b.sorte}, ${D.FELDER.find((s) => s.id === b.feld).name}</h2><p class="gross">${z(b.dtha, b.art === 'ruebe' ? 0 : 1)} <small>dt/ha, zusammen ${z(b.dt)} dt</small></p>
      <p>Möglich sind auf diesem Boden in einem normalen Jahr etwa ${z(b.basis)} dt/ha.${b.kf ? ` Kornfeuchte ${z(b.kf, 1)} %.` : ''}${b.trocknen ? ` Trocknen kostete ${euro(b.trocknen)}.` : ''}</p>
      ${b.preisText.length ? `<p><b>Qualität:</b> ${b.preisText.join(', ')}. Das ${b.guete >= 1 ? 'bringt' : 'kostet'} ${z(Math.abs(b.guete - 1) * 100)} % beim Preis.</p>` : ''}${b.sofort ? `<p>${b.sofort} Erlös ${euro(b.erloes)}.</p>` : ''}
      ${g.map((x) => `<div class="grund ${x.v < -.004 ? 'minus' : x.v > .004 ? 'plus' : ''}"><b>${x.name}</b><span>${Math.abs(x.v) > .004 ? `${x.v > 0 ? '+' : '−'}${z(Math.abs(x.v) * 100)} %` : ''}</span><p>${x.text}</p></div>`).join('')}<button class="knopf blau" data-a="zu">Gut</button>`);
  }

  /* ---------- Lager, Maschinen, Handbuch ---------- */
  function kurve(a) { const v = (W.S.verlauf?.[a] || []).concat(W.S.preis[a]); if (v.length < 3) return ''; const lo = Math.min(...v), hi = Math.max(...v), q = hi - lo || 1; return `<svg class="kurve" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true"><polyline points="${v.map((y, i) => `${i / (v.length - 1) * 100},${27 - (y - lo) / q * 24}`).join(' ')}" fill="none" stroke="#1d5080" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>`; }
  function markt() {
    const S = W.S, L = Object.entries(S.lager), m0 = W.datum(S.tag).getUTCFullYear() * 12 + W.monat(), gr = {}; S.buch.filter((r) => r.m > m0 - 12).forEach((r) => { gr[r.w] = (gr[r.w] || 0) + r.x; });
    $('#buehne').innerHTML = `<div class="seite"><h2>Lager</h2><p>${z(W.lagerSumme())} von ${z(W.lagerPlatz())} dt belegt.</p>
      ${L.length ? L.map(([a, l]) => `<div class="karte2"><b>${kname(a)}</b><small>${z(l.dt)} dt, heute ${z(W.preis(a) * l.guete, 2)} €/dt</small><span class="rechts"><b>${euro(l.dt * W.preis(a) * l.guete)}</b></span><div style="grid-column:1/-1">${kurve(a)}<div class="reihe"><button class="knopf" data-a="verkauf:${a}:200" ${l.dt < 200 ? 'disabled' : ''}>200 dt verkaufen</button><button class="knopf blau" data-a="verkauf:${a}:alles">Alles verkaufen</button></div></div></div>`).join('') : '<p>Das Silo ist leer. Nach der Ernte liegt hier dein Korn, und du entscheidest, wann du verkaufst.</p>'}
      <h3>Preise heute</h3><table class="zahlen"><tr><th>Ware</th><th>€/dt</th><th>üblich</th></tr>${Object.entries(D.KULTUR).filter(([, K]) => K.preis).map(([a, K]) => `<tr><td>${kname(a)}</td><td>${z(W.preis(a), 2)}</td><td>${z(K.preis, 2)}</td></tr>`).join('')}</table>
      <h3>Letzte zwölf Monate</h3><table class="zahlen">${Object.entries(gr).sort((a, b) => b[1] - a[1]).map(([w, x]) => `<tr><td>${w}</td><td>${euro(x)}</td></tr>`).join('') || '<tr><td>Noch keine Buchungen.</td></tr>'}</table></div>`;
  }
  function technik() {
    const S = W.S, ps = W.ps(), ARTEN = { pflug: 'Pflug', grubber: 'Grubber', bett: 'Kreiselegge', saat: 'Drillmaschine', korn: 'Einzelkornsämaschine', streuer: 'Streuer', spritze: 'Spritze', walze: 'Walze', striegel: 'Striegel', tief: 'Tiefenlockerer', ernte: 'Mähdrescher' };
    const karte1 = (x, l, wo) => { const hat = S[wo].includes(x.id), { alt, preis } = W.angebot(x, l), kleiner = alt && (x.b ? x.b < alt.b : x.ps && x.ps < alt.ps); if (kleiner && !hat) return ''; const text = [x.text, x.b ? `${z(x.b, x.b % 1 ? 2 : 0)} m breit${x.ps ? `, braucht ${x.ps} PS` : ''}` : x.ps ? `${x.ps} PS` : '', !hat && alt ? `${alt.name} geht in Zahlung.` : '', !hat && x.b && x.ps > ps ? 'Dein Schlepper ist dafür zu schwach.' : ''].filter(Boolean).join('. ').replace('..', '.'); return `<div class="karte2"><b>${x.name}</b><small>${text}</small><span class="rechts">${hat ? 'vorhanden' : `<button class="knopf" data-a="kaufe:${x.id}" ${W.kannKaufen(preis) ? '' : 'disabled'}>${euro(preis)}</button>`}</span></div>`; };
    $('#buehne').innerHTML = `<div class="seite"><h2>Maschinen</h2><p>Die Bank gibt Kredit bis ${euro(-W.KREDIT)}.</p><h3>Schlepper</h3>${D.TRAKTOR.map((t) => karte1(t, D.TRAKTOR, 'traktor')).join('')}${Object.entries(ARTEN).map(([a, n]) => `<h3>${n}</h3>${D.MASCHINE.filter((m) => m.art === a).map((m) => karte1(m, D.MASCHINE, 'masch')).join('')}`).join('')}<h3>Ausbau</h3>${D.EXTRA.map((e) => karte1(e, D.EXTRA, 'extra')).join('')}<h3>Zum Prüfen</h3>${D.GERAET.map((e) => karte1(e, D.GERAET, 'geraet')).join('')}</div>`;
  }
  function buch() {
    const S = W.S;
    $('#buehne').innerHTML = `<div class="seite"><h2>Handbuch</h2>${D.BUCH.map(([t, x]) => `<details><summary>${t}</summary>${x}</details>`).join('')}<h3>Ernteberichte</h3>${S.berichte.length ? S.berichte.map((b, i) => zeile(`bericht:${i}`, `${kname(b.art)}, ${D.FELDER.find((s) => s.id === b.feld).name}`, W.datumText(b.tag, 1), `<b>${z(b.dtha, b.art === 'ruebe' ? 0 : 1)}</b><br>dt/ha`)).join('') : '<p>Nach der ersten Ernte steht hier, was Ertrag gebracht und was gekostet hat.</p>'}</div>`;
  }

  /* ---------- Aktionen ---------- */
  function nachZeit(vor) {
    const S = W.S, neu = S.post.filter((p) => p.neu && p.tag > vor); neu.forEach((p) => { const s = D.FELDER.find((x) => p.text.startsWith(`${x.name}:`)); if (s && W.feld(s.id)) W.feld(s.id).neu = 1; });
    if (S.tag % 5 === 0 || S.tag - vor >= 5) { S.verlauf ||= {}; for (const a in S.preis) { const v = S.verlauf[a] ||= []; v.push(W.rund(S.preis[a], 3)); if (v.length > 50) v.shift(); } }
    zeige(); const e = S.fertig.filter((x) => x.b); S.fertig = []; W.speichern(); if (e.length) return bericht(e[0].b);
    if (neu.length) meldung(neu[0].text);
  }
  function menue() {
    const st = (i) => { const x = i === W.slot ? W.S : W.lies(i); return x ? `${W.datumText(x.tag, 1)}, ${euro(x.geld)}` : 'leer'; };
    modal(`<h2>Fruchtfolge</h2><div class="wahl">${[0, 1, 2].map((i) => `<button data-a="slot:${i}" class="${i === W.slot ? 'an' : ''}"><b>Spielstand ${i + 1}</b><small>${st(i)}</small></button>`).join('')}</div><div class="reihe"><button class="knopf" data-a="ton">Ton: ${Fahr.ton() ? 'an' : 'aus'}</button><button class="knopf" data-a="voll">Vollbild</button></div><button class="knopf" data-a="neu">Diesen Hof neu anfangen</button><button class="knopf" data-a="app">Zur Spielauswahl</button><button class="knopf blau" data-a="zu">Weiter spielen</button>`);
  }
  const A = {
    seite: (s) => { seite = s; if (s === 'hof') offen = null; zeige(); }, hof: () => { offen = null; zeige(); },
    feld: (id) => { if (W.feld(id)) { offen = id; reiter = 'pruefen'; return zeige(); } const s = D.FELDER.find((x) => x.id === id), p = s.pacht * s.ha; modal(`<h2>${s.name}</h2><p>${z(s.ha, 1)} ha, ${D.BODEN[s.boden].name}. Die Pacht kostet ${s.pacht} € je Hektar und Jahr, also ${euro(p)}. Sie wird jeden 1. November fällig.</p><p>Wie der Boden wirklich ist, siehst du erst, wenn du ihn untersuchst.</p><button class="knopf blau" data-a="pachte:${id}" ${W.kannKaufen(p) ? '' : 'disabled'}>Pachten für ${euro(p)}</button><button class="knopf" data-a="zu">Nein</button>`); },
    pachte: (id) => { zu(); if (W.pachte(id)) { offen = id; zeige(); } },
    reiter: (r) => { reiter = r; zeige(); }, pruefe, arbeit, zu: () => { zu(); zeige(); },
    kultur: (k) => { auf.kultur = k; auf.kgha = null; auf.neu = 1; fenster(); }, mittel: (m) => { auf.mittel = m; const w = D.MITTEL[m].wahl; if (w) auf.menge = w[1] > 1000 ? 2000 : 200; auf.neu = 1; fenster(); },
    selbst, helfer, lohn, storno: () => { W.feld(offen).wartet = null; zeige(); },
    warte: (h) => { const v = W.S.tag; W.warte(+h); nachZeit(v); }, weiter: (n) => { const v = W.S.tag; W.weiter(+n); nachZeit(v); },
    geraet: (g) => { if (W.kaufe(g)) { meldung(`${D.GERAET.find((x) => x.id === g).name} gekauft.`); zeige(); } else meldung('Dafür reicht das Geld nicht.', 1); },
    kaufe: (g) => { const t = $('.seite').scrollTop; if (W.kaufe(g)) { Fahr.pling(); zeige(); $('.seite').scrollTop = t; } },
    verkauf: (x) => { const [a, n] = x.split(':'), e = W.verkaufe(a, n === 'alles' ? 1e9 : +n); Fahr.pling(700); zeige(); meldung(`Verkauft für ${euro(e)}.`); },
    bericht: (i) => bericht(W.S.berichte[i]),
    post: () => { const S = W.S; modal(`<h2>Neuigkeiten</h2><div class="akte">${S.post.slice(0, 25).map((p) => `<span>${W.datumText(p.tag).replace(/ (\S{3})\S*$/, ' $1')}</span><span>${p.neu ? `<b>${p.text}</b>` : p.text}</span>`).join('')}</div><button class="knopf blau" data-a="zu">Gut</button>`); S.post.forEach((p) => { p.neu = 0; }); },
    menue, ton: () => { localStorage.setItem('fruchtfolge.ton', Fahr.ton() ? '0' : '1'); menue(); },
    voll: () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.().catch(() => meldung('Vollbild geht hier nicht.')); },
    app: () => { W.speichern(); Bande.home(); },
    slot: (i) => { i = +i; if (i !== W.slot) { W.speichern(); if (!W.oeffne(i)) W.neu(); offen = null; seite = 'hof'; } zu(); zeige(); },
    neu: () => modal(`<h2>Neu anfangen?</h2><p>Spielstand ${W.slot + 1} wird gelöscht. Die anderen bleiben.</p><button class="knopf rot" data-a="neuja">Ja, neu anfangen</button><button class="knopf" data-a="zu">Nein</button>`),
    neuja: () => { W.neu(); offen = null; seite = 'hof'; zu(); zeige(); },
  };
  document.addEventListener('pointerdown', () => { if ($('#meldung').className) $('#meldung').className = ''; }, true);
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) { if (e.target.id === 'modal' && !auf) { zu(); zeige(); } else if (e.target.closest('#karte')) { const r = $('#karte').getBoundingClientRect(), s = B.treffer(e.clientX - r.left, e.clientY - r.top, r.width, r.height); if (s) A.feld(s.id); } return; } const [a, ...w] = b.dataset.a.split(':'); if (A[a]) A[a](w.join(':')); });
  Bande.onPause((p) => Fahr.pause(p));
  document.addEventListener('visibilitychange', () => { Fahr.pause(document.hidden); if (document.hidden) W.speichern(); });
  let gr = ''; new ResizeObserver(() => { const n = `${innerWidth}x${innerHeight}`; if (n !== gr) { gr = n; if (seite === 'hof' && $('#modal').hidden && $('#spiel').hidden) zeige(); } }).observe(document.body);

  let slot = 0; try { slot = +localStorage.getItem('fruchtfolge.offen') || 0; } catch (e) { /* ohne Speicher */ }
  let da = null; try { da = W.oeffne(slot); } catch (e) { /* neu anfangen */ }
  if (!da) W.neu();
  (document.fonts?.ready || Promise.resolve()).then(() => zeige());
})();
