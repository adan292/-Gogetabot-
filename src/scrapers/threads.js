// Zyrix Bot © Axelix09
import { lux } from './_lux.js'

export async function threadsDownload(url) {
  if (!url || typeof url !== 'string' || (!url.includes('threads.net') && !url.includes('threads.com'))) {
    throw new Error('URL de Threads inválida.')
  }
  return lux('/api/threads', { url: url.trim() })
}
