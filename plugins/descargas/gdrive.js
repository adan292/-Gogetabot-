// Zyrix Bot © Axelix09
import { PLATAFORMAS, ficha } from './_ficha.js'
import { tarea, entradaUrl } from './_descarga.js'
import { enviarDocumento, limiteMB, megas } from './_medios.js'

const P = PLATAFORMAS.gdrive

export default {
  nombres: ['gdrive', 'drive', 'googledrive'],
  reaccion: '📂',
  categoria: 'descargas',
  descripcion: 'bajá un archivo público de Google Drive',
  uso: 'gdrive <enlace>',
  espera: 15,
  ejecutar: (m) => tarea(m, {
    plataforma: P,
    entrada: entradaUrl(P, /(drive\.google\.com|docs\.google\.com)/i, '{p}gdrive https://drive.google.com/file/d/…'),
    scraper: 'gdrive',
    obtener: ({ gdriveInfo }, url) => gdriveInfo(url),
    enviar: async (m, r) => {
      const peso = megas(r.size)
      const base = { plataforma: P, tipo: 'archivo', titulo: r.title }
      const detalles = [`📦 ${r.size}`, r.link && `🔗 ${r.link}`]
      if (peso && peso > limiteMB()) {
        await m.reply(ficha({ ...base, detalles: [...detalles, `⚠️ Supera el límite de ${limiteMB()} MB para enviarlo por WhatsApp`] }))
        return { cobro: false }
      }
      return enviarDocumento(m, r.url, { fileName: r.filename, mimetype: r.mimetype, caption: ficha({ ...base, detalles }) })
        .catch(async () => {
          await m.reply(ficha({ ...base, detalles: [...detalles, '⚠️ No pude subirlo a WhatsApp'] }))
          return { cobro: false }
        })
    }
  })
}
