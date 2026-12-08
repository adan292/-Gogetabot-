// Zyrix Bot © Axelix09

import fetch from 'node-fetch';
import ytSearch from 'yt-search';
import { lux } from './_lux.js';

const SNAPYT_BASE = process.env.SNAPYT_BASE || 'https://www.snapyt.app';
const SNAPYT_TIMEOUT_MS = Number(process.env.YT_TIMEOUT_MS) || 20000;
const STEP_TIMEOUT_MS = Number(process.env.YT_STEP_TIMEOUT_MS) || 8000;
const MAX_ATTEMPTS = Number(process.env.YT_MAX_ATTEMPTS) || 3;
const SESSION_TTL_MS = 10 * 60 * 1000;
const RESULT_TTL_MS = 90 * 1000;
const RESULT_CACHE_MAX = 100;
const META_GRACE_MS = 3000;

const PROFILES = [
  {
    ua: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    ch: '"Chromium";v="124", "Google Chrome";v="124", "Not-A.Brand";v="99"',
    platform: '"Windows"',
    mobile: '?0'
  },
  {
    ua: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    ch: '"Chromium";v="124", "Google Chrome";v="124", "Not-A.Brand";v="99"',
    platform: '"macOS"',
    mobile: '?0'
  },
  {
    ua: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    ch: '"Chromium";v="124", "Google Chrome";v="124", "Not-A.Brand";v="99"',
    platform: '"Linux"',
    mobile: '?0'
  },
  {
    ua: 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36',
    ch: '"Chromium";v="124", "Google Chrome";v="124", "Not-A.Brand";v="99"',
    platform: '"Android"',
    mobile: '?1'
  }
];

const AUDIO_ITAGS = new Set(['140', '251']);
const VIDEO_ITAGS = {
  '18': { quality: '360p', label: 'Video 360p (Baja)', sortKey: 2 },
  '22': { quality: '720p', label: 'Video 720p (HD)', sortKey: 3 },
  '137': { quality: '1080p', label: 'Video 1080p (Full HD)', sortKey: 4 }
};

class ProviderError extends Error {
  constructor(message, { retryable = false, blocked = false } = {}) {
    super(message);
    this.name = 'ProviderError';
    this.retryable = retryable;
    this.blocked = blocked;
  }
}

const sessionState = { current: null };
const resultCache = new Map();
const inflight = new Map();
let proxyAgentPromise = null;

function isYouTubeUrl(input) {
  return /^(https?:\/\/)?((www|m|music)\.)?(youtube\.com|youtu\.be)\//i.test(input);
}

function extractVideoId(url) {
  const match = url.match(/(?:v=|youtu\.be\/|\/shorts\/|\/live\/|\/embed\/)([a-zA-Z0-9_-]{11})/);
  return match ? match[1] : null;
}

function createDeadline(ms) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  return { signal: controller.signal, clear: () => clearTimeout(timer) };
}

function sleep(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      const error = new Error('SnapYT timeout');
      error.name = 'AbortError';
      return reject(error);
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      const error = new Error('SnapYT timeout');
      error.name = 'AbortError';
      reject(error);
    };
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

function awaitWithSignal(promise, signal) {
  return new Promise((resolve, reject) => {
    const onAbort = () => {
      const error = new Error('SnapYT timeout');
      error.name = 'AbortError';
      reject(error);
    };
    if (signal.aborted) return onAbort();
    signal.addEventListener('abort', onAbort, { once: true });
    Promise.resolve(promise).then(
      (value) => {
        signal.removeEventListener('abort', onAbort);
        resolve(value);
      },
      (error) => {
        signal.removeEventListener('abort', onAbort);
        reject(error);
      }
    );
  });
}

async function getProxyAgent() {
  const proxyUrl = process.env.YT_PROXY_URL;
  if (!proxyUrl) return undefined;
  if (!proxyAgentPromise) {
    proxyAgentPromise = import('https-proxy-agent')
      .then(({ HttpsProxyAgent }) => new HttpsProxyAgent(proxyUrl))
      .catch(() => null);
  }
  return (await proxyAgentPromise) || undefined;
}

