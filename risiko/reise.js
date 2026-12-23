// Solo-Reise: Stationen für einen Menschen gegen Bots.
// tier: das eigene Volk, start: eigene Extratruppen zu Beginn, gegner: [Tier, Stufe, zusätzliche Truppen je Zug], sterne: [Runde für 3 Sterne, Runde für 2 Sterne]
(function (root) {
  const STATIONEN = [
    { name: 'Kleiner Hunger', karte: 3, tier: 0, gegner: [[2, 'leicht']], kraft: false, sterne: [3, 5], text: 'Zum Warmwerden: ein kleiner Donut und ein Gegner.' },
    { name: 'Frühstück', karte: 0, tier: 0, gegner: [[1, 'leicht'], [3, 'leicht']], kraft: false, sterne: [5, 7], text: 'Ganze Inseln bringen Bonus. Hol dir zuerst eine kleine.' },
    { name: 'Gabelfrühstück', karte: 3, tier: 2, gegner: [[0, 'leicht'], [1, 'leicht']], kraft: true, sterne: [4, 6], text: 'Ab jetzt hat jedes Volk eine Kraft. Deine Enten fliegen beim Verschieben.' },
    { name: 'Burgerbude', karte: 1, tier: 3, gegner: [[0, 'mittel'], [2, 'leicht']], kraft: true, sterne: [5, 8], text: 'Oben und unten ist es sicher, in der Mitte gibt es mehr.' },
    { name: 'Mittagstisch', karte: 0, tier: 1, gegner: [[2, 'mittel'], [3, 'mittel']], kraft: true, sterne: [6, 9], text: 'Deine Wale wachsen mit jeder ersten Eroberung im Zug.' },
    { name: 'Pizza für vier', karte: 2, tier: 0, gegner: [[1, 'mittel'], [2, 'leicht'], [3, 'leicht']], kraft: true, sterne: [7, 9], text: 'Alle wollen den Käsesee. Lass sie sich streiten.' },
    { name: 'Kaffeekränzchen', karte: 3, tier: 3, start: 2, gegner: [[0, 'leicht'], [1, 'mittel'], [2, 'leicht']], kraft: true, sterne: [4, 6], text: 'Vier Völker, zwölf Felder. Da wird gedrängelt.' },
    { name: 'Nachschlag', karte: 1, tier: 2, gegner: [[0, 'schwer'], [3, 'mittel']], kraft: true, sterne: [6, 9], text: 'Die Krabben haben geübt.' },
    { name: 'Lange Tafel', karte: 0, tier: 0, gegner: [[1, 'mittel'], [2, 'mittel']], kraft: true, lang: true, sterne: [11, 14], text: 'Diesmal zählt die ganze Karte.' },
    { name: 'Lieferdienst', karte: 2, tier: 3, start: 3, gegner: [[0, 'schwer'], [1, 'schwer']], kraft: true, sterne: [7, 10], text: 'Zwei harte Gegner. Spring ihnen in den Rücken.' },
    { name: 'Mitternachtssnack', karte: 1, tier: 1, start: 3, gegner: [[2, 'schwer', 1], [3, 'schwer', 1]], kraft: true, sterne: [6, 9], text: 'Beide Gegner bekommen in jedem Zug eine Truppe extra.' },
    { name: 'Das große Fressen', karte: 0, tier: 2, gegner: [[0, 'schwer', 1], [1, 'schwer', 1], [3, 'schwer', 1]], kraft: true, sterne: [7, 9], text: 'Drei gegen dich, alle mit Extratruppen. Guten Appetit.' },
  ];
  // Aufstellung für Regeln.create
  const aufstellung = i => { const t = STATIONEN[i]; return { karte: t.karte, kraft: t.kraft, short: !t.lang, players: [{ animal: t.tier, kind: 'mensch', start: t.start || 0 }, ...t.gegner.map(g => ({ animal: g[0], kind: 'bot', level: g[1], plus: g[2] || 0 }))] }; };
  const sterne = (i, runde) => runde <= STATIONEN[i].sterne[0] ? 3 : runde <= STATIONEN[i].sterne[1] ? 2 : 1;
  const api = { STATIONEN, aufstellung, sterne };
  if (typeof module !== 'undefined') module.exports = api; else root.Reise = api;
})(this);
