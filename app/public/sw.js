// Хранит файлы сайта на устройстве, чтобы «Расходы» открывались без интернета.
// Траты здесь не хранятся и никуда не отправляются: они лежат в localStorage.

const CACHE_NAME = 'rashody-site-v1'
const PAGE_URL = './'
const STATIC_FILES = [
  './manifest.webmanifest',
  './icon.svg',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  './apple-touch-icon.png',
  './images/project-dark.png',
]

// Находит в тексте страницы или стилей ссылки на собранные файлы из папки assets
function findAssetUrls(text, baseUrl) {
  const matches = text.match(/assets\/[\w.-]+\.(?:js|css|woff2)/g) || []
  return [...new Set(matches)].map((path) => new URL(path, baseUrl).href)
}

// Находит в файле стилей ссылки на шрифты; они записаны относительно самого файла стилей
function findFontUrls(text, styleUrl) {
  const matches = text.match(/[\w.-]+\.woff2/g) || []
  return [...new Set(matches)].map((name) => new URL(name, styleUrl).href)
}

// Скачивает страницу, её скрипты, стили, шрифты и значки и кладёт их в хранилище
async function saveSiteFiles() {
  const cache = await caches.open(CACHE_NAME)
  const pageUrl = new URL(PAGE_URL, self.registration.scope).href
  const pageResponse = await fetch(pageUrl, { cache: 'no-cache' })
  if (!pageResponse.ok) throw new Error('Страница не скачалась')
  await cache.put(pageUrl, pageResponse.clone())
  const assetUrls = findAssetUrls(await pageResponse.text(), pageUrl)
  const styleUrls = assetUrls.filter((url) => url.endsWith('.css'))
  const styleTexts = await Promise.all(styleUrls.map((url) => fetch(url).then((response) => response.text())))
  const fontUrls = styleTexts.flatMap((text, index) => findFontUrls(text, styleUrls[index]))
  const staticUrls = STATIC_FILES.map((path) => new URL(path, self.registration.scope).href)
  await cache.addAll([...new Set([...assetUrls, ...fontUrls, ...staticUrls])])
}

// Удаляет хранилища прежних версий помощника
async function removeOldCaches() {
  const names = await caches.keys()
  await Promise.all(names.filter((name) => name !== CACHE_NAME).map((name) => caches.delete(name)))
}

// Удаляет скрипты и стили прежней версии сайта, на которые новая страница уже не ссылается
async function removeOldAssets(cache, pageText, pageUrl) {
  const current = new Set(findAssetUrls(pageText, pageUrl))
  const requests = await cache.keys()
  const old = requests.filter(({ url }) => /assets\/[\w.-]+\.(?:js|css)$/.test(url) && !current.has(url))
  await Promise.all(old.map((request) => cache.delete(request)))
}

// Открывает страницу из сети, а без сети — сохранённую копию
async function openPage(request) {
  const cache = await caches.open(CACHE_NAME)
  const pageUrl = new URL(PAGE_URL, self.registration.scope).href
  try {
    const response = await fetch(request)
    if (response.ok) {
      await cache.put(pageUrl, response.clone())
      await removeOldAssets(cache, await response.clone().text(), pageUrl)
    }
    return response
  } catch (error) {
    const saved = await cache.match(pageUrl)
    if (saved) return saved
    throw error
  }
}

// Отдаёт файл из хранилища, а если его там нет — скачивает и сохраняет
async function openFile(request) {
  const cache = await caches.open(CACHE_NAME)
  const saved = await cache.match(request)
  if (saved) return saved
  const response = await fetch(request)
  if (response.ok) await cache.put(request, response.clone())
  return response
}

self.addEventListener('install', (event) => {
  event.waitUntil(saveSiteFiles().then(() => self.skipWaiting()))
})

self.addEventListener('activate', (event) => {
  event.waitUntil(removeOldCaches().then(() => self.clients.claim()))
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  const insideSite = request.url.startsWith(self.registration.scope)
  if (request.method !== 'GET' || !insideSite) return
  if (request.mode === 'navigate') {
    event.respondWith(openPage(request))
  } else {
    event.respondWith(openFile(request))
  }
})
