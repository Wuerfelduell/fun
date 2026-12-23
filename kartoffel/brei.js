/* Kartoffelbrei: fliegt beim Knall durchs Bild, klatscht auf und rutscht ab. */
(() => {
  const c = document.getElementById('brei'), g = c.getContext('2d');
  const ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let teile = [], W = 0, H = 0;
  const groesse = () => {
    const d = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight;
    c.width = W * d; c.height = H * d; g.setTransform(d, 0, 0, d, 0, 0);
  };
  addEventListener('resize', groesse); groesse();
  const z = (a, b) => a + Math.random() * (b - a);

  window.Brei = {
    /** Knall bei x, y; runter: Richtung { x, y }, in die der Brei abrutscht, also zum Besitzer hin. */
    knall(x, y, runter, kraft = Math.min(W, H)) {
      for (let k = 0; k < (ruhig ? 14 : 46); k++) {
        const w = z(0, 6.283), v = z(.2, 1) ** 1.3 * kraft * 1.9, schale = k % 6 === 0;
        teile.push({ x, y, vx: Math.cos(w) * v, vy: Math.sin(w) * v, r: schale ? z(3, 7) : z(6, 21), t: 0, flug: z(.16, .34), ende: z(1.3, 2.3), runter, schale, k: [0, 1, 2, 3].map(() => [z(0, 6.283), z(.7, 1.5), z(.25, .6)]) });
      }
    },
    /** Rauchwölkchen beim Pusten. */
    puste(x, y) { for (let k = 0; k < 9; k++) teile.push({ x, y, vx: z(-70, 70), vy: z(-70, 70), r: z(5, 13), t: 0, flug: 9, ende: .6, rauch: true }); },
    leer() { teile = []; g.clearRect(0, 0, W, H); },
    schritt(dt) {
      if (!teile.length) return;
      g.clearRect(0, 0, W, H);
      teile = teile.filter((p) => (p.t += dt) < p.ende);
      for (const p of teile) {
        const liegt = p.t > p.flug, rest = p.ende - p.t;
        if (!liegt) { p.x += p.vx * dt; p.y += p.vy * dt; } else if (!p.schale) { const v = 16 * dt * p.r / 12; p.x += p.runter.x * v; p.y += p.runter.y * v; }
        g.globalAlpha = p.rauch ? rest : Math.min(1, rest * 2.5);
        g.fillStyle = p.rauch ? '#fff' : p.schale ? '#a8612a' : '#ffe08a';
        g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill();
        if (liegt && !p.schale) {
          for (const [w, a, r] of p.k) { g.beginPath(); g.arc(p.x + Math.cos(w) * a * p.r, p.y + Math.sin(w) * a * p.r, p.r * r, 0, 7); g.fill(); }
          g.fillStyle = '#fff6d8'; g.beginPath(); g.arc(p.x - p.r * .25, p.y - p.r * .3, p.r * .3, 0, 7); g.fill();
        }
      }
      g.globalAlpha = 1;
    },
  };
})();