function createJar(seed = '') {
  const store = new Map();
  for (const part of seed.split(';')) {
    const idx = part.indexOf('=');
    if (idx > 0) store.set(part.slice(0, idx).trim(), part.slice(idx + 1).trim());
  }
  return {
    absorb(res) {
      const lines = typeof res.headers.raw === 'function'
        ? (res.headers.raw()['set-cookie'] || [])
        : (res.headers.getSetCookie?.() || []);
      for (const line of lines) {
        const pair = line.split(';')[0];
        const idx = pair.indexOf('=');
        if (idx > 0) store.set(pair.slice(0, idx).trim(), pair.slice(idx + 1).trim());
      }
    },
    header() {
      return [...store].map(([key, value]) => `${key}=${value}`).join('; ');
    }
  };
}

function looksBlocked(status, body) {
  if (status === 403 || status === 429 || status === 503) return true;
  if (typeof body !== 'string') return false;
  return /just a moment|cf-chl|challenge-platform|attention required|enable javascript and cookies/i.test(body.slice(0, 5000));
}

function blockedError(status) {
  return new ProviderError(
    `SnapYT bloqueó la petición del servidor (HTTP ${status}). Si pasa solo en el hosting, configura YT_PROXY_URL.`,
    { retryable: true, blocked: true }
  );
}

async function request(url, options, ctx) {
  const agent = await getProxyAgent();
  const headers = { ...options.headers };
  const cookie = ctx.jar.header();
  if (cookie) headers.Cookie = cookie;
  const signal = typeof AbortSignal.any === 'function' && typeof AbortSignal.timeout === 'function'
    ? AbortSignal.any([ctx.signal, AbortSignal.timeout(STEP_TIMEOUT_MS)])
    : ctx.signal;
  try {
    const res = await fetch(url, { ...options, headers, agent, signal });
    ctx.jar.absorb(res);
    return res;
  } catch (error) {
    if (ctx.signal.aborted) throw error;
    if (error.name === 'AbortError') {
      throw new ProviderError('SnapYT no respondió a tiempo.', { retryable: true });
    }
    throw new ProviderError(`Fallo de red: ${error.message}`, { retryable: true });
  }
}

function buildHeaders(profile) {
  return {
    'User-Agent': profile.ua,
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
    'Accept-Language': 'en-US,en;q=0.9,es;q=0.8',
    'Accept-Encoding': 'gzip, deflate, br',
    'Cache-Control': 'no-cache',
    'Pragma': 'no-cache',
    'Sec-Ch-Ua': profile.ch,
    'Sec-Ch-Ua-Mobile': profile.mobile,
    'Sec-Ch-Ua-Platform': profile.platform,
    'Sec-Fetch-Dest': 'document',
    'Sec-Fetch-Mode': 'navigate',
    'Sec-Fetch-Site': 'none',
    'Sec-Fetch-User': '?1',
    'Upgrade-Insecure-Requests': '1'
  };
}

