/* Der König, mit Kugelschreiber gekritzelt. Jede Linie liegt in drei leicht verwackelten Fassungen vor, die sich abwechseln. */
(() => {
const zufall = (s) => () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) + 0x6d2b79f5 | 0) >>> 0) / 4294967296;
/** Weiche Linie durch Punkte „x y x y …“, um w verwackelt. */
function linie(text, r, w = 1.3, zu = false) {
  const z = text.trim().split(/[\s,]+/).map(Number), p = [];
  for (let i = 0; i < z.length; i += 2) p.push([z[i] + (r() - 0.5) * 2 * w, z[i + 1] + (r() - 0.5) * 2 * w]);
  const g = (i) => (zu ? p[(i + p.length) % p.length] : p[Math.max(0, Math.min(p.length - 1, i))]), f = (n) => n.toFixed(1);
  let d = `M${f(p[0][0])} ${f(p[0][1])}`;
  for (let i = 0; i < p.length - (zu ? 0 : 1); i++) {
    const [a, b, c, e] = [g(i - 1), g(i), g(i + 1), g(i + 2)];
    d += `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`;
  }
  return d + (zu ? 'Z' : '');
}
const eckig = (text, r, w = 1.3) => { const z = text.split(' ').map(Number); let d = ''; for (let i = 0; i < z.length; i += 2) d += (i ? 'L' : 'M') + (z[i] + (r() - 0.5) * 2 * w).toFixed(1) + ' ' + (z[i + 1] + (r() - 0.5) * 2 * w).toFixed(1); return d + 'Z'; };
const MUND = {
  still: ['M', '88 133 100 136 112 133'], denkt: ['M', '92 136 100 132 110 137'],
  redet: ['Z', '88 131 100 128 113 131 111 145 100 150 90 144'], jubelt: ['Z', '80 129 100 133 121 128 115 148 100 156 86 148'],
  grantig: ['M', '84 142 92 135 100 139 108 134 117 142'], schläft: ['Z', '95 134 101 131 106 135 101 140'],
};
const BRAUEN = {
  still: '64 74 76 69 88 74|112 74 124 69 136 74', denkt: '64 76 76 74 90 79|112 70 124 60 137 66', redet: '62 70 76 62 88 68|112 68 124 62 138 70',
  jubelt: '62 66 76 56 89 65|111 65 124 56 138 66', grantig: '62 67 76 73 91 82|109 82 124 73 138 67', schläft: '64 78 76 75 88 79|112 79 124 75 136 78',
};
function bild(laune = 'still', { oben = true } = {}) {
  let h = '';
  for (let s = 0; s < 3; s++) {
    const r = zufall(77 + s * 991), a = (t, x = '') => `<path d="${linie(t, r)}" ${x}/>`, z = (t, x = '') => `<path d="${linie(t, r, 1.3, true)}" ${x}/>`;
    const [art, mund] = MUND[laune], br = BRAUEN[laune].split('|'), zu = laune === 'schläft';
    h += `<g class="wackel w${s}">`
      + z('14 214 20 178 48 160 100 170 152 160 180 178 186 214', 'fill="#fff"')
      + a('24 206 34 178 40 204 50 172 56 206 68 176 74 208 84 180 92 208 104 180 112 208 122 178 130 206 142 174 150 206 160 174 168 204 176 186', 'class="dünn"')
      + z('44 158 64 150 100 158 136 150 156 158 160 176 130 184 100 186 70 184 40 176', 'fill="#fff"') + a('62 164 64 172') + a('84 168 85 177') + a('116 168 115 177') + a('138 164 136 172')
      + z('50 88 54 58 78 46 100 44 122 46 146 58 150 88 146 122 128 148 100 158 72 148 54 122', 'fill="#fff"')
      + z('50 90 40 86 36 98 42 112 53 110', 'fill="#fff"') + z('150 90 160 86 164 98 158 112 147 110', 'fill="#fff"')
      + a('62 146 70 160 76 148 84 168 91 154 100 174 108 154 117 167 124 148 131 159 138 145', 'fill="#fff"')
      + (zu ? a('66 92 76 97 87 92') + a('113 92 124 97 134 92') : z('66 90 76 80 88 89 77 101', 'fill="#fff"') + z('112 89 124 80 135 90 123 101', 'fill="#fff"') + '<g class="pupille"><circle cx="78" cy="91" r="4.600"/><circle cx="123" cy="91" r="4.600"/></g>')
      + a(br[0], 'class="dick"') + a(br[1], 'class="dick"')
      + (art === 'Z' ? z(mund, 'fill="currentColor"') : a(mund))
      + z('100 118 88 112 70 114 54 124 42 114 48 106 40 104 34 118 50 134 76 132 100 124 124 132 150 134 166 118 160 104 152 106 158 114 146 124 130 114 112 112', 'fill="#fff"')
      + a('58 129 66 120 72 130 80 117 86 128 93 116', 'class="dünn"') + a('107 116 114 128 120 117 128 130 134 120 142 129', 'class="dünn"')
      + z('92 100 100 92 109 100 111 112 100 117 89 112', 'fill="#fff"')
      + (oben ? `<g class="krone"><path d="${eckig('48 60 38 14 68 36 100 2 132 36 162 14 152 60', r)}" fill="var(--marker)"/>` + a('48 60 74 54 100 53 126 54 152 60') + z('34 13 38 7 44 12 39 18', 'fill="#fff"') + z('95 1 100 -6 106 0 100 7', 'fill="#fff"') + z('157 13 162 7 167 13 161 18', 'fill="#fff"') + '</g>' : '')
      + '</g>';
  }
  return `<svg class="könig ${laune}" viewBox="0 -10 200 214" fill="none" stroke="currentColor" stroke-width="4.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${h}</svg>`;
}
const krone = '<svg class="krönchen" viewBox="0 0 40 32" aria-hidden="true"><path d="M5 28L3 7l10 9 7-13 7 13 10-9-2 21z" fill="var(--marker)" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/></svg>';
window.Koenig = { bild, krone };
})();
