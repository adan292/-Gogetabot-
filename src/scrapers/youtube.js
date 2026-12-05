import fetch from 'node-fetch';
import ytSearch from 'yt-search';

const TIMEOUT_MS = Number(process.env.YT_TIMEOUT_MS) || 20000;
const STEP_TIMEOUT_MS = Number(process.env.YT_STEP_TIMEOUT_MS) || 8000;
const RESULT_CACHE_TTL = 90 * 1000;

const resultCache = new Map();
const inflight = new Map();
let proxyAgentPromise = null;

class ProviderError extends Error {
  constructor(message, retryable = false) {
    super(message);
    this.name = 'ProviderError';
    this.retryable = retryable;
  }
}

function isYouTubeUrl(input) {
  return /^(https?:\/\/)?((www|m|music)\.)?(youtube\.com|youtu\.be)\//i.test(input);
}

function extractVideoId(url) {
  const match = String(url).match(/(?:v=|youtu\.be\/|\/shorts\/|\/live\/|\/embed\/)([a-zA-Z0-9_-]{11})/);
  return match?.[1] || null;
}

function safeFilename(title, type) {
  const base = String(title || 'youtube-video')
    .replace(/[/:*?"<>|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 120) || 'youtube-video';

  return `${base}.${type === 'audio' ? 'mp3' : 'mp4'}`;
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

async function resolveQuery(input, signal) {
  if (!input || typeof input !== 'string' || !input.trim()) {
    throw new Error('Debes proporcionar una URL o un texto de búsqueda.');
  }

  const trimmed = input.trim();

  if (isYouTubeUrl(trimmed)) {
    return {
      url: trimmed.startsWith('http') ? trimmed : `https://${trimmed}`,
      searchResult: null
    };
  }

  const result = await Promise.race([
    ytSearch(trimmed),
    new Promise((_, reject) => {
      signal.addEventListener('abort', () => reject(new Error('AbortError')), { once: true });
    })
  ]);

  if (!result?.videos?.length) {
    throw new Error(`No se encontraron resultados para: "${trimmed}"`);
  }

  return {
    url: result.videos[0].url,
    searchResult: result.videos[0]
  };
}

function cacheGet(key) {
  const item = resultCache.get(key);
  if (!item) return null;
  if (item.expires < Date.now()) {
    resultCache.delete(key);
    return null;
  }
  return item.value;
}

function cacheSet(key, value) {
  if (resultCache.size >= 100) {
    resultCache.delete(resultCache.keys().next().value);
  }
  resultCache.set(key, { value, expires: Date.now() + RESULT_CACHE_TTL });
}

async function requestJson(url, signal) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), STEP_TIMEOUT_MS);
  const combinedSignal = typeof AbortSignal.any === 'function'
    ? AbortSignal.any([signal, controller.signal])
    : signal;
  const agent = await getProxyAgent();

  try {
    const response = await fetch(url, {
      agent,
      signal: combinedSignal,
      headers: {
        Accept: 'application/json',
        'User-Agent': 'GogetaBot/1.0'
      }
    });

    const text = await response.text();

    if (response.status === 403 || response.status === 429) {
      throw new ProviderError(`Proveedor bloqueado (HTTP ${response.status}).`, false);
    }

    if (!response.ok) {
      throw new ProviderError(`Proveedor respondió HTTP ${response.status}.`, response.status >= 500);
    }

    try {
      return JSON.parse(text);
    } catch {
      throw new ProviderError('Respuesta inválida del proveedor.', true);
    }
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new ProviderError('El proveedor tardó demasiado.', true);
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

function pickDownloadUrl(data) {
  if (!data || typeof data !== 'object') return null;

  const candidates = [
    data.url,
    data.downloadUrl,
    data.download_url,
    data.link,
    data.dlink,
    data.audio?.url,
    data.audio?.downloadUrl,
    data.result?.url,
    data.result?.downloadUrl,
    data.data?.url,
    data.data?.downloadUrl
  ];

  for (const candidate of candidates) {
    if (typeof candidate === 'string' && /^https?:\/\//i.test(candidate)) {
      return candidate;
    }
  }

  if (Array.isArray(data.formats)) {
    const format = data.formats.find((item) => item?.type === 'audio') || data.formats[0];
    if (format?.url && /^https?:\/\//i.test(format.url)) return format.url;
  }

  return null;
}

async function fetchCobalt(url, signal) {
  const endpoint = (process.env.YT_DOWNLOAD_API || 'https://api.cobalt.tools').replace(/\/$/, '');
  const agent = await getProxyAgent();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), STEP_TIMEOUT_MS);
  const combinedSignal = typeof AbortSignal.any === 'function'
    ? AbortSignal.any([signal, controller.signal])
    : signal;

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      agent,
      signal: combinedSignal,
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        'User-Agent': 'GogetaBot/1.0'
      },
      body: JSON.stringify({
        url,
        downloadMode: 'audio',
        audioFormat: 'mp3'
      })
    });

    const text = await response.text();

    if (response.status === 403 || response.status === 429) {
      throw new ProviderError(`Proveedor bloqueado (HTTP ${response.status}).`, false);
    }

    if (!response.ok) {
      throw new ProviderError(`Proveedor respondió HTTP ${response.status}.`, response.status >= 500);
    }

    let data;
    try {
      data = JSON.parse(text);
    } catch {
      throw new ProviderError('Respuesta inválida del proveedor.', true);
    }

    if (data.status === 'error' || data.error) {
      throw new ProviderError(data.error?.code || data.text || 'No se pudo descargar el audio.', false);
    }

    const downloadUrl = pickDownloadUrl(data);
    if (!downloadUrl) {
      throw new ProviderError('El proveedor no devolvió un enlace de audio.', true);
    }

    return downloadUrl;
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new ProviderError('El proveedor tardó demasiado.', true);
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchCustomApi(url, signal) {
  const endpoint = process.env.YT_DOWNLOAD_API;
  if (!endpoint) {
    throw new ProviderError('No hay proveedor configurado.', false);
  }

  const separator = endpoint.includes('?') ? '&' : '?';
  const apiUrl = `${endpoint.replace(/\/$/, '')}${separator}url=${encodeURIComponent(url)}&type=audio`;
  const data = await requestJson(apiUrl, signal);
  const downloadUrl = pickDownloadUrl(data);

  if (!downloadUrl) {
    throw new ProviderError('El proveedor no devolvió un enlace de audio.', true);
  }

  return downloadUrl;
}

