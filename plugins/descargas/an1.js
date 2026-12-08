// Zyrix Bot © Axelix09
import { PLATAFORMAS, ficha } from './_ficha.js'
import { tarea, entradaTexto } from './_descarga.js'
import { enviarDocumento, limiteMB, megas } from './_medios.js'
import { identidad } from '../../src/util.js'
import { sock } from '../../src/contexto.js'

const P = PLATAFORMAS.an1

const VIGENCIA_MS = 10 * 60 * 1000

const MAX_RESULTADOS = 5

const ultimas = new Map()

const clave = (m) => `${m.chat}:${identidad(sock, m.sender)}`

const esUrlAn1 = (texto) => /^https?:\/\/(?:www\.)?an1\.com\//i.test(texto)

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
  nombres: ['an1', 'android1'],
  reaccion: '🎮',
  categoria: 'descargas',
  descripcion: 'buscá un juego o app mod en AN1 y bajá su APK',
  uso: 'an1 <nombre|enlace|número>',
  espera: 15,
  ejecutar: (m) => tarea(m, {
    plataforma: P,
    entrada: entradaTexto(P, '{p}an1 minecraft  ·  {p}an1 1'),
    scraper: 'an1',
    requiereSaldo: (texto) => /^[1-5]$/.test(texto) || esUrlAn1(texto),
    obtener: async ({ an1Search, an1Download }, texto) => {
      if (/^[1-5]$/.test(texto)) {
        const app = elegida(m, Number(texto))
        if (!app) throw new Error('No tengo una búsqueda reciente tuya. Buscá primero por nombre.')
        return { tipo: 'app', info: await an1Download(app.url) }
      }
      if (esUrlAn1(texto)) return { tipo: 'app', info: await an1Download(texto) }
      return { tipo: 'busqueda', consulta: texto, resultados: await an1Search(texto, MAX_RESULTADOS) }
    },
    enviar: async (m, r) => {
      if (r.tipo === 'busqueda') {
        guardar(m, r.resultados)
        const lineas = r.resultados.map((a, i) => `${i + 1}. ${a.title}${a.developer ? ` · ${a.developer}` : ''}`)
        await m.reply(`${ficha({ plataforma: P, tipo: `resultados para «${r.consulta.slice(0, 30)}»`, detalles: lineas })}\n_Elegí uno con ${m.prefix}an1 1 (vale 10 min) o pegá un enlace de an1.com_`)
        return { cobro: false }
      }
      const { info } = r
      const detalles = [`🏷️ Versión ${info.version}`, `📦 ${info.size}`, `🔗 ${info.url}`]
      const base = { plataforma: P, tipo: 'APK', titulo: info.title }
      const peso = megas(info.size)
      if (peso && peso > limiteMB()) {
        await m.reply(ficha({ ...base, detalles: [...detalles, `⚠️ Supera el límite de ${limiteMB()} MB para enviarlo por WhatsApp`, `⬇️ ${info.download}`] }))
        return { cobro: false }
      }
      return enviarDocumento(m, info.download, {
        fileName: `${info.title} ${info.version}.apk`.replace(/[\\/:*?"<>|]/g, ''),
        mimetype: 'application/vnd.android.package-archive',
        caption: ficha({ ...base, detalles })
      }).catch(async () => {
        await m.reply(ficha({ ...base, detalles: [...detalles, '⚠️ No pude subirlo a WhatsApp', `⬇️ ${info.download}`] }))
        return { cobro: false }
      })
    }
  })
}