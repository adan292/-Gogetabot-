// Zyrix Bot © Axelix09
import { PLATAFORMAS, ficha } from './_ficha.js'
import { tarea, entradaTexto } from './_descarga.js'
import { entregarAudio } from './_youtube.js'
import { enviarImagen } from './_medios.js'
import { identidad } from '../../src/util.js'
import { sock } from '../../src/contexto.js'

const P = PLATAFORMAS.youtube

const VIGENCIA_MS = 10 * 60 * 1000

const MAX_RESULTADOS = 8

const ultimas = new Map()

const clave = (m) => `${m.chat}:${identidad(sock, m.sender)}`

const guardar = (m, resultados) => {
  ultimas.set(clave(m), { resultados, hasta: Date.now() + VIGENCIA_MS })
  if (ultimas.size > 500) ultimas.clear()
}

const elegido = (m, numero) => {
  const guardado = ultimas.get(clave(m))
  if (!guardado || guardado.hasta < Date.now()) return null
  return guardado.resultados[numero - 1] || null
}

const linea = (v, i) =>
  `${i + 1}. ${v.title}\n> 👤 ${v.author} · ⏱ ${v.duration}${v.views ? ` · 👁 ${v.views}` : ''}`

export default {
  nombres: ['ytsearch', 'ytbuscar'],
  categoria: 'descargas',
  descripcion: 'buscá videos en YouTube y bajá el que quieras como audio',
  uso: 'ytsearch <canción|número>',
  espera: 10,
  ejecutar: (m) => tarea(m, {
    plataforma: P,
    entrada: entradaTexto(P, '{p}ytsearch daft punk  ·  {p}ytsearch 1'),
    scraper: 'youtube',
    requiereSaldo: (texto) => /^[1-8]$/.test(texto),
    obtener: async ({ ytsearch, ytDownload }, texto) => {
      if (/^[1-8]$/.test(texto)) {
        const video = elegido(m, Number(texto))
        if (!video) throw new Error('No tengo una búsqueda reciente tuya. Buscá primero por nombre.')
        return { tipo: 'audio', resultado: await ytDownload(video.url, 'audio') }
      }
      const resultados = await ytsearch(texto, MAX_RESULTADOS)
      if (!resultados.length) throw new Error('No se encontraron videos en YouTube.')
      return { tipo: 'busqueda', consulta: texto, resultados }
    },
    enviar: async (m, r) => {
      if (r.tipo === 'busqueda') {
        guardar(m, r.resultados)
        const texto = `${ficha({ plataforma: P, tipo: `resultados para «${r.consulta.slice(0, 30)}»`, detalles: r.resultados.map(linea) })}\n_Elegí uno con ${m.prefix}ytsearch 1 (se cobra como descarga)_`
        const imagen = r.resultados.find((v) => v.thumbnail)?.thumbnail
        if (imagen) await enviarImagen(m, imagen, texto).catch(() => m.reply(texto))
        else await m.reply(texto)
        return { cobro: false }
      }
      return entregarAudio(m, r.resultado)
    }
  })
}
