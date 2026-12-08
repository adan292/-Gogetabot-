// Zyrix Bot © Axelix09
import { PLATAFORMAS, ficha } from './_ficha.js'
import { tarea, entradaUrl, pideAudio } from './_descarga.js'
import { enviarVideo, enviarAlbum, enviarAudio } from './_medios.js'

const P = PLATAFORMAS.twitter

export default {
  nombres: ['twitter', 'x', 'tw'],
  reaccion: '🐦',
  categoria: 'descargas',
  descripcion: 'bajá el video o las fotos de un post de X (Twitter)',
  uso: 'twitter <enlace> [audio]',
  espera: 10,
  ejecutar: (m) => tarea(m, {
    plataforma: P,
    entrada: entradaUrl(P, /^https?:\/\/(?:[\w-]+\.)?(?:twitter\.com|x\.com|t\.co)\//i, '{p}twitter https://x.com/usuario/status/…'),
    scraper: 'twitter',
    obtener: ({ twtDownload }, url) => twtDownload(url),
    enviar: async (m, r) => {
      if (pideAudio(m)) {
        if (!r.audio) throw new Error('Ese post no ofrece el audio por separado.')
        return enviarAudio(m, r.audio, { fileName: 'x-audio.mp3' })
      }
      if (r?.type === 'image') {
        const imagenes = Array.isArray(r.images) ? r.images.filter(Boolean) : [r.image].filter(Boolean)
        if (!imagenes.length) throw new Error('El post no contiene imágenes descargables.')
        return enviarAlbum(m, imagenes, ficha({ plataforma: P, tipo: imagenes.length > 1 ? `${imagenes.length} fotos` : 'foto' }))
      }
      const calidad = r.hd && r.sd && r.hd !== r.sd ? 'video HD' : 'video'
      const video = r.hd || r.sd || r.video
      if (!video) throw new Error('El post no contiene un video descargable.')
      return enviarVideo(m, video, ficha({ plataforma: P, tipo: calidad }))
    }
  })
}
