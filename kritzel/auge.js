/* Das Auge des Königs: ein kleines Netz (4 Faltungen, 1 Ausgang), das Strichzeichnungen erkennt.
   Gelernt an „Quick, Draw!“, siehe README. Läuft ganz am Handy, nichts wird verschickt. Geht auch in Node. */
(() => {
const N = 32;
/** Punkte [x, y, Strichnummer] als 32×32-Bild, eingepasst und mittig. Muss genau so malen wie beim Lernen (lernen/raster.py). */
function bild(p) {
  const out = new Float32Array(N * N), n = p.length;
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const [x, y] of p) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const f = 27 / Math.max(x1 - x0, y1 - y0, 1), ox = 16 - (x0 + x1) / 2 * f, oy = 16 - (y0 + y1) / 2 * f;
  for (let i = 0; i < n; i++) {
    const ax = p[i][0] * f + ox, ay = p[i][1] * f + oy;
    let bx = ax, by = ay;
    if (i + 1 < n && p[i + 1][2] === p[i][2]) { bx = p[i + 1][0] * f + ox; by = p[i + 1][1] * f + oy; }
    else if (i > 0 && p[i - 1][2] === p[i][2]) continue;
    const m = Math.ceil(Math.hypot(bx - ax, by - ay) * 2) + 1;
    for (let j = 0; j <= m; j++) {
      const qx = ax + (bx - ax) * j / m, qy = ay + (by - ay) * j / m, ix = Math.floor(qx), iy = Math.floor(qy);
      for (let v = Math.max(0, iy - 1); v <= Math.min(N - 1, iy + 1); v++) for (let u = Math.max(0, ix - 1); u <= Math.min(N - 1, ix + 1); u++) {
        const d = Math.min(1, 1.3 - Math.hypot(u + 0.5 - qx, v + 0.5 - qy));
        if (d > out[v * N + u]) out[v * N + u] = d;
      }
    }
  }
  return out;
}
let netz = null;
/** netz.bin: Länge des Kopfs (uint32), Kopf (JSON), dann je Schicht Gewichte (int8), Maßstab und Versatz (float32) je Ausgang. */
function laden(buf) {
  const len = new DataView(buf).getUint32(0, true), kopf = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, len)));
  let o = 4 + len;
  netz = kopf.schichten.map(([ein, aus, k]) => {
    const g = ein * aus * k * k, q = new Int8Array(buf, o, g); o += g;
    const s = new Float32Array(buf.slice(o, o + 4 * aus)); o += 4 * aus;
    const b = new Float32Array(buf.slice(o, o + 4 * aus)); o += 4 * aus;
    const w = new Float32Array(g); for (let i = 0; i < g; i++) w[i] = q[i] * s[i / (g / aus) | 0]; // Gewichte liegen als [aus][ein][k][k]
    return { ein, aus, k, w, b };
  });
}
function falten(x, n, { ein, aus, w, b }) {
  const h = n / 2, y = new Float32Array(aus * h * h), t = new Float32Array(n * n);
  for (let a = 0; a < aus; a++) {
    t.fill(b[a]);
    for (let e = 0; e < ein; e++) for (let dy = 0; dy < 3; dy++) for (let dx = 0; dx < 3; dx++) {
      const g = w[((a * ein + e) * 3 + dy) * 3 + dx]; if (!g) continue;
      const v0 = Math.max(0, 1 - dy), v1 = Math.min(n, n + 1 - dy), u0 = Math.max(0, 1 - dx), u1 = Math.min(n, n + 1 - dx);
      for (let v = v0; v < v1; v++) { let q = (e * n + v + dy - 1) * n + u0 + dx - 1, z = v * n + u0; for (let u = u0; u < u1; u++) t[z++] += g * x[q++]; }
    }
    for (let v = 0; v < h; v++) for (let u = 0; u < h; u++) { const i = (v * n + u) * 2; y[(a * h + v) * h + u] = Math.max(0, t[i], t[i + 1], t[i + n], t[i + n + 1]); }
  }
  return y;
}
/** Wahrscheinlichkeit je Wort aus BEKANNT, oder null, solange es nichts zu sehen gibt. */
function sehen(p) {
  if (!netz || p.length < 2) return null;
  let x = bild(p), n = N;
  for (let i = 0; i < netz.length - 1; i++) { x = falten(x, n, netz[i]); n /= 2; }
  const { ein, aus, w, b } = netz[netz.length - 1], y = new Float32Array(aus); let m = -1e9, s = 0;
  for (let a = 0; a < aus; a++) { let q = b[a]; for (let e = 0; e < ein; e++) q += w[a * ein + e] * x[e]; y[a] = q; m = Math.max(m, q); }
  for (let a = 0; a < aus; a++) s += (y[a] = Math.exp(y[a] - m));
  return y.map((q) => q / s);
}
const A = { bild, laden, sehen, get da() { return !!netz; } };
if (typeof module !== 'undefined') module.exports = A; else window.Auge = A;
})();
