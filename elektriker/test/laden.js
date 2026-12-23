/* Lädt die Spieldateien ohne Browser. */
const fs = require('fs'), path = require('path'), vm = require('vm');
globalThis.window = globalThis;
module.exports = (...namen) => namen.forEach((n) => vm.runInThisContext(fs.readFileSync(path.join(__dirname, '..', n), 'utf8'), { filename: n }));
