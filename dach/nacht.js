/* Regeln der Sturmnacht, ohne Bild: alle zusammen gegen das Wetter. Läuft auch in node (test/nacht.js), dort wird die Schwierigkeit nachgerechnet.
   Dach: 6 Spalten, 4 Reihen (0 = Traufe). feld: 0 fest, 1 locker, 2 Loch. Unter jeder Spalte steht ein Kübel für vier Liter.
   Nach jedem Zug kommt eine Böe. Zwei Böen im Voraus sind bekannt. Läuft zu viel Wasser ins Haus, haben alle verloren. */
((welt) => {
  const NX = 6, NY = 4, KUEBEL = 4, LIFT = [0, 5], LUKE = [1, 4];
  const ROLLE = [
    { n: 'Meister', z: 'hat vier Taten statt drei' }, { n: 'Kletterin', z: 'geht zwei Felder mit einer Tat' }, { n: 'Packesel', z: 'trägt fünf Ziegel statt drei' },
    { n: 'Ruhige Hand', z: 'trifft beim Nageln leichter' }, { n: 'Brocken', z: 'wird nie umgeblasen' }, { n: 'Kübelwart', z: 'leert auch die Kübel daneben' },
  ];
  const STUFE = [{ n: 'Herbststurm', z: 'zum Kennenlernen', limit: [15, 26, 38], loch: 1, lose: 3, kraft: [1, 1, 2], doppelt: 0.18 }, { n: 'Gewitterfront', z: 'da muss man reden', limit: [13, 23, 33], loch: 1, lose: 4, kraft: [1, 1, 2], doppelt: 0.28 }, { n: 'Orkan', z: 'nur mit Plan', limit: [17, 31, 46], loch: 2, lose: 4, kraft: [1, 2, 2], doppelt: 0.36 }];
  const zuf = (n) => Math.floor(Math.random() * n), misch = (l) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const k = zuf(i + 1); [a[i], a[k]] = [a[k], a[i]]; } return a; };
  const N = {
    NX, NY, KUEBEL, LIFT, LUKE, ROLLE, STUFE, id: (x, y) => y * NX + x,
    /** leute: Zahl der Figuren. wer: Sitzplatz je Figur (allein spielt man zwei Figuren). */
    neu(leute, stufe, wer) {
      const st = STUFE[stufe], R = misch([0, 1, 2, 3, 4, 5]), s = { v: 1, stufe, limit: st.limit[Math.max(0, leute - 4)], wasser: 0, feld: Array(NX * NY).fill(0), plane: Array(NX * NY).fill(0), planen: 2, kuebel: Array(NX).fill(0), karten: [], zuege: [12, 12, 12, 12, 12, 15, 18][leute], vorbei: 0, am: 0, ende: '', L: [] };
      const orte = misch([[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0]]); for (let i = 0; i < leute; i++) s.L.push({ i, wer: wer ? wer[i] : i, rolle: R[i], x: orte[i][0], y: orte[i][1], ziegel: 2, seil: false, liegt: false, geflickt: 0, geleert: 0 });
      const f = misch([...Array(NX * NY).keys()]); f.slice(0, st.loch).forEach((k) => { s.feld[k] = 2; }); f.slice(st.loch, st.loch + st.lose).forEach((k) => { s.feld[k] = 1; }); for (let i = 0; i < 3; i++) s.karten.push(N.karte(s)); N.beginn(s); return s;
    },
    karte(s) { const st = STUFE[s.stufe]; return { von: zuf(2) ? 'W' : 'O', y: zuf(NY), k: st.kraft[zuf(3)], r: Math.random() < st.doppelt ? 2 : 1 }; },
    ich: (s) => s.L[s.am], max: (p) => (p.rolle === 2 ? 5 : 3),
    beginn(s) { const p = N.ich(s); s.taten = (p.rolle === 0 ? 4 : 3) - (p.liegt ? 1 : 0); p.liegt = false; },
    /** Felder, die mit einer Tat erreichbar sind. y = -1 ist der Dachboden. */
    ziele(s) {
      if (s.taten < 1 || s.ende) return []; const p = N.ich(s), l = []; if (p.y < 0) { for (let x = 0; x < NX; x++) if (x !== p.x) l.push([x, -1]); if (LUKE.includes(p.x)) l.push([p.x, 0]); return l; }
      const w = p.rolle === 1 ? 2 : 1; for (let x = 0; x < NX; x++) for (let y = 0; y < NY; y++) { const e = Math.abs(x - p.x) + Math.abs(y - p.y); if (e > 0 && e <= w) l.push([x, y]); } if (p.y === 0 && LUKE.includes(p.x)) l.push([p.x, -1]); return l;
    },
    gehen(s, x, y) { if (!N.ziele(s).some(([a, b]) => a === x && b === y)) return false; const p = N.ich(s); p.x = x; p.y = y; p.seil = false; s.taten--; return true; },
    /** Was geht gerade? Leerer Text heißt ja, sonst steht da, warum nicht. */
    geht(s, was) {
      const p = N.ich(s), k = N.id(p.x, p.y); if (s.ende) return 'vorbei'; if (s.taten < 1) return 'keine Tat übrig';
      if (was === 'flicken') return p.y < 0 ? 'nur am Dach' : s.feld[k] === 0 ? 'hier ist es dicht' : s.feld[k] === 2 && !p.ziegel ? 'kein Ziegel dabei' : ''; if (was === 'ziegel') return p.y !== 0 || !LIFT.includes(p.x) ? 'nur beim Aufzug' : p.ziegel >= N.max(p) ? 'mehr trägst du nicht' : '';
      if (was === 'plane') return p.y < 0 ? 'nur am Dach' : !s.planen ? 'keine Plane frei' : s.plane[k] ? 'liegt schon' : ''; if (was === 'seil') return p.y < 0 ? 'nur am Dach' : p.seil ? 'hängt schon' : p.rolle === 4 ? 'nicht nötig' : ''; if (was === 'kuebel') return p.y >= 0 ? 'nur am Dachboden' : !N.meine(p).some((x) => s.kuebel[x]) ? 'hier ist er leer' : ''; return '';
    },
    meine: (p) => (p.rolle === 5 ? [p.x - 1, p.x, p.x + 1].filter((x) => x >= 0 && x < NX) : [p.x]),
    /** treffer 0 bis 3 kommt aus dem Handschlag. */
    flicken(s, treffer) { const p = N.ich(s), k = N.id(p.x, p.y), loch = s.feld[k] === 2; s.taten--; if (loch && treffer < 2) { p.ziegel--; return 'bruch'; } if (loch) { p.ziegel--; s.feld[k] = treffer === 3 ? 0 : 1; p.geflickt++; return treffer === 3 ? 'fest' : 'locker'; } if (treffer >= 2) { s.feld[k] = 0; p.geflickt++; return 'fest'; } return 'daneben'; },
    tun(s, was) { const p = N.ich(s); if (N.geht(s, was)) return false; s.taten--; if (was === 'ziegel') p.ziegel = N.max(p); if (was === 'seil') p.seil = true; if (was === 'kuebel') N.meine(p).forEach((x) => { p.geleert += s.kuebel[x]; s.kuebel[x] = 0; }); if (was === 'plane') { s.planen--; const a = Math.min(p.x, NX - 2); [a, a + 1].forEach((x) => { s.plane[N.id(x, p.y)] = 1; }); } return true; },
    nachbarloch: (s, x, y) => [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]].some(([a, b]) => a >= 0 && b >= 0 && a < NX && b < NY && s.feld[N.id(a, b)] === 2 && !s.plane[N.id(a, b)]),
    /** Zug beenden: Böe, dann Regen, dann der Nächste. Gibt zurück, was passiert ist. */
    boe(s) {
      const K = s.karten.shift(), e = { karte: K, los: [], loch: [], weg: [], um: [], rein: 0, tropf: [] }, reihe = [...Array(NX).keys()]; if (K.von === 'O') reihe.reverse(); let halt = false;
      const vorher = [...s.feld];
      reihe.slice(0, K.k + 1).forEach((x, i) => { if (halt) return; const k = N.id(x, K.y); if (s.plane[k]) { for (let a = 0; a < NX; a++) if (s.plane[N.id(a, K.y)]) { s.plane[N.id(a, K.y)] = 0; e.weg.push([a, K.y]); } s.planen = Math.min(2, s.planen + Math.max(1, Math.round(e.weg.length / 2))); halt = true; return; } const nah = N.nachbarloch({ ...s, feld: vorher }, x, K.y); if (vorher[k] === 1) { s.feld[k] = 2; e.loch.push([x, K.y]); } else if (vorher[k] === 0 && (i === 0 || nah)) { s.feld[k] = 1; e.los.push([x, K.y]); } });
      s.L.forEach((p) => { if (p.y !== K.y || p.seil || p.rolle === 4) return; p.x = Math.max(0, Math.min(NX - 1, p.x + (K.von === 'W' ? 1 : -1) * K.k)); p.liegt = true; e.um.push(p.i); });
      for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) if (s.feld[N.id(x, y)] === 2 && !s.plane[N.id(x, y)]) { const v = s.kuebel[x] + K.r, ueber = Math.max(0, v - KUEBEL); s.kuebel[x] = Math.min(KUEBEL, v); s.wasser += ueber; e.rein += ueber; e.tropf.push([x, y]); }
      s.karten.push(N.karte(s)); s.vorbei++; if (s.wasser >= s.limit) { s.wasser = Math.min(s.wasser, s.limit); s.ende = 'verloren'; } else if (s.vorbei >= s.zuege) s.ende = 'gewonnen'; s.am = (s.am + 1) % s.L.length; if (!s.ende) N.beginn(s); return e;
    },
  };
  welt.Nacht = N; if (typeof module !== 'undefined') module.exports = N;
})(typeof window !== 'undefined' ? window : globalThis);
