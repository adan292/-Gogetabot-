// Zyrix Bot © Axelix09
import { lux } from './_lux.js'

const nombreDe = (titulo, ext) =>
  `${String(titulo || 'soundcloud').replace(/[\\/:*?"<>|]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80) || 'soundcloud'}.${ext || 'mp3'}`

export async function soundcloudDownload(consulta) {
  const d = await lux('/api/soundcloud', { url: String(consulta || '').trim() })
  if (!d?.url) throw new Error('SoundCloud no devolvió enlace de descarga.')
  return {
    status: 'ready',
    provider: 'LuxInfinity',
    title: d.title || 'SoundCloud',
    author: d.author || 'Desconocido',
    duration: d.duration || '0:00',
    quality: d.quality || '',
    thumbnail: d.thumb || '',
    filename: nombreDe(d.title, d.ext),
    url: d.url
  }
}

export async function sc(consulta) {
  return soundcloudDownload(consulta)
}
