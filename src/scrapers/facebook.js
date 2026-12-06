// Zyrix Bot © Axelix09
import { lux } from './_lux.js'

export async function fgetDownload(url) {
  if (!url || !url.includes('facebook.com')) throw new Error('URL de Facebook inválida.')
  return lux('/api/facebook', { url: url.trim() })
}
