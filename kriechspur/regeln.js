/* Alle Regeln von Kriechspur, ohne Oberfläche. Läuft im Browser und in Node.
   Das Feld: BAHNEN Reihen, Spalte 0 ist der Start, ab Spalte ZIEL ist eine Schnecke im Ziel. */
(() => {
  const BAHNEN = 5, ZIEL = 12, STARTGELD = 100, GUTSCHEIN = 20, HAND = 3, HAND_MAX = 4, TROCKEN = 10, SPANNE = 0.95, WUERFE = 700;

  /* wurf: was sie beim Loskriechen erwischen kann */
  const SCHNECKEN = {
    conny: { name: 'Camping-Conny', kurz: 'Conny', wurf: [2], kann: 'Kriecht immer genau 2 Felder.' },
    graf: { name: 'Graf Schleim', kurz: 'Graf', wurf: [1, 2, 3], kann: 'Salz ist ihm wurscht. Er kriecht drüber.' },
    frosti: { name: 'Frosti', kurz: 'Frosti', wurf: [1, 2, 2], kann: 'Kriecht nur 1 oder 2, rutscht auf Schleim aber 2 weiter statt 1.' },
    heinz: { name: 'Häusl-Heinz', kurz: 'Heinz', wurf: [1, 1, 4], kann: 'Kriecht meistens 1. Wenn es drückt, gleich 4.' },
    gugl: { name: 'Gugl Hupf', kurz: 'Gugl', wurf: [1, 2, 3], kann: 'Frisst Salat im Vorbeikriechen und bleibt nicht stehen.' },
    didi: { name: 'Disco-Didi', kurz: 'Didi', wurf: [1, 2, 3], kann: 'Bier macht ihn nicht wirr, sondern doppelt so schnell.' },
    ritter: { name: 'Ritter Kriech', kurz: 'Ritter', wurf: [1, 2, 3], kann: 'Rempelt Schnecken, die ihm im Weg stehen, zur Seite.' },
    hilde: { name: 'Oma Hilde', kurz: 'Hilde', wurf: [1, 2, 3], kann: 'Kriecht 1 Feld weiter, wenn sie ganz allein Letzte ist.' },
  };
  /* ziel: worauf man es legt. feld = freies Feld, flaeche = irgendein Feld, schnecke, stups = Schnecke und Richtung */
  const DINGE = {
    salat: { name: 'Salat', ziel: 'feld', text: 'Lockt Schnecken an. Wer ihn frisst, bleibt stehen.' },
    salz: { name: 'Salz', ziel: 'feld', text: 'Da kriecht keine drüber. Alle machen einen Bogen.' },
    bier: { name: 'Bier', ziel: 'feld', text: 'Lockt an. Wer trinkt, kriecht beim nächsten Mal rückwärts.' },
    seife: { name: 'Schmierseife', ziel: 'flaeche', text: 'Macht 3 Felder hintereinander rutschig wie Schleim.' },
    kanne: { name: 'Gießkanne', ziel: 'flaeche', text: 'Spült 3 mal 3 Felder sauber: Schleim und alles, was herumliegt.' },
    chili: { name: 'Chili', ziel: 'schnecke', text: 'Diese Schnecke kriecht beim nächsten Mal doppelt so weit.' },
    lied: { name: 'Schlaflied', ziel: 'schnecke', text: 'Diese Schnecke verschläft ihren nächsten Zug.' },
    stups: { name: 'Stups', ziel: 'stups', text: 'Schiebt eine Schnecke eine Bahn zur Seite.' },
  };
  const WETTER = {
    normal: { name: 'Gemüsebeet', text: 'Alles normal. Schleim trocknet nach zwei Runden.' },
    regen: { name: 'Nieselregen', text: 'Schleim trocknet heute gar nicht.' },
    hitze: { name: 'Hitzewelle', text: 'Schleim ist gleich wieder trocken.' },
    party: { name: 'Gartenparty', text: 'Vom Vorabend steht noch Bier herum.' },
    buffet: { name: 'Salatbuffet', text: 'Drei Salatköpfe liegen schon auf der Bahn.' },
    streu: { name: 'Winterdienst', text: 'Vier Haufen Salz liegen schon auf der Bahn.' },
  };

  const FELDER = BAHNEN * ZIEL, nr = (l, c) => l * ZIEL + c;
  /* mulberry32, der Zustand steckt in o.z */
  const zufall = (o) => { let t = (o.z = (o.z + 0x6d2b79f5) | 0); t = Math.imul(t ^ (t >>> 15), 1 | t); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const wahl = (o, l) => l[Math.floor(zufall(o) * l.length)];
  const mische = (o, l) => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(zufall(o) * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };

  /* ---------- Die Rennbahn ----------
     b = { s: Schnecken [{id, l, c, wirr, chili, schlaf}], d: Ding je Feld oder 0, n: Schleim je Feld = Zug, bis zu dem er hält,
           t: Zugzähler, h: wie lange Schleim hält, k: Beutel mit den Nummern, die diese Runde noch kriechen } */
  const besetzt = (b, l, c) => { for (let i = 0; i < b.s.length; i++) if (b.s[i].l === l && b.s[i].c === c) return i; return -1; };
  const nass = (b, l, c) => c < ZIEL && b.n[nr(l, c)] > b.t;
  const geht = (b, i, l, c) => l >= 0 && l < BAHNEN && besetzt(b, l, c) < 0 && (c >= ZIEL || b.d[nr(l, c)] !== 'salz' || b.s[i].id === 'graf');
  /* Der Ritter rempelt zur Seite, wer vor ihm steht. Liefert die Bahn, in der die Gerempelte landet, oder -1. */
  const rempelt = (b, i, l, c) => {
    if (b.s[i].id !== 'ritter' || c >= ZIEL || besetzt(b, l, c) < 0) return -1;
    for (const m of l * 2 < BAHNEN - 1 ? [l + 1, l - 1] : [l - 1, l + 1]) if (m >= 0 && m < BAHNEN && besetzt(b, m, c) < 0 && b.d[nr(m, c)] !== 'salz') return m;
    return -1;
  };

  /* Welche Bahn nimmt Schnecke i als Nächstes? Futter vor Schleim vor trocken, bei Gleichstand geradeaus, dann zur Mitte. -1: kein Weg. */
  function wohin(b, i) {
    const { l, c } = b.s[i], mitte = (BAHNEN - 1) / 2, zu = l < mitte ? 1 : l > mitte ? -1 : c % 2 ? 1 : -1;
    let best = -1, wert = -1;
    for (const m of [l, l + zu, l - zu]) {
      if (!geht(b, i, m, c + 1) && !(m === l && rempelt(b, i, m, c + 1) >= 0)) continue;
      const d = c + 1 < ZIEL ? b.d[nr(m, c + 1)] : 0, w = d === 'salat' || d === 'bier' ? 2 : nass(b, m, c + 1) ? 1 : 0;
      if (w > wert) { wert = w; best = m; }
    }
    return best;
  }
  const letzte = (b) => { let m = 99; for (const s of b.s) if (s.c < m) m = s.c; return m; };

  /* Nimmt, was auf dem Feld liegt. Liefert true, wenn die Schnecke davon stehen bleibt. */
  function schmaus(b, i, ev) {
    const s = b.s[i]; if (s.c >= ZIEL) return false;
    const f = nr(s.l, s.c), d = b.d[f]; if (d !== 'salat' && d !== 'bier') return false;
    b.d[f] = 0; if (ev) ev.push({ e: d, i, l: s.l, c: s.c });
    if (d === 'salat') return s.id !== 'gugl';
    if (s.id === 'didi') s.chili = 1; else s.wirr = 1;
    return true;
  }
  /* Schnecke i kriecht mit Wurf w. Liefert true, wenn eine im Ziel ist. ev sammelt die Ereignisse für die Anzeige. */
  function kriech(b, i, w, ev) {
    const s = b.s[i]; b.t++;
    if (s.schlaf) { s.schlaf = 0; if (ev) ev.push({ e: 'schlaf', i }); return false; }
    let n = w;
    if (s.chili) { n *= 2; s.chili = 0; if (ev) ev.push({ e: 'chili', i }); }
    if (s.wirr) {
      s.wirr = 0; if (ev) ev.push({ e: 'wirr', i });
      while (n-- > 0 && s.c > 0 && besetzt(b, s.l, s.c - 1) < 0 && (b.d[nr(s.l, s.c - 1)] !== 'salz' || s.id === 'graf')) {
        b.n[nr(s.l, s.c)] = b.t + b.h; s.c--; if (ev) ev.push({ e: 'schritt', i, l: s.l, c: s.c, zurueck: 1 });
        if (schmaus(b, i, ev)) break;
      }
      return false;
    }
    if (s.id === 'hilde' && b.s.every((x) => x === s || x.c > s.c)) { n++; if (ev) ev.push({ e: 'oma', i }); }
    let rutsch = false;
    while (n > 0) {
      const l = wohin(b, i);
      if (l < 0) {
        // Rundherum zu. Liegt Salz davor, frisst sich der Schleim durch, sonst steht sie im Stau.
        const f = [s.l, s.l - 1, s.l + 1].find((m) => m >= 0 && m < BAHNEN && s.c + 1 < ZIEL && b.d[nr(m, s.c + 1)] === 'salz' && besetzt(b, m, s.c + 1) < 0);
        if (f !== undefined) { b.d[nr(f, s.c + 1)] = 0; if (ev) ev.push({ e: 'salzweg', i, l: f, c: s.c + 1 }); } else if (ev) ev.push({ e: 'stau', i });
        return false;
      }
      const vor = besetzt(b, l, s.c + 1);
      if (vor >= 0) { const v = b.s[vor]; b.n[nr(v.l, v.c)] = b.t + b.h; v.l = rempelt(b, i, l, s.c + 1); if (ev) ev.push({ e: 'rempel', i, j: vor, l: v.l, c: v.c }); schmaus(b, vor, ev); }
      if (s.c < ZIEL) b.n[nr(s.l, s.c)] = b.t + b.h;
      s.l = l; s.c++; n--;
      if (ev) ev.push({ e: 'schritt', i, l, c: s.c });
      if (s.c >= ZIEL) return true;
      if (schmaus(b, i, ev)) return false;
      if (!rutsch && nass(b, s.l, s.c)) { rutsch = true; n += s.id === 'frosti' ? 2 : 1; if (ev) ev.push({ e: 'rutsch', i, n: s.id === 'frosti' ? 2 : 1 }); }
    }
    return false;
  }
  const kopie = (b) => ({ s: b.s.map((x) => ({ ...x })), d: b.d.slice(), n: b.n.slice(), t: b.t, h: b.h, k: b.k.slice() });

  /* Kriecht zufällig bis ins Ziel. Liefert den Platz der Siegerin und die letzte Spalte. */
  function fertig(b, r) {
    for (let z = 0; z < 400; z++) {
      if (!b.k.length) b.k = b.s.map((_, i) => i);
      const j = Math.floor(zufall(r) * b.k.length), i = b.k[j]; b.k.splice(j, 1);
      if (kriech(b, i, wahl(r, SCHNECKEN[b.s[i].id].wurf))) break;
    }
    return b;
  }
  /* Chancen auf Sieg und Laterne für jede Schnecke, mit n ausgewürfelten Rennen. */
  function chancen(b, n, saat = 7) {
    const sieg = b.s.map(() => 0), last = b.s.map(() => 0), r = { z: saat };
    for (let k = 0; k < n; k++) { const e = fertig(kopie(b), r), m = letzte(e); e.s.forEach((s, i) => { if (s.c >= ZIEL) sieg[i]++; if (s.c === m) last[i]++; }); }
    return { sieg: sieg.map((x) => x / n), last: last.map((x) => x / n) };
  }
  /* Aus einer Chance wird eine Quote. 0 heißt: Darauf nimmt die Kröte nichts an. */
  function quote(p) {
    if (p < 0.004 || p > 0.9) return 0;
    const q = Math.min(25, SPANNE / p);
    return Math.max(1.1, q < 3 ? Math.floor(q * 10 + 1e-6) / 10 : q < 10 ? Math.floor(q * 2) / 2 : Math.floor(q));
  }
  function quoten(s) { const c = chancen(s.b, WUERFE, s.zug * 31 + s.rennen * 977 + 5); s.quoten = { sieg: c.sieg.map(quote), last: c.last.map(quote) }; }

  /* ---------- Die Partie ---------- */
  const RENNEN = 3;
  function neu(leute, { stark = 1, rennen = RENNEN, saat = (Math.random() * 2 ** 31) | 0 } = {}) {
    const s = { v: 1, z: saat, stark, rennen: 0, von: rennen, zug: 0, phase: 'start',
      p: leute.map((x) => ({ name: x.name, platz: x.platz, bot: !!x.bot, geld: STARTGELD, hand: [], gutschein: true, verlauf: [] })) };
    s.erster = Math.floor(zufall(s) * s.p.length);
    s.wetterplan = mische(s, Object.keys(WETTER).filter((w) => w !== 'normal')); s.wetterplan.unshift('normal');
    s.stall = mische(s, Object.keys(SCHNECKEN));
    rennstart(s); return s;
  }
  function rennstart(s) {
    s.rennen++; s.zug = 0; s.phase = 'zug'; s.dran = (s.erster + s.rennen - 1) % s.p.length; s.wetten = []; s.wetter = s.wetterplan[(s.rennen - 1) % s.wetterplan.length];
    // Jede kommt möglichst gleich oft dran: hinten anstellen, wer gelaufen ist.
    const los = s.stall.splice(0, 5); s.stall.push(...los); if (s.rennen > 1) mische(s, los);
    const b = s.b = { s: los.map((id, l) => ({ id, l, c: 0, wirr: 0, chili: 0, schlaf: 0 })), d: Array(FELDER).fill(0), n: Array(FELDER).fill(0), t: 0,
      h: s.wetter === 'regen' ? 999 : s.wetter === 'hitze' ? 2 : TROCKEN, k: los.map((_, i) => i) };
    const streu = { party: ['bier', 3], buffet: ['salat', 3], streu: ['salz', 4] }[s.wetter];
    if (streu) for (let i = 0, sp = mische(s, [3, 4, 5, 6, 7, 8, 9]); i < streu[1]; i++) b.d[nr(Math.floor(zufall(s) * BAHNEN), sp[i])] = streu[0];
    for (const p of s.p) { p.hand = mische(s, Object.keys(DINGE)).slice(0, HAND); p.gutschein = true; }
    quoten(s);
  }
  const frei = (b, l, c) => l >= 0 && l < BAHNEN && c >= 1 && c < ZIEL && besetzt(b, l, c) < 0 && !b.d[nr(l, c)];
  /* Ist dieser Zug erlaubt?
     { a: 'wette', art: 'sieg' | 'last', i, satz, gratis }, { a: 'ding', d, l, c } oder { a: 'ding', d, i, r }, { a: 'ruf', i } */
  function erlaubt(s, z) {
    const p = s.p[s.dran], b = s.b; if (s.phase !== 'zug') return false;
    if (z.a === 'wette') return !!(s.quoten[z.art] && s.quoten[z.art][z.i]) && (z.gratis ? p.gutschein : Number.isInteger(z.satz) && z.satz > 0 && z.satz <= p.geld);
    if (z.a === 'ruf') return b.k.includes(z.i);
    if (z.a !== 'ding' || !p.hand.includes(z.d)) return false;
    const art = DINGE[z.d].ziel;
    if (art === 'feld') return frei(b, z.l, z.c);
    if (art === 'flaeche') return z.l >= 0 && z.l < BAHNEN && z.c >= 0 && z.c < ZIEL;
    if (!b.s[z.i]) return false;
    if (art === 'schnecke') return !b.s[z.i][z.d === 'chili' ? 'chili' : 'schlaf'];
    const { l, c } = b.s[z.i]; return (z.r === 1 || z.r === -1) && l + z.r >= 0 && l + z.r < BAHNEN && besetzt(b, l + z.r, c) < 0 && b.d[nr(l + z.r, c)] !== 'salz';
  }
  /* Wirkung eines Dings auf die Bahn, auch für die Vorschau der Bots */
  function lege(b, z, ev) {
    if (z.d === 'seife') { for (let c = z.c; c < Math.min(ZIEL, z.c + 3); c++) b.n[nr(z.l, c)] = Math.max(b.n[nr(z.l, c)], b.t + Math.max(b.h, TROCKEN) + 1); }
    else if (z.d === 'kanne') { for (let l = z.l - 1; l <= z.l + 1; l++) for (let c = z.c - 1; c <= z.c + 1; c++) if (l >= 0 && l < BAHNEN && c >= 0 && c < ZIEL) { b.d[nr(l, c)] = 0; b.n[nr(l, c)] = 0; } }
    else if (z.d === 'chili') b.s[z.i].chili = 1;
    else if (z.d === 'lied') b.s[z.i].schlaf = 1;
    else if (z.d === 'stups') { b.s[z.i].l += z.r; schmaus(b, z.i, ev); }
    else b.d[nr(z.l, z.c)] = z.d;
  }
  /* Führt den Zug aus, lässt danach eine Schnecke kriechen und liefert alle Ereignisse. */
  function mach(s, z) {
    if (!erlaubt(s, z)) throw new Error('Verbotener Zug ' + JSON.stringify(z));
    const p = s.p[s.dran], b = s.b, ev = [];
    let i = -1;
    if (z.a === 'wette') {
      const satz = z.gratis ? GUTSCHEIN : z.satz; if (z.gratis) p.gutschein = false; else p.geld -= satz;
      s.wetten.push({ p: s.dran, art: z.art, i: z.i, satz, quote: s.quoten[z.art][z.i], gratis: !!z.gratis }); ev.push({ e: 'wette', p: s.dran, w: s.wetten.length - 1 });
    } else if (z.a === 'ding') {
      p.hand.splice(p.hand.indexOf(z.d), 1); ev.push({ e: 'ding', z, p: s.dran }); lege(b, z, ev);
    } else {
      i = z.i; let neu = null;
      if (p.hand.length < HAND_MAX) { neu = wahl(s, Object.keys(DINGE).filter((d) => !p.hand.includes(d))); p.hand.push(neu); }
      ev.push({ e: 'ruf', p: s.dran, i, neu });
    }
    if (i < 0) i = wahl(s, b.k);
    b.k.splice(b.k.indexOf(i), 1);
    const w = wahl(s, SCHNECKEN[b.s[i].id].wurf); ev.push({ e: 'los', i, w });
    const aus = kriech(b, i, w, ev);
    if (!b.k.length) b.k = b.s.map((_, j) => j);
    s.zug++;
    if (aus) rechneAb(s, ev); else { s.dran = (s.dran + 1) % s.p.length; quoten(s); }
    return ev;
  }
  const gewinn = (w) => Math.round(w.satz * w.quote);
  function rechneAb(s, ev) {
    const m = letzte(s.b), plus = s.p.map(() => 0);
    for (const w of s.wetten) { w.ok = w.art === 'sieg' ? s.b.s[w.i].c >= ZIEL : s.b.s[w.i].c === m; if (w.ok) { s.p[w.p].geld += gewinn(w); plus[w.p] += gewinn(w); } if (!w.gratis) plus[w.p] -= w.satz; }
    s.p.forEach((p, i) => p.verlauf.push(plus[i]));
    s.phase = s.rennen >= s.von ? 'ende' : 'pause'; ev.push({ e: 'ziel', i: s.b.s.findIndex((x) => x.c >= ZIEL) });
  }
  const weiter = (s) => { if (s.phase === 'pause') rennstart(s); };
  /* Reihenfolge nach Geld. Gleich viel heißt gleicher Platz. */
  const rang = (s) => s.p.map((p, i) => ({ i, geld: p.geld, platz: 1 + s.p.filter((q) => q.geld > p.geld).length })).sort((a, b) => a.platz - b.platz);

  /* Weg der Schnecke für w Schritte, ohne etwas zu verändern: Liste von [Bahn, Spalte] */
  function weg(b, i, w) { const ev = []; kriech(kopie(b), i, w, ev); return ev.filter((e) => e.e === 'schritt').map((e) => [e.l, e.c]); }

  const R = { BAHNEN, ZIEL, STARTGELD, GUTSCHEIN, HAND_MAX, SCHNECKEN, DINGE, WETTER, nr, zufall, wahl, nass, frei, besetzt, wohin, kopie, kriech, fertig, chancen, quote, letzte, neu, erlaubt, lege, mach, gewinn, weiter, rang, weg };
  if (typeof module !== 'undefined') module.exports = R; else window.Regeln = R;
})();
