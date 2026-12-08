// Zyrix Bot © Axelix09
import { PLATAFORMAS, ficha } from './_ficha.js'
import { tarea, entradaUrl, pideAudio } from './_descarga.js'
import { enviarVideo, enviarAlbum, enviarAudio } from './_medios.js'

const P = PLATAFORMAS.tiktok

export default {
  nombres: ['tiktok', 'tt', 'ttk'],
  reaccion: '🎬',
  categoria: 'descargas',
  descripcion: 'bajá un video o las fotos de un TikTok',
  uso: 'tiktok <enlace> [audio]',
  espera: 10,
  ejecutar: (m) => tarea(m, {
    plataforma: P,
    entrada: entradaUrl(P, /tiktok\.com/i, '{p}tiktok https://vm.tiktok.com/…'),
    scraper: 'tiktok',
    obtener: ({ tiktokDownload }, url) => tiktokDownload(url),
    enviar: async (m, r) => {
      if (pideAudio(m)) {
        if (!r.music) throw new Error('Ese TikTok no trae el sonido por separado.')
        return enviarAudio(m, r.music, { fileName: `${r.title.slice(0, 60)}.mp3` })
      }
      if (r.type === 'images') {
        const imagenes = Array.isArray(r.images) ? r.images.filter(Boolean) : []
        if (!imagenes.length) throw new Error('TikTok no devolvió imágenes descargables.')
        return enviarAlbum(m, imagenes, ficha({ plataforma: P, tipo: `${imagenes.length} fotos`, titulo: r.title }))
      }
      const hd = r.download?.hd || r.hd
      const sd = r.download?.sd || r.sd
      const video = hd || sd
      if (!video) throw new Error('TikTok no devolvió un video descargable.')
      const calidad = hd && hd !== sd ? 'video HD' : 'video'
      return enviarVideo(m, video, ficha({ plataforma: P, tipo: calidad, titulo: r.title, detalles: r.music ? [`🎶 Sonido: ${m.prefix}tiktok <enlace> audio`] : [] }))
    }
  })
}
