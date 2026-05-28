// Minimal PWA Service Worker for standard compliance and installability
const CACHE_NAME = 'brian-class-offline-v1';
const OFFLINE_URL = '/';

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (event) => {
  // Only intercept GET requests
  if (event.request.method !== 'GET') return;

  // Let Next.js standard requests and authentication flow pass-through smoothly
  event.respondWith(
    fetch(event.request).catch(() => {
      // Fallback cache logic if offline
      return caches.match(event.request).then((cachedResponse) => {
        if (cachedResponse) {
          return cachedResponse;
        }
        // If it's a page navigation request and offline, fallback to home URL
        if (event.request.mode === 'navigate') {
          return caches.match(OFFLINE_URL);
        }
        return Promise.reject('Offline and not cached');
      });
    })
  );
});
