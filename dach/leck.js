/* Wo läuft das Wasser? Zwei Dachmodelle als Raster: steil (Ziegel, Schiefer) und flach.
   Regen oder Schlauch laufen außen Feld für Feld hinunter. Defekte lassen Wasser hinein, innen läuft es weiter und tropft oft woanders herunter.
   Nichts davon steht als Text im Fall: Tropfstelle, Holzfeuchte und Schlauchprobe werden aus den Defekten gerechnet.
   Steil: x 0..11 von links, y 0 = Traufe bis 8 = First. Flach: x 0..11, y 0..8, kein oben und unten. */
(() => {
  const { rnd, ri, wahl, misch, enge } = Hand;
  const BX = 12, BY = 9, k = (x, y) => `${x},${y}`;
  // Pfetten: hier staut sich Wasser, das am Sparren herunterläuft, und tropft ab
  const PFETTE = [4, 0];

  const objAn = (h, x, y) => h.obj.find((o) => o.z.some(([a, b]) => a === x && b === y));
  /** Nächstes Feld außen, null = in der Rinne. */
  function weiter(h, x, y) {
    if (y < 0) return null;
    const o = objAn(h, x, y);
    if (o && o.t === 'kehle') { const i = o.z.findIndex(([a, b]) => a === x && b === y); return o.z[i + 1] || [x, -1]; }
    const ke = h.obj.find((q) => q.t === 'kehle');
    if (ke && ke.z.some(([a, b]) => b === y && x > a)) return [x - 1, y];
    const u = objAn(h, x, y - 1);
    if (u && (u.t === 'kamin' || u.t === 'fenster')) { const xs = u.z.map((q) => q[0]), l = Math.min(...xs) - 1, r = Math.max(...xs) + 1; if (o === u) return [x, y - 1]; return x - l <= r - x ? [x - 1, y] : [x + 1, y]; }
    return [x, y - 1];
  }
  /** Quelle: { regen: 1..3, wind: 'West'|'Ost'|null, stau, frost } oder { schlauch: [x, y] }. */
  function wasser(h, q) {
    const f = {}, spur = {};
    const lauf = (x, y, m) => { let n = 0, p = [x, y]; while (p && p[1] >= 0 && n++ < 40) { f[k(...p)] = (f[k(...p)] || 0) + m; p = weiter(h, ...p); } if (p && p[1] < 0) f.rinne = (f.rinne || 0) + m; };
    if (q.schlauch) for (let dx = -1; dx <= 1; dx++) { const x = q.schlauch[0] + dx; if (x >= 0 && x < BX) lauf(x, q.schlauch[1], dx ? 4 : 7); }
    else if (q.regen) for (let x = 0; x < BX; x++) for (let y = 0; y < BY; y++) lauf(x, y, q.regen);
    const ein = h.D.filter((d) => {
      const D = DEFEKT[d.id]; if (d.fest || D.trocken) return D.trocken && !d.fest && q.frost && D.frost;
      if (D.stau) return !!q.stau;
      const nass = (f[d.id === 'rinnevoll' ? 'rinne' : k(d.x, d.y)] || 0);
      if (q.schlauch) { const nah = Math.abs(q.schlauch[0] - d.x) <= 1 && q.schlauch[1] === d.y; if (D.wind) return nah; if (D.schwall) return nass >= 7; return nass >= 4 || nah; }
      if (!q.regen) return false;
      if (D.wind) return q.wind === h.wetter; if (D.schwall) return q.regen >= 3; return nass > 0;
    });
    const wege = ein.map((d) => innen(h, d)).filter((w) => w.tropf);
    wege.forEach((w) => w.weg.forEach(([x, y]) => { spur[k(x, y)] = 1; }));
    return { f, ein, wege, tropf: wege.map((w) => w.tropf), spur };
  }
  /** Weg im Inneren: von der Stelle des Defekts bis dorthin, wo es tropft. */
  function innen(h, d) {
    const D = DEFEKT[d.id];
    if (D.flaeche) return { d, weg: [], tropf: [d.x, d.y] };
    if (h.art === 'flach') { const weg = [[d.x, d.y]]; let [x, y] = [d.x, d.y], n = 0; const [zx, zy] = h.durch; while ((x !== zx || y !== zy) && n++ < 30) { if (Math.abs(zx - x) > Math.abs(zy - y)) x += Math.sign(zx - x); else y += Math.sign(zy - y); weg.push([x, y]); } return { d, weg, tropf: [zx, zy] }; }
    let { x, y } = d; const weg = [[x, y]];
    // Unterdach hält das Wasser und führt es zur Traufe, außer es hat selbst ein Loch
    if (h.ud && !D.stau) { const l = h.udloch.find(([a, b]) => a === x && b <= y); if (!l) return { d, weg, tropf: null }; while (y > l[1]) { y--; weg.push([x, y]); } }
    // Vom Loch auf die Latte, an ihr entlang zum nächsten Sparren (ungerade Spalte), dann hinunter bis zur Pfette
    if (x % 2 === 0) { x += x >= BX - 1 || (x > 0 && d.links) ? -1 : 1; weg.push([x, y]); }
    const ziel = PFETTE.find((p) => p <= y); while (y > ziel) { y--; weg.push([x, y]); }
    return { d, weg, tropf: [x, y] };
  }

  /** Defekte. wer: was man beim Hinsehen an der Stelle sieht. boden: vom Boden aus zu erkennen. */
  const DEFEKT = {
    ziegelriss: { sicht: 'Ein Ziegel hat einen Haarriss, quer durch bis zum Falz. Mit dem Knöchel klingt er dumpf.' },
    rutsch: { boden: 1, sicht: 'Ein Ziegel ist aus der Latte gerutscht. Seine Nase ist abgebrochen, darunter sieht man Holz.' },
    kappe: { wind: 1, sicht: 'Die Fuge über dem Kaminblech ist spröde. Zwischen Putz und Leiste passt eine Münze.' },
    nacken: { schwall: 1, sicht: 'Hinter dem Kamin liegt ein Polster aus nassem Laub. Das Blech darunter ist nur eine Handbreit hoch.' },
    fensterlaub: { schwall: 1, sicht: 'Die Rinne über dem Dachfenster ist voll mit Nadeln und Moos.' },
    fensterblech: { sicht: 'Am unteren Eck ist das Eindeckblech eingerissen.' },
    manschette: { sicht: 'Der Gummi rund um das Lüftungsrohr ist hart und rundum eingerissen.' },
    kehleloch: { sicht: 'Unter dem Laub hat das Kehlblech ein Loch, so groß wie ein Fingernagel. Daneben ist es weiß zerfressen.' },
    kehlevoll: { schwall: 1, sicht: 'In der Kehle steckt ein abgebrochener Ast, davor staut sich Moos über die Blechkante.' },
    first: { wind: 1, sicht: 'Zwei Firststeine sind locker, der Mörtel darunter ist zu Sand zerfallen.' },
    antenne: { sicht: 'Die Dichtung am Antennenmast ist hochgerutscht. Man sieht am Rohr vorbei ins Dunkle.' },
    nageldurch: { sicht: 'Ein Nagelkopf hat sich durch den Schiefer gearbeitet, der Stein ist angebohrt.', },
    eis: { stau: 1, sicht: 'Über der Dachrinne ist ein breiter Rand aus Eis. Dahinter steht Wasser. Weiter oben ist der Schnee schon weg.' },
    rinnevoll: { schwall: 1, flaeche: 1, boden: 1, sicht: 'Die Rinne ist bis zum Rand voll Laub, im Einlauf wächst ein kleiner Ahorn.' },
    kupfer: { flaeche: 1, sicht: 'Im Boden der Zinkrinne sind lauter kleine Löcher, genau unter dem Kupferblech der Gaube. Weiter vorne ist die Rinne heil.' },
    kondens: { trocken: 1, frost: 1, sicht: '' },
    abluft: { trocken: 1, frost: 1, sicht: '' },
    marder: { sicht: 'Ein Ziegel ist angehoben, an der Kante hängen graue Haare. Darunter fehlt die Dämmung.' },
    // flach
    naht: { sicht: 'Mit der Nadel rutscht man an der Naht hinein, gut handbreit.' },
    gully: { sicht: 'Der Flansch vom Gully ist lose, die Bahn lässt sich dort mit dem Finger anheben.' },
    attika: { schwall: 1, sicht: 'Die Bahn am Rand ist abgerutscht. Sie steht nur mehr drei Zentimeter hoch.' },
    kuppel: { sicht: 'Am Eck der Lichtkuppel ist die Bahn beim Hochführen gerissen.' },
    schraube: { sicht: 'Eine vergessene Schraube steckt in der Bahn. Ringsum ein kreisrundes Loch.' },
    blase: { trocken: 1, sicht: '' },
    regenrohr: { trocken: 1, frost: 1, sicht: '' },
  };

  const harmlos = { steil: ['Moos am unteren Rand. Schön ist es nicht, dicht ist es trotzdem.', 'Alles sitzt. Der Ziegel klingt hell.', 'Ein paar Flechten, darunter ist alles heil.', 'Die Falze greifen sauber ineinander.', 'Verwittert, aber fest.', 'Hier hat jemand vor Jahren einen Ziegel getauscht, er ist heller. Sitzt gut.'], schiefer: ['Der Stein klingt hell und sitzt fest.', 'Silbrig verwittert, sonst heil.', 'Alle Kanten sauber überdeckt.', 'Ein Haken ist neuer als die anderen. Hält.'], flach: ['Bahn sitzt, die Beschieferung ist gut.', 'Etwas Staub und Laub. Trocken.', 'Hier stand schon einmal Wasser, ein grauer Rand. Naht ist zu.', 'Eine Blase, handgroß und prall. Sie ist zu.', 'Fest verklebt.'] };

  /** Neues Haus mit Defekten. o: { art, ud, D: [Defektnamen], alt: Zahl alter Spuren } */
  function haus(o) {
    const h = { art: o.art || 'steil', deck: o.deck || 'ziegel', ud: !!o.ud, udloch: [], obj: [], D: [], alt: [], wetter: wahl(['West', 'Ost']), saat: ri(1, 9999), s: {}, neigung: o.neigung || ri(28, 42) };
    const zelle = (t, x, y, w = 1, hh = 1) => { const z = []; for (let a = 0; a < w; a++) for (let b = 0; b < hh; b++) z.push([x + a, y + b]); const e = { t, z, x, y, w, h: hh }; h.obj.push(e); return e; };
    if (h.art === 'flach') { zelle('gully', ri(8, 10), ri(6, 7)); zelle('kuppel', ri(3, 5), ri(3, 4), 2, 2); h.durch = [ri(0, 1), ri(1, 7)]; if (objAn(h, ...h.durch)) h.durch = [0, 2]; h.naehte = [2, 5, 8]; } else {
      const li = Math.random() < 0.5, kx = li ? ri(1, 3) : ri(6, 7), fx = li ? ri(6, 7) : ri(1, 3);
      zelle('kamin', kx, ri(5, 6)); zelle('fenster', fx, ri(2, 4), 1, 2); if (o.kehle) h.obj.push({ t: 'kehle', z: [[11, 8], [11, 7], [10, 6], [10, 5], [10, 4], [9, 3], [9, 2], [9, 1], [8, 0]] });
      zelle('rohr', li ? 5 : 4, ri(6, 7)); if (o.antenne || (o.D || []).includes('antenne')) zelle('antenne', o.kehle ? 0 : 10, 7);
    }
    (o.D || []).forEach((id) => setz(h, id)); if (h.ud && !h.udloch.length && !o.dicht) h.D.filter((d) => !DEFEKT[d.id].trocken && !DEFEKT[d.id].flaeche && !DEFEKT[d.id].stau).forEach((d) => h.udloch.push([d.x, Math.max(0, d.y - ri(0, 2))]));
    // Alte, längst trockene Spuren führen in die Irre, wenn man nur schaut und nicht misst
    if (h.art === 'steil') for (let i = 0; i < (o.alt || 0); i++) for (let v = 0; v < 40; v++) { const x = ri(0, 5) * 2 + 1, y = ri(5, 8); if (h.D.some((d) => Math.abs(d.x - x) < 3)) continue; const w = []; for (let b = y; b >= 4; b--) w.push([x, b]); h.alt.push(w); break; }
    return h;
  }
  function setz(h, id, neben) {
    const O = (t) => h.obj.find((q) => q.t === t), frei = (u, ob) => { for (let i = 0; i < 300; i++) { const x = ri(0, BX - 1), y = ri(u, ob), ke = O('kehle'); if (objAn(h, x, y) || h.D.some((d) => Math.hypot(d.x - x, d.y - y) < 3.5) || (ke && ke.z.some(([a, b]) => b === y && x >= a - 1))) continue; return [x, y]; } return [1, 3]; };
    let p; const K = O('kamin'), W = O('fenster'), G = O('gully'), U = O('kuppel');
    switch (id) {
      case 'kappe': p = [K.x, K.y]; break; case 'nacken': p = [K.x, Math.min(8, K.y + 1)]; break; case 'fensterlaub': p = [W.x, W.y + 2]; break; case 'fensterblech': p = [W.x, W.y]; break;
      case 'manschette': p = [O('rohr').x, O('rohr').y]; break; case 'kehleloch': p = O('kehle').z[ri(3, 6)]; break; case 'kehlevoll': p = O('kehle').z[ri(4, 7)]; break; case 'first': p = [ri(2, 8), 8]; break; case 'antenne': p = [O('antenne').x, O('antenne').y]; break;
      case 'eis': p = [ri(2, 8), 1]; break; case 'rinnevoll': case 'kupfer': p = [ri(2, 8), 0]; break; case 'kondens': case 'abluft': p = [ri(3, 7), 7]; break;
      case 'naht': { const y = wahl(h.naehte); let x = ri(3, 11); while (objAn(h, x, y) || (G.x === x && G.y === y)) x = ri(3, 11); p = [x, y]; break; } case 'gully': p = [G.x, G.y]; break; case 'attika': p = [ri(3, 9), 8]; break; case 'kuppel': p = [U.x + ri(0, 1), U.y + ri(0, 1)]; break; case 'schraube': do p = frei(1, 7); while (h.naehte.includes(p[1]) || p[0] < 3); break; case 'blase': p = [ri(3, 9), 1]; break; case 'regenrohr': p = [...h.durch]; break;
      default: p = frei(2, 7);
    }
    h.D.push({ id, x: p[0], y: p[1], links: Math.random() < 0.5 });
  }

  /** Wetter, bei dem der Kunde den Schaden sieht. */
  const WANN = { immer: { regen: 1 }, stark: { regen: 3 }, wind: (h) => ({ regen: 2, wind: h.wetter }), stau: { stau: 1 }, frost: { frost: 1 } };
  const wann = (h, d) => { const D = DEFEKT[d.id]; return D.trocken ? WANN.frost : D.stau ? WANN.stau : D.wind ? WANN.wind(h) : D.schwall ? WANN.stark : WANN.immer; };
  const offen = (h) => h.D.filter((d) => !d.fest && !d.harmlos && (DEFEKT[d.id].trocken || wasser({ ...h, D: [d] }, wann(h, d)).wege.length));
  /** Was tropft beim Kunden? Stellen am Boden darunter. */
  const flecken = (h) => h.D.filter((d) => !d.harmlos).map((d) => innen(h, d).tropf).filter(Boolean);

  const streu = (h, x, y) => { const s = Math.sin(h.saat * 12.9 + x * 78.2 + y * 37.7) * 43758.5; return s - Math.floor(s); };
  /** Holzfeuchte in % oder beim Flachdach der Zeigerausschlag 0..100. */
  function feuchte(h, x, y) {
    const s = streu(h, x, y); let nah = 0;
    h.D.forEach((d) => {
      const D = DEFEKT[d.id]; if (d.harmlos || (d.fest && d.getrocknet)) return;
      if (D.trocken && (d.id === 'kondens' || d.id === 'abluft')) { const e = d.id === 'kondens' ? enge((y - 3) / 4, 0, 1) : enge(1 - Math.hypot(d.x - x, (d.y - y) * 0.8) / 4, 0, 1); nah = Math.max(nah, e * 0.75); return; }
      if (d.id === 'regenrohr') { nah = Math.max(nah, 0); return; } if (D.stau) { nah = Math.max(nah, y <= 1 ? 0.8 : 0); return; } if (D.flaeche) { nah = Math.max(nah, y === 0 ? enge(1 - Math.abs(d.x - x) / 3, 0, 1) * 0.7 : 0); return; }
      const w = innen(h, d); if (!w.tropf) return; w.weg.forEach(([a, b]) => { const e = Math.hypot(a - x, b - y); nah = Math.max(nah, e < 0.1 ? 1 : e < 1.1 ? (h.art === 'flach' ? 0.6 : 0.28) : 0); });
    });
    return h.art === 'flach' ? Math.round(enge(12 + s * 12 + nah * 70, 0, 99)) : Math.round((12.4 + s * 1.8 + nah * (15 + s * 6)) * 10) / 10;
  }
  /** Text beim Hinsehen. ort: aussen, innen */
  function sehen(h, x, y, ort) {
    const d = h.D.find((q) => q.x === x && q.y === y && !q.fest && DEFEKT[q.id].sicht), ge = h.D.find((q) => q.x === x && q.y === y && q.fest), o = objAn(h, x, y);
    if (ort === 'aussen') {
      if (d && !['kupfer', 'rinnevoll'].includes(d.id)) return { t: DEFEKT[d.id].sicht, fund: d.id };
      if (ge) return { t: 'Hier habt ihr gearbeitet. Sitzt.' };
      const bl = h.D.find((q) => q.id === 'blase' && q.x === x && q.y === y); if (bl) return { t: 'Eine große Blase, weich. Die Nähte ringsum sind zu, sie ist trocken.' };
      if (o) return { t: { kamin: 'Kamin: Blech und Fuge sind heil.', fenster: 'Dachfenster: Der Eindeckrahmen sitzt, das Glas ist heil.', rohr: 'Lüftungsrohr: Die Manschette ist weich und dicht.', kehle: 'Kehlblech: sauber und ohne Löcher.', antenne: 'Antennenmast: Die Dichtung sitzt fest.', gully: 'Gully: frei, das Sieb steckt.', kuppel: 'Lichtkuppel: Die Bahn ist ringsum hochgeführt und fest.' }[o.t] };
      const l = harmlos[h.art === 'flach' ? 'flach' : h.deck === 'schiefer' ? 'schiefer' : 'steil']; return { t: l[Math.floor(streu(h, x, y) * l.length)] };
    }
    const f = feuchte(h, x, y), alt = h.alt.some((w) => w.some(([a, b]) => a === x && b === y)), ke = h.D.find((q) => ['kondens', 'abluft'].includes(q.id) && !q.fest);
    if (ke && f > 20) return { t: ke.id === 'kondens' ? 'Die Nagelspitzen haben Reif, das Holz ist schwarz gepunktet. Überall gleich, nirgends eine Laufspur.' : 'Das Holz ist rundherum schwarz. Ein Schlauch vom Badlüfter endet einfach hier zwischen den Sparren.' };
    if (alt) return { t: 'Eine braune Laufspur am Sparren.' }; if (f > 26) return { t: 'Eine dunkle Laufspur am Holz.' }; if (f > 16) return { t: 'Das Holz ist etwas dunkler als daneben.' }; return { t: x % 2 ? 'Sparren, hell und staubig.' : h.ud ? 'Unterdachbahn, straff gespannt.' : 'Man sieht die Ziegel von unten, dazwischen Tageslicht.' };
  }
  window.Leck = { BX, BY, PFETTE, DEFEKT, haus, setz, wasser, innen, offen, wann, flecken, feuchte, sehen, objAn, streu };
})();
