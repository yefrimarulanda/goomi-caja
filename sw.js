// Caja Goomi: guarda la app en el teléfono para que abra aunque no haya internet.
// Las ventas NO pasan por aquí: van directo a la hoja (o a la cola si no hay señal).
const V = 'goomi-caja-v3';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png', 'caja.mp3', 'outfit-latin.woff2',
  './logo.png', './mascota.png', './vinagre.webp', './colageno.webp', './biotina.webp', './magnesio.webp', './probioticos.webp',
  './manzanilla.webp', './shot-colageno.webp', './matizante-beige.webp', './matizante-cenizo.webp', './biotina-softgel.webp'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(u => new Request(u, {cache: 'reload'})))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return; // la hoja de Google siempre en vivo
  // la página: primero internet (para recibir actualizaciones), si no hay, la copia guardada
  if (r.mode === 'navigate') {
    // con señal débil no se queda en blanco: a los 3 s abre la copia guardada
    const red = fetch(r).then(res => {
      if (res.ok && res.type === 'basic') { const cp = res.clone(); caches.open(V).then(c => c.put('index.html', cp)); }
      return res;
    });
    const espera = new Promise(ok => setTimeout(() => caches.match('index.html').then(hit => hit && ok(hit)), 3000));
    e.respondWith(Promise.race([red, espera]).catch(() => caches.match('index.html')));
    return;
  }
  e.respondWith(caches.match(r, {ignoreSearch: true}).then(hit => hit || fetch(r).then(res => {
    if (res.ok && res.status === 200) { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); }
    return res;
  })));
});
