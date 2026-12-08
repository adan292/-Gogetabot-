// Zyrix Bot © Axelix09
import { PLATAFORMAS, ficha } from './_ficha.js'
import { tarea, entradaTexto } from './_descarga.js'
import { enviarDocumento, limiteMB, megas } from './_medios.js'
import { identidad } from '../../src/util.js'
import { sock } from '../../src/contexto.js'

const P = PLATAFORMAS.apk

const VIGENCIA_MS = 10 * 60 * 1000

const MAX_RESULTADOS = 5

const ultimas = new Map()

const clave = (m) => `${m.chat}:${identidad(sock, m.sender)}`

const esPaquete = (texto) => /^[a-z][\w]*(\.[\w]+){2,}$/i.test(texto)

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
  nombres: ['apk', 'apkpure'],
  reaccion: '📦',
  categoria: 'descargas',
  descripcion: 'buscá una app y bajá su APK desde APKPure',
  uso: 'apk <nombre|paquete|número>',
  espera: 15,
  ejecutar: (m) => tarea(m, {
    plataforma: P,
    entrada: entradaTexto(P, '{p}apk whatsapp  ·  {p}apk com.whatsapp  ·  {p}apk 2'),
    scraper: 'apk',
    requiereSaldo: (texto) => /^[1-5]$/.test(texto) || esPaquete(texto),
    obtener: async ({ apkSearch, apkInfo }, texto) => {
      if (/^[1-5]$/.test(texto)) {
        const app = elegida(m, Number(texto))
        if (!app) throw new Error('No tengo una búsqueda reciente tuya. Buscá primero por nombre.')
        return { tipo: 'app', info: await apkInfo(app.pkg) }
      }
      if (esPaquete(texto)) return { tipo: 'app', info: await apkInfo(texto) }
      return { tipo: 'busqueda', consulta: texto, resultados: await apkSearch(texto, MAX_RESULTADOS) }
    },
    enviar: async (m, r) => {
      if (r.tipo === 'busqueda') {
        guardar(m, r.resultados)
        const lineas = r.resultados.map((a, i) => `${i + 1}. ${a.name}${a.developer ? ` · ${a.developer}` : ''}\n${a.pkg}${a.date ? ` · ${a.date}` : ''}`)
        await m.reply(`${ficha({ plataforma: P, tipo: `resultados para «${r.consulta.slice(0, 30)}»`, detalles: lineas })}\n_Elegí uno con ${m.prefix}apk 1 (vale 10 min) o con ${m.prefix}apk <paquete>_`)
        return { cobro: false }
      }
      const { info } = r
      const detalles = [info.developer && `👤 ${info.developer}`, `🏷️ Versión ${info.version}`, `📦 ${info.size}`, `🧩 ${info.pkg}`]
      const base = { plataforma: P, tipo: 'aplicación', titulo: info.name }
      const peso = megas(info.size)
      if (peso && peso > limiteMB()) {
        await m.reply(ficha({ ...base, detalles: [...detalles, `⚠️ Supera el límite de ${limiteMB()} MB para enviarlo por WhatsApp`, `🔗 ${info.download}`] }))
        return { cobro: false }
      }
      return enviarDocumento(m, info.download, { fileName: `${info.name} ${info.version}.apk`.replace(/[\\/:*?"<>|]/g, ''), mimetype: 'application/vnd.android.package-archive', caption: ficha({ ...base, detalles }) })
        .catch(async () => {
          await m.reply(ficha({ ...base, detalles: [...detalles, '⚠️ No pude subirlo a WhatsApp', `🔗 ${info.download}`] }))
          return { cobro: false }
        })
    }
  })
}