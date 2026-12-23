/* Der Betrieb für einen: Aufträge, Werkzeug, Ruf, Geld, Abnahme, Speichern. */
(() => {
  const { FALL, NEU } = Faelle;
  const KEY = 'wackelkontakt.v1';
  const STUFEN = [[0, 'Lehrling'], [10, 'Geselle'], [32, 'Meister'], [80, 'Legende']];
  const WERKZEUG = {
    mantel: { n: 'Abmantler', p: 45, t: 'Schneidet den Mantel von selbst auf die richtige Tiefe.' },
    abiso: { n: 'Abisolierautomat', p: 70, t: 'Jede Ader auf Anhieb 11 mm. Mit dem Abmantler geht das Herrichten ganz von selbst.' },
    dreh: { n: 'Drehmomentschrauber', p: 140, t: 'Rastet bei 2,5 Nm aus. Klemmen sitzen, ohne dass man aufpassen muss.' },
    zange: { n: 'Leckstromzange', p: 190, t: 'Misst Ströme, ohne etwas abzuklemmen, vom Milliampere bis zum Herd.' },
    iso: { n: 'Isolationsprüfer', p: 240, t: 'Findet Fehler, die mit 9 V aus dem Multimeter nicht auffallen.' },
    sucher: { n: 'Leitungssucher', p: 350, t: 'Findet Bruch und Nagel in der Wand. Ohne ihn muss die ganze Leitung neu.' },
    waerme: { n: 'Wärmebildkamera', p: 380, t: 'Zeigt schlechte Klemmen unter Last auf einen Blick.' },
    inst: { n: 'Installationstester', p: 620, t: 'Schleifenwiderstand und FI-Prüfung.' },
  };
  const Firma = {
    G: null, WERKZEUG, STUFEN,
    stumm: () => { try { return localStorage.getItem('wackelkontakt.stumm') === '1'; } catch (e) { return false; } },
    neu() { Firma.G = { v: 1, geld: 180, ruf: 0, wz: { stift: 1, duspol: 1, mm: 1 }, job: null, akte: [], angebote: ['birne', 'nweg', 'n_kammer', 'regen', 'glimm'] }; Firma.sichern(); },
    laden() {
      let s = null;
      try { s = JSON.parse(localStorage.getItem(KEY)); } catch (e) { try { localStorage.setItem(`${KEY}.defekt`, localStorage.getItem(KEY)); } catch (x) { /* kein Speicher */ } }
      if (s && s.v === 1) Firma.G = s; else Firma.neu();
    },
    sichern() { try { localStorage.setItem(KEY, JSON.stringify(Firma.G)); } catch (e) { /* kein Speicher */ } },
    stufe: () => STUFEN.filter(([r]) => Firma.G.ruf >= r).length - 1,
    /** Angaben zum laufenden Auftrag, auch für den Zufallsauftrag. */
    daten: (S) => (S.auf === 'zufall' ? { n: `Störung: ${S.n}`, klage: S.klage, warum: S.warum, preis: 210 + 60 * Anlagen[S.anl].stufe, min: 90, stufe: Anlagen[S.anl].stufe } : FALL[S.auf] || NEU[S.auf]),
    angebote() {
      const G = Firma.G, st = Math.min(2, Firma.stufe()), war = G.akte.slice(-14).map((x) => x.id), alt = (l) => Hand.misch(l).sort((a, b) => war.includes(a) - war.includes(b));
      const f = alt(Object.keys(FALL).filter((i) => FALL[i].stufe <= st)), n = alt(Object.keys(NEU).filter((i) => NEU[i].stufe <= st)), hoch = f.filter((i) => FALL[i].stufe === st && !war.includes(i)).slice(0, 2);
      G.angebote = [...new Set([...hoch, ...f])].slice(0, 3).concat(n.slice(0, 1), 'zufall');
    },
    annehmen(id) {
      const G = Firma.G;
      if (id === 'zufall') { const st = Math.min(2, Firma.stufe()); G.job = Faelle.ueberraschung(Hand.wahl(Object.keys(Anlagen).filter((a) => Anlagen[a].stufe <= st))); } else G.job = Faelle.auftrag(id);
      Firma.sichern();
    },
    urteil(S) {
      const D = Firma.daten(S), P = Pruefung.alles(S), arten = new Set(P.m.map((x) => x.id)).size, zeit = Math.round(S.zeit), spaet = Math.max(0, zeit - D.min);
      const abzug = [];
      if (arten) abzug.push([`${P.m.length} ${P.m.length === 1 ? 'Mangel' : 'Mängel'} bei der Abnahme`, Math.min(4, arten + 1)]);
      if (S.nach) abzug.push(['Nachbesserung nach der ersten Abnahme', 1]);
      if (spaet > 0) abzug.push([`${spaet} Minuten zu lang`, spaet > 40 ? 2 : 1]);
      if (S.schlag) abzug.push([S.schlag > 1 ? `${S.schlag} Stromschläge` : 'ein Stromschlag', 1]);
      if (S.umsonst) abzug.push([`${S.umsonst} ${S.umsonst === 1 ? 'gesundes Teil' : 'gesunde Teile'} getauscht`, 1]);
      const sterne = Math.max(1, 5 - abzug.reduce((s, x) => s + x[1], 0)), lohn = arten ? Math.round(D.preis * 0.25) : D.preis - Math.min(D.preis * 0.3, spaet);
      return { D, m: P.m, n: P.n, abzug, sterne, lohn: Math.round(lohn), material: Math.round(S.material), bonus: sterne === 5 ? Math.round(D.preis * 0.15) : 0, zeit };
    },
    abschluss(S, u) {
      const G = Firma.G, vor = Firma.stufe();
      G.geld += u.lohn + u.bonus - u.material;
      G.ruf = Math.max(0, G.ruf + (u.sterne > 2 ? u.sterne - 1 : u.sterne - 3));
      G.akte.push({ id: S.auf, n: u.D.n, wer: S.wer, s: u.sterne });
      G.akte = G.akte.slice(-40);
      G.job = null;
      Firma.angebote();
      Firma.sichern();
      return Firma.stufe() > vor;
    },
    aufgeben() { const G = Firma.G; G.geld -= Math.round(G.job.material); G.ruf = Math.max(0, G.ruf - 2); G.akte.push({ id: G.job.auf, n: Firma.daten(G.job).n, wer: G.job.wer, s: 0 }); G.job = null; Firma.angebote(); Firma.sichern(); },
    kaufen(id) { const G = Firma.G, w = WERKZEUG[id]; if (G.geld < w.p) return false; G.geld -= w.p; G.wz[id] = 1; Firma.sichern(); return true; },
  };
  window.Firma = Firma;
})();
