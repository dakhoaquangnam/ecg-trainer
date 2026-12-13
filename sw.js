// Service worker tối giản cho ECG Academy (PWA).
// Mục đích: đủ điều kiện "Lưu app vào màn hình chính" trên Android và mở nhanh.
// CHỈ cache tài sản tĩnh có hash trong assets/ (tên file đổi theo mỗi bản build
// nên không bao giờ cũ). KHÔNG cache index.html, dữ liệu ca học hay API:
// trang luôn lấy bản mới nhất từ máy chủ sau mỗi lần deploy.
const CACHE = 'ecg-assets-v1';

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (!url.pathname.includes('/assets/')) return; // còn lại: mạng như thường
  event.respondWith(
    caches.match(event.request).then((hit) => {
      if (hit) return hit;
      return fetch(event.request).then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(event.request, copy));
        }
        return res;
      });
    })
  );
});
