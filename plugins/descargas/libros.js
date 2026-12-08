// Zyrix Bot © Axelix09
import { PLATAFORMAS, ficha } from './_ficha.js'
import { tarea, entradaTexto } from './_descarga.js'
import { enviarDocumento } from './_medios.js'
import { identidad } from '../../src/util.js'
import { sock } from '../../src/contexto.js'

const P = PLATAFORMAS.libros

const VIGENCIA_MS = 10 * 60 * 1000

const MAX_RESULTADOS = 5

const ultimas = new Map()

const clave = (m) => `${m.chat}:${identidad(sock, m.sender)}`

const URL_LIBRO = /^(https?:\/\/(?:[\w-]+\.)?lectulandia\.co\/\S+)(?:\s+(pdf|epub))?$/i

const guardar = (m, resultados) => {
  ultimas.set(clave(m), { resultados, hasta: Date.now() + VIGENCIA_MS })
  if (ultimas.size > 500) ultimas.clear()
}

const elegida = (m, numero) => {
  const guardado = ultimas.get(clave(m))
  if (!guardado || guardado.hasta < Date.now()) return null
  return guardado.resultados[numero - 1] || null
}

export default {
  nombres: ['libro', 'libros', 'book', 'books'],
  reaccion: '📚',
  categoria: 'descargas',
  descripcion: 'buscá y descargá un libro en PDF o EPUB',
  uso: 'libro <título|número [pdf|epub]|enlace>',
  espera: 15,
  ejecutar: (m) => tarea(m, {
    plataforma: P,
    entrada: entradaTexto(P, '{p}libro el principito  ·  {p}libro 1 pdf'),
    scraper: 'books',
    requiereSaldo: (texto) => /^([1-5])(?:\s+(pdf|epub))?$/i.test(texto) || URL_LIBRO.test(texto),
    obtener: async ({ bookSearch, bookInfo }, texto) => {
      const sel = /^([1-5])(?:\s+(pdf|epub))?$/i.exec(texto)
      if (sel) {
        const libro = elegida(m, Number(sel[1]))
        if (!libro) throw new Error('No tengo una búsqueda reciente tuya. Buscá primero por título o autor.')
        return { tipo: 'libro', formato: sel[2]?.toLowerCase() || 'pdf', info: await bookInfo(libro.url) }
      }
      const enlace = URL_LIBRO.exec(texto)
      if (enlace) return { tipo: 'libro', formato: enlace[2]?.toLowerCase() || 'pdf', info: await bookInfo(enlace[1]) }
      return { tipo: 'busqueda', consulta: texto, resultados: await bookSearch(texto, MAX_RESULTADOS) }
    },
    enviar: async (m, r) => {
      if (r.tipo === 'busqueda') {
        guardar(m, r.resultados)
        const lineas = r.resultados.map((b, i) => `${i + 1}. ${b.title} — ${b.author}${b.genre ? ` · ${b.genre}` : ''}`)
        await m.reply(`${ficha({ plataforma: P, tipo: `resultados para «${r.consulta.slice(0, 30)}»`, detalles: lineas })}\n_Elegí uno con ${m.prefix}libro 1 (o ${m.prefix}libro 1 epub) · vale 10 min_`)
        return { cobro: false }
      }
      const { info, formato } = r
      const dl = info.download || {}
      const ext = formato === 'epub' ? (dl.epub ? 'epub' : dl.pdf ? 'pdf' : null) : (dl.pdf ? 'pdf' : dl.epub ? 'epub' : null)
      const urlArchivo = ext ? dl[ext] : null
      if (!urlArchivo) throw new Error('No encontré enlaces de descarga para este libro.')

      const detalles = [
        info.author && `✍️ ${info.author}`,
        info.genre && `🏷️ ${info.genre}`,
        info.year && `📅 ${info.year}`,
        info.description && `📝 ${info.description.slice(0, 180)}…`
      ]
      const base = { plataforma: P, tipo: ext.toUpperCase(), titulo: info.title }
      const enlaces = [dl.pdf && `📕 PDF: ${dl.pdf}`, dl.epub && `📘 EPUB: ${dl.epub}`].filter(Boolean)

      if (urlArchivo.includes('antupload.com/file/')) {
        await m.reply(ficha({ ...base, detalles: [...detalles, '⚠️ Descarga manual desde el navegador:', ...enlaces] }))
        return { cobro: false }
      }

      const nombre = `${info.title}`.replace(/[\\/:*?"<>|]/g, '').slice(0, 80) || 'libro'
      const mimetype = ext === 'epub' ? 'application/epub+zip' : 'application/pdf'
      return enviarDocumento(m, urlArchivo, {
        fileName: `${nombre}.${ext}`,
        mimetype,
        caption: ficha({ ...base, detalles })
      }).catch(async () => {
        await m.reply(ficha({ ...base, detalles: [...detalles, '⚠️ No pude subirlo a WhatsApp', ...enlaces] }))
        return { cobro: false }
      })
    }
  })
}