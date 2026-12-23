/* Die Mauer und ihre Regeln, ohne Bild und Ton. Läuft auch in Node.
   Maß ist der Viertelstein: Viertel 1, Halber 2, Dreiviertel 3, Ganzer 4. Schicht 0 liegt unten.
   Plan, eine Zeile je Schicht, oberste zuerst:
   # Mauerwerk   o Öffnung   . Luft   S Sturz   N Nistkasten (S und N setzt der Kran, sobald sie aufliegen) */
(function (root) {
  'use strict';
  const FEST = '#SN';

  class Wand {
    /** u: wie weit eine Fuge von der Fuge darunter weg sein muss, in Viertelsteinen */
    constructor(plan, u = 1) {
      this.g = plan.slice().reverse(); this.H = plan.length; this.W = plan[0].length; this.u = u;
      this.c = this.g.map(z => Array(z.length).fill(-1)); this.st = []; this.kran();
    }
    fest(x, y) { return x >= 0 && x < this.W && y >= 0 && y < this.H && FEST.includes(this.g[y][x]); }
    /** Der Nistkasten ist aus Holz, neben ihm zählt keine Fuge. */
    mauer(x, y) { return this.fest(x, y) && this.g[y][x] !== 'N'; }
    stein(x, y) { const i = this.fest(x, y) ? this.c[y][x] : -1; return i < 0 ? null : this.st[i]; }
    frei(x, y) { return this.fest(x, y) && this.c[y][x] < 0; }
    traegt(x, y) { return y === 0 || (this.fest(x, y - 1) && this.c[y - 1][x] >= 0); }
    geht(x, y, n) {
      if (x < 0 || y < 0 || y >= this.H || x + n > this.W) return false;
      for (let i = x; i < x + n; i++) if (this.g[y][i] !== '#' || this.c[y][i] >= 0 || !this.traegt(i, y)) return false;
      return true;
    }
    plaetze(n) { const r = []; for (let y = 0; y < this.H; y++) for (let x = 0; x + n <= this.W; x++) if (this.geht(x, y, n)) r.push([x, y]); return r; }
    /** Stoßfuge an der Kante links von x? Neben einem Stein, dessen Nachbar noch fehlt, wird sicher eine. */
    fuge(x, y) { return this.mauer(x - 1, y) && this.mauer(x, y) && this.c[y][x - 1] !== this.c[y][x]; }
    /** Liegt unter der Kante x eine Fuge, die zu nah ist? Liefert die Länge des Risses, sonst 0. */
    riss(x, y) {
      let k = 0; for (let d = 1 - this.u; d < this.u; d++) if (this.fuge(x + d, y - 1)) k = Math.max(k, 1);
      if (k) while (this.fuge(x, y - k - 1)) k++;
      return k;
    }
    /** Was brächte ein Stein der Länge n hier? */
    probe(x, y, n) {
      const gut = [], boese = [];
      for (const e of [x, x + n]) { if (!this.mauer(e - 1, y) || !this.mauer(e, y) || this.fuge(e, y)) continue; const r = this.riss(e, y); if (r) boese.push([e, r]); else gut.push(e); }
      const passt = !this.frei(x - 1, y) && !this.frei(x + n, y);
      let offen = 0; for (let i = 0; i < this.W; i++) if (this.g[y][i] === '#' && this.c[y][i] < 0 && (i < x || i >= x + n)) offen++;
      return { gut, boese, passt, schicht: !offen };
    }
    /** Legt den Stein und gibt [ihn, vom Kran Gesetztes ...] zurück. */
    legen(x, y, n, p) { return [this.setz(x, y, n, p, '#'), ...this.kran()]; }
    setz(x, y, n, p, art) { const b = { id: this.st.length, x, y, n, p, art, l: 0, r: 0 }; this.st.push(b); for (let i = x; i < x + n; i++) this.c[y][i] = b.id; return b; }
    weg(b) { for (let i = b.x; i < b.x + b.n; i++) this.c[b.y][i] = -1; b.ab = true; }
    kran() {
      const neu = [];
      for (let y = 0; y < this.H; y++) for (let x = 0; x < this.W; x++) {
        const a = this.g[y][x]; if ((a !== 'S' && a !== 'N') || this.c[y][x] >= 0) continue;
        let n = 1; while (this.g[y][x + n] === a) n++;
        let ok = true; for (let i = x; i < x + n; i++) if (y > 0 && this.fest(i, y - 1) && this.c[y - 1][i] < 0) ok = false;
        if (ok) neu.push(this.setz(x, y, n, -1, a)); x += n - 1;
      }
      return neu;
    }
    voll() { for (let y = 0; y < this.H; y++) for (let x = 0; x < this.W; x++) if (this.frei(x, y)) return false; return true; }
    schichtVoll(y) { for (let x = 0; x < this.W; x++) if (this.g[y][x] === '#' && this.c[y][x] < 0) return false; return true; }
    /** Wer hat in Schicht y am meisten gemauert? Bei Gleichstand niemand (-1). */
    meister(y) {
      const s = {}; for (let x = 0; x < this.W; x++) { const b = this.stein(x, y); if (b && b.p >= 0) s[b.p] = (s[b.p] || 0) + 1; }
      const l = Object.entries(s).sort((a, b) => b[1] - a[1]); return l.length && (l.length < 2 || l[0][1] > l[1][1]) ? Number(l[0][0]) : -1;
    }
    /** Alle Stellen, an denen Fuge auf Fuge steht: [x, Schicht] */
    blumen() { const r = []; for (let y = 1; y < this.H; y++) for (let x = 1; x < this.W; x++) if (this.fuge(x, y) && this.riss(x, y)) r.push([x, y]); return r; }
  }

  /** Taler für einen Stein der Länge n. ab: abgeschlagene Viertel, plane: Stein kam unter der Plane hervor und zählt doppelt */
  function taler(pr, n, ab = 0, plane = false) {
    const f = pr.gut.length + (pr.passt ? 2 : 0) - pr.boese.reduce((s, b) => s + (b[1] > 1 ? 4 : 2), 0);
    return f * (plane ? 2 : 1) + (n >> 1) + (pr.schicht ? 3 : 0) - 2 * ab;
  }

  /** Klopfen: Stelle s von -1 (links) bis 1 (rechts), d Millimeter. Der Stein geht nur nach unten. */
  function klopf(b, s, d) { b.l = Math.max(-7, b.l - d * Math.min(1, 1 - s)); b.r = Math.max(-7, b.r - d * Math.min(1, 1 + s)); }
  const fehler = b => Math.max(Math.abs(b.l), Math.abs(b.r));
  /** 2 mit einem Schlag auf der Schnur, 1 auf der Schnur, 0 geht so, -1 schief */
  function sitz(b, schlaege) { const e = fehler(b); return e <= 1.05 ? (schlaege === 1 ? 2 : 1) : e <= 3 ? 0 : -1; }
  /** Wie hoch der neue Stein im Mörtel steht, bevor geklopft wird. Auf schiefen Steinen steht er schlechter. */
  function start(w, b, rnd = Math.random) {
    const u = w.stein(b.x, b.y - 1), v = w.stein(b.x + b.n - 1, b.y - 1), h = () => 2.5 + rnd() * 5;
    b.l = Math.min(10, h() + (u ? Math.max(0, u.l) * 0.6 : 0)); b.r = Math.min(10, h() + (v ? Math.max(0, v.r) * 0.6 : 0));
    if (b.n === 1) b.r = b.l;
  }

  /** Denkaufgabe lösen: vorrat[n] Steine der Länge n, ohne Blümchen. Gibt [[x, y, n] ...] zurück, null wenn es nicht geht,
      undefined wenn die Suche zu lang wird. mix ordnet die Versuche um (für neue Aufgaben). */
  function loese(wand, vorrat, grenze = 60000, mix = null) {
    const w = Object.assign(Object.create(Wand.prototype), wand, { c: wand.c.map(z => z.slice()), st: wand.st.slice() });
    for (let y = 0; y < w.H; y++) for (let x = 0; x < w.W; x++) { const a = w.g[y][x]; if ((a === 'S' || a === 'N') && w.c[y][x] < 0) { let n = 1; while (w.g[y][x + n] === a) n++; w.setz(x, y, n, -1, a); } }
    const v = vorrat.slice(), weg = [], tot = new Set(); let schritte = 0;
    const passt = (x, y, n) => { for (let i = x; i < x + n; i++) if (w.g[y][i] !== '#' || w.c[y][i] >= 0) return false; return true; };
    const geh = (y, x) => {
      if (++schritte > grenze) return undefined;
      let key = null; if (!x && y) { key = y + '/' + v.join() + '/'; for (let i = 1; i < w.W; i++) key += +w.fuge(i, y - 1); if (tot.has(key)) return null; }
      let X = x, Y = y; while (Y < w.H && !w.frei(X, Y)) if (++X >= w.W) { X = 0; Y++; }
      if (Y >= w.H) return w.blumen().length ? null : weg.slice();
      const L = [4, 3, 2, 1].filter(n => v[n] > 0); if (mix) L.sort(mix);
      for (const n of L) {
        if (!passt(X, Y, n)) continue;
        const b = w.setz(X, Y, n, 0, '#'); let r = null;
        if (!(w.fuge(X, Y) && w.riss(X, Y)) && !(w.fuge(X + n, Y) && w.riss(X + n, Y))) { v[n]--; weg.push([X, Y, n]); r = X + n >= w.W ? geh(Y + 1, 0) : geh(Y, X + n); if (r === null) { v[n]++; weg.pop(); } }
        if (r !== null) return r;
        w.weg(b); w.st.pop();
      }
      if (key) tot.add(key); return null;
    };
    return geh(0, 0);
  }

  root.Regeln = { Wand, taler, klopf, fehler, sitz, start, loese };
  if (typeof module !== 'undefined') module.exports = root.Regeln;
})(typeof window !== 'undefined' ? window : globalThis);
