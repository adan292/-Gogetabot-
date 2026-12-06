// Zyrix Bot © Axelix09
import { lux } from './_lux.js'

export async function an1Search(query, limit = 10) {
  if (!query?.trim()) throw new Error('Query vacío')
  const count = Math.min(Math.max(Number(limit) || 10, 1), 50)
  const apps = await lux('/api/an1/search', { query: query.trim(), limit: count })
  if (!Array.isArray(apps) || !apps.length) throw new Error('Sin resultados en AN1.')
  return apps
}

export async function an1Download(url) {
  if (!url || typeof url !== 'string' || !url.trim()) throw new Error('Se requiere la URL del juego en AN1.')
  return lux('/api/an1/download', { query: url.trim() })
}
