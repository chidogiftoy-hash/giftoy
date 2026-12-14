/* gm-sw.js (2026-12-14): ჩატის Web Push. მხოლოდ შეტყობინებას აჩვენებს და დაჭერაზე ჩატს ხსნის.
   საიტის მოთხოვნებს არ ეხება (fetch-ს არ იჭერს, არაფერს ინახავს ქეშში). */
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('push', function (e) {
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { body: e.data ? e.data.text() : '' }; }
  var title = d.title || 'Giftoy ჩატი';
  e.waitUntil(self.registration.showNotification(title, {
    body: d.body || 'ახალი შეტყობინება', tag: d.tag || 'gm-chat', renotify: true,
    icon: '/gm-app-192.png', badge: '/gm-app-badge.png', data: { url: d.url || '/chat' }
  }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var url = (e.notification.data && e.notification.data.url) || '/chat';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      if (c.url.indexOf('/chat') !== -1 && 'focus' in c) { if ('navigate' in c) { try { c.navigate(url); } catch (x) {} } return c.focus(); }
    }
    return self.clients.openWindow(url);
  }));
});
