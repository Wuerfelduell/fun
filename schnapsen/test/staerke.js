// node schnapsen/test/staerke.js [Bummerl] [stufe,stufe]: die Gegner gegeneinander antreten lassen
const R = require('../regeln.js');
const B = require('../bot.js');
const N = Number(process.argv[2]) || 60;
for (const [a, b] of (process.argv[3] ? [process.argv[3].split(',')] : [['mittel', 'leicht'], ['schwer', 'mittel'], ['schwer', 'leicht']])) {
  const siege = [0, 0], zu = [0, 0], zuGut = [0, 0], gruende = {};
  let runden = 0, laengst = 0;
  for (let n = 0; n < N; n++) {
    const rest = [7, 7]; let geber = n % 2;
    while (rest[0] > 0 && rest[1] > 0) {
      const s = R.geben(geber);
      while (!s.ende) {
        if (s.tisch.length === 2) { R.einziehen(s); continue; }
        const t = Date.now(), z = B.zug(s, s.dran ? b : a, rest);
        laengst = Math.max(laengst, Date.now() - t);
        R.tun(s, z);
        if (z.t === 'ansage' && z.c !== undefined && !(R.darfMelden(s) && R.summe(s, s.dran) >= 66)) R.tun(s, { t: 'karte', c: z.c });
      }
      if (s.zu) { zu[s.zu.wer]++; if (s.ende.sieger === s.zu.wer) zuGut[s.zu.wer]++; }
      gruende[s.ende.grund] = (gruende[s.ende.grund] || 0) + 1;
      rest[s.ende.sieger] -= s.ende.punkte; geber = 1 - geber; runden++;
    }
    siege[rest[0] <= 0 ? 0 : 1]++;
  }
  console.log(`${a} gegen ${b}: ${siege.join(':')}, ${(runden / N).toFixed(1)} Runden, zugedreht ${zu} davon gelungen ${zuGut}, längster Zug ${laengst} ms`, gruende);
}
