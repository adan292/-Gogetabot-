// Zyrix Bot © Axelix09
import { PLATAFORMAS, ficha } from './_ficha.js'
import { tarea, entradaUrl } from './_descarga.js'
import { enviarAudio, enviarImagen } from './_medios.js'

const P = PLATAFORMAS.soundcloud

export default {
  nombres: ['soundcloud', 'sc'],
  categoria: 'descargas',
  descripcion: 'bajá el audio de una canción de SoundCloud',
  uso: 'soundcloud <enlace>',
  espera: 15,
  ejecutar: (m) => tarea(m, {
    plataforma: P,
    entrada: entradaUrl(P, /(soundcloud\.com|snd\.sc)/i, '{p}soundcloud https://soundcloud.com/…'),
    scraper: 'soundcloud',
    obtener: ({ soundcloudDownload }, url) => soundcloudDownload(url),
    enviar: async (m, r) => {
      const texto = ficha({
        plataforma: P,
        tipo: `audio${r.quality ? ` ${r.quality}` : ''}`,
        titulo: r.title,
        detalles: [r.author && `👤 ${r.author}`, r.duration && `⏱ ${r.duration}`]
      })
      if (r.thumbnail) await enviarImagen(m, r.thumbnail, texto).catch(() => m.reply(texto))
      else await m.reply(texto)
      return enviarAudio(m, r.url, { fileName: r.filename })
    }
  })
}
