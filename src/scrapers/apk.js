// Zyrix Bot © Axelix09
import { lux } from './_lux.js'

export async function apkSearch(query, limit = 5) {
  if (!query?.trim()) throw new Error('Query vacío')
  const count = Math.min(Math.max(Number(limit) || 5, 1), 50)
  const apps = await lux('/api/aptoide/search', { query: query.trim(), limit: count })
  if (!Array.isArray(apps) || !apps.length) throw new Error('No se encontraron resultados')
  return apps.map((a) => ({
    name: a.title,
    developer: a.developer || '',
    pkg: a.id,
    date: '',
    icon: a.thumb || '',
    appUrl: a.url || '',
    dlUrl: ''
  }))
}

export async function apkInfo(pkgOrUrl) {
  if (!pkgOrUrl) throw new Error('Se requiere un package o URL válido')
  const info = await lux('/api/aptoide/info', { query: String(pkgOrUrl).trim() })
  return {
    name: info.title || info.id,
    developer: info.developer || '',
    pkg: info.id,
    version: info.version || 'N/A',
    size: info.size || 'N/A',
    icon: info.thumb || '',
    download: info.download,
    downloadXapk: '',
    dlLinks: [],
    url: info.url || ''
  }
}
