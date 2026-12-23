/* Die Kunden: Schnittmuster aus Teilen. Rechte Hälfte in Punkten, die linke entsteht durch Spiegeln.
   Ein Teil: [Name, Körperzone, Punkte]. Endet der Name auf "m", liegt es in der Mitte und nennt alle Punkte, "-p" ist der gespiegelte Punkt p.
   Zwei Teile mit gemeinsamer Kante haben eine Naht. Läuft in Browser und Node. */
(function (wurzel) {
  const ROH = {
    keiler: {
      name: 'Baron Keiler', art: 'Dreiteiler für den Jägerball', bis: 6,
      p: { n: [0, 0], s: [38, -5], a: [90, 9], b: [150, 34], c: [170, 98], o: [130, 120], q: [105, 76], k: [55, 90], z: [0, 90], m: [64, 166], y: [0, 170], t: [126, 162], u: [114, 215], v: [0, 220], w: [108, 268], x: [26, 270] },
      teile: [['arm', 'arm', 'a b c o q'], ['brust', 'brust', 'n s a q k z'], ['seite', 'seite', 'k q o t m'], ['bauch', 'bauch', 'z k m y'], ['huefte', 'huefte', 'y m t u v'], ['bein', 'bein', 'v u w x']],
    },
    diva: {
      name: 'Donna Wampetta', er: 'sie', art: 'Abendkleid für die Oper', bis: 6,
      p: { n: [0, 0], s: [36, -5], a: [78, 6], b: [128, 6], c: [156, 48], d: [130, 90], q: [86, 66], z: [0, 72], w: [66, 112], h: [128, 164], g: [46, 178], j: [26, 118], r: [158, 246], e: [58, 260] },
      teile: [['arm', 'arm', 'a b c d q'], ['brust', 'brust', 'n s a q z'], ['bauchm', 'bauch', 'z q w j -j -w -q'], ['huefte', 'huefte', 'j w h g'], ['huefte m', 'huefte', '-j j g -g'], ['bein', 'bein', 'g h r e'], ['bein m', 'bein', '-g g e -e']],
    },
    admiral: {
      name: 'Admiral Speck', art: 'Uniform für den Stapellauf', bis: 6,
      p: { s: [36, -5], a: [92, 11], b: [152, 36], c: [174, 104], o: [132, 122], q: [106, 76], k: [42, 86], m: [48, 164], y: [0, 170], t: [126, 168], u: [112, 228], v: [0, 234] },
      teile: [['arm', 'arm', 'a b c o q'], ['brust', 'brust', 's a q k'], ['brust m', 'brust', '-s s k -k'], ['bauch m', 'bauch', '-k k m y -m'], ['seite', 'seite', 'k q o t m'], ['huefte', 'huefte', 'y m t u v']],
    },
    foerster: {
      name: 'Förster Brumm', art: 'Lederhose fürs Zeltfest', bis: 6,
      p: { n: [0, 0], s: [38, -5], a: [92, 10], b: [152, 36], c: [172, 100], o: [132, 120], q: [106, 76], k: [50, 82], z: [0, 76], m: [54, 152], y: [0, 156], t: [128, 156], u: [118, 209], v: [0, 214], w: [112, 264], x: [26, 266] },
      teile: [['arm', 'arm', 'a b c o q'], ['brust', 'brust', 'n s a q k z'], ['bauch m', 'bauch', '-k z k m y -m'], ['seite', 'seite', 'k q o t m'], ['huefte', 'huefte', 'y m t u v'], ['bein', 'bein', 'v u w x']],
    },
    hamster: {
      name: 'Onkel Hamster', art: 'Strampler für den Mittagsschlaf', bis: 3,
      p: { s: [32, -5], a: [74, 7], b: [128, 28], c: [152, 90], o: [122, 124], q: [90, 66], z: [0, 80], t: [114, 172], y: [0, 178], u: [96, 234], v: [0, 240] },
      teile: [['arm', 'arm', 'a b c o q'], ['brust m', 'brust', '-s s a q z -q -a'], ['bauch', 'bauch', 'z q o t y'], ['huefte', 'huefte', 'y t u v']],
    },
    krake: {
      name: 'Fräulein Oktavia', er: 'sie', art: 'Pullover mit acht Ärmeln', bis: 6,
      p: { n: [0, 0], s: [36, -5], a: [76, 8], b: [142, -14], c: [170, 34], e: [152, 68], q: [94, 72], z: [0, 84], h: [178, 88], i: [176, 144], f: [142, 150], w: [90, 134], x: [48, 170], y: [0, 174], j: [142, 210], l: [100, 236], g: [66, 232], r: [32, 252], v: [0, 232] },
      teile: [['arm', 'arm', 'a b c e q'], ['brust', 'brust', 'n s a q z'], ['bauch', 'bauch', 'z q w x y'], ['seite', 'seite', 'q e h i f w'], ['huefte', 'huefte', 'w f j l g x'], ['bein', 'bein', 'y x g r v']],
    },
  };

  const spiegel = (s) => (s[0] === '-' ? s.slice(1) : '-' + s);
  function baue(id, K) {
    const punkt = (s) => { const [x, y] = K.p[s.replace('-', '')]; return s[0] === '-' && x ? [-x, y] : [x, y]; };
    const norm = (s) => (K.p[s.replace('-', '')][0] === 0 ? s.replace('-', '') : s);
    const teile = [];
    for (const [name, zone, ecken] of K.teile) {
      const e = ecken.split(' ').map(norm);
      if (name.endsWith('m') && name !== 'arm') teile.push({ zone, seite: 0, e });
      else teile.push({ zone, seite: 1, e }, { zone, seite: -1, e: e.map((s) => norm(spiegel(s))).reverse() });
    }
    const naehte = [];
    for (let a = 0; a < teile.length; a++) for (let b = a + 1; b < teile.length; b++) {
      const A = teile[a].e, B = teile[b].e, kante = (i) => { const j = B.indexOf(A[i]), k = B.indexOf(A[(i + 1) % A.length]); return j >= 0 && k >= 0 && (Math.abs(j - k) === 1 || Math.abs(j - k) === B.length - 1); };
      let start = A.findIndex((_, i) => kante(i) && !kante((i + A.length - 1) % A.length));
      if (start < 0) continue;
      const weg = [A[start]];
      while (kante(start)) { start = (start + 1) % A.length; weg.push(A[start]); }
      naehte.push({ a, b, weg });
    }
    const punkte = {};
    for (const t of teile) for (const s of t.e) punkte[s] = punkt(s);
    for (const t of teile) t.mitte = [0, 1].map((k) => t.e.reduce((n, s) => n + punkte[s][k], 0) / t.e.length);
    return { id, name: K.name, art: K.art, bis: K.bis, er: K.er || 'er', punkte, teile, naehte, zonen: [...new Set(teile.map((t) => t.zone))] };
  }
  const KUNDEN = {};
  for (const id in ROH) KUNDEN[id] = baue(id, ROH[id]);
  if (typeof module !== 'undefined') module.exports = KUNDEN; else wurzel.KUNDEN = KUNDEN;
})(typeof window === 'undefined' ? globalThis : window);
