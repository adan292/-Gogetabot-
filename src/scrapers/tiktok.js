// Zyrix Bot © Axelix09
import { lux } from './_lux.js'

const limpiar = (url) => String(url || '').split('?')[0].split('#')[0].trim()

export async function tiktokDownload(url) {
  if (!url || typeof url !== 'string' || !url.trim()) throw new Error('Se requiere una URL de TikTok válida.')
  return lux('/api/tiktok', { url: limpiar(url) })
}

export async function snaptikDownload(url) {
  if (!url || typeof url !== 'string' || !url.trim()) throw new Error('Se requiere una URL de TikTok válida.')
  return lux('/api/tiktok', { url: limpiar(url), server: 'v2' })
}
