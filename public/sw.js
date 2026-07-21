// Service Worker for ZomerFit Planner PWA
const CACHE_NAME = 'zomerfit-planner-v2';
const ASSETS_TO_CACHE = [
  '/',
  '/index.html',
  '/assets/zomerfit-logo.svg',
  '/manifest.json',
  '/styles.css',
  '/app.js',
];

// Install service worker
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('Caching assets');
        return cache.addAll(ASSETS_TO_CACHE);
      })
      .then(() => {
        console.log('Assets cached successfully');
        return self.skipWaiting();
      })
      .catch((error) => {
        console.error('Failed to cache assets:', error);
      })
  );
});

// Activate service worker
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log(`Deleting old cache: ${cacheName}`);
            return caches.delete(cacheName);
          }
          return Promise.resolve();
        })
      );
    })
    .then(() => {
      console.log('Service worker activated');
      return self.clients.claim();
    })
  );
});

// Fetch assets from cache or network
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        // Return cached response if available
        if (response) {
          console.log(`Serving from cache: ${event.request.url}`);
          return response;
        }
        
        // Otherwise fetch from network
        console.log(`Fetching from network: ${event.request.url}`);
        return fetch(event.request)
          .then((response) => {
            // Clone the response to cache it
            const responseClone = response.clone();
            caches.open(CACHE_NAME)
              .then((cache) => {
                cache.put(event.request, responseClone);
              });
            return response;
          });
      })
      .catch((error) => {
        console.error('Fetch failed:', error);
        // Return a fallback response for HTML pages
        if (event.request.headers.get('accept').includes('text/html')) {
          return caches.match('/index.html');
        }
        throw error;
      })
  );
});

// Background sync for offline data
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-planner-data') {
    event.waitUntil(
      // This would sync local changes to the server
      // Implementation depends on your backend API
      console.log('Syncing planner data in background')
    );
  }
});

// Push notifications (for future use)
self.addEventListener('push', (event) => {
  const data = event.data?.json();
  if (data) {
    event.waitUntil(
      self.registration.showNotification(data.title, {
        body: data.body,
        icon: '/assets/zomerfit-logo.svg',
        data: data.url,
      })
    );
  }
});

// Notification click handler
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  if (event.notification.data) {
    event.waitUntil(
      self.clients.openWindow(event.notification.data)
    );
  }
});
