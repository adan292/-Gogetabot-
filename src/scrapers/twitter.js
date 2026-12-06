// Zyrix Bot © Axelix09
import { lux } from './_lux.js'

export async function twtDownload(url) {
  if (!url || typeof url !== 'string' || (!url.includes('twitter.com') && !url.includes('x.com') && !url.includes('t.co'))) {
    throw new Error('URL de Twitter/X inválida.')
  }
  return lux('/api/twitter', { url: url.trim() })
}
