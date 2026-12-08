// Zyrix Bot © Axelix09
import { PLATAFORMAS, ficha } from './_ficha.js'
import { tarea, entradaTexto } from './_descarga.js'
import { entregarAudio, miniatura } from './_youtube.js'
import { enviarImagenDatos } from './_medios.js'
import { identidad } from '../../src/util.js'
import { error } from '../../src/consola.js'
import { corto, partir } from '../menu/_texto.js'
import { sock } from '../../src/contexto.js'

const P = PLATAFORMAS.youtube

const VIGENCIA_MS = 10 * 60 * 1000

const MAX_RESULTADOS = 8

// La lista viaja como texto: el caption de una imagen se corta en 1024 caracteres y con ocho
// resultados se pasa, así que la imagen lleva apenas el encabezado y los resultados van aparte.
const LIMITE_TEXTO = 3500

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
  `${i + 1}. ${corto(v.title, 70)}\n> 👤 ${v.author} · ⏱ ${v.duration}${v.views ? ` · 👁 ${v.views}` : ''}\n> 🔗 ${v.url}`

export default {
  nombres: ['ytsearch', 'ytbuscar', 'yts'],
  reaccion: '🔍',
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

        // La foto es la del primer resultado, bajada por id del video: la URL del scraper a
        // veces viene vacía o no responde, y así la miniatura llega igual.
        const primero = r.resultados[0]
        const foto = primero ? await miniatura({ source: primero.url, thumbnail: primero.thumbnail }) : null
        if (foto) {
          const encabezado = `${P.icono} Resultados para «${corto(r.consulta, 40)}»`
          await enviarImagenDatos(m, foto, encabezado).catch((e) => {
            error(`[ytsearch] no pude mandar la miniatura (${e?.message || e})`)
          })
        }

        const texto = [
          ficha({ plataforma: P, tipo: `resultados para «${corto(r.consulta, 30)}»`, detalles: r.resultados.map(linea) }),
          `_Elegí uno con ${m.prefix}ytsearch 1 (se cobra como descarga)_`
        ].join('\n')

        for (const parte of partir(texto, LIMITE_TEXTO)) await m.reply(parte)
        return { cobro: false }
      }
      return entregarAudio(m, r.resultado)
    }
  })
}
