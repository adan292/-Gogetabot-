// Zyrix Bot © Axelix09
import { bot } from '../../src/contexto.js'
import { OWNER } from './_sistema.js'

export default {
  nombres: ['limpiarcache', 'clearcache'],
  reaccion: '🧹',
  ...OWNER,
  descripcion: 'limpia cooldowns y cachés del bot',
  ejecutar: (m) => {
    bot.cooldowns?.clear?.()
    bot.menuCache?.clear?.()
    return m.reply('🧹 Cachés temporales limpiadas.')
  }
}
