// Service worker do RampaApp Web: deixa o app abrir rápido e funcionar com internet fraca.
// Páginas: tenta a rede primeiro (sempre a versão mais nova) e usa a cópia guardada se estiver sem internet.
// Imagens, ícones e bibliotecas: usa a cópia guardada e atualiza em segundo plano.
// Dados das rampas (Supabase) e mapas: sempre da rede, nunca guardados aqui.
const VERSAO = 'rampaapp-web-v5';
const BASICO = ['/mapa', '/rampa', '/favicon-48.png', '/icon-192.png', '/apple-touch-icon.png', '/manifest.webmanifest'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSAO).then(c => c.addAll(BASICO)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== VERSAO).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const mesmoSite = url.origin === location.origin;
  const biblioteca = url.hostname === 'unpkg.com';
  if (!mesmoSite && !biblioteca) return; // Supabase, mapas etc. vão direto para a rede

  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(r => {
      const copia = r.clone(); caches.open(VERSAO).then(c => c.put(url.pathname, copia)); return r;
    }).catch(() => caches.match(url.pathname).then(r => r || caches.match('/mapa'))));
    return;
  }

  e.respondWith(caches.match(req).then(guardado => {
    const daRede = fetch(req).then(r => {
      if (r.ok) { const copia = r.clone(); caches.open(VERSAO).then(c => c.put(req, copia)); }
      return r;
    }).catch(() => guardado);
    return guardado || daRede;
  }));
});
