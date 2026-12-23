/* Die Grube: Boden, Löffel, Rutschen, Funde, Felder, Punkte. Ohne Bildschirm, läuft auch in Node.
   Meter, x nach rechts, y nach UNTEN (0 = Geländekante). Je Spalte i: s[i] Oberkante des gewachsenen Bodens,
   l[i] Dicke des losen Bodens darauf. Was man sieht, ist oben(i) = s[i] - l[i]. */
(function (root) {
  'use strict';
  const B = 12, DX = 0.05, N = Math.round(B / DX);
  /* zug: wie flott der Löffel durchkommt, biss: größte Schnitttiefe, c: so hoch steht eine senkrechte Wand, t: Tangens des Böschungswinkels */
  const BODEN = {
    humus: { name: 'Humus', zug: 1, biss: 0.6, c: 0.5, t: 0.95 },
    sand: { name: 'Sand', zug: 1.05, biss: 0.65, c: 0.14, t: 0.84 },
    kies: { name: 'Kies', zug: 0.7, biss: 0.5, c: 0.22, t: 0.9 },
    lehm: { name: 'Lehm', zug: 0.5, biss: 0.42, c: 1.1, t: 1.7 },
    fels: { name: 'Fels', zug: 0, biss: 0, c: 99, t: 9 },
  };
  const GERAET = {
    tief: { name: 'Tieflöffel', voll: 0.6, k: 95, d: 14 },
    glatt: { name: 'Glattlöffel', voll: 0.3, k: 110, d: 22 },
    hammer: { name: 'Meißel', voll: 0.45, k: 95, d: 20 },
  };
  /* platz: so viel Löffel braucht der Fund. Der Findling geht nur in einen fast leeren Löffel. */
  const FUND = {
    topf: { name: 'Römertopf', wert: 4, r: 0.24, platz: 0 },
    knochen: { name: 'Dinoknochen', wert: 3, r: 0.27, platz: 0 },
    kiste: { name: 'Geldkiste', wert: 5, r: 0.27, platz: 0.1 },
    moped: { name: 'Altes Moped', wert: 2, r: 0.38, platz: 0.4 },
    zwerg: { name: 'Gartenzwerg', wert: -1, r: 0.22, platz: 0 },
    findling: { name: 'Findling', wert: 3, r: 0.4, platz: 1 },
  };
  const ROHR = { gas: 'Gasleitung', wasser: 'Wasserleitung', strom: 'Stromkabel', kanal: 'Kanalrohr' };
  const TOL = 0.1, STRAFROHR = 5, VIERTEL = 0.15, UEBER = 0.06;

  const zufall = seed => { let s = seed | 0; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const linie = (p, x) => { if (x <= p[0][0]) return p[0][1]; for (let i = 1; i < p.length; i++) if (x <= p[i][0]) { const a = p[i - 1], b = p[i]; return b[0] === a[0] ? b[1] : a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); } return p[p.length - 1][1]; };
  const sp = x => Math.max(0, Math.min(N - 1, Math.floor(x / DX)));

  /* plan: { von, felder, form: [[x,y]..], boden: [[Art, Unterkante]..], gelaende?: [[x,y]..], funde: [[Art,x,y]..], rohre: [[Art,x,y]..], wasser?, seed } */
  class Grube {
    constructor(plan) {
      this.plan = plan; const r = zufall(plan.seed || 1), ph = [r() * 6, r() * 6, r() * 6];
      this.g = new Float32Array(N); this.p = new Float32Array(N); this.s = new Float32Array(N); this.l = new Float32Array(N); this.u = [];
      for (let i = 0; i < N; i++) { const x = (i + 0.5) * DX; this.g[i] = plan.gelaende ? linie(plan.gelaende, x) : 0; const drin = x > plan.von && x < plan.von + plan.felder; this.p[i] = drin ? linie(plan.form, x) : this.g[i]; this.s[i] = this.g[i]; }
      plan.boden.forEach(([art, tief], k) => { const a = new Float32Array(N), last = k === plan.boden.length - 1; for (let i = 0; i < N; i++) { const x = i * DX; a[i] = last ? 99 : tief + (k ? 0.13 * Math.sin(x * 0.9 + ph[0] + k) + 0.07 * Math.sin(x * 2.1 + ph[1] * k) : 0.03 * Math.sin(x * 1.7 + ph[2]) + this.g[i]); if (k && a[i] < this.u[k - 1].a[i]) a[i] = this.u[k - 1].a[i]; } this.u.push({ art, a }); });
      this.funde = (plan.funde || []).map(([t, x, y]) => ({ t, x, y, da: true })); this.rohre = (plan.rohre || []).map(([t, x, y]) => ({ t, x, y, r: 0.15, kaputt: false }));
      this.wasser = plan.wasser == null ? null : plan.wasser; this.fl = Array(plan.felder).fill(-1); this.band = null; this.nass = false; this.ruettelt = false;
      this.wert = this.fl.map((_, k) => { let m = 0; const [a, b] = this.spalten(k); for (let i = a; i < b; i++) m += this.p[i] - this.g[i]; m /= b - a; return m < 1.1 ? 2 : m < 2.1 ? 3 : 4; });
      this.neu('tief');
    }
    static von(o) { const g = new Grube(o.plan); g.s.set(o.s); g.l.set(o.l); g.funde = o.funde.map(f => ({ ...f })); g.rohre.forEach((q, i) => { q.kaputt = o.rohre[i]; }); g.wasser = o.wasser; g.fl = o.fl.slice(); g.band = o.band && { ...o.band }; g.nass = o.nass; return g; }
    ab() { const r = a => Array.from(a, v => Math.round(v * 1e3) / 1e3); return { plan: this.plan, s: r(this.s), l: r(this.l), funde: this.funde.map(f => ({ ...f })), rohre: this.rohre.map(q => q.kaputt), wasser: this.wasser, fl: this.fl.slice(), band: this.band, nass: this.nass }; }
    kopie() { const c = Object.create(Grube.prototype); Object.assign(c, this); c.s = this.s.slice(); c.l = this.l.slice(); c.funde = this.funde.map(f => ({ ...f })); c.rohre = this.rohre.map(q => ({ ...q })); c.fl = this.fl.slice(); return c; }
    spalten(k) { const a = Math.round((this.plan.von + k) / DX); return [a, a + Math.round(1 / DX)]; }
    feld(x) { const k = Math.floor(x - this.plan.von); return k >= 0 && k < this.plan.felder ? k : -1; }
    oben(i) { return this.s[i] - this.l[i]; }
    art(i, y) { for (const q of this.u) if (y < q.a[i] - 1e-4) return q.art; return this.u[this.u.length - 1].art; }

    /* ---- Ein Zug: neu(), dann tick() mit einem Ziel für die Löffelspitze, bis er voll ist oder abgeladen wird ---- */
    neu(geraet, wer) { this.ger = geraet; this.wer = wer == null ? -1 : wer; this.vol = 0; this.misch = {}; this.ueber = 0; this.gef = []; this.treffer = []; this.voll = false; if (!this.t) this.t = { x: 6, y: -1.5, vx: 0, vy: 0 }; else { this.t = { ...this.t, vx: 0, vy: 0 }; } this.imBoden = false; this.stein = false; this.haelt = false; }
    get frei() { return GERAET[this.ger].voll - this.vol; }
    sperre(i) { return this.band && this.band.wer !== this.wer && this.feld((i + 0.5) * DX) === this.band.k; }
    /* Spalte i bis Tiefe y abtragen, so weit Boden, Biss und Löffel es zulassen. Gibt die erreichte Tiefe zurück. */
    schnitt(i, y) {
      let o = this.oben(i); if (y <= o) return y;
      if (this.sperre(i)) { this.haelt = true; return o; }
      const G = this.ger; if (G === 'glatt') y = Math.max(o, Math.min(y, this.p[i] + 0.02));
      if (G === 'hammer') { if (y <= this.s[i]) return y; if (this.art(i, this.s[i]) !== 'fels') return this.s[i]; this.meissle(i); return this.s[i]; }
      const a = this.l[i] > 0.02 ? 0.7 : BODEN[this.art(i, this.s[i])].biss; y = Math.min(y, o + Math.max(a, this.l[i]));
      let d = Math.min(y - o, this.frei / DX); if (d <= 0) { this.voll = this.frei < 1e-3; return o; }
      const lo = Math.min(this.l[i], d); if (lo > 0) { this.l[i] -= lo; this.nimm('lose', lo); d -= lo; o += lo; }
      while (d > 1e-5) { const m = this.art(i, this.s[i]); if (m === 'fels') { this.stein = true; break; } let bis = this.s[i] + d; for (const q of this.u) if (this.s[i] < q.a[i] - 1e-4) { bis = Math.min(bis, q.a[i]); break; } const w = Math.max(1e-4, bis - this.s[i]), gr = this.p[i] + TOL; if (bis > gr) this.ueber += (bis - Math.max(gr, this.s[i])) * DX; this.s[i] += w; this.nimm(m, w); d -= w; }
      if (this.frei < 2e-3) this.voll = true;
      return this.oben(i);
    }
    nimm(m, d) { this.vol += d * DX; this.misch[m] = (this.misch[m] || 0) + d * DX; }
    meissle(i) {
      for (let j = Math.max(0, i - 6); j <= Math.min(N - 1, i + 6); j++) { if (this.sperre(j) || this.art(j, this.s[j]) !== 'fels') continue; const gr = this.p[j] + TOL, d = Math.min(0.02 * (1 - Math.abs(j - i) / 8), this.frei / DX, j === i ? 9 : gr - this.s[j]); /* nur genau unter der Spitze geht es zu tief */ if (this.frei <= 0) break; if (d <= 0) continue; if (this.s[j] + d > gr) this.ueber += (this.s[j] + d - Math.max(gr, this.s[j])) * DX; this.s[j] += d; this.l[j] += d; this.nimm('fels', d); }
      this.schlag = true; if (this.frei < 2e-3) this.voll = true;
    }
    /* Ein Sechzigstel einer Sekunde. (zx, zy) ist das Ziel der Spitze. */
    tick(zx, zy) {
      const t = this.t, G = GERAET[this.ger], h = 1 / 60; this.stein = this.haelt = this.schlag = false;
      zx = Math.max(0.1, Math.min(B - 0.1, zx)); zy = Math.max(-3.6, Math.min(6, zy));
      t.vx += ((zx - t.x) * G.k - t.vx * G.d) * h; t.vy += ((zy - t.y) * G.k - t.vy * G.d) * h;
      let i = sp(t.x), o = this.oben(i), drin = t.y > o - 0.02 && zy > o; const lose = this.l[i] > 0.05, m = drin && !lose ? this.art(i, this.s[i]) : null;
      const max = drin ? 3 * (lose ? 1.2 : m === 'fels' ? 0.6 : BODEN[m].zug) : 8, v = Math.hypot(t.vx, t.vy); if (v > max) { t.vx *= max / v; t.vy *= max / v; }
      const weg = Math.hypot(t.vx, t.vy) * h, n = Math.max(1, Math.ceil(weg / 0.04)), vor = this.vol;
      for (let q = 0; q < n && !this.voll; q++) {
        const nx = Math.max(0.03, Math.min(B - 0.03, t.x + t.vx * h / n)), ny = t.y + t.vy * h / n, j = sp(nx), e = this.schnitt(j, ny);
        if (ny - e > 0.15) { t.y -= 0.045; if (this.ger !== 'hammer') t.vy = Math.min(t.vy, 0); if (sp(t.x) === j) { t.y = Math.max(Math.min(t.y, ny), e); t.x = nx; } } else { t.x = nx; if (e < ny) { t.y = e; if (t.vy > 0) t.vy *= 0.3; } else t.y = ny; }
        this.finde();
      }
      this.imBoden = this.vol > vor || this.schlag; return this.voll;
    }
    finde() {
      const t = this.t, i = sp(t.x); if (this.ger === 'hammer' && !this.schlag) return;
      for (const f of this.funde) if (f.da && this.ger !== 'hammer' && Math.hypot(f.x - t.x, f.y - t.y) < FUND[f.t].r + 0.08) {
        if (this.sperre(sp(f.x))) continue; const F = FUND[f.t], pl = F.platz * GERAET[this.ger].voll;
        if (F.platz === 1 ? this.vol > 0.35 * GERAET[this.ger].voll : pl > this.frei + 0.15) { this.klemmt = f; continue; }
        f.da = false; this.gef.push(f.t); this.vol = Math.min(GERAET[this.ger].voll, this.vol + pl); if (F.platz === 1) this.vol = GERAET[this.ger].voll; if (this.frei < 2e-3) this.voll = true;
      }
      for (const q of this.rohre) if (!q.kaputt && Math.hypot(q.x - t.x, q.y - t.y) < q.r + 0.03 && this.oben(i) > q.y - q.r - 0.06) { q.kaputt = true; this.treffer.push(q.t); if (q.t === 'wasser') this.wasser = Math.min(this.wasser == null ? 99 : this.wasser, Math.max(0.5, q.y * 0.55)); }
    }

    /* ---- Rutschen: ein Durchgang. true, solange sich etwas bewegt ---- */
    rutsch() {
      const { s, l } = this, fc = this.ruettelt ? 0.3 : this.nass ? 0.4 : 1, ft = this.ruettelt ? 0.85 : this.nass ? 0.92 : 1; let regt = 0;
      const o = this._o || (this._o = new Float32Array(N)); for (let i = 0; i < N; i++) o[i] = s[i] - l[i];
      let tief = -9; for (let i = 0; i < N; i++) if (o[i] > tief) tief = o[i];
      for (let i = 0; i < N; i++) {
        if (tief - s[i] < 0.14 * fc) continue; const q = this.art(i, s[i]); if (q === 'fels') continue; let mehr = 0;
        for (let d = 1; d <= 26; d++) for (let v = -1; v <= 1; v += 2) { const j = i + v * d; if (j < 0 || j >= N) continue; const H = o[j] - s[i]; if (H < 0.05) continue; const m = BODEN[this.art(i, s[i] + H * 0.5)], a = BODEN[q], gr = Math.min(m.c, a === m ? m.c : 0.6) * fc + m.t * ft * d * DX; if (H - gr > mehr) mehr = H - gr; }
        if (mehr > 0.01) { const e = Math.min(mehr, 0.05); s[i] += e; l[i] += e; regt += e; }
      }
      for (let z = 0; z < 3; z++) for (let q = 0; q < N - 1; q++) { const i = z & 1 ? N - 2 - q : q, d = (s[i + 1] - l[i + 1]) - (s[i] - l[i]), a = d > 0 ? i : i + 1, b = d > 0 ? i + 1 : i, m = Math.min(l[a], (Math.abs(d) - 0.036) / 2); if (m > 1e-3) { l[a] -= m; l[b] += m; if (m > 0.004) regt += m; } }
      for (const f of this.funde) if (f.da) { const i = sp(f.x), u = this.oben(i) - FUND[f.t].r * 0.6; if (u > f.y + 0.01) { f.y = Math.min(u, f.y + 0.09); regt += 0.1; } }
      return regt > 0.02;
    }
    ruhe() { let n = 0; while (this.rutsch() && n++ < 500); return n; }

    /* ---- Felder: im grünen Band? ---- */
    rest(k) { const [a, b] = this.spalten(k); let sum = 0; const h = []; for (let i = a; i < b; i++) { const r = this.p[i] - this.oben(i); if (r > 0) { sum += r; h.push(r); } } h.sort((x, y) => y - x); /* zwei Spalten dürfen herausstehen, sonst scheitert es an senkrechten Wänden */
      return { mittel: sum / (b - a), max: h[2] || 0, fund: this.funde.some(f => f.da && this.feld(f.x) === k && f.y < this.p[sp(f.x)] + 0.3) }; }
    fertig(k) { const r = this.rest(k); return !r.fund && r.mittel < TOL && r.max < 0.24; }
    /* Nach dem Rutschen: neue Fahnen für wer, umgefallene Fahnen */
    fahnen(wer) { const neu = [], weg = []; for (let k = 0; k < this.fl.length; k++) { if (this.fl[k] >= 0) { const r = this.rest(k); if (r.mittel > 0.17 || r.max > 0.42) { weg.push([k, this.fl[k]]); this.fl[k] = -1; } } else if (wer >= 0 && this.fertig(k)) { this.fl[k] = wer; neu.push(k); } } return { neu, weg }; }
    get alle() { return this.fl.every(f => f >= 0); }
    offen() { let v = 0; for (let i = 0; i < N; i++) v += Math.max(0, this.p[i] - this.oben(i)) * DX; return v; }
    /* Was der Zug einbringt, ohne Fahnen */
    lohn() {
      const p = []; const e = Math.floor((Object.values(this.misch).reduce((a, b) => a + b, 0) + 0.012) / VIERTEL); let ges = 0, gr = 0; for (const m in this.misch) { ges += this.misch[m]; gr = Math.max(gr, m === 'lose' ? 0 : this.misch[m]); }
      if (e) p.push([this.ger === 'hammer' ? 'Fels geknackt' : 'Aushub', e]); if (this.ger !== 'hammer' && ges > 0.28 && gr / ges > 0.92) p.push(['Sortenrein', 1]);
      this.gef.forEach(f => p.push([FUND[f].name, FUND[f].wert])); const u = this.ueber > 0.02 ? Math.min(6, Math.ceil(this.ueber / UEBER)) : 0; if (u) p.push(['Zu tief', -u]);
      this.treffer.forEach(t => p.push([ROHR[t], -STRAFROHR])); return p;
    }
    /* Fahnen zählen am Ende: Feldwert, dazu 1 für jedes Paar eigener Nachbarfelder */
    fahnenwert(w) { let n = 0; this.fl.forEach((f, k) => { if (f === w) n += this.wert[k] + (this.fl[k + 1] === w ? 1 : 0); }); return n; }
  }
  /* So viele Züge höchstens, dann ist Feierabend, auch wenn noch Felder offen sind. */
  const maxZuege = g => Math.ceil(12 + g.offen() * 3.6);
  const R = { Grube, maxZuege, BODEN, GERAET, FUND, ROHR, B, DX, N, TOL, UEBER, zufall, linie, sp };
  root.Regeln = R; if (typeof module !== 'undefined') module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
