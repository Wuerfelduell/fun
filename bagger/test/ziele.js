/* Rechnet aus, mit wie vielen Löffeln die Aufträge zu schaffen sind. Nach Änderungen an Regeln oder Aufträgen:
   node bagger/test/ziele.js        schreibt bagger/ziele.js neu */
const R = require('../regeln.js'), P = require('../plaene.js'), Bot = require('../bot.js'), fs = require('fs'), path = require('path');
const { fork } = require('child_process'), os = require('os');
function rechne(nr) { const a = P.AUFTRAG[nr]; const v = []; for (let s = 1; s <= 3; s++) { const g = new R.Grube(a.plan), r = R.zufall(s * 99 + nr); let n = 0; while (!g.alle && n < 80) { if (a.regen && n === a.regen) { g.nass = true; g.ruhe(); g.fahnen(-1); } if (a.regen && n === a.regen + 4) g.nass = false; const z = Bot.zug(g, 0, 'mittel', r); if (!z) break; Bot.fahr(g, z); g.ruhe(); g.fahnen(0); n++; } v.push(g.alle ? n : 99); } v.sort((x, y) => x - y); const q = v[1]; console.log(String(nr + 1).padStart(2), a.name.padEnd(20), v.join(' ')); if (q > 80) process.exitCode = 1; return [Math.round(q * 1.12) + 1, Math.round(q * 1.6) + 3]; }
/* Ein Prozess je Kern, jeder nimmt sich den nächsten Auftrag. */
if (process.send) process.on('message', nr => process.send([nr, rechne(nr)]));
else { const aus = []; let dran = 0, da = 0; for (let i = 0; i < os.cpus().length; i++) { const p = fork(__filename), gib = () => dran < P.AUFTRAG.length ? p.send(dran++) : p.disconnect(); p.on('message', ([nr, z]) => { aus[nr] = z; gib(); if (++da === P.AUFTRAG.length) schreib(aus); }); gib(); } }
const schreib = aus => fs.writeFileSync(path.join(__dirname, '../ziele.js'), '/* Aus test/ziele.js: [Löffel für den zweiten Stern, Löffel bis Feierabend] je Auftrag */\nPlaene.ZIEL = ' + JSON.stringify(aus) + ';\n');
