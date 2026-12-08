// Zyrix Bot © Axelix09
import { bot } from '../../src/contexto.js'
import { recientes } from './_gestion.js'

const MAX_RECIENTES = 80

export default {
  preparar: () => {
    bot.use(async (m, next) => {
      if (m.isGroup && m.key) {
        const lista = recientes.get(m.chat) || []
        lista.push({ key: m.key, id: m.id, de: m.sender, texto: m.text || '', tipo: m.media?.type || null, mensaje: m.message })
        if (lista.length > MAX_RECIENTES) lista.shift()
        recientes.set(m.chat, lista)
      }
      return next()
    })
  }
}
