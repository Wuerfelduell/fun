/* Sechserbande: Startbildschirm und Bühne. Die Spiele selbst liegen in ihren eigenen Ordnern, siehe games.js. */
(() => {
  const $ = (id) => document.getElementById(id);
  const WORDS = ['', 'Allein', 'Zu zweit', 'Zu dritt', 'Zu viert', 'Zu fünft', 'Zu sechst'];
  const MOST = FINGER_COLORS.length;
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const store = {
    get(k, d) { try { const v = JSON.parse(localStorage.getItem('bande.' + k)); return v ?? d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('bande.' + k, JSON.stringify(v)); } catch (e) { /* privater Modus */ } },
  };
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; };
  /** Helle Schrift auf dunklen Kacheln, dunkle auf hellen. */
  const onColor = (c) => {
    const [r, g, b] = [1, 3, 5].map((i) => { const v = parseInt(c.slice(i, i + 2), 16) / 255; return v <= .04 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; });
    const L = .2126 * r + .7152 * g + .0722 * b;
    return (L + .05) / (.0165 + .05) > 1.05 / (L + .05) ? '#2b1145' : '#ffffff';
  };

  const TABS = window.TABS || [{ id: 'alle', name: 'Alle' }];
  let tab = TABS[0];
  let count = Math.min(MOST, Math.max(1, store.get('count', 2) | 0));
  // Ältere Spielstände kennen nur vier Finger.
  const readRings = () => { const r = store.get('rings', []); return FINGER_COLORS.map((_, i) => r[i] || 0); };
  let shownRings = readRings();

  /* ---------- Töne ---------- */
  let ac = null;
  const tone = (f, t = .09, type = 'triangle', to = f * 1.5, vol = .16) => {
    if (!store.get('sound', true)) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
      const o = ac.createOscillator(), g = ac.createGain(), n = ac.currentTime;
      o.type = type; o.frequency.setValueAtTime(f, n); o.frequency.exponentialRampToValueAtTime(to, n + t);
      g.gain.setValueAtTime(vol, n); g.gain.exponentialRampToValueAtTime(.001, n + t + .05);
      o.connect(g).connect(ac.destination); o.start(n); o.stop(n + t + .06);
    } catch (e) { /* kein Ton */ }
  };
  const buzz = (ms) => { if (navigator.vibrate) navigator.vibrate(ms); };

  /* ---------- Finger: wer spielt mit ---------- */
  const fingers = FINGER_COLORS.map((_, i) => {
    const b = el('button', 'finger'); b.type = 'button';
    b.setAttribute('role', 'radio'); b.setAttribute('aria-label', WORDS[i + 1]);
    b.addEventListener('click', () => { tone([262, 330, 392, 523, 659, 784][i]); buzz(8); setCount(i + 1); });
    $('fingers').append(b);
    return b;
  });
  const drawFinger = (i, fresh) => { fingers[i].innerHTML = finger(i, { rings: shownRings[i], fresh, hat: tab.hat }); };
  $('fingers').addEventListener('keydown', (e) => {
    const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
    if (!d) return;
    e.preventDefault(); setCount(Math.min(MOST, Math.max(1, count + d))); fingers[count - 1].focus();
  });
  function setCount(n) {
    const changed = n !== count;
    count = n; store.set('count', n);
    fingers.forEach((b, i) => { b.classList.toggle('on', i < n); b.setAttribute('aria-checked', i === n - 1); b.tabIndex = i === n - 1 ? 0 : -1; });
    $('count').textContent = WORDS[n];
    if (changed) { $('count').classList.remove('pop'); void $('count').offsetWidth; $('count').classList.add('pop'); arrange(true); }
  }
  // Jeder Finger ist anders lang; in hohen Kopfbereichen wachsen sie nicht mit, sondern stehen auf der Tischkante.
  new ResizeObserver(() => {
    const h = $('fingers').clientHeight, w = fingers[0].clientWidth;
    $('fingers').style.setProperty('--h', h + 'px');
    fingers.forEach((b, i) => b.style.setProperty('--lift', Math.max(0, h - w * 2.9) + [.3, .1, .2, .4, .14, .3][i] * w + 'px'));
  }).observe($('fingers'));
  /** Neue Siege seit dem letzten Mal: der Ring fällt auf den Finger. */
  function updateRings() {
    const now = readRings();
    for (let i = 0; i < MOST; i++) {
      const more = now[i] > shownRings[i];
      if (now[i] === shownRings[i]) continue;
      shownRings[i] = now[i]; drawFinger(i, more);
      if (more && i < count) setTimeout(() => { tone(1320, .25, 'sine', 1760, .2); buzz(20); }, 800);
    }
  }

  /* ---------- Kacheln ---------- */
  const tiles = new Map();
  for (const g of GAMES) {
    const t = el('button', 'tile'); t.type = 'button';
    t.style.setProperty('--c', g.color); t.style.setProperty('--on', onColor(g.color));
    const img = el('img'); img.src = `art/${g.id}.svg`; img.alt = ''; img.addEventListener('error', () => { img.style.visibility = 'hidden'; });
    const who = el('span', 'who'); who.setAttribute('role', 'img');
    for (let i = 1; i <= MOST; i++) { const p = el('i'); p.style.setProperty('--p', FINGER_COLORS[i - 1]); who.append(p); }
    const cap = el('span', 'cap'), name = el('b'), text = el('span');
    name.textContent = g.name; text.textContent = g.live ? g.text : 'Kommt bald';
    cap.append(name, text); t.append(img, who, cap);
    if (g.live) t.addEventListener('click', () => { tone(196, .16, 'triangle', 588); buzz(12); play(g, t); });
    else { t.classList.add('soon'); t.setAttribute('aria-disabled', 'true'); }
    tiles.set(g.id, t);
  }
  const dice = el('button', 'tile dice', `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="4" y="4" width="56" height="56" rx="15" fill="#2b1145"/><g><circle cx="20" cy="20" r="6.5" fill="#f23d3d"/><circle cx="44" cy="20" r="6.5" fill="#5b8eff"/><circle cx="20" cy="44" r="6.5" fill="#ffc400"/><circle cx="44" cy="44" r="6.5" fill="#12b76a"/></g></svg><b></b>`);
  dice.type = 'button';

  /** Eintrag des Spiels für den offenen Tab: 'lustig' gilt immer, 'gemeinsam:2' nur zu zweit, 'gemeinsam:2-4' zu zweit bis viert. */
  const entry = (g) => (g.tabs || [g.hub || '']).find((t) => t.split(':')[0] === tab.id);
  const shown = () => (tab.id === 'alle' ? GAMES : GAMES.filter(entry));
  const span = (g) => { const [a, b = a] = ((entry(g) || '').split(':')[1] || '').split('-').map(Number); return a ? [a, b] : g.players; };
  const fits = (g) => g.live && span(g)[0] <= count && count <= span(g)[1];

  /** Die letzten Spiele als kurze Reihe, sobald es genug gibt, dass sich das lohnt. */
  function recentRow() {
    const last = store.get('recent', []).map((id) => GAMES.find((g) => g.id === id)).filter((g) => g && fits(g)).slice(0, 8);
    if (tab.id !== 'alle' || last.length < 2) return [];
    const h = el('h2'), row = el('div'); h.textContent = 'Zuletzt gespielt'; row.id = 'recent';
    for (const g of last) {
      const b = el('button', 'mini'), img = el('img'), name = el('span'); b.type = 'button'; b.style.setProperty('--c', g.color);
      img.src = `art/${g.id}.svg`; img.alt = ''; name.textContent = g.name; b.append(img, name);
      b.addEventListener('click', () => { tone(196, .16, 'triangle', 588); buzz(12); play(g, b); }); row.append(b);
    }
    return [h, row];
  }

  /** Passende Spiele zuerst, der Rest darunter; mit weichem Umsortieren. */
  function arrange(move) {
    const main = shown(), all = [...main.map((g) => tiles.get(g.id)), dice], from = new Map();
    if (move && !calm) for (const t of all) if (t.isConnected) from.set(t, t.getBoundingClientRect());
    const list = main.filter(fits), less = main.filter((g) => g.live && span(g)[1] < count), more = main.filter((g) => g.live && span(g)[0] > count), soon = main.filter((g) => !g.live);
    const table = $('table'), recent = recentRow(); table.textContent = ''; table.append(...recent);
    if (!main.length) { const p = el('p'); p.id = 'empty'; p.textContent = 'Hier kommen bald die ersten Spiele.'; table.append(p); }
    const put = (gs, title) => {
      if (!gs.length) return;
      if (title) { const h = el('h2'); h.textContent = title; table.append(h); }
      for (const g of gs) {
        const t = tiles.get(g.id), who = t.querySelector('.who'), [lo, hi] = span(g);
        who.setAttribute('aria-label', lo === hi ? `${lo} Spieler` : `${lo} bis ${hi} Spieler`);
        [...who.children].forEach((p, i) => p.classList.toggle('a', i < hi));
        table.append(t);
      }
    };
    if (main.length && !list.length) { const p = el('p'); p.id = 'empty'; p.textContent = `${WORDS[count]} gibt es hier noch kein Spiel.`; table.append(p); }
    put(list, recent.length ? 'Alle Spiele' : '');
    if (list.length > 1) { dice.lastElementChild.textContent = count > 1 ? 'Überrasch uns!' : 'Überrasch mich!'; dice.classList.toggle('wide', list.length % 2 === 0); table.append(dice); }
    put(more, 'Dafür braucht es mehr Leute'); put(less, 'Mit weniger Leuten'); put(soon, 'Wird gerade gebaut');
    for (const [t, a] of from) {
      if (!t.isConnected || !t.animate) continue;
      const b = t.getBoundingClientRect(), dx = a.left - b.left, dy = a.top - b.top;
      if (dx || dy) t.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: 340, easing: 'cubic-bezier(.2,.9,.25,1.05)' });
    }
  }
  const roll = async () => {
    if (dice.classList.contains('roll')) return;
    const list = shown().filter(fits), last = store.get('recent', [])[0];
    if (!list.length) { tone(220, .18, 'triangle', 150); return; }
    const pool = list.filter((g) => g.id !== last), from = pool.length ? pool : list, pick = from[Math.floor(Math.random() * from.length)], goal = tiles.get(pick.id);
    // Ein paar Sprünge über die gerade sichtbaren Kacheln, dann zum Treffer; gleich lang, egal wie viele Spiele es gibt.
    const seen = list.map((g) => tiles.get(g.id)).filter((t) => { const r = t.getBoundingClientRect(); return r.bottom > 40 && r.top < innerHeight - 40; });
    for (const d of [dice, $('luck')]) d.classList.add('roll');
    for (let k = 0, t = null; k <= 10; k++) {
      if (k === 10 || calm || seen.length < 2) { t = goal; k = 10; t.scrollIntoView({ block: 'nearest' }); } else { const rest = seen.filter((x) => x !== t); t = rest[Math.floor(Math.random() * rest.length)]; }
      t.classList.add('hit'); tone(300 + k * 45, .05); buzz(6);
      await new Promise((r) => setTimeout(r, k === 10 ? 420 : 60 + k * k * 2.2)); t.classList.remove('hit');
    }
    for (const d of [dice, $('luck')]) d.classList.remove('roll');
    tone(392, .2, 'triangle', 784); play(pick, goal);
  };
  dice.addEventListener('click', roll);
  $('luck').addEventListener('click', roll);

  /* ---------- Tabs ---------- */
  const tabEls = TABS.map((t) => {
    const b = el('button'); b.type = 'button'; b.id = 'tab-' + t.id; b.textContent = t.name;
    b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', 'table');
    b.addEventListener('click', () => goTab(t.id)); $('tabs').append(b);
    return b;
  });
  const tabAt = (d) => { const t = TABS[TABS.indexOf(tab) + d]; if (t) goTab(t.id); return !!t; };
  $('tabs').addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d && tabAt(d)) { e.preventDefault(); tabEls[TABS.indexOf(tab)].focus(); } });

  // Weiche Kante, wo die Leiste noch weitergeht.
  const edges = () => { const b = $('tabs'), rest = b.scrollWidth - b.clientWidth - b.scrollLeft; $('strip').classList.toggle('l', b.scrollLeft > 6); $('strip').classList.toggle('r', rest > 6); };
  $('tabs').addEventListener('scroll', edges, { passive: true }); new ResizeObserver(edges).observe($('tabs'));

  /** Zeigt einen Tab; die Finger setzen dazu auf, was zu ihm passt. */
  function showTab(id, smooth = true) {
    const next = TABS.find((t) => t.id === id) || TABS[0], dir = TABS.indexOf(next) - TABS.indexOf(tab);
    if (!dir && tabEls[0].hasAttribute('aria-selected')) return;
    tab = next;
    tabEls.forEach((b, i) => { b.setAttribute('aria-selected', TABS[i] === tab); b.tabIndex = TABS[i] === tab ? 0 : -1; });
    const on = tabEls[TABS.indexOf(tab)], bar = $('tabs'), table = $('table');
    table.setAttribute('aria-labelledby', on.id);
    bar.scrollTo({ left: on.offsetLeft - (bar.clientWidth - on.offsetWidth) / 2, behavior: smooth && !calm ? 'smooth' : 'auto' });
    fingers.forEach((b, i) => drawFinger(i));
    arrange(); table.scrollTop = 0;
    const y = $('desk').offsetTop; if (scrollY > y) scrollTo(0, y);
    if (smooth && !calm && dir) table.animate([{ transform: `translateX(${dir > 0 ? 46 : -46}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 240, easing: 'cubic-bezier(.2,.8,.3,1)' });
  }
  // Die Zurück-Geste führt aus jedem Tab erst zu „Alle“ und dann hinaus; Wechsel dazwischen zählen nicht einzeln.
  function goTab(id) {
    if (id === tab.id) return;
    const inside = history.state && history.state.tab, first = id === TABS[0].id;
    tone(first ? 392 : 440 + 40 * TABS.findIndex((t) => t.id === id), .08); buzz(6);
    if (first) { if (inside) history.back(); } else history[inside ? 'replaceState' : 'pushState']({ tab: id }, '', '#' + id);
    showTab(id);
  }
  // Quer wischen wechselt den Tab. Am Rand gehört die Geste Android, in der Reihe „Zuletzt gespielt“ dem Blättern.
  let swipe = null;
  $('table').addEventListener('touchstart', (e) => { const t = e.touches[0]; swipe = e.touches.length === 1 && t.clientX > 28 && t.clientX < innerWidth - 28 && !e.target.closest('#recent') ? { x: t.clientX, y: t.clientY, at: e.timeStamp } : null; }, { passive: true });
  $('table').addEventListener('touchend', (e) => {
    if (!swipe) return;
    const t = e.changedTouches[0], dx = t.clientX - swipe.x, dy = t.clientY - swipe.y;
    if (Math.abs(dx) > 56 && Math.abs(dx) > 2 * Math.abs(dy) && e.timeStamp - swipe.at < 700 && tabAt(dx < 0 ? 1 : -1) && e.cancelable) e.preventDefault();
    swipe = null;
  });
  /** Was gerade verdeckt ist, soll weder Tastatur noch Vorleser erreichen. */
  const lockPages = () => { $('home').inert = !!(run || !$('menu').hidden); };

  /* ---------- Bühne: ein Spiel läuft ---------- */
  let run = null, lock = null;
  const depth = () => (history.state && history.state.d) || 0;
  const installed = () => matchMedia('(display-mode:fullscreen),(display-mode:standalone)').matches && !document.fullscreenElement;
  const canFull = () => !!document.documentElement.requestFullscreen && !installed();
  const touch = matchMedia('(pointer:coarse)').matches;
  const goFull = () => (canFull() && store.get('full', touch) && !document.fullscreenElement ? document.documentElement.requestFullscreen({ navigationUI: 'hide' }).catch(() => {}) : Promise.resolve());
  const wake = async () => { try { lock = await navigator.wakeLock.request('screen'); } catch (e) { lock = null; } };
  const signal = (paused) => { try { const w = run.frame.contentWindow; w.dispatchEvent(new w.CustomEvent('bande:pause', { detail: paused })); } catch (e) { /* Spiel ohne Pause */ } };
  const forward = (id) => { for (let d = depth() + 1; d <= 2; d++) history.pushState({ d, tab: tab === TABS[0] ? undefined : tab.id }, '', '#' + id); };

  function play(g, from) {
    if (run) return;
    const [lo, hi] = span(g), n = Math.min(hi, Math.max(lo, count));
    const url = new URL(g.url, location.href); url.searchParams.set('players', n);
    const frame = el('iframe'); frame.title = g.name; frame.allow = 'fullscreen; autoplay; screen-wake-lock; accelerometer; gyroscope; gamepad; vibrate'; frame.src = url.href;
    const me = run = { g, frame, paused: false };
    store.set('recent', [g.id, ...store.get('recent', []).filter((id) => id !== g.id)].slice(0, 12));
    forward(g.id);
    goFull().then(() => { if (g.orient && screen.orientation && screen.orientation.lock) screen.orientation.lock(g.orient === 'quer' ? 'landscape' : 'portrait').catch(() => {}); });
    wake();

    const stage = $('stage'), splash = $('splash');
    stage.style.setProperty('--c', g.color); stage.style.setProperty('--on', onColor(g.color));
    $('s-art').src = `art/${g.id}.svg`; $('s-name').textContent = g.name; $('s-text').textContent = g.text;
    stage.hidden = false; stage.classList.remove('ready'); splash.hidden = false;
    document.body.classList.add('playing'); lockPages();
    const r = from ? from.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 };
    me.at = `${r.left + r.width / 2}px ${r.top + r.height / 2}px`;
    if (!calm) splash.animate([{ clipPath: `circle(0 at ${me.at})` }, { clipPath: `circle(150% at ${me.at})` }], { duration: 420, easing: 'cubic-bezier(.5,0,.3,1)' });

    const since = performance.now(); let done = false;
    const reveal = () => {
      if (done) return; done = true;
      setTimeout(() => {
        if (run !== me) return;
        stage.classList.add('ready');
        const a = calm ? null : splash.animate([{ transform: 'none' }, { transform: 'translateY(-101%)' }], { duration: 380, easing: 'cubic-bezier(.6,0,.3,1)' });
        const end = () => { if (run === me) { splash.hidden = true; frame.focus(); } };
        if (a) a.onfinish = end; else end();
      }, Math.max(0, 950 - (performance.now() - since)));
    };
    frame.addEventListener('load', () => {
      if (run !== me) return;
      let d = null; try { d = frame.contentDocument; } catch (e) { /* Fehlerseite des Browsers */ }
      if (!d) { me.failed = true; pause(); $('p-title').textContent = 'Kein Netz'; return; }
      // Links zurück zur App schließen den Rahmen, statt sie in ihm noch einmal zu öffnen.
      d.addEventListener('click', (e) => {
        const a = e.target.closest && e.target.closest('a[href]');
        if (a && !e.defaultPrevented && new URL(a.href).pathname.replace(/index\.html$/, '') === location.pathname.replace(/index\.html$/, '')) { e.preventDefault(); close(); }
      });
      reveal();
    });
    setTimeout(reveal, 9000);
    $('slot').append(frame);
  }

  function pause() {
    if (!run || run.paused) return;
    run.paused = true; $('p-title').textContent = 'Pause'; $('p-go').textContent = run.failed ? 'Nochmal versuchen' : 'Weiterspielen';
    $('pause').hidden = false; $('p-go').focus({ preventScroll: true }); signal(true);
  }
  function resume() {
    const { g, failed } = run;
    $('pause').hidden = true;
    if (failed) { drop(); play(g); return; }
    run.paused = false; forward(g.id); goFull(); signal(false); run.frame.focus();
  }
  function drop() { run.frame.remove(); run = null; $('pause').hidden = true; $('stage').hidden = true; }
  /** Spiel beenden und zurück zur Auswahl. */
  function close() {
    if (!run) return;
    const { g, at } = run;
    drop();
    if (lock) { lock.release().catch(() => {}); lock = null; }
    if (screen.orientation && screen.orientation.unlock) try { screen.orientation.unlock(); } catch (e) { /* nicht gesperrt */ }
    document.body.classList.remove('playing'); lockPages();
    if (!calm) {
      const s = $('splash'); $('stage').hidden = false; $('stage').classList.remove('ready'); s.hidden = false;
      s.animate([{ clipPath: `circle(150% at ${at})` }, { clipPath: `circle(0 at ${at})` }], { duration: 340, easing: 'cubic-bezier(.4,0,.4,1)' }).onfinish = () => { if (!run) $('stage').hidden = true; };
    }
    const d = depth(); if (d) history.go(-d); else showTab(history.state && history.state.tab);
    updateRings(); if (tab === TABS[0]) arrange();
    const t = tiles.get(g.id); if (t) t.focus({ preventScroll: true });
  }
  window.BandeApp = { close };
  $('p-go').addEventListener('click', resume);
  $('p-out').addEventListener('click', close);
  // Zurück-Geste: erst anhalten, beim zweiten Mal zur Auswahl.
  addEventListener('popstate', () => {
    if (!run) { const d = depth(); if (d) history.go(-d); else showTab(history.state && history.state.tab); } else if (run.paused) close(); else if (depth() < 2) pause();
  });
  // Unter Android beendet die Zurück-Geste zuerst das Vollbild; das zählt genauso als Anhalten.
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && run && touch) pause(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && run) wake(); });

  /* ---------- Einstellungen ---------- */
  const sw = (id, key, dflt) => { const b = $(id), show = () => b.setAttribute('aria-checked', !!store.get(key, dflt)); show(); b.addEventListener('click', () => { store.set(key, !store.get(key, dflt)); show(); tone(440); }); };
  sw('m-sound', 'sound', true); sw('m-full', 'full', touch);
  $('m-full').hidden = !canFull();
  const menu = (open) => { $('menu').hidden = !open; lockPages(); (open ? $('m-close') : $('more')).focus({ preventScroll: true }); $('m-rings').firstElementChild.textContent = 'Alle Ringe abziehen'; $('m-rings').hidden = !shownRings.some(Boolean); };
  $('more').addEventListener('click', () => menu(true));
  $('m-close').addEventListener('click', () => menu(false));
  $('menu').addEventListener('click', (e) => { if (e.target === $('menu')) menu(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (!$('menu').hidden) menu(false); else if (run && run.paused) resume(); } });
  $('m-rings').addEventListener('click', () => { store.set('rings', []); updateRings(); $('m-rings').firstElementChild.textContent = 'Alle Ringe sind weg'; tone(330, .2, 'triangle', 165); });

  let prompt = null;
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); prompt = e; $('install').hidden = false; });
  $('install').addEventListener('click', () => { if (prompt) prompt.prompt(); prompt = null; $('install').hidden = true; });
  addEventListener('appinstalled', () => { $('install').hidden = true; });

  /* ---------- Los ---------- */
  const home = location.pathname, hash = location.hash.slice(1), was = history.state;
  if (!depth() && !(was && was.tab)) {
    history.replaceState({ d: 0 }, '', home);
    if (TABS.some((t, i) => i && t.id === hash)) history.pushState({ tab: hash }, '', '#' + hash);
  }
  setCount(count); showTab(history.state && history.state.tab, false);
  // Neu geladen, während ein Spiel lief (oder direkter Link wie #risiko): gleich wieder hinein.
  const again = GAMES.find((g) => g.live && g.id === hash);
  if (again) play(again); else if (depth()) history.replaceState({ d: 0 }, '', home);
})();
