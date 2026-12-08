// Zyrix Bot © Axelix09
import { PLATAFORMAS, ficha } from './_ficha.js'
import { tarea, entradaUrl } from './_descarga.js'
import { enviarDocumento, limiteMB, megas } from './_medios.js'

const P = PLATAFORMAS.mediafire

export default {
  nombres: ['mediafire', 'mf'],
  reaccion: '📦',
  categoria: 'descargas',
  descripcion: 'bajá un archivo de MediaFire',
  uso: 'mediafire <enlace>',
  espera: 15,
  ejecutar: (m) => tarea(m, {
    plataforma: P,
    entrada: entradaUrl(P, /mediafire\.com\/file\//i, '{p}mediafire https://www.mediafire.com/file/…'),
    scraper: 'mediafire',
    obtener: ({ mediafireInfo }, url) => mediafireInfo(url),
    enviar: async (m, r) => {
      const peso = megas(r.size)
      const base = { plataforma: P, tipo: 'archivo', titulo: r.name }
      const detalles = [`📦 ${r.size}`, r.uploaded !== 'N/A' && `📅 ${r.uploaded}`]
      if (peso && peso > limiteMB()) {
        await m.reply(ficha({ ...base, detalles: [...detalles, `⚠️ Supera el límite de ${limiteMB()} MB para enviarlo por WhatsApp`, `🔗 ${r.download}`] }))
        return { cobro: false }
      }
      return enviarDocumento(m, r.download, { fileName: r.name, caption: ficha({ ...base, detalles }) })
        .catch(async () => {
          await m.reply(ficha({ ...base, detalles: [...detalles, '⚠️ No pude subirlo a WhatsApp', `🔗 ${r.download}`] }))
          return { cobro: false }
        })
    }
  })
}