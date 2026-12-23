/* Kleiner Helfer für die Spiele: <script src="../spiele/bande.js"></script>, danach gibt es window.Bande.
   Läuft das Spiel in der App, liegt es dort in einem Rahmen; einzeln geöffnet funktioniert alles genauso. */
(() => {
  const app = new URL('./', document.currentScript.src).href;
  const n = Number(new URLSearchParams(location.search).get('players'));
  let shell = null;
  try { if (parent !== window) shell = parent.BandeApp || null; } catch (e) { /* fremder Rahmen */ }

  window.Bande = {
    /** In der App gewählte Zahl der Menschen (1 bis 6), sonst null: dann selbst fragen. */
    players: n >= 1 && n <= 6 && n % 1 === 0 ? n : null,
    /** Die sechs Spielerfarben, in Sitzreihenfolge. */
    colors: ['#f23d3d', '#2b6cff', '#ffc400', '#12b76a', '#ff7ac8', '#7deaf0'],
    names: ['Rot', 'Blau', 'Gelb', 'Grün', 'Pink', 'Türkis'],
    /** true, wenn das Spiel in der App läuft. */
    inApp: !!shell,
    /** Zurück zur Spielauswahl. */
    home() { if (shell) shell.close(); else location.href = app; },
    /** Sieg melden: Spieler i (0 bis 5) bekommt in der App einen Ring. Nur für Menschen, nicht für Bots. */
    win(i) {
      if (!(i >= 0 && i <= 5)) return;
      try {
        const r = JSON.parse(localStorage.getItem('bande.rings') || '[0,0,0,0]');
        while (r.length <= i) r.push(0);
        r[i] = (r[i] || 0) + 1;
        localStorage.setItem('bande.rings', JSON.stringify(r));
      } catch (e) { /* ohne Speicher eben kein Ring */ }
    },
    /** fn(true), wenn die App das Spiel anhält („Spiel verlassen?"), fn(false), wenn es weitergeht. */
    onPause(fn) { addEventListener('bande:pause', (e) => fn(e.detail)); },
  };
})();
