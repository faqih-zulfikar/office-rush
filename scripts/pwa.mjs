// Membangun versi PWA Office Rush ke folder pwa/ dari index.html.
// Hasilnya bisa dipasang di HP/laptop dan dimainkan offline.
// Setiap kali index.html berubah: jalankan `node scripts/pwa.mjs`, lalu commit dan push;
// GitHub Actions menerbitkan folder pwa/ ke GitHub Pages.
// Ikon di pwa/icons/ dibuat dari scripts/ikon.html (tidak perlu dibuat ulang).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'pwa');
mkdirSync(join(out, 'icons'), { recursive: true });

let html = readFileSync(join(root, 'index.html'), 'utf8');
const versi = createHash('sha256').update(html).digest('hex').slice(0, 10);

const head = `<link rel="manifest" href="manifest.webmanifest">
<meta name="theme-color" content="#b3261e">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="Office Rush">
<link rel="icon" href="icons/icon-192.png" type="image/png">
<link rel="apple-touch-icon" href="icons/icon-192.png">
<meta name="description" content="Office Rush: game manajemen waktu bertema kantor pemerintah. Bisa dipasang dan dimainkan offline.">
`;

// Tombol "Pasang aplikasi" (muncul hanya jika browser menawarkan instalasi) dan pendaftaran service worker.
const body = `<button id="pasang" type="button" hidden style="position:fixed;right:12px;bottom:12px;z-index:9;font:700 15px 'Baloo 2',system-ui,sans-serif;min-height:44px;padding:6px 16px;border:0;border-radius:12px;background:#f2c94c;color:#2b1d16;box-shadow:0 6px 18px rgba(0,0,0,.35);cursor:pointer">Pasang aplikasi</button>
<script>
(function(){
  var tawar=null,b=document.getElementById('pasang');
  addEventListener('beforeinstallprompt',function(e){e.preventDefault();tawar=e;b.hidden=false});
  b.addEventListener('click',function(){if(!tawar)return;tawar.prompt();tawar.userChoice.finally(function(){tawar=null;b.hidden=true})});
  addEventListener('appinstalled',function(){b.hidden=true});
  if('serviceWorker' in navigator)addEventListener('load',function(){navigator.serviceWorker.register('sw.js').catch(function(){})});
})();
</script>
`;

if (!html.includes('</head>') || !html.includes('</body>')) throw new Error('index.html tidak punya </head> atau </body>');
html = html.replace('</head>', head + '</head>').replace('</body>', body + '</body>');
writeFileSync(join(out, 'index.html'), html);

const manifest = {
  name: 'Office Rush',
  short_name: 'Office Rush',
  description: 'Game manajemen waktu bertema kantor pemerintah: antar berkas dari disposisi Naskah Dinas Elektronik ke Kabag sebelum tenggat habis.',
  lang: 'id',
  id: './',
  start_url: './',
  scope: './',
  display: 'fullscreen',
  display_override: ['fullscreen', 'standalone'],
  orientation: 'landscape',
  background_color: '#6e140e',
  theme_color: '#b3261e',
  categories: ['games', 'entertainment'],
  icons: [
    { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    { src: 'icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
};
writeFileSync(join(out, 'manifest.webmanifest'), JSON.stringify(manifest, null, 2));

// Service worker: halaman diambil dari jaringan dulu (agar update cepat sampai),
// jatuh ke cache saat offline. Font Google disimpan saat pertama dimuat.
const sw = `// Dibuat oleh scripts/pwa.mjs. Jangan diedit langsung.
const CACHE = 'office-rush-${versi}';
const INTI = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(INTI)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k.startsWith('office-rush-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.pathname.includes('/dasbor')) return; // dasbor analitik selalu dari jaringan, tidak disimpan
  const font = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then((r) => { const k = r.clone(); caches.open(CACHE).then((c) => c.put('index.html', k)); return r; })
        .catch(() => caches.match('index.html'))
    );
    return;
  }
  if (url.origin !== location.origin && !font) return;
  e.respondWith(
    caches.match(req).then((hit) => hit || fetch(req).then((r) => {
      if (r.ok || r.type === 'opaque') { const k = r.clone(); caches.open(CACHE).then((c) => c.put(req, k)); }
      return r;
    }))
  );
});
`;
writeFileSync(join(out, 'sw.js'), sw);

// Dasbor analitik (dasbor/index.html) ikut diterbitkan di /office-rush/dasbor/.
mkdirSync(join(out, 'dasbor'), { recursive: true });
writeFileSync(join(out, 'dasbor', 'index.html'), readFileSync(join(root, 'dasbor', 'index.html')));

writeFileSync(join(out, '_headers'), `/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n`);
writeFileSync(join(out, '.nojekyll'), '');

console.log(`pwa/ siap (versi ${versi}, index ${Math.round(html.length / 1024)} KB)`);
