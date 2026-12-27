/* Für Autos, die aus der Reihe tanzen: der luftgekühlte Käfer (kaefer.js) und der RX-8 mit Wankelmotor (wankel.js).
   Sonder(gilt, name) liefert Werkzeuge, die nur für Autos wirken, auf die gilt(c) zutrifft. Für alle übrigen bleibt alles, wie es war.
   anders(baugruppe, teil, {…})   ändert ein Teil. Ein Wert undefined heißt: hier gibt es das nicht
   ohne(baugruppe, …teile)        nimmt Teile weg, ohne Angabe eines Teils die ganze Baugruppe
   szene(q, {bg, ebene, ordnung}) gibt der Baugruppe q ein eigenes Grundbild, eine eigene Ebene, eine eigene Reihenfolge
   eigeneTeile(baugruppe, neu, bleibt)  lauter eigene Teile, von den alten bleiben nur die genannten
   arbeit(baugruppe, teil, {…})   anderer Wortlaut oder anderes Werkzeug für eine Arbeit, die es an diesem Teil auch bei anderen Autos gibt
   werk(baugruppe, teil, {…})     eine ganz andere Arbeit an diesem Teil. Die der übrigen Autos bleibt daneben stehen
   eigen(prüfung, {soll, ok})     anderer Sollwert oder anderer gesunder Befund
   nicht(tabelle, 'id id …')      diese Fehler, Prüfungen oder Beschwerden gibt es hier nicht. tabelle ist FEHLER, PROBEN oder KLAGEN */
window.Sonder = (() => {
  const JE_AUTO = 'wenn d nenn need bolts nm winkel kreuz innen folge sitzt min preis fit mass sorte wahl tool toolrein lager norm nass stellt verstellt verstelltNeu bleibt hinweis tun'.split(' '); // nur diese Felder liest das Spiel für jedes Auto einzeln
  const JE_ARBEIT = 'tool muss label kosten danach entwertet stoff'.split(' '); // und an einer Arbeit nur diese
  const res = (v, c, j) => (typeof v === 'function' ? v(c, j) : v);
  return (gilt, name) => {
    function anders(szene, id, neu) {
      const t = SCENES[szene].teile.find((q) => q.id === id); if (!t) throw new Error(`${name}: ${szene}.${id} fehlt`);
      for (const [k, v] of Object.entries(neu)) {
        if (!JE_AUTO.includes(k)) throw new Error(`${name}: ${szene}.${id}.${k} gilt für alle Autos`);
        if (t[k] === v) continue; // gilt schon für alle
        const alt = t[k] === undefined ? { nenn: t.name, need: [], wenn: true }[k] : t[k]; // ohne „wenn“ gibt es ein Teil überall
        t[k] = k === 'tun' ? Object.assign({}, alt, v) : (c, j, ...r) => (gilt(c) ? (typeof v === 'function' ? v(c, j, ...r) : v) : typeof alt === 'function' ? alt(c, j, ...r) : alt);
      }
    }
    function arbeit(szene, id, neu) {
      const t = SCENES[szene].teile.find((q) => q.id === id).tun, frei = t.wenn; if (frei) t.wenn = (c, j) => gilt(c) || frei(c, j);
      for (const [k, v] of Object.entries(neu)) {
        if (!JE_ARBEIT.includes(k)) throw new Error(`${name}: ${szene}.${id}.tun.${k} gilt für alle Autos`);
        const alt = t[k]; t[k] = (c) => (gilt(c) ? v : res(alt, c));
      }
    }
    const werk = (szene, id, tun) => { const t = SCENES[szene].teile.find((q) => q.id === id); (t.werke = t.werke || []).push({ gilt, tun }); };
    function ohne(szene, ...ids) {
      if (!ids.length) { const q = SCENES[szene], alt = q.wenn; q.wenn = (c) => !gilt(c) && (!alt || alt(c)); return; }
      ids.forEach((id) => { const t = SCENES[szene].teile.find((q) => q.id === id), alt = t.wenn; t.wenn = (c, j) => !gilt(c) && (!alt || alt(c, j)); });
    }
    function szene(q, neu) {
      for (const [k, v] of Object.entries(neu)) {
        const alt = q[k];
        q[k] = k === 'ebene' ? { vor: (c, j) => (gilt(c) ? v.vor : alt && res(alt.vor, c, j)), d: (c, j) => (gilt(c) ? v.d(c, j) : alt ? alt.d(c, j) : ''), dann: alt && alt.dann }
          : k === 'ordnung' ? (l, c) => (gilt(c) ? v(l, c) : alt ? alt(l, c) : l)
            : (c, j) => res(gilt(c) ? v : alt, c, j);
      }
    }
    /** Eine Baugruppe, die bisher nur ein anderes Auto hatte, gibt es auch hier. Alle alten Teile fallen weg, die neuen kommen dazu.
        Heißt ein neues Teil wie ein altes, bekommt das alte hier andere Werte, denn jede Kennung gibt es in einer Baugruppe nur einmal. Hat das alte schon eine Arbeit, heißt sie hier nur anders.
        Zurück kommt die Reihenfolge zum Zeichnen. */
    function eigeneTeile(s, neu, bleibt = []) {
      const S = SCENES, alt = S[s].wenn, war = S[s].teile.map((t) => t.id); S[s].wenn = (c) => gilt(c) || !alt || alt(c);
      ohne(s, ...war.filter((id) => !bleibt.includes(id) && !neu.some((t) => t.id === id)));
      neu.forEach(({ id, name: heisst, tun, ...rest }) => {
        if (!war.includes(id)) { S[s].teile.push({ id, name: heisst, ...rest, ...(tun && { tun }), wenn: gilt }); return; }
        const da = tun && S[s].teile.find((t) => t.id === id).tun; if (da && da.id !== tun.id) throw new Error(`${name}: ${s}.${id} hat schon die Arbeit ${da.id}`);
        anders(s, id, { nenn: heisst, wenn: true, ...rest, ...(tun && !da && { tun: { ...tun, wenn: gilt } }) });
        if (da) arbeit(s, id, Object.fromEntries(JE_ARBEIT.map((k) => [k, tun[k]])));
        else { const fremd = !tun && S[s].teile.find((t) => t.id === id).tun, frei = fremd && fremd.wenn; if (fremd) fremd.wenn = (c, j) => !gilt(c) && (!frei || frei(c, j)); } // was hier nicht genannt ist, gibt es hier nicht
      });
      const reihe = [...bleibt, ...neu.map((t) => t.id)]; return (l) => [...reihe.map((id) => l.find((t) => t.id === id)).filter(Boolean), ...l.filter((t) => !reihe.includes(t.id))]; // was später dazukommt, liegt zuoberst
    }
    const eigen = (pid, neu) => Object.entries(neu).forEach(([k, w]) => {
      const p = PROBEN[pid], alt = p[k]; if (k === 'soll' && typeof alt === 'string') p.buch = p.buch || alt; // fürs Handbuch gilt der allgemeine Satz
      p[k] = (c, ...r) => { const x = gilt(c) ? w : alt; return typeof x === 'function' ? x(c, ...r) : x; };
    });
    const nicht = (tabelle, ids) => ids.trim().split(/\s+/).forEach((id) => { const q = tabelle[id], alt = q.nur; q.nur = (c) => !gilt(c) && (!alt || alt(c)); });
    return { anders, arbeit, werk, ohne, szene, eigen, nicht, eigeneTeile };
  };
})();
