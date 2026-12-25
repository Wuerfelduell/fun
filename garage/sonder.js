/* Für Autos, die aus der Reihe tanzen: der luftgekühlte Käfer (kaefer.js) und der RX-8 mit Wankelmotor (wankel.js).
   Sonder(gilt, name) liefert Werkzeuge, die nur für Autos wirken, auf die gilt(c) zutrifft. Für alle übrigen bleibt alles, wie es war.
   anders(baugruppe, teil, {…})   ändert ein Teil. Ein Wert undefined heißt: hier gibt es das nicht
   ohne(baugruppe, …teile)        nimmt Teile weg, ohne Angabe eines Teils die ganze Baugruppe
   szene(q, {bg, ebene, ordnung}) gibt der Baugruppe q ein eigenes Grundbild, eine eigene Ebene, eine eigene Reihenfolge
   eigen(prüfung, {soll, ok})     anderer Sollwert oder anderer gesunder Befund
   nicht(tabelle, 'id id …')      diese Fehler, Prüfungen oder Beschwerden gibt es hier nicht. tabelle ist FEHLER, PROBEN oder KLAGEN */
window.Sonder = (() => {
  const JE_AUTO = 'wenn d nenn need bolts nm winkel kreuz innen folge sitzt min preis fit mass sorte wahl tool toolrein lager norm nass stellt verstellt verstelltNeu bleibt hinweis tun'.split(' '); // nur diese Felder liest das Spiel für jedes Auto einzeln
  const res = (v, c, j) => (typeof v === 'function' ? v(c, j) : v);
  return (gilt, name) => {
    function anders(szene, id, neu) {
      const t = SCENES[szene].teile.find((q) => q.id === id); if (!t) throw new Error(`${name}: ${szene}.${id} fehlt`);
      for (const [k, v] of Object.entries(neu)) {
        if (!JE_AUTO.includes(k)) throw new Error(`${name}: ${szene}.${id}.${k} gilt für alle Autos`);
        const alt = t[k] === undefined ? { nenn: t.name, need: [] }[k] : t[k];
        t[k] = k === 'tun' ? Object.assign({}, alt, v) : (c, j, ...r) => (gilt(c) ? (typeof v === 'function' ? v(c, j, ...r) : v) : typeof alt === 'function' ? alt(c, j, ...r) : alt);
      }
    }
    function ohne(szene, ...ids) {
      if (!ids.length) { const q = SCENES[szene], alt = q.wenn; q.wenn = (c) => !gilt(c) && (!alt || alt(c)); return; }
      ids.forEach((id) => { const t = SCENES[szene].teile.find((q) => q.id === id), alt = t.wenn; t.wenn = (c, j) => !gilt(c) && (!alt || alt(c, j)); });
    }
    function szene(q, neu) {
      for (const [k, v] of Object.entries(neu)) {
        const alt = q[k];
        q[k] = k === 'ebene' ? { vor: (c, j) => (gilt(c) ? v.vor : alt && res(alt.vor, c, j)), d: (c, j) => (gilt(c) ? v.d(c, j) : alt ? alt.d(c, j) : '') }
          : k === 'ordnung' ? (l, c) => (gilt(c) ? v(l, c) : alt ? alt(l, c) : l)
            : (c, j) => (gilt(c) ? v(c, j) : res(alt, c, j));
      }
    }
    const eigen = (pid, neu) => Object.entries(neu).forEach(([k, w]) => {
      const p = PROBEN[pid], alt = p[k]; if (k === 'soll' && typeof alt === 'string') p.buch = p.buch || alt; // fürs Handbuch gilt der allgemeine Satz
      p[k] = (c, ...r) => { const x = gilt(c) ? w : alt; return typeof x === 'function' ? x(c, ...r) : x; };
    });
    const nicht = (tabelle, ids) => ids.trim().split(/\s+/).forEach((id) => { const q = tabelle[id], alt = q.nur; q.nur = (c) => !gilt(c) && (!alt || alt(c)); });
    return { anders, ohne, szene, eigen, nicht };
  };
})();
