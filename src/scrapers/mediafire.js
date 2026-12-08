// Zyrix Bot © Axelix09
import { lux } from './_lux.js'

export async function mediafireInfo(url) {
  if (!url || typeof url !== 'string' || !/mediafire\.com\/file\//i.test(url)) {
    throw new Error('URL de MediaFire inválida.')
  }
  return lux('/api/mediafire', { url: url.trim() })
}
