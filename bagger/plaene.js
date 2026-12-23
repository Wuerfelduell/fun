/* Baupläne: zufällige für das Wettbaggern, feste für die Aufträge. */
(function (root) {
  'use strict';
  const R = root.Regeln || require('./regeln.js'), Pi = Math.PI;
  const BODEN = {
    garten: [['humus', 0.4], ['sand', 1.5], ['lehm', 9]],
    lehm: [['humus', 0.4], ['lehm', 2.1], ['kies', 9]],
    kies: [['humus', 0.35], ['kies', 1.3], ['sand', 9]],
    bunt: [['humus', 0.4], ['sand', 0.95], ['lehm', 1.75], ['kies', 9]],
    fels: [['humus', 0.35], ['lehm', 1.25], ['fels', 9]],
    zaeh: [['humus', 0.3], ['lehm', 3.2], ['fels', 9]],
  };
  const kurve = (n, f) => Array.from({ length: n * 5 + 1 }, (_, i) => [i / 5, f(i / 5)]);
  /* Formen über n Felder, d = Tiefenregler um 1. steil: hält nur in Lehm. */
  const FORM = {
    teich: { name: 'Teich', f: (n, d) => kurve(n, x => 0.22 + 0.21 * n * d * (1 - Math.cos(2 * Pi * x / n)) / 2) },
    becken: { name: 'Schwimmbad', f: (n, d) => [[0, 0], [1.4, 1], [n * 0.42, 1.15 * d], [n * 0.42 + 1.7, 1.15 * d + 1.1], [n - 2.6, 1.15 * d + 1.1], [n - 0.2, 0.6], [n, 0.45]] },
    zwilling: { name: 'Zwillingsteich', f: (n, d) => kurve(n, x => 0.25 + 0.115 * n * d * (1 - Math.cos(4 * Pi * x / n)) / 2) },
    kanal: { name: 'Kanal', f: (n, d) => [[0, 0.2], [0.8, 0.75], [n - 2.6, 1.75 * d], [n - 1.6, 1.75 * d], [n, 0.75]] },
    rampe: { name: 'Tiefgarage', f: (n, d) => [[0, 0], [n - 3, 2.1 * d], [n - 1.4, 2.1 * d], [n, 1.05 * d]] },
    keller: { name: 'Keller', steil: 1, f: (n, d) => [[0, 0], [0.02, 0.6], [1.1, 2 * d], [n - 1.1, 2 * d], [n - 0.02, 0.6], [n, 0]] },
    stiege: { name: 'Weinkeller', steil: 1, f: (n, d) => { const p = [[0, 0]], z = Math.ceil(n / 2); for (let k = 0; k < z; k++) { const y = Math.min(3, 0.65 * d * (k + 1)); p.push([k + 0.02, y], [k + 1, y]); } p.push([n - 1.2, 0.65 * d * z], [n - 0.02, 0.8], [n, 0]); return p; } },
    burg: { name: 'Burggraben', f: (n, d) => { const m = n / 2; return [[0, 0.2], [1.9, 1.45 * d], [2.2, 1.45 * d], [m - 0.6, 0.5], [m + 0.6, 0.5], [n - 2.2, 1.45 * d], [n - 1.9, 1.45 * d], [n, 0.2]]; } },
    huegel: { name: 'Hügel', gel: (n, d) => kurve(n, x => -0.17 * n * d * (1 - Math.cos(2 * Pi * x / n)) / 2), f: n => [[0, 0.15], [0.8, 0.4], [n - 0.8, 0.4], [n, 0.15]] },
  };
  /* Zu steile Stellen abflachen, bis der Plan in diesem Boden von selbst steht. */
  function boesch(p, n, boden) {
    const tief = Math.max(...p.map(q => q[1])) + 0.25, weich = boden.filter((b, k) => b[0] !== 'humus' && (!k || boden[k - 1][1] < tief)).map(b => b[0]), t = weich.includes('sand') ? 0.7 : weich.includes('kies') ? 0.74 : 1.45, c = weich.includes('sand') ? 0.05 : weich.includes('kies') ? 0.1 : 0.72;
    const a = Array.from({ length: n * 20 + 1 }, (_, i) => Math.min(R.linie(p, i / 20), c + t * Math.min(i, n * 20 - i) / 20)), b = a.map((y, i) => { for (let j = 0; j < a.length; j++) if (j !== i) y = Math.min(y, a[j] + c + t * Math.abs(i - j) / 20); return y; });
    return b.map((y, i) => [i / 20, y]).filter((q, i) => !i || i === b.length - 1 || Math.abs(b[i - 1] + b[i + 1] - 2 * b[i]) > 1e-6);
  }
  const schieb = (p, v) => p.map(([x, y]) => [Math.round((x + v) * 1e3) / 1e3, Math.round(y * 1e3) / 1e3]);
  /* o: {form, n, d, boden, funde: [Arten], rohre: [Arten], wasser, seed} */
  function mach(o) {
    const F = FORM[o.form], n = o.n, von = (R.B - n) / 2, r = R.zufall(o.seed * 7919 + 13), form = schieb(boesch(F.f(n, o.d), n, BODEN[o.boden]), von), gel = F.gel ? schieb(F.gel(n, o.d), von) : null, ob = x => gel && x > von && x < von + n ? R.linie(gel, x) : 0;
    const boden = BODEN[o.boden], funde = [], rohre = [];
    (o.funde || []).forEach(t => { for (let i = 0; i < 300; i++) { const x = von + 0.6 + r() * (n - 1.2), a = ob(x), b = R.linie(form, x), q = R.FUND[t].r, y = a + q + 0.12 + r() * Math.max(0, b - a - 2 * q - 0.2); if (b - a < 2 * q + 0.15 || b - y < q || funde.some(f => Math.hypot(f[1] - x, f[2] - y) < 1)) continue; if (boden[boden.length - 1][0] === 'fels' && y > boden[boden.length - 2][1] - q - 0.2) continue; funde.push([t, Math.round(x * 100) / 100, Math.round(y * 100) / 100]); break; } });
    (o.rohre || []).forEach(t => { for (let i = 0; i < 300; i++) { const x = von + 0.7 + r() * (n - 1.4), y = Math.max(R.linie(form, x), R.linie(form, x - 0.3), R.linie(form, x + 0.3)) + 0.36; if (rohre.some(f => Math.abs(f[1] - x) < 1.5)) continue; rohre.push([t, Math.round(x * 100) / 100, Math.round(y * 100) / 100]); break; } });
    const p = { name: o.name || F.name, von, felder: n, form, boden, funde, rohre, seed: o.seed }; if (gel) p.gelaende = gel; if (o.wasser) p.wasser = o.wasser; return p;
  }
  const GROESSE = { klein: 6, mittel: 8, gross: 10 };
  const misch = (a, r) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function wett(seed, gr) {
    const r = R.zufall(seed), n = GROESSE[gr], form = misch(Object.keys(FORM), r)[0], F = FORM[form], boden = misch(F.steil ? ['lehm', 'zaeh', 'fels'] : ['garten', 'garten', 'kies', 'bunt', 'bunt', 'lehm', 'fels'], r)[0];
    const funde = ['findling', ...misch(['topf', 'topf', 'knochen', 'knochen', 'kiste', 'moped', 'zwerg'], r)].slice(r() < 0.6 ? 0 : 1).slice(0, n / 2), rohre = misch(['gas', 'wasser', 'strom', 'kanal'], r).slice(0, gr === 'klein' ? 1 : 2);
    return mach({ form, n, d: 0.92 + r() * 0.2, boden, funde, rohre, seed });
  }
  /* [Name, Auftraggeber sagt, Form, Felder, Tiefe, Boden, Funde, Rohre, Regen (nach so vielen Zügen, 0 = nie), Grundwasser, Seed].
     Neue nur hinten anhängen: gespeicherte Sterne hängen an der Nummer. Danach test/ziele.js laufen lassen. */
  const A = [
    ['Goldfischteich', 'Für zwei Goldfische. Sie haben sich einen großen gewünscht.', 'teich', 6, 0.9, 'garten', [], [], 0, 0, 3],
    ['Sandkasten', 'Die Kinder schauen vom Fenster zu.', 'kanal', 6, 0.8, 'garten', ['zwerg'], [], 0, 0, 4],
    ['Maulwurfshügel', 'Ein Kollege war übermütig. Bitte einebnen.', 'huegel', 8, 1, 'garten', ['topf'], [], 0, 0, 5],
    ['Die erste Leitung', 'Laut Plan liegt hier Wasser. Laut Nachbarn auch.', 'kanal', 8, 0.9, 'garten', [], ['wasser'], 0, 0, 6],
    ['Planschbecken', 'Mit tiefem Ende für den Opa.', 'becken', 8, 0.85, 'garten', ['moped'], [], 0, 0, 7],
    ['Zäher Lehm', 'Hier hat schon einer aufgegeben. Seine Schaufel steckt noch.', 'teich', 8, 1, 'zaeh', ['findling'], ['strom'], 0, 0, 8],
    ['Zwei Teiche', 'Die Enten haben sich zerstritten.', 'zwilling', 8, 1.3, 'bunt', ['knochen', 'zwerg'], [], 0, 0, 9],
    ['Regentag', 'Für heute ist schönes Wetter angesagt. Eher nicht.', 'teich', 8, 1, 'garten', ['topf'], ['kanal'], 8, 0, 10],
    ['Reihenhauskeller', 'Senkrechter geht es nicht. Der Lehm hält schon.', 'keller', 6, 0.9, 'zaeh', ['kiste'], ['gas'], 0, 0, 11],
    ['Der erste Fels', 'Der Geologe sagt: „Da kommt noch was.“', 'becken', 8, 0.8, 'fels', ['findling'], [], 0, 0, 12],
    ['Burggraben', 'Die Burg kommt später. Erst der Graben.', 'burg', 10, 1, 'garten', ['topf', 'knochen'], ['strom'], 0, 0, 13],
    ['Tiefgarage', 'Für drei Autos und einen Traktor.', 'rampe', 10, 0.9, 'bunt', ['moped', 'findling'], ['wasser'], 0, 0, 14],
    ['Nasse Füße', 'Unten steht Wasser. Die Linie sieht man dort nicht.', 'teich', 8, 1.05, 'kies', ['kiste'], ['kanal'], 0, 1, 15],
    ['Der Panoramahügel', 'Der Nachbar will auch was sehen.', 'huegel', 10, 1.05, 'kies', ['knochen', 'zwerg', 'topf'], [], 9, 0, 16],
    ['Weinkeller', 'Eine Stufe für jeden Jahrgang.', 'stiege', 8, 0.95, 'zaeh', ['kiste'], ['gas'], 0, 0, 17],
    ['Dinosaurier', 'Das Museum ruft alle zehn Minuten an.', 'rampe', 10, 1, 'lehm', ['knochen', 'knochen', 'knochen', 'knochen'], [], 0, 0, 18],
    ['Kabelsalat', 'Vier Leitungen, vier Pläne, keiner stimmt.', 'zwilling', 10, 1.2, 'garten', [], ['gas', 'strom', 'wasser', 'kanal'], 0, 0, 19],
    ['Seerosenteich', 'Der Maler sitzt schon da und wartet.', 'teich', 10, 1, 'bunt', ['zwerg', 'topf'], ['wasser'], 12, 0, 20],
    ['Felsenkeller', 'Der Wein muss kühl liegen. Der Fels ist kühl.', 'keller', 8, 0.85, 'fels', ['findling'], ['strom'], 0, 0, 21],
    ['Hallenbad', 'Mit Sprungbecken. Ohne Halle.', 'becken', 10, 1.05, 'kies', ['moped', 'findling'], ['kanal', 'gas'], 0, 1.4, 22],
    ['Römerlager', 'Die Archäologin steht daneben und atmet laut.', 'burg', 10, 1.05, 'bunt', ['topf', 'topf', 'topf', 'kiste'], ['strom'], 14, 0, 23],
    ['U-Bahn', 'Nur die Rampe. Den Rest macht die Stadt.', 'rampe', 10, 1.1, 'fels', ['findling', 'knochen'], ['gas', 'wasser'], 0, 0, 24],
    ['Moorbad', 'Es riecht streng, soll aber gesund sein.', 'zwilling', 10, 1.45, 'lehm', ['zwerg', 'zwerg', 'moped'], ['kanal'], 7, 0.9, 25],
    ['Meistergrube', 'Alles, was der Boden hergibt.', 'becken', 10, 1.1, 'bunt', ['findling', 'knochen', 'kiste', 'zwerg'], ['gas', 'strom'], 12, 1.7, 26],
  ];
  const AUFTRAG = A.map(([name, text, form, n, d, boden, funde, rohre, regen, wasser, seed]) => ({ name, text, regen, plan: mach({ name, form, n, d, boden, funde, rohre, wasser, seed }) }));
  const P = { FORM, BODEN, GROESSE, AUFTRAG, mach, wett, misch };
  root.Plaene = P; if (typeof module !== 'undefined') module.exports = P;
})(typeof window !== 'undefined' ? window : globalThis);
