// Zyrix Bot © Axelix09
import { bot } from '../../src/contexto.js'
import { cache } from './_catalogo.js'

const invalidar = () => cache.clear()

export default {
  preparar: () => {
    bot.on('plugin.loaded', invalidar)
    bot.on('plugin.unloaded', invalidar)
  },
  limpiar: () => {
    bot.off('plugin.loaded', invalidar)
    bot.off('plugin.unloaded', invalidar)
  }
}
