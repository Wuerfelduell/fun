/* Anlässe: Rennen, Schulen, Fernsehen, Firmen und Wetten. Ein Angebot liegt einen Abend lang auf dem Tisch,
   höchstens zwei sind zugesagt. S.anlass = { angebot, fix }. */
const Anlass = (() => {
  const Z = Math.random, wahl = (a) => a[Z() * a.length | 0], rund = (n, r) => Math.round(n / r) * r;
  const piste = (S, o) => S.pisten.find((p) => p.id === o.p);
  const frueh = (S, id) => S.heute.frueh?.[id];
  const ART = {
    rennen: {
      name: 'Skirennen', kann: (S) => S.pisten.filter((p) => p.farbe !== 'blau' && p.hm >= 170 && p.r.guete > .3),
      neu: (S, L) => { const p = wahl(L); return { p: p.id, in: 2 + (Z() * 3 | 0), lohn: rund(9000 + p.hm * 45, 500), strafe: 6000 }; },
      text: (S, o) => `Der Skiverband sucht einen Hang und will Piste ${piste(S, o)?.nr}. In der Früh muss sie griffig gewalzt sein, überall mindestens 30 cm haben und offen bleiben. Wer selbst vorläuft und schnell ist, bekommt mehr.`,
      kurz: (S, o) => `Rennen auf Piste ${piste(S, o)?.nr}`,
      ende: (S, R, o) => { const f = frueh(S, o.p), p = piste(S, o), nein = !p ? 'Die Piste gibt es nicht mehr.' : !f?.offen || !p.offen ? 'Die Piste war gesperrt.' : f.t < 30 ? `Nur ${Math.round(f.t)} cm an der dünnsten Stelle.` : f.q < .78 ? 'Die Piste war nicht griffig genug.' : null; if (!nein) S.rennen = (S.rennen || 0) + 1; return nein || { mehr: o.vorlauf ? o.lohn * .5 * o.vorlauf : 0, ruf: .22 }; },
    },
    schule: {
      name: 'Schulskikurs', kann: (S) => S.pisten.filter((p) => p.farbe === 'blau'),
      neu: () => { const n = rund(80 + Z() * 160, 10); return { n, in: 1 + (Z() * 3 | 0), lohn: n * 24, strafe: n * 8 }; },
      text: (S, o) => `${o.n} Kinder, die meisten stehen zum ersten Mal auf Skiern. Den ganzen Tag muss eine blaue Piste offen sein, und im Schnitt darf am Lift niemand länger als 9 Minuten stehen.`,
      kurz: (S, o) => `Schulskikurs, ${o.n} Kinder`,
      ende: (S, R) => !S.pisten.some((p) => p.farbe === 'blau' && p.offen && frueh(S, p.id)?.offen) ? 'Keine blaue Piste war den ganzen Tag offen.' : R.stau > 9 ? `Am Lift standen sie im Schnitt ${Math.round(R.stau)} Minuten.` : { ruf: .08 },
    },
    tv: {
      name: 'Fernsehteam', kann: (S) => S.rekord > 350 ? [1] : [],
      neu: () => ({ in: 1 + (Z() * 3 | 0), lohn: 0, strafe: 0 }),
      text: () => 'Das Regionalfernsehen dreht einen ganzen Tag lang. Zeigt es zufriedene Gäste (mindestens 65 %) und keinen Lift, der wegen einer Störung länger als eine Stunde steht, spricht sich das herum. Sonst auch.',
      kurz: () => 'Fernsehteam dreht',
      ende: (S, R) => R.zufr < .65 ? { schlecht: `Nur ${Math.round(R.zufr * 100)} % der Gäste waren zufrieden, und genau die anderen kamen ins Bild.`, ruf: -.25 } : S.heute.langPanne ? { schlecht: 'Das halbe Fernsehbild war ein stehender Lift.', ruf: -.25 } : { ruf: .5 },
    },
    firma: {
      name: 'Firmenausflug', kann: (S) => S.huetten.length && S.pisten.length > 2 ? [1] : [],
      neu: () => { const n = rund(60 + Z() * 160, 10); return { n, in: 1 + (Z() * 4 | 0), lohn: n * 55, strafe: n * 12 }; },
      text: (S, o) => `${o.n} Leute aus der Buchhaltung wollen Ski fahren und danach in die Hütte. Drei Pisten müssen am Morgen offen sein, die bei der Hütte gehört dazu.`,
      kurz: (S, o) => `Firmenausflug, ${o.n} Leute`,
      ende: (S) => { const auf = S.pisten.filter((p) => frueh(S, p.id)?.offen); return auf.length < 3 ? `Nur ${auf.length} Pisten waren offen.` : !auf.some((p) => S.huetten.some((h) => h.piste === p.id)) ? 'Zur Hütte kam niemand.' : { ruf: .06 }; },
    },
    wette: {
      name: 'Wette mit dem Nachbarn', kann: (S) => S.buch.length > 3 && S.geld > 20000 ? [1] : [],
      neu: (S) => { const b = S.buch.slice(-4).filter((x) => x.g), m = b.reduce((a, x) => a + x.g, 0) / Math.max(1, b.length); return { ziel: rund(m * (.95 + Z() * .3), 10) || 100, in: 1, lohn: 0, strafe: 0 }; },
      text: (S, o) => `Der Liftbesitzer vom Nachbartal wettet, dass du am nächsten Tag keine ${o.ziel.toLocaleString('de-DE')} Gäste schaffst. Eins zu eins, bar auf die Hand. Wie viel setzt du?`,
      kurz: (S, o) => `Wette: ${o.ziel.toLocaleString('de-DE')} Gäste, Einsatz ${o.satz.toLocaleString('de-DE')} €`,
      ende: (S, R, o) => R.gaeste >= o.ziel ? { mehr: o.satz } : { schlecht: `Es kamen nur ${R.gaeste.toLocaleString('de-DE')}. Er kassiert deinen Einsatz.`, mehr: -o.satz },
      einsatz: (S) => [.08, .2, .45].map((f) => Math.max(1000, rund(Math.min(S.geld, 400000) * f, 1000))),
    },
  };
  const da = (S) => S.anlass || (S.anlass = { angebot: null, fix: [] });
  /** Am Abend: vielleicht liegt ein neues Angebot da. */
  function abend(S) {
    const A = da(S); A.angebot = null; A.fix = A.fix.filter((o) => o.tag >= S.tag);
    if (A.fix.length > 1 || S.buch.length < 2 || Z() > .6) return;
    const zu = Object.keys(ART).filter((k) => !A.fix.some((o) => o.k === k) && A.letzt !== k).map((k) => [k, ART[k].kann(S)]).filter((x) => x[1].length);
    if (!zu.length) return;
    const [k, L] = wahl(zu), o = ART[k].neu(S, L); o.k = k; o.tag = S.tag + o.in - 1; A.letzt = k;
    if (o.tag < Betrieb.TAGE && !A.fix.some((f) => f.tag === o.tag)) A.angebot = o;
  }
  const heute = (S) => da(S).fix.filter((o) => o.tag === S.tag);
  function merkeFrueh(S) { S.heute.frueh = {}; for (const p of S.pisten) S.heute.frueh[p.id] = { offen: p.offen, q: p.r.guete, t: Betrieb.duenn(p) }; }
  /** Betriebsschluss: abrechnen. Liefert Zeilen für den Bericht. */
  function schluss(S, R) {
    return heute(S).map((o) => {
      const e = ART[o.k].ende(S, R, o), kurz = ART[o.k].kurz(S, o);
      if (typeof e === 'string') { S.geld -= o.strafe; S.ruf = Math.max(0, S.ruf - .1); return { kurz, gut: false, text: e, geld: -o.strafe }; }
      const geld = Math.round((e.schlecht ? 0 : o.lohn) + (e.mehr || 0)); S.geld += geld; S.ruf = Berg.klemm(S.ruf + (e.ruf || 0), 0, 5);
      return { kurz, gut: !e.schlecht, text: e.schlecht || (e.ruf ? 'Gelungen, das spricht sich herum.' : 'Gewonnen.'), geld };
    });
  }
  return { ART, da, abend, heute, merkeFrueh, schluss };
})();
