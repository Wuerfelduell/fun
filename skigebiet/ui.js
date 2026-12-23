/* Oberfläche: Kopf, Leiste, Blätter, Bauen auf der Karte, Tagesablauf, Störungsansicht. */
(() => {
  const $ = (q, e = document) => e.querySelector(q), B = Betrieb, A = Ansicht.A;
  let S = B.lade(), blatt = null, arg = null, tempo = 1, wartet = false, vorher = 0, meldungen = [], takt = 0, stand = null, zone = 'steuerung', pause = false;
  const P = {
    zurueck: '<path d="M15 5l-7 7 7 7"/>', zu: '<path d="M6 6l12 12M18 6L6 18"/>', bauen: '<path d="M4 20l9-9M12 6l6 6 3-3-6-6zM9 9l6 6"/>', piste: '<path d="M8 3c9 4-3 8 3 11s4 4 1 7M4 21h16"/>', lift: '<path d="M3 8l18-4M12 6v5M7 11h10v5H7zM9 20h6M12 16v4"/>', betrieb: '<path d="M4 20V9l8-5 8 5v11zM9 20v-6h6v6"/>', wetter: '<path d="M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9M12 7l-2.500-2.500M12 7l2.500-2.500M12 17l-2.500 2.500M12 17l2.500 2.500"/>',
    sonne: '<circle cx="12" cy="12" r="4.500"/><path d="M12 2v2.500M12 19.500V22M2 12h2.500M19.500 12H22M5 5l1.800 1.800M17.200 17.200L19 19M19 5l-1.800 1.800M6.800 17.200L5 19"/>', wolken: '<path d="M7 18a4 4 0 0 1 0-8 6 6 0 0 1 11.500 1.500A3.300 3.300 0 0 1 18 18z"/>', schnee: '<path d="M7 14a4 4 0 0 1 0-8 6 6 0 0 1 11.500 1.500A3.300 3.300 0 0 1 18 14M8 18v.1M12 17v.1M16 18v.1M10 21v.1M14 21v.1"/>', nebel: '<path d="M4 8h13M7 12h13M4 16h12M8 20h9"/>', pause: '<path d="M9 6v12M15 6v12"/>', menue: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  };
  const ic = (n) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;
  const zahl = (n) => Math.round(n).toLocaleString('de-DE'), euro = (n) => zahl(n) + ' €', komma = (n, k = 1) => n.toFixed(k).replace('.', ',').replace('-', '−'), grad = (n) => komma(n) + ' °C';
  const uhr = Stoerung.uhr, wtag = (t) => B.WTAG[t % 7], woche = (t) => B.WOCHEN[Math.min(3, t / 7 | 0)].name;
  const nr = (p) => `<span class="nr ${p.farbe === 'rot' ? 'rot-p' : p.farbe}">${p.nr}</span>`;
  const sterne = (r) => `<span class="sterne" role="img" aria-label="${komma(r)} von 5 Sternen">★★★★★<i style="width:${r * 20}%">★★★★★</i></span>`;
  const wahl = (akt, liste, an) => `<div class="wahl">${liste.map(([w, t, aus]) => `<button data-t="${akt}:${w}" class="${String(w) === String(an) ? 'an' : ''}" ${aus ? 'disabled' : ''}>${t}</button>`).join('')}</div>`;
  const balken = (v) => `<div class="balken"><i class="${v < 35 ? 'schlecht' : v < 65 ? 'mittel' : ''}" style="width:${v}%"></i></div>`;
  const schalter = (akt, an, name) => `<button class="schalter ${an ? 'an' : ''}" data-t="${akt}" role="switch" aria-checked="${!!an}" aria-label="${name}"></button>`;
  const piste = (id) => S.pisten.find((p) => p.id === id), lift = (id) => S.lifte.find((l) => l.id === id);
  const abend = () => S.phase === 'abend';

  function sag(t) { const d = document.createElement('div'); d.textContent = t; const m = $('#meldung'); if (m.children.length > 1) m.firstChild.remove(); m.append(d); setTimeout(() => d.remove(), 3600); }
  let modalZu = null;
  function modal(html, zu) { const m = $('#modal'); m.innerHTML = `<div class="karteik">${html}</div>`; m.hidden = false; modalZu = zu || null; }
  function modalWeg() { $('#modal').hidden = true; const f = modalZu; modalZu = null; if (f) f(); }
  const speichern = () => { if (S.phase !== 'tag') B.speichere(S); };
  const leisten = (n) => { if (S.geld < n) { sag(`Dafür fehlen ${euro(n - S.geld)}.`); return false; } B.zahle(S, n); return true; };

  // --- Kopf und Leiste ------------------------------------------------------------------------------------
  function kopf() {
    const w = B.wetter(S), tags = S.phase === 'tag';
    $('#kopf').innerHTML = `<button class="rund" data-t="menue" aria-label="Menü">${ic('menue')}</button><div><b>${wtag(S.tag)}, ${woche(S.tag)}</b><small>${tags ? uhr(S.zeit) + ' Uhr' : abend() ? 'Abend davor' : 'Früh, 7:00 Uhr'}</small></div>
      ${tags ? `<div><b>${zahl(S.heute.gaeste)}</b><small>Gäste</small></div>` : ''}<div class="rechts geld"><b class="${S.geld < 0 ? 'minus' : ''}">${euro(S.geld)}</b>${sterne(S.ruf)}</div>`;
  }
  function nav() {
    const t = [['bauen', 'Bauen'], ['pisten', 'Pisten', 'piste'], ['lifte', 'Lifte', 'lift'], ['betrieb', 'Betrieb'], ['wetter', 'Wetter']];
    $('#nav').innerHTML = t.map(([k, n, i]) => `<button data-t="blatt:${k}" class="${blatt === k ? 'an' : ''}" ${k === 'bauen' && !abend() ? 'disabled' : ''}>${ic(i || k)}${n}</button>`).join('');
    const l = $('#los');
    if (A.modus || A.nachtlauf || blatt) l.innerHTML = '';
    else if (S.phase === 'tag') l.innerHTML = `<div class="tempo">${[[0, ic('pause')], [1, '1×'], [3, '3×'], [8, '8×']].map(([v, h]) => `<button data-t="tempo:${v}" class="${tempo === v ? 'an' : ''}" aria-label="${v ? v + '-fach' : 'Pause'}">${h}</button>`).join('')}</div>`;
    else l.innerHTML = `<button class="knopf haupt" data-t="${abend() ? 'nacht' : 'auf'}">${abend() ? 'Nachtschicht starten' : 'Lifte aufsperren'}</button>`;
  }
  function rufe() {                                   // was gerade nach einem ruft
    const o = $('#oben'); if (A.modus || A.nachtlauf) return;
    let h = ''; const N = Anlass.da(S);
    if (abend() && N.angebot) h += `<div class="ruf gold"><span><b>Anfrage: ${Anlass.ART[N.angebot.k].name}</b><small>${anlassTag(N.angebot)}</small></span><button class="knopf" data-t="anlass">Ansehen</button></div>`;
    if (S.phase !== 'tag') for (const x of Anlass.heute(S)) h += `<div class="ruf hilfe"><span><b>${Anlass.ART[x.k].kurz(S, x)}</b><small>${abend() ? 'morgen' : 'heute'}</small></span>${x.k === 'rennen' && S.phase === 'morgen' && x.vorlauf === undefined && piste(x.p) ? '<button class="knopf" data-t="vorlauf">Vorlaufen</button>' : ''}</div>`;
    if (S.phase !== 'tag') { if (o.dataset.h !== h) { o.innerHTML = h; o.dataset.h = h; } return; }
    for (const l of S.lifte) { const s = l.r.steht; if (!s) continue; h += s.art === 'wind' ? `<div class="ruf wind"><span><b>${l.name}: zu viel Wind</b><small>${Math.round(B.windJetzt(S, l.r.hb))} km/h, Grenze ${l.r.T.wind}</small></span></div>` : s.fertigUm ? `<div class="ruf hilfe"><span><b>${l.name} läuft ab ${uhr(s.fertigUm)}</b></span></div>` : `<div class="ruf"><span><b>${l.name} steht</b><small>seit ${uhr(s.um)}, ${zahl(l.r.warte.length * Netz.je)} warten</small></span><button class="knopf" data-t="stoer:${l.id}">Hin</button></div>`; }
    for (const p of S.pisten) { const u = p.r.unfall; if (!u) continue; h += u.team ? `<div class="ruf hilfe"><span><b>Akia auf Piste ${p.nr}</b></span></div>` : `<div class="ruf"><span><b>Unfall auf Piste ${p.nr}</b><small>seit ${Math.round(u.seit)} Minuten</small></span>${B.freieTeams(S) ? `<button class="knopf" data-t="akia:${p.id}">Schicken</button><button class="knopf" data-t="retten:${p.id}">Selbst fahren</button>` : '<b>Kein Team frei</b>'}</div>`; }
    if (o.dataset.h !== h) { o.innerHTML = h; o.dataset.h = h; }
  }
  function alles() { kopf(); nav(); rufe(); if (blatt) zeichneBlatt(); }

  // --- Blätter ----------------------------------------------------------------------------------------------
  function oeffne(k, a = null) { if (A.modus) bauEnde(); blatt = k; arg = a; A.wahl = k === 'piste' ? piste(a) : k === 'lift' ? lift(a) : null; $('#blatt').hidden = !k; if (k) { zeichneBlatt(); const i = $('#blatt .inhalt'); if (i) i.scrollTop = 0; } nav(); }
  function zeichneBlatt() {
    $('#blatt').className = '';
    const e = $('#blatt'), alt = $('.inhalt', e)?.scrollTop || 0, [t, h, f] = BLATT[blatt](arg);
    e.innerHTML = `<header>${blatt === 'piste' || blatt === 'lift' ? `<button class="rund" data-t="blatt:${blatt === 'piste' ? 'pisten' : 'lifte'}" aria-label="Zur Liste" style="margin-left:-12px">${ic('zurueck')}</button>` : ''}<h2>${t}</h2><button class="rund" data-t="blatt:" aria-label="Schließen">${ic('zu')}</button></header><div class="inhalt">${h}</div>${f ? `<div class="fuss">${f}</div>` : ''}`;
    $('.inhalt', e).scrollTop = alt;
  }
  const schneewort = (p) => { const a = B.aper(p); return a.length ? `<span class="warnung">zu wenig Schnee bei ${zahl(Math.min(...a.map((x) => x[1])))} m</span>` : `${zahl(B.mittel(p))} cm, dünnste Stelle ${zahl(B.duenn(p))} cm`; };
  const zustandswort = (p) => { if (B.mittel(p) < 4) return 'ohne Schnee'; const q = p.r.guete ?? .7, e = p.seg.reduce((a, s) => a + s.e, 0) / p.seg.length; return e > .3 ? 'eisig' : q > .85 ? 'frisch gewalzt' : q > .6 ? 'gut' : q > .4 ? 'zerfahren' : 'Buckel'; };
  function nachtplan(p) {
    const steil = p.steil > .45 && !S.winden, pl = p.plan;
    return `<div class="reihe"><small style="width:62px">Walzen</small>${pl.selbst ? `<span class="gut dehn"><b>Selbst gefahren</b></span>` : wahl('walze:' + p.id, [['nein', 'Nicht'], ['abend', 'Abend', steil], ['frueh', 'Früh', steil]], steil ? 'nein' : pl.walze)}</div>
      ${p.kanonen ? `<div class="reihe"><small style="width:62px">Beschneien</small>${wahl('schnei:' + p.id, [['0', 'Aus'], ['0.75', 'Trocken'], ['1', 'Normal'], ['1.35', 'Nass']], pl.schnei ? pl.mix : 0)}</div>` : ''}${steil ? '<small class="warnung">Über 45 % steil: nur mit Windenraupe.</small>' : ''}`;
  }
  const einig = (f) => { const w = new Set(S.pisten.map(f).filter((x) => x !== null)); return w.size === 1 ? [...w][0] : ''; };
  /** Warum es heute Abend keinen Nachtskilauf gibt, oder null. */
  const lichtNein = (p) => !p.offen ? 'Die Piste ist gesperrt.' : !Netz.erreichbar(S).has(p) ? 'Kein offener Lift führt hin.' : p.plan.walze === 'abend' || p.plan.selbst ? 'Am Abend fährt hier die Raupe.' : p.plan.schnei && p.kanonen ? 'Hier laufen die Schneekanonen.' : B.aper(p).length ? 'Zu wenig Schnee.' : null;
  const lichtBlock = (p) => p.licht ? `<div class="zeile"><div class="kopfz"><span><b>Nachtskilauf bis 21 Uhr</b><small class="${p.plan.licht !== false && lichtNein(p) ? 'warnung' : ''}">${p.plan.licht === false ? 'Ausgeschaltet.' : lichtNein(p) ? 'Entfällt heute: ' + lichtNein(p) : 'Findet heute statt.'}</small></span>${schalter('licht:' + p.id, p.plan.licht !== false, 'Nachtskilauf')}</div></div>` : `<button class="knopf" data-t="lichtbau:${p.id}">Flutlicht aufstellen, ${euro(B.lichtPreis(p))}<small>Nachtskilauf bis 21 Uhr, solange keine Raupe und keine Kanone läuft</small></button>`;
  const wartliste = () => S.lifte.filter((l) => l.zustand < 70 && l.gewartet !== S.tag);
  const umbauten = (l) => Object.entries(Netz.TYP).filter(([k, T]) => T.pph > l.r.T.pph && !Netz.liftMass(k, l.a, l.b).nein).map(([k, T]) => ({ k, T, preis: Math.max(20000, Math.round((Netz.liftMass(k, l.a, l.b).kosten - l.wert * .45) / 1000) * 1000) }));
  const anlassTag = (o) => o.tag === S.tag ? (abend() ? 'morgen, ' : 'heute, ') + wtag(o.tag) : `${wtag(o.tag)}, in ${o.tag - S.tag + (abend() ? 1 : 0)} Tagen`;
  const BLATT = {
    bauen: () => ['Bauen', `<button class="zeile" data-t="bau:piste"><span class="kopfz">${ic('piste')}<span><b>Piste zeichnen</b><small>ab 13 € je Meter, im Wald und im Fels mehr</small></span></span></button>
      ${Object.entries(Netz.TYP).map(([k, T]) => `<button class="zeile" data-t="bau:lift:${k}"><span class="kopfz">${ic('lift')}<span><b>${T.name}</b><small>${zahl(T.pph)} Personen/h, ${komma(T.v)} m/s, bis ${zahl(T.max)} m</small><small>Sperrt bei Wind über ${T.wind} km/h</small></span><b>ab ${euro(T.grund + T.meter * 150)}</b></span></button>`).join('')}
      <button class="zeile" data-t="bau:huette"><span class="kopfz">${ic('betrieb')}<span><b>Skihütte</b><small>Einkehr für die Gäste der Piste daneben</small></span><b>${euro(B.HUETTE)}</b></span></button>
      <h3>Fuhrpark und Technik</h3>${Object.entries(B.KAUF).map(([k, K]) => { const da = { raupe: S.raupen, winde: S.winden, teich: S.speicher / 6000, trupp: S.trupps, skischule: S.skischule ? 1 : 0, leitstelle: S.leitstelle ? 1 : 0 }[k], aus = K.einmal && da; return `<div class="zeile"><div class="kopfz"><span><b>${K.name}</b><small>${K.text}</small><small>${k === 'teich' ? `Jetzt ${zahl(S.speicher)} m³` : `Vorhanden: ${da}`}</small></span><button class="knopf mini" data-t="kauf:${k}" ${aus ? 'disabled' : ''}>${euro(K.preis)}</button></div></div>`; }).join('')}`],
    pisten() {
      const w = B.walzplan(S), wa = S.pisten.reduce((a, p) => a + (p.plan.schnei && p.kanonen ? B.schneien(S, p, B.bericht(S, S.tag), p.plan.mix).m3 : 0), 0);
      const kopfz = abend() ? `<div class="masse"><div><small>Walzen am Abend</small><b class="${w.km.abend > w.max.abend ? 'warnung' : ''}">${komma(w.km.abend)} von ${komma(w.max.abend)} km</b></div><div><small>Walzen in der Früh</small><b class="${w.km.frueh > w.max.frueh ? 'warnung' : ''}">${komma(w.km.frueh)} von ${komma(w.max.frueh)} km</b></div><div><small>Wasser</small><b class="${wa > S.wasser ? 'warnung' : ''}">${zahl(wa)} von ${zahl(S.wasser)} m³</b></div></div>${S.pisten.length > 1 ? `<div class="zeile"><b>Alle Pisten</b><div class="reihe"><small style="width:62px">Walzen</small>${wahl('walzalle', [['nein', 'Nicht'], ['abend', 'Abend'], ['frueh', 'Früh']], einig((p) => p.steil > .45 && !S.winden ? null : p.plan.walze))}</div>${S.pisten.some((p) => p.kanonen) ? `<div class="reihe"><small style="width:62px">Beschneien</small>${wahl('schneialle', [['0', 'Aus'], ['0.75', 'Trocken'], ['1', 'Normal'], ['1.35', 'Nass']], einig((p) => p.kanonen ? (p.plan.schnei ? p.plan.mix : 0) : null))}</div>` : ''}</div>` : ''}` : '';
      return ['Pisten', kopfz + (S.pisten.map((p) => `<div class="zeile"><div class="kopfz"><button class="kopfz" data-t="blatt:piste:${p.id}" style="flex:1">${nr(p)}<span><b>${p.name}</b><small>${schneewort(p)}</small><small>${zahl(p.laenge)} m, ${zustandswort(p)}${B.gefahr(S, p) > 0 && !abend() ? ', <b class="warnung">Lawinengefahr</b>' : ''}</small></span></button>${schalter('offen:' + p.id, p.offen, 'Piste ' + p.nr + ' offen')}</div>${abend() ? nachtplan(p) : ''}</div>`).join('') || '<p>Noch keine Piste.</p>')];
    },
    piste(id) {
      const p = piste(id), max = Math.max(60, ...p.seg.map((s) => s.t)), sw = p.kanonen ? B.schneien(S, p, B.bericht(S, S.tag), p.plan.mix) : null, g = B.gefahr(S, p);
      return [`${p.name}`, `<div class="reihe">${nr(p)}<span class="dehn">Piste ${p.nr}, ${p.farbe}, ${zustandswort(p)}</span>${schalter('offen:' + p.id, p.offen, 'Offen')}</div>
        <div><small>Schneehöhe von oben nach unten. Unter der Linie (${B.TEIL.min} cm) bleibt sie zu.</small><div class="schnee" style="--min:${B.TEIL.min / max * 100}%">${p.seg.map((s) => `<i class="${s.t < B.TEIL.min ? 'd' : ''}" style="height:${s.t / max * 100}%"></i>`).join('')}</div><div class="reihe"><small class="dehn">${zahl(p.r.P[0].h)} m</small><small>${schneewort(p)}</small><small class="dehn" style="text-align:right">${zahl(p.r.P[p.r.P.length - 1].h)} m</small></div></div>
        <div class="masse"><div><small>Länge</small><b>${zahl(p.laenge)} m</b></div><div><small>Höhe</small><b>${zahl(p.hm)} m</b></div><div><small>Steilstück</small><b>${zahl(p.steil * 100)} %</b></div></div>
        ${abend() ? nachtplan(p) : ''}
        ${abend() && sw ? `<small>${sw.stunden ? `Voraussichtlich ${sw.stunden} Stunden kalt genug, im Schnitt ${komma(sw.cm.reduce((a, b) => a + b, 0) / sw.cm.length)} cm und ${zahl(sw.m3)} m³ Wasser. Ganz unten ${komma(sw.cm[sw.cm.length - 1])} cm.` : 'Heute Nacht laut Bericht zu warm oder zu feucht für die Kanonen.'}</small>` : ''}
        ${abend() && !p.plan.selbst && (p.steil <= .45 || S.winden) ? `<button class="knopf" data-t="selbst:${p.id}">Raupe selbst fahren</button>` : ''}
        ${abend() && !p.kanonen ? `<button class="knopf" data-t="kanonen:${p.id}">${B.kanonenVoll(p)} Schneekanonen aufstellen, ${euro(B.kanonenPreis(p))}</button>` : ''}
        ${abend() ? lichtBlock(p) : ''}
        ${p.lawine > .12 ? `<div class="zeile"><b>Unter einem Lawinenhang</b><small>${g > 0 ? `Stufe ${B.lawinenstufe(S)}, heute nicht gesprengt.` : abend() ? 'Nach Neuschnee und Wind in der Früh prüfen.' : `Stufe ${B.lawinenstufe(S)}, derzeit in Ordnung.`}</small>${g > 0 && S.phase === 'morgen' ? `<button class="knopf haupt" data-t="spreng:${p.id}">Sprengflug, ${euro(2400)}</button>` : ''}</div>` : ''}
        ${abend() ? `<button class="knopf mini" data-t="weg:p:${p.id}">Piste auflassen</button>` : ''}`];
    },
    lifte: () => ['Lifte', (abend() && wartliste().length > 1 ? `<button class="knopf" data-t="wartalle">Alle ${wartliste().length} Lifte unter 70 % warten, ${euro(wartliste().reduce((a, l) => a + wartpreis(l), 0))}</button>` : '') + S.lifte.map((l) => `<div class="zeile"><div class="kopfz"><button class="kopfz" data-t="blatt:lift:${l.id}" style="flex:1"><span><b>${l.name}</b><small>${l.r.T.name}, ${zahl(l.r.laenge)} m${S.phase === 'tag' && !l.r.steht && l.offen ? `, ${zahl(Netz.schlange(l) || 0)} min Wartezeit` : ''}</small></span></button>${schalter('loffen:' + l.id, l.offen, l.name + ' in Betrieb')}</div><div class="reihe"><div class="dehn"><small>Zustand ${zahl(l.zustand)} %</small>${balken(l.zustand)}</div>${abend() ? `<button class="knopf mini" data-t="wartung:${l.id}" ${l.gewartet === S.tag || l.zustand > 97 ? 'disabled' : ''}>Wartung ${euro(wartpreis(l))}</button>` : ''}</div></div>`).join('')],
    lift(id) {
      const l = lift(id), r = l.r;
      return [l.name, `<div class="reihe"><span class="dehn">${r.T.name}</span>${schalter('loffen:' + l.id, l.offen, 'In Betrieb')}</div><div class="masse"><div><small>Länge</small><b>${zahl(r.laenge)} m</b></div><div><small>Höhe</small><b>${zahl(r.hm)} m</b></div><div><small>Fahrzeit</small><b>${komma(r.zeit / 60)} min</b></div><div><small>Leistung</small><b>${zahl(r.T.pph)}/h</b></div><div><small>Windgrenze</small><b>${r.T.wind} km/h</b></div><div><small>Kosten am Tag</small><b>${euro(r.T.tag)}</b></div></div>
        <div><small>Zustand ${zahl(l.zustand)} %. Schlecht gewartete Lifte bleiben öfter stehen.</small>${balken(l.zustand)}</div>
        ${r.steht?.art === 'panne' && !r.steht.fertigUm ? `<button class="knopf rot" data-t="stoer:${l.id}">Störung ansehen</button>` : ''}
        ${abend() ? `<button class="knopf" data-t="wartung:${l.id}" ${l.gewartet === S.tag || l.zustand > 97 ? 'disabled' : ''}>Wartung in der Nacht, ${euro(wartpreis(l))}</button>${umbauten(l).length ? `<h3>Umbauen auf derselben Trasse</h3>${umbauten(l).map((u) => `<div class="zeile"><div class="kopfz"><span><b>${u.T.name}</b><small>${zahl(u.T.pph)} Personen/h, ${komma(Netz.liftMass(u.k, l.a, l.b).zeit / 60)} min Fahrt</small></span><button class="knopf mini" data-t="umbau:${l.id}:${u.k}" ${S.geld < u.preis ? 'disabled' : ''}>${euro(u.preis)}</button></div></div>`).join('')}` : ''}<button class="knopf mini" data-t="weg:l:${l.id}">Abbauen, bringt ${euro(l.wert * .35)}</button>` : ''}`];
    },
    betrieb() {
      const a = B.angebot(S), v = S.preis / a.wert, urteil = v < .75 ? 'sehr günstig' : v < .95 ? 'günstig' : v < 1.12 ? 'angemessen' : v < 1.35 ? 'teuer' : 'viel zu teuer', l = S.buch.slice(-7).reverse();
      return ['Betrieb', `<div class="zeile"><div class="reihe"><span class="dehn"><b>Tageskarte ${euro(S.preis)}</b><small>Die Gäste finden das ${urteil}.</small></span><button class="knopf mini" data-t="preis:-2" aria-label="Billiger">−2</button><button class="knopf mini" data-t="preis:2" aria-label="Teurer">+2</button></div></div>
        <div class="masse"><div><small>Offen und erreichbar</small><b>${komma(a.km)} km</b></div><div><small>Fixkosten am Tag</small><b>${euro(B.kostenTag(S))}</b></div><div><small>Rekord</small><b>${zahl(S.rekord)} Gäste</b></div></div>
        ${Anlass.da(S).fix.length || (abend() && Anlass.da(S).angebot) ? `<h3>Anlässe</h3>${abend() && Anlass.da(S).angebot ? `<button class="zeile" data-t="anlass"><b>Anfrage: ${Anlass.ART[Anlass.da(S).angebot.k].name}</b><small>${anlassTag(Anlass.da(S).angebot)}, wartet auf Antwort</small></button>` : ''}${Anlass.da(S).fix.map((o) => `<div class="zeile"><b>${Anlass.ART[o.k].kurz(S, o)}</b><small>${anlassTag(o)}</small><small>${Anlass.ART[o.k].text(S, o)}</small></div>`).join('')}` : ''}
        <div class="zeile"><div class="kopfz"><span><b>${S.kredit ? `Kredit, noch ${euro(S.kredit)}` : 'Kredit von der Bank'}</b><small>${S.kredit ? '6.500 € Rate je Betriebstag' : '150.000 € jetzt, 175.500 € in Raten zurück'}</small></span>${S.kredit ? '' : '<button class="knopf mini" data-t="kredit">Aufnehmen</button>'}</div></div>
        ${l.length ? `<table><tr><th>Letzte Tage</th><th>Gäste</th><th>Zufrieden</th><th>Ergebnis</th></tr>${l.map((x) => `<tr><td>${wtag(x.t)}, ${woche(x.t)}</td><td>${zahl(x.g)}</td><td>${x.z} %</td><td class="${x.n < 0 ? 'warnung' : ''}">${euro(x.n)}</td></tr>`).join('')}</table>` : ''}
        <h3>Ziele</h3><table>${B.ZIELE.map((z) => `<tr><td class="${S.ziele[z.id] ? 'leise' : ''}">${z.text}</td><td>${S.ziele[z.id] ? '<span class="gut">geschafft</span>' : '+' + euro(z.geld)}</td></tr>`).join('')}</table>`];
    },
    wetter() {
      const T = [0, 1, 2, 3].map((i) => S.tag + i).filter((t) => t < S.wetter.length), w = B.bericht(S, S.tag), st = B.lawinenstufe(S);
      const h = [1000, 1300, 1600, 2000], z = abend() ? [20, 0, 4, 7] : [9, 12, 15];
      return ['Wetter', `<div class="tage">${T.map((t) => { const x = B.bericht(S, t); return `<div><b>${t >= B.TAGE ? '' : wtag(t)}</b>${ic(x.himmel)}<span>${komma(x.min, 0)} bis ${komma(x.max, 0)}°</span><b class="${x.bis ? 'kalt' : ''}">${x.bis ? (x.von === x.bis ? x.bis : x.von + '–' + x.bis) + ' cm' : 'trocken'}</b><small>${x.bis ? 'ab ' + zahl(x.grenze) + ' m' : '&nbsp;'}</small><small>${x.wind} km/h</small></div>`; }).join('')}</div>
        <h3>${abend() ? 'Kommende Nacht' : 'Heute'}: Luft und Feuchtkugel</h3><table><tr><th>Höhe</th>${z.map((s) => `<th>${s} Uhr</th>`).join('')}</tr>${h.map((H) => `<tr><td style="white-space:nowrap">${zahl(H)} m</td>${z.map((s) => { const t = B.tempBei(w, H, s), f = B.feuchtkugel(t, w.feuchte); return `<td>${komma(t)}°<br><span class="${f <= -1.8 ? 'kalt' : 'leise'}">${komma(f)}°</span></td>`; }).join('')}</tr>`).join('')}</table>
        <small>Luftfeuchte ${w.feuchte} %. Der zweite Wert ist die Feuchtkugeltemperatur: So kalt werden Tropfen, während sie verdunsten. Kanonen brauchen etwa −2° oder weniger, je kälter, desto mehr Schnee. In trockener Luft geht das auch bei leichten Plusgraden.${w.inversion ? ' Heute Nacht liegt Kaltluft im Tal, oben ist es milder.' : ''}</small>
        <div class="zeile"><b>Lawinenwarnstufe ${st} von 5</b><small>Neuschnee der letzten Tage: ${zahl(S.neuschnee)} cm. Wind über 40 km/h trägt ihn in die Hänge und macht ihn zu Triebschnee.</small></div>`];
    },
  };
  const warte = (l) => { l.gewartet = S.tag; l.zustand = Math.min(100, l.zustand + (l.alt ? 24 : 34)); };
  const wartpreis = (l) => Math.round((900 + l.wert * .012) / 100) * 100;

  // --- Bauen auf der Karte -------------------------------------------------------------------------------------
  function bauStart(art, typ) { oeffne(null); A.modus = art; A.entwurf = art === 'piste' ? { art, punkte: [], m: null } : art === 'lift' ? { art, typ, a: null, b: null } : { art }; if (Ansicht.cam.z < Ansicht.W / Berg.BB * 1.15) Ansicht.zoome(1.25, Ansicht.W / 2, Ansicht.H * .7); nav(); bauBlatt(); }
  function bauEnde() { A.modus = null; A.entwurf = null; $('#oben').innerHTML = ''; $('#oben').dataset.h = ''; $('#blatt').hidden = true; blatt = null; nav(); }
  function pruefe() {
    const e = A.entwurf;
    if (e.art === 'piste') { e.m = e.punkte.length > 2 ? Netz.vermesse(e.punkte, { a: e.start, b: e.ziel }) : null; e.nein = !e.m ? 'Zu kurz.' : e.m.aufwaerts > 14 ? `Da geht es ${zahl(e.m.aufwaerts)} m bergauf.` : e.m.hm < 12 ? 'Fast kein Gefälle.' : e.m.laenge < 180 ? 'Mindestens 180 m.' : !e.ziel ? 'Das Ende muss bei einer Talstation, auf einer Piste oder im Dorf liegen.' : null; }
    if (e.art === 'lift' && e.a && e.b) { e.m = Netz.liftMass(e.typ, e.a, e.b); if (!e.m.nein && !Netz.fang(e.a, 'tal', S)) e.m.nein = 'Zur Talstation kommt niemand. Sie muss im Dorf, an einer Piste oder an einer Bergstation stehen.'; }
  }
  function bauBlatt() {
    const e = A.entwurf; let t = '', f = '<button class="knopf" data-t="bauab">Abbrechen</button>', kann = false, k = 0;
    if (e.art === 'piste') {
      if (!e.punkte.length) t = '<b>Bei einer Bergstation (roter Ring) oder auf einer Piste ansetzen und nach unten ziehen.</b><small>Zwei Finger verschieben und zoomen die Karte.</small>';
      else if (e.m) { const m = e.m; t = `<div class="masse"><div><small>Länge</small><b>${zahl(m.laenge)} m</b></div><div><small>Höhe</small><b>${zahl(m.hm)} m</b></div><div><small>Steilstück</small><b>${zahl(m.steil * 100)} %, ${m.farbe}</b></div><div><small>Kosten</small><b>${euro(m.kosten)}</b></div></div><small>${[m.wald > 60 && `${zahl(m.wald)} m durch Wald`, m.fels > 30 && `${zahl(m.fels)} m im Fels`, m.lawine > .12 && '<b class="warnung">unter einem Lawinenhang</b>'].filter(Boolean).join(', ')}</small>${e.nein ? `<small class="warnung">${e.nein}</small>` : ''}`; kann = !e.nein; k = m.kosten; } else t = '<b>Am gelben Punkt weiterziehen.</b>';
      if (e.punkte.length) f = '<button class="knopf" data-t="bauneu">Neu zeichnen</button>' + f;
    } else if (e.art === 'lift') {
      const T = Netz.TYP[e.typ];
      if (!e.a) t = `<b>${T.name}: Talstation antippen</b><small>Im Dorf, neben einer Piste oder bei einer Bergstation (Ring).</small>`; else if (!e.b) t = '<b>Jetzt die Bergstation antippen</b>';
      else { const m = e.m; t = `<div class="masse"><div><small>Länge</small><b>${zahl(m.laenge)} m</b></div><div><small>Höhe</small><b>${zahl(m.hm)} m</b></div><div><small>Oben</small><b>${zahl(m.hb)} m</b></div><div><small>Fahrzeit</small><b>${komma(m.zeit / 60)} min</b></div><div><small>Kosten</small><b>${euro(m.kosten)}</b></div></div><small class="${m.nein ? 'warnung' : ''}">${m.nein || 'T und B lassen sich noch verschieben.'}</small>`; kann = !m.nein; k = m.kosten; }
    } else { t = e.p ? `<b>Hütte an Piste ${e.piste.nr}</b>` : '<b>Eine Stelle an einer Piste antippen</b>'; kann = !!e.p; k = B.HUETTE; }
    f += `<button class="knopf haupt" data-t="bauok" ${kann && S.geld >= k ? '' : 'disabled'}>${kann && S.geld < k ? 'Zu teuer' : 'Bauen'}</button>`;
    const b = $('#blatt'); b.hidden = false; b.className = 'bau'; b.innerHTML = `<div class="inhalt" style="padding-top:12px">${t}</div><div class="fuss">${f}</div>`;
  }
  function bauOk() {
    const e = A.entwurf;
    if (e.art === 'piste') { if (!leisten(e.m.kosten)) return; const p = Netz.neuePiste(e.m, S); p.offen = B.aper(p).length === 0; S.pisten.push(p); sag(`Piste ${p.nr}, ${p.name}, ist angelegt.`); fertigBau(p.id, 'piste'); }
    else if (e.art === 'lift') { if (!leisten(e.m.kosten)) return; const l = Netz.neuerLift(e.typ, e.a, e.b, S); S.lifte.push(l); sag(`${l.name} ist gebaut.`); fertigBau(); }
    else { if (!leisten(B.HUETTE)) return; S.huetten.push({ id: 'h' + S.lauf++, x: Math.round(e.p.x), y: Math.round(e.p.y), piste: e.piste.id }); fertigBau(); }
    Hand.klang(520, .15);
  }
  function fertigBau(id, was) { bauEnde(); Netz.vernetze(S); Netz.nutzen(S); Ansicht.szene(S); if (was) oeffne(was, id); speichern(); alles(); }

  // --- Finger auf der Karte ----------------------------------------------------------------------------------------
  const finger = new Map(); let zug = null;
  const cv = $('#karte canvas');
  const ort = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const nah = (p, x, y, r = 38) => { const [a, b] = Ansicht.schirm(p.x, p.y); return Math.hypot(a - x, b - y) < r; };
  cv.addEventListener('pointerdown', (ev) => {
    cv.setPointerCapture(ev.pointerId); const [x, y] = ort(ev); finger.set(ev.pointerId, [x, y]);
    if (finger.size > 1) { if (zug?.was === 'zeichne') zeichenEnde(); zug = { was: 'zoom' }; return; }
    zug = { was: 'schieb', x, y, x0: x, y0: y, t: performance.now() };
    const e = A.entwurf;
    if (e?.art === 'piste') {
      const w = Ansicht.welt(x, y); if (!w) return;
      if (!e.punkte.length) { const f = Netz.fang(w, 'start', S); if (f) { e.start = { x: f.x, y: f.y }; e.punkte = [e.start]; zug.was = 'zeichne'; } }
      else if (nah(e.punkte[e.punkte.length - 1], x, y, 46)) { e.ziel = null; zug.was = 'zeichne'; }
    } else if (e?.art === 'lift') { const g = (p) => p && (() => { const [a, b] = Ansicht.schirm(p.x, p.y); return Math.hypot(a - x, b - 20 - y) < 36; })(); if (g(e.b)) { zug.was = 'griff'; zug.k = 'b'; } else if (g(e.a) && e.b) { zug.was = 'griff'; zug.k = 'a'; } }
  });
  cv.addEventListener('pointermove', (ev) => {
    if (!finger.has(ev.pointerId)) return; const [x, y] = ort(ev), alt = finger.get(ev.pointerId), c = Ansicht.cam;
    if (finger.size > 1) {
      const [a, b] = [...finger.keys()], p = finger.get(a), q = finger.get(b), d0 = Math.hypot(p[0] - q[0], p[1] - q[1]), m0 = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; finger.set(ev.pointerId, [x, y]);
      const p1 = finger.get(a), q1 = finger.get(b), d1 = Math.hypot(p1[0] - q1[0], p1[1] - q1[1]), m1 = [(p1[0] + q1[0]) / 2, (p1[1] + q1[1]) / 2];
      c.x -= (m1[0] - m0[0]) / c.z; c.y -= (m1[1] - m0[1]) / c.z; Ansicht.zoome(d1 / Math.max(20, d0), ...m1); return;
    }
    finger.set(ev.pointerId, [x, y]); if (!zug) return;
    if (zug.was === 'schieb') { c.x -= (x - alt[0]) / c.z; c.y -= (y - alt[1]) / c.z; Ansicht.halte(); }
    else if (zug.was === 'zeichne') { const e = A.entwurf, w = Ansicht.welt(x, y), l = e.punkte[e.punkte.length - 1]; if (w && Netz.weg(w, l) > 26) { e.punkte.push({ x: w.x, y: w.y }); e.m = null; if (performance.now() - (zug.m || 0) > 90) { zug.m = performance.now(); pruefe(); bauBlatt(); } } }
    else if (zug.was === 'griff') { const w = Ansicht.welt(x, y + 20); if (w) { A.entwurf[zug.k] = { x: w.x, y: w.y }; pruefe(); bauBlatt(); } }
  });
  function zeichenEnde() { const e = A.entwurf, l = e.punkte[e.punkte.length - 1]; if (e.punkte.length > 4) { const f = Netz.fang(l, 'ende', S); if (f) e.ziel = { x: f.x, y: f.y }; } if (e.punkte.length < 2) { e.punkte = []; e.start = null; } pruefe(); bauBlatt(); }
  const los = (ev) => {
    if (!finger.has(ev.pointerId)) return; const [x, y] = ort(ev); finger.delete(ev.pointerId); if (finger.size) { zug = { was: 'zoom' }; return; }
    const z = zug; zug = null; if (!z) return;
    if (z.was === 'zeichne') return zeichenEnde();
    if (z.was === 'schieb' && Math.hypot(x - z.x0, y - z.y0) < 9 && performance.now() - z.t < 600) tippe(x, y);
  };
  cv.addEventListener('pointerup', los); cv.addEventListener('pointercancel', los);
  cv.addEventListener('wheel', (e) => { e.preventDefault(); Ansicht.zoome(Math.exp(-e.deltaY * .0015), ...ort(e)); }, { passive: false });
  function tippe(x, y) {
    if (A.nachtlauf) { A.nachtlauf.t = 1; return; }
    const w = Ansicht.welt(x, y), e = A.entwurf;
    if (e?.art === 'lift') { if (!w) return; if (!e.a) { if (!Netz.fang(w, 'tal', S)) { sag('Dort kommt niemand hin. Die Talstation gehört ins Dorf, an eine Piste oder an eine Bergstation.'); return; } e.a = w; } else e.b = w; pruefe(); bauBlatt(); return; }
    if (e?.art === 'huette') { if (!w) return; let best = null; for (const p of S.pisten) { const n = Netz.naechster(p, w); if (n.d < 90 && (!best || n.d < best.d)) best = { ...n, p }; } if (!best) return sag('Zu weit weg von einer Piste.'); const o = Netz.stelle(best.p, best.s); let dx = w.x - o.x, dy = w.y - o.y; const l = Math.hypot(dx, dy) || 1; e.p = { x: o.x + (l < 5 ? 48 : dx / l * 48), y: o.y + (l < 5 ? 0 : dy / l * 48) }; e.piste = best.p; bauBlatt(); return; }
    if (A.modus) return;
    if (S.phase === 'tag') for (const p of S.pisten) if (p.r.unfall && !p.r.unfall.team) { const o = Netz.stelle(p, p.r.unfall.s), [a, b] = Ansicht.zuSchirm(Berg.px(o.x), Berg.py(o.y, o.h)); if (Math.hypot(a - x, b - 20 - y) < 30) return tu('akia:' + p.id); }
    let best = null; const nimm = (d, f) => { if (d < 26 && (!best || d < best.d)) best = { d, f }; };
    for (const l of S.lifte) for (let i = 0; i <= 20; i++) { const q = Netz.seil(l, i / 20), [a, b] = Ansicht.zuSchirm(Berg.px(q.x), Berg.py(q.y, q.h)); nimm(Math.hypot(a - x, b - y) + (i % 10 ? 7 : 0), () => l.r.steht?.art === 'panne' && !l.r.steht.fertigUm ? stoer(l) : oeffne('lift', l.id)); }
    for (const p of S.pisten) { const o = Netz.stelle(p, p.r.L * .52), [a, b] = Ansicht.zuSchirm(Berg.px(o.x), Berg.py(o.y, o.h)); nimm(Math.hypot(a - x, b - y) - 6, () => oeffne('piste', p.id)); if (w) { const n = Netz.naechster(p, w); nimm(n.d * Ansicht.cam.z * .4 + 6, () => oeffne('piste', p.id)); } }
    if (best) best.f(); else if (blatt) oeffne(null);
  }

  // --- Nacht, Morgen, Tag -------------------------------------------------------------------------------------------
  function nachtStart() {
    oeffne(null); const w = B.wetter(S); wartet = true;
    const laeuft = new Map(S.pisten.map((p) => [p, B.schneien(S, p, w, 1).stunden > 0]));
    const vor = {}; S.pisten.forEach((p) => { vor[p.id] = B.mittel(p); });
    A.nachtlauf = { t: 0, schnee: w.nieder > 0, laeuft: (p) => laeuft.get(p) }; nav(); $('#uhr').hidden = false; $('#oben').innerHTML = ''; $('#oben').dataset.h = '';
    const schritt = () => {
      const N = A.nachtlauf; N.t += (performance.now() - (N.z || performance.now())) / 6500; N.z = performance.now();
      A.nacht = Berg.glatt(0, .12, N.t) * (1 - Berg.glatt(.86, 1, N.t) * .6) * .55 + .45 * Berg.glatt(0, .12, N.t) * (1 - Berg.glatt(.8, 1, N.t));
      const m = (17 + Math.min(1, N.t) * 14) % 24; $('#uhr').innerHTML = `${uhr(Math.floor(m * 6) * 10)}<small>${komma(B.tempBei(w, 1000, m), 0)}° im Tal, ${komma(B.tempBei(w, 2000, m), 0)}° auf 2.000 m</small>`;
      if (N.t < 1) return requestAnimationFrame(schritt);
      const T = B.nacht(S); S.phase = 'morgen'; A.nachtlauf = null; A.nacht = 0; $('#uhr').hidden = true; wartet = false;
      for (const p of S.pisten) if (p.plan.offenBald && !B.aper(p).length) { p.offen = true; p.plan.offenBald = false; }
      Ansicht.gelaende(S); speichern(); alles(); morgenbericht(T, vor);
    };
    schritt();
  }
  function morgenbericht(T, vor) {
    const w = B.wetter(S), gef = S.pisten.filter((p) => B.gefahr(S, p) > 0);
    const Z = T.pisten.map(({ p, walze, nein, stunden }) => { const d = B.mittel(p) - vor[p.id], a = B.aper(p).length; return `<tr><td><span class="reihe" style="flex-wrap:nowrap">${nr(p)}<span>${a ? '<b class="warnung">zu wenig Schnee</b>' : zustandswort(p)}<small>${[walze === 'selbst' ? 'von dir gewalzt' : walze === 'abend' ? (p.plan.schnei && stunden ? 'abends gewalzt, danach' : 'abends gewalzt') : walze === 'frueh' ? 'in der Früh gewalzt' : nein || 'nicht gewalzt', p.plan.schnei && p.kanonen && (stunden ? `${stunden} h beschneit` : 'zu warm zum Beschneien')].filter(Boolean).join(', ')}</small></span></span></td><td>${d >= 0 ? '+' : '−'}${zahl(Math.abs(d))} cm<small>${zahl(B.mittel(p))} cm</small></td></tr>`; }).join('');
    modal(`<h2>${wtag(S.tag)}, 7 Uhr</h2><div class="masse"><div><small>Neuschnee</small><b>${T.neu ? `${T.neu} cm ab ${zahl(w.grenze)} m` : 'keiner'}</b></div><div><small>Wind oben</small><b>${w.wind} km/h</b></div><div><small>Lawinenstufe</small><b class="${T.stufe > 2 ? 'warnung' : ''}">${T.stufe}</b></div></div>
      <table>${Z}</table>${gef.length ? `<p class="warnung">Lawinengefahr über Piste ${gef.map((p) => p.nr).join(', ')}. Gesperrt lassen oder unter „Pisten“ sprengen.</p>` : ''}<button class="knopf haupt" data-t="ok">Weiter</button>`);
  }
  function tagAuf() {
    const auf = S.pisten.filter((p) => p.offen && !B.aper(p).length);
    if (!S.lifte.some((l) => l.offen) || !auf.length) { modal(`<h2>Heute sperrt nichts auf</h2><p>${auf.length ? 'Kein Lift ist in Betrieb.' : 'Keine Piste hat genug Schnee und ist offen.'} Ein Ruhetag kostet nur die Fixkosten.</p><button class="knopf haupt" data-t="ruhetag">Ruhetag</button><button class="knopf" data-t="ok">Zurück</button>`); return; }
    oeffne(null); B.tagStart(S); tempo = 1; alles();
  }
  const SAGEN = {
    schlange: ['Ich bin heute öfter gestanden als gefahren.', 'In der Schlange kenne ich jetzt alle beim Vornamen.'], steht: ['Der Lift ist gestanden und wir sind gehangen.', 'Eine Stunde am Lift, und er hat sich nicht bewegt.'], kalt: ['Am Lift ist mir die Nase abgefroren.', 'Schön war es, aber die Zehen spüre ich nicht mehr.'], weiter: ['Oben angekommen, und dann ging es nirgends weiter.'],
    buckel: ['Lauter Buckel, meine Knie sind beleidigt.', 'Die Piste schaut aus wie ein Kartoffelacker.'], fad: ['Nach der fünften Fahrt kennt man jeden Baum.', 'Immer dieselbe Piste, das war mir zu wenig.'], schwer: ['Die Piste war mir viel zu steil.', 'Ich bin die halbe Abfahrt am Hintern gerutscht.'], voll: ['Auf der Piste war mehr los als am Christkindlmarkt.'],
    bequem: ['Der Lift ist ein Traum, fast wäre ich sitzen geblieben.'], gewalzt: ['Frisch gewalzt, das ist wie Butter.', 'So eine schöne Piste hatte ich lange nicht.'], neu: ['Hinter jeder Kurve etwas Neues.', 'Endlich einmal genug Abwechslung.'], huette: ['Der Kaiserschmarrn auf der Hütte war das Beste.'],
  };
  function zitate(R) {                               // die zwei größten Ärgernisse und das, was am besten gefiel
    const s = R.stimmen || [], L = [...s.filter((x) => x[1] < -1.2).slice(0, 2), ...s.filter((x) => x[1] > 1.2).slice(-1)]; if (!L.length || R.gaeste < 1) return '';
    return `<div class="zitate">${L.map(([k, v]) => `<p class="${v < 0 ? 'mies' : ''}">„${SAGEN[k][R.tag % SAGEN[k].length]}“</p>`).join('')}</div>`;
  }
  function anlassFrage() {
    const o = Anlass.da(S).angebot; if (!o) return; const X = Anlass.ART[o.k];
    modal(`<h2>${X.name}</h2><p>${X.text(S, o)}</p><div class="masse"><div><small>Termin</small><b>${anlassTag(o)}</b></div>${o.lohn ? `<div><small>Bezahlung</small><b>${euro(o.lohn)}</b></div>` : ''}${o.strafe ? `<div><small>Wenn es nicht klappt</small><b class="warnung">−${euro(o.strafe)}</b></div>` : ''}</div>
      ${X.einsatz ? X.einsatz(S).map((n) => `<button class="knopf haupt" data-t="zusagen:${n}">${euro(n)} setzen</button>`).join('') : '<button class="knopf haupt" data-t="zusagen">Zusagen</button>'}<button class="knopf" data-t="absagen">Absagen</button><button class="knopf" data-t="ok">Später entscheiden</button>`);
  }
  function abendbericht(R) {
    const z = (n, v, neg) => v ? `<tr><td>${n}</td><td class="${neg ? 'warnung' : ''}">${neg ? '−' : ''}${euro(Math.abs(v))}</td></tr>` : '';
    const d = R.ruf - R.rufAlt;
    modal(`<h2>${wtag(R.tag)}, ${woche(R.tag)}: Betriebsschluss</h2><div class="masse"><div><small>Gäste</small><b>${zahl(R.gaeste)}</b></div><div><small>Fahrten</small><b>${zahl(R.fahrten)}</b></div><div><small>Wartezeit am Lift</small><b>${zahl(R.stau)} min</b></div><div><small>Zufrieden</small><b>${zahl(R.zufr * 100)} %</b></div><div><small>Ruf</small><b>${komma(R.ruf)} <span class="${d < 0 ? 'warnung' : 'gut'}">${d < 0 ? '−' : '+'}${komma(Math.abs(d), 2)}</span></b></div></div>
      ${R.gestrandet > R.gaeste * .02 && R.gestrandet > 3 ? `<p>${zahl(R.gestrandet)} Gäste standen an und kamen nicht weiter: kein offener Lift oder keine passende Piste.</p>` : ''}
      ${R.anlaesse.map((x) => `<div class="zeile"><div class="kopfz"><span><b>${x.kurz}</b><small>${x.text}</small></span>${x.geld ? `<b class="${x.geld < 0 ? 'warnung' : 'gut'}">${x.geld > 0 ? '+' : '−'}${euro(Math.abs(x.geld))}</b>` : ''}</div></div>`).join('')}
      ${zitate(R)}
      <table>${z('Tageskarten', R.ticket)}${z('Hütten', R.huette)}${z('Fixkosten', R.kosten, 1)}${z('Reparaturen', R.reparatur, 1)}${z('Strafen und Schäden', R.strafe, 1)}${z('Kreditrate', R.rate, 1)}${R.anlaesse.some((x) => x.geld) ? z('Anlässe', R.anlaesse.reduce((a, x) => a + x.geld, 0), R.anlaesse.reduce((a, x) => a + x.geld, 0) < 0) : ''}<tr class="summe"><td>Ergebnis</td><td class="${R.netto < 0 ? 'warnung' : 'gut'}">${euro(R.netto)}</td></tr></table>
      ${R.ziele.map((x) => `<p class="gut"><b>Ziel erreicht: ${x.text}, +${euro(x.geld)}</b></p>`).join('')}<button class="knopf haupt" data-t="ok">Zum Abend</button>`, () => {
      if (R.pleite) { modal(`<h2>Die Bank dreht zu</h2><p>Mit ${euro(S.geld)} auf dem Konto übernimmt sie das Skigebiet. Du hast bis ${woche(R.tag)} in Saison ${R.saison} durchgehalten.</p><button class="knopf haupt" data-t="neustart">Von vorne beginnen</button>`); return; }
      if (R.saisonende) { const r = B.neueSaison(S); Ansicht.gelaende(S); modal(`<h2>Saison ${S.saison - 1} ist vorbei</h2><div class="masse"><div><small>Gäste</small><b>${zahl(r.gaeste)}</b></div><div><small>Bester Tag</small><b>${zahl(r.tag)}</b></div><div><small>Ergebnis</small><b>${euro(r.netto)}</b></div></div><p>Über den Sommer wurden alle Lifte überholt. Im Advent geht es weiter, unten liegt wieder Wiese.</p><button class="knopf haupt" data-t="ok">Saison ${S.saison} beginnen</button>`); Bande.win?.(0); }
      speichern(); alles();
    });
  }
  function ereignis(art, d) {
    if (art === 'panne') { tempo = Math.min(tempo, 1); Hand.klang(240, .3, 'square', .06); Hand.ruettel([80, 60, 80]); const [x, y] = Ansicht.schirm(d.l.a.x, d.l.a.y); if (x < 0 || y < 60 || x > Ansicht.W || y > Ansicht.H) Ansicht.zeige(d.l.a.x, d.l.a.y); }
    else if (art === 'unfall') { Hand.klang(520, .18, 'square', .05); Hand.ruettel(60); if (tempo > 3) tempo = 3; }
    else if (art === 'gerettet') sag(`Piste ${d.p.nr}: Verletzte Person im Tal, ${Math.round(d.dauer)} Minuten nach dem Unfall.`);
    else if (art === 'spaet') sag(`Auf Piste ${d.p.nr} wartet jemand seit 45 Minuten auf Hilfe.`);
    else if (art === 'laeuft') { sag(`${d.l.name} läuft wieder.`); Hand.klang(660, .2); }
    else if (art === 'aper') { sag(`Piste ${d.p.nr} ist bei ${zahl(d.h)} m durchgefahren und gesperrt.`); Ansicht.pistenbild(S); }
    else if (art === 'lawine') { Hand.klang(50, .9, 'sawtooth', .15); tempo = 0; Ansicht.pistenbild(S); modal(`<h2>Lawine auf Piste ${d.p.nr}</h2><p>Ein Schneebrett ist auf die offene Piste abgegangen. Alle wurden gefunden, aber es steht in jeder Zeitung. Suche, Räumung und Anwalt: ${euro(35000)}.</p><p>Bei Stufe ${B.lawinenstufe(S)} reicht ein einzelner Skifahrer als Auslöser. Sprengen in der Früh hätte den Hang entladen, Sperren hätte nichts gekostet.</p><button class="knopf haupt" data-t="ok">Weiter</button>`); }
    else if (art === 'bruecke') { tempo = 0; modal(`<h2>Unfall am ${d.l.name}</h2><p>Der Sicherheitskreis war überbrückt. Das Seil sprang aus der Rolle und die Bahn lief weiter, bis jemand den Not-Halt drückte. Die Aufsicht verhängt ${euro(25000)} Strafe.</p><p>Genau für diesen Fall hängt der Bruchstab im Kreis: Er kann nur schützen, wenn niemand die Kette kurzschließt.</p><button class="knopf haupt" data-t="ok">Weiter</button>`); }
    alles();
  }

  // --- Störung ------------------------------------------------------------------------------------------------------------
  function stoer(l) { stand = l; zone = 'steuerung'; $('#stoer').hidden = false; oeffne(null); stoerBild(); }
  function stoerZu() { stand = null; $('#stoer').hidden = true; alles(); }
  function schema(l) {
    const T = l.r.T, s = T.art === 'schlepp', gon = T.art === 'gondel', z = (k, x, y, w, h, tx, ty, n) => `<g class="zone ${zone === k ? 'an' : ''}" data-t="zone:${k}" role="button" aria-label="${n}"><rect class="fl" x="${x}" y="${y}" width="${w}" height="${h}"/>`, schild = (x, y, n) => `<rect class="sch" x="${x - n.length * 3.1 - 8}" y="${y - 13}" width="${n.length * 6.2 + 16}" height="19" rx="9.500"/><text x="${x}" y="${y + 1}">${n}</text></g>`;
    const st = l.r.steht, n = 'Stütze ' + st.z.st;
    return `<svg viewBox="0 0 360 232" preserveAspectRatio="xMidYMid meet"><defs><linearGradient id="h" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#8fc0e4"/><stop offset="1" stop-color="#e6f2f8"/></linearGradient></defs><path fill="url(#h)" d="M-200-100h760v400h-760z"/><path d="M130 110l70-62 40 30 52-60 80 70 200 40v120H100z" fill="#c4dcee"/><path d="M-200 232V188h330l110-62 60-44 60-6 200-10v170z" fill="#fbfdff"/><path d="M130 188l110-62 60-44-34 70-70 80h-90z" fill="#dce9f4"/>
      <path d="M112 128L222 72l92-40M112 140l110-56 92-38" stroke="#33414e" stroke-width="2" fill="none"/>
      ${z('steuerung', 0, 96, 60, 110)}<path d="M8 118h42v66H8z" fill="#e8eef3"/><path d="M8 118h42v7H8z" fill="#12355b"/><path d="M14 131h30v14H14z" fill="#16211b"/><path d="M17 138h20" stroke="#ffb938" stroke-width="2.500"/><circle cx="18" cy="154" r="3" fill="#1d7a49"/><circle cx="27" cy="154" r="3" fill="#ffc93c"/><circle cx="38" cy="156" r="5" fill="#d3222a"/><path d="M14 166h30M14 172h30M14 178h30" stroke="#b9c7d4" stroke-width="2"/>${schild(32, 212, 'Steuerung')}
      ${z('antrieb', 62, 96, 80, 82)}<path d="M66 188v-76h72v76z" fill="#b9c7d4"/><path d="M60 114l8-12h70l8 12z" fill="#12355b"/><path d="M72 122h60v66H72z" fill="#5b6d7e"/><circle cx="112" cy="134" r="16" fill="none" stroke="#ffc93c" stroke-width="5"/><path d="M112 118v32M96 134h32" stroke="#ffc93c" stroke-width="2.500"/><rect x="76" y="156" width="34" height="20" rx="4" fill="#2c7fb8"/><path d="M82 158v16M88 158v16M94 158v16M100 158v16" stroke="#1d5c88" stroke-width="2"/><path d="M110 166h14v-16" stroke="#dfe6ec" stroke-width="4" fill="none"/>${schild(103, 96, 'Antrieb')}
      ${z('spannung', 130, 168, 96, 62)}<path d="M140 206h74" stroke="#5a6a79" stroke-width="4"/><rect x="146" y="188" width="38" height="13" rx="3" fill="#d3222a"/><path d="M184 194h24" stroke="#dfe6ec" stroke-width="6"/><circle cx="154" cy="181" r="7" fill="#fff" stroke="#33414e" stroke-width="2"/><path d="M154 181l4-3" stroke="#d3222a" stroke-width="2"/>${schild(178, 222, 'Spannstation')}
      ${z('strecke', 196, 60, 66, 90)}<path d="M226 76v62" stroke="#5a6a79" stroke-width="7"/><path d="M204 76h44" stroke="#5a6a79" stroke-width="5"/>${[206, 219, 233, 246].map((x) => `<circle cx="${x}" cy="${82 - (x - 206) * .42}" r="6" fill="#23292f" stroke="#ffc93c" stroke-width="2"/>`).join('')}${schild(232, 154, n)}
      ${z('fahrzeuge', 148, 78, 48, 76)}${s ? '<circle cx="166" cy="104" r="8" fill="#33414e"/><path d="M166 112v34M152 146h28" stroke="#33414e" stroke-width="3.500"/>' : gon ? '<path d="M168 100v14" stroke="#33414e" stroke-width="3"/><rect x="150" y="114" width="36" height="34" rx="7" fill="#d3222a"/><rect x="154" y="119" width="28" height="14" rx="3" fill="#cfe8f7"/>' : '<path d="M168 100v34h-18v8h36" stroke="#33414e" stroke-width="4" fill="none"/><path d="M150 122h34" stroke="#e07b00" stroke-width="7"/>'}${schild(166, 74, s ? 'Gehänge' : 'Fahrzeuge')}
      ${z('berg', 286, 6, 74, 100)}<path d="M298 76V38h50v38z" fill="#e8eef3"/><path d="M292 40l8-12h46l8 12z" fill="#12355b"/><path d="M306 76V52h14v24z" fill="#33414e"/><circle cx="336" cy="58" r="6" fill="#d3222a"/><path d="M340 28V8M330 8h20" stroke="#33414e" stroke-width="2.500"/><circle cx="330" cy="8" r="4" fill="#33414e"/><circle cx="350" cy="8" r="4" fill="#33414e"/>${schild(318, 96, 'Bergstation')}</svg>`;
  }
  function stoerBild() {
    const l = stand, s = l.r.steht, n = Netz.leute.filter((a) => a.zust === 'lift' && a.lift === l).length * Netz.je, alt = $('#stoer .inhalt')?.scrollTop || 0;
    const zeile = (k, art) => { const X = (art === 'mess' ? Stoerung.PRUEF : Stoerung.TUN)[k], log = [...s.log].reverse().find((x) => x.k === k); return `<button class="arbeit ${art === 'tun' ? 'werk' : ''}" data-t="${art}:${k}"><span class="kopfz"><span><b>${X.name}</b></span><small>${X.min ? X.min + ' min' : ''}${X.euro ? (X.min ? ', ' : '') + euro(X.euro) : ''}</small></span>${log ? `<p>${log.t}</p>` : ''}</button>`; };
    $('#stoer').innerHTML = `<header><button class="rund" data-t="stoerzu" aria-label="Zurück zur Karte">${ic('zurueck')}</button><span><b>${l.name}</b><small>${uhr(s.bis)} Uhr, steht seit ${Math.round(s.bis - s.um)} Minuten</small></span></header>
      <div class="anzeige">${Stoerung.meldung(s, l)}</div><div class="schema" style="margin-top:10px">${schema(l)}</div>
      <div class="inhalt" style="flex:1;min-height:0;padding-top:12px"><h3>${zone === 'strecke' ? 'Stütze ' + s.z.st : zone === 'fahrzeuge' && l.r.T.art === 'schlepp' ? 'Gehänge' : Stoerung.ORTE[zone]}: messen und ansehen</h3>${Stoerung.pruefungen(l, zone).map((k) => zeile(k, 'mess')).join('')}<h3>Arbeiten</h3>${Stoerung.arbeiten(l, zone, s).map((k) => zeile(k, 'tun')).join('')}</div>
      <div class="fuss"><button class="knopf" data-t="notan" ${n < 1 ? 'disabled' : ''}>${n < 1 ? 'Strecke ist leer' : `${zahl(n)} Leute bergen<small>${Stoerung.FALL[s.fall].gesperrt && !s.getan.seilauf ? 'mit dem Seil, 40 min' : 'mit Notantrieb, 12 min'}</small>`}</button><button class="knopf haupt" data-t="probe">Probelauf<small>3 min</small></button></div>`;
    $('#stoer .inhalt').scrollTop = alt;
  }
  const notiz = (s, k, t) => { s.log.push({ k, t, um: uhr(s.bis) }); };
  function messen(k) {
    const l = stand, s = l.r.steht, X = Stoerung.PRUEF[k];
    if (X.spiel === 'kette') { const kon = Stoerung.kontakte(s.z, l), zu = Stoerung.geloest(s) || (s.getan.klemmefest && s.fall === 'klemm'); Hand.start('kette', { titel: 'Sicherheitskreis', k: kon, bruch: zu ? 99 : s.bruch }, (r) => { if (r && r.n) { Stoerung.dauert(s, S, r.n); const i = Object.keys(r.m).map(Number).sort((a, b) => a - b), an = i.filter((x) => r.m[x]), aus = i.filter((x) => !r.m[x]); notiz(s, k, [an.length && `24 V noch ${an[an.length - 1] ? 'nach ' + kon[an[an.length - 1] - 1] : 'am Netzteil'}`, aus.length && `0 V schon nach ${kon[aus[0] - 1]}`].filter(Boolean).join(', ') + '.'); } stoerBild(); }); return; }
    Stoerung.dauert(s, S, X.min); notiz(s, k, Stoerung.befund(s, l, k)); stoerBild();
  }
  function arbeiten(k, zusatz) {
    const l = stand, s = l.r.steht, X = Stoerung.TUN[k];
    if (X.wahl && zusatz === undefined) { modal(`<h2>Welche Klemme nachziehen?</h2>${Stoerung.kontakte(s.z, l).map((n, i) => `<button class="arbeit" data-t="tun:${k}:${i}">${n}</button>`).join('')}<button class="knopf" data-t="ok">Abbrechen</button>`); return; }
    if (X.wahl) modalWeg();
    if (k === 'bruecke') { l.bruecke = S.zeit + 60 + Math.random() * 140; if (!['seil', 'stab'].includes(s.fall) && Math.random() < .45) l.bruecke = 0; s.fertigUm = Math.max(s.bis, S.zeit) + 2; sag('Der Sicherheitskreis ist überbrückt.'); return stoerZu(); }
    if (X.euro && !leisten(X.euro)) return; if (X.euro) { S.heute.reparatur += X.euro; s.kosten += X.euro; }
    const F = Stoerung.FALL[s.fall], hilft = F.loes.includes(k) && (!X.wahl || Number(zusatz) === s.bruch);
    const fertig = (g) => {
      if (g === null) { stoerBild(); return; }
      const extra = g < .5 ? 8 : 0; Stoerung.dauert(s, S, X.min + extra);
      if (hilft && g >= .35) s.getan[k] = 1; if (!hilft) s.umweg++;
      const n = X.wahl ? Stoerung.kontakte(s.z, l)[zusatz] + ': ' : '';
      notiz(s, k, n + (g >= .95 ? 'Erledigt, sauber gearbeitet.' : g >= .5 ? 'Erledigt.' : g >= .35 ? 'Erledigt, mit Nacharbeit.' : 'Das sitzt nicht. Noch einmal.')); s.note = (s.note ?? 1) * (.75 + .25 * Math.max(0, g)); stoerBild();
    };
    if (X.spiel) Hand.start(X.spiel, X.p, fertig, X.p.titel || X.name); else fertig(1);
  }
  function probe() {
    const l = stand, s = l.r.steht, F = Stoerung.FALL[s.fall]; Stoerung.dauert(s, S, 3);
    if (!Stoerung.geloest(s)) { Hand.klang(170, .35, 'square', .06); sag('Die Bahn ruckt an und bleibt wieder stehen. Dieselbe Meldung.'); stoerBild(); return; }
    s.fertigUm = s.bis; S.behoben++; l.zustand = Math.min(100, l.zustand + 6 + 10 * (s.note ?? 1)); const min = Math.round(s.bis - s.um); Hand.klang(520, .15); setTimeout(() => Hand.klang(780, .25), 140);
    stoerZu(); tempo = 0; modal(`<h2>${l.name} läuft um ${uhr(s.fertigUm)} wieder an</h2><p>${F.warum}</p><div class="masse"><div><small>Stillstand</small><b>${min} min</b></div><div><small>Teile</small><b>${euro(s.kosten)}</b></div><div><small>Arbeiten ohne Wirkung</small><b>${s.umweg}</b></div></div><button class="knopf haupt" data-t="ok">Weiter</button>`, () => { tempo = 1; alles(); });
  }
  function bergen() { const l = stand, s = l.r.steht, schwer = Stoerung.FALL[s.fall].gesperrt && !s.getan.seilauf; Stoerung.dauert(s, S, schwer ? 40 : 12); if (schwer) { S.heute.reparatur += 1800; B.zahle(S, 1800); } for (const a of Netz.leute) if (a.zust === 'lift' && a.lift === l) { a.zust = 'dorf'; a.laune = Math.max(5, a.laune - (schwer ? 22 : 6)); } sag(schwer ? 'Bergwacht holt die Leute einzeln herunter: 1.800 €.' : 'Mit dem Dieselantrieb kriecht die Bahn leer.'); stoerBild(); }

  // --- Befehle --------------------------------------------------------------------------------------------------------------
  function menue() { modal(`<h2>Pistenkaiser</h2><p>Saison ${S.saison}. Gespeichert wird abends und in der Früh.${S.phase === 'tag' ? ' Verlässt du das Spiel jetzt, beginnt dieser Tag noch einmal.' : ''}</p><button class="knopf haupt" data-t="ok">Weiterspielen</button><button class="knopf" data-t="ton">Ton ${window.STUMM ? 'einschalten' : 'ausschalten'}</button><button class="knopf" data-t="neufrage">Neues Skigebiet</button><button class="knopf" data-t="heim">Zur Spieleauswahl</button>`); }
  function neustart() { S = B.neu(); A.naturAlt = null; Netz.leute = []; Ansicht.gelaende(S); B.speichere(S); $('#modal').hidden = true; modalZu = null; oeffne(null); alles(); begruessung(); }
  function begruessung() { modal(`<h2>Opas Schlepper gehört jetzt dir</h2><p>Ein Bügellift aus den Siebzigern, eine Piste mit alten Schneekanonen, eine Pistenraupe und ${euro(S.geld)}. Drumherum ist noch Wiese.</p><p>Am Abend baust du und teilst die Nachtschicht ein: Schnee machen, Pisten walzen, Lifte warten. Am Tag kommen die Gäste, und irgendetwas geht immer kaputt.</p><button class="knopf haupt" data-t="ok">Den Berg ansehen</button>`); }
  function tu(t) {
    const [k, a, b] = t.split(':');
    ({
      ok: modalWeg, menue, heim: () => Bande.home(), ton: () => { window.STUMM = !window.STUMM; try { localStorage.setItem('pistenkaiser.stumm', window.STUMM ? 1 : ''); } catch (e) { /* egal */ } menue(); },
      neufrage: () => modal('<h2>Wirklich neu anfangen?</h2><p>Das jetzige Skigebiet wird gelöscht.</p><button class="knopf rot" data-t="neustart">Löschen und neu anfangen</button><button class="knopf haupt" data-t="ok">Behalten</button>'), neustart,
      blatt: () => oeffne(a === blatt && !b ? null : a || null, b), tempo: () => { tempo = +a; nav(); },
      nacht: nachtStart, auf: tagAuf, ruhetag: () => { $('#modal').hidden = true; B.tagStart(S); for (const p of S.pisten) p.r.unfall = null; schluss(); },
      bau: () => bauStart(a, b), bauab: () => { const w = blatt; bauEnde(); }, bauneu: () => { A.entwurf = { art: 'piste', punkte: [] }; bauBlatt(); }, bauok: bauOk,
      kauf: () => { const K = B.KAUF[a]; if (!leisten(K.preis)) return; if (a === 'raupe') S.raupen++; if (a === 'winde') S.winden++; if (a === 'teich') { S.speicher += 6000; S.wasser += 2000; Ansicht.szene(S); } if (a === 'trupp') S.trupps++; if (a === 'leitstelle') S.leitstelle = true; if (a === 'skischule') { S.skischule = true; Ansicht.szene(S); } sag(`${K.name}: gekauft.`); speichern(); alles(); },
      offen: () => { const p = piste(a); if (!p.offen && B.aper(p).length) { sag('Zu wenig Schnee. Unter 15 cm schauen Steine durch.'); return; } p.offen = !p.offen; Netz.nutzen(S); Ansicht.pistenbild(S); speichern(); alles(); },
      loffen: () => { const l = lift(a); l.offen = !l.offen; Netz.nutzen(S); speichern(); alles(); },
      walze: () => { piste(a).plan.walze = b; speichern(); alles(); }, schnei: () => { const p = piste(a).plan; p.schnei = b !== '0'; if (b !== '0') p.mix = +b; speichern(); alles(); },
      kanonen: () => { const p = piste(a); if (!leisten(B.kanonenPreis(p))) return; p.kanonen = B.kanonenVoll(p); p.plan.schnei = true; p.plan.offenBald = !p.offen; Ansicht.szene(S); speichern(); alles(); },
      wartung: () => { const l = lift(a); if (l.gewartet === S.tag || !leisten(wartpreis(l))) return; warte(l); speichern(); alles(); },
      preis: () => { S.preis = Berg.klemm(S.preis + +a, 6, 120); speichern(); alles(); }, kredit: () => { S.kredit = 175500; S.geld += 150000; speichern(); alles(); },
      weg: () => { const x = a === 'p' ? piste(b) : lift(b); modal(`<h2>${x.name} ${a === 'p' ? 'auflassen' : 'abbauen'}?</h2><p>${a === 'p' ? 'Die Kosten sind verloren, der Wald wächst wieder zu.' : `Der Schrottwert ist ${euro(x.wert * .35)}.`}</p><button class="knopf rot" data-t="wegja:${a}:${b}">${a === 'p' ? 'Auflassen' : 'Abbauen'}</button><button class="knopf" data-t="ok">Behalten</button>`); },
      wegja: () => { modalWeg(); if (a === 'p') { S.pisten = S.pisten.filter((p) => p.id !== b); S.huetten = S.huetten.filter((h) => h.piste !== b); } else { S.geld += Math.round(lift(b).wert * .35); S.lifte = S.lifte.filter((l) => l.id !== b); } Netz.vernetze(S); Netz.nutzen(S); Ansicht.szene(S); oeffne(a === 'p' ? 'pisten' : 'lifte'); speichern(); alles(); },
      selbst: () => { const p = piste(a), f = []; for (let i = 0; i <= 24; i++) f.push((Netz.stelle(p, i / 24 * p.r.L).x - p.r.P[0].x) / 420); Hand.start('raupe', { form: f }, (r) => { if (r) { p.plan.selbst = Math.max(.05, Berg.klemm(r.note, 0, 1)); sag(`${zahl(r.flaeche * 100)} % der Piste gewalzt, ${r.loch} von 6 dünnen Stellen gefüllt${r.schnitt ? `, ${r.schnitt}× angefahren` : ''}.`); p.seg.forEach((s) => { s.t += r.loch * .4; }); speichern(); } alles(); }, `Nachtschicht auf Piste ${p.nr}`); },
      spreng: () => { const p = piste(a); if (!leisten(2400)) return; Hand.start('sprengen', { saat: p.nr }, (g) => { if (g >= 1) { S.heute.gesprengt[p.id] = 1; sag(`Der Hang über Piste ${p.nr} ist entladen.`); } else if (g !== null) sag('Der Hang ist noch geladen.'); speichern(); alles(); }, `Sprengflug über Piste ${p.nr}`); },
      walzalle: () => { for (const p of S.pisten) if ((p.steil <= .45 || S.winden) && !p.plan.selbst) p.plan.walze = a; speichern(); alles(); },
      schneialle: () => { for (const p of S.pisten) if (p.kanonen) { p.plan.schnei = a !== '0'; if (a !== '0') p.plan.mix = +a; } speichern(); alles(); },
      wartalle: () => { const L = wartliste(); if (!leisten(L.reduce((s, l) => s + wartpreis(l), 0))) return; for (const l of L) warte(l); speichern(); alles(); },
      lichtbau: () => { const p = piste(a); if (!leisten(B.lichtPreis(p))) return; p.licht = true; Ansicht.szene(S); sag(`Piste ${p.nr} hat Flutlicht.`); speichern(); alles(); },
      licht: () => { const p = piste(a).plan; p.licht = p.licht === false; speichern(); alles(); },
      umbau: () => { const l = lift(a), u = umbauten(l).find((x) => x.k === b); if (!u) return; modal(`<h2>${l.name} umbauen?</h2><p>Statt „${l.r.T.name}“ steht hier bald „${u.T.name}“. Die alten Teile sind schon eingerechnet, bis zur Früh ist alles fertig.</p><button class="knopf haupt" data-t="umbauja:${a}:${b}">Für ${euro(u.preis)} umbauen</button><button class="knopf" data-t="ok">So lassen</button>`); },
      umbauja: () => { const l = lift(a), u = umbauten(l).find((x) => x.k === b); if (!u || !leisten(u.preis)) return; modalWeg(); l.wert = Netz.liftMass(b, l.a, l.b).kosten; l.typ = b; l.zustand = 100; delete l.alt; Netz.richteLift(l); Netz.vernetze(S); Netz.nutzen(S); Ansicht.szene(S); Hand.klang(520, .15); sag(`${l.name} ist umgebaut.`); speichern(); alles(); },
      anlass: anlassFrage,
      zusagen: () => { const N = Anlass.da(S), o = N.angebot; if (!o) return; if (a) o.satz = +a; N.fix.push(o); N.angebot = null; modalWeg(); speichern(); alles(); },
      absagen: () => { Anlass.da(S).angebot = null; modalWeg(); speichern(); alles(); },
      vorlauf: () => { const o = Anlass.heute(S).find((x) => x.k === 'rennen'); if (!o) return; Hand.start('abfahrt', { art: 'rennen' }, (r) => { if (r) { o.vorlauf = Berg.klemm(r.note, 0, 1); sag(`${komma(r.zeit, 2)} Sekunden${r.fehl ? `, ${r.fehl} ${r.fehl > 1 ? 'Tore' : 'Tor'} verpasst` : ', alle Tore'}. ${r.note > .8 ? 'Der Verband ist begeistert.' : r.note > .4 ? 'Das kann sich sehen lassen.' : 'Der Verband schaut höflich weg.'}`); speichern(); } alles(); }, `Vorlaufen auf Piste ${piste(o.p).nr}`); },
      retten: () => { const p = piste(a), u = p.r.unfall; if (!u || u.team || B.freieTeams(S) < 1) return; Hand.start('abfahrt', { art: 'akia' }, (r) => { if (r && B.schicke(S, p)) { u.rest = 4 + (1 - Berg.klemm(r.note, 0, 1)) * 16; sag(r.fehl ? `${r.fehl}× angeeckt. Unten in ${Math.round(u.rest)} Minuten.` : `Sauber gefahren. Unten in ${Math.round(u.rest)} Minuten.`); } alles(); }, `Akia auf Piste ${p.nr}`); },
      akia: () => { const p = piste(a); if (!B.schicke(S, p)) sag('Alle Teams sind unterwegs.'); rufe(); },
      stoer: () => stoer(lift(a)), stoerzu: stoerZu, zone: () => { zone = a; stoerBild(); $('#stoer .inhalt').scrollTop = 0; }, mess: () => messen(a), tun: () => arbeiten(a, b), probe, notan: bergen,
    })[k]?.();
  }
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-t]'); if (b && !b.disabled) tu(b.dataset.t); });
  function schluss() { const R = B.tagEnde(S); Ansicht.pistenbild(S); B.speichere(S); alles(); abendbericht(R); }

  // --- Laufen -------------------------------------------------------------------------------------------------------------------
  function bild(t) {
    requestAnimationFrame(bild); const dt = Math.min(.05, (t - vorher) / 1000 || 0); vorher = t;
    if (!$('#spiel').hidden || !$('#stoer').hidden) return;
    const laeuft = S.phase === 'tag' && tempo && !pause && $('#modal').hidden;
    if (laeuft) {
      const n = Math.ceil(tempo / 2); let aus = false; for (let i = 0; i < n && !aus && $('#modal').hidden; i++) aus = B.tick(S, dt * tempo / n, ereignis);
      takt += dt; if (takt > .5) { takt = 0; kopf(); rufe(); if (blatt && blatt !== 'wetter' && performance.now() - (bild.b || 0) > 2000 && !finger.size) { bild.b = performance.now(); zeichneBlatt(); } }
      if (Math.floor(S.zeit / 60) !== bild.h) { bild.h = Math.floor(S.zeit / 60); Ansicht.pistenbild(S); }
      if (aus) schluss();
    }
    if (S.phase !== 'tag' && !A.nachtlauf) A.nacht += ((S.phase === 'abend' && !A.modus ? .3 : 0) - A.nacht) * Math.min(1, dt * 4); else if (!A.nachtlauf) A.nacht = 0;
    Ansicht.male(S, laeuft || S.phase !== 'tag' ? dt : 0, S.phase === 'tag' || S.phase === 'morgen' ? B.wetter(S) : null);
  }
  Bande.onPause?.((v) => { pause = v; }); document.addEventListener('visibilitychange', () => { if (document.hidden && S.phase === 'tag') { tempo = 0; nav(); } });
  try { window.STUMM = !!localStorage.getItem('pistenkaiser.stumm'); } catch (e) { /* egal */ }
  const erst = !S; if (erst) S = B.neu();
  Ansicht.start(cv); Ansicht.gelaende(S); alles(); if (erst) { B.speichere(S); begruessung(); }
  window.SPIEL = { get S() { return S; }, tu, ereignis, stoer, get tempo() { return tempo; }, set tempo(v) { tempo = v; } };
  requestAnimationFrame(bild);
})();
