// Zyrix Bot © Axelix09
import { grupo } from '../../src/settings.js'
import { actividad } from '../../src/actividad.js'
import { usuario, normalizar } from '../../src/util.js'
import { bot } from '../../src/contexto.js'
import { VENTANA, noop, jidLimpio, sancionar, rafagas } from './_moderacion.js'

const LIMITE_RAFAGA = 7

const escapar = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const contar = (m) => {
  const grupoAct = actividad.datos[m.chat] || (actividad.datos[m.chat] = { desde: Date.now(), u: {} })
  const clave = jidLimpio(m.sender)
  const fila = grupoAct.u[clave] || (grupoAct.u[clave] = [0, 0])
  fila[0]++
  fila[1] = Date.now()
  actividad.marcar()
}

const hayRafaga = (m) => {
  const clave = `${m.chat}|${usuario(m.sender)}`
  const ahora = Date.now()
  const lista = (rafagas.get(clave) || []).filter((t) => ahora - t < VENTANA)
  lista.push(ahora)
  if (lista.length >= LIMITE_RAFAGA) {
    rafagas.delete(clave)
    return true
  }
  rafagas.set(clave, lista)
  return false
}

const INVISIBLES = /[\u200b-\u200f\u202a-\u202e\u2060-\u2064\ufeff]/gu
const ETIQUETAS = /[\u{e0000}-\u{e007f}]|[\u{e0100}-\u{e01ef}]/gu
const VARIACION = /[\u{fe00}-\u{fe0f}]/gu

const esTraba = (texto) => {
  if (!texto) return false
  if (texto.length > 3000) return true
  if ((texto.match(INVISIBLES) || []).length > 50) return true
  if ((texto.match(ETIQUETAS) || []).length > 10) return true
  return (texto.match(VARIACION) || []).length > 100
}

const filtros = new Map()

const regexFiltro = (chat, palabras) => {
  const clave = palabras.join('|')
  const guardado = filtros.get(chat)
  if (guardado?.clave === clave) return guardado.re
  const re = new RegExp(`(^|[^a-z0-9ñ])(${palabras.map(escapar).join('|')})($|[^a-z0-9ñ])`)
  filtros.set(chat, { clave, re })
  return re
}

export default {
  preparar: () => {
    bot.use(async (m, next) => {
      if (!m.isGroup) return next()
      contar(m)
      const a = grupo(m.chat)
      if (!a.silenciados && !a.modoadmin && !a.filtro && !a.antispam && !a.antitraba) return next()

      const duenoOAdmin = async () => bot.isOwner(m) || (await m.isAdmin())

      if (a.silenciados?.length) {
        const ids = [usuario(m.sender), usuario(m.senderAlt)]
        if (ids.some((id) => a.silenciados.includes(id)) && !(await duenoOAdmin())) {
          m.delete().catch(noop)
          return
        }
      }

      if (a.modoadmin && bot.parse(m.text) && !(await duenoOAdmin())) return

      if (a.filtro && a.palabras?.length && m.text && regexFiltro(m.chat, a.palabras).test(normalizar(m.text))) {
        if (!(await duenoOAdmin())) {
          if (await m.isBotAdmin()) m.delete().catch(noop)
          await sancionar(m.chat, m.sender, 'palabra no permitida')
          return
        }
      }

      if (a.antispam && hayRafaga(m) && !(await duenoOAdmin())) {
        if (await m.isBotAdmin()) m.delete().catch(noop)
        await sancionar(m.chat, m.sender, 'no hagas spam')
        return
      }

      if (a.antitraba && esTraba(m.text) && !(await duenoOAdmin())) {
        if (await m.isBotAdmin()) m.delete().catch(noop)
        await sancionar(m.chat, m.sender, 'mandaste un mensaje que puede trabar el chat')
        return
      }

      return next()
    })
  }
}