async function youtubeCore(query) {
  const deadline = new AbortController();
  const timer = setTimeout(() => deadline.abort(), TIMEOUT_MS);

  try {
    const { url, searchResult } = await resolveQuery(query, deadline.signal);
    const videoId = extractVideoId(url);
    const cacheKey = videoId || url;
    const cached = cacheGet(cacheKey);
    if (cached) return cached;

    let downloadUrl;
    let provider = 'YouTube';

    try {
      if (process.env.YT_DOWNLOAD_API) {
        downloadUrl = await fetchCustomApi(url, deadline.signal);
        provider = 'YT_API';
      } else {
        downloadUrl = await fetchCobalt(url, deadline.signal);
        provider = 'Cobalt';
      }
    } catch (customError) {
      if (process.env.YT_DOWNLOAD_API) {
        downloadUrl = await fetchCobalt(url, deadline.signal);
        provider = 'Cobalt';
      } else {
        throw customError;
      }
    }

    let metadata = searchResult;

    if (!metadata && videoId) {
      try {
        metadata = await ytSearch({ videoId });
      } catch {}
    }

    const result = {
      status: true,
      provider,
      source: url,
      title: metadata?.title || 'Video de YouTube',
      author: metadata?.author?.name || 'Desconocido',
      duration: metadata?.timestamp || '0:00',
      thumbnail: metadata?.thumbnail ||
        (videoId ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` : ''),
      formats: [{
        type: 'audio',
        quality: 'mp3',
        label: '🎵 Audio MP3',
        url: downloadUrl,
        sortKey: 1
      }]
    };

    cacheSet(cacheKey, result);
    return result;
  } finally {
    clearTimeout(timer);
  }
}

export async function snapyt(query) {
  const key = typeof query === 'string' ? query.trim() : '';
  if (key && inflight.has(key)) return inflight.get(key);

  const promise = youtubeCore(query);
  if (!key) return promise;

  inflight.set(key, promise);
  const release = () => inflight.delete(key);
  promise.then(release, release);
  return promise;
}

export async function ytDownload(query, type = 'video') {
  const result = await snapyt(query);
  const requestedType = type === 'audio' ? 'audio' : 'video';
  const selected = result.formats.find((format) => format.type === requestedType);

  if (!selected) {
    throw new Error(`No se encontró un formato de ${requestedType} disponible.`);
  }

  return {
    status: 'ready',
    provider: result.provider || 'YouTube',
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

export async function yta(query) {
  return ytDownload(query, 'audio');
}

export async function ytv(query) {
  return ytDownload(query, 'video');
}