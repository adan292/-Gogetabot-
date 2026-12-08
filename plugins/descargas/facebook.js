// Zyrix Bot © Axelix09
import { PLATAFORMAS, ficha } from './_ficha.js'
import { tarea, entradaUrl, pideAudio } from './_descarga.js'
import { enviarVideo, enviarAudio } from './_medios.js'

const P = PLATAFORMAS.facebook

export default {
  nombres: ['facebook', 'fb', 'fbdl'],
  reaccion: '📘',
  categoria: 'descargas',
  descripcion: 'bajá un video de Facebook',
  uso: 'facebook <enlace> [audio]',
  espera: 10,
  ejecutar: (m) => tarea(m, {
    plataforma: P,
    entrada: entradaUrl(P, /(?:facebook\.com|fb\.watch)\//i, '{p}facebook https://www.facebook.com/…'),
    scraper: 'facebook',
    obtener: ({ fgetDownload }, url) => fgetDownload(url),
    enviar: async (m, r) => {
      const descargas = Array.isArray(r?.downloads) ? r.downloads : []
      if (pideAudio(m)) {
        const audio = descargas.find((d) => d.type === 'audio' && d.url)
        if (!audio) throw new Error('Ese video no ofrece el audio por separado.')
        return enviarAudio(m, audio.url, { fileName: `${String(r.title || 'facebook-audio').slice(0, 60)}.mp3` })
      }
      const video = descargas.find((d) => d.type === 'video' && d.url)
      if (!video) throw new Error('No encontré un video para descargar.')
      return enviarVideo(m, video.url, ficha({ plataforma: P, tipo: `video ${video.quality || ''}`.trim(), titulo: r.title }))
    }
  })
}
