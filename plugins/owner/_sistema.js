// Zyrix Bot © Axelix09
import { usuario, identidad } from '../../src/util.js'
import { bot, sock, cfg } from '../../src/contexto.js'

export const OWNER = { soloDueno: true, oculto: true, categoria: 'owner' }

export const idsDe = (jid) => [...new Set([usuario(jid), identidad(sock, jid)].filter(Boolean))]

export const entradaDe = (texto) => {
  const t = String(texto || '').toLowerCase()
  const prefijo = cfg.prefijos.find((x) => t.startsWith(x))
  return bot.names.get(prefijo ? t.slice(prefijo.length) : t)
}
