// Guarda o site no telemóvel e responde daí, para funcionar na viagem sem rede.
// Em cada nova versão, mudar o número.
const CACHE = 'treino-11';
const FILES = ['./', 'index.html', 'style.css', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png',
  'js/app.js', 'js/logic.js', 'js/data/ingles.js', 'js/data/tarefas.js', 'js/data/audio.js', 'js/data/pratica.js'];

// Os ficheiros de som vêm da lista em js/data/audio.js.
const soundFiles = async () => [...new Set([...(await (await fetch('js/data/audio.js', { cache: 'reload' })).text())
  .matchAll(/"([0-9a-f]{10}-[nd]\.mp3)"/g)].map(m => 'audio/' + m[1]))];
self.addEventListener('install', e => e.waitUntil(
  Promise.all([caches.open(CACHE), soundFiles()])
    .then(([c, sounds]) => c.addAll([...FILES, ...sounds].map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));

self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('treino-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim())));

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const range = e.request.headers.get('range');
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true })).then(r => {
    if (!r) return fetch(e.request);
    return range ? partial(r, range) : r;
  }));
});

// O Safari pede o áudio aos bocados (Range): sem resposta 206, o som não toca no site instalado.
async function partial(r, range) {
  const buf = await r.arrayBuffer(), size = buf.byteLength;
  const m = /bytes=(\d*)-(\d*)/.exec(range) || [];
  let start = m[1] ? Number(m[1]) : 0, end = m[2] ? Number(m[2]) : size - 1;
  if (!m[1] && m[2]) { start = Math.max(0, size - Number(m[2])); end = size - 1; }
  end = Math.min(end, size - 1);
  if (start > end || start >= size) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
  return new Response(buf.slice(start, end + 1), { status: 206, headers: {
    'Content-Type': r.headers.get('Content-Type') || 'audio/mpeg', 'Content-Range': `bytes ${start}-${end}/${size}`,
    'Content-Length': String(end - start + 1), 'Accept-Ranges': 'bytes' } });
}
