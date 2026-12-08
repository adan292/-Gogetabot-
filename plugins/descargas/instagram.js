// Zyrix Bot © Axelix09
import { PLATAFORMAS, ficha } from './_ficha.js'
import { tarea, entradaUrl } from './_descarga.js'
import { enviarVideo, enviarAlbum } from './_medios.js'

const P = PLATAFORMAS.instagram

const TIPOS = { reel: 'reel', video: 'video', post: 'publicación', story: 'historia', tv: 'IGTV' }

const MAX_VIDEOS = 5

export default {
  nombres: ['instagram', 'ig', 'insta', 'reel'],
  reaccion: '📸',
  categoria: 'descargas',
  descripcion: 'bajá un reel, video o fotos de Instagram',
  uso: 'instagram <enlace>',
  espera: 10,
  ejecutar: (m) => tarea(m, {
    plataforma: P,
    entrada: entradaUrl(P, /instagram\.com/i, '{p}instagram https://www.instagram.com/reel/…'),
    scraper: 'instagram',
    obtener: ({ igDownload }, url) => igDownload(url),
    enviar: async (m, r) => {
      const items = Array.isArray(r?.items) ? r.items : []
      const videos = items.filter((i) => i?.type === 'video' && i.url).slice(0, MAX_VIDEOS)
      const imagenes = items.filter((i) => i?.type === 'image' && i.url)
      const tipo = TIPOS[r.type] || 'publicación'
      for (const [i, video] of videos.entries()) {
        await enviarVideo(m, video.url, i === 0 ? ficha({ plataforma: P, tipo: videos.length > 1 ? `${tipo} · ${videos.length} videos` : tipo }) : undefined)
      }
      if (imagenes.length) await enviarAlbum(m, imagenes.map((i) => i.url), videos.length ? undefined : ficha({ plataforma: P, tipo: imagenes.length > 1 ? `${tipo} · ${imagenes.length} fotos` : tipo }))
      if (!videos.length && !imagenes.length) throw new Error('No encontré archivos para descargar en ese enlace.')
    }
  })
}
