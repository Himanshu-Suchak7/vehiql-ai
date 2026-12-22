// Shows the offline screen when a page cannot be loaded. Pages and data are
// never cached: they are personal to the buyer and stock changes.
const CACHE = "vehiql-offline-v2";
const FILES = ["/offline.html", "/icons/icon-192.png"];

self.addEventListener("install", (event) => {
	event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)));
	self.skipWaiting();
});

self.addEventListener("activate", (event) => {
	event.waitUntil(
		caches
			.keys()
			.then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
			.then(() => self.clients.claim())
	);
});

self.addEventListener("fetch", (event) => {
	const { request } = event;
	if (request.mode === "navigate") {
		event.respondWith(fetch(request).catch(() => caches.match("/offline.html")));
	} else if (new URL(request.url).pathname === "/icons/icon-192.png") {
		event.respondWith(fetch(request).catch(() => caches.match(request)));
	}
});
