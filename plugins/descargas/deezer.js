// Zyrix Bot © Axelix09
import { PLATAFORMAS, ficha } from './_ficha.js'
import { tarea, entradaTexto } from './_descarga.js'
import { enviarAudio, enviarImagen } from './_medios.js'
import { identidad } from '../../src/util.js'
import { sock } from '../../src/contexto.js'

const P = PLATAFORMAS.deezer

const VIGENCIA_MS = 10 * 60 * 1000

const MAX_RESULTADOS = 5

const ultimas = new Map()

const clave = (m) => `${m.chat}:${identidad(sock, m.sender)}`

const formatoSeg = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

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
  nombres: ['deezer', 'dz'],
  categoria: 'descargas',
  descripcion: 'buscá una canción en Deezer y bajá su audio (30 s)',
  uso: 'deezer <canción|número>',
  espera: 10,
  ejecutar: (m) => tarea(m, {
    plataforma: P,
    entrada: entradaTexto(P, '{p}deezer daft punk  ·  {p}deezer 1'),
    scraper: 'deezer',
    requiereSaldo: (texto) => /^[1-5]$/.test(texto),
    obtener: async ({ deezerSearch }, texto) => {
      if (/^[1-5]$/.test(texto)) {
        const track = elegida(m, Number(texto))
        if (!track) throw new Error('No tengo una búsqueda reciente tuya. Buscá primero por nombre.')
        return { tipo: 'track', track }
      }
      const resultados = await deezerSearch(texto, MAX_RESULTADOS)
      if (!resultados.length) throw new Error('No se encontraron canciones en Deezer.')
      return { tipo: 'busqueda', consulta: texto, resultados }
    },
    enviar: async (m, r) => {
      if (r.tipo === 'busqueda') {
        guardar(m, r.resultados)
        const lineas = r.resultados.map((t, i) => `${i + 1}. ${t.title} — ${t.artist?.name || 'Desconocido'} (${formatoSeg(t.duration || 0)})`)
        await m.reply(`${ficha({ plataforma: P, tipo: `resultados para «${r.consulta.slice(0, 30)}»`, detalles: lineas })}\n_Elegí uno con ${m.prefix}deezer 1 (vale 10 min)_`)
        return { cobro: false }
      }
      const { track } = r
      if (!track.preview) throw new Error('Esta canción no tiene audio disponible en Deezer.')
      const texto = ficha({
        plataforma: P,
        tipo: 'audio (30 s)',
        titulo: track.title,
        detalles: [
          track.artist?.name && `👤 ${track.artist.name}`,
          track.album?.title && `💿 ${track.album.title}`,
          `⏱ ${formatoSeg(track.duration || 0)}${track.explicit ? ' · 🔞 Explícita' : ''}`,
          track.link && `🔗 ${track.link}`
        ]
      })
      const portada = track.album?.cover_xl || track.album?.cover
      if (portada) await enviarImagen(m, portada, texto).catch(() => m.reply(texto))
      else await m.reply(texto)
      const archivo = `${track.artist?.name ? `${track.artist.name} - ` : ''}${track.title}`.replace(/[\\/:*?"<>|]/g, '').slice(0, 80)
      return enviarAudio(m, track.preview, { fileName: `${archivo}.mp3` })
    }
  })
}