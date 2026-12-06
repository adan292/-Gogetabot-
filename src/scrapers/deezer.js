// Zyrix Bot © Axelix09
import { lux } from './_lux.js'

const aSegundos = (valor) => {
  if (Number.isFinite(Number(valor))) return Number(valor)
  return String(valor || '').split(':').reduce((total, parte) => total * 60 + (Number(parte) || 0), 0)
}

export async function deezerSearch(query, limit = 10) {
  if (!query || typeof query !== 'string' || !query.trim()) throw new Error('Se requiere una búsqueda válida.')
  const count = Math.min(Math.max(Number(limit) || 10, 1), 50)
  const tracks = await lux('/api/search/deezer', { query: query.trim(), type: 'track', limit: count })
  if (!Array.isArray(tracks) || !tracks.length) throw new Error('La API de Deezer no devolvió resultados.')
  return tracks.slice(0, count).map((t) => ({
    id: t.id,
    title: t.title,
    duration: aSegundos(t.duration),
    preview: t.preview,
    explicit: false,
    link: t.link,
    artist: { id: t.artistId, name: t.artist, picture: '' },
    album: { id: t.albumId, title: t.album, cover: t.cover, cover_xl: t.coverHd }
  }))
}
