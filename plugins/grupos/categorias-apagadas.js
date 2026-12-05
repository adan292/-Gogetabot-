// Zyrix Bot © Axelix09
import { grupo } from '../../src/settings.js'
import { bot } from '../../src/contexto.js'
import { noop } from './_gestion.js'

export default {
  preparar: () => {
    bot.use(async (m, next) => {
      if (!m.isGroup) return next()
      const apagadas = grupo(m.chat).categoriasOff
      if (!apagadas?.length) return next()
      const parsed = bot.parse(m.text)
      const entrada = parsed && bot.names.get(parsed.name)
      if (entrada && apagadas.includes(entrada.category) && !(bot.isOwner(m) || (await m.isAdmin()))) {
        await m.reply(`🚫 Los comandos de ${entrada.category} están desactivados en este grupo.`).catch(noop)
        return
      }
      return next()
    })
  }
}