function extractNonce(html) {
  const patterns = [
    /"nonce"\s*:\s*"([^"]+)"/,
    /name=["']security["'][^>]*value=["']([^"']+)["']/i,
    /["']security["']\s*:\s*["']([a-f0-9]{8,})["']/i
  ];
  for (const pattern of patterns) {
    const match = html.match(pattern);
    if (match) return match[1];
  }
  return null;
}

function readSession() {
  const state = sessionState.current;
  if (state && state.expires > Date.now()) return state;
  sessionState.current = null;
  return null;
}

async function resolveQuery(input, signal) {
  if (!input || typeof input !== 'string' || input.trim().length === 0) {
    throw new Error('Debes proporcionar una URL o un texto de búsqueda.');
  }
  const trimmed = input.trim();
  if (isYouTubeUrl(trimmed)) {
    return { url: trimmed.startsWith('http') ? trimmed : `https://${trimmed}`, searchResult: null };
  }
  try {
    const result = await awaitWithSignal(ytSearch(trimmed), signal);
    if (!result || !result.videos || result.videos.length === 0) {
      throw new Error(`No se encontraron resultados para: "${trimmed}"`);
    }
    return { url: result.videos[0].url, searchResult: result.videos[0] };
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new Error(`Error al buscar en YouTube: ${error.message}`);
  }
}

async function getYouTubeMetadata(url, signal, searchResult = null) {
  if (searchResult) {
    return {
      title: searchResult.title || 'Video de YouTube',
      author: searchResult.author?.name || 'Desconocido',
      duration: searchResult.timestamp || '0:00',
      thumbnail: searchResult.thumbnail || ''
    };
  }
  const videoId = extractVideoId(url);
  if (!videoId) return null;
  try {
    const info = await awaitWithSignal(ytSearch({ videoId }), signal);
    return {
      title: info.title || 'Video de YouTube',
      author: info.author?.name || 'Desconocido',
      duration: info.timestamp || '0:00',
      thumbnail: info.thumbnail || `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`
    };
  } catch {
    return null;
  }
}

function safeFilename(title, type) {
  const base = String(title || 'youtube-video')
    .replace(/[\\/:*?"<>|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 120) || 'youtube-video';
  return `${base}.${type === 'audio' ? 'mp3' : 'mp4'}`;
}

function normalizarResultado(v) {
  const url = v.url || (v.id ? `https://www.youtube.com/watch?v=${v.id}` : '');
  const autor = v.author?.name || (typeof v.author === 'string' && v.author) || 'Desconocido';
  const duracionTexto = v.duration?.text || v.timestamp || '0:00';
  const duracionSegundos = Number.isFinite(v.duration?.seconds) ? v.duration.seconds : (v.seconds || 0);
  return {
    title: v.title || 'Sin título',
    url,
    id: v.id || extractVideoId(url) || '',
    thumbnail: v.thumb || v.thumbnail || '',
    duration: duracionTexto,
    seconds: duracionSegundos,
    views: v.views || '',
    author: autor,
    isLive: !!v.isLive || !!v.live
  };
}

function entryDeItag(itag) {
  if (AUDIO_ITAGS.has(itag)) {
    return { type: 'audio', quality: '128kbps', label: '\ud83c\udfb5 Audio MP3 (128kbps)', sortKey: 1 };
  }
  if (VIDEO_ITAGS[itag]) {
    return { type: 'video', ...VIDEO_ITAGS[itag] };
  }
  return null;
}

function parseFormats(previewHtml) {
  const decodedHtml = previewHtml
    .replace(/&amp;/g, '&').replace(/&#038;/g, '&')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'");

  const formatsMap = new Map();

  for (const optionTag of decodedHtml.match(/<option[^>]*data-kind="[^"]+"[^>]*>/g) || []) {
    const kind = (optionTag.match(/data-kind="([^"]+)"/) || [])[1] || '';
    const dataUrl = (optionTag.match(/data-url="([^"]+)"/) || [])[1] || '';
    const forceUrl = (optionTag.match(/data-force="([^"]+)"/) || [])[1] || '';
    const itagMatch = dataUrl.match(/[?&]itag=(\d+)/);
    const itag = itagMatch ? itagMatch[1] : '0';

    let entry = null;
    if (kind.startsWith('audio')) {
      entry = { type: 'audio', quality: '128kbps', label: '\ud83c\udfb5 Audio MP3 (128kbps)', sortKey: 1 };
    } else if (kind === 'video+audio') {
      entry = VIDEO_ITAGS[itag]
        ? { type: 'video', ...VIDEO_ITAGS[itag] }
        : { type: 'video', quality: '360p', label: 'Video 360p (Baja)', sortKey: 2 };
    }
    if (!entry) continue;

    if (!formatsMap.has(entry.quality)) {
      formatsMap.set(entry.quality, { ...entry, url: forceUrl || dataUrl });
    }
  }

  if (formatsMap.size === 0) {
    const gvLinks = decodedHtml.match(/https?:\/\/[a-z0-9.-]*googlevideo\.com\/videoplayback\?[^("'\s)]+/gi) || [];

    for (const url of gvLinks) {
      const itagMatch = url.match(/[?&]itag=(\d+)/);
      const itag = itagMatch ? itagMatch[1] : '0';
      const entry = entryDeItag(itag);
      if (!entry) continue;

      if (!formatsMap.has(entry.quality)) {
        formatsMap.set(entry.quality, { ...entry, url });
      }
    }
  }

  if (formatsMap.size === 0) {
    const escapedBase = SNAPYT_BASE.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const fdPattern = new RegExp(`${escapedBase}/wp-admin/admin-ajax\\.php\\?action=snapyt_force_download[^"'\\s]+`, 'gi');
    const fdLinks = decodedHtml.match(fdPattern) || [];
    if (fdLinks.length > 0) {
      formatsMap.set('video', {
        type: 'video',
        quality: 'unknown',
        label: '\ud83d\udcf9 Video Descargable',
        url: fdLinks[0],
        sortKey: 5
      });
    }
  }

  return Array.from(formatsMap.values())
    .sort((a, b) => a.sortKey - b.sortKey)
    .map(({ type, quality, label, url }) => ({ type, quality, label, url }));
}

async function snapytOnce(resolvedUrl, preferredProfile, ctx) {
  const cached = readSession();
  const profile = cached?.profile || preferredProfile;
  const baseHeaders = buildHeaders(profile);
  ctx.jar = createJar(cached?.cookie || '');

  let nonce = cached?.nonce;
  const fresh = !cached;

  if (!nonce) {
    const homeRes = await request(`${SNAPYT_BASE}/`, { headers: baseHeaders }, ctx);
    const homeHtml = await homeRes.text();
    if (looksBlocked(homeRes.status, homeHtml)) throw blockedError(homeRes.status);
    if (!homeRes.ok) {
      throw new ProviderError(`Error al cargar la página: ${homeRes.status}`, { retryable: homeRes.status >= 500 });
    }
    nonce = extractNonce(homeHtml);
    if (!nonce) {
      throw new ProviderError('No se pudo obtener el token de seguridad (el sitio pudo cambiar su estructura).', { retryable: true });
    }
    sessionState.current = {
      nonce,
      profile,
      cookie: ctx.jar.header(),
      expires: Date.now() + SESSION_TTL_MS
    };
  }

  const params = new URLSearchParams({
    action: 'process_video_url',
    video_url: resolvedUrl,
    security: nonce
  });

  const ajaxHeaders = {
    ...baseHeaders,
    'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
    'X-Requested-With': 'XMLHttpRequest',
    'Referer': `${SNAPYT_BASE}/`,
    'Origin': SNAPYT_BASE,
    'Sec-Fetch-Dest': 'empty',
    'Sec-Fetch-Mode': 'cors',
    'Sec-Fetch-Site': 'same-origin'
  };

  const ajaxRes = await request(`${SNAPYT_BASE}/wp-admin/admin-ajax.php`, {
    method: 'POST',
    headers: ajaxHeaders,
    body: params
  }, ctx);
  const ajaxText = await ajaxRes.text();

  if (looksBlocked(ajaxRes.status, ajaxText)) {
    sessionState.current = null;
    throw blockedError(ajaxRes.status);
  }
  if (!ajaxRes.ok) {
    sessionState.current = null;
    throw new ProviderError(`Error en el procesamiento: ${ajaxRes.status}`, { retryable: ajaxRes.status >= 500 || !fresh });
  }

  let ajaxData;
  try {
    ajaxData = JSON.parse(ajaxText);
  } catch {
    sessionState.current = null;
    throw new ProviderError('Respuesta no reconocida del sitio.', { retryable: true });
  }

  if (!ajaxData.success || !ajaxData.data?.redirect) {
    sessionState.current = null;
    throw new ProviderError('El sitio no pudo procesar el video. Verifica la URL.', { retryable: !fresh });
  }

  const previewRes = await request(ajaxData.data.redirect, {
    headers: {
      ...baseHeaders,
      'Referer': `${SNAPYT_BASE}/`,
      'Sec-Fetch-Dest': 'document',
      'Sec-Fetch-Mode': 'navigate',
      'Sec-Fetch-Site': 'same-origin'
    }
  }, ctx);
  const previewHtml = await previewRes.text();

  if (looksBlocked(previewRes.status, previewHtml)) throw blockedError(previewRes.status);
  if (!previewRes.ok) {
    throw new ProviderError(`Error al cargar la vista previa: ${previewRes.status}`, { retryable: previewRes.status >= 500 });
  }

  const formats = parseFormats(previewHtml);
  if (formats.length === 0) {
    throw new ProviderError('No se encontraron enlaces de descarga válidos.', { retryable: true });
  }
  return formats;
}

async function snapytWithRetry(resolvedUrl, signal) {
  const ctx = { signal, jar: createJar() };
  const startIndex = Math.floor(Math.random() * PROFILES.length);
  let lastError;

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    if (signal.aborted) break;
    const profile = PROFILES[(startIndex + attempt) % PROFILES.length];
    try {
      return await snapytOnce(resolvedUrl, profile, ctx);
    } catch (error) {
      lastError = error;
      if (error.name === 'AbortError' || !error.retryable) break;
      if (error.blocked) sessionState.current = null;
      await sleep(400 * (attempt + 1), signal);
    }
  }
  throw lastError || new ProviderError('SnapYT no devolvió resultados.');
}

const PROVIDERS = [
  { name: 'SnapYT', run: snapytWithRetry }
];

async function runProviders(resolvedUrl, signal) {
  let lastError;
  for (const provider of PROVIDERS) {
    try {
      const formats = await provider.run(resolvedUrl, signal);
      return { provider: provider.name, formats };
    } catch (error) {
      lastError = error;
      if (error.name === 'AbortError') break;
    }
  }
  throw lastError;
}

function cacheGet(key) {
  const hit = resultCache.get(key);
  if (!hit) return null;
  if (hit.expires < Date.now()) {
    resultCache.delete(key);
    return null;
  }
  return hit.value;
}

function cacheSet(key, value) {
  if (resultCache.size >= RESULT_CACHE_MAX) {
    resultCache.delete(resultCache.keys().next().value);
  }
  resultCache.set(key, { value, expires: Date.now() + RESULT_TTL_MS });
}

async function snapytCore(query) {
  const deadline = createDeadline(SNAPYT_TIMEOUT_MS);
  try {
    const { url: resolvedUrl, searchResult } = await resolveQuery(query, deadline.signal);
    const cacheKey = extractVideoId(resolvedUrl) || resolvedUrl;

    const cached = cacheGet(cacheKey);
    if (cached) return cached;

    const metaPromise = getYouTubeMetadata(resolvedUrl, deadline.signal, searchResult);
    const { provider, formats } = await runProviders(resolvedUrl, deadline.signal);

    const metadata = await Promise.race([
      metaPromise,
      new Promise((resolve) => setTimeout(() => resolve(null), META_GRACE_MS).unref?.())
    ]);

    const videoId = extractVideoId(resolvedUrl);
    const result = {
      status: true,
      provider,
      source: resolvedUrl,
      title: metadata?.title || 'Video de YouTube',
      author: metadata?.author || 'Desconocido',
      duration: metadata?.duration || '0:00',
      thumbnail: metadata?.thumbnail || (videoId ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` : ''),
      formats
    };
    cacheSet(cacheKey, result);
    return result;
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new Error('El servidor de SnapYT tardó demasiado. Verifica tu conexión.');
    }
    throw new Error(`Error en SnapYT: ${error.message}`);
  } finally {
    deadline.clear();
  }
}

export async function snapyt(query) {
  const key = typeof query === 'string' ? query.trim() : '';
  if (key && inflight.has(key)) return inflight.get(key);
  const promise = snapytCore(query);
  if (!key) return promise;
  inflight.set(key, promise);
  const release = () => inflight.delete(key);
  promise.then(release, release);
  return promise;
}

async function luxYt(query, requestedType) {
  const d = await lux('/api/youtube', { query: String(query || '').trim(), type: requestedType });
  if (!d?.selected?.url) throw new Error('LuxInfinity no devolvió enlace de descarga.');
  return {
    status: 'ready',
    provider: d.provider || 'LuxInfinity',
    source: 'lux',
    title: d.media?.title,
    author: d.media?.author,
    duration: d.media?.duration,
    thumbnail: d.media?.thumbnail,
    type: requestedType,
    quality: d.selected?.quality || d.media?.quality,
    label: d.selected?.label,
    filename: d.media?.filename,
    url: d.selected?.url,
    downloadUrl: d.selected?.url,
    formats: Array.isArray(d.qualities) ? d.qualities : []
  };
}

export async function ytDownload(query, type = 'video') {
  const requestedType = type === 'audio' ? 'audio' : 'video';
  try {
    return await luxYt(query, requestedType);
  } catch {}

  const result = await snapyt(query);
  const selected = result.formats.find((format) => format.type === requestedType);

  if (!selected) {
    throw new Error(`SnapYT no encontró un formato de ${requestedType} disponible.`);
  }

  return {
    status: 'ready',
    provider: result.provider || 'SnapYT',
    source: result.source,
    title: result.title,
    author: result.author,
    duration: result.duration,
    thumbnail: result.thumbnail,
    type: selected.type,
    quality: selected.quality,
    label: selected.label,
    filename: safeFilename(result.title, selected.type),
    url: selected.url,
    downloadUrl: selected.url,
    formats: result.formats
  };
}

export async function ytsearch(query, limit = 8) {
  const texto = String(query || '').trim();
  if (!texto) throw new Error('Debes escribir qué buscar en YouTube.');
  try {
    const data = await lux('/api/search/youtube', { query: texto });
    const items = (Array.isArray(data) ? data : []).map(normalizarResultado).filter((v) => v.url && v.title).slice(0, limit);
    if (items.length) return items;
    throw new Error('sin resultados');
  } catch {
    const res = await ytSearch(texto);
    return (res.videos || []).slice(0, limit).map(normalizarResultado).filter((v) => v.url && v.title);
  }
}

export async function yta(query) {
  return ytDownload(query, 'audio');
}

export async function ytv(query) {
  return ytDownload(query, 'video');
}

