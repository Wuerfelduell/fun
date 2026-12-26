/* Hält das Spiel auf dem Handy vor: Beim zweiten Mal startet es sofort, und es läuft auch ohne Netz.
   Dateien mit ?v= ändern sich nie mehr, sie kommen aus dem Speicher. Die Seite selbst kommt aus dem Netz, damit eine neue Fassung sofort da ist, und nur ohne Netz aus dem Speicher.
   Jede Fassung hat ihren eigenen Speicher. Der alte fliegt raus, wenn die neue ganz da ist. ui.js meldet das Ding an und schickt nach dem Start die Liste aller Dateien. */
const NAME = 'schrauberbude-', REST = NAME + 'rest', GEDULD = 4000;
const fassung = (url) => new URL(url).searchParams.get('v'), ohneFrage = (url) => url.split(/[?#]/)[0];

addEventListener('install', () => skipWaiting());
addEventListener('activate', (e) => e.waitUntil(clients.claim()));

addEventListener('fetch', (e) => {
  const { request } = e; if (request.method !== 'GET' || !request.url.startsWith(location.origin)) return;
  e.respondWith(fassung(request.url) ? fest(request.url) : request.mode === 'navigate' ? seite(request) : lose(e));
});

/** Datei mit Fassung: einmal holen, dann nie wieder */
async function fest(url) {
  const da = await caches.match(url); if (da) return da;
  const neu = await fetch(url); if (neu.ok) await (await caches.open(NAME + fassung(url))).put(url, neu.clone());
  return neu;
}
/** Die Seite: aus dem Netz, und wenn das zu lange dauert oder keines da ist, die letzte von hier */
async function seite(request) {
  const kiste = await caches.open(REST), key = ohneFrage(request.url), netz = fetch(request).then((neu) => { if (neu.ok) kiste.put(key, neu.clone()); return neu; });
  const alt = await kiste.match(key); if (!alt) return netz;
  return Promise.race([netz.catch(() => alt), new Promise((ab) => setTimeout(() => ab(alt), GEDULD))]);
}
/** Schriften, Symbol und der Helfer der Spielesammlung: sofort von hier, daneben auffrischen */
async function lose(e) {
  const kiste = await caches.open(REST), key = ohneFrage(e.request.url), alt = await kiste.match(key), netz = fetch(e.request).then((neu) => { if (neu.ok) kiste.put(key, neu.clone()); return neu; });
  if (!alt) return netz;
  e.waitUntil(netz.catch(() => {})); return alt;
}

/** Nach dem Start alles Übrige nachholen, dann die alten Fassungen wegwerfen */
addEventListener('message', (e) => e.waitUntil((async () => {
  const mitV = e.data.filter(fassung); if (!mitV.length) return;
  for (const url of mitV) if (!(await fest(url)).ok) return;
  const jetzt = [REST, NAME + fassung(mitV[0])];
  for (const k of await caches.keys()) if (k.startsWith(NAME) && !jetzt.includes(k)) await caches.delete(k);
})().catch(() => { /* kein Netz mehr: beim nächsten Start geht es weiter */ })));
