/// <reference lib="webworker" />

const CACHE_VERSION = "v1";
const STATIC_CACHE = `cleaver-static-${CACHE_VERSION}`;
const API_CACHE = `cleaver-api-${CACHE_VERSION}`;
const IMAGE_CACHE = `cleaver-images-${CACHE_VERSION}`;

const SYNC_TAG = "cleaver-sync";
const SYNC_STORE = "cleaver-pending-actions";

// Pages to precache for offline app shell
const PRECACHE_URLS = ["/", "/recipes", "/planner", "/shopping"];

// ── Install ──────────────────────────────────────────────
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) => cache.addAll(PRECACHE_URLS))
  );
  self.skipWaiting();
});

// ── Activate ─────────────────────────────────────────────
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter(
            (k) => k !== STATIC_CACHE && k !== API_CACHE && k !== IMAGE_CACHE
          )
          .map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

// ── Fetch ────────────────────────────────────────────────
self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip non-GET requests (mutations handled by background sync)
  if (request.method !== "GET") return;

  // Recipe images — cache-first, long-lived
  if (url.pathname.match(/\/api\/recipes\/[^/]+\/image/)) {
    event.respondWith(cacheFirst(request, IMAGE_CACHE));
    return;
  }

  // API responses — stale-while-revalidate
  if (url.pathname.startsWith("/api/")) {
    event.respondWith(staleWhileRevalidate(request, API_CACHE));
    return;
  }

  // Navigation requests — network-first with offline fallback
  if (request.mode === "navigate") {
    event.respondWith(networkFirst(request, STATIC_CACHE));
    return;
  }

  // Static assets (JS, CSS, fonts) — stale-while-revalidate
  if (
    url.pathname.startsWith("/_next/") ||
    url.pathname.startsWith("/icons/") ||
    url.pathname.endsWith(".json")
  ) {
    event.respondWith(staleWhileRevalidate(request, STATIC_CACHE));
    return;
  }
});

// ── Caching strategies ───────────────────────────────────

async function cacheFirst(request, cacheName) {
  const cached = await caches.match(request);
  if (cached) return cached;

  try {
    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(cacheName);
      cache.put(request, response.clone());
    }
    return response;
  } catch {
    return new Response("", { status: 504, statusText: "Offline" });
  }
}

async function staleWhileRevalidate(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);

  const fetchPromise = fetch(request)
    .then((response) => {
      if (response.ok) {
        cache.put(request, response.clone());
      }
      return response;
    })
    .catch(() => cached);

  return cached || fetchPromise;
}

async function networkFirst(request, cacheName) {
  try {
    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(cacheName);
      cache.put(request, response.clone());
    }
    return response;
  } catch {
    const cached = await caches.match(request);
    return cached || new Response("Offline", {
      status: 503,
      headers: { "Content-Type": "text/html" },
    });
  }
}

// ── Background Sync ──────────────────────────────────────

self.addEventListener("sync", (event) => {
  if (event.tag === SYNC_TAG) {
    event.waitUntil(replayPendingActions());
  }
});

async function replayPendingActions() {
  const db = await openSyncDB();
  const tx = db.transaction(SYNC_STORE, "readwrite");
  const store = tx.objectStore(SYNC_STORE);
  const actions = await idbGetAll(store);

  for (const action of actions) {
    try {
      const response = await fetch(action.url, {
        method: action.method,
        headers: action.headers,
        body: action.body,
      });
      if (response.ok || response.status < 500) {
        // Success or client error (don't retry client errors)
        store.delete(action.id);
      }
    } catch {
      // Still offline, stop retrying — sync will fire again later
      break;
    }
  }
}

// ── Message handling (from client) ───────────────────────

self.addEventListener("message", (event) => {
  const { type, action } = event.data || {};

  if (type === "QUEUE_ACTION") {
    event.waitUntil(queueAction(action));
  }

  if (type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

async function queueAction(action) {
  const db = await openSyncDB();
  const tx = db.transaction(SYNC_STORE, "readwrite");
  tx.objectStore(SYNC_STORE).put({
    ...action,
    id: Date.now() + Math.random(),
    timestamp: Date.now(),
  });

  // Request background sync
  if (self.registration.sync) {
    try {
      await self.registration.sync.register(SYNC_TAG);
    } catch {
      // Sync not supported, try immediately
      await replayPendingActions();
    }
  }
}

// ── IndexedDB helpers ────────────────────────────────────

function openSyncDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open("cleaver-sync-db", 1);
    req.onupgradeneeded = () => {
      req.result.createObjectStore(SYNC_STORE, { keyPath: "id" });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function idbGetAll(store) {
  return new Promise((resolve, reject) => {
    const req = store.getAll();
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
