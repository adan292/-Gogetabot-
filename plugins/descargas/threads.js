// Zyrix Bot © Axelix09
import { PLATAFORMAS, ficha } from './_ficha.js'
import { tarea, entradaUrl } from './_descarga.js'
import { enviarVideo, enviarAlbum } from './_medios.js'

const P = PLATAFORMAS.threads

export default {
  nombres: ['threads', 'hilos'],
  reaccion: '🧵',
  categoria: 'descargas',
  descripcion: 'bajá el video o la foto de un post de Threads',
  uso: 'threads <enlace>',
  espera: 10,
  ejecutar: (m) => tarea(m, {
    plataforma: P,
    entrada: entradaUrl(P, /threads\.(?:net|com)\//i, '{p}threads https://www.threads.net/@usuario/post/…'),
    scraper: 'threads',
    obtener: ({ threadsDownload }, url) => threadsDownload(url),
    enviar: (m, r) => {
      if (r?.type === 'video') {
        const video = r.hd || r.sd || r.video
        if (!video) throw new Error('El post no contiene un video descargable.')
        return enviarVideo(m, video, ficha({ plataforma: P, tipo: 'video', titulo: r.title }))
      }
      const imagenes = (r?.images?.length ? r.images : [r?.image]).filter(Boolean)
      if (!imagenes.length) throw new Error('El post no contiene imágenes descargables.')
      return enviarAlbum(m, imagenes, ficha({ plataforma: P, tipo: imagenes.length > 1 ? `foto · ${imagenes.length}` : 'foto', titulo: r.title }))
    }
  })
}
