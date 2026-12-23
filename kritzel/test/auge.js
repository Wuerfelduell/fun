// Vergleicht auge.js mit dem Netz beim Lernen. Aufruf: node kritzel/test/auge.js proben.json   (aus lernen/ausgeben.py)
const fs = require('fs'), path = require('path'), A = require('../auge.js'), { BEKANNT } = require('../woerter.js');
const b = fs.readFileSync(path.join(__dirname, '../netz.bin')); A.laden(b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
const proben = JSON.parse(fs.readFileSync(process.argv[2])); let gleich = 0, richtig = 0, ab = 0; const t = Date.now();
for (const { y, p, top, w } of proben) { const r = A.sehen(p), i = r.indexOf(Math.max(...r)); gleich += i === top; richtig += i === y; ab = Math.max(ab, Math.abs(r[top] - w)); if (r.length !== BEKANNT.length) throw Error('Wortzahl passt nicht zum Netz'); }
console.log(`gleiche Antwort ${gleich}/${proben.length}, richtig ${richtig}, größte Abweichung ${ab.toFixed(3)}, ${((Date.now() - t) / proben.length).toFixed(1)} ms je Bild`);
process.exit(gleich / proben.length > 0.97 ? 0 : 1);
