/* Service worker da Ficha de Treino.
   1) Agenda a notificação de fim do descanso, que aparece mesmo com o app em segundo plano.
   2) Guarda o app e as fotos em cache para abrir sem internet na academia. */
const CACHE = 'ficha-treino-v11';
const IMGS = 'ficha-img-v1'; // fotos ficam num cache separado, que não é apagado a cada versão
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon.svg', './icon-192.png', './icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('ficha-treino-') && k !== CACHE).map(async (k) => {
        // aproveita as fotos que já estavam no cache antigo antes de apagá-lo
        const old = await caches.open(k), dst = await caches.open(IMGS);
        for (const r of await old.keys()) {
          if (new URL(r.url).pathname.includes('/img/') && !(await dst.match(r))) { const res = await old.match(r); if (res) await dst.put(r, res); }
        }
        return caches.delete(k);
      })))
      .then(() => self.clients.claim())
  );
});

// Espera a rede por até 3 s; sem resposta (academia sem sinal ou sinal fraco), abre a cópia guardada.
function networkFirst(req) {
  const cached = () => caches.match('./index.html', { ignoreSearch: true }).then((r) => r || caches.match('./'));
  return new Promise((resolve) => {
    let done = false;
    const finish = (r) => { if (!done && r) { done = true; resolve(r); } };
    const timer = setTimeout(() => cached().then((r) => { if (r) finish(r); }), 3000);
    fetch(req).then((res) => {
      clearTimeout(timer);
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put('./index.html', copy)); }
      if (done) return;
      if (res.ok) finish(res); else cached().then((r) => finish(r || res));
    }).catch(() => { clearTimeout(timer); cached().then((r) => finish(r || Response.error())); });
  });
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const sameOrigin = url.origin === self.location.origin;
  const isFont = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (!sameOrigin && !isFont) return;

  if (req.mode === 'navigate') { e.respondWith(networkFirst(req)); return; }
  const isImg = sameOrigin && url.pathname.includes('/img/');
  e.respondWith(
    caches.match(req, { ignoreSearch: isImg }).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok || res.type === 'opaque') { const copy = res.clone(); caches.open(isImg ? IMGS : CACHE).then((c) => c.put(req, copy)); }
      return res;
    }))
  );
});

/* ---- Descanso ---- */
let pending = null; // { timer, resolve }

function cancelPending() {
  if (pending) { clearTimeout(pending.timer); pending.resolve(); pending = null; }
}

// Cada repetição do aviso (mesma tag, renotify) faz o Android vibrar de novo.
// O Android ignora padrões de vibração enviados pelo site, então repetir é o jeito de alongar o alerta.
const REPEAT_GAP = 2200;
let stopRepeat = false;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function appOnScreen() {
  const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
  return wins.some((w) => w.visibilityState === 'visible' && w.focused);
}

async function show(d) {
  if (!d.force && await appOnScreen()) return; // com o app na tela, a própria página avisa
  stopRepeat = false;
  const n = Math.max(1, Math.min(5, d.repeat || 3));
  for (let k = 0; k < n; k++) {
    if (k > 0) {
      await sleep(REPEAT_GAP);
      if (stopRepeat || (!d.force && await appOnScreen())) break;
    }
    await self.registration.showNotification(d.title || 'Descanso encerrado', {
      body: d.body || 'Hora da próxima série',
      tag: 'descanso',
      renotify: true,
      requireInteraction: true,
      silent: false,
      vibrate: [1200, 200, 1200, 200, 1200],
      icon: 'icon-192.png',
      badge: 'icon-192.png',
      timestamp: Date.now(),
      data: { url: self.registration.scope }
    });
  }
}

self.addEventListener('notificationclose', () => { stopRepeat = true; });

self.addEventListener('message', (e) => {
  const d = e.data || {};
  if (d.type === 'cancel') { cancelPending(); stopRepeat = true; return; }
  if (d.type !== 'schedule') return;
  cancelPending();
  const delay = Math.max(0, (d.at || 0) - Date.now());
  // waitUntil mantém o service worker vivo até o descanso acabar.
  e.waitUntil(new Promise((resolve) => {
    const timer = setTimeout(() => {
      pending = null;
      show(d).catch(() => {}).finally(resolve);
    }, delay);
    pending = { timer, resolve };
  }));
});

self.addEventListener('notificationclick', (e) => {
  stopRepeat = true;
  e.notification.close();
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((wins) => {
      for (const w of wins) { if ('focus' in w) return w.focus(); }
      return self.clients.openWindow((e.notification.data && e.notification.data.url) || './');
    })
  );
});
