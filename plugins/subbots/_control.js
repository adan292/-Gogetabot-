// Zyrix Bot © Axelix09
import { bot } from '../../src/contexto.js'
import { digitos } from '../../src/subbot-registry.js'
import { duenoDe } from '../../src/subbots.js'

export const SUB = { categoria: 'subbots' }

export const esDueno = (m, numero) => {
  const quien = digitos(m.sender)
  return quien === digitos(numero) || quien === digitos(duenoDe(numero)) || bot.isOwner(m)
}

export const numeroPedido = (m) => digitos(m.args[0])
